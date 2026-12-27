from pathlib import Path
import shapely as sh, numpy as np,gzip,json,random
P=Path('assets/stages/orlando')
load=lambda n:json.load(gzip.open(n))
r=sum([load(n) for n in P.glob('roads*.gz')],[])
f=sum([load(n) for n in P.glob('blocks*.gz')],[])
trees=sh.STRtree([sh.Polygon(b) for h,b in f]+[sh.LineString(l).buffer(w*5+12) for _,w,l in r])
random.seed(17);out=[];occupied=set()
for name,w,l in r:
 if not name:continue
 road=sh.LineString(l)
 for d in range(40,int(road.length),random.randint(162,374)):
  x,z=road.interpolate(d).coords[0];u,v=road.interpolate(d+15).coords[0]
  a=np.arctan2(u-x,v-z)
  for k in [-1,1]:
   R=(w*5+random.randrange(35,92))*k
   X,Z=round(x+R*np.cos(a)),round(z-R*np.sin(a))
   cell=X//90,Z//90
   if max(abs(X),abs(Z))<16100 or cell in occupied or len(trees.query(sh.Point(X,Z),predicate='dwithin',distance=17)):continue
   occupied.add(cell)
   out.append([X,Z,random.randrange(5,16)])
print(len(out))
for i in range(2):(P/('trees%d.gz'%i)).write_bytes(gzip.compress(json.dumps(out[i::2],separators=(',',':')).encode(),mtime=0))
