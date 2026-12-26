"""Project mapped ways and fit connected road elevations. Run with GDAL, NumPy and SciPy."""
import sys, math, gzip, json, hashlib
from pathlib import Path
from collections import defaultdict
from osgeo import osr, gdal
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix, diags
from scipy.sparse.linalg import spsolve

cache=Path(sys.argv[1])
dest=Path(__file__).resolve().parents[1]/'assets/stages/elm-city/interstate.json.gz'
gdal.UseExceptions()
osr.UseExceptions()
a,b=osr.SpatialReference(),osr.SpatialReference()
a.ImportFromEPSG(4326)
a.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
b.ImportFromEPSG(6433)
tr=osr.CoordinateTransformation(a,b)
def local(p):
    x,y,_=tr.TransformPoint(p['lon'],p['lat'])
    return (round(x-291000,3),round(205200-y,3))

raw=json.loads((cache/'roads.json').read_text())
ways,exits,tags,signals={},{},{},{}
for f in raw['elements']:
    i=f['id']
    t=f['tags']
    g=list(map(local,f.get('geometry',[f])))
    if t['highway']=='motorway_junction':
        exits[i]=[t,g[0]]
    elif t['highway']=='traffic_signals':
        signals[i]=[t,g[0]]
    else:
        ways[i]=g
        tags[i]=t
# Limit the continuation west of Campbell to the last complete stretch inside the terrain.
hi={i:g for i,g in ways.items() if tags[i]['highway'] in ('motorway','motorway_link')
    and -4400<g[0][0]<2010 and g[0][1]>0 and i!=330531668}
hi[39452203]=[p for p in hi[39452203] if p[0]>=-4160]
hi[39452146]=[p for p in hi[39452146] if p[0]>=-4160]
hi[1194851955]=[p for p in hi[1194851955] if p[1]>=1]
hi={i:g for i,g in hi.items() if len(g)>1}
street={p for i,g in ways.items() if i not in hi for p in g}
# OSM splits some ramp merges in the middle of a way. Resample between junctions,
# retaining the original node coordinate at each join.
owners=defaultdict(list)
for i,g in hi.items():
    for p in g:owners[p].append(i)
anchors=[p for p in owners if p in street]
near=cKDTree(anchors)
adjacent=set()
for i,g in ways.items():
    if i in hi or tags[i]['highway'].startswith('motorway'):continue
    if near.query(g)[0].min()<=300:adjacent.add(i)
roads=[]
for i in sorted(adjacent):
    keep='name highway lanes oneway ref bridge tunnel layer destination'.split()
    roads.append([i,{k:tags[i][k] for k in keep if k in tags[i]},ways[i]])
lights=[[i,{'highway':'traffic_signals'},[g]] for i,[_,g] in signals.items() if near.query(g)[0]<335]

sheets=[]
for j in range(4):
    files=[gdal.Open(str(cache/f'{j}{s}.tif')) for s in 'db']
    x,step,_,z,_,_=files[0].GetGeoTransform()
    assert abs(step-1)<1e-6
    sheets.append((round(x-291000),round(205200-z),*(f.ReadAsArray() for f in files)))
