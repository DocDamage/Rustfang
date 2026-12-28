from geo import *
import rasterio,scipy.ndimage as nd
from rasterio.features import rasterize
from affine import Affine
elevation=np.vstack([rasterio.open(D/name).read(1) for name in ('dem.tif','south.tif')])
area=city()
print('area',area.area/1e6,area.bounds,flush=True)
# The IBGE boundary follows the coast and includes the city's islands. Inland borders stay dry.
from shapely.geometry import box
mask=rasterize([(area,1)],out_shape=(4201,7401),transform=Affine(10,0,-37005,0,10,-21005),dtype='uint8')
np.save(D/'city',mask)
height=np.empty((1681,2961),dtype=np.float32)
for r in range(0,len(height),100):
 x,z=np.meshgrid(np.arange(-37000,37001,25),np.arange(r,min(r+100,len(height)))*25-21000)
 lon,lat=proj.transform(x,-z,direction='INVERSE')
 height[r:r+100]=nd.map_coordinates(elevation,[(-lat-22)*3600,(lon+44)*3600],order=1)
np.save(D/'surface',height)
print('terrain',height.min(),height.max(),flush=True)
