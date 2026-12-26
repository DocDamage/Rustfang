"""Download official CT ECO 2023 orthophotography, at 0.5 m/texel, aligned to Elm terrain."""
import concurrent.futures
import hashlib
import io
import json
import pathlib
import urllib.parse
import urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1] / 'assets/stages/elm-city'
SRC = 'https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023/ImageServer/exportImage'
OUT = ROOT / 'ortho'
OUT.mkdir(exist_ok=True)

def fetch(meta):
    x, z, w, h = (meta[k] for k in ('x','z','width','height'))
    west, north = 287600 + x*800, 207900 - z*800
    bbox = [west,north-h,west+w,north]
    file = OUT / f'{x}-{z}.webp'
    if not file.exists():
        params = dict(bbox=','.join(map(str,bbox)),bboxSR=6433,imageSR=6433,
                      size=f'{2*w},{2*h}',format='jpg',compressionQuality=88,f='image',bandIds='0,1,2')
        req = urllib.request.Request(SRC+'?'+urllib.parse.urlencode(params), headers={'User-Agent':'Rustfang GIS build'})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req,timeout=90) as response:
                    image = Image.open(io.BytesIO(response.read())).convert('RGB')
                if image.size != (2*w,2*h): raise ValueError(f'Unexpected dimensions: {image.size}')
                image.save(file.with_suffix('.tmp'),'WEBP',quality=72,method=4)
                file.with_suffix('.tmp').replace(file)
                break
            except Exception:
                if attempt == 2: raise
    with Image.open(file) as image:
        if image.size != (2*w,2*h): raise ValueError(file)
    payload = file.read_bytes()
    print(file.name,len(payload),flush=True)
    return dict(x=x,z=z,width=w,height=h,pixelWidth=2*w,pixelHeight=2*h,
                file='ortho/'+file.name,sha256=hashlib.sha256(payload).hexdigest(),boundsEN=bbox)

def main():
    cover=json.loads((ROOT/'cover-manifest.json').read_text())
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        tiles=list(pool.map(fetch,cover['tiles']))
    (ROOT/'ortho-manifest.json').write_text(json.dumps(dict(source=SRC,year=2023,epsg=6433,
      metersPerPixel=.5,boundsEN=[287600,202500,294400,207900],tiles=tiles),indent=2)+'\n')

if __name__=='__main__': main()
