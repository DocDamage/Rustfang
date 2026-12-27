"""Build drivable subterranean links. Keep actual OSM junctions and estimate vertical profiles."""
import sys,osmium as osm, math, gzip, json, heapq
from collections import defaultdict
import numpy as np
from regions import regions,bounds,transform,Path
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import spsolve
root=Path(sys.argv[1])
out=Path('assets/stages/tokyo/extension');out.mkdir(exist_ok=True)
proj={r:transform(r) for r in regions}
paths=defaultdict(list)
class Tunnels(osm.SimpleHandler):
    def way(self,w):
        t=w.tags
        if t.get('tunnel') not in ('yes','building_passage','avalanche_protector'):return
        road=t.get('highway','').removesuffix('_link')
        if road not in ('motorway','primary','trunk','secondary','tertiary','unclassified','residential','road'):return
        if t.get('tunnel')!='yes':return
        first=w.nodes[0]
        for r,(lon,lat,*_) in regions.items():
            if abs(first.lat-lat)>.35 or abs(first.lon-lon)>1:continue
            x,y=proj[r](first.lon,first.lat)
            a,b,c,d=bounds(r)
            if r=='tama':b=18000
            if not a<=x<b or not c<=-y<d:continue
            def xy(n):
                x,y=proj[r](n.lon,n.lat)
                return (round(x,1),round(-y,1))
            nodes=[xy(n) for n in w.nodes]
            lanes=t.get('lanes','')
            n=int(lanes) if lanes.isdigit() else 2
            width=t.get('width','')
            width=float(width) if width.replace('.','',1).isdigit() else n*3.25+1.4
            paths[r].append((nodes,round(min(24,max(5,width)),1),min(6,max(n,1))))
            return
Tunnels().apply_file(str(root/'transport.osm.pbf'),locations=True,idx='sparse_mem_array')
core=np.load(root/'dem/terrain.npy',mmap_mode='r')
def bake(r):
    dem=np.load(root/(r+'.npy'),mmap_mode='r')
    x0,x1,z0,z1=bounds(r)
    def elevation(p):
        x,z=p
        data,a,b=(core,-20000,-17000) if r=='tama' and x>=-20000 else (dem,x0,z0)
        return float(data[min(len(data)-1,max(0,round((z-b)/10))),min(data.shape[1]-1,max(0,round((x-a)/10)))])*.1
    graph=defaultdict(dict);edges=[]
    for points,width,n in paths[r]:
        for a,b in zip(points,points[1:]):
            count=math.ceil(math.dist(a,b)/16)
            u=a
            for i in range(1,count+1):
                v=tuple(round(x+(y-x)*i/count,1) for x,y in zip(a,b))
                length=math.dist(u,v)
                if length>0:
                    graph[u][v]=graph[v][u]=length
                    edges.append((u,v,width,n))
                u=v
    # Distance to nearest open portal. A length-weighted Laplacian gives
    # a continuous reference grade even at branching expressway ramps.
    dist={p:0 for p,adj in graph.items() if len(adj)==1}
    q=[(0,p) for p in dist];heapq.heapify(q)
    while q:
        s,p=heapq.heappop(q)
        if s!=dist[p]:continue
        for v,w in graph[p].items():
            if s+w<dist.get(v,1e10):
                dist[v]=s+w;heapq.heappush(q,(s+w,v))
    index={p:i for i,p in enumerate(dist)}
    rows=[];cols=[];values=[];target=[]
    for p,i in index.items():
        rows.append(i);cols.append(i)
        if not dist[p]:
            values.append(1);target.append(elevation(p));continue
        values.append(sum(1/d for d in graph[p].values()));target.append(0)
        for v,d in graph[p].items():
            rows.append(i);cols.append(index[v]);values.append(-1/d)
    if not index:return {}
    grade=spsolve(csr_matrix((values,(rows,cols))),target)
    h={p:round(min(elevation(p),grade[i])-min(15,dist[p]*.073),1) for p,i in index.items()}
    cells=defaultdict(list)
    for a,b,width,n in edges:
        if a not in h:continue
        x,z=a;X,Z=b
        covered=int(min(elevation(a)-h[a],elevation(b)-h[b])>6.6)
        cells[f'{math.floor((x+X)/500)},{math.floor((z+Z)/500)}'].append([x,z,X,Z,h[a],h[b],width,n,covered])
    print(r,len(edges),sum(len(c) for c in cells.values()),round(sum(math.dist(a,b) for a,b,_,_ in edges if a in h)))
    return cells
data={r:bake(r) for r in paths}
(out/'tunnels.json.gz').write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),mtime=0))
