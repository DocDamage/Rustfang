"""Cut Dove's stretch halter, slit flare trousers, and purple stage boots."""
import json
from pathlib import Path
import sys

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import numpy as np

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

out = Path('art/pedestrians/MU-VENOM-DOVE/pattern')
out.mkdir(parents=True, exist_ok=True)
garment = pg.Component('Dove stagewear')

# Fitting sections: height, lateral center, depth center, half width, half depth.
leg = [(68,17.1,-1.2,6.9,7.78),(72,16.5,-1.0,7.25,8.30),(78,15.25,-1.46,8.0,9.01),
       (87,13.6,-2.1,9.2,10.35),(96,11.97,-.9,11.16,11.44),(102,11.36,-1.27,11.74,12.1),
       (111.5,10.63,-1.86,11.43,11.36)]
shaft = [(8,22.1,-3.44,4.05,4.7),(12.7,21.64,-3.3,4.36,5.4),(18,21.02,-3.7,4.79,5.77),
         (26,20.03,-3.62,5.41,6.4),(38,19.24,-3.3,6.19,7.19),(49,18.38,-3.02,6.92,7.63),
         (59,17.85,-2.32,7.09,7.81),(69.55,16.92,-1.15,7.15,8.05)]
flare = [(20,17.2,-4.0,11.5,11.8),(31,18.0,-3.65,13.8,13.1),(44,18.25,-3.25,11.4,10.86),
         (57,17.65,-2.3,8.99,9.24),(70,16.92,-1.13,7.39,8.29)]
halter = [(116,0,-1.1,14.45,8.9),(123,0,-1.55,14.18,8.1),(130,0,-1.8,15.17,8.85),
          (138,0,-1.85,16.8,9.19),(145,0,-1.26,16.27,8.24),(151,0,-1.2,13.46,6.62),
          (156,0,-1.35,8.24,5.21),(157.55,0,-1.23,5.51,4.67)]

def cut(name, points):
    panel = pg.Panel(name)
    panel.edges = pg.EdgeSeqFactory.from_verts(*map(list,points), loop=True)
    garment.subs.append(panel)
    return panel

def seam(left,i,right,j):
    garment.stitching_rules.append((pg.Interface(left,left.edges[i]),pg.Interface(right,right.edges[j])))

for side in ('Right','Left'):
    front = cut(side+' halter cup',[(0,0),(24,0),(25.5,10),(23,20),(14,29),(10.4,42),(6.4,42),(7,29),(6.8,16)])
    back = cut(side+' halter back',[(0,0),(24,0),(25.5,10),(23,20),(17,21),(8.2,25),(0,20)])
    seam(front,1,back,1)
    seam(front,2,back,2)
    seam(front,3,back,3)
    rise = [(np.pi*np.sqrt((w*w+d*d)/2), z-leg[0][0]) for z,_,_,w,d in leg]
    thigh_front = cut(side+' front trouser', [*rise,(0,rise[-1][1]),(-3.5,31),(0,22),(0,0)])
    thigh_back = cut(side+' rear trouser', [*rise,(-1.2,rise[-1][1]),(-4.5,31),(0,22),(0,0)])
    for i in (0,1,2,3,4,-1,-2):
        seam(thigh_front,i,thigh_back,i)
    wing = cut(side+' split flare',[(0,0),(13,4),(37,9),(55,22),(43,34),(37,44),(23,49),(0,49)])
    seam(thigh_back,0,wing,6)
    upper = cut(side+' soft boot shaft',[(0,0),(29.5,0),(31.2,29),(43,61),(-1,61),(-.98,30)])
    vamp = cut(side+' sculpted vamp',[(0,0),(10,0),(17,6),(16.6,14),(7,20),(0,18)])
    seam(upper,0,vamp,3)
    seam(upper,1,upper,-1)
belt = cut('Belts and wrist cuffs',[(0,0),(84,0),(84,4.3),(0,4.3)])
band = cut('Bias wrap headband',[(0,0),(57,0),(58,4.75),(0,4.62)])
seam(band,1,band,3)
seam(belt,1,belt,3)
pattern = garment.assembly().pattern
fit = dict(leg=leg,shaft=shaft,flare=flare,halter=halter)
(out/'wardrobe.json').write_text(json.dumps(dict(pattern=pattern,fit=fit),indent=2,
                                          default=lambda value:value.tolist()), encoding='utf-8')

fig, axes = plt.subplots(2, 4, figsize=(15,8), layout='constrained')
for ax,(name,poly) in zip(axes.flat,list(pattern['panels'].items())[:7]+[(band.name,pattern['panels'][band.name])]):
    xy = np.asarray(poly['vertices'],dtype=float)
    ax.fill(*xy.T,color='#a9642c' if 'boot' not in name and 'vamp' not in name else '#742f65',
            edgecolor='#292326',linewidth=.85)
    for stitch in pattern['stitches']:
        for entry in stitch[:2]:
            if entry['panel']==name:
                ax.plot(*xy[poly['edges'][entry['edge']]['endpoints']].T,color='#e9c991',linewidth=1.05)
    ax.set(title=name,ylabel='cm',aspect='equal')
fig.suptitle('Dove · Velvet Venom / GarmentCode pattern and seams',x=.05,ha='left',fontsize=19)
fig.savefig(out/'pattern.png',dpi=126)
print(f"{len(pattern['panels'])} GarmentCode panels and {len(pattern['stitches'])} seam pairs")

