"""IPP community outlines and mapped lanes from the same city extract as roads.py."""
from geo import *
from shapely.geometry import Polygon, LineString
import osmium
polys=[];names=[];paths=[];houses=[];codes=[]
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('IPP:CodFavela','highway','building','IPP:Cod_Favela')):
 if not w.is_way():continue
 code=w.tags.get('IPP:CodFavela') or w.tags.get('IPP:Cod_Favela')
 kind=w.tags.get('highway')
 b=w.tags.get('building')
 if not code and not b and kind not in ('steps','path','footway','pedestrian','living_street','residential','service','unclassified'):continue
 coords=[(n.lon,n.lat)for n in w.nodes if n.location.valid()]
 if len(coords)<2:continue
 x,z=local(*zip(*coords));pts=np.column_stack((x,z))
 if code and len(coords)>3:
  poly=Polygon(pts).buffer(0)
  if poly.is_empty:continue
  polys.append(poly);names.append(w.tags.get('name',''));codes.append(code)
  print(code,names[-1],round(poly.centroid.x),round(poly.centroid.y),round(poly.area),flush=True)
 elif b and w.is_closed() and len(coords)>3:
  poly=Polygon(pts)
  if poly.is_valid and 12<poly.area<900:houses.append(poly)
 elif kind:paths.append((kind,LineString(pts)))
print('raw',len(polys),len(paths),len(houses),flush=True)
np.savez(D/'features',codes=codes,names=names,polys=sh.to_wkb(polys),houses=sh.to_wkb(houses),kinds=[k for k,l in paths],lines=sh.to_wkb([l for k,l in paths]))
