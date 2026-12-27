"""Revisit otherwise unsampled footprints with level-10 returns before encoding the finishes."""
from roofs import roof_returns, assets, cf, decode, get, inside, project, x, y, X
import gzip
import json
import numpy as np
import shapely
from scipy.spatial import cKDTree

records=json.loads(gzip.decompress((assets/'buildings.json.gz').read_bytes()))
file=assets/'roofs.bin.gz'
out=np.frombuffer(gzip.decompress(file.read_bytes()),'<u2').reshape(len(records),-1)[:,:3].copy()
width=(X-x)/1024
needed=set()
for i, (_,_,_,height,_,_,rings) in enumerate(records):
    if out[i,1] or height:
        continue
    a,b,c,d=shapely.Polygon(rings[0]).bounds
    l,t,r,u=project.transform_bounds(a*.1+664500,3998000-d*.1,c*.1+664500,3998000-b*.1)
    for j in range(int((l-x)/width),int((r-x)/width)+1):
        for k in range(int((t-y)/width),int((u-y)/width)+1):
            needed.add((j,k))

targets=set()
for key,n in json.loads(get('ept-hierarchy/0-0-0-0.json').read_bytes()).items():
    if n>=0 or not inside(key):
        continue
    for name in json.loads(get('ept-hierarchy/'+key+'.json').read_bytes()):
        if name.startswith('10-') and inside(name) and tuple(map(int,name.split('-')[1:3])) in needed:
            targets.add(name)
print('Extra nodes',len(targets),flush=True)
with cf.ThreadPoolExecutor(10) as pool:
    cloud=np.concatenate(list(pool.map(decode,sorted(targets))))
tree=cKDTree(cloud[:,:2])
print('Extra returns',len(cloud),flush=True)
for i,(osm,name,kind,height,levels,bottom,rings) in enumerate(records):
    if out[i,1] or height:
        continue
    p=shapely.Polygon(rings[0],rings[1:])
    l,b,r,t=p.bounds
    data=cloud[tree.query_ball_point([(l+r)/20,(b+t)/20],np.hypot(r-l,t-b)/20)]
    inset=p.buffer(-4) if p.area>4000 else p
    h=roof_returns(data,inset,levels)
    h=h[h>=max(2.25,bottom+.3,levels*2.25)]
    if len(h)<max(5,p.area*.00015):
        continue
    # Podiums have several elevations. Use the dominant 1.5 m cluster, rejecting sparse high points.
    counts,edges=np.histogram(h,bins=np.arange(0,375,.5))
    peak=edges[np.argmax(np.convolve(counts,[1,1,1],mode='same'))]+.25
    cluster=h[abs(h-peak)<=.75]
    if len(cluster)>=max(4,.11*len(h)):
        out[i,1]=round(np.median(cluster)*10)
        out[i,2]=round(min(2.6,max(0,np.median(cluster)-np.percentile(h,20)))*10)
print('Combined samples',np.count_nonzero(out[:,1]))
file.write_bytes(gzip.compress(out.tobytes(),mtime=0))
