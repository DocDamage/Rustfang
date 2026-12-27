from pack import *
from shapely.geometry import LineString,Point
from shapely import STRtree
from scipy.ndimage import median_filter,gaussian_filter1d
from collections import defaultdict,Counter
def features(n):
 for path in sorted(Path('.').glob(f'layer{n}_*'),key=lambda p:int(p.name.split('_')[-1])):
  yield from json.loads(path.read_text())['features']
def local(p):return [(round(x-291000,3),round(205200-y,3))for x,y in p]
inventory=defaultdict(list)
for k in (21,25):
 for f in features(k):
  a=f['attributes']
  w=a.get('LANE_LANE_WIDTH') if k==21 else a.get('SHDL_SHOULDER_WIDTH')
  if not w or not 0<w<=40 or k==21 and w<5:continue
  for p in f['geometry']['paths']:
   if len(p)>1:inventory[a['ROUTE_ID']].append((LineString(local(p)),a['XSP'],k,w))
def profile(name,pts,lanes):
 records=inventory[name];tree=STRtree([q[0] for q in records]);out=[]
 for j,(x,z) in enumerate(pts[:-1]):
  p=Point(x,z);found={}
  for i in tree.query(p,predicate='dwithin',distance=1.25):
   g,s,k,w=records[i];found[s]=min(found.get(s,(99,)),(g.distance(p),k,w))
  widths=[w for _,(_,k,w)in sorted(found.items()) if k==21]
  if not widths:continue
  shoulder=sum(w for _,k,w in found.values()if k==25)
  if not out or out[-1][1:]!=[widths,shoulder]:out.append([j if out else 0,widths,shoulder])
 return out
def elevations(pts,main):
 vals=[];ground=[]
 for x,z in pts:
  i,j=math.floor(x/5000),math.floor(z/5000)
  if (i,j)not in cells:raise ValueError((i,j,x,z))
  u,v=round((x-i*5000)/2),round((z-j*5000)/2)
  g=float(grid(i,j,'dem')[round(v/2),round(u/2)])
  s=grid(i,j,'dsm')[max(0,v-1):v+2,max(0,u-1):u+2]
  surface=float(np.median(s))
  ground.append(g);vals.append(max(g,surface if surface-g<40 else g))
 h=gaussian_filter1d(median_filter(vals,5 if main else 3,mode='nearest'),1.1,mode='nearest')
 # Limit isolated lidar returns from crossing traffic, trees and sign gantries.
 for i in [range(1,len(pts)),range(len(pts)-2,-1,-1)]:
  for k in i:
   prev=k-i.step
   h[k]=min(h[k],h[prev]+math.dist(pts[k],pts[prev])*(.075 if main else .105))
 return h+.12
ramps=json.loads(Path(sys.argv[2]).read_text().split('ramps=')[1][:-2])
legacy='--legacy'in sys.argv
ways=[];audit=[]
for f in features(0):
 a=f['attributes'];n=a['ROUTE_NUMBER'];name=a['ROUTE_ID'];town=a['TOWN_NAME'];kind=a['ROAD_TYPE']
 p=local(f['geometry']['paths'][0]);main=kind=='M'
 if not main:
  old=any(s==name and math.dist(q[0],p[0])<.1 and math.dist(q[-1],p[-1])<.1 for s,_,q in ramps)
  audit.append([a['OBJECTID'],name,town,kind,old,p[0],p[-1]])
  if old!=legacy:continue
 elif west:
  if n not in ('95','15','7') or legacy!=(n=='15'):continue
 elif legacy:
  if not (n=='15'or n=='95'and town=='MILFORD'):continue
 elif n not in ('95','8','25','796') or n=='95'and town=='MILFORD' or n=='25' and town=='BRIDGEPORT'and p[0][1]>11000:continue
 ways.append([name,kind,a['OBJECTID'],town,p,3 if n=='95'and main else 2 if main else 1])
for id,w,p in ([] if legacy else json.load(open('bridges.json'))):
 if not west and (p[0][0]>-16500 or min(a[1]for a in p)<2000):continue
 if not west and (p[0][0]<-40000 or p[0][1]>24500):continue
 ways.append(['local-'+str(id),'B',id,'',p,max(1,round(w/3.65))])
lines=[LineString(a[4]) for a in ways];tree=STRtree(lines)
result=[]
for index,(name,kind,id,town,p,lanes)in enumerate(ways):
 l=lines[index]
 if l.length<.1:continue
 stations=list(np.linspace(0,l.length,max(2,math.ceil(l.length/9)+1)))
 # Preserve tight bends and actual survey endpoints at town lines.
 for v in l.simplify(.35).coords[1:-1]:
  d=l.project(Point(v))
  if min(abs(d-u)for u in stations)>1:stations.append(d)
 pts=[l.interpolate(t).coords[0]for t in sorted(stations)]
 h=elevations(pts,kind=='M')
 prof=profile(name,pts,lanes) if kind!='B' else []
 result.append([name,kind,id,town,lanes,prof,[[round(x,3),round(z,3),round(y,2)]for (x,z),y in zip(pts,h)]])
print('ramps',Counter(q[4] for q in audit),'sections',sum(len(q[-1])-1 for q in result),'profiles',Counter(bool(q[5])for q in result if q[1]!='B'))
if legacy:write('legacy',result)
else:write('highways',result);write('audit',audit)
