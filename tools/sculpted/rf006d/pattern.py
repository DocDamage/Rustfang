"""RF006D hooded sweatshirt, vest and cargo trousers. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/RF006D/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.22
kit=garment.Component('Road crew')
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
        if key=='Sweat':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Sweat',[(147,0,0,31,35),(159,0,0,59,51),(181,0,0,94,66),(205,0,0,89,70),(250,0,0,78,72),(300,0,0,75,70),(360,0,0,82,71),(397,0,0,88,72),(411,0,0,87,69)],4,1,3)
draft('Vest',[(160,0,-1,57,56),(174,0,0,91,69),(200,0,1,95,78),(250,0,2,85,78),(300,0,1,83,76),(345,0,0,89,79),(397,0,1,94,80)],4,.6,3)
draft('Sleeve',[(179,89,-4,5,14),(200,96,-6,16,34),(236,108,-9,20,40),(270,113,-12,24,41),(289,116,-13,28,41),(305,122,-11,29,36),(321,125,-7,29,32),(342,128,0,24,27)],2,.8,2)
draft('Pants',[(412,42,1,42,61),(455,47,1,48,68),(507,53,-2,48,64),(550,57,-1,44,60),(587,63,3,39,54),(620,68,4,36,50),(665,72,-7,38,48),(696,78,-16,34,45),(730,82,-20,37,44),(748,83,-20,35,41),(772,85,-18,26,34)],2,.5,2)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==16
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#542D39' if 'Sweat' in name else '#D9E147' if 'Vest' in name else '#252B41')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('RF006D   /   Road crew uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))

