"""Draft RF006B's four garments from his elevations in live-action.png.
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
out=Path('art/pedestrians/RF006B/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.216
uniform=pyg.Component('RoadCrew')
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
draft('Blouson',[(167,0,-9,62,50),(185,0,-9,84,62),(210,0,-5,122,83),(236,0,-1,121,93),(267,0,4,111,100),(300,0,8,102,100),(329,0,10,104,103),(367,0,11,114,105),(393,0,7,117,107),(418,0,5,119,108),(426,0,4,116,107),(451,0,3,117,102)],.91,lambda y:np.interp(y,[167,193,221,256,300,451],[48,42,25,6,6,11]),4,.63)
draft('Tee',[(169,0,-4,53,50),(191,0,-3,78,61),(223,0,0,107,81),(260,0,1,101,91),(295,0,3,98,91),(339,0,7,96,93),(390,0,5,98,96),(442,0,1,103,94)],.93,None,3,.21)
draft('Sleeve',[(205,114,-5,7,10),(222,118,-4,19,32),(254,130,1,29,48),(283,138,3,32,51),(310,144,5,36,50),(326,149,5,38,48),(348,153,6,39,46),(372,159,10,38,43),(389,161,11,35,38),(410,162,13,32,34)],.95,None,3,.4)
draft('Trouser',[(425,55,-1,56,78),(467,58,-2,60,77),(509,59,-1,60,78),(567,65,1,57,72),(608,70,1,54,65),(634,73,2,50,62),(667,78,1,50,59),(704,82,0,48,56),(723,88,0,43,52),(741,90,0,48,55),(765,89,1,42,48),(775,89,0,37,45)],.89,None,2,.38)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>40
(out/'road-crew.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#E96B15' if key in ('Blouson','Sleeve') else '#B28B68',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)
fig.suptitle('RF006B   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


