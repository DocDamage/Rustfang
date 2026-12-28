"""Extract public Connecticut features for the eastern and capital corridors."""
import json, sys, gzip
import osmium as osm
from pyproj import Transformer
project=Transformer.from_crs(4326,6433,always_xy=True).transform
kinds='motorway motorway_link trunk trunk_link primary primary_link secondary secondary_link tertiary tertiary_link residential unclassified living_street service'.split()
def coords(nodes):
    x,y=project(*zip(*[(p.lon,p.lat) for p in nodes]))
    return [[round(a-291000,1),round(205200-b,1)] for a,b in zip(x,y)]
def extract(path):
    roads,blocks,water,coast,woods=[],[],[],[],[]
    fp=osm.FileProcessor(path).with_locations().with_areas(osm.filter.TagFilter(('natural','water'),('waterway','riverbank'),('natural','wood'),('landuse','forest')))
    for w in fp.with_filter(osm.filter.EntityFilter(osm.osm.WAY|osm.osm.AREA)).with_filter(osm.filter.KeyFilter('highway','building','natural','waterway','landuse')):
        t=w.tags
        if w.is_area():
            lake=t.get('natural')=='water' or t.get('waterway')=='riverbank'
            if not lake and t.get('natural')!='wood' and t.get('landuse')!='forest':continue
            for ring in w.outer_rings():
                if len(ring)<10 or ring[0].lon< -72.85:continue
                (water if lake else woods).append([coords(ring)]+[coords(h) for h in w.inner_rings(ring)])
            continue
        if len(w.nodes)<2 or not w.nodes[0].location.valid():continue
        a=w.nodes[0]
        if not (-72.81<a.lon<-71.89 and 41.18<a.lat<41.83):continue
        road=t.get('highway')
        if t.get('natural')=='coastline':
            coast.append(coords(w.nodes))
            continue
        north=a.lat>41.6 and -72.755<a.lon<-72.585
        shore=a.lon>-72.777 and a.lat<41.43
        east=a.lon>-72.23 and a.lat<41.56
        link=a.lat>41.39 and a.lon>-72.66 and road in kinds[:8]
        if not (north or shore or east or link):continue
        if t.get('access') in ('private','no','military') or 'military' in t:continue
        if road not in kinds and ('building' not in t or t['building'] in ('roof','ship','shed','garage','garages') or not w.is_closed()):continue
        x,y=project(a.lon,a.lat)
        x,z=x-291000,205200-y
        # Keep the museum and public waterfront. The active installation is art-directed.
        if 68400<x<70400 and -11800<z<-9040 and road not in kinds[:8] and t.get('name')!='Crystal Lake Road':continue
        if road in kinds:
            k=kinds.index(road)
            if k==13 and not (abs(x-69300)<350 and abs(z+8950)<250 or abs(x-69000)<800 and abs(z+20500)<650 or abs(x-79700)<850 and abs(z+18700)<700):continue
            try:lanes=min(6,max(1,int(t['lanes'])))
            except (KeyError,ValueError):lanes=1 if road.endswith('link') else 2
            one=t.get('oneway') in ('1','yes','-1') or k==0
            width=round(lanes*3.6+4 if k==0 else lanes*3.45+2.8 if k<8 else 6 if one or k==13 else 8,1)
            try:layer=max(1,int(t.get('layer','1')))
            except ValueError:layer=1
            points=coords(w.nodes)
            if t.get('oneway')=='-1':points.reverse()
            roads.append([t.get('ref') or t.get('name',''),width,points,k,lanes if one else 0,
                          layer if t.get('bridge','no')!='no' else 0,t.get('destination','') if k in [1,3] else '',w.id])
        else:
            try:h=float(t['height'].split()[0]) if 'height' in t else 3.4*float(t['building:levels'])
            except (KeyError,ValueError):h=7+w.id%4 if t['building'] not in ('industrial','commercial','apartments','office') else 10+w.id%7
            blocks.append([w.id,round(max(3,min(h,200)),1),coords(w.nodes)])
    return roads,blocks,water,coast,woods
if __name__=='__main__':
    data=extract(sys.argv[1])
    print([len(d) for d in data])
    with gzip.open(sys.argv[2],'wt',compresslevel=1) as f:json.dump(data,f,separators=(',',':'))
