"""Fetch the southern data for build-elm-south.py. Pass a cache directory then optionally --unh, --shore or --heights."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import sys, time, json, io
from PIL import Image
sys.dont_write_bytecode=True
from elm_extensions import chosen
area=chosen()

unh='--unh' in sys.argv
bounds=area.bounds
cache=Path(sys.argv[1])
cache.mkdir(parents=True,exist_ok=True)
root='https://cteco.uconn.edu/ctraster/rest/services/'
sources=['https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints',
         'https://services1.arcgis.com/6ItOFXGFmdtfeOZb/ArcGIS/rest/services/Impervious_Surface_2023']

def get(url,**params):
    for i in range(4):
        try:
            with urlopen(url+'?'+urlencode(params),timeout=85) as r:data=r.read()
            if params.get('f')=='image':
                if data.startswith((b'II',b'MM',b'\xff\xd8')):return data
                raise ValueError(data[:160])
            doc=json.loads(data)
            if 'error' in doc:raise ValueError(doc['error'])
            return doc
        except Exception as e:
            if i==3:raise
            print('Retry',str(e)[:150],flush=True)
            time.sleep(2+i)

def raster(task):
    name,service,box,size,options=task
    path=cache/name
    if path.exists():return
    data=get(root+service+'/ImageServer/exportImage',bbox=','.join(map(str,box)),bboxSR=6433,imageSR=6433,
             size=','.join(map(str,size)),**options)
    if name.endswith('webp'):
        photo=Image.open(io.BytesIO(data))
        assert photo.size==size
        photo.convert('RGB').save(path,quality=72,method=4)
    else:path.write_bytes(data)
    print(name,path.stat().st_size,flush=True)

def polygons(n):
    service=sources[n]+'/FeatureServer/0/query'
    label,fields,limit=('cover','OBJECTID,CateTitle',500) if n else ('building','OBJECTID,Municipality',1000)
    q=dict(geometry=','.join(map(str,bounds)),geometryType='esriGeometryEnvelope',inSR=6433,
           spatialRel='esriSpatialRelIntersects')
    if n:q['where']="CateTitle <> 'building'"
    ids=sorted(get(service,f='json',returnIdsOnly='true',**q)['objectIds'])
    print(label,len(ids),flush=True)
    for offset in range(0,len(ids),limit):
        path=cache/f'{label}-{offset:05}.json'
        if path.exists():doc=json.loads(path.read_text())
        else:
            doc=get(service,f='geojson',outSR=6433,outFields=fields,returnGeometry='true',
                    orderByFields='OBJECTID',resultOffset=offset,resultRecordCount=limit,**q)
        assert [f['id'] for f in doc['features']]==ids[offset:offset+limit]
        path.write_text(json.dumps(doc,separators=(',',':')))
    (cache/(label+'.count')).write_text(str(len(ids)))

tasks=[]
width,height=bounds[2]-bounds[0],bounds[3]-bounds[1]
for name,box,(w,h),_,_ in area.photos():
    tasks.append((name,'images/Ortho_2023',box,(2*w,2*h),
                  dict(format='jpg',compressionQuality=88,f='image',bandIds='0,1,2')))
for name,service,step in [('ground','Statewide2023_CTspNAD83_2011',4),('tops','MaxSurfaceHeight_2023',4),
                          ('roof','MaxSurfaceHeight_2023',2)]:
    tasks.append((name+'.tif','elevation/'+service,bounds,(width//step,height//step),
                  dict(format='tiff',pixelType='F32',interpolation='RSP_BilinearInterpolation',f='image')))
with ThreadPoolExecutor(5) as pool:
    jobs=[pool.submit(polygons,n) for n in [0,1]]+[pool.submit(raster,t) for t in tasks]
    for job in jobs:job.result()

def overpass(filename,statements,minimum,timeout,hosts):
    output=cache/filename
    if output.exists():return
    query=f'[out:json][timeout:{timeout}];('+statements+');out geom;'
    for host in hosts:
        try:
            url='https://'+host+'/api/interpreter?'+urlencode(dict(data=query))
            req=Request(url,headers={'User-Agent':'Rustfang-ElmCity-MapExport/1.0'})
            with urlopen(req,timeout=125) as response:data=response.read()
            count=len(json.loads(data)['elements'])
            assert count>minimum
            output.write_bytes(data)
            print(filename,count,flush=True)
            return
        except Exception as error:
            print(filename,error,flush=True)
            time.sleep(5)
    raise RuntimeError('Failed to load '+filename)

main='overpass-api.de'
mirror='overpass.private.coffee'
if area.name.startswith('wh'):
    # Shared OSM and town boundary snapshot is fetched once by fetch-west-haven.py.
    sys.exit(0)
elif area.name in ('north','point'):
    box='41.330,-72.951,41.343,-72.907' if area.name=='north' else '41.240,-72.918,41.255,-72.880'
    types='primary|trunk|secondary|tertiary|residential|unclassified|primary_link|secondary_link|tertiary_link|living_street|service'
    tags=[f'way["highway"~"^({types})$"]','node["highway"="traffic_signals"]']
    statements=''.join(f'{tag}({box});' for tag in tags)
    overpass('streets.json',statements,20,65,[main,mirror,main])
elif area.name=='heights':
    # Includes towns on both sides of the core/east seam. The coast snapshot below covers the entire east.
    sys.exit(0)
elif area.name=='shore':
    box='41.247,-72.930,41.335,-72.853'
    types=('primary|trunk|secondary|tertiary|residential|unclassified|primary_link|secondary_link|'
           'tertiary_link|trunk_link|living_street')
    tags=[f'way["highway"~"^({types})$"]','node["highway"="traffic_signals"]']
    statements=''.join(f'{tag}({box});' for tag in tags)
    overpass('streets.json',statements,500,65,[main,mirror,main])
elif unh:
    box='41.277,-72.984,41.304,-72.9527'
    tags=['highway','building','amenity','leisure','landuse','natural','sport','barrier']
    overpass('unh.json',''.join(f'way[{t}]({box});' for t in tags),250,75,[main,mirror,main])
else:
    box='41.2475,-72.9785,41.3215,-72.923'
    types=('primary|trunk|secondary|tertiary|residential|unclassified|primary_link|secondary_link|'
           'tertiary_link|motorway|motorway_link|trunk_link|living_street')
    groups={
        'M':[f'way["highway"~"^({types})$"]'],
        'F':['nwr["amenity"="fuel"]','nwr["amenity"="pharmacy"]','node["highway"="traffic_signals"]',
             'node["highway"="motorway_junction"]','way["bridge"]'],
        'W':['way["natural"="water"]','way["waterway"]'],
    }
    def get_network(k):
        statements=''.join(f'{tag}({box});' for tag in groups[k])
        overpass('south'+k+'.json',statements,20,65,[mirror,main,mirror])
    with ThreadPoolExecutor(2) as pool:list(pool.map(get_network,['F','M','W']))
