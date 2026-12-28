import gzip,json,math,shapefile,rasterio,numpy as np,shapely as sh,pyproj
from rasterio.features import rasterize
from pathlib import Path
from shapely.ops import transform
from shapely.geometry import shape,box
from affine import Affine
P=Path('assets/stages/orlando');D=Path('.working/orl')
def dump(n,data):
 b=gzip.compress(data if type(data)==bytes else json.dumps(data,separators=(',',':')).encode(),mtime=0)
 print(n,len(b),flush=True);(P/(n+'.gz')).write_bytes(b)
proj=pyproj.Transformer.from_crs(4326,'+proj=aeqd +lon_0=-81.470 +lat_0=28.475 +datum=WGS84 +units=m',always_xy=True)
def local(lon,lat):
 x,y=proj.transform(lon,lat)
 return x,-np.asarray(y)
bounds=box(-4000,-11000,11000,5000)
outside=bounds.difference(box(-1600,-1600,1600,1600))
def objects(name):
 for q in shapefile.Reader(str(D/(name+'.zip'))).iterShapeRecords():
  a,b,c,d=q.shape.bbox
  if a> -81.34 or c< -81.52 or b>28.59 or d<28.42:continue
  f=transform(local,shape(q.shape.__geo_interface__))
  if not f.is_valid:f=f.buffer(0)
  if f.intersects(outside):yield q.record,f.intersection(outside)
def pts(l):return [[round(x*10),round(z*10)]for x,z in l.coords]
roads=[];lines=[]
for a,g in objects('roads'):
 if a.MTFCC not in ['S1100','S1200','S1400','S1630','S1640','S1740','S1780']:continue
 for l in sh.get_parts(g):
  if l.geom_type!='LineString' or l.length<2:continue
  w={'S1100':15,'S1200':12,'S1400':8,'S1630':7}.get(a.MTFCC,6)
  roads.append([a.FULLNAME,w,pts(l.simplify(.4))]);lines.append(l)
print('paths',len(roads),flush=True)
for i in range(4):dump('roads'+str(i),roads[i::4])
water=[g for a,g in objects('water') if g.area>500]
print('water',len(water),flush=True)
def mask(items,step):
 return rasterize(((f,1)for f in items),out_shape=(16000//step+1,15000//step+1),transform=Affine(step,0,-4000-step/2,0,step,-11000-step/2),dtype='uint8')
wet=mask(water,4);wet[mask([l.buffer(w/2+3)for l,(_,w,_)in zip(lines,roads)],4)>0]=0
dump('water',np.packbits(wet.ravel()).tobytes())
X,Z=np.meshgrid(np.arange(-4000,11001,10),np.arange(-11000,5001,10))
lon,lat=proj.transform(X,-Z,direction='INVERSE')
with rasterio.open(D/'elev.tif') as ds:
 u,v=~ds.transform*(lon,lat);arr=ds.read(1)[v.astype(int),u.astype(int)]
print(arr.min(),arr.max(),flush=True)
for i,a in enumerate(np.array_split(np.rint(arr*10).astype('<i2'),8)):dump('dem'+str(i),a.tobytes())
tree=sh.STRtree(lines)
build=[]
for row in gzip.open(D/'houses.gz'):
 q=json.loads(row);geo=q['geometry'];lon,lat=geo['coordinates'][0][0]
 if not -81.52<lon< -81.34 or not 28.42<lat<28.59:continue
 f=transform(local,shape(geo))
 if not outside.contains(f) or not f.is_valid or f.area<20:continue
 if len(tree.query(f,predicate='dwithin',distance=3)):continue
 b=f.simplify(.45);x,z=b.centroid.coords[0];h=q['properties']['height']
 build.append([round(h*10),pts(b.exterior)[:-1]])
print('buildings',len(build),flush=True)
for i in range(10):dump('blocks'+str(i),build[i::10])
