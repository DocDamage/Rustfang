"""Draft MU-AXLE-GRIMM's duster and distressed denim from his elevations in live-action.png.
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
out=Path('art/pedestrians/MU-AXLE-GRIMM/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.198567042
uniform=pyg.Component('Grimm')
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
    if not paired and name!='Tail':sew('LBack','RBack',-1)
    metadata[name]=dict(fields=fields,hem=rows[-1][0],power=exponent,pieces=[p.name for p in panels.values()],ease=ease)



draft('Coat',[(138,0,-6,41,46),(150,0,-6,60,52),(163,0,-5,95,58),(176,0,-5,112,62),(213,0,-3,99,69),(246,0,-2,94,70),(284,0,-1,91,67),(328,0,-1,90,66),(359,0,-1,91,69),(380,0,-1,96,73)],.88,lambda y:np.interp(y,[138,180,222,260,380],[40,36,26,29,50]),5,.3)
draft('Tail',[(367,0,-2,94,73),(403,0,-2,101,80),(454,0,-2,110,87),(518,0,-3,120,89),(584,0,-2,133,93),(658,0,-2,147,98),(725,0,-2,160,104),(783,0,-2,170,106)],.94,lambda y:np.interp(y,[367,454,570,783],[47,61,77,110]),0,.27)
draft('Tank',[(148,0,-4,40,36),(165,0,-5,73,52),(184,0,-4,95,56),(222,0,-2,91,63),(249,0,-2,85,64),(282,0,-1,81,58),(334,0,-1,79,61),(377,0,-1,78,60)],.93,None,5,.2)
draft('Trouser',[(363,39,-3,39,61),(401,42,-4,44,68),(455,47,-5,46,65),(514,53,-4,44,61),(563,57,-1,42,56),(607,61,2,40,51),(635,64,4,40,48),(691,71,3,40,49),(759,80,0,39,45),(800,86,-1,38,43),(829,88,-2,36,44),(861,89,-2,29,39)],.89,None,2,.28)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>38
(out/'grimm.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#504440' if key in ('Coat','Tail') else '#605D5B',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)

fig.suptitle('MU-AXLE-GRIMM   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


