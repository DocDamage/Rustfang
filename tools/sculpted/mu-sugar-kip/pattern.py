"""Draft Kip's cropped jacket, slim trousers, and boot shafts with GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


CM = 189/825
OUT = Path('art/pedestrians/MU-SUGAR-KIP/pattern')
garment = pg.Component('Kip stagewear')
blocks = {}


def panel(name, points):
    item = pg.Panel(name)
    item.edges = pg.EdgeSeqFactory.from_verts(*points,loop=True)
    garment.subs.append(item)
    return item


def join(p, i, q, j):
    garment.stitching_rules.append((pg.Interface(p,p.edges[i]), pg.Interface(q,q.edges[j])))


def tubular(name, sections, front_angles=None):
    fittings = []
    blocks[name] = dict(rows=sections,panels=[])
    for side in ('Left','Right'):
        parts = []
        for label in ('front','back'):
            widths = []
            for k,(y,_,_,rx,rd) in enumerate(sections):
                first = front_angles[k] if front_angles and label=='front' else 0
                a = np.linspace(first,np.pi/2,99)
                width = CM*np.hypot(rx*np.diff(np.sin(a)),rd*np.diff(np.cos(a))).sum()
                widths.append([width,CM*(sections[-1][0]-y)])
            item = panel(f'{side} {name} {label}',[[0,widths[0][1]],*widths,[0,0]])
            blocks[name]['panels'].append(item.name)
            parts.append(item)
        for k in range(1,len(sections)):
            join(parts[0],k,parts[1],k)
        if front_angles is None:
            join(parts[0],-1,parts[1],-1)
        fittings.append(parts)
    if front_angles:
        blocks[name]['front_angles'] = front_angles
    return fittings


jacket = tubular('jacket',[
    (137,0,-9,32,43),(153,0,-9,69,48),(170,0,-6,99,53),(198,0,-5,94,60),
    (235,0,-5,84,60),(275,0,-7,75,55),(309,0,-9,74,49),(332,0,-10,74,48),
], [.66,.73,.91,.72,.54,.48,.51,.52])
sleeve = tubular('sleeve',[
    (148,82,-9,17,28),(167,89,-10,21.5,32),(193,96,-8,27,35),
    (228,103,-5,25,32),(258,108,-1,23,31),(289,114,1,25,29),
    (315,119,4,23,26),(329,121,5,20,24),
])
denim = tubular('denim',[
    (349,44,-10,46,54),(374,45,-11,47,58),(411,49,-11,46,60),(450,52,-7,40,50),
    (483,56,-2,37,44),(530,61,0,33,41),(566,66,3,28,36),(602,69,0,25,34),
    (646,75,-6,26,34),(684,78,-8,25,31),(726,79,-11,22,27),(758,79,-13,18,23),
])
boot = tubular('boot shaft',[
    (663,78,-8,27,34),(683,78,-9,26,32),(720,80,-13,21,28),
    (758,81,-13,17,24),(781,82,-12,20,27),
])
for i,side in enumerate(('Left','Right')):
    for jacket_panel,sleeve_panel in zip(jacket[i],sleeve[i]):
        join(jacket_panel,1,sleeve_panel,0)
    facing = panel(f'{side} zebra facing',[[0,0],[3.3,0],[12.5,23],[10.1,32],[1.8,28]])
    join(jacket[i][0],-1,facing,-1)
    boot_vamp = panel(f'{side} boot vamp',[[0,0],[12,1],[16,4],[14,11],[7,13],[0,10]])
    join(boot[i][0],-2,boot_vamp,0)

scarf = panel('Teal neck wrap',[[0,0],[38,0],[39,7],[1,7]])
tail = panel('Long hanging scarf tongue',[[0,0],[5.2,0],[6.8,7.4],[5.5,20],[2.7,23],[.1,15]])
join(scarf,1,tail,0)

pattern = garment.assembly().pattern
OUT.mkdir(exist_ok=True,parents=True)
(OUT/'sugar-pink.json').write_text(json.dumps(dict(pattern=pattern,blocks=blocks,cm=CM),indent=2,
                    default=lambda item:item.tolist()))
fig, axes = plt.subplots(2,3,figsize=(12,9))
for ax,key,color in zip(axes.flat,('jacket','sleeve','denim','boot shaft','zebra facing','scarf'),
                        ('#b92360','#b92360','#e6d6c3','#ede0c8','#827b71','#238785')):
    position = 0
    for name,item in pattern['panels'].items():
        if (key not in name and not (key=='scarf' and 'wrap' in name)) or 'Right' in name:
            continue
        vertices = np.asarray(item['vertices'],dtype=float)
        vertices[:,0] += position-vertices[:,0].min()
        ax.fill(*vertices.T,color=color,edgecolor='#36262d')
        for stitch in pattern['stitches']:
            for edge in stitch[:2]:
                if edge['panel'] == name:
                    ax.plot(*vertices[item['edges'][edge['edge']]['endpoints']].T,color='#e7a774',lw=.75)
        ax.text((vertices[:,0].max()+vertices[:,0].min())/2,-2,name.replace('Left ',''),ha='center',fontsize=7)
        position = vertices[:,0].max()+3
    ax.set(title=key,xticks=[],ylabel='cm',ylim=(-4,None),aspect='equal')
fig.suptitle('Kip / Sugar Circuit   ·   GarmentCode cutting plan',x=.07,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=125)
print(len(pattern['panels']),'GarmentCode panels and',len(pattern['stitches']),'joined edges')
