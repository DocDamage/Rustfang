"""Draft Nico's camp shirt and pleated linen trousers from paired elevations."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

out = Path('art/pedestrians/MU-SOL-NICO/pattern')
out.mkdir(parents=True, exist_ok=True)
cm = .2065
garment = pg.Component('Nico | camp shirt and linen trousers')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    return piece


def seam(a, edge_a, b, edge_b):
    garment.stitching_rules.append((pg.Interface(a, a.edges[edge_a]), pg.Interface(b, b.edges[edge_b])))


def cut(name, rows, power, quarters, join_from=0):
    hem = rows[-1][0]
    measured = []
    angles = np.linspace(0, np.pi/2, 256)
    for y, x, depth, width, radius in rows:
        arc = np.hypot(np.diff(np.sin(angles)**power), radius/width*np.diff(np.cos(angles)**power)).sum()
        measured.append([y, x, depth, radius/width, arc])
    points = [[row[-1]*w*cm*quarters, (hem-y)*cm] for row, (y, _, _, w, _) in zip(measured, rows)]
    cuts = {}
    for side in ('left', 'right'):
        front, back = [panel(f'{name} {side} {face}', [[0, points[0][1]], *points, [0, 0]])
                       for face in ('front', 'back')]
        cuts[side] = [front.name, back.name]
        for edge in range(1 + join_from, len(rows)):
            seam(front, edge, back, edge)
        if quarters == 2:
            seam(front, -1, back, -1)
    blocks[name] = dict(rows=measured, panels=cuts, power=power, quarters=quarters, hem=hem)


cut('Camp shirt', [
    (139, 0, -2, 36, 40), (149, 0, -2, 51, 48), (161, 0, 0, 78, 56),
    (179, 0, 1, 105, 65), (209, 0, 6, 111, 75), (240, 0, 12, 112, 79),
    (277, 0, 16, 117, 79), (319, 0, 20, 121, 78), (365, 0, 20, 122, 77),
    (407, 0, 16, 121, 75), (450, 0, 13, 118, 69),
], .92, 1, join_from=4)
cut('Short sleeve', [
    (174, 87, -1, 11, 23), (188, 101, 0, 30, 40), (208, 116, 4, 38, 43),
    (230, 126, 5, 37, 40), (251, 131, 6, 36, 38), (282, 136, 7, 36, 36),
], .92, 2)
cut('Pleated linen', [
    (432, 50, 9, 61, 66), (452, 53, 7, 61, 64), (482, 55, 4, 60, 61),
    (512, 56, 0, 56, 58), (554, 62, -1, 53, 53), (598, 66, 1, 49, 48),
    (638, 70, 3, 46, 45), (684, 74, 4, 43, 43), (730, 78, 3, 40, 40),
    (763, 81, 2, 36, 37), (791, 81, 2, 34, 36), (807, 81, 2, 33, 35),
], .86, 2)
for side in ('left', 'right'):
    band = panel(f'Trouser turn-up {side}', [[0, 0], [43, 0], [43, 5.3], [0, 5.3]])
    seam(band, 1, band, 3)
    sleeve = panel(f'Printed sleeve facing {side}', [[0, 0], [45, 0], [45, 3.9], [0, 3.9]])
    seam(sleeve, 1, sleeve, 3)

collar_a = panel('Camp collar left', [[0, 0], [9, 0], [24, 6.5], [12.1, 10], [0, 4.3]])
collar_b = panel('Camp collar right', [[0, 0], [9, 0], [24, 6.5], [12.1, 10], [0, 4.3]])
seam(collar_a, -1, collar_b, -1)
panel('Button placket', [[0, 0], [3.8, 0], [3.8, 50.4], [0, 50.4]])

for name in ('Camp shirt', 'Pleated linen'):
    left, right = blocks[name]['panels'].values()
    pieces = {p.name: p for p in garment.subs}
    seam(pieces[left[1]], -1, pieces[right[1]], -1)
pattern = garment.assembly().pattern
(out/'camp-clothes.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=cm), indent=2,
                                                default=lambda value: value.tolist()))

fig, axes = plt.subplots(2, 3, figsize=(15, 9))
for ax, family, colour in zip(axes.flat, [*blocks, 'Camp collar', 'Trouser turn-up', 'Button placket'],
                              ['#dba121', '#dba121', '#d3bf9d', '#dba121', '#d3bf9d', '#dba121']):
    x_offset = 0
    for name, piece in pattern['panels'].items():
        if not (name.startswith(family) or (family == 'Short sleeve' and name.startswith('Printed sleeve'))):
            continue
        pts = np.array(piece['vertices'], dtype=float)
        if family in blocks and name.startswith(family):
            pts[1:-1, 1] -= pts[-2, 1]
            pts[0, 1], pts[-1, 1] = pts[1, 1], 0
        pts[:, 0] += x_offset - pts[:, 0].min()
        ax.fill(*pts.T, color=colour, ec='#3b3429', lw=.8)
        for stitching in pattern['stitches']:
            for side in stitching[:2]:
                if side['panel'] == name:
                    ends = piece['edges'][side['edge']]['endpoints']
                    ax.plot(*pts[ends].T, color='#2f685a', lw=1.1)
        ax.text(pts[:, 0].mean(), -6, name.removeprefix(family).strip(), ha='center', fontsize=8)
        x_offset = pts[:, 0].max() + 4
    ax.set(title=family, xticks=[], ylabel='cm', ylim=(-11, None))
    ax.set_aspect('equal')
fig.suptitle('MU-SOL-NICO  /  GarmentCode camp shirt and pleated linen', x=.05, ha='left')
fig.tight_layout()
fig.savefig(out/'pattern.png', dpi=135)
print(len(pattern['panels']), 'panels,', len(pattern['stitches']), 'seams')
