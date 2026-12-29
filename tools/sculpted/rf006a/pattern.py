"""Draft RF006A in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF006A/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('Road')
cuts={}
def draft(key,rows,count,exponent,start,extra):
    vertices=[[0,0]]
    sections=[]
    a=np.linspace(0,np.pi/2,600)
    for y,x,d,w,h in rows:
        perimeter=4*np.hypot(np.diff(np.cos(a)**exponent),np.diff(np.sin(a)**exponent*h/w)).sum()
        vertices.insert(1,[(perimeter*w*.2+extra)/count,(rows[-1][0]-y)*.2])
        sections.append([x,d,h/w,perimeter])
    vertices.append([0,vertices[-1][1]])
    def sew(p,q,i):
        assert abs(p.edges[i].length()-q.edges[i].length())<1e-5
        block.stitching_rules.append((pg.Interface(p,p.edges[i]),pg.Interface(q,q.edges[i])))
    panels=[]
    for j in range(4):
        p=pg.Panel(key+[' LF',' LB',' RF',' RB'][j])
        p.edges=pg.EdgeSeqFactory.from_verts(*[v[:] for v in vertices],loop=True)
        block.subs.append(p)
        panels.append(p)
    for p,q in zip(panels[::2],panels[1::2]):
        for i in range(1,len(rows)-start):sew(p,q,i)
        if count==2:sew(p,q,-1)
    if count==4:sew(panels[1],panels[3],-1)
    cuts[key]=dict(profile=sections,power=exponent,hem=rows[-1][0],names=[p.name for p in panels])
draft('Vest',[(154,0,-10,34,26),(166,0,-5,58,47),(178,0,-5,82,58),(207,0,0,83,64),(243,0,10,81,72),(261,0,8,78,72),(282,0,3,74,63),(306,0,3,72,62),(332,0,2,76,67),(361,0,0,86,74),(396,0,-1,96,79),(410,0,-1,95,79)],4,.86,4,1.4)
draft('Sleeve',[(180,84,-6,4,13),(195,89,-3,16,27),(217,95,-2,20,34),(260,101,1,21,34),(289,107,4,23,30),(314,113,8,25,31),(333,117,10,23,28)],2,.96,2,.8)
draft('Cargo',[(378,43,0,41,54),(409,47,-3,44,63),(452,51,-3,48,73),(492,56,-3,52,70),(541,61,-2,47,61),(562,63,0,45,55),(581,67,0,37,48),(610,71,1,32,44),(643,76,1,35,41),(665,80,-5,44,50),(696,83,-6,46,49),(720,86,-6,40,45),(744,88,-6,43,43),(766,90,-6,29,36)],2,.89,2,1.2)
draft('Henley',[(154,0,-8,32,27),(169,0,-6,51,46),(200,0,-3,81,56),(246,0,8,75,68),(282,0,3,68,59),(321,0,3,66,58),(354,0,1,72,67),(389,0,0,78,71)],4,.92,3,.7)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Cargo':'#827365','Sleeve':'#3a3838','Henley':'#282328','Vest':'#f77a1c'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF006A    /    ROAD CREW      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))
