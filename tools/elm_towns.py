"""Fetch the CT 2023 town center layers in the Elm City metre grid."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
import sys, requests, time, json
project=Transformer.from_crs(4326,6433,always_xy=True).transform
centers={}
for row in """Waterbury 41.5559 73.0415
Watertown 41.6045 73.118
Cheshire 41.4986 72.901
Berlin 41.621 72.746
Southington 41.601 72.878
North_Haven 41.3907 72.860
Hamden 41.384 72.904
Meriden 41.538 72.801
Wallingford 41.457 72.823
Naugatuck 41.49 73.054
Beacon_Falls 41.442 73.062
Seymour 41.396 73.075
Ansonia 41.344 73.078
Derby 41.321 73.09
Shelton 41.315 73.094
Orange 41.278 73.026
Woodbridge 41.354 73.015
Bethany 41.421 72.996
Prospect 41.503 72.979
Oxford 41.433 73.117
Middlebury 41.527 73.127
Wolcott 41.602 72.986
Milford 41.222 73.058
Oakville 41.593 73.084
Plantsville 41.587 72.891
Kensington 41.635 72.77
Yalesville 41.494 72.823
Mount_Carmel 41.419 72.904
West_Haven 41.27 72.947
New_Haven 41.309 72.927""".splitlines():
    name,lat,lon=row.split()
    x,y=project(-float(lon),float(lat))
    centers[name.replace('_',' ')]=(round((x-291000)/250)*250-1000,round((205200-y)/250)*250-1000)
cache=Path(sys.argv[1])
def get(url,**params):
    for attempt in range(5):
        try:
            r=requests.get(url,params=params,timeout=100)
            r.raise_for_status()
            if params['f']=='json':return r.json()['features']
            assert r.content[:2] in (b'II',b'MM',b'\xff\xd8')
            return r.content
        except Exception:
            if attempt==4:raise
            time.sleep(2**attempt)
def fetch(task):
    (name,(x,z)),kind=task
    dest=cache/(name+'.'+kind)
    if dest.exists():return
    box=f'{291000+x},{203200-z},{293000+x},{205200-z}'
    if kind=='json':
        features=[]
        while True:
            page=get('https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query',
                geometry=box,geometryType='esriGeometryEnvelope',inSR=6433,outSR=6433,f='json',outFields='OBJECTID',geometryPrecision=1,maxAllowableOffset=.45,
                spatialRel='esriSpatialRelIntersects',orderByFields='OBJECTID',resultOffset=len(features),resultRecordCount=2000)
            features.extend(page)
            if len(page)<2000:break
        dest.write_text(json.dumps(features))
    else:
        service={'jpg':'images/Ortho_2023','dsm':'elevation/MaxSurfaceHeight_2023','dem':'elevation/Statewide2023_CTspNAD83_2011'}[kind]
        opts=dict(format='jpg',bandIds='0,1,2',compressionQuality=88) if kind=='jpg' else dict(format='tiff',pixelType='F32')
        dest.write_bytes(get('https://cteco.uconn.edu/ctraster/rest/services/'+service+'/ImageServer/exportImage',
            bbox=box,bboxSR=6433,imageSR=6433,size='1500,1500' if kind=='jpg' else '1000,1000',f='image',**opts))
    print(dest,flush=True)
if __name__=='__main__':
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(fetch,[(a,k) for a in centers.items() for k in ['json','jpg','dsm','dem']]))

def landscape(pair):
    i,j=pair
    path=cache/f'region_{i}_{j}.jpg'
    if path.exists():return
    x,y=291000+i*4000,205200-j*4000
    path.write_bytes(get('https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023/ImageServer/exportImage',
        bbox=f'{x},{y-4000},{x+4000},{y}',bboxSR=6433,imageSR=6433,size='1024,1024',f='image',
        format='jpg',bandIds='0,1,2',compressionQuality=80))
    print(path,flush=True)
def landscapes():
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(landscape,[(i,j) for i in range(-6,5) for j in range(-10,3) if j<0 or i<0]))

if __name__=="__main__":landscapes()
