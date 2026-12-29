"""Draft Cherry Toll's cropped racing jacket and tearaway trousers in centimetres."""
import json
from pathlib import Path
import sys

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import numpy as np

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/MU-CHERRY-TOLL/pattern')
FIT = {
    'jacket': [(119, 0, -.9, 15, 9.2), (124, 0, -1, 16, 10.6),
               (132, 0, -.7, 17.5, 12.1), (139, 0, -1, 17.5, 10.4),
               (145, 0, -1.4, 19.2, 8.2), (148, 0, -1.4, 17.7, 7.4),
               (151, 0, -1.4, 8.7, 5.5), (153, 0, -1.2, 5.1, 4.7)],
    'sleeve': [(106, 27.7, 3.4, 2.9, 3.1), (110, 27, 3, 3.8, 4.0),
               (117, 25.3, 2.4, 4.3, 4.7), (123, 23.6, 1.0, 4.4, 4.8),
               (133, 21.7, -.25, 4.9, 5.1), (143, 19.3, -1.3, 5.0, 5.0),
               (147.6, 16.8, -1.53, 4.22, 4.0), (149.7, 14.1, -1.46, 2.94, 3.39),
               (151.2, 11.87, -1.43, .35, .49)],
    'leg': [(17.9, 17.4, -1.9, 4.35, 4.67), (20.5, 17.15, -1.7, 8.1, 7.7),
            (27.3, 17.65, -1.6, 10.1, 8.8), (35, 17.1, -1.75, 9.4, 9.0),
            (48.3, 15.4, -1.4, 8.7, 9.25), (59, 14.15, -.8, 9.25, 9.5),
            (72.7, 12.85, -.75, 10.25, 10.4), (86.7, 12.47, -1.05, 11.3, 11.5),
            (95.9, 11.4, -1.3, 11, 11.1), (104.6, 10.35, -.75, 9.2, 9.45)],
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    garment = pg.Component('Cherry Toll | cut and sew')

    def cut(name, points):
        panel = pg.Panel(name)
        panel.edges = pg.EdgeSeqFactory.from_verts(*map(list, points), loop=True)
        garment.subs.append(panel)
        return panel

    def sew(a, i, b, j):
        garment.stitching_rules.append((pg.Interface(a, a.edges[i]), pg.Interface(b, b.edges[j])))

    featured, jackets = [], []
    for side in ('Left', 'Right'):
        front = cut(side+' jacket front', [(0,0),(18,0),(20,13),(19,24),(13,30),(3,30),(0,22)])
        back = cut(side+' jacket back', [(0,0),(18,0),(20,13),(19,24),(13,30),(5,31),(0,28)])
        jackets.append((front,back))
        sleeve = cut(side+' cut-and-sew sleeve', [(0,0),(22,0),(29,18),(31,36),(21,45),(10,45),(-2,36),(-3,18)])
        inset = cut(side+' checker insert', [(0,0),(6,0),(7.9,20),(8.4,39),(4.5,45),(0,39)])
        cuff = cut(side+' ribbed cuff', [(0,0),(18,0),(18,4.2),(0,4.2)])
        pant_front = cut(side+' tearaway front', [(0,0),(17,0),(31,13),(32,34),(34,62),(35,81),(23,89),(0,89),(-4,71),(-2,40)])
        pant_back = cut(side+' tearaway back', [(0,0),(17,0),(31,13),(32,34),(34,62),(35,81),(23,90),(0,90),(-5,71),(-2,40)])
        placket = cut(side+' snap placket', [(0,0),(5,0),(6,54),(4.6,88),(0,88)])
        pocket = cut(side+' jean pocket', [(0,3),(12,3),(12,16),(6,19),(0,16)])
        for a,i,b,j in ((front,1,back,1),(front,2,back,2),(front,4,back,4),
                        (sleeve,3,front,3),(sleeve,5,back,3),(sleeve,-1,inset,-1),
                        (sleeve,1,inset,1),(cuff,0,sleeve,0),(pocket,0,pant_back,6)):
            sew(a,i,b,j)
        for edge in (1,2,3,4,5):
            sew(pant_front,edge,pant_back,edge)
        for i in (1,2):
            sew(placket,i,pant_front,2*i)
        if side == 'Left':
            featured.extend([front, back, sleeve, inset, pant_front, pant_back, placket, pocket])
    collar = cut('Stand collar and lapel', [(0,0),(8,0),(15,0),(22,0),(29,0),(29,5.1),(23,7.5),(5,7.5),(0,5.1)])
    waist = cut('Jacket rib hem', [(0,0),(21.5,0),(43,0),(64.5,0),(86,0),(86,3.9),(0,3.9)])
    tank = cut('Stretch cotton underlayer', [(0,0),(46,0),(48,29),(36,30),(33,20),(16,20),(12,30),(0,30)])
    ribbon = cut('Ponytail silk bow', [(0,0),(5,0),(4.4,24),(1.2,27),(0,24)])
    for index, panels in enumerate(jackets):
        front,back=panels
        sew(collar,2*index,front,5)
        sew(collar,2*index+1,back,5)
        sew(waist,2*index,front,0)
        sew(waist,2*index+1,back,0)
    pattern = garment.assembly().pattern
    (OUT/'wardrobe.json').write_text(json.dumps({'pattern':pattern, 'fit':FIT}, indent=2,
                                               default=lambda item:item.tolist()), encoding='utf-8')
    fig, axes = plt.subplots(2, 5, figsize=(17,8), layout='constrained')
    for ax, panel in zip(axes.flat, [*featured, collar, ribbon]):
        spec = pattern['panels'][panel.name]
        vertices = np.asarray(spec['vertices'])
        dark = 'tearaway' in panel.name or 'pocket' in panel.name
        ax.fill(*vertices.T, color='#302729' if dark else '#ac2131', edgecolor='#28151a', linewidth=.85)
        for stitch in pattern['stitches']:
            for tip in stitch[:2]:
                if tip['panel'] == panel.name:
                    ax.plot(*vertices[spec['edges'][tip['edge']]['endpoints']].T, color='#eec689', linewidth=1.1)
        ax.set(title=panel.name, ylabel='cm', aspect='equal')
    fig.suptitle('Cherry Toll / GarmentCode cutting pattern', x=.05, ha='left')
    fig.savefig(OUT/'pattern.png', dpi=122)
    print(f"{len(pattern['panels'])} cuts, {len(pattern['stitches'])} joined edges", flush=True)


if __name__ == '__main__':
    main()
