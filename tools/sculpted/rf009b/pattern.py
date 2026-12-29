"""Draft RF009B's FR suit from his elevations in live-action.png.
GarmentCode seam and cut geometry is the source of Blender panel circumferences.
"""
from pathlib import Path
import json,sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg
out=Path('art/pedestrians/RF009B/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.214
uniform=pyg.Component('Climber')
metadata={}
def draft(name,rows,exponent,opening,armhole,ease):
    paired=name in ['Sleeve','Trouser']
    fields=[]
    points=[]
    for y,x,d,w,f in rows:
        gap=opening(y) if opening else 0
        a=np.linspace(np.arcsin((gap/w)**(1/exponent)),np.pi,1025)
        x0=np.sin(a)**exponent;d0=f/w*np.sign(np.cos(a))*abs(np.cos(a))**exponent
        length=np.hypot(np.diff(x0),np.diff(d0)).sum()
        fields.append([x,d,f/w,length,a[0]])
        points.append([(length*w*cm+ease)/(1 if paired else 2),(rows[-1][0]-y)*cm])
    panels={}
    for side in ['L','R']:
        for face in ['Front','Back']:
            p=pyg.Panel(name+'_'+side+'_'+face)
            points2=[[0,0],*points[::-1],[0,points[0][1]]]
            p.edges=pyg.EdgeSeqFactory.from_verts(*[v.copy() for v in points2],loop=True)
            uniform.subs.append(p)
            panels[side+face]=p
    def sew(a,b,i):
        p,q=panels[a],panels[b]
        assert abs(p.edges[i].length()-q.edges[i].length())<1e-4
        uniform.stitching_rules.append((pyg.Interface(p,p.edges[i]),pyg.Interface(q,q.edges[i])))
    for side in 'LR':
        for i in range(1,len(rows)-armhole):sew(side+'Front',side+'Back',i)
        if paired:sew(side+'Front',side+'Back',-1)
    if not paired:sew('LBack','RBack',-1)
    metadata[name]=dict(fields=fields,hem=rows[-1][0],power=exponent,pieces=[p.name for p in panels.values()],ease=ease)



draft('Jacket',[(153,0,-3,52,42),(165,0,-3,84,54),(188,0,-3,117,67),(226,0,0,110,76),(260,0,3,100,81),(286,0,4,98,83),(315,0,6,103,84),(331,0,6,101,83),(353,0,4,93,77),(375,0,2,92,77),(394,0,1,93,77)],.9,lambda y:np.interp(y,[153,177,206],[39,21,0]),4,.3)
draft('Pelvis',[(353,0,1,91,74),(384,0,1,96,77),(414,0,-2,103,78),(440,0,-2,102,76),(461,0,0,84,64),(474,0,0,30,48)],.9,None,0,.18)
draft('Sleeve',[(180,102,-4,6,13),(196,106,-3,16,29),(219,112,-3,25,40),(259,122,0,34,48),(290,132,0,37,46),(318,143,2,36,43),(350,154,6,36,43),(371,163,7,37,40),(388,168,11,33,36),(409,171,13,29,32),(420,172,15,25,27)],.95,None,3,.37)
draft('Trouser',[(396,49,-2,47,64),(431,52,-3,54,70),(469,56,-2,57,71),(509,59,-1,57,69),(561,63,0,55,66),(604,68,1,49,61),(637,74,5,49,57),(664,79,3,45,54),(703,86,0,46,52),(727,88,0,45,49),(740,89,0,43,47),(760,90,0,32,39)],.9,None,3,.35)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>38
(out/'climber.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#677497' if key in ('Jacket','Sleeve') else '#8291B2',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)

fig.suptitle('RF009B   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


