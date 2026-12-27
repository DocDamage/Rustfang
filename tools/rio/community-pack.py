"""Run after communities.py and the original Rio builders."""
from geo import *
import struct
from collections import defaultdict,Counter
from shapely.geometry import Polygon
data=np.load(D/'features.npz',allow_pickle=True) # locally generated geometry cache
polys=sh.from_wkb(data['polys']);codes=data['codes'].astype(int)
index=sh.STRtree(polys)
spec=json.load(gzip.open(P/'manifest.gz'))
_,omit=json.load(gzip.open(P/'details.gz'));omit=set(omit)
tags=np.zeros(spec['count'],dtype='<u2')
existing=[];batch=[];ids=[]
def batch_save():
 if not batch:return
 a=np.array(batch,dtype=object)
 i,j=index.query(sh.centroid(a),predicate='within')
 tags[np.take(ids,i)]=codes[j]
 existing.extend(a[np.unique(i)])
 batch.clear();ids.clear()
count=0
for part in range(spec['build']):
 raw=gzip.open(P/f'build{part}.gz').read();k=0
 while k<len(raw):
  u,v,size=struct.unpack_from('<hhI',raw,k);k+=8;end=k+size
  relevant=index.query(sh.box(u*500-100,v*500-100,u*500+600,v*500+600)).size
  while k<end:
   x,z,n,h=struct.unpack_from('<HHBB',raw,k);k+=6
   x+=u*2000;z+=v*2000
   if relevant and count not in omit:
    pts=[(x/4,z/4)]
    for dx,dz in struct.iter_unpack('<hh',raw[k:k+4*(n-1)]):pts.append(((x+dx)/4,(z+dz)/4))
    batch.append(Polygon(pts));ids.append(count)
   k+=4*(n-1);count+=1
   if len(ids)>=16000:batch_save()
batch_save()
assert count==spec['count']
print('existing',len(existing),len(set(tags)),flush=True)
lines=sh.from_wkb(data['lines']);kinds=data['kinds']
ii,jj=index.query(sh.centroid(lines),predicate='within')
lanes=[];stairs=[]
for i in np.unique(ii):
 if kinds[i] not in ['steps','footway','path']:continue
 pts=np.rint(np.asarray(lines[i].simplify(.32).coords)*4).astype(int).tolist()
 (stairs if kinds[i]=='steps' else lanes).append(pts)
print('paths',len(lanes),'stairs',len(stairs),flush=True)
street=sh.STRtree(lines)
houses=sh.from_wkb(data['houses'])
i,j=index.query(sh.centroid(houses),predicate='within')
i,k=np.unique(i,return_index=True);lots=houses[i];district=codes[j[k]]
a,b=sh.STRtree(existing).query(lots,predicate='intersects')
overlap=sh.area(sh.intersection(lots[a],np.take(existing,b,axis=0)))/sh.area(lots[a])
bad=set(a[overlap>.02])
a,b=street.query(lots,predicate='intersects')
bad.update(a[sh.length(sh.intersection(lots[a],lines[b]))>1.8])
cells=defaultdict(bytearray);new=defaultdict(list)
for i,poly in enumerate(lots):
 if i in bad:continue
 ring=np.rint(np.asarray(poly.simplify(.27).exterior.coords)[:-1]*4).astype(int)
 if not 3<=len(ring)<256 or not Polygon(ring).is_valid:continue
 x,z=ring[0];key=x//2000,z//2000
 cells[key].extend(struct.pack('<HHBB',x%2000,z%2000,len(ring),0))
 cells[key].extend((ring[1:]-ring[0]).astype('<i2').tobytes())
 new[key].append(district[i])
extra=bytearray();ids=[]
for (u,v),b in cells.items():
 extra.extend(struct.pack('<hhI',u,v,len(b)));extra.extend(b);ids.extend(new[u,v])
tags=np.concatenate([tags,np.array(ids,dtype='<u2')])
print('extra',len(ids),'total',np.count_nonzero(tags),'codes',len(set(tags))-1,flush=True)
for code in [29,43,45,93,141,3,35,36,39,42]:print(code,np.sum(tags==code))
dump('community-houses',bytes(extra))
dump('community-ids',tags.tobytes())
dump('community-paths',json.dumps([lanes,stairs],separators=(',',':')).encode())
# Ten-metre community mask and candidate planting pockets. Keep the mapped
# buildings, lanes and stairs open. Decorations are not surveyed street assets.
from rasterio.features import rasterize
from affine import Affine
mask=rasterize([(a,1) for a in polys],out_shape=(4201,7401),transform=Affine(10,0,-37005,0,10,-21005),dtype='uint8')
dump('community-mask',np.packbits(mask.ravel()).tobytes())
rng=np.random.default_rng(385)
lots_all=sh.STRtree(np.concatenate((np.asarray(existing),lots)))
sites=[]
for x,z in [(26276,3194),(20677,7597),(21491,8407),(25974,-2135),(18024,-6753),(19561,-3592),(28600,4468),(25937,6794)]:
 xx,zz=np.meshgrid(np.arange(x-330,x+330,11),np.arange(z-330,z+330,11))
 xx=xx.ravel()+rng.uniform(-4,4,xx.size);zz=zz.ravel()+rng.uniform(-4,4,zz.size)
 pts=sh.points(xx,zz)
 valid=sh.within(pts,sh.union_all([polys[j] for j in index.query(sh.box(x-360,z-360,x+360,z+360))]).buffer(17))
 valid[street.query(pts,predicate='dwithin',distance=4.6)[0]]=False
 valid[lots_all.query(pts,predicate='dwithin',distance=1.4)[0]]=False
 for k in np.where(valid)[0]:
  sites.append([round(xx[k]*4),round(zz[k]*4),int(rng.integers(5,13))])
print('planting',len(sites))
dump('community-green',json.dumps(sites,separators=(',',':')).encode())
