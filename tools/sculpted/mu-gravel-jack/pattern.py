"""Draft Gravel Jack's pit shirt, cargo jeans and boot quarters in centimetres."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM = 190 / 859
OUTPUT = Path('art/pedestrians/MU-GRAVEL-JACK/pattern')
garment = pg.Component('Gravel Jack | pit crew workwear')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    return piece


def sew(first, a, second, b):
    garment.stitching_rules.append((pg.Interface(first, first.edges[a]),pg.Interface(second, second.edges[b])))


def fitted(label, rows, opening=None):
    names = []
    sides = []
    for side in ('Right','Left'):
        pair = []
        for view in ('Front','Back'):
            points = [[0,(rows[-1][0]-rows[0][0])*CM]]
            for i,(height,_,_,width,depth) in enumerate(rows):
                cut = opening[i] if opening and view == 'Front' else 0
                t = np.linspace(cut,np.pi/2,81)
                arc = np.hypot(width*np.diff(np.sin(t)),depth*np.diff(np.cos(t))).sum()
                points.append([arc*CM,(rows[-1][0]-height)*CM])
            piece=panel(f'{side} {label} {view}', [*points,[0,0]])
            pair.append(piece)
            names.append(piece.name)
        for i in range(1,len(rows)):
            sew(pair[0],i,pair[1],i)
        if not opening:
            sew(pair[0],-1,pair[1],-1)
        sides.append(pair)
    if opening:
        sew(sides[0][1],-1,sides[1][1],-1)
    blocks[label] = dict(rows=rows, opening=opening, panels=names)
    return sides


shirt=fitted('track shirt',[(141,0,-8,32,39),(151,0,-9,63,48),(165,0,-11,94,54),
    (183,0,-9,107,62),(212,0,-8,108,69),(245,0,-7,104,71),(283,0,-6,102,70),
    (330,0,-6,101,72),(378,0,-6,102,68),(415,0,-5,101,65),(434,0,-6,99,63)],
    [.55,.42,.31,.25,.25,.26,.27,.28,.28,.29,.30])
sleeves=fitted('short sleeve',[(169,89,-10,8,15),(179,95,-10,19,30),
    (192,99,-10,25,39),(211,106,-9,29,40),(231,113,-7,31,38),
    (250,118,-5,33,36),(270,120,-2,34,35)])
tank=fitted('ribbed undershirt',[(182,0,-5,57,50),(201,0,-8,75,57),(232,0,-8,86,61),
    (271,0,-8,84,61),(321,0,-7,84,61),(364,0,-7,88,59),(389,0,-7,88,55)])
jeans=fitted('cargo jeans',[(400,44,-6,47,48),(431,49,-6,50,54),(466,52,-5,52,56),
    (493,57,-4,50,54),(523,61,-2,47,52),(568,65,-1,44,47),(614,68,-2,42,43),
    (659,72,-4,42,43),(700,73,-5,42,42),(744,74,-7,43,40),(775,76,-9,44,42),
    (804,78,-9,42,39),(831,79,-7,39,37)])
boots=fitted('work boot quarter',[(804,79,-7,32,33),(822,79,-6,32,34),
    (838,79,0,34,44),(850,79,9,37,51),(861,79,13,38,52)])
for side,j,s,t,d,b in zip(('Right','Left'),shirt,sleeves,tank,jeans,boots):
    for torso,arm in zip(j,s):
        sew(torso,2,arm,0)
        sew(torso,3,arm,1)
    collar=panel(f'{side} collar blade',[[0,0],[3,8],[17,12],[24,8],[18,4],[11,2]])
    sew(j[0],0,collar,-1)
    pocket=panel(f'{side} breast pocket',[[0,0],[10.4,0],[10,-10],[8,-13],[1.6,-13],[0,-11]])
    flap=panel(f'{side} pocket flap',[[0,0],[11,0],[10,-3],[5.6,-4.3],[0,-3]])
    sew(pocket,0,flap,0)
    cargo=panel(f'{side} cargo bellows',[[0,0],[14,0],[13,-17],[10,-20],[0,-19]])
    welt=panel(f'{side} cargo flap',[[0,0],[15,0],[15,-4],[6,-6],[0,-5]])
    sew(cargo,0,welt,0)
    sew(d[1],4,cargo,3)
    back=panel(f'{side} jean back pocket',[[0,0],[13,0],[12,-10],[6.5,-13],[0,-10]])
    sew(d[1],1,back,0)
    vamp=panel(f'{side} boot toe vamp',[[0,0],[5,-1],[17,-1],[24,3],[20,10],[6,10],[0,5]])
    sew(b[0],2,vamp,4)

pattern=garment.assembly().pattern
OUTPUT.mkdir(parents=True,exist_ok=True)
(OUTPUT/'gravel-jack.json').write_text(json.dumps(dict(pattern=pattern,blocks=blocks,cm=CM),indent=2,
    default=lambda value: value.tolist()))
fig, axes=plt.subplots(2,4,figsize=(14,9))
for ax,label,color in zip(axes.flat,('track shirt','short sleeve','ribbed undershirt','collar blade',
          'cargo jeans','cargo bellows','breast pocket','work boot quarter'),
          ('#b9653a','#3e3932','#d1b58e','#c29964','#534639','#5b4836','#c69c74','#8c5835')):
    cursor=0
    for name,data in pattern['panels'].items():
        if not name.startswith('Right') or label not in name:
            continue
        points=np.asarray(data['vertices'],dtype=float)
        points[:,0]+=cursor-points[:,0].min()
        ax.fill(*points.T,color=color,edgecolor='#27221d')
        cursor=points[:,0].max()+3
        for join in pattern['stitches']:
            for edge in join[:2]:
                if edge['panel']==name:
                    ax.plot(*points[data['edges'][edge['edge']]['endpoints']].T,color='#e1a254',lw=1)
    ax.set(title=label.title(),xticks=[],ylabel='cm',aspect='equal')
fig.suptitle('GRAVEL JACK  /  GarmentCode workwear cutting blocks', x=.09,ha='left')
fig.tight_layout()
fig.savefig(OUTPUT/'pattern.png',dpi=140)
print(f"{len(pattern['panels'])} GarmentCode panels across {len(pattern['stitches'])} stitched joins")
