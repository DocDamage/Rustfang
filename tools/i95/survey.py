"""Scan both Geofabrik extracts for signed junction nodes and road geometry."""
import osmium,sys,json,re
from pathlib import Path
class Survey(osmium.SimpleHandler):
 def __init__(self):
  super().__init__()
  self.ways={};self.exits={};self.pois=[]
 def point(self,p):
  return [p.lon,p.lat]
 def valid(self,p):
  return p.valid() and -73.95<p.lon<-72.85 and 40.8<p.lat<41.41
 def node(self,n):
  if not n.tags or not self.valid(n.location):return
  t=n.tags
  if t.get('highway')=='motorway_junction':self.exits[n.id]=[dict(t),self.point(n.location)]
  if self.interest(t):self.pois.append([dict(t),self.point(n.location)])
 def interest(self,t):
  return t.get('amenity') in ('stripclub','strip_club','swingerclub') or re.search(r"gentlemen|keepers|ruby.s ii|mystique|scores new|golden banana|platinum dolls|golden glow|dollhouse|strip club|scruples|catwalk|gold club|curly.s|fantasy island|the palladium|crystal palace|sapphire|shakers|vixen",t.get('name',''),re.I)
 def way(self,w):
  if not w.nodes or not self.valid(w.nodes[0].location):return
  if self.interest(w.tags):self.pois.append([dict(w.tags),self.point(w.nodes[0].location)])
  if w.tags.get('highway') not in ('motorway','trunk','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link','services','rest_area'):return
  self.ways[w.id]=[dict(w.tags),[[n.ref,n.lon,n.lat] for n in w.nodes if n.location.valid()]]
s=Survey()
for f in sys.argv[1:]:
 s.apply_file(f,locations=True,idx='flex_mem')
 print(f,len(s.ways),len(s.exits),flush=True)
Path('survey.json').write_text(json.dumps([s.ways,s.exits,s.pois]))
