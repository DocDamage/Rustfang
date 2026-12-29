"""Draft RF008B's safety vest, fleece and work pants from his elevations in live-action.png.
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
out=Path('art/pedestrians/RF008B/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.202
uniform=pyg.Component('Cleaner')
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


draft('Vest',[(178,0,-6,41,43),(188,0,-5,63,50),(199,0,-4,82,58),(234,0,2,81,73),(265,0,9,82,78),(286,0,9,79,78),(311,0,8,78,75),(340,0,7,86,80),(374,0,5,94,86),(404,0,1,102,88),(438,0,-1,104,87)],.88,lambda y:np.interp(y,[178,206,246,287,406,438],[39,34,19,5,5,10]),6,.2)
draft('Fleece',[(170,0,-6,39,37),(192,0,-5,73,50),(211,0,-3,80,60),(262,0,7,77,72),(292,0,8,74,70),(315,0,7,74,69),(357,0,3,82,73),(405,0,-2,93,79),(443,0,-4,98,80)],.92,lambda y:np.interp(y,[170,191,221],[33,22,0]),4,.2)
draft('Sleeve',[(201,78,-5,6,10),(215,82,-5,17,27),(246,90,-4,25,38),(272,96,-3,30,39),(294,100,-3,30,38),(313,108,0,33,38),(338,118,4,33,38),(355,124,8,32,36),(373,130,11,31,33),(387,133,14,24,27)],.95,None,3,.31)
draft('Trouser',[(412,44,-2,44,65),(446,48,-5,51,73),(480,51,-7,53,73),(521,55,-5,51,69),(585,60,0,49,64),(632,63,3,45,56),(662,67,1,46,56),(714,72,-1,43,52),(749,75,-1,44,51),(777,77,0,45,51),(790,78,1,38,43),(801,78,1,34,39)],.90,None,2,.31)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>38
(out/'cleaner.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#924B64' if key in ('Fleece','Sleeve') else '#DAD532',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)

fig.suptitle('RF008B   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


