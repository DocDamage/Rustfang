"""Draft RF009A in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF009A/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('LineCrew')
cuts={}
def draft(key,rows,count,exponent,start,extra):
    vertices=[[0,0]]
    sections=[]
    a=np.linspace(0,np.pi/2,600)
    for y,x,d,w,h in rows:
        perimeter=4*np.hypot(np.diff(np.cos(a)**exponent),np.diff(np.sin(a)**exponent*h/w)).sum()
        vertices.insert(1,[(perimeter*w*.204+extra)/count,(rows[-1][0]-y)*.204])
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
draft('Jacket',[(140,0,-3,25,32),(156,0,-4,52,48),(171,0,-6,88,55),(192,0,-5,87,65),(216,0,0,80,77),(240,0,3,77,81),(263,0,4,71,78),(289,0,0,69,69),(321,0,-3,66,61),(352,0,-4,70,64)],4,.91,3,1)
draft('Sleeve',[(171,85,0,4,13),(188,88,0,16,30),(218,95,0,23,35),(257,103,0,28,31),(288,113,0,26,32),(311,121,4,27,30),(343,131,9,29,29),(359,141,16,21,24),(378,147,20,13,16)],2,.88,2,1)
draft('Seat',[(327,0,-3,66,58),(350,0,-4,72,62),(385,0,-8,86,64),(418,0,-10,92,70),(452,0,-7,95,67),(477,0,-1,82,57)],4,.9,2,1.55)
draft('Trouser',[(401,43,-5,41,54),(449,46,-4,49,62),(480,52,-2,48,62),(530,60,1,45,54),(571,64,3,42,48),(602,68,5,38,46),(638,73,1,37,45),(684,79,-7,38,43),(706,81,-9,38,42),(729,84,-10,41,45),(758,86,-10,30,36)],2,.86,2,1.2)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Trouser':'#36324c','Sleeve':'#474263','Jacket':'#383456','Seat':'#4c4762'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF009A    /    POWER LINEWORKER      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))

