"""Draft Mile Marker’s fitted cutting blocks in GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM = 186/862
OUT = Path('art/pedestrians/MU-MILE-MARKER/pattern')
garment = pg.Component('Mile Marker stagewear')
blocks = {}


def panel(name, points):
    part = pg.Panel(name)
    part.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(part)
    return part


def stitch(first, a, second, b):
    garment.stitching_rules.append((pg.Interface(first, first.edges[a]), pg.Interface(second, second.edges[b])))


def fitted(name, rows, *, opening=None):
    block = blocks[name] = dict(rows=rows, panels=[], opening=opening)
    pairs = []
    for side in ('Left', 'Right'):
        pieces = []
        for facing in ('front', 'back'):
            profile = [[0, (rows[-1][0]-rows[0][0])*CM]]
            for i, (height, _, _, width, depth) in enumerate(rows):
                cut = opening[i] if opening and facing == 'front' else 0
                angle = np.linspace(cut, np.pi/2, 96)
                length = np.hypot(width*np.diff(np.sin(angle)), depth*np.diff(np.cos(angle))).sum()
                profile.append([length*CM, (rows[-1][0]-height)*CM])
            piece = panel(f'{side} {name} {facing}', [*profile, [0, 0]])
            block['panels'].append(piece.name)
            pieces.append(piece)
        for edge in range(1, len(rows)):
            stitch(pieces[0], edge, pieces[1], edge)
        if opening is None:
            stitch(pieces[0], -1, pieces[1], -1)
        pairs.append(pieces)
    return pairs


jacket = fitted('varsity', [
    (150,0,-6,31,39), (162,0,-8,73,51), (180,0,-10,100,62),
    (204,0,-9,105,67), (235,0,-8,98,68), (278,0,-8,89,65),
    (323,0,-7,87,64), (369,0,-5,89,66), (397,0,-5,85,63), (420,0,-4,85,58),
], opening=[.70,.35,.28,.25,.24,.24,.25,.27,.31,.34])
sleeve = fitted('set-in sleeve', [
    (170,86,-9,8,15), (180,91,-8,19,32), (201,103,-7,26,39), (226,111,-7,28,40),
    (258,119,-6,28,36), (286,125,-4,27,33), (314,130,-1,26,30),
    (347,135,1,28,31), (381,139,3,29,29), (408,141,4,25,24), (435,141,4,20,21),
])
hoodie = fitted('loopback hoodie', [
    (141,0,-2,29,35), (165,0,-6,53,49), (208,0,-8,83,62), (254,0,-8,81,62),
    (307,0,-6,76,58), (361,0,-4,74,62), (395,0,-4,74,58), (418,0,-4,73,56),
])
denim = fitted('relaxed denim', [
    (410,51,-7,47,57), (444,53,-7,53,59), (477,56,-7,54,60),
    (512,61,-5,50,53), (552,67,-3,46,49), (595,71,-1,46,45),
    (628,73,1,44,42), (657,75,0,49,47), (689,78,-1,46,42),
    (717,80,-2,47,43), (741,82,-4,48,42), (765,83,-5,47,39),
    (796,84,-6,43,38), (812,84,-6,43,36),
])
boot = fitted('boot quarter', [
    (783,84,-6,33,34), (799,84,-9,32,35), (817,84,-5,34,37),
    (835,84,5,37,49), (849,84,13,37,55), (857,84,14,38,58),
])
hoods = []
for sides, j, sl, h, d, b in zip(('Left', 'Right'), jacket, sleeve, hoodie, denim, boot):
    for torso, arm in zip(j, sl):
        stitch(torso, 2, arm, 0)
        stitch(torso, 3, arm, 1)
    hood = panel(f'{sides} three-piece hood', [[0,0],[4,13],[9,25],[21,29],[35,24],[38,15],[32,5],[18,-2]])
    stitch(h[1], 0, hood, -1)
    hoods.append(hood)
    pocket = panel(f'{sides} denim patch pocket', [[0,0],[13,0],[12,-12],[6.5,-15],[1,-12]])
    stitch(d[1], 2, pocket, 1)
    stitch(d[1], 3, pocket, 4)
    welt = panel(f'{sides} slant welt', [[0,0],[2.3,0],[2.3,15],[0,15]])
    stitch(j[0], 6, welt, 2)
    vamp = panel(f'{sides} boot toe vamp', [[0,0],[6,-1],[17,0],[22,6],[19,12],[5,12],[0,7]])
    stitch(b[0], 2, vamp, 4)
for edge in (1,2,3,4):
    stitch(hoods[0], edge, hoods[1], edge)
for front, back in zip(jacket[0], jacket[1]):
    if front.name.endswith('back'):
        stitch(front, -1, back, -1)
for left, right in zip(hoodie[0], hoodie[1]):
    stitch(left, -1, right, -1)

pattern = garment.assembly().pattern
OUT.mkdir(exist_ok=True, parents=True)
(OUT/'mile-marker.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=CM), indent=2,
                                             default=lambda value: value.tolist()))
fig, axes = plt.subplots(2, 4, figsize=(14, 9))
for ax, category, color in zip(axes.flat, ('varsity','set-in sleeve','loopback hoodie','three-piece hood',
                                         'relaxed denim','patch pocket','slant welt','boot quarter'),
                              ('#344438','#c9ae8a','#d0b594','#ccb798','#353644','#414659','#e0c18b','#bf813b')):
    cursor = 0
    for name, data in pattern['panels'].items():
        if not name.startswith('Left') or category not in name:
            continue
        xy = np.asarray(data['vertices'], dtype=float)
        xy[:,0] += cursor-xy[:,0].min()
        ax.fill(*xy.T, color=color, edgecolor='#202522')
        cursor = xy[:,0].max()+3
        for pair in pattern['stitches']:
            for edge in pair[:2]:
                if edge['panel'] == name:
                    ax.plot(*xy[data['edges'][edge['edge']]['endpoints']].T, color='#c8984e')
    ax.set(title=category, xticks=[], ylabel='cm', aspect='equal')
fig.suptitle('Mile Marker / GarmentCode cutting plan', x=.11, ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=130)
print(len(pattern['panels']), 'GarmentCode panels;', len(pattern['stitches']), 'joined edges')
