"""Draft RF004A in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF004A/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('Intersection')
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
draft('Vest',[(163,0,-8,34,26),(176,0,-4,71,49),(190,0,-2,95,66),(218,0,5,99,80),(262,0,17,99,94),(285,0,14,94,96),(305,0,12,91,95),(332,0,14,101,94),(374,0,14,110,98),(411,0,10,116,100)],4,.87,4,2.3)
draft('Sleeve',[(190,95,0,4,18),(205,99,0,17,37),(232,110,0,23,45),(282,125,1,30,47),(319,139,5,32,42),(341,145,9,31,36),(369,151,10,28,34)],2,.97,2,1.2)
draft('Cargo',[(388,55,10,51,86),(426,60,3,58,99),(455,60,1,62,98),(512,64,4,63,78),(566,69,5,55,63),(617,77,0,48,58),(657,81,-5,44,55),(712,87,-9,45,52),(747,89,-7,46,54),(769,91,-5,39,49),(810,95,-5,34,45)],2,.89,2,1.4)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Cargo':'#373443','Sleeve':'#768ab6','Vest':'#eada2d'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF004A    /    TRAFFIC AGENT      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'uniform.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))
