"""Draft Séance’s canvas coverall, pointed hood, and applied pocket pieces."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

out = Path('art/pedestrians/MU-RITES-SEANCE/pattern')
out.mkdir(parents=True, exist_ok=True)
cm = .22
garment = pg.Component('Séance | hood and canvas coverall')
blocks = {}
pieces = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(piece)
    pieces[name] = piece
    return piece


def seam(a, edge_a, b, edge_b):
    garment.stitching_rules.append((pg.Interface(a, a.edges[edge_a]),
                                     pg.Interface(b, b.edges[edge_b])))


def cut(name, rows, power, quarters, start=1):
    """Convert the measured section arcs into flat front and back cut edges."""
    hem = rows[-1][0]
    angles = np.linspace(0, np.pi/2, 256)
    measured, points = [], []
    for y, x, depth, width, radius in rows:
        arc = np.hypot(np.diff(np.sin(angles)**power),
                       radius/width*np.diff(np.cos(angles)**power)).sum()
        measured.append([y, x, depth, radius/width, arc])
        points.append([arc*width*cm*quarters, (hem-y)*cm])
    pairs = {}
    for side in ('left', 'right'):
        front, back = [panel(f'{name} {side} {face}', [[0, points[0][1]], *points, [0, 0]])
                       for face in ('front', 'back')]
        pairs[side] = [front.name, back.name]
        for edge in range(start, len(rows)):
            seam(front, edge, back, edge)
        if quarters == 2:
            seam(front, -1, back, -1)
    blocks[name] = dict(rows=measured, panels=pairs, power=power, quarters=quarters, hem=hem)


cut('Jacket', [
    (133, 0, -4, 36, 35), (145, 0, -4, 57, 48), (158, 0, -4, 88, 55),
    (175, 0, -2, 103, 56), (201, 0, 1, 104, 61), (229, 0, 5, 96, 64),
    (258, 0, 6, 93, 63), (285, 0, 7, 88, 61), (310, 0, 6, 76, 56),
    (334, 0, 5, 75, 56), (354, 0, 4, 68, 54),
], .86, 1, 6)
seam(pieces['Jacket left back'], -1, pieces['Jacket right back'], -1)

cut('Sleeve', [
    (161, 79, -3, 12, 26), (174, 87, -4, 24, 40), (191, 94, -3, 31, 44),
    (220, 105, -1, 29, 38), (249, 111, 0, 26, 33), (279, 119, 2, 26, 34),
    (313, 125, 3, 27, 36), (341, 125, 4, 22, 29), (365, 126, 6, 25, 32),
    (385, 121, 8, 21, 22), (398, 120, 8, 16, 17), (418, 118, 9, 16, 16),
], .90, 2)

cut('Cargo leg', [
    (338, 34, 6, 39, 56), (367, 40, 6, 44, 59), (403, 43, 5, 45, 62),
    (449, 47, 3, 46, 61), (487, 53, 1, 46, 56), (523, 55, -1, 44, 51),
    (562, 60, -1, 43, 46), (605, 62, 0, 43, 45), (641, 61, 0, 51, 46),
    (672, 63, 2, 46, 44), (702, 66, 1, 49, 43), (725, 72, -1, 43, 36),
    (748, 72, -2, 32, 28), (755, 72, -1, 29, 24),
], .88, 2)

for side in ('left', 'right'):
    jacket = pieces[f'Jacket {side} front']
    sleeve = pieces[f'Sleeve {side} front']
    seam(jacket, 4, sleeve, 2)
    seam(jacket, 5, sleeve, 3)
    seam(pieces[f'Jacket {side} back'], 4, pieces[f'Sleeve {side} back'], 2)
    seam(pieces[f'Jacket {side} back'], 5, pieces[f'Sleeve {side} back'], 3)
    pocket = panel('Bellows cargo pocket '+side, [[0, 23], [14.5, 23], [14.5, 2], [13.3, 0], [0.9, 0], [0, 1.8]])
    bellows = panel('Pocket gusset '+side, [[0, 0], [56, 0], [56, 1.8], [0, 1.8]])
    flap = panel('Cargo pocket flap '+side, [[0, 7.5], [15.3, 7.5], [14.9, 1], [13.8, 0], [1.5, 0], [.2, .9]])
    seam(pocket, 0, flap, 0)
    seam(pocket, 2, bellows, 0)
    panel('Rear patch pocket '+side, [[0, 16.5], [11.8, 16.5], [11.2, 2.1], [6.2, 0], [.4, 2.2]])
    for name, width, depth in [('Wrist cuff', 24, 5.5), ('Lower reflective tape', 57, 4.3),
                               ('Upper sleeve tape', 46, 3.2), ('Lower sleeve tape', 43, 3.2),
                               ('Harness webbing', 6, 45)]:
        strip = panel(f'{name} {side}', [[0, 0], [width, 0], [width, depth], [0, depth]])
        if name != 'Harness webbing':
            seam(strip, 1, strip, 3)

hood = [[0, 0], [14.1, .8], [18, 5.3], [17.2, 14.6], [13.9, 23.7],
        [9.8, 27.3], [4.5, 26.7], [2.2, 21.7], [1, 12.9]]
first, second = [panel('Hood '+side, hood) for side in ('left', 'right')]
for edge in (1, 2, 3, 4, 5):
    seam(first, edge, second, edge)
panel('Fly facing', [[0, 0], [4.2, 0], [4.2, 26], [0, 28]])
panel('Waist reinforcement', [[0, 0], [87, 0], [87, 5], [0, 5]])

data = garment.assembly().pattern
(out/'coverall.json').write_text(json.dumps(dict(pattern=data, blocks=blocks, cm=cm),
                                           indent=2, default=lambda value: value.tolist()))

fig, axes = plt.subplots(2, 3, figsize=(16, 9))
families = ['Jacket', 'Sleeve', 'Cargo leg', 'Hood', 'Bellows cargo pocket', 'Harness webbing']
for ax, family in zip(axes.flat, families):
    offset = 0
    for name, piece in data['panels'].items():
        if not name.startswith(family):
            continue
        pts = np.asarray(piece['vertices'], dtype=float)
        pts[:, 0] += offset-pts[:, 0].min()
        ax.fill(*pts.T, color='#838477', ec='#211b17', lw=.8)
        for stitch in data['stitches']:
            for item in stitch[:2]:
                if item['panel'] == name:
                    ends = piece['edges'][item['edge']]['endpoints']
                    ax.plot(*pts[ends].T, color='#d2ae72', lw=1.15)
        ax.text(pts[:, 0].mean(), -6, name.removeprefix(family).strip(), ha='center', fontsize=8)
        offset = pts[:, 0].max()+4
    ax.set(title=family, xticks=[], ylabel='cm', ylim=(-11, None))
    ax.set_aspect('equal')
fig.suptitle('MU-RITES-SEANCE  /  GarmentCode canvas coverall', x=.05, ha='left')
fig.tight_layout()
fig.savefig(out/'pattern.png', dpi=135)
print(len(data['panels']), 'panels,', len(data['stitches']), 'seams')
