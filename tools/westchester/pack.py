"""Build the playable lower Westchester atlas from the cached surveys."""
from geo import *
import struct, re, math, rasterio, networkx as nx
from rasterio.features import rasterize
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt

from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parents[2]
out=root/'assets/stages/elm-city/westchester'
out.mkdir(exist_ok=True)
def pack(key,data):
 if not isinstance(data,bytes):data=json.dumps(data,separators=(',',':')).encode()
 (out/(key+'.gz')).write_bytes(gzip.compress(data,compresslevel=8,mtime=0))
def city(k,n=1):
 return gzip.decompress(b''.join((root/f'assets/stages/nyc/{k}{i}.bin').read_bytes() for i in range(n)))
m=json.loads(city('manifest'))
buffer=city('road',m['road'])
at=0
nodes=set()

while at<len(buffer):
 x,z,n,kind=struct.unpack_from('<iiHB',buffer,at)
 at+=18
 if z< -41000:
  a=np.frombuffer(buffer,'<i2',2*n-2,at).reshape(-1,2)
  a=np.cumsum(np.vstack(([x,z],a)),axis=0)/4+[-90250,60500]
  nodes.update(map(tuple,a))

 at+=4*(n-1)

X,Z,W,H,S=-85000,23500,2651,2501,10
def burn(polys):
 return rasterize(polys,out_shape=(H,W),transform=rasterio.Affine(S,0,X-5,0,S,Z-5),dtype='uint8')
mask=burn([(region.buffer(45),1)])
# Keep a DEM collar wherever the two county masks disagree. The upper
# six bits ease ground elevations into the native Bronx height field.
distance=distance_transform_edt(mask==0)*S
collar=(np.arange(W)*S+X< -73500)&(np.arange(H)[:,None]*S+Z>41500)
mask[collar&(distance<=180)]=1
dem=np.zeros((H,W))
for j in (41,42):
 with rasterio.open(f'{j}.tif') as f:
  a=f.read(1)
  for i in range(0,H,100):
   z,x=np.mgrid[i:min(i+100,H),0:W]
   x=x*S+X;z=z*S+Z
   u,v=ct.transform(291000+x,205200-z,direction='INVERSE')
   l,b=ny.transform(x+90250,60500-z,direction='INVERSE')
   t=weight(x)
   lon=u+t*(l-u);lat=v+t*(b-v)
   r,c=~f.transform*(lon,lat)
   dem[i:i+100]+=np.where((lat<j)&(lat>=j-1),map_coordinates(a,[c-.5,r-.5],order=1),0)
dem=gaussian_filter(np.clip(dem,1.2,300),.65)
dem[distance>230]=0
def height(q):
 x,z=np.asarray(q).T
 return map_coordinates(dem,[(z-Z)/S,(x-X)/S],order=1,mode='nearest')
