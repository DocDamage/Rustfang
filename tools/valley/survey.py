"""Extract Route 80 and the Connecticut valley from a local Connecticut OSM PBF."""
import json, sys
import osmium, pyproj
project=pyproj.Transformer.from_crs(4326,6433,always_xy=True)
keys='highway landuse amenity building leisure natural shop name ref construction crop surface access bridge lanes waterway building:levels oneway'.split()
def emit(i,t,l):
 a,b=l[0]
 if not (-73.41<a<-71.90 and 41.245<b<42.035):return
 q={k:t[k] for k in keys if k in t}
 if 'building' in q:q.pop('name',None)
 x,y=project.transform(*zip(*l))
 path=[[round(u-291000,1),round(205200-v,1)] for u,v in zip(x,y)]
 print(json.dumps([i,q,path],separators=(',',':')))
class Map(osmium.SimpleHandler):
 def node(self,n):
  if n.tags.get('amenity') in ['school','college'] or n.tags.get('shop')=='farm':emit(-n.id,n.tags,[(n.location.lon,n.location.lat)])
 def way(self,w):
  if not any(t in w.tags for t in ['highway','building','landuse','amenity','waterway','natural']):return
  i=w.nodes[0] if len(w.nodes) else None
  if not i or not i.location.valid() or not (-73.41<i.lon<-71.90 and 41.245<i.lat<42.035):return
  if (i.lon<-72.94 or i.lon>-72.34 or i.lat>41.43 and i.lon<-72.74) and (i.lat<41.66 or "highway" not in w.tags):return
  if w.tags.get('access') in ('private','no','military') or 'military' in w.tags:return
  emit(w.id,w.tags,[(i.lon,i.lat) for i in w.nodes if i.location.valid()])
Map().apply_file(sys.argv[1],locations=True,idx='sparse_mem_array')
