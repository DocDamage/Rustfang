"""Cut Jinx's cropped moto jersey and wide cargo jeans from the four-view plate."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-CURB-JINX/pattern')
OUT.mkdir(exist_ok=True, parents=True)
CM_PER_PIXEL = 178 / 838
garment = pg.Component('Jinx / Curb Voltage')
colors = {}

# Image y, lateral center, sagittal center, and the two sectional half-widths.
fit = {
    'jersey': [(147,0,-6,29,23),(156,0,-8,46,32),(166,0,-9,68,38),
               (180,0,-11,78,42),(192,0,-9,73,47),(214,0,-7,67,53),
               (236,0,-9,60,46),(254,0,-11,55,39),(269,0,-11,54,38)],
    'sleeve': [(170,72,-11,9,13),(180,78,-10,17,23),(197,82,-11,21,25),
               (218,85,-10,22,25),(246,91,-8,21,25),(266,95,-7,18,23),
               (286,101,-5,17,21),(304,104,-4,17,21),(326,106,-3,15,21),
               (350,111,-1,17,19),(369,112,2,15,18),(384,111,3,13,13),
               (394,111,4,10,11),(399,111,4,9.6,10.6)],
    'seat': [(320,0,-13,53,35),(339,0,-15,64,42),(365,0,-17,70,51),
             (393,0,-17,79,53),(419,0,-15,85,49),(462,0,-12,91,48)],
    'leg': [(345,34,-14,33,39),(384,39,-16,40,46),(430,45,-13,41,45),
            (467,48,-12,41,42),(501,51,-9,42,38),(531,53,-9,41,37),
            (569,54,-6,44,39),(615,57,-3,45,41),(655,62,-5,51,46),
            (692,67,-8,58,49),(722,70,-10,55,47),(749,72,-13,49,42),
            (773,72,-14,41,34),(797,70,-11,35,30),(813,70,-12,28,26)],
    'pocket': [(-22,0),(22,1),(23,38),(19,99),(-16,103),(-23,97)],
    'flap': [(-23,0),(23,0),(23,29),(-22,32)],
}


def panel(name, vertices, color):
    part = pg.Panel(name)
    part.edges = pg.EdgeSeqFactory.from_verts(*[(np.array(p)*CM_PER_PIXEL).tolist()
                                               for p in vertices], loop=True)
    garment.subs.append(part)
    colors[name] = color
    return part


def join(first, a, second, b):
    garment.stitching_rules.append((pg.Interface(first, [first.edges[i] for i in a]),
                                    pg.Interface(second, [second.edges[i] for i in b])))


def body_cut(section, neck):
    half = [(w, y-section[0][0]) for y, _, _, w, _ in section]
    return [(-w,y) for w,y in half] + half[::-1] + [(0, neck)]


front = panel('Jersey front', body_cut(fit['jersey'], 11), '#d7a509')
back = panel('Jersey back', body_cut(fit['jersey'], 1), '#c8990d')
for edge in (range(4, 8), range(10, 14)):
    join(front, edge, back, edge)
collar = panel('Black collar rib', [(-67,0),(67,0),(67,9),(-67,9)], '#28252b')
join(front, [16,17], collar, [0])
hem = panel('Cropped rib hem', [(-141,0),(141,0),(141,10),(-141,10)], '#302722')
join(front, [8], hem, [0])
join(back, [8], hem, [2])
waist = panel('Cargo waistband', [(-148,0),(148,0),(148,16),(-148,16)], '#302f33')
join(waist, [1], waist, [3])
for side in ('Right', 'Left'):
    sleeve = panel(side+' raglan sleeve', body_cut(fit['sleeve'], -6), '#dea412')
    cuff = panel(side+' sleeve cuff', [(-34,0),(34,0),(34,13),(-34,13)], '#302b2c')
    join(sleeve, [1], front, [2 if side == 'Right' else 14])
    join(sleeve, [24], back, [2 if side == 'Right' else 14])
    join(sleeve, [13], cuff, [0])
    denim_front = panel(side+' cargo front', body_cut(fit['leg'], 9), '#343237')
    denim_back = panel(side+' cargo back', body_cut(fit['leg'], 5), '#3b383a')
    join(denim_front, list(range(0,14)), denim_back, list(range(0,14)))
    join(denim_front, list(range(15,29)), denim_back, list(range(15,29)))
    join(denim_front, [29,30], waist, [0])
    join(denim_back, [29,30], waist, [0])
    pocket = panel(side+' bellows pocket', fit['pocket'], '#494349')
    flap = panel(side+' pocket flap', fit['flap'], '#534a4b')
    insert = panel(side+' cobalt lightning insert', [(-10,0),(18,0),(28,160),(12,323),(-14,323),(-28,147)], '#153c91')
    join(pocket, [0], flap, [0])
    join(denim_front, [4,5,6], pocket, [5])
    join(denim_front, [22,23,24], insert, [1,2])
    join(denim_back, [6,7,8], insert, [4,5])

spec = garment.assembly().pattern
(OUT/'uniform.json').write_text(json.dumps({'pattern': spec, 'fit': fit}, indent=2,
                                         default=lambda array: array.tolist()))
fig, axes = plt.subplots(2, 1, figsize=(16, 9), layout='constrained')
for axis, names in zip(axes, np.array_split(list(spec['panels']), 2)):
    offset = 0
    for name in names:
        x, y = np.array(spec['panels'][name]['vertices']).T
        x, y = x-x.min(), y-y.min()
        axis.fill(offset+x, y, colors[name], edgecolor='#9f845d')
        axis.text(offset+x.max()/2, -2, name, ha='right', va='top', size=8, rotation=20)
        offset += x.max()+5
    axis.set_aspect('equal')
    axis.set_xticks([])
    axis.set_ylabel('cm')
axes[0].set_title('Jinx / Curb Voltage · GarmentCode cutting plan', loc='left')
fig.savefig(OUT/'pattern.png', dpi=138, bbox_inches='tight')
print(f"{len(spec['panels'])} GarmentCode panels, {len(spec['stitches'])} stitches")
