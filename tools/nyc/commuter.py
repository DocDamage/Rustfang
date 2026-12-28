"""Clip LIRR / Metro-North feed trips to consecutive NYC stops, keeping shape geometry."""
from geo import D,P,xy,save
from collections import defaultdict
from shapely.geometry import LineString,Point
from shapely.ops import substring
import csv,io,zipfile,gzip,functools,math

mask=gzip.decompress(b''.join(f.read_bytes() for f in sorted(P.glob('mask*.bin'))))
def inside(x,z):
 i,j=round((x+26000)/5),round((z+19000)/5)
 return 0<=i<=10400 and 0<=j<=10000 and (mask[j*5201+(i>>1)]>>(4*(i&1)))&7

stops={};legs=[];seen=set()
for network in ['lirr','mnr']:
 f=zipfile.ZipFile(D/(network+'.zip'))
 def rows(k):return csv.DictReader(io.TextIOWrapper(f.open(k+'.txt'),encoding='utf-8-sig'))
 for r in rows('stops'):
  x,z=map(round,xy(float(r['stop_lon']),float(r['stop_lat'])))
  if inside(x,z) and r['stop_name'] not in ('Highbridge Yard','Hillside Facility'):stops[network+r['stop_id']]=[r['stop_name'],x,z]
 names={r['route_id']:r['route_long_name'].replace(' Branch','') for r in rows('routes')}
 shapes=defaultdict(list)
 for r in rows('shapes'):
  shapes[r['shape_id']].append((int(r['shape_pt_sequence']),float(r['shape_pt_lon']),float(r['shape_pt_lat'])))
 @functools.lru_cache(None)
 def path(k):
  _,x,y=zip(*sorted(shapes[k]))
  return LineString(list(zip(*xy(x,y))))
 trips={r['trip_id']:(names[r['route_id']],r['shape_id']) for r in rows('trips')}
 runs=defaultdict(list)
 for r in rows('stop_times'):
  runs[r['trip_id']].append((int(r['stop_sequence']),network+r['stop_id']))
 for trip,run in sorted(runs.items(),key=lambda it:-len(it[1])):
  line,key=trips[trip]
  if not shapes[key]:continue
  seq=[s for _,s in sorted(run)]
  for j,(a,b) in enumerate(zip(seq,seq[1:])):
   if a not in stops or b not in stops or (line,a,b) in seen:continue
   route=path(key)
   start,end=[Point(stops[s][1:]) for s in [a,b]]
   part=substring(route,route.project(start),route.project(end))
   if part.length<10 or part.length>start.distance(end)*3:continue
   points=[]
   for x,y in part.coords:
    pt=[round(x,1),round(y,1)]
    if not points or pt!=points[-1]:points.append(pt)
   if max(start.distance(Point(points[0])),end.distance(Point(points[-1])))>300:continue
   following=seq[j+2] if j+2<len(seq) and seq[j+2] in stops else None
   legs.append([line,a,b,following,points])
   seen.add((line,a,b))
active={l[1] for l in legs}
print('unlinked',[(s,v[0]) for s,v in stops.items() if s not in active])
for n in ['lirr','mnr']:
 print(n,len([s for s in active if s.startswith(n)]),sum(l[1].startswith(n) for l in legs))
 print([v[0] for s,v in stops.items() if s.startswith(n)])
print(save('commuter',[stops,legs]))
