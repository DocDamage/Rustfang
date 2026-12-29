"""Draft MU-AXLE-KIT in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/MU-AXLE-KIT/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('AxleChoir')
cuts={}
def draft(key,rows,count,exponent,start,extra):
    vertices=[[0,0]]
    sections=[]
    a=np.linspace(0,np.pi/2,600)
    for y,x,d,w,h in rows:
        perimeter=4*np.hypot(np.diff(np.cos(a)**exponent),np.diff(np.sin(a)**exponent*h/w)).sum()
        vertices.insert(1,[(perimeter*w*.21+extra)/count,(rows[-1][0]-y)*.21])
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
draft('Tank',[(171,0,-1,37,38),(198,0,0,62,55),(225,0,4,66,69),(248,0,5,67,69),(267,0,3,61,58),(284,0,0,56,53)],4,.94,2,.5)
draft('Hide',[(153,0,-6,32,36),(171,0,-8,81,58),(186,0,-6,98,65),(218,0,-5,82,77),(250,0,-2,75,80),(279,0,-3,69,67),(314,0,-4,71,65)],4,.85,2,1.3)
draft('Flames',[(181,94,-4,8,21),(206,95,-2,15,30),(240,97,-2,18,32),(277,100,0,26,38),(300,100,1,21,31),(319,104,2,25,32),(338,106,4,21,29)],2,.92,2,.8)
draft('Yoke',[(330,0,0,62,48),(352,0,-2,65,52),(381,0,-5,80,60),(407,0,-9,87,65),(425,0,-7,86,65),(445,0,-5,73,54)],4,.9,2,.7)
draft('Denim',[(397,41,-4,39,52),(426,43,-3,45,57),(452,47,-3,44,54),(495,56,0,41,47),(539,64,4,36,42),(575,69,3,34,40),(603,75,-2,35,40),(632,83,-5,35,40),(663,89,-6,34,37),(676,92,-6,31,34),(685,93,-6,28,31)],2,.9,2,1.1)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Tank':'#e8dece','Hide':'#27232a','Flames':'#b04b14','Yoke':'#534947','Denim':'#453e40'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('MU-AXLE-KIT    /    KIT      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))

