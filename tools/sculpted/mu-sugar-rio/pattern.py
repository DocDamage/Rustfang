"""Draft Rio's cut and seam allowance sources with GarmentCode."""

import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


OUT=Path('art/pedestrians/MU-SUGAR-RIO/pattern')
OUT.mkdir(parents=True,exist_ok=True)
garment=pg.Component('Rio | fitted stage leathers and tiger trousers')


def cut(name,points):
    panel=pg.Panel(name)
    panel.edges=pg.EdgeSeqFactory.from_verts(*(list(point) for point in points),loop=True)
    garment.subs.append(panel)
    return panel


def seam(a,ai,b,bi):
    garment.stitching_rules.append((pg.Interface(a,a.edges[ai]),pg.Interface(b,b.edges[bi])))


vest = [(103.2,0,-.63,16.09,10.55),(110,0,-.68,15.13,9.86),(117.9,0,-1.18,15.26,9.26),
        (128.03,0,-1.53,16.18,10.22),(136.5,0,-1.81,18.45,11.20),
        (143.27,0,-1.78,20.06,12.26),(150.5,0,-2.04,20.44,11.38),
        (155.96,0,-1.89,14.97,8.9),(159.7,0,-1.78,8.1,6.26)]
trousers = [(25.2,18.38,-2.55,4.82,4.87),(33,17.93,-2.17,5.64,6.35),
            (40.5,17.19,-1.51,6.45,6.83),(48.1,16.06,-.77,5.9,6.73),
            (54.3,14.88,-.02,6.15,7.17),(62.5,14.08,-.43,6.91,8.07),
            (72.3,12.88,-.79,8.46,9.03),(82.59,11.88,-1.02,8.98,9.60),
            (91.2,10.41,-1.28,9.08,9.63),(101.9,9.45,-1.29,9.51,9.64)]
boot = [(2.23,18.87,4.38,5.51,13.67),(3.92,18.93,4.23,5.76,13.82),
        (5.45,18.89,3.89,5.62,13.28),(7.42,18.74,2.42,5.31,11.33),
        (9.55,18.46,-.40,4.95,8.75),(11.78,18.42,-2.49,4.69,6.76),
        (15.0,18.46,-2.61,4.33,5.65),(18.28,18.43,-2.49,4.45,5.27),
        (21.9,18.31,-2.61,4.73,5.17),(25.95,18.27,-2.54,5.36,5.72),
        (29.26,18.19,-2.48,5.95,6.11)]
vest_names,leg_names,boot_names=[],[],[]
for side in ('left','right'):
    front=cut('Vest front '+side,[(6.4,0),(19.9,0),(19.7,18),(22.6,31.7),(21.9,38),
                                 (22.5,46.1),(10.8,50.1),(4.8,42.1),(3.87,29.2)])
    back=cut('Vest back '+side,[(0,0),(19.9,0),(19.7,18),(22.6,31.7),(21.9,38),
                               (22.5,46.1),(10.8,50.1),(1.7,48.4),(0,31.2)])
    lapel=cut('Notched lapel '+side,[(0,1),(9.8,11.6),(7.2,17.1),(9.5,18.6),(5.55,24.3),(1.1,23.1)])
    for edge in (1,2,5):
        seam(front,edge,back,edge)
    seam(front,7,lapel,4)
    vest_names.extend((front.name,back.name,lapel.name))
    leg=[]
    for half in ('front','back'):
        arclength=[(np.pi*np.sqrt((w*w+d*d)/2),z-trousers[0][0]) for z,_,_,w,d in trousers]
        outer=[(length+(1.1 if half=='back' else 0),z) for length,z in arclength]
        inner=[(0,outer[-1][1]),(-.83,68.1),(-2.4,62.1),(0,54),(0,0)]
        leg.append(cut('Tiger twill '+half+' '+side,[*outer,*inner]))
    for edge in range(0,len(leg[0].edges)-1):
        seam(leg[0],edge,leg[-1],edge)
    leg_names.extend(p.name for p in leg)
    vamp=cut('Pink leather vamp '+side,[(0,0),(13.42,0),(22.68,5.12),(23.15,12.93),
                                        (15.7,19.72),(6.85,18.33),(1.19,11.01)])
    shaft=cut('Pink boot shaft '+side,[(0,0),(30.1,0),(32.06,16.9),(23.4,14.2),(7.15,14.25),(-1.4,16.26)])
    seam(vamp,4,shaft,0)
    boot_names.extend((vamp.name,shaft.name))
seam(garment.subs[1],-1,garment.subs[8],-1)
band=cut('Bias-cut headband',[(0,0),(51.7,0),(52.3,3.4),(0,3.4)])
ties=cut('Tapered headband ties',[(0,0),(4.58,0),(4.49,17.1),(2.46,32.3),(.53,23.23)])
seam(band,1,ties,0)
fringe=cut('Slash-cut fringe carrier',[(0,0),(33,0),(32.04,37.3),(1.0,31.65)])
cuff=cut('Leather gauntlet',[(0,0),(19.1,0),(20.7,7.89),(0,7.89)])
belt=cut('Leather waistband',[(0,0),(85.8,0),(85.8,4.55),(0,4.55)])
seam(cuff,1,cuff,-1)
seam(belt,1,belt,-1)
pattern=garment.assembly().pattern
fit=dict(vest=vest,trousers=trousers,boot=boot,vestPanels=vest_names,legPanels=leg_names,bootPanels=boot_names)
(OUT/'wardrobe.json').write_text(json.dumps(dict(pattern=pattern,fit=fit),indent=2,
                                            default=lambda value:value.tolist()),encoding='utf-8')

fig,axes=plt.subplots(2,3,figsize=(16,10))
groups=[(vest_names[:3],'#288e97','Vest and lapel'),(leg_names[:2],'#e2af28','Tiger twill trousers'),
        (boot_names[:2],'#c35480','Pink leather boots'),([band.name,ties.name],'#58a6ac','Headband and ties'),
        ([fringe.name],'#207c82','Fringe carrier'),([belt.name,cuff.name],'#4b383a','Waistband and gauntlet')]
for ax,(names,color,title) in zip(axes.flat,groups):
    offset=0
    for name in names:
        p=pattern['panels'][name]
        vertices=np.asarray(p['vertices'],dtype=float)
        vertices-=vertices.min(axis=0)
        vertices[:,0]+=offset
        ax.fill(*vertices.T,color=color,edgecolor='#282522',linewidth=.9)
        for match in pattern['stitches']:
            for end in match[:2]:
                if end['panel']==name:
                    edge=p['edges'][end['edge']]['endpoints']
                    ax.plot(*vertices[edge].T,color='#ead0a1',linewidth=.96)
        offset=vertices[:,0].max()+3
    ax.set(title=title,ylabel='cm',aspect='equal')
fig.suptitle('Rio · Sugar Circuit / GarmentCode cutting plan',x=.045,ha='left',fontsize=18)
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=125)
print(f"{len(pattern['panels'])} GarmentCode cuts, {len(pattern['stitches'])} joined edges",flush=True)
