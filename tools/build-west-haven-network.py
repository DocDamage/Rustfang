"""Compile mapped West Haven/Orange streets, named public places and terminal boundaries."""
import gzip,hashlib,json,math,sys
from pathlib import Path
from osgeo import ogr,osr
from elm_extensions import Area
ogr.UseExceptions();osr.UseExceptions()
cache=Path(sys.argv[1]);root=Path(__file__).resolve().parents[1]/'assets/stages/elm-city'
parts=['whwest','whmid','whpost','whbeach','wheast','whseam']
towns={f['properties']['Municipality']:ogr.CreateGeometryFromJson(json.dumps(f['geometry'])) for f in json.loads((cache/'municipalities.json').read_text())['features']}
milford=towns['Milford']
def rect(x0,z0,x1,z1):
    r=ogr.Geometry(ogr.wkbLinearRing)
    for x,z in [(x0,z0),(x1,z0),(x1,z1),(x0,z1),(x0,z0)]:r.AddPoint_2D(x+291000,205200-z)
    p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r);return p
# Keep the existing West Haven/UNH road connections. Coverage excludes Milford on land.
coverage=rect(-5800,500,-1000,3500).Union(rect(-4200,2700,-1000,5100))
for part in parts:
    a,b,c,d=json.loads((root/part/'manifest.json').read_text())['boundsEN']
    coverage=coverage.Union(rect(a-291000,205200-d,c-291000,205200-b))
allowed=coverage.Difference(milford)
wgs=osr.SpatialReference();wgs.ImportFromEPSG(4326);wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
ct=osr.SpatialReference();ct.ImportFromEPSG(6433);project=osr.CoordinateTransformation(wgs,ct)
def point(p):
    x,y,_=project.TransformPoint(p['lon'],p['lat']);return x,y
def local(x,y,*_):return [round(x-291000,3),round(205200-y,3)]
def segments(g):
    if g.IsEmpty():return
    if g.GetGeometryName()=='LINESTRING':
        p=[local(*q) for q in g.GetPoints()]
        if len(p)>1 and any(math.dist(a,b)>.001 for a,b in zip(p,p[1:])):yield p
    elif g.GetGeometryCount():
        for i in range(g.GetGeometryCount()):yield from segments(g.GetGeometryRef(i))
def read(kind):
    seen=set()
    for f in sorted(cache.glob(kind+'-*.json')):
        for e in json.loads(f.read_text())['elements']:
            key=(e['type'],e['id'])
            if key not in seen:seen.add(key);yield e
roadkeys=['name','ref','surface','highway','bridge','tunnel','layer','oneway','lanes','junction','destination','service','access','foot','bicycle','width']
roads=[];points=[]
for e in read('roads'):
    t=e['tags']
    if t.get('highway')=='traffic_signals':
        p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(*point(e))
        if allowed.Intersects(p):points.append([e['id'],{'highway':'traffic_signals'},[local(*point(e))]])
        continue
    if t.get('access') in ('private','no') or t.get('service')=='driveway':continue
    g=ogr.Geometry(ogr.wkbLineString)
    for p in e['geometry']:g.AddPoint_2D(*point(p))
    clipped=g.Intersection(allowed)
    for i,line in enumerate(segments(clipped)):
        ident=e['id'] if i==0 else -(e['id']*100+i)
        tags={k:t[k] for k in roadkeys if k in t}
        if i:tags['source_id']=e['id']
        roads.append([ident,tags,line])
# Public-facing named entities, including shopping centres, tenants, attractions and park landmarks.
places=[];seen=set()
for e in read('places'):
    t=e['tags'];p=e if e['type']=='node' else e.get('center')
    if not p or t.get('access') in ('private','no') or not t.get('name','').strip():continue
    x,y=point(p);g=ogr.Geometry(ogr.wkbPoint);g.AddPoint_2D(x,y)
    if not allowed.Intersects(g):continue
    tag=next((k for k in ['shop','amenity','office','craft','tourism','leisure','healthcare','historic'] if k in t),None)
    if not tag:continue
    # Avoid duplicating a building and an identically named POI at the same site.
    name=t['name'].strip();a,b=local(x,y);key=(name.casefold(),round(a/12),round(b/12))
    if key in seen:continue
    seen.add(key)
    places.append([f"{e['type'][0]}{e['id']}",name,tag,t[tag],a,b])
# Shared land/water boundary is authoritative CT DOT mapping, not a cadastral survey.
line=towns['West Haven'].GetBoundary().Union(towns['Orange'].GetBoundary()).Intersection(milford.GetBoundary()).Intersection(coverage)
boundary=list(segments(line))
def rings(g):
    if g.IsEmpty():return []
    if g.GetGeometryName()=='POLYGON':return [[local(*v) for v in g.GetGeometryRef(i).GetPoints()] for i in range(g.GetGeometryCount())]
    return [r for i in range(g.GetGeometryCount()) for r in rings(g.GetGeometryRef(i))]
milfordRings=rings(milford.Intersection(coverage))
shore=[]
shorefile=cache/'shore-features.json'
if shorefile.exists():
    for e in json.loads(shorefile.read_text())['elements']:
        t=e['tags'];pts=[point(q) for q in e['geometry']]
        kind='beach' if t.get('natural')=='beach' else t.get('man_made',t.get('barrier'))
        if kind=='beach' and pts[0]==pts[-1]:
            r=ogr.Geometry(ogr.wkbLinearRing)
            for x,y in pts:r.AddPoint_2D(x,y)
            poly=ogr.Geometry(ogr.wkbPolygon);poly.AddGeometry(r)
            clipped=poly.Intersection(allowed)
            for g in rings(clipped):
                shore.append([e['id'],kind,t.get('name',''),g])
            if t.get('name') and not clipped.IsEmpty():
                x,y=clipped.Centroid().GetPoint()[:2];a,b=local(x,y)
                places.append([f"s{e['id']}",t['name'],'leisure','beach',a,b])
        else:
            g=ogr.Geometry(ogr.wkbLineString)
            for x,y in pts:g.AddPoint_2D(x,y)
            for r in segments(g.Intersection(allowed)):shore.append([e['id'],kind,t.get('name',''),r])
out={'shore':shore,'roads':roads,'points':points,'places':places,'boundary':boundary,'milford':milfordRings,
     'source':'Connecticut DOT municipal boundaries; OpenStreetMap contributors'}
dest=root/'westhaven';dest.mkdir(exist_ok=True)
data=gzip.compress(json.dumps(out,separators=(',',':'),ensure_ascii=False).encode(),mtime=0)
(dest/'network.json.gz').write_bytes(data)
(dst:=dest/'manifest.json').write_text(json.dumps({'parts':parts,'roads':len(roads),'points':len(points),'places':len(places),'boundarySegments':len(boundary),'network':{'file':'westhaven/network.json.gz','sha256':hashlib.sha256(data).hexdigest()}},indent=2)+'\n')
print(len(roads),len(points),len(places),len(boundary),len(data))
