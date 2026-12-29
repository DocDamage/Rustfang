"""Draft Indigo Quill's velvet coat, blouse and stage flares with GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM = 192 / 954.1
OUT = Path('art/pedestrians/MU-INDIGO-QUILL/pattern')
garment = pg.Component('Indigo Quill stagewear')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    return piece


def stitch(a, i, b, j):
    garment.stitching_rules.append((pg.Interface(a, a.edges[i]), pg.Interface(b, b.edges[j])))


def body(name, rows, opening=None, center_seam=True):
    """Unroll the front and back quadrants by section circumference."""
    blocks[name] = dict(rows=rows, opening=opening)
    sides = []
    for side in ('Left', 'Right'):
        pieces = []
        for front in (True, False):
            height = (rows[-1][0] - rows[0][0]) * CM
            outline = [[0, height]]
            for index, (y, _, _, width, depth) in enumerate(rows):
                edge = opening[index] if opening and front else 0
                angles = np.linspace(edge, np.pi/2, 96)
                length = np.hypot(width*np.diff(np.sin(angles)), depth*np.diff(np.cos(angles))).sum()
                outline.append([length*CM, (rows[-1][0]-y)*CM])
            pieces.append(panel(f'{side} {name} '+('front' if front else 'back'), [*outline, [0, 0]]))
        for edge in range(1, len(rows)):
            stitch(pieces[0], edge, pieces[1], edge)
        if not center_seam:
            stitch(pieces[0], -1, pieces[1], -1)
        sides.append(pieces)
    if center_seam:
        stitch(sides[0][1], -1, sides[1][1], -1)
        if not opening:
            stitch(sides[0][0], -1, sides[1][0], -1)
    return sides


coat = body('velvet coat', [
    (172,0,-4,27,26), (183,0,-7,55,37), (196,0,-9,89,45), (211,0,-7,100,54),
    (238,0,-2,93,62), (269,0,4,85,63), (299,0,2,77,57), (331,0,-4,63,51),
    (365,0,-8,65,51), (401,0,-10,78,56), (438,0,-13,92,61), (485,0,-11,99,63),
    (545,0,-10,108,70), (611,0,-9,119,75), (663,0,-9,135,83),
], [.80,.67,.55,.59,.52,.48,.39,.31,.28,.28,.28,.29,.29,.33,.35])
sleeve = body('set-in sleeve', [
    (199,87,-7,13,19), (212,94,-7,25,33), (237,100,-4,26,33),
    (267,106,-1,24,31), (300,112,1,22,26), (335,118,2,22,24),
    (363,123,3,22,24), (398,130,4,23,26), (434,134,4,23,25),
    (461,136,4,20,20),
], center_seam=False)
blouse = body('satin blouse', [
    (175,0,-5,27,25), (195,0,-8,47,33), (228,0,0,63,51), (262,0,2,67,53),
    (301,0,-1,60,48), (337,0,-4,52,44), (360,0,-6,52,42),
])
trousers = body('flared trouser', [
    (339,28,-5,28,42), (387,34,-8,32,40), (419,39,-8,36,48), (460,43,-7,42,48),
    (502,50,-4,43,43), (549,56,-1,37,39),
    (599,60,0,35,35), (641,63,0,37,36), (687,67,-1,44,41), (729,70,-1,47,46),
    (786,75,-2,52,54), (851,79,-3,59,62), (922,82,-4,64,68),
], center_seam=False)
for side, coat_halves, sleeves, blouse_halves, pants in zip(('Left','Right'),coat,sleeve,blouse,trousers):
    for jacket, arm in zip(coat_halves,sleeves):
        stitch(jacket, 2, arm, 0)
        stitch(jacket, 3, arm, 1)
    cuff = panel(f'{side} ruffled cuff', [[0,0],[14,0],[19,4],[0,4]])
    stitch(sleeves[0], -2, cuff, 0)
    facing = panel(f'{side} peaked lapel', [[0,0],[6,15],[11,21],[7,24],[9,28],[0,33],[-2,21]])
    stitch(coat_halves[0], -1, facing, 6)
    pocket = panel(f'{side} welt pocket', [[0,0],[14,2],[13,7],[-.3,5]])
    stitch(coat_halves[0], 8, pocket, 0)
    bow = panel(f'{side} waterfall bow', [[0,0],[7,3],[15,19],[11,27],[-8,29],[-5,15]])
    stitch(blouse_halves[0], 0, bow, 0)
    waistband = panel(f'{side} waistband and seat', [[0,0],[14,0],[17,12],[6.5,20],[-2,15]])
    stitch(pants[0], 0, waistband, 3)
    stitch(pants[1], 0, waistband, 2)

pattern = garment.assembly().pattern
OUT.mkdir(exist_ok=True, parents=True)
(OUT/'indigo-quill.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=CM), indent=2,
                                               default=lambda value: value.tolist()))
fig, axes = plt.subplots(2, 4, figsize=(14, 9))
categories = ['velvet coat','set-in sleeve','peaked lapel','welt pocket','satin blouse',
              'waterfall bow','ruffled cuff','flared trouser']
for ax, category in zip(axes.flat, categories):
    cursor = 0
    color = '#ce903d' if category in ('satin blouse','waterfall bow','ruffled cuff') else '#30304f'
    for name, data in pattern['panels'].items():
        if not name.startswith('Left') or category not in name:
            continue
        xy = np.asarray(data['vertices'], dtype=float)
        xy[:, 0] += cursor-xy[:, 0].min()
        ax.fill(*xy.T, color=color, edgecolor='#e1af4e')
        cursor = xy[:, 0].max()+3
    ax.set(title=category, xticks=[], ylabel='cm', aspect='equal')
fig.suptitle('Indigo Quill / GarmentCode cutting plan', x=.10, ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=130)
print(len(pattern['panels']), 'GarmentCode panels;', len(pattern['stitches']), 'joined edges')
