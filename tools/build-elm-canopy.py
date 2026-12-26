#!/usr/bin/env python3
"""Estimate canopy crowns from 2023 surface minus bare-earth heights, outside measured buildings.
Usage: /usr/bin/python3 tools/build-elm-canopy.py RASTER_AND_BUILDING_DIR OUT_DIR
The result contains measured canopy candidates, not surveyed tree species or trunks.
"""
import gzip
import hashlib
import json
import sys
from pathlib import Path
import numpy as np
from osgeo import gdal, ogr, osr

source,out=map(Path,sys.argv[1:3])
sr=osr.SpatialReference()
sr.ImportFromEPSG(6433)
mem=ogr.GetDriverByName('Memory').CreateDataSource('buildings')
layer=mem.CreateLayer('buildings',sr,ogr.wkbUnknown)
for path in sorted(source.glob('building-*.json')):
    doc=json.loads(path.read_text())
    for f in doc['features']:
        geom=ogr.CreateGeometryFromJson(json.dumps(f['geometry']))
        if geom is None or geom.IsEmpty():
            continue
        feature=ogr.Feature(layer.GetLayerDefn())
        feature.SetGeometry(geom)
        layer.CreateFeature(feature)
dataset=gdal.GetDriverByName('MEM').Create('',1700,1350,1,gdal.GDT_Byte)
dataset.SetGeoTransform((287600,4,0,207900,0,-4))
dataset.SetProjection(sr.ExportToWkt())
gdal.RasterizeLayer(dataset,[1],layer,burn_values=[1],options=['ALL_TOUCHED=TRUE'])
buildings=dataset.ReadAsArray()>0
height=(gdal.Open(str(source/'MaxSurfaceHeight_2023.tif')).ReadAsArray()-
        gdal.Open(str(source/'Statewide2023_CTspNAD83_2011.tif')).ReadAsArray())*1200/3937
mask=np.zeros((5400,6800),np.uint8)
manifest=json.loads((out/'cover-manifest.json').read_text())
for meta in manifest['tiles']:
    x,z=meta['x']*800,meta['z']*800
    a=np.frombuffer(gzip.decompress((out/meta['file']).read_bytes()),np.uint8)
    mask[z:z+meta['height'],x:x+meta['width']]=a.reshape(meta['height'],meta['width'])
natural=(mask==0).reshape(1350,4,1700,4).all(axis=(1,3))
# Exclude points in or immediately next to mapped structures.
near=buildings.copy()
for dz in (-1,0,1):
    for dx in (-1,0,1):
        near |= np.roll(np.roll(buildings,dz,axis=0),dx,axis=1)
valid=natural&~near&(height>=4)&(height<=34)
sample=np.where(valid,height,0)
peak=valid.copy()
for dz in (-1,0,1):
    for dx in (-1,0,1):
        if dz or dx:
            peak &= sample>=np.roll(np.roll(sample,dz,axis=0),dx,axis=1)
points=[]
occupied=set()
for row,col in sorted(zip(*np.where(peak)),key=lambda rc:-sample[rc]):
    cell=(int(col)//2,int(row)//2)
    if cell in occupied:
        continue
    occupied.add(cell)
    points.append([int(col)*4-3398,int(row)*4-2698,round(float(sample[row,col]),1)])
raw=gzip.compress(json.dumps(points,separators=(',',':')).encode(),compresslevel=9,mtime=0)
(out/'canopy.json.gz').write_bytes(raw)
manifest['canopy']={'file':'canopy.json.gz','sha256':hashlib.sha256(raw).hexdigest(),'count':len(points)}
(out/'cover-manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
print('Canopy crown candidates:',len(points))
