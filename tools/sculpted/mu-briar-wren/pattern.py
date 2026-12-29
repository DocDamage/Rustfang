"""Draft the linen shirt, fringed suede and flared denim in GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT/'vendor/GarmentCode'))
import pygarment as pg

matplotlib.use('Agg')
from matplotlib import pyplot as plt

OUT = ROOT/'art/pedestrians/MU-BRIAR-WREN/pattern'
OUT.mkdir(exist_ok=True)
block = pg.Component('Wren')

# Height, center x, center depth, half-width, half-depth in meters.
cuts = {
    'Shirt': [
        [1.114,0,-.006,.117,.079],[1.165,0,-.008,.117,.081],[1.226,0,-.007,.130,.094],
        [1.281,0,-.006,.143,.111],[1.333,0,-.015,.144,.095],
        [1.379,0,-.018,.132,.069],[1.435,0,-.017,.074,.059]],
    'Suede': [
        [1.101,0,-.012,.147,.090],[1.132,0,-.010,.143,.093],[1.199,0,-.006,.142,.100],
        [1.262,0,-.008,.157,.114],[1.315,0,-.014,.160,.108],[1.367,0,-.021,.155,.085],
        [1.407,0,-.024,.127,.067],[1.447,0,-.018,.064,.057]],
    'Sleeve': [
        [.936,.211,.010,.039,.035],[.968,.213,.006,.042,.040],[1.023,.212,-.002,.041,.047],
        [1.097,.210,-.005,.040,.043],[1.153,.205,-.008,.042,.045],[1.224,.198,-.010,.048,.050],
        [1.285,.184,-.010,.055,.058],[1.342,.172,-.013,.056,.064],
        [1.387,.154,-.017,.043,.062],[1.422,.137,-.025,.024,.037]],
    'Jeans': [
        [.074,.146,-.009,.114,.116],[.089,.146,-.010,.113,.115],[.153,.143,-.012,.100,.104],
        [.244,.135,-.011,.086,.089],[.344,.126,.001,.074,.075],[.444,.117,.013,.062,.064],
        [.533,.114,.017,.058,.061],[.602,.110,.010,.062,.068],[.708,.105,-.003,.068,.077],
        [.802,.098,-.013,.078,.086],[.888,.087,-.020,.087,.095],[.955,.086,-.025,.085,.102],
        [1.012,.080,-.028,.083,.102]],
    'Waist': [
        [.908,0,-.024,.170,.105],[.957,0,-.024,.172,.109],[.982,0,-.021,.173,.109],[1.027,0,-.024,.161,.104],
        [1.067,0,-.022,.145,.096],[1.103,0,-.016,.133,.087],[1.141,0,-.011,.128,.082]],
}
colors = {'Shirt':'#e7d6b7','Suede':'#8c552c','Sleeve':'#a56a3b','Jeans':'#343a43',
          'Waist':'#414a57','Collar':'#f3e3c6','Yoke':'#ad7143','Pocket':'#435164',
          'Cuff':'#af7449','Fringe':'#b68351'}


def panel(name, points):
    piece = pg.Panel(name)
    piece.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    block.subs.append(piece)
    return piece


def pair_panels(name, factor=.5):
    rows = np.array(cuts[name])
    w, d = rows[:,3:].T
    circumference = np.pi*(3*(w+d) - np.sqrt((3*w+d)*(w+3*d)))
    half = circumference * factor * 50
    height = 100*(rows[:,0]-rows[0,0])
    points = np.c_[-half,height].tolist() + np.c_[half,height][::-1].tolist()
    front, back = [panel(f'{name} {side}', points) for side in ('front', 'back')]
    edge_count = len(front.edges)
    for i in range(edge_count):
        if i in (len(rows)-1,edge_count-1):
            continue
        a, b = front.edges[i], back.edges[i]
        assert abs(a.length()-b.length()) < 1e-8
        block.stitching_rules.append((pg.Interface(front,a),pg.Interface(back,b)))


for garment in cuts:
    pair_panels(garment)
panel('Collar linen spread',[[0,0],[11,1],[32,1],[45,0],[42,7],[24,5],[7,9]])
panel('Yoke scalloped shoulder',[[0,0],[15,-3],[35,-3],[55,1],[53,8],[29,12],[6,9]])
panel('Pocket back',[[0,0],[16,0],[16,13],[8,17],[0,13]])
panel('Pocket curved front',[[0,0],[19,0],[19,12],[11,12],[7,8],[3,5],[0,4]])
panel('Cuff topstitched suede',[[0,0],[24,0],[24,3.2],[0,3.2]])
panel('Fringe notched suede',[[0,0],[44,0],[44,14],[35,15],[14,12],[0,13]])

spec = block.assembly().pattern
(OUT/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda v:v.tolist()))
fig, axes = plt.subplots(2,1,figsize=(15,8))
for ax, names in zip(axes,(list(spec['panels'])[:8],list(spec['panels'])[8:])):
    offset = 0
    for name in names:
        x, y = np.array(spec['panels'][name]['vertices']).T
        x = x-min(x)+offset
        ax.fill(x,y,color=colors[name.split()[0]],ec='#45352d',lw=.65)
        ax.text((min(x)+max(x))*.5,-4,name,size=8,ha='center',va='top')
        offset = max(x)+7
    ax.set_aspect('equal')
    ax.set_ylabel('cm')
    ax.set_xticks([])
    ax.set_ylim(bottom=-12)
axes[0].set_title('Wren  /  GarmentCode cutting and seam plan',loc='left')
fig.savefig(OUT/'pattern.png',dpi=140,bbox_inches='tight')
print(len(spec['panels']),'GarmentCode panels,',len(spec['stitches']),'stitch pairs')
