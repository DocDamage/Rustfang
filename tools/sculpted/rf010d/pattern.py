"""RF010D buffalo check shirt and waterproof waders. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/RF010D/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.204
kit=garment.Component('Water mains')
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
draft('Shirt',[(157,0,-5,35,33),(169,0,-6,56,47),(181,0,-4,81,58),(195,0,-4,99,69),(218,0,-1,96,76),(239,0,4,89,79),(259,0,8,85,78),(284,0,10,81,74),(323,0,9,73,64)],4,.7,3)
draft('Bib',[(251,0,9,91,86),(272,0,12,90,85),(306,0,14,84,80),(333,0,12,81,81),(349,0,6,86,86),(368,0,2,99,90),(393,0,-3,109,93),(421,0,-7,117,96),(442,0,-8,120,92),(458,0,-7,109,81),(474,0,-5,52,58)],4,.6,2)
draft('Sleeve',[(187,91,-4,8,19),(202,95,-5,15,33),(225,101,-6,20,39),(258,109,-7,24,41),(281,113,-8,28,39),(305,118,-6,30,37),(321,123,-3,29,33),(337,126,1,26,28)],2,.7,2)
draft('Pants',[(402,54,-6,54,76),(439,59,-7,60,85),(468,61,-4,60,81),(499,62,-1,59,77),(528,64,1,57,74),(556,66,4,58,73),(577,69,2,60,68),(601,72,-3,54,60),(624,74,-9,51,59),(645,76,-14,54,59),(671,78,-16,48,55),(688,79,-16,45,49),(702,80,-16,35,39)],2,.35,3)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==16
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#B55024' if 'Shirt' in name or 'Sleeve' in name else '#364942')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('RF010D   /   Water mains uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))



