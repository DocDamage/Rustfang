"""GarmentCode patterns drafted from Teo's front and profile measurements."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-SOL-TEO/pattern')
OUT.mkdir(parents=True, exist_ok=True)
CM = .21378
garment = pg.Component('Teo | embroidered stagewear')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    return piece


def stitch(a, ai, b, bi):
    garment.stitching_rules.append((pg.Interface(a, a.edges[ai]), pg.Interface(b, b.edges[bi])))


def draft(name, rows, quarters, power=.9, armhole=0, open_front=False):
    measured = []
    hem = rows[-1][0]
    arc = np.linspace(0, np.pi/2, 400)
    for y, x, d, w, f in rows:
        length = np.hypot(np.diff(np.sin(arc)**power),
                          (f/w)*np.diff(np.cos(arc)**power)).sum()
        measured.append([y, x, d, f/w, length])
    pieces = []
    for side in ('left', 'right'):
        for face in ('front', 'back'):
            points = [[r[-1]*w*CM*quarters, (hem-y)*CM]
                      for r, (y, _, _, w, _) in zip(measured, rows)]
            pieces.append(panel(f'{name} {side} {face}', [[0, points[0][1]], *points, [0, 0]]))
        front, back = pieces[-2:]
        for i in range(1+armhole, len(rows)):
            stitch(front, i, back, i)
        if quarters == 2:
            stitch(front, -1, back, -1)
    if quarters == 1:
        stitch(pieces[1], -1, pieces[3], -1)
        if not open_front:
            stitch(pieces[0], -1, pieces[2], -1)
    blocks[name] = dict(sections=measured, panels=[p.name for p in pieces], quarters=quarters,
                        power=power, hem=hem)
    return pieces


shirt = draft('Shirt', [
    (128, 0, -8, 25, 28), (143, 0, -8, 41, 43), (158, 0, -7, 68, 48),
    (174, 0, -6, 84, 52), (198, 0, -3, 85, 55), (229, 0, 0, 80, 55),
    (259, 0, 1, 73, 51), (285, 0, 1, 65, 47), (309, 0, 1, 61, 44),
], 1, .92, armhole=3, open_front=True)

jacket = draft('Jacket', [
    (123, 0, -8, 26, 33), (139, 0, -8, 39, 42), (153, 0, -8, 66, 49),
    (166, 0, -7, 101, 56), (181, 0, -5, 104, 57), (209, 0, -3, 96, 58),
    (245, 0, 0, 88, 56), (273, 0, 1, 79, 53), (303, 0, 1, 71, 50),
    (315, 0, 1, 71, 49),
], 1, .82, armhole=4, open_front=True)

sleeve = draft('Sleeve', [
    (164, 89, -8, 5, 15), (174, 95, -7, 20, 29), (185, 102, -6, 23, 37),
    (200, 106, -4, 24, 36), (234, 113, -3, 26, 34), (266, 118, -1, 24, 29),
    (296, 122, 1, 22, 25), (330, 126, 3, 22, 24), (364, 127, 5, 21, 22),
    (399, 126, 7, 20.1, 19.2), (412, 125, 8, 18.8, 18.7),
], 2, .93, armhole=1)
for i in (0, 2):
    for j in (0, 1):
        stitch(jacket[i+j], 3, sleeve[i+j], 0)
        stitch(jacket[i+j], 4, sleeve[i+j], 1)

trousers = draft('Trousers', [
    (331, 34, 1, 32, 45), (348, 40, -2, 37, 49), (371, 44, -6, 41, 54),
    (410, 49, -6, 43, 55), (451, 50, -4, 45, 50), (497, 53, -2, 46, 46),
    (548, 57, -1, 44, 43), (601, 61, 3, 42, 40), (653, 65, 0, 40, 37),
    (701, 69, -4, 35, 35), (740, 72, -7, 33, 30), (765, 73, -7, 31, 28),
    (789, 74, -7, 29, 27),
], 2, .92)
belt = panel('Double-breasted waist', [[0, 0], [80, 0], [81.5, 11.2], [0, 11.2]])
stitch(belt, 1, belt, 3)
for i, side in enumerate(('left', 'right')):
    shirt_cuff = panel('Ivory cuff '+side, [[0, 0], [24, 0], [25, 5], [0, 5]])
    trouser_cuff = panel('Turnup '+side, [[0, 0], [39, 0], [40, 6.5], [0, 6.5]])
    seam = 2*i
    stitch(shirt_cuff, 1, shirt_cuff, 3)
    stitch(trouser_cuff, 1, trouser_cuff, 3)
    stitch(trousers[seam], -2, trouser_cuff, 0)
    collar = panel('Spread collar '+side, [[0, 0], [13, 1.5], [17.5, 4.5], [5.3, 7.6]])
    lapel = panel('Bound lapel '+side, [[0, 0], [6.3, 1.6], [7.6, 11], [5.2, 20], [0, 21]])
    stitch(shirt[seam+1], 0, collar, 0)
    stitch(jacket[seam], -1, lapel, -1)

pattern = garment.assembly().pattern
(OUT/'stagewear.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=CM), indent=2,
                                            default=lambda value: value.tolist()))

groups = ['Shirt', 'Jacket', 'Sleeve', 'Trousers', 'Spread collar', 'Turnup']
fig, axes = plt.subplots(2, 3, figsize=(15, 9))
for ax, family, colour in zip(axes.flat, groups,
                              ['#eee0c6', '#194139', '#194139', '#252539', '#eee0c6', '#252539']):
    x_offset = 0
    for name, data in pattern['panels'].items():
        include = (name.startswith(family) or
                   (family == 'Spread collar' and name.startswith(('Bound lapel', 'Ivory cuff'))) or
                   (family == 'Turnup' and name.startswith('Double-breasted waist')))
        if not include:
            continue
        points = np.array(data['vertices'], dtype=float)
        points[:, 0] += x_offset-points[:, 0].min()
        ax.fill(*points.T, color=colour, ec='#4c3a30', lw=.8)
        for seam in pattern['stitches']:
            for side in seam[:2]:
                if side['panel'] == name:
                    ax.plot(*points[data['edges'][side['edge']]['endpoints']].T, color='#d89445', lw=.8)
        label = name.removeprefix(family).strip() if name.startswith(family) else name
        ax.text(points[:, 0].mean(), -5, label, ha='center', fontsize=6)
        x_offset = points[:, 0].max()+5
    ax.set(title=family, xticks=[], ylabel='cm', ylim=(-12, None))
    ax.set_aspect('equal')
fig.suptitle('MU-SOL-TEO  /  GarmentCode stagewear', x=.06, ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=135)
assert len(pattern['panels']) == 25 and len(pattern['stitches']) > 60
print(len(pattern['panels']), 'panels,', len(pattern['stitches']), 'seams')
