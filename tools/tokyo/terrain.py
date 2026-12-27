"""Resample GSI DEM5A (signed centimetres) onto the Tokyo game's ground grid."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys, subprocess
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import gaussian_filter, map_coordinates
CRS = '+proj=aeqd +lat_0=35.675 +lon_0=139.745 +ellps=GRS80 +units=m'
X0, X1, Z0, Z1 = -20000, 18000, -17000, 20000
ROOT = Path(__file__).resolve().parents[2] / 'assets/stages/tokyo'

def dem(pair):
    x,y=pair
    path=cache/f'{x}-{y}.png'
    for layer in ('dem5a_png','dem_png'):
        if not path.exists():
            url=f'https://cyberjapandata.gsi.go.jp/xyz/{layer}/13/{x}/{y}.png'
            if subprocess.call(['curl','--retry','2','-sfL',url,'-o',str(path)]):continue
        data=np.asarray(Image.open(path).convert('RGB'),dtype='i4') @ [65536,256,1]
        return np.where(data<8388608,data,np.where(data==8388608,0,data-16777216))*.01
    print('No DEM tile',pair,flush=True)
    return np.zeros((256,256))

if __name__=='__main__':
    cache=Path(sys.argv[1]);cache.mkdir(exist_ok=True,parents=True)
    with ThreadPoolExecutor(6) as pool:
        tiles=list(pool.map(dem,[(x,y) for y in range(3221,3232) for x in range(7270,7281)]))
    dem_grid=np.vstack([np.hstack(tiles[i:i+11]) for i in range(0,121,11)])
    convert=Transformer.from_crs(CRS,4326,always_xy=True)
    # Single, continuous grid including the final edge samples.
    z,x=np.mgrid[Z0:Z1+1:10,X0:X1+1:10]
    lon,lat=convert.transform(x,z*-1)
    i=((lon+180)*8192/360-7270)*256-.5
    j=((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*4096-3221)*256-.5
    assert min(i.min(),j.min())>0 and max(i.max(),j.max())<len(dem_grid)-1
    h=map_coordinates(gaussian_filter(dem_grid,.65),[j,i],order=1)
    print(h.min(),h.max(),h.shape)
    np.save(cache/'terrain.npy',np.rint(h*10).astype('<i2'))
