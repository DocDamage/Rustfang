"""Draft RF010A in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF010A/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('Water')
cuts={}
def draft(key,rows,count,exponent,start,extra):
    vertices=[[0,0]]
    sections=[]
    a=np.linspace(0,np.pi/2,600)
    for y,x,d,w,h in rows:
        perimeter=4*np.hypot(np.diff(np.cos(a)**exponent),np.diff(np.sin(a)**exponent*h/w)).sum()
        vertices.insert(1,[(perimeter*w*.209+extra)/count,(rows[-1][0]-y)*.209])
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
draft('Shirt',[(146,0,-8,40,46),(161,0,-8,61,58),(176,0,-10,88,74),(204,0,-9,121,86),(238,0,-7,111,89),(261,0,-7,103,90),(293,0,-6,103,89),(333,0,-4,102,91)],4,.88,3,1.5)
draft('Roll',[(194,111,-7,5,17),(212,119,-7,16,34),(246,129,-6,28,51),(279,139,-10,34,49),(304,144,-14,37,49),(324,148,-14,32,46)],2,.93,2,1.3)
draft('Bib',[(256,0,-3,103,98),(286,0,-2,107,103),(325,0,4,116,110),(375,0,6,117,114),(404,0,-3,116,113),(444,0,-12,128,111),(471,0,-12,126,107),(495,0,-4,106,93)],4,.86,3,1.8)
draft('Wader',[(428,60,-8,57,89),(468,62,-6,65,96),(510,64,-7,65,91),(551,71,-4,65,86),(579,76,0,63,80),(600,79,-3,55,77),(628,84,-13,57,72),(649,88,-19,60,70),(669,92,-22,55,64),(686,94,-22,45,52)],2,.84,2,1.35)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Wader':'#49474c','Roll':'#8096c3','Shirt':'#91a5ce','Bib':'#39373c'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF010A    /    WATER MAINS      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))

