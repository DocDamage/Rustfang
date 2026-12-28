"""Extract public platform outlines, vertical circulation and rail paths from BBBike."""
from geo import D
import osmium,json
folder=D/'station'
features=[]
for obj in osmium.FileProcessor(str(folder/'ny.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('railway','highway','indoor','amenity')):
 t=obj.tags
 if t.get('access') in ('no','private'):continue
 kind=t.get('railway')
 if kind not in ('platform','rail','subway'):
  kind=t.get('highway')
  if kind not in ('steps','elevator'):
   kind=t.get('amenity')
   if kind not in ('bench','vending_machine'):continue
 if obj.is_way():
  if not all(n.location.valid() for n in obj.nodes):continue
  coords=[[n.lon,n.lat] for n in obj.nodes]
 elif obj.is_node() and kind in ('elevator','bench','vending_machine'):
  coords=[[obj.location.lon,obj.location.lat]]
 else:continue
 if kind=='platform' and t.get('bus')=='yes':continue
 features.append([kind,obj.id,{k:t[k] for k in ('network','name','subway','gtfs:stop_id','level','layer','ref','train','conveying','service') if k in t},coords])
json.dump(features,open(folder/'access.json','w'))
