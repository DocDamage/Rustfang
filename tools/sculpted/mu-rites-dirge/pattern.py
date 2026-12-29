"""Draft Dirge's split frock coat, standing collar, waistcoat and gathered trousers."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

out = Path('art/pedestrians/MU-RITES-DIRGE/pattern')
out.mkdir(parents=True, exist_ok=True)
garment = pg.Component('Dirge | Last Rites FM broadcast tailoring')
pieces = {}
blocks = {}
cm = .2357142857


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*[list(point) for point in points], loop=True)
    pieces[name] = piece
    garment.subs.append(piece)
    return name


def sew(first, edge, second, matching):
    a, b = pieces[first], pieces[second]
    garment.stitching_rules.append((pg.Interface(a, a.edges[edge]), pg.Interface(b, b.edges[matching])))


def cut(name, rows, power, quarters, split=None, shoulders=0):
    bottom = rows[-1][0]
    angles = np.linspace(0, np.pi/2, 256)
    measures = []
    points = []
    for y, x, depth, width, radius in rows:
        arc = np.hypot(np.diff(np.sin(angles)**power), radius/width*np.diff(np.cos(angles)**power)).sum()
        measures.append([y, x, depth, radius/width, arc])
        points.append([width*arc*cm*quarters, (bottom-y)*cm])
    panels = {}
    for side in ('left', 'right'):
        outer = [[0, points[0][1]], *points, [0, 0]]
        face = panel(f'{name} {side} front', outer)
        rear = panel(f'{name} {side} back', outer+([[0,(bottom-split)*cm]] if split else []))
        panels[side] = [face, rear]
        for edge in range(1+shoulders, len(rows)):
            sew(face, edge, rear, edge)
        if quarters == 2:
            sew(face, -1, rear, -1)
    if split:
        sew(panels['left'][1], -1, panels['right'][1], -1)
    blocks[name] = dict(rows=measures, panels=panels, quarters=quarters, power=power, bottom=bottom)


cut('Broadcloth', [
    (110, 0, -5, 56, 61), (128, 0, -4, 89, 73), (151, 0, -1, 110, 86),
    (178, 0, 2, 112, 90), (208, 0, 3, 113, 91), (247, 0, 4, 112, 93),
    (284, 0, 5, 111, 94), (322, 0, 3, 110, 92), (357, 0, 2, 112, 89),
    (399, 0, 0, 114, 89), (449, 0, -3, 122, 95), (509, 0, -5, 132, 109),
    (574, 0, -6, 146, 122), (631, 0, -6, 158, 131), (674, 0, -6, 166, 139),
], .84, 1, split=482, shoulders=4)
cut('Full sleeves', [
    (131, 94, -2, 19, 38), (150, 110, 0, 31, 52), (178, 123, 0, 32, 55),
    (211, 129, 1, 33, 55), (246, 135, 2, 34, 53), (278, 141, 3, 35, 49),
    (309, 148, 5, 35, 43), (340, 149, 7, 32, 40), (368, 151, 8, 28, 34),
    (400, 148, 9, 25, 32), (412, 147, 9, 23, 30),
], .9, 2, shoulders=3)
cut('Pinstripe waistcoat', [
    (125, 0, 2, 45, 58), (152, 0, 3, 79, 73), (178, 0, 5, 98, 79),
    (218, 0, 6, 105, 84), (254, 0, 7, 105, 86), (284, 0, 6, 102, 84),
    (319, 0, 5, 97, 81), (351, 0, 5, 94, 78), (363, 0, 5, 92, 74),
], .89, 1)
cut('Gathered trousers', [
    (354, 53, 2, 61, 69), (388, 54, 2, 62, 70), (435, 58, 2, 57, 63),
    (480, 61, 1, 54, 58), (532, 63, 0, 52, 56), (577, 66, -2, 51, 54),
    (614, 69, -4, 49, 50), (652, 72, -4, 46, 45), (682, 74, -2, 46, 44),
    (706, 74, 1, 41, 40), (718, 74, 2, 31, 34),
], .9, 2)

for side in ('left', 'right'):
    panel(f'Standing collar {side}', [[0, 0], [28, 1], [36, 5], [30, 12], [13, 14], [0, 13]])
    panel(f'Notched lapel {side}', [[0, 0], [6, 2], [9, 20], [15, 29], [7, 37], [2, 35]])
    panel(f'Storm yoke {side}', [[0, 0], [20, 0], [30, 7], [24, 13], [8, 17], [0, 12]])
    panel(f'Split pinstripe skirt {side}', [[0, 0], [23, 0], [24, 30], [6, 33], [0, 29]])
    cuff = panel(f'Cuff facing {side}', [[0, 0], [46, 0], [46, 9], [0, 9]])
    sew(cuff, 1, cuff, 3)
    for face in ('front','back'):
        for edge in (1,2,3):
            sew(f'Broadcloth {side} {face}',edge,f'Full sleeves {side} {face}',edge)
        sew(f'Full sleeves {side} {face}',len(blocks['Full sleeves']['rows']),cuff,0 if face=='front' else 2)
    sew(f'Standing collar {side}',0,f'Broadcloth {side} back',0)
sew('Standing collar left', 5, 'Standing collar right', 5)
pattern = garment.assembly().pattern
(out/'broadcast-wardrobe.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=cm),
                                                       indent=2, default=lambda value: value.tolist()))
families = [*blocks, 'Standing collar', 'Notched lapel', 'Storm yoke', 'Cuff facing', 'Split pinstripe skirt']
fig, axes = plt.subplots(3, 3, figsize=(15, 12))
for ax, group in zip(axes.flat, families):
    cursor = 0
    for name, piece in pattern['panels'].items():
        if not name.startswith(group):
            continue
        vertices = np.array(piece['vertices'], dtype=float)
        vertices[:, 0] += cursor - vertices[:, 0].min()
        ax.fill(*vertices.T, color='#4d4138', ec='#896a39', lw=.9)
        for stitch in pattern['stitches']:
            for edge in stitch[:2]:
                if edge['panel'] == name:
                    ends = piece['edges'][edge['edge']]['endpoints']
                    ax.plot(*vertices[ends].T, color='#babb60', lw=.8)
        ax.text(vertices[:, 0].mean(), -4.5, name.removeprefix(group).strip(), ha='center', fontsize=7)
        cursor = vertices[:, 0].max()+2
    ax.set(title=group, xticks=[], ylabel='cm', ylim=(-9, None))
    ax.set_aspect('equal')
fig.suptitle('MU-RITES-DIRGE  /  GarmentCode broadcloth and pinstripe wardrobe', x=.06, ha='left')
fig.tight_layout()
fig.savefig(out/'pattern.png', dpi=130)
print(len(pattern['panels']), 'panels,', len(pattern['stitches']), 'seams')
