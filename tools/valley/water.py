"""Additional northern valley shoreline beyond the original Hartford tile."""
import sys,gzip,osmium
import numpy as np
from shapely import Polygon
from rasterio.features import rasterize
from affine import Affine
from scipy.ndimage import distance_transform_cdt
from pyproj import Transformer
p=Transformer.from_crs(4326,6433,always_xy=True)
def points(r):
 x,y=p.transform(*zip(*[(a.lon,a.lat) for a in r]))
 return [(u-291000,205200-v) for u,v in zip(x,y)]
areas=[]
src=osmium.FileProcessor(sys.argv[1]).with_locations().with_areas(osmium.filter.TagFilter(('natural','water'),('waterway','riverbank')))
for a in src.with_filter(osmium.filter.EntityFilter(osmium.osm.AREA)):
 if a.tags.get('natural')!='water' and a.tags.get('waterway')!='riverbank':continue
 for r in a.outer_rings():
  if len(r)<4 or not (-72.80<r[0].lon<-72.5 and r[0].lat>41.64):continue
  q=Polygon(points(r),[points(s) for s in a.inner_rings(r)])
  if q.area>4000:areas.append(q)
a=rasterize(areas,out_shape=(2601,1201),transform=Affine(10,0,18995,0,10,-80005),dtype='uint8')
d=distance_transform_cdt(1-a,metric='chessboard')
d=np.minimum(d,32).astype('uint8')
d[a>0]=255
print(len(areas),a.sum())
open('assets/stages/elm-city/valley/water.gz','wb').write(gzip.compress(d.tobytes(),mtime=0))
