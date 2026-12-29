"""RF009D arc coveralls. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/RF009D/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.217
kit=garment.Component('Power lineworker')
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
        if key=='Coat':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Coat',[(148,0,0,31,33),(159,0,-2,54,50),(172,0,-4,83,55),(183,0,-5,96,58),(204,0,-4,88,64),(226,0,-2,79,64),(264,0,-1,72,60),(298,0,2,68,55),(317,0,2,71,56),(331,0,1,64,52),(355,0,1,62,52)],4,1,3)
draft('Sleeve',[(176,89,-6,6,14),(195,93,-6,15,30),(221,98,-6,19,36),(249,101,-7,23,36),(278,105,-8,26,35),(299,109,-7,27,34),(310,113,-5,29,33),(324,116,0,27,30),(340,118,4,24,26)],2,.8,2)
draft('Pants',[(367,33,0,33,48),(393,37,-2,39,53),(418,41,-3,43,60),(443,45,-3,44,59),(473,48,0,44,56),(514,53,1,43,52),(555,58,2,42,51),(593,62,4,38,49),(624,66,1,35,44),(657,70,-9,36,42),(690,74,-18,38,44),(721,77,-18,39,44),(745,79,-16,35,40),(763,80,-14,32,35),(772,81,-14,24,31)],2,.7,2)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==12
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#DB6823' if 'Coat' in name or 'Sleeve' in name else '#B85224')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('RF009D   /   Power lineworker uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))


