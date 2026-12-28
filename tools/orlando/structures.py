import osmium,math,pyproj,json,os,shapely as sh
from shapely.geometry import Polygon,LineString,box
from pathlib import Path
import gzip
D=Path('.working/orl')
proj=pyproj.Transformer.from_crs(4326,'+proj=aeqd +lon_0=-81.470 +lat_0=28.475 +datum=WGS84 +units=m',always_xy=True)
border=box(-4000,-11000,11000,5000).difference(box(-1600,-1600,1600,1600))
tags=[];roads=[]
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('building','building:part','highway')):
 if not w.is_way():continue
 b=w.tags.get('building')or w.tags.get('building:part')
 road=w.tags.get('highway')
 if not b and not (road in ['motorway','motorway_link','trunk','trunk_link','primary','secondary'] and w.tags.get('bridge')):continue
 pts=[(n.lon,n.lat)for n in w.nodes if n.location.valid()]
 if len(pts)<2:continue
 x,y=proj.transform(*zip(*pts));line=[(round(u,2),round(-v,2))for u,v in zip(x,y)]
 if not border.contains(LineString(line)):continue
 if b and len(line)>3:
  poly=Polygon(line)
  if poly.area<80 or not poly.is_valid:continue
  try:
   value=w.tags.get('height','')
   height=float(value.split()[0].strip('m'))*(.3048 if 'ft' in value else 1) if value else float(w.tags.get('building:levels','0'))*3.4
  except:continue
  if height>3:tags.append((poly,round(height,1),w.tags.get('name','')))
 elif road:
  try:lanes=int(w.tags.get('lanes','1'))
  except:lanes=1
  try:layer=max(1,min(6,int(w.tags.get("layer","1"))))
  except ValueError:layer=1
  roads.append([w.tags.get('name','') or w.tags.get('ref',''),max(6,lanes*3.65+2.7),line,layer,w.tags.get('oneway')=='yes'])
print('tags',len(tags),'bridges',len(roads),flush=True)
if tags:
 index=sh.STRtree([a[0]for a in tags])
 P=Path('assets/stages/orlando');result={}
 blocks=sum([json.load(gzip.open(P/f'blocks{i}.gz')) for i in range(10)],[])
 for i,(height,ring) in enumerate(blocks):
  poly=Polygon([(x/10,y/10)for x,y in ring])
  if not poly.is_valid:continue
  hits=index.query(poly,predicate='intersects')
  overlap=0
  for k in hits:
   other,h,name=tags[k]
   coverage=other.intersection(poly).area/min(poly.area,other.area)
   if coverage>.52 and h>overlap:overlap=h;result[i]=[h,name]
 print('matched',len(result),sorted(result.items(),key=lambda a:-a[1][0])[:14])
 (P/'surveys.gz').write_bytes(gzip.compress(json.dumps([result,roads],separators=(',',':')).encode(),mtime=0))
