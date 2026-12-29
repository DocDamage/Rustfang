"""Draft Mothbyte's layered costume in GarmentCode, in centimetres."""
import json
from pathlib import Path
import sys

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import numpy as np

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-MOTHBYTE/pattern')
FIT = {
    'shell': [(120,0,-.2,15,8.4),(122,0,-.2,17.3,10.5),(128,0,-.6,18.7,11.3),
              (136,0,-1.1,20.6,12.1),(143,0,-1,21,10.6),(148.5,0,-1,16.5,8.8),
              (152,0,-1.6,8.5,6.0)],
    'sleeve': [(117.7,22.2,1.9,3.9,4.4),(120.8,22,.8,6.8,7.1),(125.5,21.6,.3,8.5,8.2),
               (129.1,20.8,-.3,7.0,7.4),(134.8,19.6,-1.1,8.0,8.2),
               (142.2,17.4,-1.4,6.7,7.0),(146.8,15.4,-1.1,3.4,4.9),(149,13.6,-1,1.1,1.9)],
    'collarRise': 9.4,
    'skirtLayers': [
        {'short':25.8, 'long':60.4, 'flounce':5.8, 'phase':.07},
        {'short':22.1, 'long':54.1, 'flounce':6.7, 'phase':.29},
        {'short':18.0, 'long':48.5, 'flounce':7.1, 'phase':-.08},
    ],
    'knitLength': 22.7,
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    garment = pg.Component('Mothbyte | foil, flounces and knit')

    def cut(name, points):
        panel = pg.Panel(name)
        panel.edges = pg.EdgeSeqFactory.from_verts(*map(list, points), loop=True)
        garment.subs.append(panel)
        return panel

    def sew(first, edge, second, other):
        garment.stitching_rules.append((pg.Interface(first, first.edges[edge]),
                                        pg.Interface(second, second.edges[other])))

    fronts, backs, sleeves, cuffs = [], [], [], []
    for side in ('Left', 'Right'):
        front = cut(side+' foil front', [(0,0),(23,0),(27,7),(27,21),(19,29),(8,31),(0,21)])
        back = cut(side+' foil back', [(0,0),(23,0),(27,7),(27,21),(19,29),(7,31),(0,29)])
        sleeve = cut(side+' baffled puff', [(0,0),(26,0),(33,6),(34,19),(26,27),(15,32),(3,27),(-6,19),(-6,6)])
        cuff = cut(side+' sleeve band', [(0,0),(26,0),(26,3.2),(0,3.2)])
        fronts.append(front)
        backs.append(back)
        sleeves.append(sleeve)
        cuffs.append(cuff)
        for index in (1,2,4):
            sew(front,index,back,index)
        sew(front,3,sleeve,4)
        sew(back,3,sleeve,5)
        sew(sleeve,0,cuff,0)
    sew(backs[0],6,backs[1],6)
    collar = cut('Fold-up stand collar', [(0,0),(13,0),(29,0),(44,0),(58,0),
                (60,8),(52,9.4),(31,7.8),(10,9.4),(-2,8)])
    rib = cut('Jacket stretch hem', [(0,0),(26,0),(51,0),(78,0),(99,0),(99,3.5),(0,3.5)])
    for i,panel in enumerate([fronts[0], backs[0], backs[1], fronts[1]]):
        sew(collar,i,panel,5)
        sew(rib,i,panel,0)

    under = cut('Rib high-neck tank', [(0,0),(37,0),(40,15),(33,25),(25,27),(22,35),
                (14,35),(11,27),(4,25),(-3,15)])
    waist = cut('Skirt waistband', [(0,0),(27,0),(54,0),(81,0),(81,4.4),(0,4.4)])
    featured = [fronts[0], backs[0], sleeves[0], collar, under]
    for i, layer in enumerate(FIT['skirtLayers']):
        length = layer['long']
        short = layer['short']
        front = cut(f'Skirt layer {i+1} diagonal front', [(0,0),(54,0),(78,-short),
                    (56,-length*.74),(20,-length),(-12,-length*.77)])
        back = cut(f'Skirt layer {i+1} diagonal back', [(0,0),(54,0),(66,-length*.77),
                   (33,-length),(0,-length*.74),(-24,-short)])
        sew(front,1,back,5)
        sew(front,5,back,1)
        sew(waist,i,front,0)
        featured.append(front)
    tights = cut('Dance mesh tights', [(0,0),(45,0),(47,17),(39,36),(30,81),(10,81),
                (7,33),(-4,14)])
    warmer = cut('Scrunched rib legwarmer', [(0,0),(31,0),(32,FIT['knitLength']),(1,FIT['knitLength'])])
    sew(warmer,1,warmer,3)
    featured.extend((tights,warmer))

    draft = garment.assembly().pattern
    (OUT/'wardrobe.json').write_text(json.dumps({'pattern':draft,'fit':FIT},indent=2,
                                     default=lambda item:item.tolist())+'\n',encoding='utf-8')
    fig, axes = plt.subplots(2,5,figsize=(17,8),layout='constrained')
    for axes, panel in zip(axes.flat,featured):
        spec = draft['panels'][panel.name]
        vertices = np.asarray(spec['vertices'])
        color = '#9cbfab' if panel in (warmer,collar) else '#9879a9' if 'Skirt' in panel.name else '#b6b2c4'
        axes.fill(*vertices.T,color=color,edgecolor='#35333c',linewidth=1)
        for stitch in draft['stitches']:
            for end in stitch[:2]:
                if end['panel'] == panel.name:
                    axes.plot(*vertices[spec['edges'][end['edge']]['endpoints']].T,color='#517968')
        axes.set(title=panel.name,ylabel='cm',aspect='equal')
    fig.suptitle('Mothbyte / GarmentCode cutting pattern',x=.05,ha='left')
    fig.savefig(OUT/'pattern.png',dpi=122)
    print(f"{len(draft['panels'])} cuts, {len(draft['stitches'])} joined edges",flush=True)


if __name__ == '__main__':
    main()
