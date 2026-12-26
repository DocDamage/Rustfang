"""Resolve named waterfront businesses to CT public parcel and footprint geometry.
The source query retrieves only public business locations (not owners or residential address data).
"""
from pathlib import Path
import json,gzip,sys,hashlib
from osgeo import ogr
ogr.UseExceptions()
root=Path(__file__).resolve().parents[1]/'assets/stages/elm-city'
source=Path(sys.argv[1])
parcels={}
for f in json.loads(source.read_text())['features']:
    key=f['properties']['Location'].upper()
    g=ogr.CreateGeometryFromJson(json.dumps(f['geometry']))
    parcels[key]=parcels[key].Union(g) if key in parcels else g
parts=['south','unh','whwest','whmid','whpost','whbeach','wheast','whseam']
buildings={}
for p in parts:
    for id,base,roof,n,polys in json.load(gzip.open(root/p/'buildings.json.gz'))['buildings']:
        buildings[id]=ogr.CreateGeometryFromJson(json.dumps({'type':'MultiPolygon','coordinates':[[[[x+291000,205200-z] for x,z in r] for r in poly] for poly in polys]}))
rows=[
 ("App's Ristorante","283 CAPT THOMAS BLVD","amenity","restaurant","https://www.nhregister.com/news/article/west-haven-restaurants-buglary-20008751.php"),
 ("Oak Beach Bar + Grill","291 CAPT THOMAS BLVD","amenity","restaurant","https://www.nhregister.com/news/article/west-haven-restaurants-buglary-20008751.php"),
 ("The Breakwall","305 CAPT THOMAS BLVD","amenity","restaurant","https://www.cityofwesthaven.com/CivicSend/ViewMessage/message/207030"),
 ("Savin Rock Plaza","200 CAPT THOMAS BLVD","shop","mall","https://www.delaurentismanagement.com/copy-of-one-gateway-1"),
 ("Pho Delicious","200 CAPT THOMAS BLVD","amenity","restaurant","https://www.delaurentismanagement.com/copy-of-one-gateway-1"),
 ("Rebar Bar & Pizza","200 CAPT THOMAS BLVD","amenity","restaurant","https://www.delaurentismanagement.com/copy-of-one-gateway-1"),
 ("Family Dollar","200 CAPT THOMAS BLVD","shop","variety_store","https://www.delaurentismanagement.com/copy-of-one-gateway-1"),
 ("Riva Bar & Restaurant","183 BEACH ST","amenity","restaurant","https://www.theconnecticutscoop.com/statewide-news/west-haven-scoop-new-changes-coming-to-west-haven-shore-for-summer-2026"),
 ("The Kelsey at Savin Rock","6 ROCK ST","amenity","restaurant","https://thekelseyct.com/"),
 ("Biagetti's Restaurant","77 CAMPBELL AV","amenity","restaurant","https://www.nhregister.com/news/article/jimmies-savin-rock-west-haven-development-22463535.php"),
]
out=[]
for name,address,cat,kind,url in rows:
    p=parcels.get(address)
    if p is None:continue
    found=[]
    a,b,c,d=p.GetEnvelope()
    for ident,g in buildings.items():
        x,X,y,Y=g.GetEnvelope()
        if x>b or X<a or y>d or Y<c:continue
        if p.Intersects(g):
            i=p.Intersection(g)
            if i.GetArea()>12:found.append((i.GetArea(),ident,g))
    if not found:continue
    _,ident,g=max(found,key=lambda f:f[0])
    q=g.Centroid();x,z=q.GetX()-291000,205200-q.GetY()
    out.append(dict(id=f'ct-{ident}-{len(out)}',name=name,category=cat,kind=kind,x=round(x,3),z=round(z,3),building=ident,location=address,source=url))
target=root/'westhaven'/'supplement.json'
target.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
manifest=target.with_name('manifest.json');m=json.loads(manifest.read_text());m['supplement']={'file':'westhaven/supplement.json','sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'places':len(out)};manifest.write_text(json.dumps(m,indent=2)+'\n')
print('Verified business parcel matches',len(out),[(p['name'],p['building']) for p in out])
