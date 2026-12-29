"""Draft RF010B's fleece and bib waders from his elevations in live-action.png.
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
out=Path('art/pedestrians/RF010B/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.196
uniform=pyg.Component('Water')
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



draft('Sweater',[(168,0,-5,41,42),(180,0,-5,66,49),(195,0,-4,99,56),(220,0,0,94,65),(251,0,6,85,72),(277,0,5,81,76),(298,0,1,76,69),(326,0,-1,70,63),(354,0,0,68,57)],.96,None,3,.2)
draft('Bib',[(239,0,5,88,80),(259,0,5,89,87),(285,0,5,86,83),(311,0,2,83,77),(323,0,1,82,74),(338,0,0,78,69),(350,0,0,77,68)],.84,None,3,.33)
draft('Waist',[(331,0,0,73,67),(348,0,0,76,67),(373,0,0,92,74),(409,0,-2,106,82),(440,0,-6,114,87),(462,0,-7,106,83),(487,0,-8,72,66),(500,0,-6,29,39)],.95,None,0,.23)
draft('Sleeve',[(192,88,-4,7,13),(210,98,-5,18,30),(235,104,-4,24,38),(261,110,-3,28,41),(277,112,-1,30,36),(299,115,1,35,38),(322,122,7,34,39),(338,124,8,35,36),(350,129,10,25,28)],.96,None,3,.19)
draft('Trouser',[(414,53,-2,51,67),(451,57,-4,61,76),(480,60,-5,62,78),(521,62,-4,61,77),(564,66,-1,59,73),(600,73,0,57,66),(630,79,4,59,65),(657,83,1,55,60),(681,86,-2,54,60),(698,88,-3,44,51),(709,90,-3,46,52),(726,91,-2,36,40)],.89,None,3,.36)
spec=uniform.assembly().pattern
assert len(spec['panels'])==20 and len(spec['stitches'])>38
(out/'water.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(3,2,figsize=(12,12))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#547B80' if key in ('Sweater','Sleeve') else '#686572',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)

axes[-1,-1].axis("off")
fig.suptitle('RF010B   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


