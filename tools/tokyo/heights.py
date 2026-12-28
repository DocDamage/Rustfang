"""Rasterize MLIT Project PLATEAU 2020 measuredHeight from Indigo's unthinned z16 roof outlines."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import sys
from PIL import Image, ImageDraw
from mapbox_vector_tile.Mapbox import vector_tile_pb2

def convert(path):
    tile=vector_tile_pb2.tile()
    tile.ParseFromString(path.read_bytes())
    layer=tile.layers[0]
    if 'measuredHeight' not in layer.keys:return 0
    key=list(layer.keys).index('measuredHeight')
    side=512
    img=Image.new('I',(side,side))
    pen=ImageDraw.Draw(img)
    n=0
    for feature in layer.features:
        tags=feature.tags[::2]
        if key not in tags:continue
        val=layer.values[feature.tags[tags.index(key)*2+1]]
        h=round(float(val.ListFields()[0][1])*10)
        if not 10<=h<=6400:continue
        g=iter(feature.geometry);x=y=0;ring=[]
        for command in g:
            if command&7==7:
                if len(ring)>2:
                    area=sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(ring,ring[1:]+ring[:1]))
                    pen.polygon(ring,fill=h if area>0 else 0)
                ring=[]
            else:
                for _ in range(command>>3):
                    u=next(g);v=next(g)
                    x+=(u>>1)^-(u&1);y+=(v>>1)^-(v&1)
                    ring.append((x*side/layer.extent,y*side/layer.extent))
        n+=1
    img.convert('I;16').save(out/(path.parent.name+'_'+path.stem+'.png'),compress_level=1)
    return n
if __name__=='__main__':
    out=Path(sys.argv[2]);out.mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        print(sum(pool.map(convert,sorted(Path(sys.argv[1]).glob('*/*.pbf')),chunksize=6)))
