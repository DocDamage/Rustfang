"""Warp only the intervening county to meet both game projections in metres."""
import numpy as np, shapely as sh, shapefile, pyproj, json, gzip
from shapely.geometry import shape
ct=pyproj.Transformer.from_crs(4326,6433,always_xy=True)
ny=pyproj.Transformer.from_crs(4326,'+proj=aeqd +lon_0=-73.98513 +lat_0=40.758 +datum=WGS84 +units=m',always_xy=True)
def weight(x):
 t=np.clip((-69200-x)/5000,0,1)
 return t*t*(3-2*t)
def project(a):
 lon,lat=a.T
 x,y=ct.transform(lon,lat)
 u,v=ny.transform(lon,lat)
 x-=291000
 z=205200-y
 w=weight(x)
 return np.column_stack((x+w*(u-90250-x),z+w*(60500-v-z)))
def polygon(r):
 return sh.transform(sh.segmentize(shape(r.shape),.001),project).buffer(0)
towns=[(r.record.NAME,polygon(r)) for r in shapefile.Reader('ny.zip').iterShapeRecords()
 if r.record.COUNTYFP=='119' and r.record.NAME in ['Rye','Harrison','White Plains','Greenburgh','Scarsdale','Yonkers','Mount Vernon','Pelham','Eastchester','New Rochelle','Mamaroneck']]
# The airport terminal is inside the survey but its only road access and
# I-684 Exit 2 run through the adjacent corner of North Castle.
for r in shapefile.Reader('ny.zip').iterShapeRecords():
 if r.record.COUNTYFP=='119' and r.record.NAME=='North Castle':
  towns.append(('North Castle',polygon(r).intersection(sh.box(-68040,24100,-66170,26000))))
region=sh.union_all([p for _,p in towns]).simplify(1)
def ways():
 for line in gzip.open('ways.gz'):
  yield json.loads(line)
seams=[[-62733.499,34498.435,25.29],[-62726.999,34513.351,23.03],[-64028.291,29783.024,82.31],[-64022.815,29791.5,82.94]]
