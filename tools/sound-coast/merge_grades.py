"""Join slip roads to carriageway interiors and separate stacked roads on I-95."""
from pack import out, write, west
import gzip
import json
import math
from shapely import LineString, Point, STRtree

tables={name:json.load(gzip.open(out/(name+'.gz'))) for name in ('highways','legacy')}
rows=tables['highways']+tables['legacy']
# The DSM sees Rampart Road and East Avenue above the interstate in Norwalk.
# Limit the I-95 profile under each OSM span and feather the correction outwards.
if west:
    spans=[LineString(p) for _,_,oid,*_,p in rows if oid in (42712986,42724763)]
    for name,kind,*_,path in rows:
        if name not in ('95-N','95-S'):
            continue
        line=LineString(path)
        for span in spans:
            if not line.intersects(span):
                continue
            crossing=line.intersection(span)
            ceiling=span.interpolate(span.project(crossing)).z-5.3
            for vertex in path:
                distance=math.dist(vertex[:2],crossing.coords[0][:2])
                if distance<120:
                    vertex[2]=round(min(vertex[2],ceiling+.062*max(0,distance-11)),3)

mains=[LineString(p) for name,kind,*_,p in rows
       if kind=='M' and (west or name in ('95-S','95-N'))]
index=STRtree(mains)
count=0
for name,kind,oid,town,_,_,path in rows:
    # Route 8 north begins as an I-95 branch in Bridgeport.
    if kind=='B' or kind=='M' and oid!=62256:
        continue
    if not west and (town=='MILFORD' or not name.startswith('95-') and oid!=62256):
        continue
    stations=[0]
    for a,b in zip(path,path[1:]):
        stations.append(stations[-1]+math.dist(a[:2],b[:2]))
    span=min(85,stations[-1]/2)
    for end in (0,-1):
        q=Point(path[end])
        line=mains[index.nearest(q)]
        if line.distance(q)>.5:
            continue
        count+=1
        # Follow the actual mainline grade while inside its through lanes.
        # Do not translate the entire ramp on a short merge.
        for station,vertex in zip(stations,path):
            t=1-abs(station-stations[end])/span
            if t<=0:
                continue
            point=Point(vertex)
            proximity=max(0,min(1,(10-line.distance(point))/5))
            weight=max(t,proximity*min(1,t*3))
            delta=line.interpolate(line.project(point)).z-vertex[2]
            vertex[2]=round(vertex[2]+delta*weight*weight*(3-2*weight),3)
for name,entries in tables.items():
    if west or name=='highways':
        write(name,entries)
print('Ramp-to-mainline joins',count)
