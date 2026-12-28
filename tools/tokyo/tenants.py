"""Match mapped establishments to individual floors of the smallest enclosing TYO1 footprint."""
from collections import Counter, defaultdict
from pathlib import Path
import json, gzip, struct, sys
import osmium as osm
from regions import regions, transform, bounds

root=Path('assets/stages/tokyo')
ext=root/'extension'
catalog=json.loads((ext/'index.json').read_text())
project={r:transform(r) for r in regions}
roles={
 'restaurant':'restaurant cafe fast_food pub bar food_court ice_cream',
 'office':'bank post_office insurance company employment_agency',
 'medical':'hospital clinic doctors dentist veterinary',
 'school':'school language_school music_school driving_school kindergarten',
 'faith':'place_of_worship',
 'hotel':'hotel hostel guest_house ryokan',
 'retail':'department_store mall electronics gift variety_store',
 'salon':'hairdresser beauty barber',
 'market':'convenience supermarket bakery greengrocer butcher',
 'chemists':'pharmacy chemist',
 'fashion':'clothes shoes fabric tailor boutique',
 'library':'books library stationery',
 'gym':'fitness_centre fitness_station'
}
lookup={tag:role for role,v in roles.items() for tag in v.split()}
bins=defaultdict(list)
# Public businesses only. Keep no names, occupants, addresses or contact data.
for n in osm.FileProcessor(sys.argv[1],osm.osm.NODE).with_filter(osm.filter.KeyFilter(
        'amenity','shop','tourism','office','leisure')):
    t=n.tags
    kind=next((lookup[t[k]] for k in ['amenity','shop','tourism','office','leisure'] if t.get(k) in lookup),None)
    if not kind and t.get('shop') not in (None,'no','vacant'):kind='retail'
    if not kind and t.get('office') not in (None,'no'):kind='office'
    if not kind:continue
    try:level=int(t.get('level','0'))
    except ValueError:continue
    if level < -4 or level > 99:continue
    lon,lat=n.location.lon,n.location.lat
    for region in (['tama'] if lat>35 else regions):
        if region!='tama':
            u,v,*_=regions[region]
            if abs(lon-u)>.2 or abs(lat-v)>.17:continue
        elif not (138.86<lon<140 and 35.42<lat<35.95):continue
        a,b,c,d=bounds(region) if region!='tama' else (-76000,18000,-26000,20000)
        x,y=project[region](lon,lat)
        if a<=x<b and c<=-y<d:
            x,z=round(x*10),round(-y*10)
            bins[region,x//400,z//400].append((n.id,x,z,level,kind))
            break
print('points',sum(map(len,bins.values())),flush=True)

def page(r,key):
    desc=catalog[r]['pages'].get(key)
    if not desc:return gzip.decompress((root/(key+'.bin.gz')).read_bytes())
    n,offset,size=desc
    with (ext/f'{r}-{n}.bin').open('rb') as f:
        f.seek(offset)
        return gzip.decompress(f.read(size))

def inside(ring,x,z):
    a,b=ring[-1]
    hit=False
    for u,v in ring:
        if (b>z)!=(v>z) and x<a+(z-b)*(u-a)/(v-b):hit=not hit
        a,b=u,v
    return hit

best={}
def visit(r,key):
    i,j=map(int,key.split('_'))
    if not any((r,x,z) in bins for x in range(i*50-3,i*50+53) for z in range(j*50-3,j*50+53)):return
    raw=page(r,key)
    p=4+201*201*2+250000
    for c in range(64):
        end=p+4+struct.unpack_from('<I',raw,p)[0]
        p+=4
        while p<end:
            pos=p
            if raw[p]!=1:
                p+={2:13,3:17,4:6}[raw[p]]
                continue
            size,count=struct.unpack_from('<BH',raw,p+4)
            p+=7+size
            rings=[]
            for _ in range(count):
                num=struct.unpack_from('<H',raw,p)[0]
                p+=2
                rings.append(list(struct.iter_unpack('<hh',raw[p:p+4*num])))
                p+=4*num
            xs,zs=zip(*rings[0])
            a,b,c0,d=min(xs)+20000*i,max(xs)+20000*i,min(zs)+20000*j,max(zs)+20000*j
            area=(b-a)*(d-c0)
            for u in range(a//400,b//400+1):
                for v in range(c0//400,d//400+1):
                    for ident,x,z,level,kind in bins.get((r,u,v),()):
                        if not a<=x<=b or not c0<=z<=d:continue
                        if ident in best and best[ident][0]<=area:continue
                        X,Z=x-20000*i,z-20000*j
                        if sum(inside(ring,X,Z) for ring in rings)%2:
                            best[ident]=(area,r+'/'+key,pos,(x,z,level,kind))
        assert p==end

for r,meta in catalog.items():
    keys=set(meta['pages'])
    if r=='tama':keys.update(f.name.split('.')[0] for f in root.glob('*.bin.gz'))
    for key in sorted(keys):visit(r,key)
result=defaultdict(lambda:defaultdict(list))
for _,k,pos,t in sorted(best.values()):result[k][pos].append(t)
print('matched',len(best),'buildings',sum(map(len,result.values())),Counter(t[-1] for *_,t in best.values()))
packed=gzip.compress(json.dumps(result,separators=(',',':')).encode(),mtime=0)
parts=[]
for i in range(0,len(packed),690000):
    name=f'tenants-{len(parts)}.bin'
    (ext/name).write_bytes(packed[i:i+690000])
    parts.append(name)
(ext/'tenants.json').write_text(json.dumps(parts)+'\n')
