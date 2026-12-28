"""Bake continuous drives from Hartford using shared street nodes, then walk to each settlement."""
from pack import rows,save,old
import networkx as nx, math, pyproj
from collections import Counter
from shapely import LineString
p=pyproj.Transformer.from_crs(4326,6433,always_xy=True)
x,y=p.transform(-73.3523,41.8078)
goals=[[round(x-291000,1),round(205200-y,1)],[75131.5,-63707.3]]
g=nx.DiGraph()
roads={}
kinds='motorway motorway_link trunk trunk_link primary primary_link secondary secondary_link tertiary tertiary_link residential unclassified living_street'.split()
for i,t,a in rows():
 k=t.get('highway')
 if k not in kinds or a[0][1]>-40800 or len(a)<2:continue
 idx=kinds.index(k)
 name=t.get('ref') or t.get('name','')
 one=t.get('oneway') in ['1','yes','-1'] or idx==0
 if t.get('oneway')=='-1':a.reverse()
 if idx<4:continue
 roads[i]=[name,10 if idx<8 else 8,a,idx,1 if one else 0,int(t.get('bridge','no')!='no'),'',i]
 for u,v in zip(a,a[1:]):
  u,v=tuple(u),tuple(v)
  w=math.dist(u,v)*(1 if name in ['CT 4','US 44','CT 101'] else 1.25 if idx<8 else 1.65)
  g.add_edge(u,v,w=w,i=i)
  if not one:g.add_edge(v,u,w=w,i=i)
start=min(g,key=lambda q:math.dist(q,(19840,-51075)))
dist,parent=nx.dijkstra_predecessor_and_distance(g,start,weight='w')
use=set();routes=[]
for goal in goals:
 end=min(parent,key=lambda q:math.dist(q,goal))
 path=[end]
 while path[-1]!=start:
  v=path[-1];u=dist[v][0]
  use.add(g[u][v]['i']);path.append(u)
 path.reverse()
 print(goal,'nodes',len(path),'road',round(LineString(path).length),'walk',round(math.dist(end,goal)),flush=True)
 routes.append([goal,list(LineString(path).simplify(.5).coords)])
 for i,r in roads.items():
  if math.dist(r[2][0],goal)<1600:use.add(i)
seen={r[-1] for f in ['river','inland','valley'] for r in old(f,'roads')}
save('drives',[[roads[i] for i in sorted(use-seen)],routes])
