"""Attach observed OSM building attributes to matching TYO1 footprints, without changing IDs."""
from pathlib import Path
from collections import defaultdict, Counter
import gzip, json, struct, sys
import osmium as osm
from regions import regions, transform, bounds

root=Path('assets/stages/tokyo')
ext=root/'extension'
catalog=json.loads((ext/'index.json').read_text())
project={r:transform(r) for r in regions}
uses={
    'home':'house detached bungalow terrace semidetached_house residential apartments dormitory',
    'office':'office commercial government public civic',
    'retail':'retail department_store supermarket kiosk mall',
    'hotel':'hotel hostel ryokan',
    'school':'school kindergarten college university',
    'medical':'hospital clinic doctors',
    'industrial':'industrial warehouse factory garage garages shed service parking',
    'faith':'shrine temple religious church cathedral',
    'station':'train_station transportation station',
    'restaurant':'restaurant cafe fast_food bar pub',
}
materials={'concrete':'concrete reinforced_concrete cement plaster stone tiles',
           'brick':'brick masonry brickwork','wood':'wood timber wooden','glass':'glass mirrored_glass',
           'steel':'metal steel aluminium aluminum metal_sheet'}
roofs='flat gabled hipped pyramidal skillion half-hipped'.split()
def lookup(groups):
    return {word:i for i,words in enumerate(groups.values(),1) for word in words.split()}
use=lookup(uses)
material=lookup(materials)
colors={'white':0xeae8df,'grey':0x858794,'gray':0x858794,'brown':0x97614f,'beige':0xdccdb2,
        'black':0x232637,'red':0xb04b49,'yellow':0xe8bc62,'blue':0x4678ac,'green':0x507864}
def rgb(s):
    if len(s)==7 and s.startswith('#'):
        try:return int(s[1:],16)
        except ValueError:return 0
    return colors.get(s,0)
def locate(lon,lat):
    if lat>35:
        if not (138.86<lon<140 and 35.42<lat<35.95):return
        x,y=project['tama'](lon,lat)
        if (-76000<=x<-20000 and -26000<=-y<20000) or (-20000<=x<18000 and -17000<=-y<20000):
            return 'tama',round(x*10),round(-y*10)
    else:
        for r,(u,v,*_) in regions.items():
            if r=='tama' or abs(u-lon)>.2 or abs(v-lat)>.17:continue
            x,y=project[r](lon,lat)
            a,b,c,d=bounds(r)
            if a<=x<b and c<=-y<d:return r,round(x*10),round(-y*10)
data=defaultdict(dict)
reader=osm.FileProcessor(sys.argv[1],osm.osm.NODE|osm.osm.WAY).with_locations('sparse_mem_array')
reader.with_filter(osm.filter.EntityFilter(osm.osm.WAY)).with_filter(osm.filter.KeyFilter('building'))
for w in reader:
    t=w.tags
    if len(w.nodes)<4 or not w.is_closed():continue
    lev=t.get('building:levels','')
    floors=int(lev) if lev.isdecimal() and 0<int(lev)<150 else 0
    mat=material.get(t.get('building:material'),0)
    role=use.get(t.get('amenity')) or (3 if t.get('shop') else 0) or use.get(t.get('tourism')) or use.get(t.get('building'),0)
    roof=t.get('roof:shape')
    shape=roofs.index(roof)+1 if roof in roofs else 0
    colour=rgb(t.get('building:colour','').lower())
    if not (role or floors or mat or colour or shape):continue
    p=w.nodes[0].location
    if not p.valid():continue
    found=locate(p.lon,p.lat)
    if not found:continue
    r,x,z=found
    q=w.nodes[1].location
    if not q.valid():continue
    X,Y=project[r](q.lon,q.lat)
    data[r,x//20000,z//20000][x,z,round(X*10),round(-Y*10),len(w.nodes)-1]=(floors,role,mat,shape,colour)
print('source',sum(map(len,data.values())),flush=True)

def page(r,i,j):
    key=f'{i}_{j}'
    desc=catalog[r]['pages'].get(key)
    if desc:
        n,offset,size=desc
        with (ext/f'{r}-{n}.bin').open('rb') as f:
            f.seek(offset)
            return gzip.decompress(f.read(size))
    return gzip.decompress((root/(key+'.bin.gz')).read_bytes())
def records(raw,i,j):
    p=4+201*201*2+250000
    for c in range(64):
        end=p+4+struct.unpack_from('<I',raw,p)[0]
        p+=4
        while p<end:
            pos=p
            k=raw[p]
            if k!=1:
                p+={2:13,3:17,4:6}[k]
                continue
            size,n=struct.unpack_from('<BH',raw,p+4)
            p+=7+size
            m,x,z,X,Z=struct.unpack_from('<Hhhhh',raw,p)
            yield pos,(x+i*20000,z+j*20000,X+i*20000,Z+j*20000,m)
            for _ in range(n):p+=2+4*struct.unpack_from('<H',raw,p)[0]
        assert p==end
    assert p==len(raw)
stats=Counter()
output=bytearray()
for (r,i,j),tags in sorted(data.items()):
    # A point on the outer border can round into the neighbouring page.
    if f'{i}_{j}' not in catalog[r]['pages'] and not (r=='tama' and -10<=i<9 and -9<=j<10):continue
    block=bytearray()
    for pos,key in records(page(r,i,j),i,j):
        if key not in tags:continue
        fields=tags[key]
        for name,v in zip(['levels','use','material','roof','colour'],fields):
            if v:stats[name]+=1
        block.extend(struct.pack('<IBBBBI',pos,*fields))
    if block:
        label=f'{r}/{i}_{j}'.encode()
        output.extend(struct.pack('<BI',len(label),len(block)//12)+label+block)
        stats['matches']+=len(block)//12
print(stats)
packed=gzip.compress(bytes(output),compresslevel=7,mtime=0)
parts=[]
for i in range(0,len(packed),690000):
    name=f'architecture-{len(parts)}.bin'
    (ext/name).write_bytes(packed[i:i+690000])
    parts.append(name)
(ext/'architecture.json').write_text(json.dumps(parts)+'\n')
