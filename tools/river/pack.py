"""Bake the OSM extract to the native Elm street format and a compact shore field."""
from pathlib import Path
import gzip,json,sys,math
from collections import defaultdict,Counter
import numpy as np
import shapely as sh
from shapely.ops import substring
from rasterio.features import rasterize
from affine import Affine
from scipy.ndimage import distance_transform_cdt

root=Path('assets/stages/elm-city')
out=root/'river'
out.mkdir(exist_ok=True)
def save(name,buf):
    if not isinstance(buf,bytes):buf=json.dumps(buf,separators=(',',':')).encode()
    (out/(name+'.gz')).write_bytes(gzip.compress(buf,mtime=0))
def roads(rows):
    old=defaultdict(list)
    for r in json.load(gzip.open(root/'inland/roads.gz')):old[r[-1]].append(r[2])
    new=[]
    for row in rows:
        name,_,path,k,_,_,_,id=row
        x,z=path[0]
        if x<12000 or x>84000 or z< -55500 or z>8000:continue
        if k>7 and not (z< -36000 or x>14000 and z> -7800 or x>63000 and z> -26500):continue
        if x<19000 and -32500<z<-7800:continue
        if x<16500 and z>-7800 and k>=4 and id not in old:continue
        if -43500<z<-9000 and 26000<x<61000 and k>3 and not name.startswith(('CT 2','CT 11','CT 82','CT 9','CT 85')):continue
        if id not in old:
            new.append(row)
            continue
        line=sh.LineString(path)
        # Keep clipped endpoints identical to the already published atlas down to 10 cm.
        spans=[]
        for p in old[id]:
            a,b=sorted((line.project(sh.Point(q)),q) for q in [p[0],p[-1]])
            spans.append((a,b))
        end=(0,path[0])
        for a,b in sorted(spans)+[((line.length,path[-1]),None)]:
            if a[0]-end[0]>.5:
                pts=list(substring(line,end[0],a[0]).coords)
                new.append([*row[:2],[end[1],*map(list,pts[1:-1]),a[1]],*row[3:]])
            end=b
    count=Counter(tuple(pt) for row in new for pt in row[2])
    result=[]
    for row in new:
        path=row[2]
        start=0
        clean=[path[0]]
        for i,q in enumerate(path[1:],1):
            if i+1<len(path) and count[tuple(q)]<2:continue
            part=sh.LineString(path[start:i+1]).simplify(.45 if row[3]<4 else .85)
            for xy in list(part.coords)[1:]:
                if tuple(clean[-1])!=xy:clean.append(list(xy))
            start=i
        if len(clean)>1:
            row[2]=clean
            result.append(row)
    save('roads',result)
    print('roads, ramps, spans',len(result),sum(r[3] in (1,3) for r in result),sum(r[5]>0 for r in result))
    return result

def scenery(rows,blocks,woods):
    # Keep urban blocks near the stops and scattered development along the highways.
    corridors=[sh.LineString(p) for n,w,p,k,*_ in rows if k<4 or n in ('CT 12','CT 2','CT 32','CT 184','CT 117','US 1')]
    streets=sh.STRtree([sh.LineString(p).buffer(w/2+1.2) for _,w,p,*_ in rows])
    spine=sh.STRtree(corridors)
    keep=[]
    def district(x,z):
        return (18000<x<21900 and -53700<z<-47500 or 65500<x<71700 and -9100<z<-3800
                or 67000<x<71700 and -21800<z<-19000 or 78400<x<81200 and -20200<z<-17200)
    candidates=[a for a in blocks if a[2][0][0]>16500 or a[2][0][1]<-39900]
    points=sh.points([a[2][0] for a in candidates])
    near=set(spine.query(points,predicate='dwithin',distance=160)[0])
    for k,(id,h,path) in enumerate(candidates):
        x,z=path[0]
        if not district(x,z) and k not in near:continue
        shape=sh.Polygon(path)
        if shape.area<45 or not shape.is_valid or shape.area>70000:continue
        if len(streets.query(shape,predicate='intersects')):continue
        ring=list(shape.simplify(.65).exterior.coords)[:-1]
        keep.append([id,h,ring])
    save('blocks',keep)
    forest=sh.STRtree([sh.Polygon(r[0],r[1:]) for r in woods])
    buildings=sh.STRtree([sh.Polygon(r) for _,_,r in keep])
    trees={}
    rng=np.random.default_rng(571)
    for line in corridors:
        for d in np.arange(0,line.length,28):
            q=line.interpolate(d)
            for dx,dz in rng.uniform(-115,115,(6,2)):
                x,z=round(q.x+dx),round(q.y+dz)
                if x<20100 and z>-40000:continue
                pt=sh.Point(x,z)
                if len(forest.query(pt,predicate='within')) and not len(streets.query(pt,predicate='dwithin',distance=7)) and not len(buildings.query(pt,predicate='dwithin',distance=4)):
                    trees[x//17,z//17]=[x,z,8+(x+z)%13]
    print('blocks, trees',len(keep),len(trees))
    save('trees',list(trees.values()))

def field(water,coast,rows):
    box=sh.box(16000,-16000,85000,9500)
    pieces=sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([box.boundary]+[sh.LineString(p).intersection(box) for p in coast]))))
    sea=[p for p in pieces if p.contains(sh.Point(50000,9400))]
    print('sound',round(sea[0].area),sea[0].bounds)
    lakes=[sh.Polygon(r[0],r[1:]) for r in water]
    water=sea+[p for p in lakes if p.area>2400]
    assert any(p.contains(sh.Point(69148,-8911)) for p in water)
    # Protect surface roads, at-grade causeways and bridge abutments from mask quantization.
    dry=[sh.LineString(p).buffer(w/2+5) for n,w,p,k,l,layer,*_ in rows if not layer]
    layers=[(p,1) for p in water]+[(p,0) for p in dry]
    def bake(x,z,w,h,step):
        a=rasterize(layers,out_shape=(h,w),transform=Affine(step,0,x-step/2,0,step,z-step/2),dtype='uint8')
        result=np.empty_like(a,dtype='int8')
        for i in range(0,h,500):
            lo=max(0,i-36)
            tile=a[lo:i+536]
            d=distance_transform_cdt(1-tile,metric='chessboard')
            d[(d<0)|(d>32)]=32
            d[tile>0]=-1
            result[i:i+500]=d[i-lo:i-lo+500]
        return result.tobytes()
    save('shore',bake(10000,-56000,7501,6501,10))
    save('cove',bake(68000,-12000,1501,2001,2))

if __name__=='__main__':
    r,b,w,c,f=json.load(gzip.open(sys.argv[1]))
    streets=roads(r)
    field(w,c,streets)
    scenery(streets,b,f)
