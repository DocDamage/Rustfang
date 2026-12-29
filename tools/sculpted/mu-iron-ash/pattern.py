"""Draft Ash's waistcoat, slim trousers and red hangings in GarmentCode."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


CM = 182/(969-16)
OUT = Path('art/pedestrians/MU-IRON-ASH/pattern')
OUT.mkdir(exist_ok=True,parents=True)
garment = pg.Component('Ash | Iron Vesper stagewear')
measurements = {}


def panel(name, points):
    shape = pg.Panel(name)
    shape.edges = pg.EdgeSeqFactory.from_verts(*map(list,points),loop=True)
    garment.subs.append(shape)
    return shape


def join(a, ai, b, bi):
    garment.stitching_rules.append((pg.Interface(a,a.edges[ai]),pg.Interface(b,b.edges[bi])))


def draft(name, rows, exponent, tube=False):
    a = np.linspace(0,np.pi/2,96)
    arc = np.stack([np.sin(a)**exponent,np.cos(a)**exponent],axis=-1)
    points = []
    records = []
    for y,x,d,w,r in rows:
        spread = np.linalg.norm(np.diff(arc*[w,r],axis=0),axis=1).sum()*(2 if tube else 1)
        points.append([spread*CM,(rows[-1][0]-y)*CM])
        records.append([y,x,d,r/w,spread/w])
    names = []
    for side in ('L','R'):
        front = panel(name+' '+side+' front',[[0,points[0][1]],*points,[0,0]])
        rear = panel(name+' '+side+' rear',[[0,points[0][1]],*points,[0,0]])
        for i in range(1,len(rows)):
            if name=='Panelled waistcoat' and 1<i<6:
                continue
            join(front,i,rear,i)
        if tube:
            join(front,-1,rear,-1)
        names.extend((front,rear))
    if not tube:
        join(names[1],-1,names[3],-1)
    measurements[name] = {
        'names':[p.name for p in names], 'records':records, 'exponent':exponent,
    }


draft('Panelled waistcoat',[
    (169,0,-9,37,37),(180,0,-7,75,45),(194,0,-6,95,59),
    (211,0,-4,100,65),(235,0,-1,99,61),(261,0,0,95,57),
    (292,0,-2,86,53),(328,0,-2,80,49),(359,0,-2,82,51),(393,0,-4,85,54),
], .86)
draft('Trouser yoke',[
    (382,0,-3,78,51),(404,0,-3,89,57),(425,0,-4,94,61),
    (450,0,-5,95,61),(474,0,-5,96,58),(493,0,-4,91,49),
], .80)
draft('Slim trouser leg',[
    (420,48,-5,43,54),(445,49,-2,44,57),(469,51,-1,44,57),(492,54,0,43,52),
    (524,59,2,43,48),(556,63,2,41,46),(591,66,2,38,41),
    (626,69,3,36,38),(649,71,5,32,35),(681,73,-1,33,33),
    (709,74,-4,32,34),(738,77,-4,31,32),(763,79,-5,28,30),(782,81,-6,26,27),
], .87, True)

for side in ('L','R'):
    collar = panel('Folded neck facing '+side,[[0,0],[5.2,0],[7.1,11],[4.4,15],[0,13.5]])
    lapel = panel('Tapered lapel '+side,[[0,0],[2.2,0],[7.6,15.2],[5.2,20],[0,17]])
    strap = panel('Chest harness '+side,[[0,0],[4.1,0],[4.1,34],[0,32.4]])
    sash = panel('Scarlet drape '+side,[[0,0],[1.8,-1.5],[4.1,2.1],[6.0,0],[6.88,59],[0,59]])
    keeper = panel('Drape belt keeper '+side,[[0,0],[6.88,0],[6.88,3.7],[0,3.7]])
    pocket = panel('Rear welt '+side,[[0,0],[11.6,0],[12.3,3],[0,3]])
    backing = panel('Rear welt backing '+side,[[0,0],[11.6,0],[11.6,3.8],[0,3.8]])
    join(collar,3,lapel,3)
    join(lapel,4,strap,3)
    join(sash,4,keeper,0)
    join(pocket,0,backing,0)

data = garment.assembly().pattern
(OUT/'leatherwork.json').write_text(json.dumps({'pattern':data,'fit':measurements,'cm':CM},
                                                indent=2,default=lambda x:x.tolist()),encoding='utf-8')
fig, axes = plt.subplots(2,3,figsize=(13,8),layout='constrained')
for axis, names, title in zip(axes.flat,[
    ['Panelled waistcoat L front','Panelled waistcoat L rear'],
    ['Trouser yoke L front','Trouser yoke L rear'],['Slim trouser leg L front','Slim trouser leg L rear'],
    ['Folded neck facing L','Tapered lapel L'],['Chest harness L','Rear welt L'],
    ['Scarlet drape L','Scarlet drape R'],
],['Waistcoat','Trouser yoke','Trouser legs','Collar and lapel','Harness and pockets','Waist drapes']):
    offset = 0
    for name in names:
        piece = data['panels'][name]
        xy = np.asarray(piece['vertices'],float)
        xy += (offset-xy[:,0].min(),-xy[:,1].min())
        axis.fill(*xy.T,facecolor='#a63d48' if name.startswith('Scarlet') else '#514648',edgecolor='#252022')
        for seam in data['stitches']:
            for endpoint in seam[:2]:
                if endpoint['panel'] == name:
                    edge = piece['edges'][endpoint['edge']]['endpoints']
                    axis.plot(*xy[edge].T,color='#d8ad87',linewidth=1.1)
        offset = xy[:,0].max()+4
    axis.set(title=title,ylabel='cm',aspect='equal',xticks=[])
fig.suptitle('MU-IRON-ASH   /   GarmentCode stagewear')
fig.savefig(OUT/'pattern.png',dpi=145)
print(len(data['panels']),'panels;',len(data['stitches']),'seams')
