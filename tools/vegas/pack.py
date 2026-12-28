"""Compile the clipped OSM extract and 10 m UTM height field into the browser assets."""
import sys, json, re, gzip, pathlib
import numpy as np
from shapely import Polygon, STRtree, get_parts, union_all

roads, buildings, land, points = json.load(open(sys.argv[1]))
out=pathlib.Path(sys.argv[3])
out.mkdir(parents=True,exist_ok=True)
def save(file,data):
    if not isinstance(data,bytes):
        data=json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
    (out/file).write_bytes(gzip.compress(data,compresslevel=7,mtime=0))

# Height above a 550 m local datum in centimetres.
dem=np.fromfile(sys.argv[2],'<f4').reshape(1251,951)
assert 550<dem.min() and dem.max()<870
save('heights.bin.gz',np.rint((dem-550)*100).astype('<i2').tobytes())
def length(value):
    s=(value or '').strip().lower()
    match=re.fullmatch(r'([0-9.]+)\s*(m|ft|feet|\')?',s)
    if not match:return 0
    return round(float(match[1])*(.3048 if match[2] in ("'",'ft','feet') else 1),2)

def line(path):
    pts=[]
    for x,z in path:
        q=[round(10*x),round(10*z)]
        if not pts or pts[-1]!=q:pts.append(q)
    return pts

def rings(poly):
    a=[line(r.coords) for r in (poly.exterior,*poly.interiors)]
    return [r for r in a if len(r)>3]

paths=[]
for id,t,path in roads:
    kind=t['highway']
    if kind in ('proposed','construction','abandoned','elevator','platform','corridor'):continue
    pts=line(path)
    if len(pts)<2:continue
    width=length(t.get('width'))
    lanes=int(length(t.get('lanes')))
    bridge=t.get('bridge','no')!='no'
    layer=int(t['layer']) if re.fullmatch('-?[0-9]+',t.get('layer','')) else 0
    if layer<0:continue
    paths.append([id,kind,t.get('name') or t.get('ref',''),width,lanes,int(t.get('oneway') in ('yes','1')),
                  max(1,layer) if bridge else 0,pts])
save('roads.json.gz',paths)

shapes=[Polygon(r[0],r[1:]) for _,t,r in buildings]
parts=[i for i,(_,t,_) in enumerate(buildings) if t.get('building:part','no')!='no']
tree=STRtree([shapes[i] for i in parts])
towers=[]
for (id,t,_),shape in zip(buildings,shapes):
    kind=t.get('building','yes')
    if kind in ('construction','no','demolished'):continue
    height=length(t.get('height'))
    floors=length(t.get('building:levels'))
    name=t.get('name','')
    base=length(t.get('min_height'))
    if t.get('building:part','no')=='no':
        children=[shapes[parts[i]] for i in tree.query(shape) if shape.covers(shapes[parts[i]].representative_point())]
        if children:
            shape=shape.difference(union_all(children))
    for poly in get_parts(shape):
        if poly.geom_type!='Polygon' or poly.area<2:continue
        outline=rings(poly)
        if outline:towers.append([id,name,kind,height,floors,base,outline])
save('buildings.json.gz',towers)

grounds=[]
for id,t,r in land:
    kind=t.get('natural') or t.get('leisure') or t.get('amenity') or t.get('landuse')
    if kind not in ('water','park','garden','grass','golf_course','parking','pitch','swimming_pool','sand','wood',
                    'scrub','meadow','recreation_ground','tennis','playground','track','forest'):continue
    outline=rings(Polygon(r[0],r[1:]))
    if outline:grounds.append([kind,t.get('name',''),outline])
save('places.json.gz',dict(grounds=grounds,points=points))
print(len(paths),'paths',len(towers),'footprints',len(grounds),'surface areas',len(points),'points')
