"""Compare complete centerlines against the connected game's instantiated roads."""
from pathlib import Path
import numpy as np, shapely as sh, json, csv, gzip, sys, collections
from pyproj import Transformer
ct=Transformer.from_crs(4326,6433,always_xy=True)
ny=Transformer.from_crs(4326,'+proj=aeqd +lon_0=-73.98513 +lat_0=40.758 +datum=WGS84 +units=m',always_xy=True)
def project(points):
 lon,lat=np.array(points).T
 x,y=ct.transform(lon,lat)
 u,v=ny.transform(lon,lat)
 x-=291000
 z=205200-y
 w=np.clip((-69200-x)/5000,0,1)
 w=w*w*(3-2*w)
 return np.column_stack((x+w*(u-90250-x),z+w*(60500-v-z)))
base=Path(sys.argv[1])
read=lambda k:json.loads((base/(k+'.json')).read_text())
out=Path('docs/i95');out.mkdir(exist_ok=True,parents=True)
game=collections.defaultdict(list)
for name,a in read('roads'):
 if a and len(a)>1 and name and name.startswith('95-'):game[name].append(sh.LineString([p[:2] for p in a]))
game['95-N']+=[sh.LineString(a) for n,a in read('roads') if n=='I-95']
def deviation(line,refs):
 if not refs:return -1
 g=sh.union_all(refs)
 return round(float(sh.distance(sh.points(sh.get_coordinates(sh.segmentize(line,3))),g).max()),3)
def report(name,header,rows):
 with (out/(name+'.csv')).open('w',newline='') as f:
  c=csv.writer(f,lineterminator='\n');c.writerow(header.split());c.writerows(rows)
 print(name,len(rows),collections.Counter(a[2] for a in rows).most_common(6))
probes=[]
def probe(id,line):
 for pct in [.1,.5,.9]:
  pos=line.length*pct
  before,after=line.interpolate(max(0,pos-1)),line.interpolate(min(line.length,pos+1))
  q=line.interpolate(pos)
  probes.append([id,pct,*[round(x,3) for x in (q.x,q.y,after.x-before.x,after.y-before.y)]])
rows=[]
for feature in read('ctdot'):
 a=feature['attributes']
 if a['TOWN_NAME'] not in 'NEW HAVEN|WEST HAVEN|ORANGE|MILFORD|STRATFORD|BRIDGEPORT|FAIRFIELD|WESTPORT|NORWALK|DARIEN|STAMFORD|GREENWICH'.split('|'):continue
 n=a['ROUTE_ID']
 for path in feature['geometry']['paths']:
  line=sh.LineString([(x-291000,205200-y) for x,y in path])
  if a['ROAD_TYPE']!='M':probe(a['OBJECTID'],line)
  rows.append([a['OBJECTID'],n,a['ROAD_TYPE'],a['TOWN_NAME'],round(line.length,1),deviation(line,game[n])])
report('connecticut','objectid route type municipality length_m max_offset_m',rows)
print('CT exceptions',[(r[0],r[1],r[-1]) for r in rows if not 0<=r[-1]<1][:35])
ways,exits,pois=read('survey')
decks=json.load(gzip.open('assets/stages/elm-city/westchester/decks.gz'))[0]
keys={str(r[2]):sh.LineString([a[:2] for a in r[-1]]) for r in decks}
city=[sh.LineString(np.array([a[:2] for a in path])+[-90250,60500]) for _,path in read('nyroads') if len(path)>1]
tree=sh.STRtree(city)
nodes=set();links={};main=set()
for k,(t,a) in ways.items():
 if t['highway']=='motorway' and 'I 95' in t.get('ref','').split(';'):
  main.add(k);nodes.update(p[0] for p in a)
 if t['highway']=='motorway_link':links[k]=a
used=set()
while True:
 more={k for k,a in links.items() if k not in used and (a[0][0] in nodes or a[-1][0] in nodes)}
 if not more:break
 used.update(more)
 nodes.update(p[0] for k in more for p in links[k])
rows=[];signs=[]
for k in sorted(main|used,key=int):
 t,a=ways[k]
 if max(p[1] for p in a)<-73.83 or min(p[1] for p in a)>-72.88:continue
 line=sh.LineString(project([p[1:] for p in a]))
 if line.centroid.x < -76465 or line.centroid.x>2425:continue
 for i,(n,lon,lat) in enumerate(a):
  if str(n) not in exits:continue
  tag=exits[str(n)][0]
  x,z=line.coords[i]
  if x< -76465 or x>2425:continue
  u,v=line.coords[min(i+1,len(a)-1)];l,b=line.coords[max(0,i-1)]
  signs.append([n,tag.get('ref',''),tag.get('name',''),round(x,1),round(z,1),round(u-l,2),round(v-b,2),k in main])
 if line.centroid.x> -62720:continue
 parts=([keys[k]] if k in keys else [])+[city[i] for i in tree.query(line,predicate='dwithin',distance=10)]
 if k in used:probe(int(k),line)
 rows.append([k,t.get('junction:ref',''),t['highway'],t.get('destination',''),round(line.length,1),deviation(line,parts)])
report('new-york','way junction type destination length_m max_offset_m',rows)
print('NY exceptions',[(r[0],r[1],r[-1]) for r in rows if not 0<=r[-1]<2][:30])
signs=sorted({r[0]:r for r in sorted(signs,key=lambda a:a[-1])}.values(),key=lambda r:-r[3])
report('junctions','node number name x z direction_x direction_z main',signs)
print('junctions',' '.join(r[1] for r in signs))
# Only mainline departures get a through-road gantry. Secondary splits have
# their own entry in the inventory and are not duplicate through exits.
branches=collections.defaultdict(list)
for k,(t,a) in ways.items():
 if t.get('destination') or t.get('destination:ref'):
  branches[a[0][0]].append(t)
boards=[]
for n,ref,_,x,z,dx,dz,direct in signs:
 if not direct or not ref:continue
 tags=branches[n]
 tags.sort(key=lambda a:a['highway']!='motorway_link')
 if not tags:raise ValueError('No destination for '+str(n))
 t=tags[0]
 title=t.get('destination','').replace(';',' • ')
 sub=t.get('destination:ref','').replace(';',' • ')
 if not title:title,sub=sub,''
 if len(title)>34:title=title.split(' • ')[0]
 if n==2398288706:title='White Plains • Cuomo Bridge'
 boards.append([n,ref.replace(';','–'),title,sub,x,z,dx,dz,t.get('exit_to','')])
(out.parent.parent/'src/stages/crossroads/i95-boards.js').write_text(
 '// OpenStreetMap contributors (ODbL). Regenerate with tools/i95/audit.py.\nexport const boards=[\n'+
 ',\n'.join(' '+json.dumps(row,ensure_ascii=False) for row in boards)+'\n];\n')
print('numbered approaches',len(boards))

(out/'probes.json').write_text(json.dumps(probes,separators=(',',':'))+'\n')
