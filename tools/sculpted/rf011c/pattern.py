"""RF011C's hooded coverall blocks, high-visibility bands and reinforced knees."""
import json
from pathlib import Path
import sys

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import numpy as np

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

OUT = Path('art/pedestrians/RF011C/pattern')


def main():
    garment = pg.Component('RF011C hooded sewer coveralls')
    fits = {}

    def cut(name,points):
        panel = pg.Panel(name)
        panel.edges = pg.EdgeSeqFactory.from_verts(*map(list,points),loop=True)
        garment.subs.append(panel)
        return panel

    def sew(first,i,second,j):
        garment.stitching_rules.append((pg.Interface(first,first.edges[i]),pg.Interface(second,second.edges[j])))

    def block(name,measurements,pieces,lower=4):
        # Each cutting pattern lists the measured breadth at the seam stations.
        # Reconstruct the circumference from the resulting sewn panel edges.
        fractions = [1/len(pieces)]*len(pieces)
        points = np.array(measurements,dtype=float)
        height = points[:,0]-points[0,0]
        x,d,w,r = points[:,1:].T
        theta = np.linspace(0,2*np.pi,801)[:,None]
        cross = np.stack(np.broadcast_arrays(w*np.sin(theta),r*np.cos(theta)),axis=-1)
        perimeter = np.linalg.norm(np.diff(cross,axis=0),axis=-1).sum(0)
        cuts = []
        for side,fraction in zip(pieces,fractions,strict=True):
            verts = [(0,0),*zip(perimeter*fraction,height,strict=True),(0,height[-1])]
            cuts.append(cut(side,verts))
        for i in range(len(cuts)-1):
            for edge in range(1,len(points)-lower):
                sew(cuts[i],edge,cuts[i+1],edge)
        fits[name] = dict(panels=pieces,stations=points[:,:3].tolist(),ratios=(r/w).tolist(),
                          perWidth=(perimeter/w).tolist())
        return cuts

    top = block('torso',[
        (106.2,0,-.6,14.2,9.35),(110,0,-.64,15.02,9.48),(117,0,-.75,15.66,10.58),
        (124,0,-1.02,17.62,11.46),(130.8,0,-1.11,18.37,11.94),(136.8,0,-1.23,18.27,10.54),
        (141.4,0,-1.12,17.82,8.13),(144.8,0,-.94,13.46,6.68),(147,0,-.86,6.54,5.38),
    ],['Torso left front','Torso right front','Torso left back','Torso right back'])
    leg_measure = [
        (30.7,13.62,-2.2,5.43,5.44),(32.3,13.53,-2.18,6.32,6.15),
        (37.1,13.30,-2.12,6.51,6.71),(44.1,12.91,-1.6,7.35,7.61),
        (51.5,12.65,-.5,7.20,7.56),(56.5,12.44,.25,7.39,7.48),
        (62.1,12.18,-.3,7.60,7.91),(69,11.81,-1.01,7.72,8.53),
        (77.5,10.95,-1.18,8.18,9.21),(85,9.45,-1.34,9.46,10.64),
        (92.6,8.56,-.95,9.10,11.53),(101.4,7.97,-.73,8.96,10.31),(110.0,7.43,-.59,7.20,9.29),
    ]
    sleeve_measure = [
        (94.1,27.87,2.07,2.7,2.88),(97,27.37,1.74,3.04,3.31),
        (103.2,26.28,1.14,4.39,4.55),(109.1,24.48,.48,4.81,4.9),
        (116.3,22.86,.07,4.45,5.22),(122.4,21.08,-.79,4.82,5.2),
        (128.9,19.52,-1.29,4.84,5.34),(135.8,17.85,-1.44,5.19,5.44),
        (140.7,16.7,-1.46,4.80,5.30),(144.7,15.11,-1.14,3.32,4.21),(147.3,14.51,-.97,1.12,1.8),
    ]
    leg = block('leg',leg_measure,['Trouser left front','Trouser left back'],3)
    other_leg = block('legRight',leg_measure,['Trouser right front','Trouser right back'],3)
    sleeve = block('sleeve',sleeve_measure,['Left outer sleeve','Left inner sleeve'],3)
    other_sleeve = block('sleeveRight',sleeve_measure,['Right outer sleeve','Right inner sleeve'],3)
    for i,panel in enumerate(top):
        sew(panel,0,(leg+other_leg)[i],-2)
        sew(panel,-3,(sleeve+other_sleeve)[i],-3)
    hood_left = cut('Left hood shell',[(0,0),(21,0),(28,6),(31,17),(28,23),(20,26),(11,24),(3,17)])
    hood_right = cut('Right hood shell',[(0,0),(21,0),(28,6),(31,17),(28,23),(20,26),(11,24),(3,17)])
    for i in (4,5,6,7):
        sew(hood_left,i,hood_right,i)
    sew(hood_left,0,top[2],-2)
    sew(hood_right,0,top[3],-2)
    hood_binding = cut('Swept hood facing',[(0,0),(22,0),(44,0),(44,3),(0,3)])
    sew(hood_binding,0,hood_left,1)
    sew(hood_binding,1,hood_right,1)
    details = []
    for i,side in enumerate(('Left','Right')):
        cargo = cut(side+' cargo face',[(0,0),(11.2,0),(13,1.8),(13,17),(0,17)])
        gusset = cut(side+' cargo gusset',[(0,0),(13,0),(27,0),(42,0),(42,1.2),(0,1.2)])
        flap = cut(side+' cargo flap',[(0,0),(13.2,0),(12.1,4.75),(1.0,4.75)])
        thigh = (leg+other_leg)[i*2]
        for edge in range(3):
            sew(cargo,edge,gusset,edge)
        sew(flap,0,cargo,3)
        sew(gusset,-2,thigh,6)
        knee = cut(side+' knee reinforcement',[(0,0),(11,0),(12.5,1.4),(12.3,18.1),(0,19.1)])
        sew(knee,3,thigh,4)
        chest = cut(side+' box chest pocket',[(0,1),(1.3,0),(9.4,0),(10.3,1.2),(10.2,13.4),(0,13.4)])
        sew(chest,4,top[i],5)
        for label,length,width,seam in [('Sleeve reflector',34,4.7,(sleeve+other_sleeve)[i*2]),
                                        ('Ankle reflector',41,4.9,thigh)]:
            strip = cut(side+' '+label.lower(),[(0,0),(length,0),(length,width),(0,width)])
            sew(strip,0,seam,3)
        if i==0:
            details += [cargo,flap,knee,chest]
    back_tape = cut('Upper back reflector',[(0,0),(17,0),(34,0),(34,4.8),(0,4.8)])
    sew(back_tape,0,top[2],5)
    sew(back_tape,1,top[3],5)

    draft = garment.assembly().pattern
    (OUT/'coveralls.json').write_text(json.dumps({'pattern':draft,'fit':fits},
                                    indent=2,default=lambda x:x.tolist())+'\n',encoding='utf-8')
    fig,axes = plt.subplots(2,5,figsize=(16,9),layout='constrained')
    for ax,panel in zip(axes.flat,[top[0],top[2],sleeve[0],leg[0],hood_left,*details,back_tape]):
        data = draft['panels'][panel.name]
        xy = np.asarray(data['vertices'])
        tone = '#55515b' if 'knee' in panel.name else '#adaeb0' if 'reflector' in panel.name else '#ce9d2a'
        ax.fill(*xy.T,color=tone,ec='#353531')
        for stitch in draft['stitches']:
            for end in stitch[:2]:
                if end['panel']==panel.name:
                    ax.plot(*xy[data['edges'][end['edge']]['endpoints']].T,color='#5d633a',lw=1.05)
        ax.set(title=panel.name,ylabel='cm',aspect='equal')
    fig.suptitle('RF011C / GarmentCode coverall cutting pattern',x=.05,ha='left')
    fig.savefig(OUT/'pattern.png',dpi=126)
    print(f"{len(draft['panels'])} cuts, {len(draft['stitches'])} joined edges",flush=True)


if __name__=='__main__':
    main()
