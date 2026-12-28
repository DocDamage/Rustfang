"""Match businesses to the building edge nearest their mapped position."""
from geo import *
import osmium,struct
from collections import Counter
boundary=sh.union_all([g for _,g in city()]).simplify(2)
sh.prepare(boundary)
points=[];signals=set();furniture=[]
for n in osmium.FileProcessor(str(D/'city.osm.pbf')).with_filter(osmium.filter.EntityFilter(osmium.osm.NODE)).with_filter(osmium.filter.KeyFilter('shop','tourism','amenity','emergency','highway','railway')):
 t=n.tags
 kind=t.get('shop') or t.get('amenity') or t.get('tourism')
 item=t.get('highway') or t.get('emergency')
 name=t.get('name','')
 if item not in ('bus_stop','traffic_signals','fire_hydrant','street_lamp') and not (kind and name):continue
 x,z=map(round,xy(n.location.lon,n.location.lat))
 if not sh.contains_xy(boundary,x,z):continue
 if item=='traffic_signals':signals.add((x,z))
 elif item in ('bus_stop','fire_hydrant','street_lamp'):furniture.append([x,z,{'bus_stop':0,'fire_hydrant':1,'street_lamp':2}[item]])
 elif kind and name and kind not in ('parking','parking_entrance','bench','bicycle_parking','bicycle_rental','school','place_of_worship','attraction','artwork','charging_station','ferry_terminal'):
  points.append((x,z,kind,name[:45]))
print(len(points),len(signals),len(furniture),flush=True)
def read(key):
 return gzip.decompress(b''.join(p.read_bytes()for p in sorted(P.glob(key+'*.bin'),key=lambda p:int(p.stem[len(key):]))))
a=read('build');count=json.loads(read('manifest'))['stats']['buildings']
tree=sh.STRtree(sh.points([(x,z)for x,z,_,_ in points]))
matches={};k=0
for i in range(count):
 x,z,n,h=struct.unpack_from('<iiBH',a,k);k+=11;end=k+4*(n-1)
 if i not in (4,8,604728,621087,1067557) and n>=3:
  pts=[(x/4,z/4)]+[((x+u)/4,(z+v)/4)for u,v in struct.iter_unpack('<hh',a[k:end])]
  X,Z=zip(*pts)
  if max(X)-min(X)>5 and max(Z)-min(Z)>5:
   candidates=tree.query(sh.box(min(X)-3,min(Z)-3,max(X)+3,max(Z)+3))
   if len(candidates):
    poly=sh.Polygon(pts)
    for j in candidates:
     u,v,kind,name=points[j]
     d=poly.distance(sh.Point(u,v))
     if d>3 or j in matches and d>=matches[j][0]:continue
     edge=None;dist=40
     for l,((r,s),(R,S)) in enumerate(zip(pts,pts[1:]+pts[:1])):
      dx,dz=R-r,S-s;length=np.hypot(dx,dz)
      if length<4:continue
      pos=max(2,min(length-2,((u-r)*dx+(v-s)*dz)/length))
      gap=np.hypot(r+pos*dx/length-u,s+pos*dz/length-v)
      if gap<dist:dist=gap;edge=[i,l+1,round(pos*10),kind,name]
     if edge:matches[j]=(d,edge)
 k=end
shops=sorted(v[1] for v in matches.values())
print(len(shops),len(set(v[0] for v in shops)),Counter(v[3] for v in shops).most_common(10),flush=True)
print(save('streetlife',[shops,sorted(signals),furniture]))
