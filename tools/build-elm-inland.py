"""Produce regional terrain and mapped town blocks. See docs/ELM-INLAND.md."""
from elm_towns import cache,centers
from pathlib import Path
import base64, gzip, json, sys
import numpy as np
from PIL import Image
import rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
from scipy.ndimage import distance_transform_edt,maximum_filter
import shapely as sh

root=Path('assets/stages/elm-city')
out=root/'inland'
out.mkdir(exist_ok=True)
def write(file,records):
    (out/file).write_bytes(gzip.compress(json.dumps(records,separators=(',',':')).encode(),mtime=0))
def terrain():
    # 20 m regional surface. Preserve existing 10 m source samples exactly.
    shape=(2701,2301)
    h=np.zeros(shape,dtype='float32')
    for n in ('073','074'):
        with rasterio.open(cache/('coarse'+n+'.tif')) as src:
            reproject(rasterio.band(src,1),h,dst_transform=from_origin(265990,246210,20,20),
                dst_crs='EPSG:6433',init_dest_nodata=False,resampling=Resampling.bilinear)
    assert h.min()>-100 and h.max()<500
    for name,(x,z) in centers.items():
        a=read(name,'dem')
        j,i=(z+41000)//20,(x+25000)//20
        y=h[j:j+101,i:i+101]
        k=np.minimum(np.arange(101)*10,999)
        w=np.minimum(k,999-k)/50
        y+=(a[k[:,None],k]-y)*np.minimum(1,np.minimum.outer(w,w))
    # Feather boundary corrections outward from existing lidar tiles.
    target=np.full(shape,np.nan)
    for f in sorted((root/'region').glob('relief-*.json.gz')):
        for key,v in json.load(gzip.open(f)).items():
            x,z=map(int,key.split(','))
            if -25<=x<21 and -41<=z<13:
                i,j=(x+25)*50,(z+41)*50
                target[j:j+51,i:i+51]=np.frombuffer(base64.b64decode(v),'<i2').reshape(101,101)[::2,::2]/20
    d,idx=distance_transform_edt(np.isnan(target),return_indices=True)
    h+=(target-h)[tuple(idx)]*np.maximum(0,1-d/8)
    assert np.isfinite(h).all()
    cm=np.rint(h*20).astype('<i2')
    cm[:,1:]=np.diff(cm,axis=1)
    (out/'ground.gz').write_bytes(gzip.compress(cm.tobytes(),mtime=0))
def read(name,kind):
    with rasterio.open(cache/(name+'.'+kind)) as f:return f.read(1)*1200/3937
