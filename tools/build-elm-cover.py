#!/usr/bin/env python3
"""Rasterize the published CT impervious polygons at 1m and preserve bridge surface samples.
Usage: /usr/bin/python3 tools/build-elm-cover.py SOURCE_PAGE_DIR GIS_RASTER_DIR OUT_DIR
Requires GDAL/NumPy. All x/z coordinates remain in EPSG:6433 metres.
"""
import gzip
import hashlib
import json
import sys
from pathlib import Path
import numpy as np
from osgeo import gdal, ogr, osr

source, rasters, out = map(Path, sys.argv[1:4])
out.mkdir(parents=True, exist_ok=True)
bounds=(287600,202500,294400,207900)
width,height=6800,5400
classes=['natural','unpaved_sportsground','driveway','parking','paved_sport_ground','pavement',
         'railway','road','sidewalk','swimming_pool','bridge']
codes={name:index for index,name in enumerate(classes)}
sr=osr.SpatialReference()
sr.ImportFromEPSG(6433)
mem=ogr.GetDriverByName('Memory').CreateDataSource('cover')
layers={name:mem.CreateLayer(name,sr,ogr.wkbUnknown) for name in classes[1:]}
seen=set()
for path in sorted(source.glob('cover-*.json')):
    if path.name=='cover-count.json':
        continue
    data=json.loads(path.read_text())
    assert data['crs']['properties']['name']=='EPSG:6433'
    for f in data['features']:
        assert f['id'] not in seen
        seen.add(f['id'])
        kind=f['properties']['CateTitle']
        if kind not in layers:
            continue
        geom=ogr.CreateGeometryFromJson(json.dumps(f['geometry']))
        if geom is None or geom.IsEmpty():
            continue
        feature=ogr.Feature(layers[kind].GetLayerDefn())
        feature.SetGeometry(geom)
        layers[kind].CreateFeature(feature)
assert len(seen)==json.loads((source/'cover-count.json').read_text())['count']==23122
dataset=gdal.GetDriverByName('MEM').Create('',width,height,1,gdal.GDT_Byte)
dataset.SetGeoTransform((bounds[0],1,0,bounds[3],0,-1))
dataset.SetProjection(sr.ExportToWkt())
for kind in classes[1:]:
    gdal.RasterizeLayer(dataset,[1],layers[kind],burn_values=[codes[kind]])
mask=dataset.ReadAsArray()
dsm=gdal.Open(str(rasters/'MaxSurfaceHeight_2023.tif')).ReadAsArray()*1200/3937
assert dsm.shape==(1350,1700)
# Keep the measured surface elevation grid; it is only used for bridge pixels.
dsm=np.rint(dsm*100).astype('<i2')
# Only bridge cells require surface heights; discard unrelated roof and vegetation
# returns. A one-cell border preserves the immediately adjacent deck samples.
bridge=(mask==10).reshape(1350,4,1700,4).any(axis=(1,3))
keep=bridge.copy()
for dz in (-1,0,1):
    for dx in (-1,0,1):
        keep |= np.roll(np.roll(bridge,dz,axis=0),dx,axis=1)
dsm[~keep]=0
tiles=[]
for x in range(9):
    for z in range(7):
        x0,z0=x*800,z*800
        a=mask[z0:min(z0+800,height),x0:min(x0+800,width)]
        file=f'cover-{x}-{z}.bin.gz'
        data=gzip.compress(a.tobytes(),compresslevel=9,mtime=0)
        (out/file).write_bytes(data)
        tiles.append({'x':x,'z':z,'file':file,'width':a.shape[1],'height':a.shape[0],
                      'sha256':hashlib.sha256(data).hexdigest()})
data=gzip.compress(dsm.tobytes(),compresslevel=9,mtime=0)
(out/'bridge-surface-cm.bin.gz').write_bytes(data)
manifest={'schema':1,'sourceCount':len(seen),'crs':'EPSG:6433','boundsEN':bounds,'classes':classes,
          'coverResolutionM':1,'surfaceResolutionM':4,'surfaceFile':'bridge-surface-cm.bin.gz',
          'surfaceSHA256':hashlib.sha256(data).hexdigest(),'tiles':tiles,
          'pixelsByClass':{name:int((mask==i).sum()) for i,name in enumerate(classes)}}
(out/'cover-manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
print('Cover features',len(seen),'class pixels',manifest['pixelsByClass'])
