"""Run from repo root after survey.py. Keep native OSM ids, public street junctions and EPSG:6433 metres."""
from pathlib import Path
import gzip, json, math, sys, random
import shapely as sh
from shapely import Point, LineString, Polygon, STRtree
root=Path('assets/stages/elm-city')
out=root/'valley'
out.mkdir(exist_ok=True)
def save(name,data):
 raw=json.dumps(data,separators=(',',':')).encode()
 buf=gzip.compress(raw,mtime=0,compresslevel=7)
 (out/(name+'.gz')).write_bytes(buf)
 print(name,len(data),len(buf),flush=True)
def old(folder,file):return json.load(gzip.open(root/folder/(file+'.gz')))
def rows():
 with open(sys.argv[1]) as f:
  for r in f:yield json.loads(r)
def lineSet(paths):
 return STRtree([LineString(path) for path in paths])
def near(index,shape,r):
 return len(index.query(shape,predicate='dwithin',distance=r))>0
def route(t):
 return 'CT 80' in t.get('ref','').split(';') and 'highway' in t
def river(t):
 return t.get('name')=='Connecticut River' and t.get('waterway')=='river'
def extract():
 lines=[(i,t,a) for i,t,a in rows() if (route(t) or river(t)) and len(a)>1]
 axis=lineSet([a for _,t,a in lines if route(t)])
 basin=lineSet([a for _,t,a in lines if river(t)])
 oldroads=old('inland','roads')+old('river','roads')
 seen=set(r[-1] for r in oldroads)
 buildings=set(r[0] for r in old('river','blocks')+old('inland','blocks')[0])
 kinds='motorway motorway_link trunk trunk_link primary primary_link secondary secondary_link tertiary tertiary_link residential unclassified living_street service track'.split()
 streets=[];features=[];blocks=[];trees=[];parcels=[];schools=[]
 rng=random.Random(80)
 def nearby(x,z):
  return (2200<x<42300 and -15500<z<0) or (18500<x<51500 and -80000<z<5200)
 for i,t,a in rows():
  x,z=a[0]
  if not nearby(x,z) and not route(t):continue
  if 'highway' in t:
   typ=t['highway']
   if typ not in kinds or i in seen or len(a)<2:continue
   k=kinds.index(typ)
   if k==13 and not t.get('name') and not t.get('construction'):continue
   if k==14 and not t.get('name'):continue
   ln=LineString(a)
   if not route(t) and not near(axis,ln,1450) and not near(basin,ln,1750):continue
   try:n=min(6,max(1,int(t.get('lanes','2'))))
   except ValueError:n=2
   one=t.get('oneway') in ['yes','1','-1'] or k==0
   if t.get('oneway')=='-1':a.reverse()
   width=round(n*3.45+2.8 if k<8 else 6 if one or k>=13 else 8,1)
   streets.append([t.get('ref') or t.get('name',''),width,a,k,n if one else 0,int(t.get('bridge','no')!='no'),'',i])
  elif 'building' in t:
   if i in buildings or len(a)<4 or t['building'] in ('roof','garage','garages','shed','carport','greenhouse','ship','ruins'):continue
   pt=Point(x,z)
   if not near(axis,pt,950) and not near(basin,pt,1350):continue
   if x<5000 and z>-2400 or abs(x-6920)<270 and abs(z+2310)<215:continue
   shape=Polygon(a)
   if shape.area<46 or not shape.is_valid:continue
   shape=shape.simplify(.75)
   ring=list(shape.exterior.coords)[:-1]
   if len(ring)<3:continue
   try:h=min(60,3.1*float(t.get('building:levels'))+1.6)
   except (ValueError,TypeError):h=6+i%4 if shape.area<650 else 9+i%5
   blocks.append([i,round(h,1),ring])
   if shape.area>365 and shape.area<1250 and t['building'] in ('house','detached','residential','mansion','yes') and near(basin,pt,1400):
    parcels.append((i,shape))
  elif t.get('amenity')=='school' and 'name'in t:
   if near(axis,Point(x,z),1450) or near(basin,Point(x,z),1300):
    schools.append([t['name'],*a[0]])
  elif t.get('landuse') in ['farmyard','farmland','orchard','vineyard','construction','residential','meadow','forest'] or t.get('natural')=='wood':
   if len(a)<4:continue
   shape=Polygon(a)
   if not shape.is_valid or shape.area<1600:continue
   if not near(axis,shape,1450) and not near(basin,shape,1400):continue
   features.append((i,t.get('landuse','forest'),shape))
 print('raw blocks, schools, parcels, features',len(blocks),len(schools),len(parcels),len(features),flush=True)
 ways=STRtree([LineString(a).buffer(w/2+1.5) for _,w,a,*_ in streets+oldroads if len(a)>1 and nearby(*a[0])])
 woods=STRtree([p for _,k,p in features if k=='forest'])
 houses=STRtree([Polygon(a) for i,h,a in blocks])
 estates=[]
 for i,shape in parcels:
  pt=shape.centroid
  if not near(woods,pt,95) or near(ways,pt,26) or len(houses.query(pt,predicate='dwithin',distance=39))>1:continue
  x,z=pt.coords[0]
  a,b,c,*_=shape.minimum_rotated_rectangle.exterior.coords
  if math.dist(a,b)<math.dist(b,c):a,b=b,c
  if math.dist(a,b)>48:continue
  estates.append([i,round(x,1),round(z,1),round(math.atan2(a[1]-b[1],b[0]-a[0]),4)])
 omit={e[0] for e in estates}
 print('estates',len(omit),flush=True)
 sites=[]
 for i,k,p in features:
  if k=='forest':
   l,t,r,b=p.bounds
   for _ in range(min(180,int(p.area/750))):
    x,z=round(rng.uniform(l,r),1),round(rng.uniform(t,b),1)
    pt=Point(x,z)
    if not p.contains(pt) or not (near(axis,pt,1250) or near(basin,pt,1450)):continue
    if near(ways,pt,3) or near(houses,pt,6):continue
    trees.append([x,z,rng.randrange(8,20)])
   continue
  if k=='residential' and not near(axis,p,1200):continue
  if k!='residential' and not near(axis,p,1200) and not near(basin,p,1200):continue
  q=p.representative_point()
  if near(ways,q,10) or near(houses,q,12):continue
  a,b,c,*_=p.minimum_rotated_rectangle.exterior.coords
  if math.dist(a,b)<math.dist(b,c):a,b=b,c
  radius=min(65,q.distance(p.boundary),ways.geometries[ways.nearest(q)].distance(q),houses.geometries[houses.nearest(q)].distance(q))
  if radius<13:continue
  sites.append([k,round(q.x,1),round(q.y,1),round(math.atan2(a[1]-b[1],b[0]-a[0]),4),int(radius)])
 save('roads',streets)
 save('homes',[v for v in blocks if v[0] not in omit])
 save('land',[estates,sites,schools,trees,lines])
 print('trees, land, route pieces',len(trees),len(sites),sum(route(t) for _,t,_ in lines))
if __name__=='__main__':extract()
