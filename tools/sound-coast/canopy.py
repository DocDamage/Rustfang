from pack import *
from shapely import LineString,STRtree,points
from scipy.spatial import cKDTree
from PIL import Image
roads=json.load(gzip.open(out/'highways.gz'))
if west:roads+=json.load(gzip.open(out/'legacy.gz'))
ends=[]
for _,_,_,_,_,_,p in roads:
 ends.extend((x,z)for x,z,y in p)
tree=cKDTree(ends)
if west:
 # Add local canopy inside the new starting districts, including those away from freeways.
 import re
 src=(Path(__file__).resolve().parents[2]/'src/stages/crossroads/sound-roads.js').read_text()
 starts=src.split('export const westStarts=[')[1].split('];')[0]
 anchors=cKDTree([(int(x),int(z)) for x,z in re.findall(r"',(-[0-9]+),([0-9]+),",starts)])
streets=STRtree([LineString(p)for i in range(json.load(gzip.open(out/'roads.gz'))['files'])for n,w,p in json.load(gzip.open(out/f'streets{i}.gz'))])
from shapely import Polygon
from collections import defaultdict
build=defaultdict(list)
for file in sorted(glob.glob('build_*')):
 for f in json.load(open(file))['features']:
  r=[(x-291000,205200-y) for x,y in f['geometry']['rings'][0]]
  build[math.floor(r[0][0]/5000),math.floor(r[0][1]/5000)].append(Polygon(r))
buf=bytearray()
for i,j in cells:
 g,s=grid(i,j,'dem'),grid(i,j,'dsm')
 c=np.asarray(Image.open(f'im_{i}_{j}').convert('RGB').resize((1250,1250)),dtype='i2')
 rng=np.random.default_rng(i*100+j+(2048 if west else 1024))
 v,u=np.mgrid[3:1247:4,3:1247:4].reshape(2,-1)
 u+=rng.integers(-1,2,len(u));v+=rng.integers(-1,2,len(v))
 r,b,l=c[v,u].T;h=s[2*v,2*u]-g[v,u]
 a=(b>r*.73)&(b>l*.72)&(h>=6)&(h<34)&(g[v,u]>0)
 x,z,height=i*5000+u[a]*4,j*5000+v[a]*4,h[a]
 d=tree.query(np.array([x,z]).T)[0]
 a=(d>14)&(d<155)
 if west:
  a|=(d>=155)&(anchors.query(np.array([x,z]).T)[0]<450)
 x,z,height=x[a],z[a],height[a]
 skip=set(streets.query(points(x,z),predicate='dwithin',distance=6)[0])
 skip.update(STRtree(build[i,j]).query(points(x,z),predicate='dwithin',distance=3)[0])
 for k in range(len(x)):
  if k not in skip:buf+=struct.pack('<HHB' if west else '<HhB',-x[k]-(35000 if west else 0),z[k],round(height[k]*5))
print('Canopy',len(buf)//5)
write('canopy',buf)
