"""Draft RF007B's apron and work clothes from his elevations in live-action.png.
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
out=Path('art/pedestrians/RF007B/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.216
uniform=pyg.Component('Gardener')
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

draft('Shirt',[(157,0,-5,33,36),(171,0,-6,47,44),(193,0,-6,88,56),(228,0,-4,84,64),(273,0,-5,74,63),(311,0,-4,70,60),(336,0,-3,69,61),(349,0,-4,63,54),(368,0,-5,62,53)],.9,lambda y:np.interp(y,[157,195,212],[29,12,0]),3,.44)
draft('Sleeve',[(192,83,-6,5,11),(206,87,-6,12,25),(232,89,-5,20,37),(265,93,-5,24,37),(290,95,-5,25,34),(305,96,-4,26,33),(317,98,-3,23,30),(329,100,-2,25,30),(345,102,2,22,25)],.94,None,3,.46)
draft('Trouser',[(353,29,-3,30,42),(384,33,-6,34,51),(435,39,-7,41,56),(475,43,-6,41,56),(525,49,-6,40,53),(587,54,-2,42,51),(626,57,0,40,47),(662,61,0,37,42),(684,63,0,44,48),(700,65,0,38,43),(720,66,0,32,34),(726,66,0,25,29)],.88,None,2,.35)
for label,rows in [('Bib',[(220,70,76,.77),(249,79,77,.77),(289,78,74,.95),(327,78,74,1.31),(349,74,73,1.51)]),('Apron',[(348,67,65,1.6),(366,79,79,1.82),(399,91,87,1.96),(448,102,94,2.05),(495,106,94,2.08),(534,108,89,2.10),(574,110,87,2.11)])]:
    pts=[];fields=[]
    for y,w,d,a in rows:
        u=np.linspace(0,a,501)
        L=np.hypot(np.diff(np.sin(u)),np.diff(d/w*np.cos(u))).sum()
        fields.append([d/w,L,a]);pts.append([L*w*cm,(rows[-1][0]-y)*cm])
    panels=[]
    for side in 'LR':
        q=pyg.Panel(label+'_'+side)
        q.edges=pyg.EdgeSeqFactory.from_verts([0,0],*[v.copy() for v in pts[::-1]],[0,pts[0][1]],loop=True)
        uniform.subs.append(q);panels.append(q)
    uniform.stitching_rules.append(tuple(pyg.Interface(q,q.edges[-1]) for q in panels))
    metadata[label]=dict(fields=fields,hem=rows[-1][0],pieces=[q.name for q in panels])
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>38
(out/'gardener.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(3,2,figsize=(12,12))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#DBBC94' if key in ('Shirt','Sleeve') else '#797155',edgecolor='#313338')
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
fig.suptitle('RF007B   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


