"""Draft RF007A in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF007A/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('Garden')
cuts={}
def draft(key,rows,count,exponent,start,extra):
    vertices=[[0,0]]
    sections=[]
    a=np.linspace(0,np.pi/2,600)
    for y,x,d,w,h in rows:
        perimeter=4*np.hypot(np.diff(np.cos(a)**exponent),np.diff(np.sin(a)**exponent*h/w)).sum()
        vertices.insert(1,[(perimeter*w*.194+extra)/count,(rows[-1][0]-y)*.194])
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
draft('Bib',[(236,0,4,86,81),(265,0,5,94,91),(294,0,4,96,95),(335,0,3,97,98),(366,0,3,96,92),(398,0,1,112,99),(444,0,-4,118,99),(476,0,-4,112,98),(493,0,0,88,80)],4,.88,3,1.3)
draft('Sleeve',[(197,88,0,8,25),(218,93,0,24,35),(251,105,0,31,47),(294,116,5,32,46),(320,125,7,32,43),(348,133,10,28,36)],2,.93,2,1)
draft('Leg',[(409,52,0,46,77),(458,56,-2,53,83),(489,59,-3,58,88),(535,60,-1,59,81),(575,61,2,55,74),(611,63,3,50,62),(641,64,3,49,60),(669,65,-1,50,56),(689,66,-5,47,52),(701,66,-5,39,47)],2,.88,2,1.1)
draft('Check',[(164,0,0,28,32),(185,0,-4,64,46),(199,0,-6,91,57),(228,0,-3,97,72),(265,0,0,96,84),(299,0,-3,92,91),(330,0,-1,89,89),(365,0,-1,89,84)],4,.93,3,1)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Leg':'#737654','Sleeve':'#ac7891','Check':'#b67992','Bib':'#686945'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF007A    /    PARKS GARDENER      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))
