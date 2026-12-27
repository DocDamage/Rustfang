from geo import *
from rasterio.features import rasterize
from affine import Affine
import rasterio,scipy.ndimage as nd,pickle
# Shoreline cells every five metres, packed into two four-bit cells per byte.
a=Affine.translation(-26002.5,-19002.5)*Affine.scale(5,5)
rows,cols=10001,10401
mask=rasterize([(g,i)for i,g in city()],out_shape=(rows,cols),transform=a,dtype='uint8')
green=pickle.load(open(D/'park.pkl','rb'))
for code in [1,3,2]:
 m=rasterize([(g,1) for g,k in green if k==code],out_shape=(rows,cols),transform=a,dtype='uint8')
 if code==2:mask[m>0]=0
 else:mask[(m>0)&(mask>0)]|=8
mask=np.pad(mask,[(0,0),(0,1)])
parts=save('mask',(mask[:,::2]|mask[:,1::2]<<4).tobytes())
height=np.zeros((2001,2081))
for file in ['us074','us075']:
 with rasterio.open(D/(file+'.tif')) as f:
  raw=f.read(1)
  for start in range(0,len(height),100):
   part=height[start:start+100]
   v,u=np.indices(part.shape)
   lon,lat=proj.transform(u*25-26000,19000-(start+v)*25,direction='INVERSE')
   i=np.rint((41-lat)*3600).astype(int);j=np.rint((lon-round(f.bounds.left))*3600).astype(int)
   good=(j>=0)&(j<3600)
   part[good]=raw[i[good]+6,j[good]+6]
# The USGS bare-earth grid includes a six-pixel collar on each side.
h=nd.gaussian_filter(np.maximum(height,0),.58)
print('terrain',h.min(),h.max())
chunks=save('terrain',np.clip(np.rint(h*4),0,65535).astype('<u2').tobytes())
meta=json.load(open(D/'meta.json'))
meta.update(mask=parts,terrain=chunks,transit=json.load(open(D/'mta.json')))
assert save('manifest',meta)==1
