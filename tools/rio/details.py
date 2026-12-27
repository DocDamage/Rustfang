"""Resolve OSM height tags and remove satellite roofs across road centrelines."""
from geo import *
from shapely.geometry import Polygon,LineString
import osmium,struct
polys=[];heights=[];roads=[]
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('height','building:levels','highway')):
 if not w.is_way():continue
 b=w.tags.get('building')
 r=w.tags.get('highway')
 if not b and (r not in ['motorway','trunk','primary','secondary','tertiary','residential','unclassified','motorway_link','trunk_link','primary_link'] or w.tags.get('tunnel') or w.tags.get('bridge') or w.tags.get('covered')):continue
 pts=[(n.lon,n.lat)for n in w.nodes if n.location.valid()]
 if len(pts)<2:continue
 x,z=local(*zip(*pts))
 if b and len(pts)>3 and w.is_closed():
  try:h=float(w.tags.get('height','0').lower().replace('m','').replace(',','.')) or float(w.tags.get('building:levels','0'))*3.15
  except ValueError:continue
  if not 3<h<240:continue
  poly=Polygon(zip(x,z))
  if not poly.is_valid or poly.area<24:continue
  polys.append(poly);heights.append(round(h,1))
 elif not b:roads.append(LineString(zip(x,z)))
print('sources',len(polys),len(roads),flush=True)
index=sh.STRtree(polys)
street=sh.STRtree(roads)
metadata={};omit=[];batch=[];ids=[]
def flush():
 a=np.array(batch,dtype=object)
 i,j=index.query(a,predicate='intersects')
 if len(i):
  others=np.take(index.geometries,j)
  ratios=sh.area(sh.intersection(a[i],others))/sh.area(a[i])
  for k in np.argsort(ratios):
   if ratios[k]>.52:metadata[ids[i[k]]]=heights[j[k]]
 i,j=street.query(a,predicate='intersects')
 if len(i):
  overlap=sh.length(sh.intersection(a[i],np.take(street.geometries,j)))
  omit.extend(ids[k] for k in np.unique(i[overlap>3]))
 batch.clear();ids.clear()
count=0
for part in range(len(list(P.glob('build*.gz')))):
 data=gzip.open(P/f'build{part}.gz').read();k=0
 while k<len(data):
  u,v,length=struct.unpack_from('<hhI',data,k);k+=8;end=k+length
  while k<end:
   x,z,n,h=struct.unpack_from('<HHBB',data,k);k+=6;x+=u*2000;z+=v*2000
   pts=[(x/4,z/4)]
   for dx,dz in struct.iter_unpack('<hh',data[k:k+4*(n-1)]):pts.append(((x+dx)/4,(z+dz)/4))
   k+=4*(n-1)
   poly=Polygon(pts)
   if poly.is_valid:batch.append(poly);ids.append(count)
   else:omit.append(count)
   count+=1
   if len(batch)==16000:flush()
if batch:flush()
print('heights',len(metadata),'omit',len(omit),flush=True)
dump('details',json.dumps([metadata,sorted(omit)],separators=(',',':')).encode())