def blocks():
    buildings={}
    trees={}
    for name,(x,z) in centers.items():
        top=read(name,'dsm')
        ground=read(name,'dem')
        a=top-ground
        rings=[]
        for obj in json.loads((cache/(name+'.json')).read_text()):
            id=obj['attributes']['OBJECTID']
            if id in buildings:continue
            ring=[[round(u-291000,1),round(205200-v,1)] for u,v in obj['geometry']['rings'][0][:-1]]
            if len(ring)<3:continue
            poly=sh.Polygon(ring)
            if poly.area<36 or not poly.is_valid:continue
            u,v,U,V=poly.bounds
            if not (x<=(u+U)/2<x+2000 and z<=(v+V)/2<z+2000):continue
            i,j=np.mgrid[max(0,int((v-z)/2)):min(1000,int((V-z)/2)+1),max(0,int((u-x)/2)):min(1000,int((U-x)/2)+1)]
            mask=sh.contains_xy(poly,x+j*2+1,z+i*2+1)
            heights=a[i[mask],j[mask]]
            heights=heights[(heights>2)&(heights<125)]
            if len(heights)<3:continue
            h=round(float(np.percentile(heights,64)),1)
            buildings[id]=[id,h,ring]
            rings.append(poly)
        # Keep distinct local canopy peaks, excluding roofs and chimneys.
        tree=sh.STRtree(rings)
        rows,cols=np.where((a==maximum_filter(a,size=11))&(a>7)&(a<34))
        points=sh.points(x+cols*2+1,z+rows*2+1)
        blocked=set(tree.query(points,predicate='dwithin',distance=6)[0])
        for k,(i,j) in enumerate(zip(rows,cols)):
            if k in blocked or i<3 or j<3 or i>=997 or j>=997:continue
            if np.count_nonzero(a[i-2:i+3,j-2:j+3]>4)<10:continue
            u,v=int(x+j*2+1),int(z+i*2+1)
            trees[u//22,v//22]=[u,v,round(float(a[i,j]),1)]
        print(name,len(buildings),len(trees),flush=True)
    write('blocks.gz',[list(buildings.values()),list(trees.values())])
def photos():
    for k,name in enumerate(centers):
        Image.open(cache/(name+'.jpg')).save(out/f't{k}.webp',quality=78)
    for path in sorted(cache.glob('region_*.jpg')):
        Image.open(path).save(out/(path.stem+'.webp'),quality=66)
def roofs():
    # Fit both possible ridge directions to the above-ground returns inside the footprint.
    # Exclude tall structures and low-confidence fits instead of forcing a gable on every roof.
    blocks,_=json.load(gzip.open(out/'blocks.gz'))
    fits={}
    for name,(x,z) in centers.items():
        surface=read(name,'dsm')-read(name,'dem')
        for id,h,ring in blocks:
            u,v=ring[0]
            if not (x<=u<x+2000 and z<=v<z+2000 and 3<h<14) or id in fits:continue
            poly=sh.Polygon(ring)
            if not 52<poly.area<460:continue
            a,b,c,d=poly.bounds
            if a<x or b<z or c>=x+2000 or d>=z+2000:continue
            i,j=np.mgrid[int((b-z)/2):int((d-z)/2)+1,int((a-x)/2):int((c-x)/2)+1]
            X,Z=x+j*2+1,z+i*2+1
            q=surface[i,j]
            mask=sh.contains_xy(poly,X,Z)&(q>2)&(q<h+4)
            if mask.sum()<10:continue
            pts=np.column_stack([X[mask],Z[mask]])
            y=q[mask]
            xy=np.array(ring)
            edges=np.roll(xy,-1,axis=0)-xy
            front=int(np.argmax((edges**2).sum(axis=1)))
            angle=np.arctan2(*edges[front][::-1])
            best=.44
            for theta in (angle,angle+np.pi/2):
                axis=np.array([-np.sin(theta),np.cos(theta)])
                ends=xy@axis
                width=np.ptp(ends)
                t=1-2*np.abs(pts@axis-(ends.min()+width/2))/width
                dt=t-t.mean()
                if dt@dt<.1:continue
                rise=(dt@y)/(dt@dt)
                eave=y.mean()-rise*t.mean()
                if not (2.25<eave<10 and 1.5<rise<min(5.2,width*.48)):continue
                err=np.mean((y-(eave+t*rise))**2)
                score=1-err/max(.001,y.var())
                if score>best and err<1.8:
                    best=score
                    fits[id]=[round(float(theta),4),round(float(eave),1),round(float(rise),1),front]
        print(name,len(fits),flush=True)
    write('roofs.gz',fits)

def clearance():
    # Elevated decks also return strong local maxima in the canopy surface.
    # Apply the mapped pavement half-width and a crown margin before instancing.
    roads=json.load(gzip.open(out/'roads.gz'))
    blocks,trees=json.load(gzip.open(out/'blocks.gz'))
    polys=sh.STRtree([sh.LineString(r[2]).buffer(r[1]/2+(6 if r[5] or r[3]<4 else 1.5)) for r in roads])
    pts=sh.points(np.array(trees)[:,:2])
    hits=set(polys.query(pts,predicate='intersects')[0])
    print('Excluded',len(hits),'roadway returns')
    write('blocks.gz',[blocks,[t for i,t in enumerate(trees) if i not in hits]])

if __name__=='__main__':
    for f in sys.argv[2:]:globals()[f]()
