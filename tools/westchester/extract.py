"""Clip New York OSM to lower Westchester. Run inside the survey cache."""
import osmium, json, gzip
from collections import Counter
kinds='motorway trunk primary secondary tertiary residential living_street unclassified service road motorway_link trunk_link primary_link secondary_link tertiary_link'.split()
counts=Counter()
with gzip.open('ways.gz','wt',compresslevel=2) as out:
 for w in osmium.FileProcessor('state.pbf').with_locations('flex_mem').with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('highway','building','natural','landuse','leisure')):
  if not w.nodes or not w.nodes[0].location.valid():continue
  a=w.nodes[0].location
  if not(-73.96<a.lon<-73.59 and 40.85<a.lat<41.115):continue
  tags=w.tags; h=tags.get('highway'); typ=''
  if h in kinds:
   if h=='service' and not tags.get('name') and tags.get('service') in ('parking_aisle','driveway'):continue
   typ='road'
  elif w.is_closed():
   if tags.get('building','no') not in ('no','roof'):typ='house'
   elif tags.get('natural') in ('wood','scrub','grassland') or tags.get('landuse') in ('grass','forest','meadow','recreation_ground','cemetery') or tags.get('leisure') in ('park','garden','golf_course','pitch'):typ='green'
  if not typ:continue
  points=[[n.lon,n.lat] for n in w.nodes if n.location.valid()]
  if len(points)<2:continue
  counts[typ]+=1
  keep={k:v for k,v in dict(tags).items() if k in ('ref','highway','name','building','height','building:levels','bridge','tunnel','layer','oneway','lanes','junction:ref','destination','destination:ref','destination:street','width')}
  out.write(json.dumps([typ,w.id,keep,points],separators=(',',':'))+'\n')
print(counts)
