from pathlib import Path
import numpy as np, shapefile, shapely as sh, pyproj, gzip, json
from shapely.geometry import shape
D=Path('.working/rio')
P=Path('assets/stages/rio')
proj=pyproj.Transformer.from_crs(4326,'+proj=aeqd +lon_0=-43.45 +lat_0=-22.92 +datum=WGS84 +units=m',always_xy=True)
def local(x,y):
 u,v=proj.transform(x,y)
 return u,-np.asarray(v)
def city():
 q=next(t for t in shapefile.Reader(str(D/'mun.zip')).iterShapeRecords() if t.record[0]=='3304557')
 return sh.transform(shape(q.shape.__geo_interface__),local,interleaved=False).buffer(0)
def dump(name,data):
 out=gzip.compress(data,compresslevel=7,mtime=0)
 (P/(name+'.gz')).write_bytes(out);print(name,len(out),flush=True)
