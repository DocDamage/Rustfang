"""Reproject public streets and signed ramp destinations from the Connecticut OSM extract."""
from elm_towns import centers,project,cache
import osmium as osm, json, shapely as sh, shapefile, gzip
from pathlib import Path
from collections import Counter
out=Path('assets/stages/elm-city/inland')
towns={n for n in centers}|{'East Haven','North Branford','Branford','Middletown','Cromwell','Middlefield','Durham','Plainville','New Britain','Farmington'}
area=sh.union_all([sh.transform(sh.geometry.shape(rec.shape.__geo_interface__),project,interleaved=False)
    for rec in shapefile.Reader(str(cache/'towns.zip')).iterShapeRecords() if rec.record[6] in towns])
area=sh.intersection(sh.box(267000,193200,311000,245200),area.buffer(120))
sh.prepare(area)
roads=[]
types=['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street']
def street(w):
    tag=w.tags
    kind=tag.get('highway')
    if kind not in types or tag.get('access') in ['private','no']:return
    loc=w.nodes[0].location
    if not (-73.26<loc.lon< -72.62 and 41.16<loc.lat<41.71):return
    points=[(p.lon,p.lat) for p in w.nodes]
    if len(points)<2:return
    geom=sh.LineString(list(zip(*project(*zip(*points)))))
    if not sh.intersects(area,geom):return
    pieces=sh.get_parts(sh.intersection(area,geom)) if not sh.contains(area,geom) else [geom]
    ref=tag.get('ref','')
    name=ref or tag.get('name','')
    try:lanes=min(6,max(1,int(tag['lanes'])))
    except (KeyError,ValueError):lanes=2 if kind=='motorway' else 1 if kind.endswith('link') else 2
    idx=types.index(kind)
    one=tag.get('oneway') in ['yes','1','-1'] or kind=='motorway'
    width=round(lanes*3.6+4 if idx==0 else lanes*3.45+2.8 if idx<8 else 6 if one else 8,1)
    bridge=tag.get('bridge','no')!='no'
    try:layer=int(tag.get('layer','1'))
    except ValueError:layer=1
    exit=tag.get('destination','') if idx in [1,3] else ''
    for line in pieces:
        if line.length<.2:continue
        path=[[round(x-291000,1),round(205200-y,1)] for x,y in line.coords]
        if tag.get('oneway')=='-1':path.reverse()
        roads.append([name,width,path,idx,lanes if one else 0,max(1,layer) if bridge else 0,exit,w.id])
if __name__=='__main__':
    for way in osm.FileProcessor(str(cache/'state.pbf')).with_locations().with_filter(osm.filter.EntityFilter(osm.osm.WAY)).with_filter(osm.filter.KeyFilter('highway')):
        street(way)
    # Preserve shared junctions even on perfectly straight roads. Simplifying the
    # whole way at once can drop the node that connects a side street or exit.
    count=Counter(tuple(q) for r in roads for q in r[2])
    for row in roads:
        path=row[2]
        reduced=[path[0]]
        start=0
        for j,q in enumerate(path[1:],1):
            if count[tuple(q)]<2 and j<len(path)-1:continue
            part=sh.LineString(path[start:j+1]).simplify(.4 if row[3]<4 else .8)
            reduced.extend([list(pt) for pt in list(part.coords)[1:] if pt!=tuple(reduced[-1])])
            start=j
        row[2]=reduced
    roads[:]=[r for r in roads if len(r[2])>1]
    print(len(roads),Counter(n for n,_,_,i,*_ in roads if i==0))
    (out/'roads.gz').write_bytes(gzip.compress(json.dumps(roads,separators=(',',':')).encode(),mtime=0))
