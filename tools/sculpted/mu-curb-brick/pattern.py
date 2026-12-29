"""Brick's GarmentCode draft from the orthographic workwear elevations."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


SCALE_CM = 194 / (863 - 16.5)
out = Path('art/pedestrians/MU-CURB-BRICK/pattern')
out.mkdir(parents=True, exist_ok=True)
garment = pg.Component('Brick | workshop overalls and racerback')
blocks = {}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*map(list,points), loop=True)
    garment.subs.append(piece)
    return piece


def seam(one, a, other, b):
    garment.stitching_rules.append((pg.Interface(one, one.edges[a]), pg.Interface(other, other.edges[b])))


def around(name, rows, power):
    angle = np.linspace(0, np.pi/2, 150)
    unit = np.stack([np.sin(angle)**power, np.cos(angle)**power], axis=1)
    dimensions, points = [], []
    for y, x, depth, wide, deep in rows:
        arc = np.linalg.norm(np.diff(unit*[wide, deep], axis=0), axis=1).sum()
        if rows[0][1] > 0:
            arc *= 2
        dimension = [y, x, depth, deep/wide, arc/wide]
        dimensions.append(dimension)
        points.append([arc*SCALE_CM, (rows[-1][0]-y)*SCALE_CM])
    panels = []
    for side in ('L', 'R'):
        front = panel(f'{name} {side} front', [[0, points[0][1]], *points, [0, 0]])
        back = panel(f'{name} {side} back', [[0, points[0][1]], *points, [0, 0]])
        for edge in range(1, len(rows)):
            seam(front, edge, back, edge)
        if rows[0][1] > 0:
            seam(front, -1, back, -1)
        panels.extend([front, back])
    if rows[0][1] == 0:
        seam(panels[0], -1, panels[2], -1)
        seam(panels[1], -1, panels[3], -1)
    blocks[name] = dict(panels=[p.name for p in panels], dimensions=dimensions, power=power,
                        quarters=1 if rows[0][1] == 0 else 2)


def bib(name, rows):
    hem = rows[-1][0]
    x = [w*SCALE_CM for _, w in rows]
    piece = panel(name, [[0, (hem-rows[0][0])*SCALE_CM],
                         *[(u, (hem-y)*SCALE_CM) for (y, _), u in zip(rows, x)], [0, 0]])
    blocks[name] = dict(panels=[piece.name], top=rows[0][0])
    return piece


around('Mustard knit', [
    (117, 0, -5, 46, 49), (129, 0, -6, 64, 59), (149, 0, -4, 94, 70),
    (170, 0, -2, 105, 79), (192, 0, 0, 109, 87), (219, 0, 2, 109, 89),
    (252, 0, 5, 106, 88), (289, 0, 6, 101, 84), (321, 0, 6, 102, 83),
    (354, 0, 5, 104, 83), (371, 0, 4, 100, 83),
], .88)
around('Overall seat', [
    (332, 0, 5, 100, 84), (351, 0, 5, 105, 85), (377, 0, 2, 109, 87),
    (405, 0, 0, 113, 89), (431, 0, -1, 114, 85), (454, 0, -1, 113, 76),
    (479, 0, -3, 109, 65),
], .79)
around('Overall leg', [
    (396, 55, 0, 52, 75), (425, 57, 0, 59, 79), (455, 62, 1, 60, 75),
    (489, 67, 0, 61, 68), (525, 71, -2, 62, 60), (566, 75, -4, 61, 56),
    (607, 77, -4, 60, 54), (643, 78, -8, 57, 54), (679, 82, -7, 54, 52),
    (712, 84, -6, 57, 51), (745, 86, -7, 54, 48), (767, 88, -5, 49, 44),
    (791, 90, -6, 42, 42), (810, 91, -5, 40, 36),
], .84)
front = bib('Front bib', [(197, 52), (220, 58), (258, 65), (291, 79), (320, 95), (341, 103)])
back = bib('Back bib', [(179, 24), (202, 41), (239, 50), (278, 64), (310, 85), (342, 103)])

for side in ('L', 'R'):
    strap = panel(f'Suspender {side}', [[0, 0], [5.6, 0], [5.6, 35.6], [0, 35.6]])
    seam(front, 0, strap, 0)
    seam(back, 0, strap, 2)
    pocket = panel(f'Cargo {side}', [[0, 1], [1, 0], [14.3, 0], [16, 1.1], [16, 25], [0, 25]])
    lid = panel(f'Cargo flap {side}', [[0, 9], [0, 1], [1, 0], [15, 0], [16, 1], [16, 9]])
    seam(pocket, -2, lid, -1)
    knee = panel(f'Knee reinforcement {side}', [[0, 0], [15, 0], [16, 15], [0, 15]])
    rear = panel(f'Rear patch pocket {side}', [[0, 16], [0, 1], [1, 0], [15, 0], [16, 1], [16, 16]])
    rear_lid = panel(f'Rear welt {side}', [[0, 0], [15, 0], [15, 4.5], [0, 4.5]])
    seam(rear, -1, rear_lid, 0)
    cuff = panel(f'Overall cuff {side}', [[0, 0], [59, 0], [59, 5.8], [0, 5.8]])
    seam(cuff, 1, cuff, 3)

patch = panel('Front pocket', [[0, 0], [.7, -.8], [21, -.8], [22, 0], [22, 18.5], [0, 18.5]])
belt = panel('Waist facing', [[0, 0], [134, 0], [134, 4.9], [0, 4.9]])
seam(belt, 1, belt, 3)
rag = panel('Cotton shop towel', [[0, 0], [10, -1.2], [24, 1.7], [24, 46], [0, 46]])

pattern = garment.assembly().pattern
(out/'workwear.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=SCALE_CM), indent=2,
                                              default=lambda value: value.tolist()))
fig, axes = plt.subplots(2, 3, figsize=(16, 9))
families = ['Mustard knit', 'Overall seat', 'Overall leg', 'Front bib', 'Cargo', 'Cotton shop towel']
for axis, family in zip(axes.flat, families):
    names = [n for n in pattern['panels'] if n.startswith(family)]
    if family in ('Mustard knit', 'Overall seat', 'Overall leg'):
        names = names[:2]
    if family == 'Front bib':
        names += ['Back bib', 'Front pocket', 'Suspender L']
    if family == 'Cargo':
        names = ['Cargo L', 'Cargo flap L', 'Knee reinforcement L', 'Rear patch pocket L']
    offset = 0
    for name in names:
        shape = pattern['panels'][name]
        xy = np.array(shape['vertices'], dtype=float)
        xy += (offset-xy[:, 0].min(), -xy[:, 1].min())
        axis.fill(*xy.T, facecolor='#c58d37' if family.startswith('Mustard') else '#40516b',
                  edgecolor='#272933', linewidth=.8)
        for stitch in pattern['stitches']:
            for endpoint in stitch[:2]:
                if endpoint['panel'] == name:
                    i, j = shape['edges'][endpoint['edge']]['endpoints']
                    axis.plot(*xy[[i, j]].T, color='#d5aa63', linewidth=1.1)
        axis.text(xy[:, 0].mean(), -5, name.split()[-1], fontsize=8, ha='center')
        offset = xy[:, 0].max()+3
    axis.set(title=family, xticks=[], ylabel='cm', ylim=(-8, None), aspect='equal')
fig.suptitle('MU-CURB-BRICK  /  GarmentCode bib overalls and workshop knit', fontsize=17, x=.07, ha='left')
fig.tight_layout()
fig.savefig(out/'pattern.png', dpi=135)
print(len(pattern['panels']), 'panels,', len(pattern['stitches']), 'seams')

