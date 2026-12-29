"""Cut Alba's silk top, gathered flounces and palazzo trousers in GarmentCode."""
import json
import sys
from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-SOL-ALBA/pattern')
OUT.mkdir(parents=True, exist_ok=True)
SCALE = 180 / 827
garment = pg.Component('Alba palazzo and one-shoulder stage top')
fit = {
    'bodice': [(166, 0, -12, 85, 43), (192, 0, -10, 80, 52), (217, 0, -9, 75, 57),
               (236, 0, -8, 71, 57), (259, 0, -9, 66, 49), (281, 0, -11, 62, 43)],
    'belt': [(274, 0, -11, 62, 44), (288, 0, -12, 61, 43), (303, 0, -12, 62, 44),
             (318, 0, -12, 66, 45)],
    'seat': [(309, 0, -12, 62, 44), (328, 0, -12, 69, 46), (354, 0, -17, 80, 55),
             (383, 0, -20, 90, 62), (406, 0, -17, 96, 61), (435, 0, -10, 99, 54)],
    'palazzo': [(309, 33, -12, 28, 37), (350, 40, -14, 42, 46), (391, 50, -16, 46, 55),
                (431, 51, -12, 49, 51), (473, 53, -5, 50, 46), (526, 55, -1, 54, 49),
                (581, 60, 2, 56, 51), (650, 67, 3, 63, 58), (720, 72, 3, 65, 64),
                (780, 77, 4, 68, 70), (807, 79, 5, 69, 72)],
    'ruffles': [{'drop': 68, 'radius': 54, 'gather': 7.5, 'span': 2.50},
                {'drop': 93, 'radius': 64, 'gather': 10.0, 'span': 2.72}],
    'sash': {'top': 310, 'fall': 214, 'width': 186, 'gather': 14},
}
swatches = {}


def panel(name, points, color):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*[list(v) for v in points], loop=True)
    garment.subs.append(piece)
    swatches[name] = color
    return piece


def stitch(first, edges_first, second, edges_second):
    garment.stitching_rules.append((pg.Interface(first, [first.edges[i] for i in edges_first]),
                                    pg.Interface(second, [second.edges[i] for i in edges_second])))


def fitted_pair(name, rows, color, upper_shift=0):
    theta = np.linspace(0, 2*np.pi, 256)
    half_cut = [(np.hypot(np.diff(w*np.sin(theta)), np.diff(r*np.cos(theta))).sum()*SCALE/4,
                 (rows[-1][0]-y)*SCALE) for y, _, _, w, r in rows]
    left = [(-x, y-upper_shift*i/max(1, len(rows)-1)) for i, (x, y) in enumerate(half_cut)]
    right = list(reversed(half_cut))
    front = panel(name+' front', left+right, color)
    back = panel(name+' back', left+right, color)
    seam = list(range(len(rows)-1))
    stitch(front, seam, back, seam)
    seam = list(range(len(rows), 2*len(rows)-1))
    stitch(front, seam, back, seam)
    return front, back


top = fitted_pair('Single shoulder bodice', fit['bodice'], '#bd392c', 3)
belt = fitted_pair('Fitted double welt', fit['belt'], '#1f3632')
for piece in top:
    stitch(piece, [len(fit['bodice'])-1], belt[top.index(piece)], [-1])
for side in ('Left', 'Right'):
    leg = fitted_pair(side+' palazzo', fit['palazzo'], '#24504b')
    for i, piece in enumerate(leg):
        stitch(piece, [-1], belt[i], [len(fit['belt'])-1])
for layer, flounce in enumerate(fit['ruffles'], 1):
    theta = np.linspace(-flounce['span']/2, flounce['span']/2, 10)
    r = flounce['radius']*SCALE
    inner = [(r*np.sin(t), r*(1-np.cos(t))) for t in theta]
    outer = [((r+flounce['drop']*SCALE)*np.sin(t), r-(r+flounce['drop']*SCALE)*np.cos(t))
             for t in theta[::-1]]
    piece = panel('Shoulder flounce '+str(layer), inner+outer, '#d94c36')
    stitch(piece, list(range(9)), top[layer-1], [-1])
    gathered_length = (65+flounce['span']*11)*SCALE
    front = panel('Neckline continuation '+str(layer), [(0,0), (gathered_length*.4,1.7),
                  (gathered_length,3.1), (gathered_length+4.2,7.2), (gathered_length*.81,11.4),
                  (gathered_length*.44,13.6), (1.4,8.7)], '#d94c36')
    stitch(front, [0,1], top[layer-1], [0])
    stitch(front, [2], piece, [9])
sash = fit['sash']
stream = panel('Gathered spiral hip drape', np.asarray([(0, 0), (40, 0), (70, 26),
               (sash['width'], 68), (127, 138), (70, sash['fall']), (18, 145)])*SCALE, '#d44230')
stitch(stream, [0], belt[0], [1])

pattern = garment.assembly().pattern
(OUT/'uniform.json').write_text(json.dumps({'pattern': pattern, 'fit': fit}, indent=2,
                                           default=lambda array: array.tolist()))
fig, axis = plt.subplots(figsize=(17, 8))
offset = 0
for name, data in pattern['panels'].items():
    x, y = np.asarray(data['vertices']).T
    x, y = x-x.min(), y-y.min()
    axis.fill(x+offset, y, facecolor=swatches[name], edgecolor='#c3a476', linewidth=.9)
    axis.text(offset+x.max()*.5, -2, name, ha='right', va='top', rotation=37, size=8)
    offset += x.max()+3
axis.set_aspect('equal')
axis.set_xticks([])
axis.set_ylabel('cm')
axis.set_title('Alba / Sol de Cobre   ·   GarmentCode cutting plan', loc='left')
fig.savefig(OUT/'pattern.png', dpi=142, bbox_inches='tight')
print(f"{len(pattern['panels'])} GarmentCode cut panels and {len(pattern['stitches'])} stitch segments")
