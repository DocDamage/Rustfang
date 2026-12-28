from pack import *
import shapefile,pyproj,shapely as sh
from shapely.geometry import shape,LineString
from shapely.ops import transform
from rasterio.features import rasterize
from affine import Affine
t=pyproj.Transformer.from_crs(4269,6433,always_xy=True)
def loc(x,y):
 a,b=t.transform(x,y);return np.array(a)-291000,205200-np.array(b)
zone=sh.union_all([transform(loc,shape(a.shape.__geo_interface__))for a in shapefile.Reader('towns.zip').iterShapeRecords() if a.record.NAME in towns]).buffer(15)
print(zone.bounds)
if west:
 # Use the previous survey boundary to avoid painting crossing ways twice.
 old=sh.union_all([transform(loc,shape(a.shape.__geo_interface__)) for a in shapefile.Reader('towns.zip').iterShapeRecords() if a.record.NAME=='Westport'])
 survey=sh.union_all([sh.box(i*5000,j*5000,i*5000+5000,j*5000+5000) for i,j in cells])
 zone=zone.difference(old.buffer(15)).intersection(survey)
sh.prepare(zone)
roads=[];signs=[];bridges=[]
for id,tags,p in json.load(open('osm.json')):
 h=tags['highway'];line=LineString(p)
 if not sh.intersects(zone,line):continue
 ref=tags.get('junction:ref','');name=tags.get('name',tags.get('ref',''))
 if h in ('motorway','motorway_link'):
  if ref and tags.get('destination'):signs.append([ref,tags['destination'].split(';')[0],p[:2]])
  continue
 if h=='service'and not name:continue
 try:lanes=int(tags['lanes'])
 except:lanes=2
 w=5 if h=='service'else 7 if h in ['living_street','residential','unclassified']else max(5,round(3.4*min(6,lanes)+1))
 for g in sh.get_parts(sh.intersection(line,zone)if not sh.contains(zone,line)else line):
  if g.geom_type!='LineString'or g.length<1:continue
  path=[[round(a,1),round(b,1)]for a,b in g.simplify(.35).coords]
  roads.append([name,w,path])
  if tags.get('bridge') in ('yes','viaduct','movable')and g.length>8:bridges.append([id,w,path])
for i in range(0,len(roads),4000):write('streets'+str(i//4000),roads[i:i+4000])
print(len(roads),len(signs),len(bridges))
write('roads',dict(files=math.ceil(len(roads)/4000),signs=signs))
json.dump(bridges,open('bridges.json','w'))
water=[]
for id,tags,p in json.load(open('water.json')):
 if tags.get('natural')=='water' and p[0]==p[-1]and len(p)>3:water.append(sh.Polygon(p))
for i,j in new_cells:
 x,z=i*5000,j*5000
 local=[w for w in water if w.intersects(sh.box(x,z,x+5000,z+5000))]
 wet=rasterize(local,out_shape=(1250,1250),transform=Affine(4,0,x,0,4,z),dtype='uint8') if local else np.zeros((1250,1250),'u1')
 g=grid(i,j,'dem')[:-1,:-1]
 wet[(g<-.05)|((g==0)&(j>=2))]=1
 write('water'+str(i)+'_'+str(j),np.packbits(wet).tobytes())
