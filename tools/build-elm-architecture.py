#!/usr/bin/env python3
"""Join named OSM building polygons to measured CT footprints and derive roof statistics.
Usage: /usr/bin/python3 tools/build-elm-architecture.py GIS_DIR OUT_DIR
"""
import gzip,json,sys,math,hashlib
from pathlib import Path
import numpy as np
from osgeo import gdal,ogr
source,out=map(Path,sys.argv[1:3])
m=json.loads((out/'manifest.json').read_text())
osm=json.loads(gzip.decompress((out/m['osm']['file']).read_bytes()))
surface=gdal.Open(str(source/'MaxSurfaceHeight_2023.tif')).ReadAsArray()*1200/3937
def geom(polys):
    return ogr.CreateGeometryFromJson(json.dumps({'type':'MultiPolygon','coordinates':polys}))
records=[]
for t in m['tiles']:
    doc=json.loads(gzip.decompress((out/t['file']).read_bytes()))
    for ident,base,roof,count,polys in doc['buildings']:
        if count:
            g=geom(polys)
            records.append((ident,base,roof,g,g.GetEnvelope(),polys))
# Spatial bins avoid global intersection scans.
bins={}
for i,r in enumerate(records):
    x,u,z,v=r[4]
    for a in range(math.floor(x/100),math.floor(u/100)+1):
        for b in range(math.floor(z/100),math.floor(v/100)+1):
            bins.setdefault((a,b),[]).append(i)
tags={}
for f in osm['features']:
    t=f['tags']; ring=f.get('geometry')
    if not ring or ring[0]!=ring[-1] or len(ring)<4:continue
    if not (t.get('building') or t.get('name')=='Harkness Tower'):continue
    g=geom([[ring]])
    if not g or not g.IsValid():continue
    x,u,z,v=g.GetEnvelope()
    candidates=set(i for a in range(math.floor(x/100),math.floor(u/100)+1)
                   for b in range(math.floor(z/100),math.floor(v/100)+1) for i in bins.get((a,b),[]))
    for i in candidates:
        ident,base,roof,bg,bbox,polys=records[i]
        if not bg.IsValid():continue
        xx,uu,zz,vv=bbox
        if u<xx or x>uu or v<zz or z>vv:continue
        overlap=g.Intersection(bg)
        score=overlap.GetArea()/max(1,bg.GetArea()) if overlap else 0
        if score>.35 and score>tags.get(ident,(0,None))[0]:
            tags[ident]=(score,f)
def profile(r):
    ident,base,roof,g,(x,u,z,v),polys=r
    # 4 metre source cell centres; the perimeter is never sampled outside the source polygon.
    pts=[]
    for a in range(max(0,math.floor((x+3400)/4)),min(1700,math.ceil((u+3400)/4))):
        for b in range(max(0,math.floor((z+2700)/4)),min(1350,math.ceil((v+2700)/4))):
            p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(a*4-3398,b*4-2698)
            h=float(surface[b,a])
            if h>base+1.5 and g.Contains(p):pts.append((p.GetX(),p.GetY(),h))
    if len(pts)<4:return [round(roof,1),round(roof,1),0]
    p=np.array(pts)
    lo,hi=np.percentile(p[:,2],[25,90])
    if hi-lo<1.4:return [round(roof,1),round(roof,1),0]
    # A robust low/high roof envelope and dominant footprint edge axis; not a roof survey.
    ring=max((poly[0] for poly in polys),key=len)
    edges=[(math.hypot(b[0]-a[0],b[1]-a[1]),math.atan2(b[1]-a[1],b[0]-a[0]))
           for a,b in zip(ring,ring[1:])]
    angle=max(edges)[1]
    return [round(max(base+2,min(lo,roof)),1),round(max(roof,min(hi,roof+15)),1),round(angle,3)]
entries=[]
for r in records:
    ident,base,roof,*_=r
    f=tags.get(ident,(0,None))[1]
    t=f['tags'] if f else {}
    keys=['name','building','building:levels','roof:shape','roof:material','building:material','amenity','historic']
    label={k:t[k] for k in keys if k in t}
    if f:label['osm']=f['id']
    entries.append([ident,*profile(r),label])
raw=gzip.compress(json.dumps(entries,separators=(',',':')).encode(),mtime=0)
(out/'architecture.json.gz').write_bytes(raw)
meta={'count':len(entries),'named':sum(bool(e[-1].get('name')) for e in entries),
      'matched':len(tags),'file':'architecture.json.gz','sha256':hashlib.sha256(raw).hexdigest()}
(out/'architecture-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
print(meta)
for e in entries:
    if any(n in e[-1].get('name','') for n in ('Church on the Green','Trinity Episcopal','Beinecke','Union Station','Harkness Tower','Phelps Hall','Woolsey Hall','City Hall')):
        print(e)
