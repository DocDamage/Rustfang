"""Draft Tizzy's shredded jersey and stretch stage leggings in GarmentCode."""

import json
from math import pi
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


CM = 192/(835-16)
OUT = Path('art/pedestrians/MU-SUGAR-TIZZY/pattern')
OUT.mkdir(exist_ok=True,parents=True)
garment = pg.Component('Tizzy | torn jersey and leopard stage leggings')
fit = {}


def panel(name,points):
    shape = pg.Panel(name)
    shape.edges = pg.EdgeSeqFactory.from_verts(*map(list,points),loop=True)
    garment.subs.append(shape)
    return shape


def join(a,ai,b,bi):
    garment.stitching_rules.append((pg.Interface(a,a.edges[ai]),pg.Interface(b,b.edges[bi])))


def sloper(name,rows,exponent,upper=False):
    a = np.linspace(0,pi/2,96)
    arc = np.stack([np.sin(a)**exponent,np.cos(a)**exponent],axis=-1)
    graded = []
    pattern = []
    for y,x,d,w,r in rows:
        stitch = np.linalg.norm(np.diff(arc*[w,r],axis=0),axis=1).sum()
        graded.append([y,x,d,r/w,stitch/w])
        pattern.append([stitch*CM*(1 if upper else 2),(rows[-1][0]-y)*CM])
    names = []
    for side in ('L','R'):
        front = panel(name+' '+side+' front',[[0,pattern[0][1]],*pattern,[0,0]])
        rear = panel(name+' '+side+' rear',[[0,pattern[0][1]],*pattern,[0,0]])
        for edge in range(1,len(rows)):
            if name=='Torn tank' and edge<5:
                continue
            join(front,edge,rear,edge)
        if name=='Torn tank':
            join(front,0,rear,0)
        if not upper:
            join(front,-1,rear,-1)
        names += [front.name,rear.name]
    fit[name] = {'names':names,'records':graded,'exponent':exponent,'upper':upper}


sloper('Torn tank',[
    (140,0,-8,43,39),(153,0,-7,68,51),(169,0,-6,85,61),(192,0,-3,91,61),
    (214,0,-1,85,58),(238,0,-3,79,51),(269,0,-5,71.5,47.3),
    (303,0,-5,68,47.5),(333,0,-7,71,48.7),(366,0,-9,78.5,52),
    (398,0,-9,77,52.5),
],.91,True)
sloper('Leopard yoke',[
    (347,0,-8,67,45),(365,0,-10,76,51),(381,0,-11,83,57),
    (396,0,-9,88,57),(411,0,-8,89,55),(426,0,-6,89,53),
    (447,0,-4,88,51),(474,0,-1,86,46),
],.86,True)
sloper('Leopard leg',[
    (395,43,-8,42,49),(419,46,-7,43,54),(443,48,-4,42,51),
    (470,50,-1,39,47),(496,55,3,36,42),(523,62,7,33,37),
    (549,67,9,31,30),(574,70,9,28,28),(602,74,3,27,29),
    (632,77,-5,30,32),(657,82,-10,30,34),(683,86,-9,26,29),
    (710,90,-7,21,23),(737,94,-5,17,17.5),(759,97,-4,16,16.6),
],.91)

cuffs = [panel('Rib-knit wrist lining '+s,[[0,0],[21.2,0],[20.2,10],[0,10]]) for s in ('L','R')]
for cuff in cuffs:
    join(cuff,1,cuff,3)
bandana = panel('Arm bandana',[[0,0],[19,0],[40,2],[54,7],[55,12],[18,7],[0,5]])
out = garment.assembly().pattern
(OUT/'stagewear.json').write_text(json.dumps({'pattern':out,'fit':fit,'cm':CM},
                                           indent=2,default=lambda x:x.tolist()),encoding='utf-8')

fig, axes = plt.subplots(1,3,figsize=(12,6),layout='constrained')
for axis,(name,item) in zip(axes,fit.items()):
    offset = 0
    for panel_name in item['names'][:2]:
        piece = out['panels'][panel_name]
        xy = np.asarray(piece['vertices'],float)
        xy += (offset-xy[:,0].min(),-xy[:,1].min())
        axis.fill(*xy.T,facecolor='#e3b839' if name=='Torn tank' else '#c94666',edgecolor='#29231c')
        for seam in out['stitches']:
            for endpoint in seam[:2]:
                if endpoint['panel']==panel_name:
                    edge = piece['edges'][endpoint['edge']]['endpoints']
                    axis.plot(*xy[edge].T,color='#623a28',linewidth=.9)
        offset = xy[:,0].max()+4
    axis.set(title=name,ylabel='cm',aspect='equal',xticks=[])
fig.suptitle('MU-SUGAR-TIZZY   /   GarmentCode stagewear')
fig.savefig(OUT/'pattern.png',dpi=145)
print('Tizzy:',len(out['panels']),'GarmentCode panels;',len(out['stitches']),'seams')
