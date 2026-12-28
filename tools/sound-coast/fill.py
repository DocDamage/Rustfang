from fetch import *
import numpy as np,tifffile as tf,io
def repair(job):
 i,j=job;p=Path(f'full_{i}_{j}')
 if p.exists():return
 s=tf.imread(f'dsm_{i}_{j}')
 g=tf.imread(f'dem_{i}_{j}')
 for a in range(3):
  for b in range(3):
   u,v=a*834,b*834
   m=s[v:v+834,u:u+834]
   if (m==0).mean()<.01:continue
   if (g[v//2:v//2+417,u//2:u//2+417]>.2).sum()<15:continue
   x=291000+i*5000+2*u;z=205200-j*5000-2*v
   h,w=m.shape
   for k in range(4):
    try:
     data=get(base+'elevation/MaxSurfaceHeight_2023/ImageServer/exportImage',bbox=f'{x-1},{z-h*2+1},{x+w*2-1},{z+1}',bboxSR=6433,imageSR=6433,f='image',size=f'{w},{h}',format='tiff',pixelType='F32',compression='NONE')
     n=tf.imread(io.BytesIO(data))
     m[m==0]=n[m==0]
     break
    except Exception as e:
     if k==3:print('FAIL',job,u,v,e,flush=True)
     time.sleep(k+1)
 print(job,(s>0).mean(),flush=True)
 tf.imwrite(p,s,compression='deflate')
if __name__=='__main__':
 with ThreadPoolExecutor(6) as pool:list(pool.map(repair,sorted(cells,key=lambda p:abs(p[0]+5)+abs(p[1]-3))))
