from geo import *
import osmium,struct,re
from collections import Counter
from shapely.geometry import Polygon
cityshape=sh.union_all([g for _,g in city()]).simplify(1)
bound=cityshape.buffer(80);bridge=cityshape.buffer(1600);sh.prepare(bound);sh.prepare(bridge)
for_b=bytearray();roads=bytearray();types='motorway trunk primary secondary tertiary residential service unclassified living_street road pedestrian motorway_link trunk_link primary_link secondary_link tertiary_link'.split()
widths=[13,12,13,12,10,9,5,8,6,8,9,7,7,7,6,6]
names={'':0};stats=Counter();park=[];labels=[];tracks=[];entries=[]
near=open(D/'square','w')
def num(s):
 if not s:return 0
 m=re.match(r'([0-9.]+)',s)
 try:return float(m[1])*(.3048 if 'ft' in s or "'" in s else 1)
 except:return 0
def vec(w):
 ll=[(n.lon,n.lat) for n in w.nodes if n.location.valid()]
 if len(ll)<2:return
 return np.rint(np.column_stack(xy(*zip(*ll)))*4).astype('i')
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('building','highway','leisure','railway','place','natural','landuse')):
 t=w.tags
 if w.is_node():
  if t.get('railway') not in ('subway_entrance','station') and t.get('place') not in ('neighbourhood','suburb','quarter'):continue
  x,z=map(round,xy(w.location.lon,w.location.lat))
  if not sh.contains_xy(bound,x,z):continue
  row=[x,z,t.get('name',''),t.get('railway','')]
  if row[3]:entries.append(row)
  elif row[2]:labels.append(row)
  continue
 if not w.is_way() or len(w.nodes)<2:continue
 kind=t.get('highway','');rail=t.get('railway','')
 b=t.get('building','') not in ('','no','roof') and w.is_closed()
 green=(t.get('leisure') in ('park','garden','golf_course','pitch','playground') or t.get('natural') in ('wood','water','beach') or t.get('landuse') in ('grass','forest','cemetery')) and w.is_closed()
 if not (b or green or kind in types or rail in ('rail','subway','light_rail')):continue
 q=vec(w)
 if q is None:continue
 x,z=map(int,q[0]);name=t.get('name','')
 bridgeway=t.get('bridge','no')!='no';tunnel=t.get('tunnel','no')!='no'
 if not sh.contains_xy(bridge if (bridgeway or tunnel) and not b else bound,x/4,z/4):continue
 if b:
  if len(q)<4:continue
  h=num(t.get('height'));levels=num(t.get('building:levels'))
  if h:stats['height']+=1
  elif levels:h=levels*3.23;stats['levels']+=1
  if len(q)>255:q=np.asarray(Polygon(q).simplify(3).exterior.coords,dtype=int)
  if len(q)>255 or len(q)<4 or np.abs(q-q[0]).max()>32767:continue
  if abs(x)<1000 and abs(z)<1650 or name in ['Empire State Building','One World Trade Center','Statue of Liberty','Grand Central Terminal']:
   print(stats['buildings'],name,round(h,1),list(q.min(axis=0)/4),list(q.max(axis=0)/4),file=near)
  for_b.extend(struct.pack('<iiBH',x,z,len(q)-1,min(65535,round(h*10))))
  for_b.extend((q[1:-1]-q[0]).astype('<i2').tobytes());stats['buildings']+=1
 elif green and len(q)>3:park.append((Polygon(q/4),2 if t.get('natural')=='water' else 3 if t.get('natural')=='beach' else 1))
 elif kind in types:
  k=types.index(kind);n=len(q)
  lanes=min(8,int(num(t.get('lanes'))));width=num(t.get('width')) or (lanes*3.25+1 if lanes else widths[k])
  flag=1 if bridgeway else 2 if tunnel else 0
  layer=int(num(t.get('layer')))
  one=t.get('oneway') in ('yes','1','-1') or k==0
  if n>65535 or np.abs(np.diff(q,axis=0)).max()>32767:continue
  key=names.setdefault(name,len(names))
  roads.extend(struct.pack('<iiHBBBBBBH',x,z,n,k,min(255,max(30,round(width*10))),lanes,flag,min(layer,6),one,key))
  roads.extend(np.diff(q,axis=0).astype('<i2').tobytes())
  stats['roads']+=1;stats['flag'+str(flag)]+=1
 elif rail and not t.get('service'):tracks.append([rail,1 if bridgeway else -1 if tunnel else 0,q.tolist()])
print(stats,len(park),len(entries),len(labels),flush=True)
near.close()
import pickle
pickle.dump(park,open(D/'park.pkl','wb'))
data={'types':types,'names':list(names),'entries':entries,'labels':labels,'stats':stats}
for k,a in [('build',for_b),('road',roads),('tracks',tracks)]:data[k]=save(k,a)
json.dump(data,open(D/'meta.json','w'))
