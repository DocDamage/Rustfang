"""Bake 2 km pages. Each contains 64 independently activated 250 m cells."""
from pathlib import Path
from functools import lru_cache
from pyproj import Transformer
from collections import defaultdict,Counter
from concurrent.futures import ProcessPoolExecutor
from itertools import product
import pickle,sys,gzip,struct,json,math,heapq
from PIL import Image,ImageDraw
import numpy as np
from terrain import X0,X1,Z0,Z1,ROOT,CRS

from regions import bounds,crs
region=sys.argv[3] if len(sys.argv)>3 else None
if region:
    X0,X1,Z0,Z1=bounds(region)
    CRS=crs(region)
    ROOT=Path(sys.argv[1])/'pages'
cache=Path(sys.argv[1])
roofs=cache.parent/'heights'
mercator=Transformer.from_crs(CRS,3857,always_xy=True).transform
@lru_cache(48)
def tile(i,j):
    path=roofs/f'{i}_{j}.png'
    return np.array(Image.open(path)) if path.is_file() else None
def measured(path):
    # Use the area centroid for asymmetric outlines. Three inset samples
    # distinguish a single roof from a split footprint or a street.
    x=z=area=0
    for (a,b),(u,v) in zip(path,path[1:]):
        w=a*v-b*u
        x+=w*(a+u);z+=w*(b+v);area+=w
    if not area:return 0
    x/=3*area;z/=3*area
    X,Y=mercator(x*.1,-z*.1)
    scale=33554432/40075016.68557849
    u,v=16777216+X*scale,16777216-Y*scale
    k=scale*.044
    def sample(a,b):
        i=int(u+(a-x)*k);j=int(v+(b-z)*k)
        t=tile(i//512,j//512)
        return int(t[j%512,i%512]) if t is not None else 0
    center=sample(x,z)
    if center and len(path)==5:return center
    votes=[center]+[sample(*path[f*(len(path)-1)//3]) for f in range(3)]
    winner,count=Counter(votes).most_common(1)[0]
    return winner if count>=2 else 0

terrain=np.load(sys.argv[2],mmap_mode='r')
stats,bridges,ground=pickle.load(open(cache/'network.pkl','rb'))
decks=defaultdict(list)
def height(p):
    return int(terrain[min(len(terrain)-1,max(0,round((p[1]/10-Z0)/10))),min(terrain.shape[1]-1,max(0,round((p[0]/10-X0)/10)))])
# Propagate grades along connected ways. The OSM layer is an ordering, not a surveyed clearance.
def grade():
    network=defaultdict(list);level={}
    for (kind,w,n),points,layer in bridges:
        for a,b in zip(points,points[1:]):
            u,v=(a,kind==2),(b,kind==2)
            length=math.dist(a,b)
            network[u].append((v,length));network[v].append((u,length))
            for node in (u,v):level[node]=max(level.get(node,1),layer)
    dist={v:0 for v in network if v in ground or len(network[v])==1}
    q=[(0,v) for v in dist];heapq.heapify(q)
    while q:
        d,u=heapq.heappop(q)
        if d!=dist[u]:continue
        for v,l in network[u]:
            if d+l<dist.get(v,1e9):
                dist[v]=d+l;heapq.heappush(q,(d+l,v))
    Y={v:round(height(v[0])+min(dist.get(v,1e6)*.085,level[v]*64)) for v in network}
    for k,points,_ in bridges:
        for a,b in zip(points,points[1:]):
            steps=math.ceil(math.dist(a,b)/220)
            A,B=Y[a,k[0]==2],Y[b,k[0]==2]
            u=a;h=A
            for j in range(1,steps+1):
                v=tuple(round(x+(y-x)*j/steps) for x,y in zip(a,b))
                H=round(A+(B-A)*j/steps)
                decks[(v[0]+u[0])//40000,(v[1]+u[1])//40000].append(('d',k,u,v,h,H))
                u=v;h=H
grade()
del bridges,ground
def rows(path):
    if path.exists():
        with path.open('rb') as f:
            while True:
                try:yield pickle.load(f)
                except EOFError:return
def pack(pair):
    i,j=pair;x=i*20000;z=j*20000
    cells=[bytearray() for _ in range(64)]
    counts=Counter()
    def cell(a,b):
        return cells[(int(b)-z)//2500*8+(int(a)-x)//2500]
    masks={k:Image.new('1',(1000,1000)) for k in ('green','water')}
    def draw(record):
        k,*fields=record
        counts[k]+=1
        if k=='b':
            h,style,path,holes,name=fields
            if h==[70,180,130,60,90][style]:
                survey=0 if region else measured(path)
                if survey:
                    h=survey;counts['plateau']+=1
                else:counts['fallback']+=1
            c=cell(*path[0]);label=name.encode('utf8')
            c.extend(struct.pack('<BHBBH',1,h,style,len(label),len(holes)+1))
            c.extend(label)
            for ring in (path,*holes):
                c.extend(struct.pack('<H',len(ring)-1))
                for u,v in ring[:-1]:c.extend(struct.pack('<hh',round(u-x),round(v-z)))
        elif k in ('d','r'):
            (kind,width,lanes),(a,b),(u,v),*grade=fields
            c=cell((a+u)//2,(b+v)//2)
            c.extend(struct.pack('<BBHBhhhh',2 if k=='r' else 3,kind,width,lanes,a-x,b-z,u-x,v-z))
            if grade:c.extend(struct.pack('<hh',*grade))
        elif k=='f':
            mark,(a,b)=fields
            cell(a,b).extend(struct.pack('<BBhh',4,ord(mark),a-x,b-z))
            counts[mark]+=1
        else:
            pen=ImageDraw.Draw(masks[k])
            for n,r in enumerate(fields[0]):
                pen.polygon([((u-x)/20,(v-z)/20) for u,v in r],fill=int(n==0))
    for r in rows(cache/f'{i}_{j}.dat'):draw(r)
    for r in decks[pair]:draw(r)
    h=terrain[np.clip(np.arange(j*200-Z0//10,j*200-Z0//10+201),0,len(terrain)-1),i*200-X0//10:i*200-X0//10+201]
    packed=bytearray(b'TYO1'+h.tobytes()+masks['water'].tobytes()+masks['green'].tobytes())
    for c in cells:packed.extend(struct.pack('<I',len(c)));packed.extend(c)
    target=ROOT/f'{i}_{j}.bin.gz'
    target.write_bytes(gzip.compress(packed,compresslevel=6,mtime=0))
    return counts
if __name__=='__main__':
    ROOT.mkdir(parents=True,exist_ok=True)
    with ProcessPoolExecutor(3) as pool:
        counts=sum(pool.map(pack,product(range(X0//2000,X1//2000),range(Z0//2000,Z1//2000))),Counter())
    manifest=dict(version=1,projection=CRS,bounds=[X0,Z0,X1,Z1],source=dict(stats),records=dict(counts))
    print(manifest)
    (ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
