"""Refresh road centrelines around the two YNHH hospital campuses and nearby facilities.
Run with GDAL's Python using an empty cache directory as the only argument.
"""
from pathlib import Path
from osgeo import osr
import gzip, hashlib, json, sys, time
from urllib.parse import urlencode
from urllib.request import Request, urlopen

cache=Path(sys.argv[1])
cache.mkdir(parents=True,exist_ok=True)
file=cache/'districts.json'

def download():
    box='41.28,-72.954,41.328,-72.917'
    q='[out:json][timeout:70];('+''.join(k+'('+box+');' for k in [
        'way["highway"]','way["amenity"="parking"]','way["amenity"="hospital"]','way["healthcare"]',
        'way["name"~"Yale|Center|Clinic|Hospital|Medical|Physicians|Garage|Patient|Medicine|Smilow",i]',
        'node["highway"="traffic_signals"]'])+');out geom;'
    for host in ['overpass-api.de','overpass.private.coffee','overpass-api.de']:
        try:
            url='https://'+host+'/api/interpreter?'+urlencode(dict(data=q))
            req=Request(url,headers={'User-Agent':'Rustfang-ElmCity-MapExport/1.0'})
            with urlopen(req,timeout=125) as response:data=response.read()
            assert len(json.loads(data)['elements'])>1500
            file.write_bytes(data)
            return
        except Exception as error:
            print(error,flush=True)
            time.sleep(2)
    raise RuntimeError('Unable to load hospital district streets')

if not file.exists():download()
osr.UseExceptions()
a,b=osr.SpatialReference(),osr.SpatialReference()
a.ImportFromEPSG(4326)
a.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
b.ImportFromEPSG(6433)
tr=osr.CoordinateTransformation(a,b)
def local(p):
    x,y,_=tr.TransformPoint(p['lon'],p['lat'])
    return [round(x-291000,3),round(205200-y,3)]

ways=[]
for f in json.loads(file.read_text())['elements']:
    g=[local(p) for p in f.get('geometry',[f])]
    t=f['tags']
    keys=['name','highway','footway','amenity','building','healthcare','lanes','oneway','access','service',
          'addr:housenumber','addr:street','surface','bridge','tunnel','layer']
    ways.append([f['id'],{k:t[k] for k in keys if k in t},g])
(cache/'all.json').write_text(json.dumps(ways))
# Campus areas and common approaches. Keep only mapped street and signal geometry.
areas=[(-2580,-1980,-384,100),(-2015,-1080,210,934),(-1350,-328,1310,2340),(-1230,-947,-899,-651)]
def inside(p):
    x,z=p
    return any(a<=x<=b and c<=z<=d for a,b,c,d in areas)
valid={'primary','secondary','tertiary','residential','unclassified','living_street','service','traffic_signals'}
rows=[]
for ident,t,g in ways:
    h=t.get('highway')
    if h not in valid or not any(map(inside,g)):continue
    if h=='service' and (t.get('service') in ('driveway','parking_aisle') or t.get('access')=='private'):continue
    rows.append([ident,t,g])
dest=Path(__file__).resolve().parents[1]/'assets/stages/elm-city'
data=gzip.compress(json.dumps(rows,separators=(',',':')).encode(),mtime=0)
(dest/'hospital-streets.json.gz').write_bytes(data)
print(len(rows),hashlib.sha256(data).hexdigest())
