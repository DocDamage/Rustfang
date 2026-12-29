"""MU-GILT-RELAY cropped moto vest, fishnet and parachute cargos. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/MU-GILT-RELAY/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.2055
kit=garment.Component('Relay')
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
        if key=='Moto':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Moto',[(166,0,-7,49,42),(177,0,-7,81,53),(191,0,-5,86,58),(211,0,0,77,63),(233,0,5,74,65),(250,0,6,70,63),(268,0,6,65,58),(292,0,4,61,55),(311,0,0,60,53)],4,.68,3)
draft('Crop',[(195,0,0,64,47),(212,0,1,67,54),(234,0,5,65,59),(248,0,4,64,59),(265,0,4,58,51),(285,0,3,55,48),(293,0,2,55,46)],4,.25,2)
draft('Sleeve',[(181,74,-7,5,11),(193,78,-7,13,21),(210,81,-8,17,25),(232,82,-8,18,24),(265,85,-8,17,21),(290,90,-8,16,18),(305,92,-7,15,17),(327,98,-3,18,20),(347,104,1,16,18),(374,110,9,13,15),(412,118,18,11,13)],2,.1,3)
draft('Pants',[(347,29,1,29,46),(371,34,1,37,54),(397,41,-2,46,63),(424,46,-5,51,68),(446,50,-6,52,69),(493,54,-6,53,66),(542,58,-5,55,65),(590,63,-7,55,61),(625,67,-8,54,60),(664,72,-9,51,59),(703,76,-11,53,56),(739,81,-13,56,60),(760,84,-15,58,59),(779,86,-14,48,50),(803,87,-13,28,30)],2,.61,3)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==16
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#742535' if 'Pants' in name else '#2C252A')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('MU-GILT-RELAY   /   Relay uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))



