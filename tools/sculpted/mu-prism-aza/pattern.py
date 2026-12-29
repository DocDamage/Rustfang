"""Draft Aza's halter bodice and flared catsuit with GarmentCode."""

import json
import sys
from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM = 0.218
OUT = Path('art/pedestrians/MU-PRISM-AZA/pattern')
OUT.mkdir(parents=True, exist_ok=True)
pattern = pg.Component('Aza stage catsuit')
cuts = {}


def panel(name, vertices):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*vertices, loop=True)
    pattern.subs.append(piece)
    return piece


def stitch(left, li, right, ri):
    pattern.stitching_rules.append(
        (pg.Interface(left, left.edges[li]), pg.Interface(right, right.edges[ri]))
    )


def circumference(width, depth):
    angle = np.linspace(0, 2 * np.pi, 361)
    return float(np.hypot(np.diff(width * np.cos(angle)), np.diff(depth * np.sin(angle))).sum())


def draft(name, rows, pieces, shares, values=None):
    hem = rows[-1][0]
    for suffix, share in zip(pieces, shares):
        edge = [[share * circumference(w, f) * CM, (hem - y) * CM] for y, _, _, w, f in rows]
        piece = panel(name + ' ' + suffix, [[0, edge[0][1]], *edge, [0, 0]])
        if suffix.endswith('back'):
            front = pattern.subs[-2]
            for i in range(1, len(rows)):
                stitch(front, i, piece, i)
    cuts[name] = {
        'panels': [name + ' ' + suffix for suffix in pieces],
        'sections': [[y, x, d, f/w] for y, x, d, w, f in rows],
        'details': values or {},
    }


draft('Halter', [
    (153, 0, -2, 21, 24), (175, 0, -4, 40, 35),
    (201, 0, 1, 63, 46), (226, 0, 7, 70, 51),
    (248, 0, 3, 66, 51), (283, 0, -2, 54, 44),
    (316, 0, -2, 56, 42),
], ['left front', 'left back', 'right front', 'right back'], [.25]*4,
      {'plunge': 283, 'plungeWidths': [13.2, 23, 23, 18, 11, 0]})
draft('Hip', [
    (303, 0, -3, 58, 43), (337, 0, -5, 70, 54),
    (368, 0, -10, 85, 62), (398, 0, -10, 93, 62),
    (419, 0, -8, 94, 57), (439, 0, -6, 93, 55),
], ['left front', 'left back', 'right front', 'right back'], [.25]*4)
draft('Flare', [
    (402, 48, -8, 45, 54), (435, 50, -7, 45, 54),
    (488, 53, -4, 42, 48), (528, 57, 1, 38, 43),
    (570, 63, 7, 33, 40), (605, 67, 3, 31, 38),
    (660, 72, -3, 45, 46), (718, 79, -6, 59, 58),
    (774, 87, -7, 74, 73), (822, 93, -5, 86, 86),
], ['front', 'back'], [.5, .5], {'insertTip': 584, 'insertArc': 1.37})
insert = panel('Opal godet', [[0, 0], [14.9, 0], [0, (822 - 584)*CM], [-14.9, 0]])
front_leg, rear_leg = pattern.subs[-3:-1]
stitch(front_leg, -1, rear_leg, -1)
stitch(pattern.subs[0], -2, pattern.subs[4], 0)
stitch(pattern.subs[2], -2, pattern.subs[6], 0)

spec = pattern.assembly().pattern
ordered = {piece.name: spec['panels'][piece.name] for piece in pattern.subs}
spec['panels'] = ordered
(OUT/'uniform.json').write_text(json.dumps({'pattern': spec, 'cuts': cuts}, indent=2,
                                        default=lambda value: value.tolist()))

fig, axes = plt.subplots(1, 3, figsize=(15, 4.6), gridspec_kw={'width_ratios': [1.15, 1, .9]})
for ax, family, colour in zip(axes, ('Halter', 'Hip', 'Flare'), ('#252f8e', '#263b9f', '#1a2684')):
    offset = 0
    for name, data in ordered.items():
        if not (name.startswith(family) or (family == 'Flare' and name == insert.name)):
            continue
        x, y = np.array(data['vertices']).T
        x = x - x.min()
        y = y - y.min()
        ax.fill(x+offset, y, color='#d0c6e3' if name == insert.name else colour, ec='#161d50')
        ax.text(offset+x.max()/2, -5, name.split(' ', 1)[1], ha='center', fontsize=8)
        offset += x.max()+5
    ax.set_title(family)
    ax.set(xticks=[], ylabel='cm')
    ax.set_aspect('equal')
    ax.set_ylim(-8, None)
fig.suptitle('MU-PRISM-AZA   /   GarmentCode halter catsuit and opal godet', ha='left', x=.03)
fig.savefig(OUT/'pattern.png', bbox_inches='tight', dpi=140)
print(len(ordered), 'panels,', len(spec['stitches']), 'stitches')
