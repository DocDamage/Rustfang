from geo import *
import zipfile,io,csv,collections
f=zipfile.ZipFile(D/'mta.zip')
def rows(name):return csv.DictReader(io.TextIOWrapper(f.open(name+'.txt'),encoding='utf-8-sig'))
stops={};parents={}
for r in rows('stops'):
 k=r['stop_id']
 if r['location_type']=='1':stops[k]=[r['stop_name'],*map(round,xy(float(r['stop_lon']),float(r['stop_lat'])))]
 else:parents[k]=r['parent_station']
shapes=collections.defaultdict(list)
for r in rows('shapes'):shapes[r['shape_id']].append(tuple(map(round,xy(float(r['shape_pt_lon']),float(r['shape_pt_lat'])))))
trips={r['trip_id']:(r['route_id'],r['shape_id']) for r in rows('trips')}
runs=collections.defaultdict(list)
for r in rows('stop_times'):
 s=parents.get(r['stop_id'],r['stop_id'])
 if s in stops:runs[r['trip_id']].append(s)
seen=set();routes=[]
for k,path in sorted(runs.items(),key=lambda r:-len(r[1])):
 route,shape=trips[k];points=shapes[shape]
 links={(route,u,v) for u,v in zip(path,path[1:]) if u!=v}
 if not links-seen or not points:continue
 seq=[];j=0
 for s in path:
  _,x,z=stops[s]
  j=min(range(j,len(points)),key=lambda i:(x-points[i][0])**2+(z-points[i][1])**2)
  seq.append([s,j])
 if seq[-1][1]<=seq[0][1]:continue
 seen.update(links);routes.append([route,seq,shape])
lines={s:shapes[s] for _,_,s in routes}
print(len(stops),len(routes),len(lines),len(seen),len(set(q for _,rows,_ in routes for q,i in rows)))
for k,a in stops.items():
 if abs(a[1])+abs(a[2])<390:print(k,a)
json.dump(save('transit',[stops,lines,routes]),open(D/'mta.json','w'))
