"""GarmentCode draft for June's western shirt, high-rise bell-bottoms and boot uppers."""
import json
import sys
from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-BRIAR-JUNE/pattern')
OUT.mkdir(parents=True, exist_ok=True)
SCALE = 172 / 850
garment = pg.Component('June western stage tailoring')
fit, colors = {}, {}


def panel(name, points, color):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*[list(v) for v in points], loop=True)
    garment.subs.append(piece)
    colors[name] = color
    return piece


def stitch(first, i, second, j):
    garment.stitching_rules.append((pg.Interface(first, first.edges[i]), pg.Interface(second, second.edges[j])))


def draft(name, rows, count, color, split=False):
    fit[name] = rows
    angle = np.linspace(0, 2*np.pi, 384)
    edge = []
    for y, _, _, w, r in rows:
        perimeter = np.hypot(np.diff(w*np.sin(angle)), np.diff(r*np.cos(angle))).sum()
        edge.append((perimeter*SCALE/(2*count), (rows[-1][0]-y)*SCALE))
    outline = edge + [(-x, y) for x, y in reversed(edge)]
    cuts = [panel(f'{name} {i+1:02}', outline, color) for i in range(count)]
    for i in range(count-int(split)):
        for j in range(len(rows)-1):
            stitch(cuts[i], j, cuts[(i+1)%count], 2*len(rows)-2-j)
    return cuts


shirt = draft('Shirt', [(139,0,-12,23,24), (155,0,-11,37,29), (168,0,-14,68,34),
                       (182,0,-13,82,40), (200,0,-11,84,48), (223,0,-8,72,55),
                       (251,0,-5,64,48), (279,0,-7,60,41), (299,0,-7,61,42),
                       (327,0,-7,70,46)], 4, '#34483c', True)
sleeve = draft('Sleeve', [(169,74,-12,15,22), (181,84,-11,23,29), (202,91,-10,24,29),
                         (227,98,-9,24,26), (250,104,-8,23,26), (275,107,-9,21,23),
                         (302,109,-7,21,22), (324,110,-5,20,21), (342,111,-4,20,21)], 2, '#34483c')
draft('Cuff', [(322,110,-5,21,22), (326,111,-4,26,24), (338,112,-4,27,25),
               (347,112,-3,23,22), (351,112,-3,21,20)], 2, '#928c72')
waist = draft('Waist', [(321,0,-8,66,41), (338,0,-9,68,43), (361,0,-10,82,52),
                       (390,0,-13,92,56), (414,0,-12,94,55), (435,0,-11,86,46)], 4, '#303341')
leg = draft('Flare', [(377,48,-11,40,46), (400,50,-13,46,52), (431,52,-13,48,54),
                       (455,57,-10,44,45), (484,62,-5,38,39), (533,68,-2,36,33),
                       (567,72,0,35,34), (592,75,-3,40,33), (632,77,-8,43,34),
                       (690,82,-10,48,42), (746,88,-7,56,47), (793,91,-2,64,54),
                       (822,94,3,66,57)], 2, '#303341')
draft('Boot upper', [(755,87,-10,22,27), (783,87,-8,23,28), (809,89,-6,19,24),
                    (825,90,-4,18,22), (842,91,8,23,37)], 2, '#80512c')
collar = panel('Point collar', [(0,0),(23,0),(27,5),(18,5.4),(5,7)], '#566958')
yoke = panel('Pointed yoke', [(0,6),(8,9),(15,8),(26,13),(29,0),(21,4),(11,0),(1,2)], '#40574b')
pocket = panel('Shield pocket', [(0,10),(11,10),(10,2),(5,0),(1,2)], '#393d49')
stitch(collar, 0, shirt[0], -1)
stitch(yoke, 0, shirt[0], 4)
stitch(yoke, 3, sleeve[0], 3)
stitch(waist[0], len(fit['Waist'])-1, leg[0], -1)
stitch(pocket, 0, waist[2], 2)

spec = garment.assembly().pattern
(OUT/'uniform.json').write_text(json.dumps({'pattern':spec, 'fit':fit}, indent=2, default=lambda a:a.tolist()))
fig, axis = plt.subplots(figsize=(15, 8))
for prefixes, vertical in [(('Shirt','Sleeve','Cuff','Point'),106),
                           (('Waist','Shield','Boot'),10), (('Flare',),0)]:
    offset = 145 if prefixes == ('Flare',) else 0
    for name, data in spec['panels'].items():
        if not name.startswith(prefixes):
            continue
        x, y = np.asarray(data['vertices']).T
        x -= x.min()
        axis.fill(x+offset,y+vertical,color=colors[name],edgecolor='#a58449',linewidth=.8)
        axis.text(offset+x.max()*.5,vertical-3,name,ha='center',va='top',size=7,rotation=23)
        offset += x.max()+2
axis.set_aspect('equal')
axis.set_ylabel('cm')
axis.set_xticks([])
axis.set_title('June / Briar County   ·   GarmentCode cut panels and fitted sections',loc='left')
fig.savefig(OUT/'pattern.png',bbox_inches='tight',dpi=138)
print(f"{len(spec['panels'])} cut panels, {len(spec['stitches'])} stitch segments")
