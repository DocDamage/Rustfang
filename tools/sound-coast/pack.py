"""Run from a survey cache populated by fetch.py and roads.py. Supply output folder."""
import json,numpy as np,tifffile,gzip,struct,sys,math,glob
from pathlib import Path
from PIL import Image
from fetch import cells,towns,west,original_cells
new_cells=[c for c in cells if not west or c not in original_cells]
from functools import lru_cache
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
def write(name,b):
 if not isinstance(b,(bytes,bytearray)):b=json.dumps(b,separators=(',',':'),ensure_ascii=False).encode()
 (out/(name+'.gz')).write_bytes(gzip.compress(b,compresslevel=7,mtime=0))
@lru_cache(8)
def grid(i,j,k):
 path=Path(f'full_{i}_{j}') if k=='dsm' else Path(f'dem_{i}_{j}')
 a=tifffile.imread(path).astype('f')*.3048
 a[~np.isfinite(a)|(a< -50)|(a>500)]=-3
 return a
def terrain():
 for i,j in new_cells:
  k=f'{i}_{j}'
  # Shared borders, 8 m samples, horizontal delta coding at decimetre precision.
  g=np.rint(grid(i,j,'dem')[::2,::2]*10).astype('<i2')
  g[:,1:]=g[:,1:]-g[:,:-1]
  write('land'+k,g.tobytes())
  Image.open('im_'+k).convert('RGB').resize((1536,1536),Image.Resampling.LANCZOS).save(out/(k+'.webp'),quality=63)
 write('cells',new_cells)
def buildings():
 from collections import defaultdict
 from shapely.geometry import Polygon
 from roof_fit import fit
 roofs={}
 tiles=defaultdict(list);seen=set()
 for t in towns:
  j=0
  while True:
   d=json.load(open(f'build_{t}_{j}'))
   for f in d['features']:
    id=f['attributes']['OBJECTID']
    # Norwalk's Taylor Avenue overpass has a duplicate solid footprint. Keep its road deck.
    if west and t=='Norwalk' and id==296424:continue
    if id in seen:continue
    seen.add(id)
    for r in f['geometry']['rings']:
     p=[(round((x-291000)*4),round((205200-y)*4))for x,y in r[:-1]]
     if len(p)<3:continue
     # ArcGIS exterior rings are clockwise before the Y to Z reversal.
     if sum(a*d-b*c for (a,b),(c,d) in zip(p,p[1:]+p[:1]))<=0:continue
     tiles[p[0][0]//20000,p[0][1]//20000].append((id,p))
   if not d.get('exceededTransferLimit'):break
   j+=2000
 part=bytearray();n=0;count=0;estimate=0
 for (i,j),rows in sorted(tiles.items()):
  if (i,j)not in cells:print('OUTSIDE',i,j,len(rows));continue
  g,s=grid(i,j,'dem'),grid(i,j,'dsm')
  for id,p in sorted(rows):
   b=Polygon(p)
   if not b.is_valid:b=b.buffer(0)
   if b.geom_type!='Polygon'or b.area<64:continue
   b=b.simplify(.85)
   x,z=b.representative_point().coords[0]
   u,v=[min(2499,max(1,round(y/8)))for y in (x-i*20000,z-j*20000)]
   base=float(g[round(v/2),round(u/2)])
   h=float(np.median(s[v-1:v+2,u-1:u+2]))-base
   if not 2.1<h<155:
    estimate+=1;h=3.6 if b.area<1200 else 6.6
   ring=[(round(a),round(c))for a,c in list(b.exterior.coords)[:-1]]
   if west:
    ridge=fit(ring,i,j,base,h,s)
    if ridge:roofs[count]=ridge
   X,Z=ring[0]
   part+=struct.pack('<IiiHhH',id,X,Z,len(ring),round(base*10),round(h*10))
   for a,c in ring[1:]:part+=struct.pack('<hh',a-X,c-Z)
   count+=1
   if len(part)>260000:
    write('build'+str(n),part);n+=1;part.clear()
 if part:write('build'+str(n),part);n+=1
 if west:write('roofs',roofs)
 print(count,estimate,n,len(roofs))
 write('buildings',dict(files=n,total=count,estimated=estimate))
if __name__=='__main__':globals()[sys.argv[2]]()
