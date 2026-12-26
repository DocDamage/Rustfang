"""Run with /usr/bin/python3 tools/build-elm-south.py CACHE [--unh|--shore|--heights] after fetch-elm-south.py. GDAL, NumPy, Pillow."""
import base64, gzip, hashlib, importlib.util, json, math, shutil, sys
from pathlib import Path
import numpy as np
from osgeo import gdal, ogr, osr
from PIL import Image

gdal.UseExceptions()
osr.UseExceptions()
source=Path(sys.argv[1])
master=Path(__file__).resolve().parents[1]/'assets/stages/elm-city'
unh='--unh' in sys.argv
sys.dont_write_bytecode=True
from elm_extensions import chosen
area=chosen()
folder=area.name
dest=master/folder
dest.mkdir(exist_ok=True)
spec=importlib.util.spec_from_file_location('master',Path(__file__).with_name('build-elm-city.py'))
geo=importlib.util.module_from_spec(spec)
spec.loader.exec_module(geo)
geo.BOUNDS=area.bounds
x0,_,x1,top=geo.BOUNDS
width,height=x1-x0,top-geo.BOUNDS[1]
rows,cols=height//4,width//4
origin=[x0-291000+2,205200-top+2]

def layer(name):
    rows=[f for p in sorted(source.glob(name+'-*.json')) for f in json.loads(p.read_text())['features']]
    assert len(rows)==len(set(f['id'] for f in rows))==int((source/(name+'.count')).read_text())
    return rows

