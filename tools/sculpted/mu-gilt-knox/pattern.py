"""Draft MU-GILT-KNOX's varsity jacket, tee and denim trousers from his elevations in live-action.png.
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
out=Path('art/pedestrians/MU-GILT-KNOX/pattern')
out.mkdir(exist_ok=True,parents=True)
cm=.198312236
uniform=pyg.Component('Knox')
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



draft('Bomber',[(135,0,-4,55,59),(145,0,-4,81,65),(159,0,-3,110,72),(176,0,-3,132,83),(194,0,-1,144,93),(229,0,0,135,102),(270,0,2,125,108),(320,0,3,120,115),(365,0,6,126,120),(397,0,5,133,124),(412,0,4,132,122),(421,0,4,126,121),(453,0,5,126,121)],.91,lambda y:np.interp(y,[135,159,190,243,340,451],[49,44,37,41,52,64]),6,.56)
draft('Tee',[(139,0,-3,51,51),(157,0,-3,74,60),(193,0,-1,124,82),(235,0,0,120,92),(285,0,2,114,101),(342,0,4,116,108),(402,0,5,122,116),(437,0,3,119,113),(463,0,2,119,109)],.94,None,4,.24)
draft('Sleeve',[(186,131,-1,6,13),(202,133,-1,14,33),(227,136,0,25,51),(267,141,3,36,62),(313,148,10,42,64),(352,153,21,42,60),(384,159,34,45,53),(409,158,44,45,49),(424,156,51,41,46),(431,154,56,30,35),(463,152,69,27,30)],.94,None,3,.27)
draft('Trouser',[(429,59,-2,60,93),(471,63,-1,67,99),(535,69,-3,73,98),(592,73,-4,72,92),(650,81,1,72,88),(691,88,6,74,85),(730,88,4,68,83),(770,91,1,75,80),(789,94,0,74,78),(810,94,-2,60,70),(834,95,-3,66,72),(855,96,-4,56,63),(881,97,-4,42,53)],.88,None,2,.4)
spec=uniform.assembly().pattern
assert len(spec['panels'])==16 and len(spec['stitches'])>38
(out/'knox.json').write_text(json.dumps({'pattern':spec,'units':cm,'blocks':metadata},indent=1,default=lambda a:a.tolist()))
fig,axes=plt.subplots(2,2,figsize=(12,9))
for ax,(key,block) in zip(axes.ravel(),metadata.items()):
    dx=0
    for piece in block['pieces']:
        p=spec['panels'][piece];v=np.array(p['vertices']);v[:,0]+=dx
        ax.fill(*v.T,color='#8A3343' if key in ('Bomber','Sleeve') else '#564F54',edgecolor='#313338')
        for join in spec['stitches']:
            for ref in join[:2]:
                if ref['panel']==piece:
                    line=v[p['edges'][ref['edge']]['endpoints']]
                    ax.plot(*line.T,color='#f27c37',lw=2)
        ax.text(v[:,0].mean(),-6,piece[len(key)+1:],ha='center',fontsize=8)
        dx=v[:,0].max()+5
    ax.axis('equal');ax.set_title(key,loc='left');ax.set_ylabel('cm');ax.set_xticks([])
    for border in ax.spines.values():border.set_visible(False)

fig.suptitle('MU-GILT-KNOX   /   GarmentCode   /   Matched seams in orange')
fig.tight_layout();fig.savefig(out/'pattern.png',dpi=140)
print(len(spec['panels']),len(spec['stitches']))


