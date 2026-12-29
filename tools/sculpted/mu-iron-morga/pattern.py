"""Draft Morga's velvet coat, corset and leather leggings in GarmentCode."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


OUT = Path('art/pedestrians/MU-IRON-MORGA/pattern')
CM = 188/955
garment = pg.Component('Morga | velvet cathedral riding coat')
blocks = {}


def piece(name,points):
    panel = pg.Panel(name)
    panel.edges = pg.EdgeSeqFactory.from_verts(*points,loop=True)
    garment.subs.append(panel)
    return panel


def stitch(first,edge,second,other):
    garment.stitching_rules.append((pg.Interface(first,first.edges[edge]),pg.Interface(second,second.edges[other])))


def fitted(name, sides, left_open=False):
    """Unroll a quarter circumference at each fitting station."""
    angle = np.linspace(0,np.pi/2,151)
    blocks[name] = dict(rows=sides, panels=[])
    fittings = []
    for handedness in ('Left','Right'):
        ext = [[CM*np.hypot(w*np.diff(np.sin(angle)),r*np.diff(np.cos(angle))).sum(),
                CM*(sides[-1][0]-y)] for y,_,_,w,r in sides]
        front, back = [piece(f'{handedness} {name} {part}',[[0,ext[0][1]],*ext,[0,0]])
                       for part in ('front','back')]
        for edge in range(1,len(sides)):
            stitch(front,edge,back,edge)
        if not left_open:
            stitch(front,-1,back,-1)
        blocks[name]['panels'] += [front.name,back.name]
        fittings.append((front,back))
    return fittings


body = fitted('velvet bodice',[(147,0,-9,34,39),(167,0,-10,67,45),(195,0,-7,83,56),
              (223,0,-3,78,64),(259,0,-8,67,54),(304,0,-9,64,48),(335,0,-10,69,51),
              (370,0,-9,82,57)],True)
sleeve = fitted('gathered sleeve',[(162,82,-12,16,25),(183,89,-11,27,35),(209,97,-6,30,38),
                (251,108,-4,28,33),(295,115,0,24,31),(332,125,0,27,30),(370,135,3,20,23),
                (401,139,4,18,20),(456,147,6,14,16)])
leggings = fitted('leather leg',[(375,44,-6,45,53),(421,46,-5,48,57),(466,46,-3,43,47),
                  (527,49,1,36,41),(588,56,3,31,36),(653,63,2,27,29),(693,66,-2,26,27),
                  (746,69,-4,24,27),(812,70,-6,21,24)])
corset = fitted('corset',[(214,0,-4,73,65),(242,0,-4,73,62),(277,0,-9,63,52),
                (313,0,-10,60,47),(350,0,-8,73,52),(371,0,-8,83,54)],True)

for i,(jacket,arm) in enumerate(zip(body,sleeve)):
    side = ('Left','Right')[i]
    for front,cap in zip(jacket,arm):
        stitch(front,1,cap,0)
    collar = piece(side+' standing collar',[[0,0],[14,0],[18,5],[10,8],[2,7]])
    stitch(jacket[1],0,collar,0)
    facing = piece(side+' velvet lapel',[[0,0],[3,0],[12,26],[13.5,39],[7.5,41],[4,27]])
    stitch(jacket[0],-1,facing,5)

    for k,(origin,end) in enumerate(((.35,1.22),(1.22,2.15),(2.15,3.14))):
        # The bottom edge lengths encode the cathedral points used on the drape.
        width = end-origin
        front = piece(f'{side} coat gore {k+1}',[[0,109],[width*15,109],[width*23,75],
                      [width*31,5],[width*27,0],[width*19,11],[width*11,7],[-5,13],[-2,76]])
        stitch(jacket[k>0],-2,front,0)
        if k:
            stitch(previous,2,front,-1)
        previous = front

blocks['coat gore'] = dict(rows=[(328,0,-8,67,50),(387,0,-9,89,57),(470,0,-14,106,65),
                                (605,0,-12,131,80),(744,0,-12,148,90),(890,0,-12,166,107)],
                           angles=[.35,1.22,2.15,3.14],
                           panels=[p.name for p in garment.subs if 'coat gore' in p.name])
belt = piece('Waist belt',[[0,0],[79.7,0],[79.7,4.25],[0,4.25]])
stitch(corset[0][0],-2,belt,0)

pattern = garment.assembly().pattern
OUT.mkdir(exist_ok=True,parents=True)
(OUT/'cathedral-coat.json').write_text(json.dumps({'pattern':pattern,'blocks':blocks,'cm':CM},indent=2,
                                              default=lambda item:item.tolist()))
fig, axes = plt.subplots(2,3,figsize=(15,10))
for ax,key,color in zip(axes.flat,('velvet bodice','gathered sleeve','coat gore','corset','leather leg','collar'),
                        ('#782336','#5f192c','#872944','#3b3233','#302d30','#9b5446')):
    x = 0
    for name,item in pattern['panels'].items():
        if key not in name or 'Right' in name:
            continue
        v = np.asarray(item['vertices'],dtype=float)
        v[:,0] += x-v[:,0].min()
        ax.fill(*v.T,color=color,edgecolor='#331b1d')
        for rule in pattern['stitches']:
            for side in rule[:2]:
                if side['panel'] == name:
                    ax.plot(*v[item['edges'][side['edge']]['endpoints']].T,color='#c5996d',lw=.85)
        ax.text((v[:,0].max()+v[:,0].min())/2,-3,name.replace('Left ',''),ha='center',fontsize=7,rotation=12)
        x = v[:,0].max()+5
    ax.set(title=key,xticks=[],ylabel='cm',ylim=(-10,None),aspect='equal')
fig.suptitle('Morga / Iron Vesper   ·   GarmentCode cutting plan',x=.065,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=140)
print(len(pattern['panels']),'GarmentCode panels and',len(pattern['stitches']),'joined edges')
