"""Fit subway corridors to OSM running tracks and station points. Depth is synthetic."""
from collections import defaultdict
from pathlib import Path
import heapq,gzip,json,math,re,sys
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
import osmium as osm
from regions import transform
root=Path(sys.argv[1])
path=str(root/'metro.osm.pbf')
out=Path('assets/stages/tokyo/extension')
project=transform('tama')
# One direction of each line, plus the Marunouchi and Chiyoda branches.
ids=[443281,443282,8015930,443272,3302734,5371620,443284,2790323,443286,443269,443259,443279,7730199,5375678,3355612]
ways={};colors={}
for r in osm.FileProcessor(path,osm.osm.RELATION):
    if r.id not in ids:continue
    code=r.tags.get('ref')
    colors[code]=int(r.tags.get('colour','#eb4360')[1:],16)
    for w in r.members:
        if w.type=='w':ways.setdefault(w.ref,code)
def xy(n):
    x,y=project(n.lon,n.lat)
    return round(x,1),round(-y,1)
def inside(x,z):return -20000<x<18000 and -17000<z<20000
stations=defaultdict(list);lines=defaultdict(list);layers=defaultdict(dict);entrances=[]
class Handler(osm.SimpleHandler):
    def node(self,n):
        t=n.tags
        if t.get('railway')=='subway_entrance':entrances.append(xy(n))
        if t.get('station')!='subway':return
        pos=xy(n)
        if not inside(*pos):return
        for ref in re.findall(r'[A-Z]\d\d',t.get('ref','').upper()):
            if ref[0] in colors:stations[ref[0]].append((pos,ref,t.get('name',''),t.get('name:en','')))
    def way(self,w):
        if w.id not in ways or w.tags.get('tunnel')!='yes':return
        pts=[xy(n) for n in w.nodes]
        for a,b in zip(pts,pts[1:]):
            if not inside(*a) or not inside(*b):continue
            n=math.ceil(math.dist(a,b)/14)
            u=a
            for i in range(1,n+1):
                v=tuple(round(x+(y-x)*i/n,1) for x,y in zip(a,b))
                if math.dist(u,v)>.05:
                    k=ways[w.id]
                    lines[k].append((u,v))
                    layers[k][u]=layers[k][v]=abs(int(w.tags.get('layer','-2')))
                u=v
Handler().apply_file(path,locations=True,idx='sparse_mem_array')
terrain=gaussian_filter(np.load(root/'dem/terrain.npy').astype('f')*.1,14)
def h(p):
    x,z=p
    return float(terrain[int((17000+z)/10),int((20000+x)/10)])
# Start with layer offsets. Keep a minimum clearance under earlier crossings,
# then propagate those constraints along the rail graph at a bounded grade.
crossings=defaultdict(list)
def add(a,y):
    crossings[int(a[0]//32),int(a[1]//32)].append((*a,y))
for cells in json.load(gzip.open(out/'tunnels.json.gz'))['tama'].values():
    for x,z,X,Z,y,Y,*_ in cells:add((x,z),y)
def profile(k,edges):
    graph=defaultdict(dict)
    for a,b in edges:graph[a][b]=graph[b][a]=math.dist(a,b)
    heights={}
    for a in graph:
        x,z=a
        value=h(a)-max(12,min(5,layers[k][a])*6.5)
        for i in range(int(x//32)-1,int(x//32)+2):
            for j in range(int(z//32)-1,int(z//32)+2):
                for u,v,y in crossings[i,j]:
                    if (x-u)**2+(z-v)**2<22**2:value=min(value,y-8.2)
        heights[a]=value
    q=[(y,a) for a,y in heights.items()];heapq.heapify(q)
    while q:
        y,a=heapq.heappop(q)
        if y>heights[a]:continue
        for b,d in graph[a].items():
            if y+d*.043<heights[b]:
                heights[b]=y+d*.043;heapq.heappush(q,(heights[b],b))
    for a,y in heights.items():add(a,y)
    return heights
cells=defaultdict(list);stops={};entrance=cKDTree(entrances)
for k in 'GMHATCIYSZNFE':
    edges=lines[k]
    mids=[((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in edges]
    tree=cKDTree(mids)
    nearby={}
    for pos,ref,jp,en in stations[k]:
        distance,index=tree.query(pos)
        if distance>115 or ref in stops:continue
        u,v=mids[index]
        _,j=entrance.query(pos)
        gate=entrances[j] if math.dist(pos,entrances[j])<140 else pos
        stops[ref]=[jp,en,round(u,2),round(v,2),*gate]
        for i in tree.query_ball_point((u,v),86):nearby[i]=[ref,int(i==index)]
    grade=profile(k,edges)
    def elevation(a):return round(grade[a],1)
    for i,(a,b) in enumerate(edges):
        u,v=mids[i]
        cells[f'{math.floor(u/250)},{math.floor(v/250)}'].append([*a,*b,elevation(a),elevation(b),17 if i in nearby else 9,2,1,k,*nearby.get(i,[])])
    print(k,len(edges),round(sum(math.dist(*pair) for pair in edges)),len(stations[k]))
print(len(stops),sum(map(len,cells.values())))
data=dict(stops=stops,colors=colors,cells=cells)
(out/'metro.json.gz').write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
