"""RF008D polo shirt and cargo trousers. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/RF008D/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.2035
kit=garment.Component('Street cleaner')
sections={}
# The two front panels
# share a placket below the collar. Sleeve caps and crotch are left open.
def sew(p,q,idx):
    a,b=p.edges[idx],q.edges[idx]
    assert abs(a.length()-b.length())<1e-6
    kit.stitching_rules.append((garment.Interface(p,a),garment.Interface(q,b)))
def draft(key,rows,sectionsPerRing,ease,skip):
    a=np.linspace(0,2*np.pi,2049)
    contour=[[0,0]]
    meta=[]
    for h,x,d,w,r in reversed(rows):
        k=np.hypot(np.diff(np.sin(a)),r/w*np.diff(np.cos(a))).sum()
        circumference=scale*k*w+ease
        contour.append([float(circumference/sectionsPerRing),(rows[-1][0]-h)*scale])
        meta.insert(0,[x,d,r/w,float(k)])
    contour.append([0,contour[-1][1]])
    for label in ([''] if sectionsPerRing==4 else ['L','R']):
        panels=[]
        for suffix in (['FrontL','BackL','FrontR','BackR'] if sectionsPerRing==4 else ['Outer','Inner']):
            p=garment.Panel(key+label+suffix)
            p.edges=garment.EdgeSeqFactory.from_verts(*[list(v) for v in contour],loop=True)
            kit.subs.append(p);panels.append(p)
        for p,q in zip(panels[::2],panels[1::2]):
            for idx in range(1,len(rows)-skip):sew(p,q,idx)
        if key=='Polo':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Polo',[(153,0,0,25,24),(164,0,-2,41,39),(176,0,-3,67,52),(186,0,-2,84,58),(199,0,-1,79,61),(224,0,2,69,65),(245,0,6,66,65),(261,0,8,65,62),(283,0,10,63,56),(300,0,12,58,52),(314,0,11,60,53),(328,0,10,60,54),(340,0,8,68,60),(347,0,8,66,58),(355,0,7,56,53)],4,.6,3)
draft('Sleeve',[(185,80,-6,5,15),(194,83,-5,12,27),(218,87,-6,17,32),(239,90,-7,20,33),(261,93,-7,23,33),(271,95,-7,23,31)],2,.5,2)
draft('Pants',[(365,33,0,33,51),(389,38,-1,43,56),(411,42,-4,46,60),(438,46,-6,50,62),(473,50,-3,48,59),(511,55,-1,47,55),(548,59,3,43,53),(578,64,9,40,49),(611,69,8,37,45),(640,72,1,39,42),(671,76,-9,42,45),(693,79,-15,41,46),(721,82,-16,37,40),(742,84,-17,35,35),(755,85,-16,26,29)],2,.63,2)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==12
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#EA7218' if 'Polo' in name or 'Sleeve' in name else '#3F3835')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('RF008D   /   Street cleaner uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))


