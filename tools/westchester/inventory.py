"""Create an auditable list of the roads used by the section tests."""
import csv, gzip, json, math
from pathlib import Path
root=Path(__file__).resolve().parents[2]
with gzip.open(root/'assets/stages/elm-city/westchester/decks.gz') as f:
 roads,_=json.load(f)
with open(root/'docs/WESTCHESTER_ROADS.csv','w',encoding='utf8',newline='') as f:
 out=csv.writer(f,lineterminator='\n')
 out.writerow('osm_way,kind,town,route,lanes,length_m,start_x,start_z,end_x,end_z'.split(','))
 for name,kind,i,town,lanes,_,path in roads:
  if kind not in ('M','XR'):continue
  length=sum(math.dist(a[:2],b[:2]) for a,b in zip(path,path[1:]))
  out.writerow([i,'main' if kind=='M' else 'link',town,name,lanes,round(length,2),*path[0][:2],*path[-1][:2]])
