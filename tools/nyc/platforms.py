"""Compile horizontal passenger geometry and station types in the game's metric CRS."""
from geo import D,P,save,xy,sh,np,json,gzip
from collections import defaultdict,Counter
from shapely.affinity import affine_transform
from math import sin,cos,atan2,pi
import csv,re
folder=D/'station'
def data(k):return json.load(gzip.open(P/(k+'0.bin')))
sub,shapes,routes=data('transit')
rail,legs=data('commuter')
stops={**sub,**{a:rail[a] for _,a,*_ in legs}}
meta={r['gtfs_stop_id']:r for r in csv.DictReader(open(folder/'subway.csv'))}
paths=defaultdict(list)
for route,seq,key in routes:
 for id,i in seq:
  path=shapes[key]
  paths[id].append(sh.LineString(path[max(0,i-12):i+13]))
for _,a,b,_,path in legs:
 paths[a].append(sh.LineString(path[:10]))
 paths[b].append(sh.LineString(path[-10:]))
def bearing(line):
 p=line.coords
 return atan2(p[-1][0]-p[0][0],p[-1][1]-p[0][1])
def axis(area):
 corners=list(area.minimum_rotated_rectangle.exterior.coords)
 return bearing(max([sh.LineString([a,b]) for a,b in zip(corners,corners[1:])],key=lambda v:v.length))
def metric(pts):
 x,z=xy(*zip(*pts))
 return list(zip(x,z))
gates=[];lines=[];plats=[]
for kind,osm,t,pts in json.load(open(folder/'access.json')):
 if not pts:continue
 q=metric(pts)
 if kind=='platform' and len(q)>=2:
  area=len(q)>3 and q[0]==q[-1]
  poly=sh.Polygon(q).buffer(0) if area else sh.LineString(q).buffer(1.65,cap_style='flat')
  if poly.area<28 or poly.length<48:continue
  net=t.get('network','')
  if net in ('PATH','AirTrain JFK','NJ Transit','Hudson-Bergen Light Rail','Newark Light Rail'):continue
  typ='rail' if re.search('LIRR|Metro-North|Amtrak|Long Island',net) or t.get('train')=='yes' else 'sub'
  plats.append((poly,t,typ,axis(poly),osm,area))
 elif kind in ('rail','subway') and len(q)>1 and not t.get('service')=='yard':
  lines.append((sh.LineString(q),kind))
 elif kind in ('bench','vending_machine','steps','elevator') and (t.get('level') or t.get('layer') or kind=='steps'):
  gates.append((sh.Point(q[0]),kind,q[-1]))
def index(a):return sh.STRtree([v[0] for v in a])
ptree,ltree,gtree=map(index,[plats,lines,gates])
out={}
for id,(name,x,z) in stops.items():
 origin=sh.Point(x,z);subway=id in sub;typ='sub' if subway else 'rail'
 direct=sorted(paths[id],key=lambda v:-v.length)
 yaw=bearing(direct[0])
 candidates=[]
 for j in ptree.query(origin.buffer(155 if subway else 250)):
  poly,t,k,angle,osm,area=plats[j]
  if typ!=k:continue
  services=re.search(r'\(([A-Z0-9, ]+)\)$',t.get('name',''))
  # Jamaica-Van Wyck has an outdated service suffix in this OSM snapshot.
  if id!='G07' and subway and services and id in meta:
   if set(services[1].replace(' ','')).isdisjoint(meta[id]['daytime_routes']):continue
  if id=='lirr349' and t.get('network')!='LIRR':continue
  if id=='mnr1' and 'Metro-North' not in t.get('network',''):continue
  gap=poly.distance(origin)
  tag=t.get('gtfs:stop_id','').rstrip('NS')
  if tag in stops and tag!=id and {id,tag}!={'R09','718'}:continue
  score=gap+abs(sin(angle-yaw))*48-(90 if id==tag else 0)
  candidates.append((score,j))
 candidates.sort()
 matched=[]
 if candidates and candidates[0][0]<95:
  best=plats[candidates[0][1]]
  angle=best[3]
  if cos(angle-yaw)<0:angle+=pi
  for score,j in candidates:
   poly,t,k,u,osm,area=plats[j]
   if abs(sin(angle-u))>.36 or poly.distance(best[0])>(38 if subway else 115):continue
   if poly.distance(origin)>(max(40,best[0].distance(origin)+12) if subway else 160):continue
   matched.append(plats[j])
  yaw=angle
 c,s=cos(yaw),sin(yaw)
 def local(g):return affine_transform(g,[c,-s,s,c,-x*c+z*s,-x*s-z*c])
 def pts(g):return [[round(u,2),round(v,2)] for u,v in g.coords]
 polygons=[];levels=[]
 for poly,t,_,_,osm,area in matched:
  try:level=float(t.get('level'))
  except:level=None
  if not area:
   # Line-only OSM ways may trace an edge. Retain the landward side when
   # clipping the inferred deck to the train swept envelope.
   original=poly
   nearby=[lines[j][0] for j in sorted(ltree.query(poly.buffer(6))) if lines[j][1]=='rail']
   if nearby:
    track=sh.union_all(nearby)
    offset=track.distance(poly.centroid)
    if offset>3.3:
     frame=local(original)
     l,a,r,b=frame.bounds
     limit=affine_transform(sh.box(l-2,a,r+2,b),[c,s,-s,c,x,z])
     poly=poly.buffer(min(1.45,offset-3.3),join_style='mitre').intersection(limit)
    trimmed=poly.difference(track.buffer(1.65))
    if trimmed.area>poly.area*.25:poly=trimmed
  for part in sh.get_parts(local(poly)):
   if part.area>28:polygons.append([osm,int(area),pts(part.exterior),level,t.get('ref','')])
  try:levels.append(float(t['level']))
  except:pass
 if not polygons:raise ValueError(f'No platform geometry for {id} {name}')
 union=sh.union_all([sh.Polygon(p).buffer(0) for _,_,p,*rest in polygons])
 left,start,right,end=union.bounds
 rails=[];access=[]
 for j in sorted(ltree.query(origin.buffer(480))):
  g,k=lines[j]
  if subway!=(k=='subway') and not id.startswith('S'):continue
  for part in sh.get_parts(local(g).intersection(sh.box(left-6,start-5,right+6,end+5))):
   if not isinstance(part,sh.LineString) or part.length<3 or abs(sin(bearing(part)))>.5:continue
   rails.append(pts(part))
 for j in sorted(gtree.query(origin.buffer(480))):
  g,k,last=gates[j];v=local(g)
  if union.distance(v)>1.55:continue
  access.append([k,pts(v)[0],pts(local(sh.Point(last)))[0]])
 out[id]=[round(yaw,7),polygons,rails,access,meta.get(id,{}).get('structure','Rail'),float(np.median(levels)) if levels else None,
          [round(i,2) for i in union.bounds]]
for id in ['128','127','725','902','A27','A28','R16','lirr237','lirr349','mnr1']:
 v=out.get(id)
 if v:print(id,list(map(len,v[1:4])),v[4:])
print(len(out),Counter(len(v[1]) for v in out.values()),Counter(k for v in out.values() for k,_,_ in v[3]))
print(save('platforms',out))
