"""Fetch west extension layers for build-elm-west.py. Pass a cache directory as the only argument."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
import sys, time, json, io
from PIL import Image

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
    q=dict(geometry='286800,202500,287720,207900',geometryType='esriGeometryEnvelope',inSR=6433,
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
for i in range(7):
    north=207900-800*i
    h=min(800,north-202500)
    tasks.append((f'w{i}.webp','images/Ortho_2023',[286800,north-h,287600,north],(1600,2*h),
                  dict(format='jpg',compressionQuality=88,f='image',bandIds='0,1,2')))
for name,service,step in [('ground','Statewide2023_CTspNAD83_2011',4),('tops','MaxSurfaceHeight_2023',4),
                          ('roof','MaxSurfaceHeight_2023',2)]:
    tasks.append((name+'.tif','elevation/'+service,[286800,202500,287720,207900],(920//step,5400//step),
                  dict(format='tiff',pixelType='F32',interpolation='RSP_BilinearInterpolation',f='image')))
with ThreadPoolExecutor(5) as pool:
    jobs=[pool.submit(polygons,n) for n in [0,1]]+[pool.submit(raster,t) for t in tasks]
    for job in jobs:job.result()

# The source extract is kept separate from Connecticut layers for ODbL attribution.
raw=cache/'park-osm.json'
if not raw.exists():
    box='41.3128,-72.9607,41.326,-72.9508'
    query=f'[out:json][timeout:40];(way({box});node["name"]({box}););out geom;'
    url='https://overpass.private.coffee/api/interpreter?'+urlencode(dict(data=query))
    with urlopen(url,timeout=90) as response:data=response.read()
    assert json.loads(data)['elements']
    raw.write_bytes(data)
