"""Draft the cotton utility shirt and navy cargo trousers from RF012A's fit."""
import json
from pathlib import Path
import sys

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import numpy as np

from proportions import SHIRT, SLEEVE, TROUSER

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/RF012A/pattern')


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    garment = pg.Component('RF012A | cotton utility shirt and cotton-drill trousers')
    fit = {}

    def panel(name,vertices):
        item = pg.Panel(name)
        item.edges = pg.EdgeSeqFactory.from_verts(*map(list,vertices),loop=True)
        garment.subs.append(item)
        return item

    def sew(first,i,second,j):
        garment.stitching_rules.append((pg.Interface(first,first.edges[i]),pg.Interface(second,second.edges[j])))

    def block(name,measurements,labels,shares,seam_length):
        rows = np.asarray(measurements)
        height,cx,depth,width,radius = rows.T
        a = np.linspace(0,2*np.pi,801)[:,None]
        section = np.stack(np.broadcast_arrays(width*np.sin(a),radius*np.cos(a)),axis=-1)
        girth = np.linalg.norm(np.diff(section,axis=0),axis=-1).sum(0)
        cuts = [panel(label,[(0,0),*zip(girth*share,height-height[0],strict=True),(0,height[-1]-height[0])])
                for label,share in zip(labels,shares,strict=True)]
        for i in range(0,len(cuts),2):
            for j in range(1,seam_length):
                sew(cuts[i],j,cuts[i+1],j)
        fit[name] = dict(panels=labels,stations=np.c_[height,cx,depth].tolist(),
                         depthToWidth=(radius/width).tolist(), girthToWidth=(girth/width).tolist())
        return cuts

    fronts = ['Left shirt front','Right shirt front']
    backs = ['Left shirt back','Right shirt back']
    shirt = block('shirt',SHIRT,[fronts[0],backs[0],fronts[1],backs[1]],[.258,.242,.258,.242],6)
    yoke = panel('Back shoulder yoke',[(0,0),(16.1,0),(32,0),(31.3,5.1),(27.1,8.2),
                 (17.6,8.9),(5.1,8.2),(.81,5.05)])
    sew(yoke,0,shirt[1],-3)
    sew(yoke,1,shirt[3],-3)
    sew(shirt[1],-1,shirt[3],-1)
    stand = panel('Collar stand',[(0,0),(8,0),(22,0),(34,0),(42,0),(43.3,3.07),
                   (37.0,3.84),(21.0,4.05),(5.0,3.52),(-.72,2.31)])
    collar = panel('Folded pointed collar',[(0,0),(18.4,0),(37.0,0),(42.17,7.28),
                   (27,6.04),(12.0,6.19),(-5.17,7.34)])
    for i,body in enumerate((shirt[0],shirt[1],shirt[3],shirt[2])):
        sew(stand,i,body,-2)
    sew(collar,0,stand,7)
    sew(collar,1,stand,6)
    opening = panel('Front button placket',[(0,0),(3.12,0),(3.12,43.27),(0,44.1)])
    for i in (0,2):
        sew(opening,1,shirt[i],-1)
    trouser_band = panel('Two-ply trouser waistband',[(0,0),(20,0),(40,0),(60,0),(80,0),(80,4.35),(0,4.35)])
    featured = [shirt[0],shirt[1],yoke,collar,opening]
    for i,side in enumerate(('Left','Right')):
        sleeve = block(side.lower()+' sleeve',SLEEVE,[side+' upper sleeve',side+' under sleeve'],[.54,.46],8)
        sew(sleeve[0],-2,shirt[2*i],-4)
        sew(sleeve[1],-2,shirt[2*i+1],-4)
        turnup = panel(side+' rolled cuff',[(0,0),(22.4,0),(24.2,4.6),(0,4.6)])
        sew(turnup,0,sleeve[0],0)
        sew(turnup,2,sleeve[1],0)
        chest_pocket = panel(side+' shirt chest pocket',[(0,1.3),(1.23,0),(8.89,0),(10.41,1.3),
                            (10.41,12.98),(0,12.98)])
        chest_flap = panel(side+' chest pocket flap',[(0,0),(10.56,0),(10.16,4.27),(5.05,4.62),(.42,4.26)])
        sew(chest_pocket,4,shirt[2*i],7)
        sew(chest_flap,0,chest_pocket,4)
        legs = block(side.lower()+' trouser',TROUSER,[side+' trouser front',side+' trouser back'],[.487,.513],10)
        for j in range(2):
            sew(trouser_band,2*i+j,legs[j],-2)
        cargo = panel(side+' cargo patch pocket',[(0,0),(12.71,0),(14.7,1.64),(14.7,18.06),(0,18.06)])
        gusset = panel(side+' cargo pocket gusset',[(0,0),(14.1,0),(29.0,0),(43.2,0),(43.2,2.24),(0,2.24)])
        cargo_flap = panel(side+' cargo pocket flap',[(0,0),(15.2,0),(14.72,4.91),(1.15,4.56)])
        back_pocket = panel(side+' rear trouser pocket',[(0,1.42),(1.44,0),(5.56,-.89),
                            (10.45,0),(11.35,1.05),(11.35,13.63),(0,13.63)])
        for j in range(3):
            sew(cargo,j,gusset,j)
        sew(gusset,4,legs[0],6)
        sew(cargo_flap,0,cargo,3)
        sew(back_pocket,-2,legs[1],9)
        if i==0:
            featured.extend((sleeve[0],turnup,chest_pocket,legs[0],legs[1],cargo,back_pocket))

    draft = garment.assembly().pattern
    output = dict(pattern=draft,fit=fit)
    (OUT/'rf012a.json').write_text(json.dumps(output,indent=2,default=lambda value:value.tolist())+'\n',
                                  encoding='utf-8')
    fig,axes = plt.subplots(2,6,figsize=(17,8),layout='constrained')
    for ax,item in zip(axes.flat,featured,strict=True):
        spec = draft['panels'][item.name]
        xy = np.asarray(spec['vertices'])
        navy = any(term in item.name for term in ('cargo','trouser'))
        ax.fill(*xy.T,color='#35415b' if navy else '#bc996e',ec='#332e2e',lw=1.06)
        for stitch in draft['stitches']:
            for end in stitch[:2]:
                if end['panel']==item.name:
                    ax.plot(*xy[spec['edges'][end['edge']]['endpoints']].T,
                            lw=1.05,color='#dfbd82' if navy else '#465365')
        ax.set(title=item.name,ylabel='cm',aspect='equal')
    fig.suptitle('RF012A / GarmentCode cutting pattern',x=.05,ha='left')
    fig.savefig(OUT/'pattern.png',dpi=125)
    print(f"{len(draft['panels'])} cuts, {len(draft['stitches'])} joined edges",flush=True)


if __name__=='__main__':
    main()
