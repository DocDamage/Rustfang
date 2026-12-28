"""Compile public NYCT indoor floor outlines from the same extract as platforms."""
from geo import D,P,sh,xy,json,gzip,save
from math import cos,sin
from shapely.affinity import affine_transform
import osmium
from collections import defaultdict
areas=[]
for o in osmium.FileProcessor(str(D/'station/ny.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('indoor')):
 if not o.is_way() or o.tags.get('indoor') not in ('area','corridor'):continue
 if o.tags.get('operator')!='New York City Transit Authority' or o.tags.get('access') in ('private','no'):continue
 if o.tags.get('railway')=='platform' or not o.is_closed() or not all(n.location.valid() for n in o.nodes):continue
 try:level=float(o.tags.get('level'))
 except (ValueError,TypeError):continue
 a=sh.Polygon(list(zip(*xy(*zip(*[(n.lon,n.lat) for n in o.nodes]))))).buffer(0)
 if a.area>35:areas.append((o.id,level,a))
print('indoor polygons',len(areas))
tree=sh.STRtree([a for _,_,a in areas])
data=json.load(gzip.open(P/'platforms0.bin'))
sub=json.load(gzip.open(P/'transit0.bin'))[0]
out={}
for k,(name,x,z) in sub.items():
 yaw,polys,_,access,structure,median,_=data[k]
 c,s=cos(yaw),sin(yaw)
 decks=sh.union_all([sh.Polygon(v[2]).buffer(0) for v in polys])
 nearby=defaultdict(list)
 for j in sorted(tree.query(sh.Point(x,z).buffer(250))):
  id,level,a=areas[j]
  if level in [p[3] for p in polys]:continue
  g=affine_transform(a,[c,-s,s,c,-x*c+z*s,-x*s-z*c])
  if g.distance(decks)>9:continue
  if g.distance(decks)>1 and not any(g.distance(sh.Point(v))<4 for kind,u,v in access if kind=='steps'):continue
  nearby[level].append((id,g))
 levels=[]
 for level,geos in sorted(nearby.items(),reverse=True):
  for part in sh.get_parts(sh.union_all([g for _,g in geos])):
   if part.area<60 or part.geom_type!='Polygon' or part.length<32:continue
   center=sh.maximum_inscribed_circle(part,tolerance=.1)
   if center.length<1.8:continue
   def pts(line):return [[round(x,2),round(z,2)] for x,z in line.coords]
   levels.append([level,[i for i,g in geos if g.intersection(part).area>0],pts(part.exterior),pts(center)[0],[pts(v) for v in part.interiors]])
 if levels:out[k]=levels
print(len(out),sum(map(len,out.values())),len({i for l in out.values() for v in l for i in v[1]}), list(out)[:20])
print('Times Square',[(k,[(v[0],v[1],v[3]) for v in out.get(k,[])]) for k in ['127','725','R16']])
save('mezzanines',out)
