from geo import *
import osmium
codes=np.load(D/'features.npz',allow_pickle=True)
index=sh.STRtree(sh.from_wkb(codes['polys']))
areas=[]
for w in osmium.FileProcessor(str(D/'city.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('leisure')):
 if not w.is_way() or w.tags.get('leisure')!='pitch':continue
 coords=[(n.lon,n.lat)for n in w.nodes if n.location.valid()]
 if len(coords)<4:continue
 x,z=local(*zip(*coords))
 poly=sh.Polygon(np.column_stack((x,z)))
 if not 85<poly.area<5000 or not poly.is_valid:continue
 hits=index.query(poly.centroid,predicate='within')
 if not len(hits):continue
 sport=w.tags.get('sport','')
 if sport not in ('soccer','basketball','futsal','multi',''):continue
 ring=list(poly.minimum_rotated_rectangle.exterior.coords)
 a,b,c=ring[:3]
 x,z=poly.centroid.coords[0]
 u=np.subtract(b,a);v=np.subtract(c,b)
 if np.linalg.norm(u)>np.linalg.norm(v):u,v=v,u
 areas.append([round(x,1),round(z,1),round(np.linalg.norm(u),1),round(np.linalg.norm(v),1),round(np.arctan2(*v),4),sport,int(codes['codes'][hits[0]])])
print(len(areas))
for item in areas:
 if item[-1] in [29,43,45,141,3,35,93,42]:print(item)
dump('community-courts',json.dumps(areas,separators=(',',':')).encode())
