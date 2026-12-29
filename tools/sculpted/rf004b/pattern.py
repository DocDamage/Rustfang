"""Draft RF004B's four garments from his elevations in live-action.png.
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
out=Path('art/pedestrians/RF004B/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.205
uniform=pyg.Component('TrafficOfficer')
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
draft('Vest',[(162,0,-4,38,46),(177,0,-2,77,58),(188,0,-2,90,65),(216,0,0,88,67),(250,0,2,83,70),(273,0,3,82,72),(310,0,4,81,71),(334,0,3,84,72),(369,0,1,87,74),(405,0,0,91,76),(433,0,0,93,77)],.87,lambda y:max(3.3,38-.38*(y-155)),5,.57)
draft('Shirt',[(153,0,-2,32,34),(179,0,-1,68,47),(197,0,0,92,59),(236,0,0,86,62),(263,0,1,82,63),(302,0,1,76,65),(364,0,1,77,60),(404,0,0,80,60)],.92,None,4,.22)
draft('Sleeve',[(191,89,-3,5,13),(209,95,-2,14,24),(230,98,-2,20,32),(257,106,-1,25,34),(289,115,0,27,34),(322,125,1,29,32),(345,132,2,27,32),(372,141,4,29,31),(398,147,9,24,28),(416,152,12,20,24),(426,154,15,17,20)],.95,None,3,.28)
draft('Trouser',[(409,41,0,45,56),(452,46,-2,48,62),(494,50,-2,50,61),(540,55,2,47,54),(581,58,4,45,51),(615,61,3,43,47),(665,69,0,40,46),(709,75,-1,37,42),(755,81,0,34,41),(788,85,1,35,43),(813,86,1,31,39),(828,87,1,30,39)],.9,None,2,.35)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>40
(out/'officer.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#c4d329' if key=='Vest' else '#303445',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)
fig.suptitle('RF004B   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))