wet=burn([(polygon(r),1) for r in shapefile.Reader('water.zip').iterShapeRecords()])
houses=[];greens=[];streets=[];high=[];signs=[]
# Batch coordinate transforms for short OSM ways.
print('reading surveys',flush=True)
rows=list(ways())
points=project(np.concatenate([p for *_,p in rows]))
clip=region.buffer(35)
sh.prepare(clip);sh.prepare(region)
for _,p in towns:sh.prepare(p)
j=0
for kind,i,t,raw in rows:
 a=points[j:j+len(raw)];j+=len(raw)
 if kind=='house':
  if len(a)>3 and sh.contains_xy(region,*a[0]):houses.append((i,t,sh.Polygon(a)))
  continue
 if kind=='green':
  if len(a)>3:greens.append((sh.Polygon(a),2))
  continue
 h=t['highway']
 line=sh.LineString(a)
 if not clip.intersects(line):continue
 # Retain ways running to the first shared NYC node, even across the county line.
 fast=h in ('motorway','trunk') or h.endswith('_link')
 if i in (30734811,218541944) or t.get('ref')=='CT 15':continue
 name=t.get('ref') or t.get('name','')
 matches=[k for k,q in enumerate(np.rint(a*4)/4) if tuple(q) in nodes]
 if matches and not region.contains(line):
  if 0 in matches and len(a)-1 in matches:continue
  if 0 in matches:a=a[matches[-1]:]
  elif len(a)-1 in matches:a=a[:matches[0]+1]
  line=sh.LineString(a)
 elif not region.contains(line) and i not in (9745160,218541942,1091104715):
  if not region.intersects(line):continue
  segs=sh.get_parts(line.intersection(clip))
  if not len(segs):continue
  line=max(segs,key=lambda p:p.length)
 if line.length<.6:continue
 lanes=max(1,min(7,int(re.match('[0-9]+',t.get('lanes',''))[0]) if re.match('[0-9]+',t.get('lanes','')) else 1 if '_link' in h or t.get('oneway')=='yes' and not fast else 2))
 if not fast and t.get('bridge','no')=='no':
  width=5 if h=='service' else max(6,lanes*3.5+1)
  streets.append([t.get('name',name),width,np.round(np.array(line.simplify(.55).coords),1).tolist()])
  continue
 if t.get('oneway')=='-1':line=line.reverse()
 path=np.array(line.simplify(.19).segmentize(12).coords).round(2)
 if i==218541942:path=path[path[:,0]<seams[0][0]-3];path=np.vstack((seams[0][:2],path))
 if i==9745160:path=path[path[:,0]<seams[1][0]-3];path=np.vstack((path,seams[1][:2]))
 if t.get('name')=='Hutchinson River Parkway':
  for idx,s in [(0,seams[2]),(-1,seams[3])]:
   if np.linalg.norm(path[idx]-s[:2])<4:path[idx]=s[:2]
 if len(path)<2:continue
 town=next((n for n,p in towns if sh.contains_xy(p,*path[len(path)//2])),'Westchester')
 typ='XR' if h.endswith('_link') else 'M' if fast else 'B'
 title=t.get('destination') or t.get('destination:street') or t.get('destination:ref')
 if typ=='XR' and title:signs.append([t.get('junction:ref',''),title.split(';')[0],path[:2].tolist()])
 high.append([name,typ,i,town,lanes,t,path])
del rows,points
print(len(houses),len(high),len(streets),len(signs),Counter(a[0] for a in high if a[1]=='M'))
mask[(burn(greens)>0)&(mask>0)]=2
mask[(wet>0)&(mask>0)]=3
mask[collar&(mask>0)]|=(4*np.clip(distance[collar&(mask>0)]/3,0,60).astype('uint8'))
# Cap maximum gradients along connected deck edges, including ramp forks.
G=nx.Graph()
for name,typ,i,town,lanes,t,path in high:
 y=height(path)+.27
 lift=0
 if t.get('bridge','no')!='no':
  lift=max(1,int(t.get('layer',1)))*5.3
  y=np.maximum(y,np.linspace(y[0],y[-1],len(y))+lift)
 for k,(q,h) in enumerate(zip(path,y)):
  key=tuple(q)
  if key not in G:G.add_node(key,h=h)
  else:G.nodes[key]['h']=max(h,G.nodes[key]['h'])
  if k:G.add_edge(tuple(path[k-1]),key,d=np.linalg.norm(q-path[k-1])*(.075 if typ=='M' else .098))
def envelope(sign):
 for pt,h in list(G.nodes(data='h')):G.add_edge('start',pt,d=400+sign*h)
 result=nx.single_source_dijkstra_path_length(G,'start',weight='d')
 G.remove_node('start')
 for pt in G:G.nodes[pt]['h']=(result[pt]-400)*sign
# Adjacent lane splits share pavement as long as the two centre lines
# are within the travel lanes and the ways share an OSM junction.
from scipy.spatial import cKDTree
junctions={}
for name,typ,i,town,lanes,t,path in high:
 for q in [path,path[::-1]]:junctions.setdefault(tuple(q[0]),[]).append((lanes,q))
for joint,branches in junctions.items():
 for j,(lanes,a) in enumerate(branches):
  for n,b in branches[j+1:]:
   u=a[:16];v=b[:16]
   d,idx=cKDTree(v).query(u)
   for i,k in enumerate(idx):
    if i==0 or k==0:continue
    if d[i]>1.8*(n+lanes)+3:break
    p,q=tuple(u[i]),tuple(v[k])
    if p!=q:G.add_edge(p,q,d=min(G.get_edge_data(p,q,{}).get('d',100),.045*d[i]))
envelope(-1)
for x,z,h in seams:
 print('state',x,z,G.degree[(x,z)])
 G.nodes[x,z]['h']=h
envelope(1)
for x,z,h in seams:G.nodes[x,z]['h']=h
envelope(-1)
lines=[]
for row in high:
 path=row[-1]
 lines.append(sh.LineString(path))
 row[-2]=[]
 row[-1]=[[float(x),float(z),round(G.nodes[x,z]['h'],2)] for x,z in path]
# Extend the raised deck along every adjoining surface street until it
# meets the ground. Follow forks through short OSM intersection splits.
from collections import defaultdict,deque
streetends=defaultdict(list)
key=lambda a:tuple(np.round(a,1))
for i,(_,_,a) in enumerate(streets):
 for direction in (1,-1):streetends[key(a[::direction][0])].append((i,direction))
queue=deque((key(q),G.nodes[q]['h']) for q in junctions if key(q) in streetends)
raised={}
while queue:
 k,y=queue.popleft()
 if raised.get(k,-1)>=y:continue
 raised[k]=y
 for idx,d in streetends[k]:
  a=streets[idx][2][::d]
  level=y-sh.LineString(a).length*.097
  if level>height([a[-1]])[0]+.3:queue.append((key(a[-1]),level))
for idx,(name,width,a) in enumerate(streets):
 h0=raised.get(key(a[0]),-1);h1=raised.get(key(a[-1]),-1)
 if max(h0,h1)<0:continue
 path=np.array(sh.LineString(a).segmentize(10).coords)
 d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
 base=height(path)
 y=np.maximum(h0-.097*d,h1-.097*(d[-1]-d))
 used=np.flatnonzero(y>base+.42)
 if not len(used):continue
 for j,run in enumerate(np.split(used,np.flatnonzero(np.diff(used)>1)+1)):
  span=slice(max(0,run[0]-1),run[-1]+2)
  if len(path[span])<2:continue
  q=np.column_stack((path,np.maximum(y,base+.06)))[span].round(2)
  high.append([name,'B',f'approach-{idx}-{j}','Westchester',max(1,round((width-1)/3.5)),[],q.tolist()])
  lines.append(sh.LineString(q[:,:2]))
tree=sh.STRtree(lines)
# Thin deterministic park stands. Exclude streets, buildings and highway clear zones.
rng=np.random.default_rng(9595)
row,col=np.nonzero((mask&3)==2)
idx=rng.choice(len(row),min(18000,len(row)),replace=False)
trees=np.column_stack([X+col[idx]*S,Z+row[idx]*S])
points=sh.points(trees)
excluded=set(tree.query(points,predicate='dwithin',distance=17)[0])
excluded.update(sh.STRtree([sh.LineString(a) for n,w,a in streets]).query(points,predicate='dwithin',distance=10)[0])
excluded.update(sh.STRtree([p for _,_,p in houses]).query(points,predicate='dwithin',distance=6)[0])
canopy=b''.join(struct.pack('<HHB',-x-35000,z,int(rng.integers(31,84))) for k,(x,z) in enumerate(trees)
 if k not in excluded and sh.contains_xy(region,x,z))
pack('canopy',canopy)
print('trees',len(canopy)//5,'approaches',sum(isinstance(r[2],str) for r in high))
def footprints():
 shapes=np.array([p for _,_,p in houses])
 indices,hits=tree.query(shapes,predicate='dwithin',distance=15)
 widths=np.array([r[4]*1.83+1.1 for r in high])
 skip=set(indices[sh.distance(shapes[indices],np.array(lines)[hits])<widths[hits]])
 estimates=0
 for idx,(i,t,p) in enumerate(houses):
  if idx in skip or p.area<9 or not p.is_valid:continue
  a=np.rint(np.asarray(p.simplify(.32).exterior.coords)[:-1]*4).astype(int)
  if len(a)<3 or len(np.unique(a,axis=0))<3:continue
  val=re.match(r'[0-9.]+',t.get('height',''))
  if val:h=float(val[0])
  elif t.get('building:levels','').isdigit():h=int(t['building:levels'])*3.25+1
  else:
   estimates+=1
   h=(4.2 if p.area<84 else 6.5 if p.area<320 else 9.5 if p.area<950 else 13)+.5*(i%5)
  base=height(a/4).max()
  yield struct.pack('<IiiHhH',i,*a[0],len(a),round(base*10),round(np.clip(h,2,300)*10))+(a[1:]-a[0]).astype('<i2').tobytes()
 print('heights estimated',estimates)
for j in range(0,H,200):pack('land'+str(j//200),np.rint(dem[j:j+200]*10).astype('<i2').tobytes()+mask[j:j+200].tobytes())
from grade import finish
finish(high)
pack('decks',[high,signs])
for j in range(0,len(streets),5000):pack('streets'+str(j//5000),streets[j:j+5000])
blocks=list(footprints())
for j in range(0,len(blocks),12000):pack('blocks'+str(j//12000),b''.join(blocks[j:j+12000]))
pack('manifest',dict(x=X,z=Z,w=W,h=H,step=S,blocks=math.ceil(len(blocks)/12000),streets=math.ceil(len(streets)/5000),count=len(blocks)))
print('buildings',len(blocks))
