"""Run with /usr/bin/python3 tools/build-elm-west.py CACHE after fetch-elm-west.py. GDAL, NumPy, Pillow."""
import base64, gzip, hashlib, importlib.util, json, math, shutil, sys
from pathlib import Path
import numpy as np
from osgeo import gdal, ogr, osr
from PIL import Image

gdal.UseExceptions()
osr.UseExceptions()
source=Path(sys.argv[1])
master=Path(__file__).resolve().parents[1]/'assets/stages/elm-city'
dest=master/'west'
dest.mkdir(exist_ok=True)
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location('master',Path(__file__).with_name('build-elm-city.py'))
geo=importlib.util.module_from_spec(spec)
spec.loader.exec_module(geo)
geo.BOUNDS=(286800,202500,287720,207900)

def layer(name):
    rows=[f for p in sorted(source.glob(name+'-*.json')) for f in json.loads(p.read_text())['features']]
    assert len(rows)==len(set(f['id'] for f in rows))==int((source/(name+'.count')).read_text())
    return rows

def raster(layer,step):
    a=geo.raster(source/(layer+'.tif'),step)
    assert a.shape==(5400//step,920//step)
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
    ds=gdal.GetDriverByName('MEM').Create('',800//step,5400//step,1,gdal.GDT_Byte)
    ds.SetGeoTransform((286800,step,0,207900,0,-step))
    ds.SetProjection(sr.ExportToWkt())
    for i,name in enumerate(names):
        gdal.RasterizeLayer(ds,[1],layers[name],burn_values=[i+1],options=['ALL_TOUCHED=TRUE'] if step>1 else [])
    return ds.ReadAsArray()

for f in layer('cover'):
    kind=f['properties']['CateTitle']
    if kind in layers:store(kind,ogr.CreateGeometryFromJson(json.dumps(f['geometry'])))
mask=burn(1,classes[1:])
known=set()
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
    for a in range(max(0,int((x-286800)//4)),min(230,math.ceil((u-286800)/4))):
        for b in range(max(0,int((207900-v)//4)),min(1350,math.ceil((207900-z)/4))):
            p=ogr.Geometry(ogr.wkbPoint)
            p.AddPoint_2D(286802+4*a,207898-4*b)
            if g.Contains(p) and tops[b,a]>base+1.5:samples.append(tops[b,a])
    if len(samples)<4:continue
    lo,hi=np.percentile(samples,[25,90])
    if hi-lo<1.5:continue
    ring=poly[0][0]
    a,b=max(zip(ring,ring[1:]),key=lambda edge:math.dist(*edge))
    angle=math.atan2(b[1]-a[1],b[0]-a[0])
    arch.append([ident,round(max(base+2,min(lo,roof)),1),round(max(roof,min(hi,roof+15)),1),round(angle,3),{}])

near=burn(4,['building'])>0
height=(tops-ground)[:,:200]
eligible=(mask==0).reshape(1350,4,200,4).all(axis=(1,3))&(height>=4)&(height<33)
dirs=[(i,j) for i in [-1,0,1] for j in [-1,0,1]]
for d in dirs:eligible&=~np.roll(near,d,axis=(0,1))
sample=np.where(eligible,height,0)
for d in dirs:eligible&=sample>=np.roll(sample,d,axis=(0,1))
canopy=[]
used=set()
for r,c in sorted(zip(*np.where(eligible)),key=lambda rc:-sample[rc]):
    key=(int(c)//2,int(r)//2)
    if key in used:continue
    used.add(key)
    canopy.append([int(c)*4-4198,int(r)*4-2698,round(float(sample[r,c]),1)])

def encode(a):return base64.b64encode(a.tobytes()).decode()
def sha(name):return hashlib.sha256((dest/name).read_bytes()).hexdigest()
def pack(name,obj):
    return dict(file='west/'+name,sha256=geo.write_gzip(dest/name,obj))
# At x=-3400 the first sample of the original master owns the edge, even across rounding differences.
cm=np.rint(ground[:,:201]*100).astype('<i2')
for z in range(7):
    edge=json.loads(gzip.decompress((master/f'tile-0-{z}.json.gz').read_bytes()))['terrain']
    first=np.frombuffer(base64.b64decode(edge['cmLE']),'<i2').reshape(edge['rows'],edge['cols'])[:,0]
    cm[z*200:z*200+len(first),-1]=first
terrain=dict(rows=1350,cols=201,origin=[-4198,-2698],step=4,cmLE=encode(cm))
dsm=np.rint(tops[:,:200]*100).astype('<i2')
dsm[~(mask==10).reshape(1350,4,200,4).any(axis=(1,3))]=0
ct=pack('terrain.json.gz',dict(buildings=buildings,architecture=arch,canopy=canopy,
                              terrain=terrain,cover=encode(mask),deck=encode(dsm)))
photos=[]
for z in range(7):
    file=f'w{z}.webp'
    h=min(800,5400-z*800)
    assert Image.open(source/file).size==(1600,h*2)
    shutil.copyfile(source/file,dest/file)
    photos.append(dict(x=-1,z=z,width=800,height=h,file='west/'+file,sha256=sha(file)))

srs=osr.SpatialReference()
srs.ImportFromEPSG(4326)
srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
tr=osr.CoordinateTransformation(srs,sr)
ways=[]
for f in json.loads((source/'park-osm.json').read_text())['elements']:
    tags=f.get('tags',{})
    if not any(k in tags for k in ['natural','leisure','waterway','historic','bridge','highway','amenity']):continue
    if tags.get('building') or tags.get('highway') in ['residential','service','unclassified']:continue
    points=[geo.local(tr.TransformPoint(p['lon'],p['lat'])) for p in f.get('geometry',[f])]
    if not any(-3800<x<-3010 and -1920<z<-478 for x,z in points):continue
    keys=['name','natural','leisure','waterway','historic','bridge','highway','amenity','sport','surface','disused']
    ways.append(dict(id=f['id'],tags={k:tags[k] for k in keys if k in tags},geometry=points))
osm=pack('edgewood-osm.json.gz',ways)
out=dict(boundsEN=[286800,202500,287600,207900],epsg=6433,ct=ct,osm=osm,photos=photos,
         buildings=len(buildings),profiles=len(arch),crowns=len(canopy),ways=len(ways))
(dest/'manifest.json').write_text(json.dumps(out,indent=2)+'\n')
print(len(buildings),len(arch),len(canopy),len(ways))
