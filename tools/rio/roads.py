from geo import *
import osmium,struct,scipy.ndimage as nd
from affine import Affine
from rasterio.features import rasterize
from shapely.geometry import LineString,Polygon
boundary=city().simplify(2)
sh.prepare(boundary)
roads=[];polys=[];names={};seen=set()
widths={'motorway':14,'trunk':13,'primary':11,'secondary':10,'tertiary':9,'residential':7,'unclassified':7,
 'living_street':5,'road':6,'service':5,'pedestrian':5,'track':4}
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('highway','natural','water','landuse')):
 if not w.is_way() or len(w.nodes)<2:continue
 tag=w.tags.get('highway','')
 water=w.tags.get('natural')=='water' or w.tags.get('landuse')=='reservoir'
 if not (water or tag in widths or tag.endswith('_link')):continue
 pts=[(n.lon,n.lat)for n in w.nodes if n.location.valid()]
 if len(pts)<2:continue
 x,z=local(*zip(*pts))
 if water:
  if len(pts)>3 and w.is_closed():
   poly=Polygon(zip(x,z)).buffer(0)
   if poly.area>400 and poly.intersects(boundary):polys.append(poly)
  continue
 line=LineString(zip(x,z))
 if not sh.intersects(boundary,line):continue
 if not sh.contains(boundary,line):line=sh.intersection(line,boundary)
 try:width=max(4,min(25,round(float(w.tags.get('width') or float(w.tags.get('lanes'))*3.4+1))))
 except (TypeError,ValueError):width=widths.get(tag,7)
 name=w.tags.get('name','') if width>=9 else ''
 nameid=names.setdefault(name,len(names))
 flag=1 if w.tags.get('bridge','no')!='no' else 2 if w.tags.get('tunnel','no')!='no' else 0
 for item in sh.get_parts(line):
  if item.geom_type!='LineString' or item.length<1:continue
  item=item.simplify(.68)
  roads.append((width,flag,nameid,item))
print('ways',len(roads),len(polys),len(names),flush=True)
dump('names',json.dumps(list(names),ensure_ascii=False).encode())
out=bytearray();num=0
for width,flag,nameid,l in roads:
 pts=np.rint(np.asarray(l.coords)*4).astype(int)
 out.extend(struct.pack('<BBHHii',width,flag,nameid,len(pts),*pts[0]))
 delta=np.diff(pts,axis=0)
 assert not len(delta) or np.abs(delta).max()<32767
 out.extend(delta.astype('<i2').tobytes())
 if len(out)>860000:
  dump('road'+str(num),bytes(out));out.clear();num+=1
if out:dump('road'+str(num),bytes(out))
def raster(items,step,dtype='uint8'):
 return rasterize(items,out_shape=(42000//step+1,74000//step+1),transform=Affine(step,0,-37000-step/2,0,step,-21000-step/2),dtype=dtype)
land=np.load(D/'city.npy')
h=np.load(D/'surface.npy')
base=nd.percentile_filter(h,15,size=3)
t=nd.gaussian_filter(base,1.2)
grades=nd.gaussian_filter(t,1.45)
roads.sort(key=lambda r:r[0])
strips=[(l.buffer(w*.5+3,quad_segs=2),w)for w,f,n,l in roads]
mask=raster(strips,10)
wet=raster([(s,1)for s in polys],10)
sea=(land==0)&(nd.zoom(h,(4201/1681,7401/2961),order=1)<1.8)
sea|=nd.binary_fill_holes(sea,structure=np.ones((3,3)))&(land==0)
wet[sea]=1
wet[mask>0]=0
dump('water',np.packbits(wet.ravel()).tobytes())
dump('limits',np.packbits(land.ravel()).tobytes())
np.save(D/'wet',wet)
r=nd.maximum_filter(mask,size=5)[::2,::2]
blend=nd.zoom(r.astype(float),(1681/2101,2961/3701),order=1)
hh=np.where(blend>1,grades,.64*t+.36*h)
hh=np.maximum(.65,hh)
for i,a in enumerate(np.array_split(np.rint(hh*4).astype('<u2'),12)):dump('terrain'+str(i),a.tobytes())
print('finished',flush=True)
