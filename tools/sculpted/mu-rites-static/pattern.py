"""Draft Static's moto vest, tank, jeans and asymmetric wrap in GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-RITES-STATIC/pattern')
OUT.mkdir(exist_ok=True,parents=True)
SCALE = 174/839
garment = pg.Component('Static / Last Rites FM')
fit = {
    'vest': [(141,0,-12,30,26),(152,0,-13,50,35),(166,0,-14,80,42),
             (190,0,-12,79,48),(218,0,-10,73,54),(241,0,-10,69,51),
             (268,0,-10,66,46),(303,0,-12,66,44)],
    'top': [(157,0,-12,41,31),(176,0,-10,60,41),(192,0,-9,73,45),
            (218,0,-9,70,51),(250,0,-10,64,44),(292,0,-12,61,39)],
    'seat': [(320,0,-12,52,35),(340,0,-12,60,42),(358,0,-15,66,47),
             (379,0,-15,74,53),(408,0,-10,77,49),(441,0,-9,76,42)],
    'leg': [(325,33,-9,22,33),(377,40,-10,34,47),(415,43,-10,35,44),
            (455,45,-10,32,41),(497,48,-6,28,35),(539,51,-2,25,32),
            (579,53,1,22,28),(615,56,-2,22,27),(657,58,-6,20,26),
            (678,59,-7,19,26)],
    'wrap': [
        {'name':'Upper folded wrap','arc':[.42,5.54],'top':355,'tails':[119,122,115,132,126],
         'gather':3.1,'flare':23},
        {'name':'Lower bias-cut tails','arc':[.40,5.85],'top':368,'tails':[93,268,257,222,159],
         'gather':5.5,'flare':26},
    ]
}
swatches = {}


def panel(name,points,color):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*[(np.array(p)*SCALE).tolist() for p in points],loop=True)
    swatches[name] = color
    garment.subs.append(piece)
    return piece


def stitch(a,rails,b,joins):
    garment.stitching_rules.append((pg.Interface(a,[a.edges[i] for i in rails]),
                                    pg.Interface(b,[b.edges[i] for i in joins])))


back = panel('Moto back', [(-16,159),(-31,151),(-84,132),(-75,101),(-69,62),(-65,0),
             (65,0),(69,62),(75,101),(84,132),(31,151),(16,159)], '#c9ac85')
for side,shift in (('Left',2),('Right',0)):
    front = panel(side+' moto front',[(19,155),(40,151),(81,133),(75,101),(68,60),(63,0),
                  (20+shift,0),(24,65),(26,111)], '#c4a784')
    lapel = panel(side+' lapel',[(0,0),(6,31),(32,55),(46,46),(32,37),(46,22),(14,13)],'#d1b38d')
    stitch(front,[4],back,[4 if side=='Right' else 6])
    stitch(front,[1],back,[1 if side=='Right' else 9])
    stitch(front,[7,8],lapel,[0,1])
    epaulet = panel(side+' shoulder tab',[(0,0),(42,0),(49,8),(43,14),(0,14)], '#ba9d77')
    stitch(epaulet,[0],front,[1])
collar = panel('Stand collar',[(-45,0),(-23,7),(0,10),(23,7),(45,0),(32,20),
               (0,22),(-32,20)], '#d4b796')
stitch(collar,[1,2],back,[11])

top_a = panel('Zip tank front', [(-61,0),(-65,28),(-72,69),(-49,128),(-33,128),(0,71),
              (33,128),(49,128),(72,69),(65,28),(61,0),(0,6)], '#3a3330')
top_b = panel('Zip tank back', [(-61,0),(-65,28),(-72,69),(-49,128),(-32,128),(0,112),
              (32,128),(49,128),(72,69),(65,28),(61,0)], '#3a3330')
for edges in ([0,1],[8,9],[3],[6]):
    stitch(top_a,edges,top_b,edges)

denim_tape = panel('Waistband',[(-130,0),(130,0),(130,15),(-130,15)], '#332e2b')
stitch(denim_tape,[1],denim_tape,[3])
for side in ('Left','Right'):
    leg = fit['leg']
    rail = [(w,(leg[-1][0]-y)) for y,_,_,w,_ in leg]
    front = panel(side+' denim front',[(-w,y) for w,y in rail]+rail[::-1], '#3b3532')
    back = panel(side+' denim back',[(-w-2,y) for w,y in rail]+[(w+2,y) for w,y in rail[::-1]], '#423934')
    n = len(leg)
    stitch(front,list(range(n-1)),back,list(range(n-1)))
    stitch(front,list(range(n,2*n-1)),back,list(range(n,2*n-1)))
    stitch(front,[-1],denim_tape,[0])
    stitch(back,[-1],denim_tape,[0])

for cut in fit['wrap']:
    span = 56*np.diff(cut['arc'])[0]
    v = np.linspace(0,1,len(cut['tails']))
    upper = np.c_[v*span, 12*np.sin(np.pi*v)]
    lower = np.c_[v*span+(v-.5)*48, -np.asarray(cut['tails'])]
    wrap = panel(cut['name'], np.vstack([upper,lower[::-1]]), '#777030')
    stitch(wrap,list(range(len(v)-1)),denim_tape,[2])

result = garment.assembly().pattern
(OUT/'uniform.json').write_text(json.dumps({'pattern':result,'fit':fit},indent=2,
                                          default=lambda array:array.tolist()))
fig, axes = plt.subplots(2,1,figsize=(16,8))
for subset,axis in zip(np.array_split(list(result['panels']),2),axes):
    offset = 0
    for name in subset:
        x,y = np.asarray(result['panels'][name]['vertices']).T
        x,y = x-x.min(),y-y.min()
        axis.fill(x+offset,y,facecolor=swatches[name],edgecolor='#9b8264')
        axis.text(offset+x.max()*.5,-2,name,ha='center',va='top',size=7.2,rotation=23)
        offset += x.max()+5
    axis.set_aspect('equal')
    axis.set_xticks([])
    axis.set_ylabel('cm')
axes[0].set_title('Static / Last Rites FM   ·   GarmentCode cutting plan',loc='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=148,bbox_inches='tight')
print(f"{len(result['panels'])} GarmentCode panels, {len(result['stitches'])} assembled stitch segments")
