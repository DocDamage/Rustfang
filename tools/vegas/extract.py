"""Extract Las Vegas geometry without rescaling. Requires osmium, shapely 2, pyproj, numpy and GDAL."""
import json, osmium, sys
from pyproj import Transformer
from shapely import from_geojson, box, get_parts, make_valid
from shapely.ops import transform

project = Transformer.from_crs(4326, 32611, always_xy=True).transform
clip = box(-4000,-8000,5500,4500)
factory = osmium.geom.GeoJSONFactory()
roads,buildings,land,points=[],[],[],[]
def xy(lon,lat):
    e,n=project(lon,lat)
    return e-664500,3998000-n

def inside(loc):
    return loc.valid() and -115.234<loc.lon< -115.10 and 36.062<loc.lat<36.201

def keep(tags):
    keys='name ref height building building:levels building:part building:colour roof:shape highway lanes width'
    keys+=' bridge layer surface min_height oneway natural leisure amenity tourism shop landuse service'
    return {k:v for k,v in tags if k in keys.split()}

def point(n):
    if not inside(n.location): return
    x,z=xy(n.location.lon,n.location.lat)
    if not -4000<x<5500 or not -8000<z<4500: return
    tags=dict(n.tags)
    kind=tags.get('natural') or tags.get('highway') or tags.get('amenity') or tags.get('tourism') or tags.get('shop')
    if kind in ('tree','street_lamp','traffic_signals','bus_stop','bench','waste_basket','fountain') or tags.get('name'):
        points.append([n.id,round(x,2),round(z,2),kind,tags.get('name','')])

def road(w):
    if not w.tags.get('highway') or not w.nodes or not inside(w.nodes[0].location):return
    if len(set(n.ref for n in w.nodes))<2:return
    g=transform(xy,from_geojson(factory.create_linestring(w))).intersection(clip)
    for l in get_parts(g):
        if l.geom_type=='LineString' and l.length>.2:
            roads.append([w.id,keep(w.tags),list(l.coords)])

def area(a):
    if not any(k in a.tags for k in ('building','building:part','natural','landuse','leisure','amenity',
                                      'aeroway','water','tourism')):return
    outer=next(iter(a.outer_rings()),None)
    if not outer or not inside(outer[0].location):return
    g=transform(xy,from_geojson(factory.create_multipolygon(a)))
    if not g.is_valid:g=make_valid(g)
    tags=keep(a.tags)
    dest=buildings if 'building' in tags or 'building:part' in tags else land
    for poly in get_parts(g.intersection(clip)):
        if poly.geom_type!='Polygon' or poly.area<1:continue
        rings=[list(r.coords) for r in [poly.exterior,*poly.interiors]]
        dest.append([a.orig_id() if a.from_way() else -a.orig_id(),tags,rings])

if __name__=='__main__':
    src=osmium.FileProcessor(sys.argv[1]).with_locations().with_areas()
    src=src.with_filter(osmium.filter.KeyFilter('highway','building','building:part','landuse','amenity',
                                                'natural','leisure','tourism','shop','water','aeroway','name'))
    for o in src:
        if o.is_node():point(o)
        elif o.is_way() and len(o.nodes)>1:road(o)
        elif o.is_area():area(o)
    print('roads buildings land points',*[len(a) for a in (roads,buildings,land,points)])
    with open(sys.argv[2],'w') as f:json.dump([roads,buildings,land,points],f,ensure_ascii=False)
