"""Download municipal boundaries, road centre lines and public named businesses/parks."""
import json,sys,time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
cache=Path(sys.argv[1]);cache.mkdir(parents=True,exist_ok=True)
town='https://services1.arcgis.com/FCaUeJ5SOVtImake/arcgis/rest/services/CT_Municipalities/FeatureServer/0/query'
if not (cache/'municipalities.json').exists():
    q=dict(where="Municipality in ('West Haven','Orange','Milford')",outFields='Municipality',outSR=6433,f='geojson')
    with urlopen(town+'?'+urlencode(q),timeout=60) as r:(cache/'municipalities.json').write_bytes(r.read())
boxes=['41.231,-72.989,41.2605,-72.922','41.243,-73.038,41.291,-72.986','41.2600,-72.989,41.291,-72.922','41.287,-73.012,41.300,-72.951']
roads='motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|residential|unclassified|living_street|service|track|pedestrian|cycleway|footway|path'
def fetch(i,kind):
    name=cache/f'{kind}-{i}.json'
    if name.exists():return
    box=boxes[i]
    if kind=='roads':
        query=f'[out:json][timeout:75];(way["highway"~"^({roads})$"]({box});node["highway"="traffic_signals"]({box}););out geom;'
    else:
        tags=['shop','amenity','office','craft','tourism','leisure','healthcare','historic']
        query='[out:json][timeout:75];('+''.join(f'nwr["{k}"]["name"]({box});' for k in tags)+');out center;'
    for host in ['overpass-api.de','overpass.private.coffee','overpass-api.de','overpass.private.coffee']:
        try:
            req=Request('https://'+host+'/api/interpreter?'+urlencode(dict(data=query)),headers={'User-Agent':'Rustfang-ElmCity-MapExport/1.0'})
            with urlopen(req,timeout=125) as r:data=r.read()
            parsed=json.loads(data);assert len(parsed['elements'])>(50 if kind=='roads' else 0) and 'remark' not in parsed,parsed.get('remark')
            name.write_bytes(data);print(name,len(parsed['elements']),flush=True);return
        except Exception as error:print(name,host,error,flush=True);time.sleep(3)
    raise RuntimeError(f'Could not fetch {name}')
with ThreadPoolExecutor(2) as pool:
    for job in [pool.submit(fetch,i,kind) for i in range(len(boxes)) for kind in ('roads','places')]:job.result()
# The public shoreline and the explicitly listed commercial parcel lookups are separate
# so the POI query remains small. No owner or unrelated residential address data is collected.
shore=cache/'shore-features.json'
if not shore.exists():
    box='41.231,-73.005,41.267,-72.924'
    q=f'[out:json][timeout:45];(way["natural"="beach"]({box});way["man_made"~"^(pier|breakwater|groyne|seawall)$"]({box});way["barrier"="seawall"]({box}););out geom;'
    for host in ['overpass-api.de','overpass.private.coffee']:
        try:
            req=Request('https://'+host+'/api/interpreter?'+urlencode(dict(data=q)),headers={'User-Agent':'Rustfang-ElmCity-MapExport/1.0'})
            with urlopen(req,timeout=90) as r:data=r.read()
            assert json.loads(data)['elements'];shore.write_bytes(data);break
        except Exception as exc:print(host,exc,flush=True)
    if not shore.exists():raise RuntimeError('Missing public shoreline geometry')
parcel=cache/'parcel-addresses.json'
if not parcel.exists():
    u='https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/ArcGIS/rest/services/Connecticut_CAMA_and_Parcel_Layer/FeatureServer/0/query'
    addresses=[(200,'%THOMAS'),(224,'%THOMAS'),(228,'%THOMAS'),(283,'%THOMAS'),(291,'%THOMAS'),(305,'%THOMAS'),(183,'BEACH'),(6,'ROCK ST'),(77,'CAMPBELL')]
    where="UPPER(Town_Name)='WEST HAVEN' AND ("+" OR ".join(f"UPPER(Location) LIKE '{n} {s}%'" for n,s in addresses)+")"
    q=dict(where=where,outFields='Location,Town_Name',outSR=6433,f='geojson')
    with urlopen(u+'?'+urlencode(q),timeout=50) as r:data=r.read()
    assert json.loads(data)['features'];parcel.write_bytes(data)
