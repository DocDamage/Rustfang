"""Read a sorted Geofabrik Kanto PBF. Keep tagged ways, joined relation outlines and street furniture."""
import osmium as osm, pickle, sys, math, re
from pathlib import Path
from collections import defaultdict, Counter
from pyproj import Transformer
from shapely.geometry import LineString, Polygon, box, Point
from shapely.ops import polygonize, unary_union
from terrain import CRS,X0,X1,Z0,Z1

from regions import bounds,crs,regions
region=sys.argv[3] if len(sys.argv)>3 else None
if region:
    X0,X1,Z0,Z1=bounds(region)
    CRS=crs(region)
    lon0,lat0=regions[region][:2]
source=sys.argv[1]
cache=Path(sys.argv[2]); cache.mkdir(exist_ok=True,parents=True)
project=Transformer.from_crs(4326,CRS,always_xy=True).transform
def xy(lon,lat):
    x,y=project(lon,lat)
    return round(x*10),round(-y*10)
def inside(x,z):
    return X0*10<=x<X1*10 and Z0*10<=z<Z1*10
def near(loc):
    if region=='tama':return loc.valid()
    if region:return loc.valid() and abs(loc.lon-lon0)<.21 and abs(loc.lat-lat0)<.19
    return loc.valid() and 139.47<loc.lon<140 and 35.42<loc.lat<35.9
def num(s):
    m=re.match(r'\s*(\d+\.?\d*)',s or '')
    return float(m[1]) if m else 0
def cover(t):
    if t.get('natural')=='water' or t.get('waterway')=='riverbank':return 'water'
    if t.get('leisure') in ('park','garden','golf_course','pitch') or t.get('natural') in ('wood','grassland','scrub') or t.get('landuse') in ('forest','grass','meadow','cemetery','village_green'):return 'green'

members=defaultdict(list)
relations={}
for r in osm.FileProcessor(source,osm.osm.RELATION).with_filter(osm.filter.TagFilter(('type','multipolygon'))):
    kind=cover(r.tags) or ('building' if r.tags.get('building') else None)
    if not kind:continue
    relations[r.id]=(kind,dict(r.tags))
    for m in r.members:
        if m.type=='w':members[m.ref].append((r.id,m.role=='inner'))
print('relations',len(relations),flush=True)
files={}
stats=Counter()
def save(i,j,record):
    if (i,j) not in files:files[i,j]=(cache/f'{i}_{j}.dat').open('wb')
    pickle.dump(record,files[i,j],protocol=5)
