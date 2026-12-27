from geo import *
from pathlib import Path
from math import atan2
locations={
 'Port Chester':(-73.665,41.001),'Rye Brook':(-73.684,41.019),'Rye':(-73.684,40.982),
 'Harrison':(-73.712,40.969),'Mamaroneck':(-73.738,40.949),'Larchmont':(-73.753,40.928),
 'New Rochelle':(-73.783,40.912),'Pelham':(-73.809,40.911),'Pelham Manor':(-73.807,40.898),
 'Mount Vernon':(-73.838,40.912),'Eastchester':(-73.81,40.956),'Bronxville':(-73.835,40.94),
 'Tuckahoe':(-73.827,40.95),'Yonkers':(-73.898,40.934),'Scarsdale':(-73.806,40.989),
 'White Plains':(-73.769,41.032),'Hartsdale':(-73.797,41.011),'Greenburgh':(-73.805,41.033),
 'Elmsford':(-73.82,41.055),'Ardsley':(-73.845,41.012),'Dobbs Ferry':(-73.874,41.015),
 'Hastings-on-Hudson':(-73.883,40.994),'Irvington':(-73.871,41.039),'Tarrytown':(-73.859,41.076),
 'Westchester County Airport':(-73.705,41.072)}
root=Path(__file__).resolve().parents[2]
streets=[]
for f in sorted((root/'assets/stages/elm-city/westchester').glob('streets*.gz')):
 for name,w,a in json.load(gzip.open(f)):
  if not name or w<8:continue
  for (x,z),(u,v) in zip(a,a[1:]):
   if (u-x)**2+(v-z)**2>65**2:streets.append((name,(x+u)/2,(z+v)/2,atan2(u-x,v-z)))
with open(root/'src/stages/crossroads/ny-starts.js','w') as f:
 print('// Nearest long two-way street segments to district centres. See tools/westchester/starts.py.\nexport const nyStarts=[',file=f)
 for k,pt in locations.items():
  a,b=project(np.array([pt,pt]))[0]
  n,x,z,r=min(streets,key=lambda s:(s[1]-a)**2+(s[2]-b)**2)
  print(' '+json.dumps([k+' • '+n,round(x,1),round(z,1),round(r,4)],ensure_ascii=False)+',',file=f)
 print('];',file=f)
