"""Draft RF005D in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF005D/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('Utility')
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
draft('Coat',[(167,0,-10,44,44),(184,0,-4,84,59),(205,0,-2,108,77),(239,0,2,109,87),(285,0,4,102,96),(326,0,7,100,98),(365,0,7,110,105),(430,0,6,120,111),(466,0,4,119,112)],4,.82,4,3)
draft('Sleeve',[(201,100,-7,6,24),(217,105,-3,19,36),(243,112,0,28,45),(278,123,3,32,49),(316,133,5,34,47),(352,141,9,33,46),(385,149,12,32,42),(412,156,16,26,34)],2,.9,2,1.6)
draft('Cargo',[(420,55,0,47,74),(452,56,0,52,78),(483,58,1,57,90),(533,61,1,58,86),(580,65,0,54,78),(618,68,-1,51,64),(660,76,-5,52,60),(697,77,-8,54,60),(717,79,-7,44,48)],2,.91,2,1.2)
draft('Liner',[(172,0,0,46,36),(195,0,4,75,51),(251,0,7,90,80),(314,0,6,92,90),(412,0,2,103,103),(443,0,0,103,102)],4,.9,2,1)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Cargo':'#373443','Sleeve':'#677453','Liner':'#413e42','Coat':'#556148'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF005D    /    SANITATION      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))
