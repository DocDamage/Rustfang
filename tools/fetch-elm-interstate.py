"""Download OSM and CT ECO 2023 terrain and surface heights in separate caches for I-95."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import sys, time, json
from urllib.parse import urlencode
from urllib.request import Request, urlopen

root=Path(sys.argv[1])
root.mkdir(exist_ok=True,parents=True)
sheets=[(-4240,2250,-2130,3560),(-2250,1700,-285,3010),(-1120,0,1230,2000),(950,1120,2500,2400)]

def raster(task):
    i,service=task
    cache=root/f'{i}{service}.tif'
    if cache.exists():return
    x,z,X,Z=sheets[i]
    base='https://cteco.uconn.edu/ctraster/rest/services/elevation/'
    name='MaxSurfaceHeight_2023' if service=='d' else 'Statewide2023_CTspNAD83_2011'
    step=2 if service=='b' else 1
    params=dict(bbox=','.join(map(str,[291000+x,205200-Z,291000+X,205200-z])),bboxSR=6433,imageSR=6433,
                size=f'{(X-x)//step},{(Z-z)//step}',format='tiff',pixelType='F32',
                interpolation='RSP_BilinearInterpolation',f='image')
    for attempt in range(5):
        try:
            with urlopen(base+name+'/ImageServer/exportImage?'+urlencode(params),timeout=105) as r:data=r.read()
            assert data.startswith((b'II',b'MM')),data[:180]
            cache.write_bytes(data)
            return
        except Exception:
            if attempt==4:raise
            time.sleep(2+attempt)

def streets():
    path=root/'roads.json'
    if path.exists():return
    box='41.259,-72.977,41.321,-72.86'
    h=('motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|'
       'tertiary|tertiary_link|residential|unclassified|living_street')
    q=(f'[out:json][timeout:89];(way["highway"~"^({h})$"]({box});node["highway"="motorway_junction"]({box});'
       f'node["highway"="traffic_signals"]({box}););out geom;')
    for host in ['overpass-api.de','overpass.private.coffee','overpass-api.de']:
        try:
            url='https://'+host+'/api/interpreter?'+urlencode(dict(data=q))
            req=Request(url,headers={'User-Agent':'Rustfang-ElmCity-MapExport/1.0'})
            with urlopen(req,timeout=115) as r:d=r.read()
            assert len(json.loads(d)['elements'])>2000
            path.write_bytes(d)
            return
        except Exception as e:
            print(e)
            time.sleep(4)
    raise RuntimeError('Street download failed')

if __name__=='__main__':
    streets()
    with ThreadPoolExecutor(4) as pool:list(pool.map(raster,[(i,t) for i in range(4) for t in 'db']))
