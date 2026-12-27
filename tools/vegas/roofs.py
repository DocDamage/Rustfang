"""Sample USGS NV_ClarkCo_2_B22 EPT over the packed Vegas outlines. No point cloud at runtime."""
import concurrent.futures as cf
import gzip
import json
import pathlib
import sys
import threading

import laspy
import numpy as np
import pyproj
import requests
import shapely
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree

assets, cache = map(pathlib.Path, sys.argv[1:3])
cache.mkdir(exist_ok=True)
base = 'https://usgs-lidar-public.s3.amazonaws.com/NV_ClarkCo_2_B22/'
project = pyproj.Transformer.from_crs(32611, 3857, always_xy=True)
west, south, east, north = project.transform_bounds(660450, 3993440, 670060, 4006060)
local = threading.local()

def get(name):
    if not hasattr(local, 'http'):
        local.http = requests.Session()
        local.http.mount('https://', requests.adapters.HTTPAdapter(max_retries=3))
    path = cache / name.split('/')[-1]
    if not path.exists():
        r = local.http.get(base + name, timeout=60)
        if r.status_code in (500,502,503,504):
            r=local.http.get(base.replace('s3.amazonaws','s3.us-west-2.amazonaws')+name,timeout=60)
        r.raise_for_status()
        path.write_bytes(r.content)
    return path

x, y, z, X, _, _ = json.loads(get('ept.json').read_bytes())['bounds']
def inside(key):
    depth, i, j, k = map(int, key.split('-'))
    width = (X-x) / 2**depth
    return (depth <= 10 and x+width*i <= east and x+width*(i+1) >= west
            and y+width*j <= north and y+width*(j+1) >= south
            and z+width*(k+1) > 480 and z+width*k < 1100)

def hierarchy(key):
    nodes = json.loads(get('ept-hierarchy/'+key+'.json').read_bytes())
    return {n: c for n, c in nodes.items() if inside(n)}

dem = np.frombuffer(gzip.decompress((assets/'heights.bin.gz').read_bytes()), '<i2').reshape(1251,951)
def decode(key):
    tile = laspy.read(get('ept-data/'+key+'.laz'), laz_backend=laspy.LazBackend.Lazrs)
    good = np.asarray(tile.classification) == 1  # exclude ground, noise, overlap exclusions and bridges
    u, v = project.transform(np.asarray(tile.x)[good], np.asarray(tile.y)[good], direction='INVERSE')
    u -= 664500
    v = 3998000-v
    ground = map_coordinates(dem, [(v+8000)*.1, (u+4000)*.1], order=1, mode='nearest')*.01 + 550
    h = np.asarray(tile.z)[good]-ground
    keep = (u>=-4000)&(u<=5500)&(v>=-8000)&(v<=4500)&(h>=1.8)&(h<=370)
    return np.column_stack([u[keep], v[keep], h[keep]]).astype('f4')

def roof_returns(sample,inset,levels):
    data=sample[shapely.contains_xy(inset,sample[:,0]*10,sample[:,1]*10)]
    # A tower side can produce dozens of elevations at a single plan coordinate.
    # Give each 2 m horizontal cell one vote. Reject elevations inconsistent with low podiums.
    if levels and levels<=8:
        data=data[data[:,2]<=max(14,levels*6.5)]
    if len(data)>80:
        key=np.floor(data[:,0]/2)*10000+np.floor(data[:,1]/2)
        order=np.lexsort((data[:,2],key))
        start,count=np.unique(key[order],return_index=True,return_counts=True)[1:]
        data=data[order[start+count//2]]
    return data[:,2]

if __name__=='__main__':
    with cf.ThreadPoolExecutor(8) as pool:
        nodes = hierarchy('0-0-0-0')
        children = [k for k,v in nodes.items() if v<0]
        for subset in pool.map(hierarchy, children):
            nodes.update(subset)
        nodes={k:c for k,c in nodes.items() if not k.startswith('10-')}
        print('EPT nodes' , len(nodes), flush=True)
        cloud = np.concatenate(list(pool.map(decode, sorted(nodes))))
    print('Above-ground returns',len(cloud), flush=True)
    tree = cKDTree(cloud[:,:2])
    records = json.loads(gzip.decompress((assets/'buildings.json.gz').read_bytes()))
    # Hash the packed row order so that re-extracting the streets cannot quietly shift roof associations.
    out = np.zeros((len(records), 3), '<u2')
    for i, (osm, name, kind, height, levels, bottom, rings) in enumerate(records):
        out[i,0] = osm & 65535
        if height:
            continue
        poly = shapely.Polygon(rings[0], rings[1:])
        l, b, r, t = poly.bounds
        sample = cloud[tree.query_ball_point([(l+r)/20,(b+t)/20], np.hypot(r-l,t-b)/20)]
        if len(sample)<4:
            continue
        inset = poly.buffer(-6) if poly.area>6500 else poly
        h = roof_returns(sample,inset,levels)
        if len(h) < max(4, poly.area/100*.025):
            continue
        low, mid, top = np.percentile(h,[20,50,79])
        if mid<2.2 or mid<bottom or (levels and mid < levels*2.3):
            continue
        # Reject sparse tree crowns, neighboring high rises and other isolated returns.
        if top-mid>max(2.4, .15*mid):
            top=mid
        if np.count_nonzero(abs(h-top)<max(1.5,top*.08))<max(3,len(h)*.18):
            continue
        out[i,1]=round(top*10)
        out[i,2]=round(min(2.6,max(0,top-low))*10)
    print('Roof samples', np.count_nonzero(out[:,1]))
    (assets/'roofs.bin.gz').write_bytes(gzip.compress(out.tobytes(),mtime=0))
