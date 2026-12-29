"""Draft Cairn's pleated kilt, chain backing, trousers and leather straps."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


OUT = Path('art/pedestrians/MU-IRON-CAIRN/pattern')
OUT.mkdir(parents=True, exist_ok=True)
garment = pg.Component('Cairn | kilt, hose and chain backing')


def piece(name, vertices):
    p = pg.Panel(name)
    p.edges = pg.EdgeSeqFactory.from_verts(*vertices, loop=True)
    garment.subs.append(p)
    return p


def seam(a, ai, b, bi):
    garment.stitching_rules.append((pg.Interface(a, a.edges[ai]), pg.Interface(b, b.edges[bi])))


def arc(width, depth, span=np.pi, power=1):
    a = np.linspace(0, span, 361)
    coordinates = np.c_[width*np.sign(np.sin(a))*abs(np.sin(a))**power,
                        depth*np.sign(np.cos(a))*abs(np.cos(a))**power]
    return np.linalg.norm(np.diff(coordinates, axis=0), axis=1).sum()


def quarters(name, profile, power=1, pleat=0):
    panels = []
    for label in ('Front right', 'Front left', 'Back left', 'Back right'):
        stations = [(arc(w,d,span=np.pi/2,power=power), z-profile[0][0]) for z,_,_,w,d in profile]
        points = [[w+pleat, h] for w,h in stations]
        p = piece(f'{name} {label}', [[0,0], *points, [0, points[-1][1]]])
        panels.append(p)
    for a,b in zip(panels, panels[1:] + panels[:1]):
        for i in range(1,len(profile)):
            # Mate the two shaped edges on neighboring mirrored cuts.
            if panels.index(a)%2 == 0:
                seam(a,i,b,i)
        if panels.index(a)%2 == 1:
            seam(a,-1,b,-1)
    return [p.name for p in panels]


vest = [(126,0,-.4,23.6,14.9),(131,0,-.9,24.8,15.9),(142,0,-1.3,25.5,16.9),
        (153,0,-1.6,26.4,17.7),(160,0,-1.1,26.7,17.1),(167,0,-1.7,24.2,13.2),
        (172,0,-1.6,17.2,11.2),(174,0,-1.6,9.5,9.8)]
vest_panels = []
for side in ('left', 'right'):
    front = piece('Chain backing front '+side, [[0,0],[21,0],[25,10],[23,21],[23,29],
                                               [22,39],[12,45],[7.1,40],[4,19]])
    back = piece('Chain backing back '+side, [[0,0],[21,0],[25,10],[23,21],[23,29],
                                             [22,39],[12,45],[8,43],[0,43]])
    for idx in [1,2,5]:
        seam(front, idx, back, idx)
    vest_panels.extend([front.name,back.name])
seam(garment.subs[1],-1,garment.subs[3],-1)

outer = [(61,0,1.1,35.5,25.6),(80,0,.8,32.2,24.7),(100,0,-.4,28.9,20.1),(121,0,0,23.3,15.4)]
inner = [(54,0,.9,33.7,24.1),(78,0,.3,30.6,23.9),(100,0,-.3,27.3,19.4),(122,0,0,22.8,15.0)]
outer_panels = quarters('Box-pleat tartan', outer, .88, 8.4)
inner_panels = quarters('Tartan underlap', inner, .92, 3.3)
apron = piece('Long center fall', [[-4,0],[1,-3],[5,-.3],[7,48], [5,69],[-5,69],[-8,47]])
waist = arc(23.5,15.0,span=np.pi*2,power=.86)
waistband = piece('Leather belt', [[0,0],[waist,0],[waist,6.7],[0,6.7]])
seam(waistband,1,waistband,-1)
tassets = []
for i, (width,length) in enumerate([(7.9,47),(6.0,32),(5.8,27),(5.1,35),(5.3,23)]):
    p = piece('Leather fall '+str(i+1), [[-width/2,0],[width/2,0],[width/2-.3,length-1.1],
                                        [.2,length],[-width/2+.4,length-.9]])
    tassets.append(p.name)

trousers = [(34,20,-2.6,8.0,9.3),(38,20,-2.9,11.2,10.3),(44,20,-4,11.8,11.0),
            (50,20,-3.2,11.2,11.2),(59,19.1,-2.5,11.5,10.8),(72,17.5,-2,11.1,10.7),
            (86,14.9,-1.4,10.6,10.9),(101,12.7,-1.3,9.8,10.4),(121,11.3,-.3,10.3,11.25)]
leg_panels = []
for side in ('left','right'):
    points = [[arc(w,d,power=.87), z-trousers[0][0]] for z,_,_,w,d in trousers]
    a = piece('Trouser front '+side, [[0,0], *points, [0,points[-1][1]]])
    b = piece('Trouser back '+side, [[0,0], *points, [0,points[-1][1]]])
    for i in range(1,len(points)):
        seam(a,i,b,i)
    seam(a,-1,b,-1)
    leg_panels.extend([a.name,b.name])

bindings = []
for name, wide, high in [('Wrist cuff',31.4,12.2), ('Boot shaft wrap',53.6,4.8), ('Boot instep wrap',37.5,3.7)]:
    p = piece(name, [[0,0],[wide,0],[wide,high],[0,high]])
    bindings.append(p.name)

pattern = garment.assembly().pattern
fit = dict(vest=vest, outer=outer, inner=inner, trousers=trousers,
           vestPanels=vest_panels, outerPanels=outer_panels, innerPanels=inner_panels,
           legPanels=leg_panels, fall=apron.name, tassets=tassets, bindings=bindings)
(OUT/'wardrobe.json').write_text(json.dumps(dict(pattern=pattern, fit=fit), indent=2,
                                            default=lambda value: value.tolist()), encoding='utf-8')

fig, axes = plt.subplots(2, 3, figsize=(17, 10))
groups = [(vest_panels[:2], '#494540','Chain backing'), (outer_panels[:1]+inner_panels[:1]+[apron.name], '#7c262a','Tartan pleats and fall'),
          (leg_panels[:2], '#514943','Trousers'), ([waistband.name,*bindings], '#513d33','Belt, wrist and boot wraps'),
          (tassets[:3], '#543d34','Front leather falls'), (tassets[3:], '#543d34','Rear and side leather falls')]
for ax, (names, color, title) in zip(axes.flat, groups):
    offset = 0
    for name in names:
        panel = pattern['panels'][name]
        vertices = np.asarray(panel['vertices'], dtype=float)
        vertices -= vertices.min(axis=0)
        vertices[:,0] += offset
        ax.fill(*vertices.T, color=color, edgecolor='#20171a', linewidth=.8)
        for match in pattern['stitches']:
            for end in match[:2]:
                if end['panel'] == name:
                    edge = panel['edges'][end['edge']]['endpoints']
                    ax.plot(*vertices[edge].T, color='#d9a66b', linewidth=1.1)
        offset = vertices[:,0].max() + 3
    ax.set(title=title, ylabel='cm', aspect='equal')
fig.suptitle('Cairn · Iron Vesper    /    GarmentCode cut and seam plan', x=.04, ha='left', fontsize=18)
fig.tight_layout()
fig.savefig(OUT/'pattern.png', dpi=125)
print(f"{len(pattern['panels'])} GarmentCode cuts, {len(pattern['stitches'])} joined edges", flush=True)
