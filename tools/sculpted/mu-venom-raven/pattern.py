"""Draft Raven's concert jacket, snakeskin trousers, bustier and boots in GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM = 186/856
OUT = Path('art/pedestrians/MU-VENOM-RAVEN/pattern')
garment = pg.Component('Raven stagewear')
blocks = {}


def add_panel(name, points):
    panel = pg.Panel(name)
    panel.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(panel)
    return panel


def stitch(first, a, second, b):
    garment.stitching_rules.append((pg.Interface(first, first.edges[a]), pg.Interface(second, second.edges[b])))


def fit(name, rows, opening=None, close=True):
    block = blocks[name] = dict(rows=rows, panels=[], opening=opening)
    paired = []
    for side in ('Left', 'Right'):
        pieces = []
        for label in ('front', 'back'):
            curve = []
            for index, (y, _, _, width, depth) in enumerate(rows):
                begin = opening[index] if opening and label == 'front' else 0
                a = np.linspace(begin, np.pi/2, 60)
                length = CM*np.sum(np.hypot(width*np.diff(np.sin(a)), depth*np.diff(np.cos(a))))
                curve.append([length, (rows[-1][0]-y)*CM])
            panel = add_panel(f'{side} {name} {label}', [[0, curve[0][1]], *curve, [0, 0]])
            block['panels'].append(panel.name)
            pieces.append(panel)
        for index in range(1, len(rows)):
            stitch(pieces[0], index, pieces[1], index)
        if close:
            stitch(pieces[0], -1, pieces[1], -1)
        paired.append(pieces)
    return paired


jacket = fit('jacket', [
    (150, 0, -8, 24, 36), (162, 0, -9, 45, 41), (178, 0, -8, 76, 48),
    (197, 0, -9, 83, 50), (219, 0, -6, 73, 53), (246, 0, -7, 66, 53),
    (277, 0, -12, 62, 47), (307, 0, -10, 62, 42), (319, 0, -10, 62, 42),
], [.67, .65, .63, .82, .75, .53, .52, .57, .57], close=False)
sleeve = fit('sleeve', [
    (169, 75, -10, 10, 16), (180, 81, -10, 22, 24), (197, 92, -11, 25, 29),
    (227, 96, -9, 23, 26), (260, 100, -6, 22, 24), (293, 105, -2, 23, 24),
    (321, 112, 1, 22, 22), (342, 117, 2, 20, 20),
])
trousers = fit('trousers', [
    (342, 37, -13, 39, 42), (371, 42, -13, 48, 48), (409, 47, -12, 44, 52),
    (448, 55, -7, 38, 48), (472, 58, -7, 36, 45), (516, 65, -3, 31, 40),
    (558, 73, 0, 26, 34), (590, 76, 2, 22, 31), (614, 83, -2, 21, 31),
    (644, 91, -8, 21, 30), (674, 96, -12, 20, 27), (706, 101, -14, 18, 25),
    (743, 104, -17, 15, 22), (773, 106, -18, 14, 22),
])
boot = fit('boot shaft', [
    (677, 99, -12, 28, 36), (696, 101, -13, 24, 32), (721, 104, -15, 21, 28),
    (744, 104, -17, 19, 28), (774, 105, -19, 17, 27), (800, 105, -18, 19, 31),
])
for index, side in enumerate(('Left', 'Right')):
    for bodice, arm in zip(jacket[index], sleeve[index]):
        stitch(bodice, 2, arm, 0)
    lapel = add_panel(f'{side} notched lapel', [[0, 0], [4.2, 1], [10, 16], [6.4, 25], [2.1, 29], [1.4, 23]])
    stitch(jacket[index][0], -1, lapel, -1)
    cup = add_panel(f'{side} lamé bustier', [[0, 0], [7.3, -.5], [14.2, 2], [14.3, 5],
                    [11, 16.9], [4.2, 12], [1.2, 5]])
    lining = add_panel(f'{side} bustier lining', [[0, 0], [7.3, -.5], [14.2, 2], [14.3, 5],
                       [11, 16.9], [4.2, 12], [1.2, 5]])
    stitch(cup, 0, lining, 0)
    vamp = add_panel(f'{side} western boot vamp', [[0, 1], [6, 0], [18, 0], [21, 4], [14, 10], [2, 11]])
    stitch(boot[index][0], -2, vamp, 0)

pattern = garment.assembly().pattern
OUT.mkdir(exist_ok=True, parents=True)
(OUT/'raven.json').write_text(json.dumps(dict(pattern=pattern, blocks=blocks, cm=CM), indent=2,
                                       default=lambda value: value.tolist()))
fig, axes = plt.subplots(2, 3, figsize=(12, 9))
for ax, category, color in zip(axes.flat, ('jacket', 'sleeve', 'trousers', 'boot shaft', 'lapel', 'bustier'),
                               ('#363039', '#302c31', '#6d345b', '#2c2726', '#44313c', '#a64187')):
    cursor = 0
    for name, panel in pattern['panels'].items():
        if category not in name or not name.startswith('Left'):
            continue
        vertices = np.asarray(panel['vertices'], dtype=float)
        vertices[:, 0] += cursor-vertices[:, 0].min()
        ax.fill(*vertices.T, color=color, edgecolor='#232024')
        for pair in pattern['stitches']:
            for edge in pair[:2]:
                if edge['panel'] == name:
                    ax.plot(*vertices[panel['edges'][edge['edge']]['endpoints']].T, color='#e8b468')
        cursor = vertices[:, 0].max()+3
    ax.set(title=category, xticks=[], ylabel='cm', aspect='equal')
fig.suptitle('Raven / Velvet Venom   ·   GarmentCode cutting plan', x=.08, ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=130)
print(len(pattern['panels']), 'GarmentCode panels and', len(pattern['stitches']), 'joined edges')

