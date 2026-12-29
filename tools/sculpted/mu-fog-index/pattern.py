"""Draft Fog Index’s rain shell and cargo pieces in GarmentCode centimetres."""

import json
from pathlib import Path
import sys

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import numpy as np

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


CM = 188/862
OUT = Path('art/pedestrians/MU-FOG-INDEX/pattern')
OUT.mkdir(exist_ok=True, parents=True)
coat = pg.Component('Fog Index | welded polyurethane shell and cargo twill')
groups = {}


def panel(name, points, group):
    shape = pg.Panel(name)
    shape.edges = pg.EdgeSeqFactory.from_verts(*map(list, points), loop=True)
    coat.subs.append(shape)
    groups.setdefault(group, []).append(name)
    return shape


def seam(a, i, b, j):
    coat.stitching_rules.append((pg.Interface(a, a.edges[i]), pg.Interface(b, b.edges[j])))


fit = {
    'shell': [(139,0,-10,30,29),(166,0,-12,59,41),(181,0,-11,85,52),
              (206,0,-10,89,55),(255,0,-11,80,53),(307,0,-10,78,52),(354,0,-9,82,55),
              (398,0,-11,96,61),(449,0,-13,102,63),(512,0,-19,109,68),
              (568,0,-25,111,70),(630,0,-34,119,75),(690,0,-42,126,78),
              (742,0,-48,127,80),(774,0,-51,121,80)],
    'sleeve': [(171,76,-10,9,16),(189,88,-10,26,31),(218,98,-10,30,37),
               (250,105,-6,31,34),(283,108,-6,26,32),(311,111,-1,23,30),
               (344,115,1,29,30),(369,111,8,26,30),(392,111,12,21,25),
               (422,108,17,15,20),(435,108,18,13,16)],
    'trouser': [(397,41,-10,46,50),(433,43,-10,46,51),(476,46,-9,41,46),
                (512,47,-8,40,42),(548,50,-4,36,39),(578,54,1,30,36),
                (607,58,1,29,32),(639,58,-3,32,31),(663,59,-8,31,31),
                (697,59,-9,27,27),(714,58,-8,29,28),(735,58,-6,28,28),
                (752,58,-7,22,23),(767,57,-6,19,19)],
    'hem': {'left':[476,508,618,756,740,698,695], 'right':[443,481,530,708,768,740,726]},
}

for side, label in [(1,'left'),(-1,'right')]:
    tail = fit['hem'][label]
    front = panel(label+' storm front', [(0,(tail[2]-tail[0])*CM), (2,39.0), (4.0,55),
                  (8,75), (10.5,91), (13,105), (21.5,107), (26,98), (28.1,81.1),
                  (23.4,62), (24.2,43), (30.3,14), (26.1,0)], 'Storm shell')
    back = panel(label+' turbine back', [(0,(tail[2]-tail[-1]+137)*CM), (0,73), (0,103),
                 (8,107), (15.7,105), (19.7,96), (22,81.1), (17.3,62),(18.1,43),(24.2,14),
                 (20,0), (8,(tail[2]-tail[3]+137)*CM)], 'Storm shell')
    for i in range(9, 12):
        seam(front,i,back,i-2)
    seam(front,5,back,3)
    upper = panel(label+' raglan upper sleeve', [(0,0),(8,-.7),(13,2),(16,22),(18,47),(11.5,56),(6.4,55),(1.4,46)], 'Sleeves and collar')
    lower = panel(label+' raglan under sleeve', [(0,0),(8,-.7),(13,2),(16,22),(18,47),(13,52),(5,52),(1.4,46)], 'Sleeves and collar')
    for i in (2,3,6,7):
        seam(upper,i,lower,i)
    seam(front,7,upper,4)
    seam(back,5,lower,4)
    collar = panel(label+' high storm collar', [(0,0),(7.8,-.45),(15,-1.6),(15.5,8.3),(5.8,9.35),(-1,7.6)], 'Sleeves and collar')
    seam(front,4,collar,0)
    seam(back,2,collar,1)
    welt = panel(label+' welt cargo pocket', [(0,0),(11.8,0),(12.7,14.2),(0,14.2)], 'Cargo trouser')
    leg = fit['trouser']
    edges = [(r[3]*CM*3.11,(leg[-1][0]-r[0])*CM) for r in leg]
    front_leg = panel(label+' articulated front leg', [(0,edges[0][1]), *edges, (0,0)], 'Cargo trouser')
    back_leg = panel(label+' articulated back leg', [(0,edges[0][1]), *edges, (0,0)], 'Cargo trouser')
    for i in range(1,len(edges)):
        seam(front_leg,i,back_leg,i)
    seam(front_leg,-1,back_leg,-1)
    seam(front_leg,3,welt,3)

pattern = coat.assembly().pattern
(OUT/'stagewear.json').write_text(json.dumps({'pattern':pattern,'fit':fit,'cm':CM}, indent=2,
                                           default=lambda a:a.tolist()), encoding='utf-8')
fig, axes = plt.subplots(1,3,figsize=(14,7),layout='constrained')
for ax, (name, items) in zip(axes, groups.items()):
    offset = 0
    for panel_name in [s for s in items if s.startswith('left')]:
        p = pattern['panels'][panel_name]
        v = np.asarray(p['vertices'])
        v = v + (offset-v[:,0].min(),-v[:,1].min())
        ax.fill(*v.T,facecolor='#706965', edgecolor='#3d3735')
        for stitch in pattern['stitches']:
            for end in stitch[:2]:
                if end['panel'] == panel_name:
                    ax.plot(*v[p['edges'][end['edge']]['endpoints']].T, c='#ef6f24', lw=.9)
        offset = v[:,0].max()+3.2
    ax.set(title=name, ylabel='cm', aspect='equal', xticks=[])
fig.suptitle('MU-FOG-INDEX  /  GarmentCode cut panels and seams')
fig.savefig(OUT/'pattern.png', dpi=135)
print(f'Fog Index: {len(pattern["panels"])} cut panels and {len(pattern["stitches"])} seams')
