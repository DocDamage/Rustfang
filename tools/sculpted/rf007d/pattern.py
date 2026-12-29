"""RF007D garden flannel and denim overalls. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/RF007D/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.205
kit=garment.Component('Parks')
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
        if key=='Shirt':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Shirt',[(139,0,0,41,46),(154,0,0,67,63),(173,0,0,104,76),(201,0,1,118,85),(229,0,5,115,91),(265,0,9,107,98),(300,0,18,105,97),(336,0,26,107,89),(365,0,20,104,85)],4,1,3)
draft('Bib',[(225,0,8,118,96),(256,0,11,115,102),(293,0,17,110,105),(332,0,23,111,102),(363,0,21,111,96),(378,0,18,110,94)],4,.5,2)
draft('Sleeve',[(183,114,-6,5,20),(199,117,-5,17,34),(228,124,-3,25,44),(262,133,-5,28,46),(289,141,-7,31,43),(313,146,-6,34,40),(339,150,-3,32,37)],2,.5,2)
draft('Pants',[(379,54,16,54,82),(409,55,13,59,93),(449,57,9,60,96),(484,59,5,58,89),(526,61,1,57,84),(563,63,-2,57,76),(591,65,1,51,71),(620,66,3,49,67),(654,68,-10,51,62),(680,69,-15,53,58),(698,70,-16,50,52),(712,71,-16,41,45)],2,.55,3)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==16
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#545537' if 'Shirt' in name or 'Sleeve' in name else '#3F5673')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('RF007D   /   Parks uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))


