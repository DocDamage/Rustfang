"""Use the original city extract. Preserve road record order and verify each match."""
from geo import *
from shapely.geometry import LineString
import osmium,struct
chain=[1203772255,1012102130,1012102131,403460206,1203770224,1203770225,284832993,1203771197,59988624,284832994]
cables=[29189291,29189293,210129474]
tracks={};attrs={};boundary=city().simplify(2);sh.prepare(boundary)
roads=['motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','road','service','pedestrian','track']
raw=b''.join(gzip.open(P/f'road{i}.gz').read() for i in range(3))
off=0;count=0
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('highway','railway','aerialway')):
 if not w.is_way() or len(w.nodes)<2:continue
 kind=w.tags.get('highway','')
 transit=w.id in chain+cables
 if not (transit or kind in roads or kind.endswith('_link')):continue
 pts=[(n.lon,n.lat) for n in w.nodes if n.location.valid()]
 if len(pts)<2:continue
 x,z=local(*zip(*pts))
 if transit:
  tracks[w.id]=np.round(np.column_stack((x,z)),2).tolist()
  if not kind:continue
 if w.tags.get('natural')=='water' or w.tags.get('landuse')=='reservoir':continue
 line=LineString(zip(x,z))
 if not sh.intersects(boundary,line):continue
 if not sh.contains(boundary,line):line=sh.intersection(line,boundary)
 for q in sh.get_parts(line):
  if q.geom_type!='LineString' or q.length<1:continue
  width,flag,name,n,u,v=struct.unpack_from('<BBHHii',raw,off)
  assert [u,v]==np.rint(np.array(q.coords[0])*4).tolist(),(w.id,count)
  if flag or kind in roads[:3] or kind.endswith('_link'):
   try:layer=int(w.tags.get('layer','0'))
   except ValueError:layer=0
   try:lanes=int(w.tags.get('lanes','0'))
   except ValueError:lanes=0
   attrs[count]=[kind,layer,lanes,w.tags.get('oneway','') in ('yes','1','-1') or kind.startswith('motorway'),w.tags.get('name','') or w.tags.get('ref',''),w.id]
  count+=1;off+=14+4*(n-1)
assert count==89094 and off==len(raw)
path=[]
for k in chain:
 if path:assert path[-1]==tracks[k][0]
 path.extend(tracks[k][int(bool(path)):])
dump('mobility',json.dumps([path,[tracks[k] for k in cables],attrs],separators=(',',':'),ensure_ascii=False).encode())
print(len(attrs),len(path))