def raster(layer,step):
    a=geo.raster(source/(layer+'.tif'),step)
    assert a.shape==(height//step,width//step)
    return a

ground,tops,surface=raster('ground',4),raster('tops',4),raster('roof',2)
surface=np.where(surface==0,np.repeat(np.repeat(tops,2,0),2,1),surface)
sr=osr.SpatialReference()
sr.ImportFromEPSG(6433)
memory=ogr.GetDriverByName('Memory').CreateDataSource('west')
classes=json.loads((master/'cover-manifest.json').read_text())['classes']
layers={name:memory.CreateLayer(name,sr,ogr.wkbUnknown) for name in classes[1:]+['building']}

def store(name,geometry):
    feat=ogr.Feature(layers[name].GetLayerDefn())
    feat.SetGeometry(geometry)
    layers[name].CreateFeature(feat)

def burn(step,names):
    ds=gdal.GetDriverByName('MEM').Create('',width//step,height//step,1,gdal.GDT_Byte)
    ds.SetGeoTransform((x0,step,0,top,0,-step))
    ds.SetProjection(sr.ExportToWkt())
    for i,name in enumerate(names):
        gdal.RasterizeLayer(ds,[1],layers[name],burn_values=[i+1],options=['ALL_TOUCHED=TRUE'] if step>1 else [])
    return ds.ReadAsArray()

for f in layer('cover'):
    kind=f['properties']['CateTitle']
    if kind in layers:store(kind,ogr.CreateGeometryFromJson(json.dumps(f['geometry'])))
mask=burn(1,classes[1:])
west=json.loads(gzip.decompress((master/'west/terrain.json.gz').read_bytes()))
known=set(b[0] for b in west['buildings'])
if folder=='heights':
    coast=json.loads(gzip.decompress((master/'shore/buildings.json.gz').read_bytes()))
    known.update(b[0] for b in coast['buildings'])
if folder.startswith('wh'):
    # Existing UNH, Point and other already integrated footprints must retain their identities.
    for name in ('unh','shore','heights','north','point'):
        existing=json.loads(gzip.decompress((master/name/'buildings.json.gz').read_bytes()))
        known.update(b[0] for b in existing['buildings'])
if folder!='south':
    south=json.loads(gzip.decompress((master/'south/buildings.json.gz').read_bytes()))
    known.update(b[0] for b in south['buildings'])
for meta in json.loads((master/'manifest.json').read_text())['tiles']:
    for b in json.loads(gzip.decompress((master/meta['file']).read_bytes()))['buildings']:known.add(b[0])
buildings=[]
arch=[]
for f in layer('building'):
    g=ogr.CreateGeometryFromJson(json.dumps(f['geometry']))
    store('building',g)
    ident=f['id']
    if ident in known:continue
    base,roof,n=geo.measured_height(g,ground,surface)
    if not n:continue
    rings=f['geometry']['coordinates']
    poly=geo.tree_local([rings] if f['geometry']['type']=='Polygon' else rings)
    buildings.append([ident,base,roof,n,poly])
    x,u,z,v=g.GetEnvelope()
    samples=[]
    for a in range(max(0,int((x-x0)//4)),min(cols,math.ceil((u-x0)/4))):
        for b in range(max(0,int((top-v)//4)),min(rows,math.ceil((top-z)/4))):
            p=ogr.Geometry(ogr.wkbPoint)
            p.AddPoint_2D(x0+2+4*a,top-2-4*b)
            if g.Contains(p) and tops[b,a]>base+1.5:samples.append(tops[b,a])
    if len(samples)<4:continue
    lo,hi=np.percentile(samples,[25,90])
    if hi-lo<1.5:continue
    ring=poly[0][0]
    a,b=max(zip(ring,ring[1:]),key=lambda edge:math.dist(*edge))
    angle=math.atan2(b[1]-a[1],b[0]-a[0])
    arch.append([ident,round(max(base+2,min(lo,roof)),1),round(max(roof,min(hi,roof+15)),1),round(angle,3),{}])

near=burn(4,['building'])>0
trees=tops-ground
eligible=(mask==0).reshape(rows,4,cols,4).all(axis=(1,3))&(trees>=4)&(trees<33)
dirs=[(i,j) for i in [-1,0,1] for j in [-1,0,1]]
for d in dirs:eligible&=~np.roll(near,d,axis=(0,1))
sample=np.where(eligible,trees,0)
for d in dirs:eligible&=sample>=np.roll(sample,d,axis=(0,1))
canopy=[]
used=set()
for r,c in sorted(zip(*np.where(eligible)),key=lambda rc:-sample[rc]):
    key=(int(c)//2,int(r)//2)
    if key in used:continue
    used.add(key)
    canopy.append([int(c)*4+origin[0],int(r)*4+origin[1],round(float(sample[r,c]),1)])

def encode(a):return base64.b64encode(a.tobytes()).decode()
def sha(name):return hashlib.sha256((dest/name).read_bytes()).hexdigest()
def pack(name,obj):
    return dict(file=folder+'/'+name,sha256=geo.write_gzip(dest/name,obj))
terrain=dict(rows=rows,cols=cols,origin=origin,step=4,cmLE=encode(np.rint(ground*100).astype('<i2')))
ct=pack('buildings.json.gz',dict(buildings=buildings,architecture=arch,canopy=canopy))
heights=pack('ground.json.gz',dict(terrain=terrain,cover=encode(mask)))
photos=[]
for name,_,(w,h),x,z in area.photos():
    assert Image.open(source/name).size==(w*2,h*2)
    shutil.copyfile(source/name,dest/name)
    photos.append(dict(x=x,z=z,width=w,height=h,file=folder+'/'+name,sha256=sha(name)))

srs=osr.SpatialReference()
srs.ImportFromEPSG(4326)
srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
tr=osr.CoordinateTransformation(srs,sr)
def project(pt):return geo.local(tr.TransformPoint(pt['lon'],pt['lat']))
def extract(name):
    for f in json.loads((source/('south'+name+'.json')).read_text())['elements']:
        tags=f.get('tags',{})
        g=[project(p) for p in f.get('geometry',[f]) if 'lat' in p]
        if not any(-4250<x<-650 and -1250<z<5150 for x,z in g):continue
        keys=['name','ref','surface','highway','bridge','tunnel','layer','oneway','lanes','junction','destination',
              'amenity','brand','addr:housenumber','addr:street','waterway','natural','water']
        yield [f['id'],{k:tags[k] for k in keys if k in tags},g]
if folder in ('shore','north','point'):
    roads=[]
    signals=[]
    # One projected street layer across both tilesets. Leave interstate alignments to the deck network.
    keys=['name','highway','oneway','lanes','layer','bridge','tunnel','ref','maxspeed','junction','surface']
    for f in json.loads((source/'streets.json').read_text())['elements']:
        tags=f['tags']
        g=[project(p) for p in f.get('geometry',[f])]
        if folder=='shore':
            if not any(870<=x<=5000 and -2700<=z<(6700 if x<=3400 else 2700) for x,z in g):continue
        elif not any(x0-291000-80<=x<=x1-291000+80 and 205200-top-80<=z<=205200-area.bounds[1]+80 for x,z in g):continue
        line=[f['id'],{k:tags[k] for k in keys if k in tags},g]
        (signals if tags['highway']=='traffic_signals' else roads).append(line)
    net=pack('streets.json.gz',dict(roads=roads,points=signals))
elif folder=='heights' or folder.startswith('wh'):
    net=None
elif unh:
    ways=[]
    for r in json.loads((source/'unh.json').read_text())['elements']:
        tags=r['tags']
        g=[project(p) for p in r['geometry']]
        if not any(-5800<=x<=-3660 and 500<=z<=3500 for x,z in g):continue
        local=any(-4630<=x<=-3660 and 1120<=z<=2230 for x,z in g)
        if local and (tags.get('highway') or tags.get('amenity') or tags.get('building') and tags.get('name')):
            pass
        elif 'highway' not in tags or tags['highway'] in ['footway','path','service','steps']:continue
        keys=['name','highway','amenity','building','lanes','oneway','footway','service','surface','ref','access']
        ways.append([r['id'],{k:tags[k] for k in keys if k in tags},g])
    net=pack('ways.json.gz',ways)
else:
    net=pack('corridors.json.gz',dict(roads=list(extract('M')),points=list(extract('F')),water=list(extract('W'))))
out=dict(boundsEN=list(geo.BOUNDS),epsg=6433,ct=ct,ground=heights,network=net,photos=photos,
         buildings=len(buildings),profiles=len(arch),crowns=len(canopy))
(dest/'manifest.json').write_text(json.dumps(out,indent=2)+'\n')
print(len(buildings),len(arch),len(canopy))
