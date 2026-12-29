"""Draft RF005A's four garments from his elevations in live-action.png.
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
out=Path('art/pedestrians/RF005A/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.202
uniform=pyg.Component('Sanitation')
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
draft('Shell',[(146,0,-10,62,66),(162,0,-7,96,76),(184,0,-5,126,88),(216,0,-1,124,92),(254,0,4,118,94),(282,0,6,114,98),(326,0,7,119,102),(372,0,8,126,107),(417,0,6,130,109),(455,0,4,129,104),(463,0,4,127,103)],.90,lambda y:np.interp(y,[146,180,213,251,321,455],[56,52,40,31,30,34]),5,.72)
draft('Hoodie',[(138,0,-12,40,40),(159,0,-11,78,63),(198,0,-3,119,80),(256,0,3,109,83),(298,0,5,107,88),(344,0,7,114,94),(388,0,6,116,101),(415,0,6,110,97),(430,0,2,107,93)],.92,None,3,.36)
draft('Sleeve',[(183,110,-6,8,19),(202,115,-3,20,36),(227,124,-2,30,43),(265,135,1,36,48),(300,147,3,38,48),(324,154,5,41,47),(345,161,10,39,46),(370,165,14,37,43),(399,171,17,36,40),(416,174,20,32,34),(428,176,23,28,31)],.95,None,3,.48)
draft('Trouser',[(410,55,0,60,76),(453,58,0,63,79),(499,61,1,63,78),(555,68,1,65,76),(601,73,1,60,70),(642,78,3,51,65),(681,85,3,52,63),(707,90,0,53,59),(742,96,0,50,56),(765,97,-1,51,56),(790,98,0,44,51),(809,99,1,39,46)],.92,None,2,.51)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>40
(out/'sanitation.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#656438' if key=='Shell' else '#31372A',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)
fig.suptitle('RF005A   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))

