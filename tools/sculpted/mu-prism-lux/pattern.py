"""Draft Lux's cropped foil jacket and silver cargo trousers in GarmentCode."""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'vendor/GarmentCode'))
import pygarment as pg

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt

OUT = ROOT / 'art/pedestrians/MU-PRISM-LUX/pattern'
OUT.mkdir(parents=True, exist_ok=True)
pattern = pg.Component('Lux stage wardrobe')

# Landmarks are height, lateral position, depth towards camera, width and depth radii.
# The torso and arms are cut separately so the sleeves can gather into a genuine cuff.
cuts = {
    'jacket': [[1.115,0,-.004,.128,.088],[1.162,0,-.009,.150,.098],
               [1.226,0,-.009,.158,.110],[1.292,0,-.007,.167,.109],
               [1.350,0,-.008,.178,.089],[1.398,0,-.018,.152,.067],
               [1.434,0,-.021,.083,.060]],
    'sleeve': [[1.061,.229,-.001,.040,.041],[1.081,.231,-.001,.070,.066],
               [1.126,.237,-.006,.086,.076],[1.183,.216,-.011,.084,.079],
               [1.244,.197,-.020,.074,.072],[1.306,.174,-.023,.066,.067],
               [1.362,.146,-.027,.055,.056],[1.389,.137,-.025,.031,.035]],
    'trousers': [[.119,.171,-.018,.063,.075],[.145,.169,-.016,.089,.102],
                 [.195,.163,-.011,.112,.107],[.273,.155,-.007,.115,.100],
                 [.368,.145,-.004,.109,.107],[.477,.132,.006,.106,.113],
                 [.553,.121,.010,.107,.114],[.636,.112,.002,.108,.112],
                 [.733,.102,-.012,.108,.117],[.821,.092,-.022,.098,.117],
                 [.870,.091,-.019,.083,.106]],
    'rise': [[.776,0,-.014,.172,.102],[.826,0,-.025,.195,.123],
             [.900,0,-.017,.185,.113],[.982,0,-.015,.166,.097],
             [1.067,0,-.010,.134,.079]],
    'tank': [[1.101,0,.001,.111,.083],[1.164,0,.005,.116,.095],
             [1.213,0,.011,.132,.110],[1.261,0,.014,.142,.117],
             [1.322,0,.003,.139,.096],[1.379,0,-.007,.110,.067]],
}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    pattern.subs.append(piece)
    return piece


def mirrored_cut(name, key, first, second):
    rows = cuts[key]
    widths = []
    for height, _, _, x, d in rows:
        perimeter = np.pi * (3 * (x + d) - np.sqrt((3*x+d)*(x+3*d)))
        widths.append((perimeter * 25, (height - rows[0][0]) * 100))
    points = [[-w*first, h] for w, h in widths] + [
        [w*second, h] for w, h in reversed(widths)]
    return panel(name, points)


def seam(first, second, edges):
    for index in edges:
        a, b = first.edges[index], second.edges[index]
        if abs(a.length() - b.length()) > .00001:
            raise ValueError(f'Seam length mismatch for {first.name} and {second.name}')
        pattern.stitching_rules.append((pg.Interface(first, a), pg.Interface(second, b)))


for side in ('Left', 'Right'):
    jacket = [mirrored_cut(f'{side} shell {face}', 'jacket', .45, .55)
              for face in ('front', 'back')]
    sleeve = [mirrored_cut(f'{side} sleeve {face}', 'sleeve', .90, 1.10)
              for face in ('cap', 'underarm')]
    cargo = [mirrored_cut(f'{side} cargo {face}', 'trousers', 1.02, .98)
             for face in ('front', 'back')]
    tank = [mirrored_cut(f'{side} tank {face}', 'tank', .50, .50)
            for face in ('front', 'back')]
    seam(*jacket, range(3))
    seam(*sleeve, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14])
    seam(*cargo, range(len(cargo[0].edges) - 1))
    seam(*tank, range(3))
    panel(f'{side} bellows pocket', [[0,0],[15,0],[16,20],[0,20]])
    panel(f'{side} cargo flap', [[0,0],[16,0],[15,6],[1,6]])
    panel(f'{side} gathered cuff', [[0,0],[27,0],[27,3.8],[0,3.8]])
panel('Roll collar', [[0,0],[13,2],[44,2],[57,0],[52,7],[30,10],[6,8]])
panel('Drawcord facing', [[0,0],[83,0],[83,4],[0,4]])

assembly = pattern.assembly().pattern
(OUT / 'uniform.json').write_text(json.dumps(dict(pattern=assembly, cuts=cuts), indent=2,
                                                default=lambda value: value.tolist()))
fig, axes = plt.subplots(2, 1, figsize=(15, 7), gridspec_kw={'height_ratios': [3, 2]})
colors = {'shell':'#ea3a97','sleeve':'#d24890','cargo':'#e6e6ef',
          'tank':'#faf6ee','bellows':'#c9d0de','gathered':'#a42d6b',
          'collar':'#e9358d','facing':'#344179'}
for axis, group in zip(axes, [list(assembly['panels'])[:12],list(assembly['panels'])[12:]]):
    offset = 0.
    for key in group:
        x, y = np.asarray(assembly['panels'][key]['vertices']).T
        x = x - x.min() + offset
        color = next(value for token, value in colors.items() if token in key)
        axis.fill(x, y, color=color, ec='#283145', lw=.7)
        axis.text((x.min()+x.max())/2, y.min()-4, key, size=7, ha='center', rotation=24)
        offset = x.max() + 6
    axis.set_aspect('equal')
    axis.set_xticks([])
    axis.set_ylabel('cm')
    axis.grid(axis='y', alpha=.23)
    axis.set_ylim(bottom=-12)
axes[0].set_title('MU-PRISM-LUX   /   GarmentCode stage wardrobe', loc='left')
fig.savefig(OUT / 'pattern.png', dpi=155, bbox_inches='tight')
print(len(assembly['panels']), 'panels,',len(assembly['stitches']), 'stitch pairs')
