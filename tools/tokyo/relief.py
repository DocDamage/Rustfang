from regions import *
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
from concurrent.futures import ThreadPoolExecutor
import numpy as np,sys,subprocess
root=Path(sys.argv[1])
cache=root/'gsi';cache.mkdir(exist_ok=True,parents=True)
def tile(key):
    x,y=key
    path=cache/f'{x}-{y}.png'
    if not path.exists():
        url=f'https://cyberjapandata.gsi.go.jp/xyz/dem_png/13/{x}/{y}.png'
        result=subprocess.run(['curl','-sfL','--max-time','40','--retry','2','-w','%{http_code}',url,'-o',str(path)],capture_output=True)
        if result.returncode:
            if result.stdout[-3:]!=b'404':print('failed',key,result.stdout,flush=True)
            return np.zeros((256,256))
    a=np.asarray(Image.open(path).convert('RGB'),dtype='i4') @ [65536,256,1]
    return np.where(a<8388608,a,np.where(a==8388608,0,a-16777216))*.01
def bake(region):
    x0,x1,z0,z1=bounds(region)
    convert=Transformer.from_crs(crs(region),4326,always_xy=True)
    def uv(x,z):
        lon,lat=convert.transform(x,-z)
        return (lon+180)*8192/360,(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*4096
    a,b=uv(np.array([x0,x1,x0,x1]),np.array([z0,z0,z1,z1]))
    cols=range(int(a.min()-.02),int(a.max()+.02)+1)
    rows=range(int(b.min()-.02),int(b.max()+.02)+1)
    keys=[(i,j) for j in rows for i in cols]
    with ThreadPoolExecutor(9) as pool:tiles=list(pool.map(tile,keys))
    n=len(cols)
    data=gaussian_filter(np.vstack([np.hstack(tiles[i:i+n]) for i in range(0,len(keys),n)]),.6)
    output=np.empty(((z1-z0)//10+1,(x1-x0)//10+1),dtype='<i2')
    for k in range(0,len(output),125):
        z,x=np.mgrid[z0+k*10:min(z1+1,z0+(k+125)*10):10,x0:x1+1:10]
        u,v=uv(x,z)
        h=map_coordinates(data,[(v-rows.start)*256-.5,(u-cols.start)*256-.5],order=1)
        output[k:k+125]=np.rint(h*10)
    if region=='tama':
        seam=np.load(root/'dem/terrain.npy')[:,0]
        for col in range(20):output[900:,-1-col]=np.rint(output[900:,-1-col]*(col/20)+seam*(1-col/20))
    print(region,len(keys),output.min(),output.max(),flush=True)
    np.save(root/(region+'.npy'),output)
for region in sys.argv[2:] or regions:bake(region)