def store(x,z,*record):
    if inside(x,z):save(int(x//20000),int(z//20000),record)
def building(t,points,holes):
    x,z=points[0]
    if not inside(x,z) or len(points)<4 or points[0]!=points[-1]:return
    b=t.get('building')
    if b in ('no','construction','roof','ruins'):return
    h=num(t.get('height'))
    levels=num(t.get('building:levels'))
    style=1 if b in ('commercial','office','retail','hotel','department_store','train_station') else 2 if b in ('apartments','dormitory') else 3 if b in ('industrial','warehouse','garages','shed','garage') else 4 if b in ('temple','shrine','religious') else 0
    stats['height' if h else 'levels' if levels else 'estimated']+=1
    h=h or levels*3.3 or [7,18,13,6,9][style]
    name=t.get('name','')
    if name in ('東京タワー','東京スカイツリー'):print(name,x,z,h,flush=True)
    store(x,z,'b',round(min(640,max(1,h))*10),style,points,holes,name if len(name)<31 else '')
    stats['buildings']+=1

widths={'motorway':10,'trunk':10,'primary':13,'secondary':11,'tertiary':8,'unclassified':5,
        'residential':4.8,'living_street':4,'service':3.5,'pedestrian':5,'footway':2,'cycleway':2,
        'path':1.6,'track':3,'road':5,'busway':4}
objects={('natural','tree'):'t',('highway','traffic_signals'):'s',('highway','street_lamp'):'l',
         ('highway','crossing'):'c',('amenity','vending_machine'):'v'}
coast=[]; groups=defaultdict(lambda:[[],[]]); elevated=[]; ground=set()
def street(t,pts,rail):
    category=t.get('highway','')
    if not rail and category.removesuffix('_link') not in widths:return
    if t.get('tunnel','no')!='no' or t.get('layer','').startswith('-') or t.get('location')=='underground' or 'indoor' in t or t.get('area')=='yes':return
    lanes=min(10,round(num(t.get('lanes'))))
    width=3.3 if rail else (num(t.get('width')) or (3.15*lanes+.6 if lanes else 4.5 if category.endswith('_link') else widths[category]))
    width=round(min(50,max(1,width))*10)
    kind=2 if rail else 3 if category in ('footway','cycleway','path','pedestrian') else 1 if category in ('motorway','trunk','primary','secondary','tertiary') else 0
    k=(kind,width,lanes)
    if t.get('bridge','no')!='no' or (num(t.get('layer')) and kind in (1,2)):
        elevated.append((k,pts,max(1,min(6,num(t.get('layer'))))))
    else:
        ground.update((p,rail) for p in (pts[0],pts[-1]))
        for a,b in zip(pts,pts[1:]):
            if a!=b:
                store((a[0]+b[0])//2,(a[1]+b[1])//2,'r',k,a,b)
                stats['rail_dm' if rail else 'path_dm' if kind==3 else 'road_dm']+=round(math.dist(a,b))
def area(kind,poly):
    if not poly.is_valid:poly=poly.buffer(0)
    if poly.is_empty:return
    x,z,X,Z=poly.bounds
    for i in range(max(X0//2000,int(x//20000)),min(X1//2000,int(X//20000)+1)):
        for j in range(max(Z0//2000,int(z//20000)),min(Z1//2000,int(Z//20000)+1)):
            piece=poly.intersection(box(i*20000-1,j*20000-1,i*20000+20001,j*20000+20001))
            for g in getattr(piece,'geoms',[piece]):
                if g.geom_type=='Polygon' and g.area>20:
                    save(i,j,(kind,[list(r.coords) for r in [g.exterior,*g.interiors]]))

class Extract(osm.SimpleHandler):
    def node(self,n):
        if not near(n.location):return
        kind=objects.get(('highway',n.tags.get('highway'))) or objects.get(('natural',n.tags.get('natural'))) or objects.get(('amenity',n.tags.get('amenity')))
        if kind:
            p=xy(n.lon,n.lat)
            store(*p,'f',kind,p)
    def way(self,w):
        nodes=w.nodes
        if len(nodes)<2 or not near(nodes[0].location):return
        t=w.tags
        pts=[xy(n.lon,n.lat) for n in nodes if n.location.valid()]
        if len(pts)<2:return
        if w.id in members:
            for ident,inner in members[w.id]:groups[ident][inner].append(pts)
        if t.get('natural')=='coastline':coast.append(LineString(pts))
        elif t.get('building') and not any(relations[i][0]=='building' and not inner for i,inner in members.get(w.id,())):building(t,pts,[])
        elif t.get('railway') in ('rail','light_rail','monorail','tram','narrow_gauge'):street(t,pts,True)
        elif t.get('highway'):street(t,pts,False)
        elif len(pts)>3 and pts[0]==pts[-1] and (kind:=cover(t)):area(kind,Polygon(pts))
# Avoid Python callbacks for the tens of millions of untagged nodes.
reader=osm.io.Reader(source)
locations=osm.NodeLocationsForWays(osm.index.create_map('sparse_mem_array'))
locations.ignore_errors()
osm.apply(reader,locations,osm.filter.EntityFilter(osm.osm.NODE|osm.osm.WAY),
          osm.filter.EmptyTagFilter().enable_for(osm.osm.NODE),Extract())
reader.close()
print('ways',stats,'coast',len(coast),'multi',len(groups),flush=True)
for ident,(outer,inner) in groups.items():
    kind,t=relations[ident]
    holes=list(polygonize(inner))
    for poly in polygonize(outer):
        voids=[list(h.exterior.coords) for h in holes if poly.contains(h.representative_point())]
        if kind=='building':building(t,[(round(x),round(z)) for x,z in poly.exterior.coords],voids)
        else:area(kind,Polygon(poly.exterior,voids))
# The open sea is the face connected to the bay, with reclaimed islands as holes.
frame=box(X0*10,Z0*10,X1*10,Z1*10)
island=region and region!='tama'
sea=Point(X0*10+1,Z0*10+1) if island else Point(xy(139.81,35.55))
for face in polygonize(unary_union([frame.boundary,*coast])):
    if coast and face.contains(sea):
        assert island or face.area<frame.area*.35
        area('water',face)
        print('bay area km²',face.area/1e8,flush=True)
if region in ('minamitori','okinotori'):
    # N03 has separate rings for the small revetments and islets. The
    # conversion groups disjoint rings as holes, so union local land rings.
    import json
    records=json.loads((Path(source).parent/'ogasawara.json').read_text())
    local=[]
    for feature in records['features']:
        for polygon in feature['geometry']['coordinates']:
            for ring in polygon:
                if abs(ring[0][0]-lon0)<.06 and abs(ring[0][1]-lat0)<.05:
                    local.append(Polygon([xy(*point) for point in ring]).buffer(0))
    assert local
    area('water',frame.difference(unary_union(local)))
for f in files.values():f.close()
pickle.dump((stats,elevated,ground),open(cache/'network.pkl','wb'))
print(stats,len(elevated),flush=True)
