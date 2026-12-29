"""Cut Pike's work shirt, waistcoat, bootcut denim and neckerchief with GarmentCode."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-BRIAR-PIKE/pattern')
OUT.mkdir(parents=True, exist_ok=True)
CM = .2135
garment = pg.Component('Pike | workwear')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    return piece


def stitch(a, ai, b, bi):
    garment.stitching_rules.append((pg.Interface(a, a.edges[ai]), pg.Interface(b, b.edges[bi])))


def draft(name, rows, quarters, power=.9, open_top=0):
    """Cut matching pairs around cross sections measured in the two elevations."""
    hem = rows[-1][0]
    measured = []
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
        for i in range(1+open_top, len(rows)):
            stitch(front, i, back, i)
        if quarters == 2:
            stitch(front, -1, back, -1)
    if quarters == 1:
        stitch(pieces[1], -1, pieces[3], -1)
    blocks[name] = dict(sections=measured, panels=[p.name for p in pieces], quarters=quarters,
                        power=power, hem=hem)


draft('Shirt', [
    (134, 0, -6, 31, 31), (148, 0, -6, 53, 41), (163, 0, -7, 84, 52),
    (191, 0, -5, 91, 54), (221, 0, -2, 83, 55), (250, 0, -2, 78, 52),
    (275, 0, -2, 74, 47), (312, 0, -4, 67, 46), (335, 0, -4, 69, 45),
], 1, open_top=3)
draft('Waistcoat', [
    (141, 0, -6, 42, 39), (149, 0, -5, 63, 45), (161, 0, -6, 74, 52),
    (188, 0, -5, 74, 57), (211, 0, -4, 72, 58), (240, 0, -3, 72, 55),
    (269, 0, -4, 72, 51), (300, 0, -4, 71, 49), (322, 0, -3, 70, 49),
    (343, 0, -3, 73, 48),
], 1, .87, open_top=4)
draft('Sleeve', [
    (160, 79, -9, 6, 16), (175, 82, -9, 21, 32), (198, 90, -7, 25, 34),
    (223, 98, -6, 26, 34), (249, 104, -4, 24, 28), (278, 107, -1, 26, 29),
    (296, 110, 1, 27, 28), (321, 112, 3, 23, 23), (332, 112, 4, 19, 19),
], 2, .94, open_top=2)
draft('Trousers', [
    (331, 34, -2, 36, 44), (348, 38, -4, 40, 48), (377, 42, -7, 43, 58),
    (415, 44, -6, 44, 59), (450, 46, -3, 42, 51), (495, 48, -1, 40, 47),
    (552, 54, 3, 38, 43), (594, 57, 6, 35, 40), (626, 60, 4, 37, 37),
    (667, 66, 1, 39, 37), (713, 69, -2, 39, 40), (753, 73, -4, 43, 44),
    (784, 75, -6, 39, 43), (811, 75, -5, 40, 43), (826, 75, -5, 37, 42),
], 2, .89)

collar_a = panel('Collar left', [[0, 0], [10, 2], [12.8, 7.3], [2.4, 5.3]])
collar_b = panel('Collar right', [[0, 0], [10, 2], [12.8, 7.3], [2.4, 5.3]])
stitch(collar_a, -1, collar_b, -1)
for side in ('left', 'right'):
    band = panel('Cuff '+side, [[0, 0], [29, 0], [29, 6.2], [0, 6.2]])
    stitch(band, 1, band, 3)
panel('Neckerchief', [[0, 0], [60.5, 0], [31, 27]])

pattern = garment.assembly().pattern
positions = {p.name: i for i, p in enumerate(garment.subs)}
pattern['panels'] = dict(sorted(pattern['panels'].items(), key=lambda p: positions[p[0]]))
(OUT/'workwear.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=CM), indent=2,
                                           default=lambda value: value.tolist()))

fig, axes = plt.subplots(2, 3, figsize=(14, 8))
for ax, family, colour in zip(axes.flat, [*blocks, 'Collar', 'Neckerchief'],
                              ['#d8c5a1', '#8b4b3c', '#d8c5a1', '#594b41', '#d8c5a1', '#444b35']):
    x_offset = 0
    for name, data in pattern['panels'].items():
        if not (name.startswith(family) or (family == 'Collar' and name.startswith('Cuff'))):
            continue
        pts = np.array(data['vertices'], dtype=float)
        pts[:, 0] += x_offset-pts[:, 0].min()
        ax.fill(*pts.T, color=colour, ec='#302722', lw=.9)
        for seam in pattern['stitches']:
            for side in seam[:2]:
                if side['panel'] == name:
                    ax.plot(*pts[data['edges'][side['edge']]['endpoints']].T, color='#d48c52', lw=1.1)
        ax.text(pts[:, 0].mean(), -8, name.removeprefix(family).strip() or family, ha='center', fontsize=7)
        x_offset = pts[:, 0].max()+5
    ax.set(title=family, xticks=[], ylabel='cm')
    ax.set_aspect('equal')
    ax.set_ylim(-15, None)
fig.suptitle('MU-BRIAR-PIKE   /   GarmentCode workwear and neckerchief', x=.06, ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=135)
assert len(pattern['panels']) == 21 and len(pattern['stitches']) > 60
print(len(pattern['panels']), 'panels,', len(pattern['stitches']), 'seams')
