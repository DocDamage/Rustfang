"""RF004D fitted vest, sleeves, cargo legs. Image measurements in pixels."""
import sys,json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as garment

out=Path('art/pedestrians/RF004D/pattern')
out.mkdir(exist_ok=True,parents=True)
scale=.206
kit=garment.Component('TrafficAgent')
sections={}
# Front and rear yoke taper into separate shoulders. Two front panels
# share the lower zip line. Sleeve caps and crotch are left open.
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
        if key=='Vest':sew(panels[1],panels[3],-1)
        elif key=='Sleeve':sew(panels[0],panels[1],-1)
        sections[key+label]=dict(names=[p.name for p in panels],hem=rows[-1][0],meta=meta)
draft('Vest',[(175,0,-7,52,43),(188,0,-6,81,57),(199,0,-3,104,65),(227,0,0,103,78),(256,0,4,99,89),(302,0,9,98,94),(338,0,12,103,96),(367,0,13,105,97),(396,0,15,109,99),(438,0,17,115,101),(453,0,17,114,100)],4,1.1,3)
draft('Sleeve',[(200,101,-2,4,11),(211,104,-4,14,33),(229,111,-7,21,48),(249,116,-7,26,56),(276,123,-8,33,58),(305,133,-8,36,54),(327,136,-7,36,50)],2,.4,2)
draft('Pants',[(403,52,3,50,75),(444,55,4,57,85),(481,57,6,60,83),(529,60,8,58,74),(599,69,7,53,65),(640,75,1,48,58),(699,83,-4,48,55),(751,90,-13,46,54),(779,94,-17,42,53),(803,96,-17,44,52),(832,101,-16,35,44)],2,.68,2)
spec=kit.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in kit.subs}
assert len(spec['panels'])==12
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections,scale=scale),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(16,5))
left=0
for name,p in spec['panels'].items():
    pts=np.array(p['vertices']);pts[:,0]+=left
    ax.fill(*pts.T,color='#E27731' if 'Vest' in name else '#92A7C8' if 'Sleeve' in name else '#252B41')
    for stitch in spec['stitches']:
        for ref in stitch[:2]:
            if ref['panel']==name:ax.plot(*pts[p['edges'][ref['edge']]['endpoints']].T,color='#F0C755',lw=2)
    ax.text(pts[:,0].mean(),-4,name,ha='center',size=8)
    left=pts[:,0].max()+7
ax.set_title('RF004D   /   Traffic uniform     •     GarmentCode     /     Gold lines indicate sewn edges',loc='left')
ax.set_aspect('equal');ax.set_ylabel('Height (cm)');ax.set_xticks([])
fig.savefig(out/'pattern.png',dpi=120,bbox_inches='tight')
print('Panels',len(spec['panels']),'stitches',len(spec['stitches']))
