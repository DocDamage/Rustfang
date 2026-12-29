"""Draft Rush's T-shirt, bound basketball jersey and cargo shorts in GarmentCode."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


OUT = Path('art/pedestrians/MU-CURB-RUSH/pattern')
CM = 184/829
garment = pg.Component('Rush | basketball kit and six-pocket denim')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    return piece


def sew(a, ai, b, bi):
    garment.stitching_rules.append((pg.Interface(a, a.edges[ai]), pg.Interface(b, b.edges[bi])))


def cut(name, rows, power=.89, halves=1, upper_open=0):
    a = np.linspace(0, np.pi/2, 480)
    hem = rows[-1][0]
    cuts = []
    for y, x, depth, width, radius in rows:
        ratio = radius/width
        arc = np.hypot(np.diff(np.sin(a)**power), ratio*np.diff(np.cos(a)**power)).sum()
        cuts.append((y, x, depth, ratio, arc))
    right = []
    left = []
    for pair, side in ((right, 'right'), (left, 'left')):
        for face in ('front', 'back'):
            edge = [[width*data[-1]*CM*halves, (y-hem)*-CM]
                    for (y, _, _, width, _), data in zip(rows, cuts)]
            piece = panel(name+' '+side+' '+face, [[0, edge[0][1]], *edge, [0, 0]])
            pair.append(piece)
        for i in range(1+upper_open, len(rows)):
            sew(pair[0], i, pair[1], i)
        if halves == 2:
            sew(pair[0], -1, pair[1], -1)
    if halves == 1:
        for a, b in zip(right, left):
            sew(a, -1, b, -1)
    blocks[name] = dict(cuts=cuts, panels=[p.name for p in right+left], hem=hem, halves=halves, power=power)
    return right+left


shirt = cut('T-shirt', [
    (145, 0, -8, 97, 42), (175, 0, -7, 109, 48), (215, 0, -4, 101, 52),
    (252, 0, -1, 86, 51), (300, 0, -3, 72, 46), (359, 0, -6, 73, 42), (432, 0, -7, 83, 48),
], upper_open=2)
jersey = cut('Jersey', [
    (148, 0, -8, 97, 43), (174, 0, -7, 108, 50), (211, 0, -3, 101, 57),
    (248, 0, 0, 75, 58), (287, 0, -1, 68, 57), (335, 0, -4, 69, 51),
    (385, 0, -6, 78, 48), (433, 0, -7, 88, 52), (443, 0, -7, 87, 53),
], .78, upper_open=2)
sleeve = cut('Sleeve', [
    (157, 68, -8, 10, 17), (169, 83, -7, 20, 32), (190, 91, -7, 29, 39),
    (221, 101, -5, 31, 38), (253, 107, -3, 31, 32), (279, 112, -2, 27, 30),
], .83, halves=2)
for a, b in zip(shirt, sleeve):
    sew(a, 1, b, 0)
    sew(a, 2, b, 1)
shorts = cut('Cargos', [
    (405, 43, -7, 43, 51), (441, 45, -7, 49, 55), (477, 47, -7, 52, 57),
    (511, 51, -4, 51, 49), (545, 51, -3, 51, 45), (598, 54, -2, 51, 43),
    (641, 60, -4, 49, 42), (661, 62, -5, 49, 44),
], .8, halves=2)
for i in range(2):
    sew(shorts[i], 1, shorts[i+2], 1)
    sew(shorts[i], 2, shorts[i+2], 2)
    label = ['left', 'right'][i]
    for kind, coords, index in (
        ('Bellows pocket', [[0, 0], [13.1, 0], [14.8, 1.5], [14.8, 21.6], [0, 21.7]], 4),
        ('Button flap', [[0, 0], [14, 0], [14.8, 1.4], [14.8, 6.3], [0, 6.3]], 3),
        ('Hem facing', [[0, 0], [39.9, 0], [40, 4.3], [0, 4.3]], 7),
    ):
        detail = panel(f'{kind} {label}', coords)
        sew(shorts[i*2], index, detail, 0)
    edge = panel('Armhole binding '+label, [[0, 0], [43.3, 0], [43.3, 1.9], [0, 1.9]])
    sew(jersey[i*2], 1, edge, 0)
    trim = panel('Side stripe '+label, [[0, 0], [4.6, 0], [4.5, 43], [0, 43]])
    sew(jersey[i*2], 4, trim, 3)

neck = panel('V-neck binding', [[0, 0], [47, 0], [47, 2.1], [0, 2.1]])
sew(jersey[0], 0, neck, 0)
waist = panel('Cargo waistband', [[0, 0], [91, 0], [91, 3.8], [0, 3.8]])
sew(shorts[0], 0, waist, 0)
strap = panel('Checker webbing', [[0, 0], [4.2, 0], [4.2, 31.4], [0, 31.4]])
sew(waist, 2, strap, 0)

pattern = garment.assembly().pattern
OUT.mkdir(exist_ok=True, parents=True)
(OUT/'stagewear.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=CM), indent=2,
                                            default=lambda value: value.tolist()))
fig, axes = plt.subplots(2, 3, figsize=(14, 9))
groups = [('T-shirt',), ('Jersey', 'V-neck'), ('Sleeve', 'Armhole', 'Side stripe'),
          ('Cargos',), ('Bellows', 'Button', 'Hem'), ('Cargo waistband', 'Checker')]
for axis, names, tint in zip(axes.flat, groups, ['#f1e9d9', '#2445a8', '#ebc052', '#38333a', '#504449', '#d0bd93']):
    x = 0
    for name, item in pattern['panels'].items():
        if not name.startswith(names):
            continue
        points = np.asarray(item['vertices'], dtype=float)
        points[:, 0] += x-points[:, 0].min()
        axis.fill(*points.T, color=tint, edgecolor='#3b3232', linewidth=.9)
        for stitch in pattern['stitches']:
            for side in stitch[:2]:
                if side['panel'] == name:
                    axis.plot(*points[item['edges'][side['edge']]['endpoints']].T, color='#be913d', lw=.9)
        axis.text(points[:, 0].mean(), -4, name, ha='center', fontsize=6, rotation=18)
        x = points[:, 0].max()+5
    axis.set(title=names[0], xticks=[], ylabel='cm', ylim=(-12, None))
    axis.set_aspect('equal')
fig.suptitle('MU-CURB-RUSH  /  GarmentCode stagewear', x=.07, ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=140)
print(len(pattern['panels']), 'panels,', len(pattern['stitches']), 'seams')
