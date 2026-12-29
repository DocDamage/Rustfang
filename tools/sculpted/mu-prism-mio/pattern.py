"""Draft Mio's silver bolero, cobalt bodice, knife pleats and boot uppers."""
import json
import sys
from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-PRISM-MIO/pattern')
OUT.mkdir(parents=True, exist_ok=True)
SCALE = 172 / 690
bill = pg.Component('Mio stage tailoring')
fit = {}
colors = {}


def panel(name, coordinates, color):
    p = pg.Panel(name)
    p.edges = pg.EdgeSeqFactory.from_verts(*[list(v) for v in coordinates], loop=True)
    bill.subs.append(p)
    colors[name] = color
    return p


def seam(p, i, q, j):
    bill.stitching_rules.append((pg.Interface(p, p.edges[i]), pg.Interface(q, q.edges[j])))


def cut(name, rows, pieces, color, open_front=False, overlap=0):
    """Flatten the fitted section into equal-length longitudinal seam edges."""
    fit[name] = rows
    fit_height = rows[-1][0] - rows[0][0]
    edge = []
    angle = np.linspace(0, 2 * np.pi, 384)
    for y, x, d, w, r in rows:
        length = np.hypot(np.diff(w * np.sin(angle)), np.diff(r * np.cos(angle))).sum()
        width = ((length + overlap) / pieces) * SCALE
        edge.append((width / 2, (fit_height + rows[0][0] - y) * SCALE))
    outline = edge + [(-x, y) for x, y in reversed(edge)]
    panels = [panel(f'{name} {i + 1:02d}', outline, color) for i in range(pieces)]
    for i in range(len(panels) if not open_front else len(panels) - 1):
        for j in range(len(rows) - 1):
            seam(panels[i], j, panels[(i + 1) % len(panels)], 2 * len(rows) - 2 - j)
    return panels


bodice = cut('Bodice', [(108, 0, 1, 20, 18), (128, 0, 0, 41, 29), (151, 0, 0, 54, 36),
                        (174, 0, 2, 52, 40), (194, 0, 2, 46, 32), (212, 0, 0, 40, 26)], 4, '#3155ad')
shell = cut('Bolero', [(105, 0, -3, 22, 19), (119, 0, -3, 43, 31), (129, 0, -2, 72, 33),
                        (151, 0, 0, 66, 39), (173, 0, 0, 61, 44), (196, 0, 0, 57, 37),
                        (214, 0, -1, 54, 31), (228, 0, -1, 52, 29)], 4, '#c7c7d6', True)
sleeve = cut('Sleeve', [(141, 64, 0, 12, 21), (161, 70, 1, 21, 25), (183, 74, -1, 18, 25),
                        (207, 81, -4, 17, 22), (225, 89, -5, 23, 25), (244, 92, -2, 20, 24),
                        (261, 98, 1, 20, 21), (278, 103, 2, 14, 16), (300, 112, 2, 14, 14)], 4, '#d6d1dd')
cut('Cuff', [(277, 103, 2, 24, 23), (283, 105, 2, 24.5, 23), (307, 114, 2, 22, 21),
             (318, 116, 2, 20.5, 19)], 4, '#e1dfe6')
pleats = cut('Skirt pleat', [(257, 0, 0, 51, 33), (273, 0, 1, 60, 42), (301, 0, 1, 72, 55),
                             (331, 0, 1, 88, 70), (363, 0, 0, 98, 76)], 16, '#d22d78', overlap=95)
cut('Waistband', [(245, 0, 0, 47, 30), (254, 0, 0, 49, 31), (268, 0, 0, 52, 34)], 4, '#c8c4cd')
cut('Boot shaft', [(496, 63, -1, 23, 25), (519, 64, -1, 23, 23), (551, 66, -4, 20, 23),
                   (580, 70, -7, 16, 20), (617, 75, -7, 13, 15), (641, 77, -6, 13, 17),
                   (660, 80, 4, 16, 26)], 4, '#e0dae5')
lapel_left = panel('Lapel left', [(0, 26.5), (8, 28), (16, 23), (9.5, 21.5), (4, 0), (0, 1)], '#d4d2df')
lapel_right = panel('Lapel right', [(0, 26.5), (8, 28), (16, 23), (9.5, 21.5), (4, 0), (0, 1)], '#d4d2df')
seam(lapel_left, -1, shell[0], -1)
seam(lapel_right, -1, shell[-1], -1)

spec = bill.assembly().pattern
(OUT / 'uniform.json').write_text(json.dumps({'pattern': spec, 'fit': fit}, indent=2, default=lambda a: a.tolist()))

fig, ax = plt.subplots(figsize=(17, 7))
first = ['Bodice', 'Bolero', 'Sleeve', 'Cuff', 'Lapel']
for names, height in [(first, 43), (['Skirt', 'Waistband', 'Boot'], 0)]:
    offset = 0
    for name, info in spec['panels'].items():
        if not any(name.startswith(key) for key in names):
            continue
        x, y = np.asarray(info['vertices']).T
        x -= x.min()
        ax.fill(x + offset, y + height, color=colors[name], edgecolor='#2e1937', linewidth=.65)
        ax.text(offset + x.max() / 2, height - 1.3, name, ha='center', va='top', size=6, rotation=24)
        offset += x.max() + 1.15
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('Mio / Prism Crush   ·   GarmentCode pattern and fitted section data', loc='left')
fig.savefig(OUT / 'pattern.png', bbox_inches='tight', dpi=150)
print(f"{len(spec['panels'])} panels, {len(spec['stitches'])} seam segments")
