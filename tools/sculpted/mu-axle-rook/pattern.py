"""MU-AXLE-ROOK mechanic shirt, ribbed tank and work trousers. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/MU-AXLE-ROOK/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.2275
kit=garment.Component('Rook')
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
        if key=='Shop':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Shop',[(107,0,-5,46,46),(125,0,-3,63,58),(146,0,-2,99,72),(160,0,-1,114,78),(189,0,-1,114,89),(218,0,0,105,92),(254,0,0,101,87),(281,0,3,96,80),(311,0,2,103,80),(324,0,1,100,76),(339,0,1,91,69)],4,.8,3)
draft('Tank',[(138,0,-2,63,51),(155,0,-1,94,67),(179,0,-1,101,79),(205,0,1,99,84),(233,0,1,95,81),(265,0,2,89,76),(300,0,3,87,71),(332,0,3,86,68)],4,.3,2)
draft('Pants',[(337,46,0,46,61),(361,49,0,51,64),(397,55,-1,58,72),(425,59,-3,62,77),(450,62,-2,63,77),(492,67,0,63,72),(544,74,4,62,69),(580,81,5,61,66),(610,85,-4,56,61),(638,91,-11,62,65),(657,95,-15,60,58),(676,98,-15,51,51),(685,99,-15,36,39)],2,.55,2)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==12
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#262325' if 'Tank' in name else '#BF5523')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('MU-AXLE-ROOK   /   Rook mechanic outfit     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))




