import osmium as os,pyproj,json,sys
from fetch import west
t=pyproj.Transformer.from_crs(4326,6433,always_xy=True)
roads=[];build=[];water=[]
for w in os.FileProcessor(sys.argv[1]).with_locations().with_filter(os.filter.EntityFilter(os.osm.WAY)).with_filter(os.filter.KeyFilter("highway","building","natural","waterway")):
 if not w.nodes or not w.nodes[0].location.valid():continue
 l=w.nodes[0].location
 if west:
  if not(-73.76<l.lon<-73.30 and 40.965<l.lat<41.24):continue
 elif not(-73.42<l.lon<-72.96 and 41.08<l.lat<41.30):continue
 a=w.tags; h=a.get('highway');b=a.get('building')
 if h and h not in 'motorway motorway_link trunk trunk_link primary primary_link secondary secondary_link tertiary tertiary_link residential unclassified living_street service'.split():continue
 if h=='service' and a.get('service') in ('driveway','parking_aisle'):continue
 if not(h or b or a.get('natural') in ('water','coastline') or a.get('waterway')):continue
 p=[[round(x-291000,1),round(205200-y,1)]for x,y in t.itransform((n.lon,n.lat)for n in w.nodes if n.location.valid())]
 if len(p)<2:continue
 if h:roads.append([w.id,dict(a),p])
 elif b:build.append([w.id,dict(a),p])
 else:water.append([w.id,dict(a),p])
for n,v in [('osm',roads),('houses',build),('water',water)]:
 print(n,len(v));json.dump(v,open(n+'.json','w'))
