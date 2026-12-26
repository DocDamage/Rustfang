#!/usr/bin/env python3
"""Derive driveable bridge profiles from mapped outlines and lidar returns.
Usage: /usr/bin/python3 tools/build-elm-bridges.py GIS_RASTER_DIR OUT_DIR
Profiles reject high returns from trusses and lift machinery; not survey drawings.
"""
import gzip
import json
import sys
from pathlib import Path
import numpy as np
from osgeo import gdal

source,out=map(Path,sys.argv[1:3])
manifest=json.loads((out/'manifest.json').read_text())
osm=json.loads(gzip.decompress((out/manifest['osm']['file']).read_bytes()))
features={f['id']:f for f in osm['features'] if f['type']=='way'}
s=gdal.Open(str(source/'MaxSurfaceHeight_2023.tif')).ReadAsArray()*1200/3937
d=gdal.Open(str(source/'Statewide2023_CTspNAD83_2011.tif')).ReadAsArray()*1200/3937
bridges=[]
for name,outline,first,last in [
    ('Grand Avenue Bridge',1226608143,37114480,17225072),
    ('Tomlinson Bridge',514907276,39494909,39494909),
]:
    a=np.array(features[first]['geometry'][-1 if first!=last else 0])
    b=np.array(features[last]['geometry'][-1])
    vector=b-a
    length=np.linalg.norm(vector)
    axis=vector/length
    side=np.array([-axis[1],axis[0]])
    # Extend approaches along the mapped road direction so deck grade joins terrain.
    distances=np.linspace(-36,length+36,int(np.ceil((length+72)/4))+1)
    def sample(raster,point):
        x,z=point
        return raster[int((z+2700)/4),int((x+3400)/4)]
    raw=[]
    for along in distances:
        pos=a+axis*along
        samples=[sample(s,pos+side*offset) for offset in [-3,-1,0,1,3]]
        raw.append(np.percentile(samples,25))
    raw=np.array(raw)
    # Grade-limited lower envelope rejects overhead tower and truss returns.
    profile=np.min(raw[None,:]+.12*np.abs(distances[:,None]-distances[None,:]),axis=1)
    for i,along in enumerate(distances):
        if along<0 or along>length:
            weight=min(1,max(0,1-(max(-along,along-length))/36))
            profile[i]=profile[i]*weight+sample(d,a+axis*along)*(1-weight)
    bridges.append({'name':name,'outline':features[outline]['geometry'],'a':a.tolist(),'b':b.tolist(),
                    'distances':distances.round(3).tolist(),'heights':profile.round(2).tolist()})
(out/'bridge-profiles.json').write_text(json.dumps(bridges,separators=(',',':'))+'\n')
for b in bridges:
    print(b['name'],min(b['heights']),max(b['heights']),len(b['heights']),'profile samples')
