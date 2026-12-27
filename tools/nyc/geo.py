from pathlib import Path
import numpy as np,shapely as sh,pyproj,gzip,json
D=Path('.working/nyc')
P=Path('assets/stages/nyc')
proj=pyproj.Transformer.from_crs(4326,'+proj=aeqd +lon_0=-73.98513 +lat_0=40.758 +datum=WGS84 +units=m',always_xy=True)
def xy(x,y):
 a,b=proj.transform(x,y)
 return a,-np.asarray(b)
def city():
 return [(f['properties']['BoroCode'],sh.transform(sh.from_geojson(json.dumps(f['geometry'])),xy,interleaved=False).buffer(0)) for f in json.load(open(D/'boroughs.json'))['features']]
def save(key,data):
 if not isinstance(data,(bytes,bytearray)):data=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
 data=gzip.compress(data,7,mtime=0)
 for i,j in enumerate(range(0,len(data),325000)):
  (P/f'{key}{i}.bin').write_bytes(data[j:j+325000])
 print(key,len(data),i+1,flush=True)
 return i+1
