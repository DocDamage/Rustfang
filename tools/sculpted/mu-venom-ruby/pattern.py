"""Draft Ruby's cut leather and denim panels with GarmentCode."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


CM=184/842
OUT=Path('art/pedestrians/MU-VENOM-RUBY/pattern')
OUT.mkdir(exist_ok=True,parents=True)
garment=pg.Component('Ruby | fitted leather vest and ripped denim')
fit={}


def panel(name,points):
    shape=pg.Panel(name)
    shape.edges=pg.EdgeSeqFactory.from_verts(*map(list,points),loop=True)
    garment.subs.append(shape)
    return shape


def seam(a,i,b,j):
    garment.stitching_rules.append((pg.Interface(a,a.edges[i]),pg.Interface(b,b.edges[j])))


def grading(rows,power,arc):
    circle=np.linspace(0,arc,128)
    profile=np.stack([np.sin(circle)**power,np.cos(circle)**power],axis=-1)
    return [[y,x,d,r/w,np.linalg.norm(np.diff(profile*[w,r],axis=0),axis=-1).sum()/w]
            for y,x,d,w,r in rows]


def pants(name,rows,power):
    names=[]
    grades=grading(rows,power,np.pi/2)
    for side in ('left','right'):
        contour=[[CM*row[3]*grade[4]*2,CM*(rows[-1][0]-row[0])] for row,grade in zip(rows,grades)]
        front=panel(f'{name} {side} front',[[0,contour[0][1]],*contour,[0,0]])
        back=panel(f'{name} {side} back',[[0,contour[0][1]],*contour,[0,0]])
        for i in range(1,len(contour)):
            seam(front,i,back,i)
        seam(front,-1,back,-1)
        names.extend((front.name,back.name))
    fit[name]={'names':names,'records':grades,'power':power}


vest_names=[]
for side in ('left','right'):
    front=panel('Vest front '+side,[[2.5,0],[1.2,9],[4,21],[4.7,29],[8.7,34.4],[13.9,34.4],
               [15.9,29.1],[16.2,19.6],[16.9,13.1],[15.6,5.9],[14.2,0]])
    back=panel('Vest back '+side,[[0,0],[0,16],[0,34.1],[4.1,34.4],[9.3,34.4],
               [11.3,29.1],[11.6,19.6],[12.3,13.1],[11.0,5.9],[9.6,0]])
    seam(front,4,back,3)
    for ix in (7,8,9):
        seam(front,ix,back,ix-1)
    collar=panel('Folded collar '+side,[[0,0],[6.3,.4],[8.8,4.1],[3.3,9.8],[-.7,6]])
    seam(front,3,collar,0)
    vest_names.extend((front.name,back.name,collar.name))

fit['Vest']={
    'names':vest_names,
    'opening':[[154,.49],[166,.48],[186,.53],[205,.44],[228,.31],
               [253,.28],[278,.28],[302,.30],[321,.33]],
    'armhole':[[0,154],[.61,151],[.94,171],[1.19,199],[1.53,215],
               [1.79,209],[2.17,180],[2.57,168],[3.15,162]],
}
pants('Denim waist',[
    (335,0,-11,65.5,43),(348,0,-12,69,46),(367,0,-14,75,51),
    (390,0,-15,83,56),(409,0,-13,85,54),(427,0,-10,82,48),
],.87)
pants('Tapered denim leg',[
    (392,41,-13,45,50),(419,44,-10,44,51),(438,47,-7,42,50),
    (462,50,-4,39,45),(490,54,-2,36,40),(520,58,0,34,37),
    (548,63,3,30,34),(575,67,4,29,31),(604,72,0,28,30),
    (631,77,-3,27.5,29),(655,81,-5,26,28),(678,85,-6,24,25),
    (703,90,-7,21.5,22),(732,95,-7,20,20),(755,97,-7,18,18),
    (770,98,-7,17.5,18),
],.91)
for name in ('left','right'):
    cuff=panel('Studded wrist cuff '+name,[[0,0],[14.78,0],[15.25,8.6],[.4,8.6]])
    seam(cuff,1,cuff,3)
    shaft=panel('Western boot shaft '+name,[[0,0],[22,0],[22.5,25],[19,21],
                 [13.5,18],[7.9,21],[-.5,25]])
    seam(shaft,1,shaft,-1)

spec=garment.assembly().pattern
(OUT/'stagewear.json').write_text(json.dumps({'pattern':spec,'fit':fit,'cm':CM},
    indent=2,default=lambda x:x.tolist()),encoding='utf-8')

fig,axes=plt.subplots(1,3,figsize=(12,6),layout='constrained')
for ax,(label,sloper) in zip(axes,fit.items()):
    offset=0
    for name in sloper['names'][:2]:
        p=spec['panels'][name]
        points=np.array(p['vertices'],dtype=float)
        points += (offset-points[:,0].min(),-points[:,1].min())
        ax.fill(*points.T,facecolor='#6b4559' if label=='Vest' else '#5f5553',edgecolor='#302529')
        for stitch in spec['stitches']:
            for end in stitch[:2]:
                if end['panel']==name:
                    ax.plot(*points[p['edges'][end['edge']]['endpoints']].T,c='#bb9353',lw=.8)
        offset=points[:,0].max()+3
    ax.set(title=label,ylabel='cm',aspect='equal',xticks=[])
fig.suptitle('MU-VENOM-RUBY  /  GarmentCode stagewear')
fig.savefig(OUT/'pattern.png',dpi=145)
print(f'Ruby: {len(spec["panels"])} GarmentCode panels, {len(spec["stitches"])} seams')