def height(p):
    x,z=p
    for x0,z0,d,b in sheets:
        u,v=math.floor(x-x0),math.floor(z-z0)
        if 1<=u<d.shape[1]-1 and 1<=v<d.shape[0]-1:
            tile=d[v-1:v+2,u-1:u+2]
            # Lower returns in a 3 m window reject vehicles and most gantries.
            values=tile[(tile>-8)&(tile<145)]
            y=b[v//2,u//2]
            return .30480061*float(np.percentile(values,24) if len(values) else y),.30480061*float(y)
    raise ValueError(p)
def samples(g):
    keys=[j for j,p in enumerate(g) if len(owners[p])>1 or p in street or j==0 or j==len(g)-1]
    out=[g[0]]
    for a,b in zip(keys,keys[1:]):
        line=g[a:b+1]
        t=np.cumsum([0]+[math.dist(p,q) for p,q in zip(line,line[1:])])
        q=np.linspace(0,t[-1],max(2,1+round(t[-1]/5.1)))
        out.extend(zip(*(np.interp(q,t,k)[1:-1].round(3).tolist() for k in zip(*line))))
        out.append(line[-1])
    return out

# Consecutive slopes should agree. Use one unknown per projected node across all
# ramps and mainlines, with robust reweighting of residuals at high lidar returns.
# The centreline for the 34 flyover falls off the west edge of its 2023 deck at
# midspan. Move the samples towards the measured open lane, tapering at each join.
def survey_bridge(p):
    # The 2023 surface cross-sections put the two deck centrelines about 16.6 m either
    # side of the middle pylons. The two mapped lane strings sit ~5.8 m to the northeast.
    # Taper the correction on the approaches. Shared nodes and sign references must move together.
    x,z=p
    along=(x-796)*.697+(z-1021)*.717
    cross=(x-796)*.717-(z-1021)*.697
    if abs(cross)>55 or along<=-157 or along>=340:return p
    t=min(1,(along+157)/135,(340-along)/107)
    u=5.81*t*t*(3-2*t)
    return (round(x-.717*u,3),round(z+.697*u,3))

def alignment(i,g):
    points=samples(g)
    if i!=117155759:return [survey_bridge(p) for p in points]
    offsets=[0.]
    for p,q in zip(points,points[1:]):offsets.append(offsets[-1]+math.dist(p,q))
    out=[]
    for j,((x,z),d) in enumerate(zip(points,offsets)):
        dx,dz=np.subtract(points[min(j+1,len(points)-1)],points[max(0,j-1)])
        w=-min(5.3,d*.06,(offsets[-1]-d)*.081)/math.hypot(dx,dz)
        out.append((round(x+dz*w,3),round(z-dx*w,3)))
    return out

indices={}
rows={}
target=[]
base=[]
coords=[]
for i,g in hi.items():
    ids=rows[i]=[]
    for p in alignment(i,g):
        if p not in indices:
            indices[p]=len(coords)
            coords.append(p)
            top,ground=height(p)
            # The bare-earth raster cuts away bridge decks. On lower carriageways it
            # also correctly rejects the crossing traffic above the road surface.
            target.append(top if tags[i].get('bridge') or ground<0 else ground)
            base.append(ground)
        ids.append(indices[p])
values=np.array(target)
n=len(values)
matrix=[]
edges=[]
def smoothing(a,b,c):
    dx=math.dist(coords[a],coords[b])
    dz=math.dist(coords[b],coords[c])
    if dx*dz>0:matrix.append({a:1/dx,b:-1/dx-1/dz,c:1/dz})
neighbours=defaultdict(set)
for ids in rows.values():
    for u,v in zip(ids,ids[1:]):
        neighbours[u].add(v)
        neighbours[v].add(u)
        edges.append((u,v,math.dist(coords[u],coords[v])))
for v,adj in neighbours.items():
    for a in adj:
        for c in adj:
            if c<=a:continue
            w=np.subtract(coords[v],coords[a])
            z=np.subtract(coords[c],coords[v])
            if w@z>.6*np.linalg.norm(w)*np.linalg.norm(z):smoothing(a,v,c)
def sparse(equations):
    r,c,d=zip(*((i,k,v) for i,m in enumerate(equations) for k,v in m.items()))
    return csr_matrix((d,(r,c)),shape=(len(equations),n))
D=sparse(matrix)
E=sparse([{a:-1/l,b:1/l} for a,b,l in edges])
regular=9300*(D.T@D)+5*(E.T@E)
weight=np.ones(n)
h=values.copy()
for k in range(12):
    penalty=65000*(abs(E@h)>.079) if k>4 else np.zeros(len(edges))
    h=spsolve(regular+diags(weight)+E.T@diags(penalty)@E,weight*values)
    weight=np.clip(.4/np.maximum(.001,abs(h-values)),.018,1)
    for p in anchors:weight[indices[p]]=150
# Bound residual steep slopes at short junctions without detaching adjacent lanes.
for _ in range(40):
    for a,b,l in edges:
        delta=h[b]-h[a]
        if abs(delta)>.082*l:
            k=(delta-math.copysign(.082*l,delta))*.5
            h[a]+=k
            h[b]-=k
def record(i,ids):
    t=tags[i]
    fields='ref name lanes highway oneway bridge layer destination destination:ref'.split()
    return [i,{k:t[k] for k in fields if k in t},[[*coords[j],round(h[j],3)] for j in ids]]
data=dict(ways=[record(i,ids) for i,ids in rows.items()],roads=roads,points=lights)
data['joins']=[list(p) for p in anchors]
data['exits']=[[i,t['ref'],survey_bridge(p)] for i,(t,p) in exits.items() if survey_bridge(p) in indices and 'ref' in t]
buf=gzip.compress(json.dumps(data,separators=(',',':')).encode(),mtime=0)
dest.write_bytes(buf)
print(n,'points,',len(hi),'ways,',len(roads),'surface ways,',len(anchors),'terminals')
print(hashlib.sha256(buf).hexdigest())
