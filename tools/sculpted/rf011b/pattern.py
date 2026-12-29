"""Draft the sewer technician's zipped coverall, hauling gauntlets and service boots."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM=184.6/858
OUT=Path('art/pedestrians/RF011B/pattern')
garment=pg.Component('RF011B | zip-front confined-space coverall')
blocks={}


def panel(name, vertices):
    piece=pg.Panel(name)
    piece.edges=pg.EdgeSeqFactory.from_verts(*vertices,loop=True)
    garment.subs.append(piece)
    return piece


def sew(first, a, second, b):
    garment.stitching_rules.append((pg.Interface(first,first.edges[a]),pg.Interface(second,second.edges[b])))


def sections(name,rows,opening=None):
    pairs=[]
    for side in ('Left','Right'):
        pieces=[]
        for facing in ('front','back'):
            profile=[[0,(rows[-1][0]-rows[0][0])*CM]]
            for i,(height,_,_,width,depth) in enumerate(rows):
                cut=opening[i] if opening and facing=='front' else 0
                angle=np.linspace(cut,np.pi/2,85)
                arc=np.hypot(width*np.diff(np.sin(angle)),depth*np.diff(np.cos(angle))).sum()
                profile.append([arc*CM,(rows[-1][0]-height)*CM])
            pieces.append(panel(f'{side} {name} {facing}',[*profile,[0,0]]))
        for edge in range(1,len(rows)):
            sew(pieces[0],edge,pieces[1],edge)
        if not opening:
            sew(pieces[0],-1,pieces[1],-1)
        pairs.append(pieces)
    sew(pairs[0][1],-1,pairs[1][1],-1)
    blocks[name]=dict(rows=rows, opening=opening, panels=[piece.name for pair in pairs for piece in pair])
    return pairs


body=sections('coverall body',[(149,0,-8,31,36),(159,0,-8,61,42),(173,0,-8,80,50),
    (194,0,-8,99,57),(219,0,-8,100,65),(244,0,-6,102,68),(274,0,-5,99,68),
    (310,0,-4,91,63),(336,0,-4,86,57),(351,0,-4,78,56),(363,0,-4,76,54),(372,0,-4,77,54)],
    opening=[.97,.79,.49,.23,.048,.013,.013,.013,.013,.013,.013,.013])
sleeve=sections('articulated sleeve',[(181,80,-7,10,18),(193,90,-6,20,27),(219,101,-7,25,33),
    (249,111,-7,28,34),(280,121,-7,28,32),(311,130,-5,28,31),
    (335,137,-1,30,29),(360,142,2,29,28),(379,144,4,26,25),(396,145,5,22,23)])
legs=sections('cargo legs',[(423,49,-6,45,53),(456,49,-7,48,56),(484,52,-8,49,55),
    (520,56,-7,47,52),(563,63,-5,44,47),(614,67,-4,42,43),(659,71,-6,43,42),
    (700,75,-8,42,41),(735,77,-8,40,40),(770,80,-9,39,36),(800,86,-7,36,33),(824,92,-8,30,29)])
boot=sections('boot quarter',[(797,91,-9,26,29),(810,91,-9,28,32),(827,91,-5,29,36),
    (845,91,6,32,44),(854,91,13,33,54),(863,92,15,35,57),(866,92,15,36,57)])
gauntlet=sections('gauntlet cuff',[(385,143,3,21,21),(399,143,4,20,20),
    (417,142,6,17,18),(438,143,8,15,15),(454,145,10,15,14),(466,146,12,16,13)])
for side,b,s,l,t,g in zip(('Left','Right'),body,sleeve,legs,boot,gauntlet):
    for torso,arm in zip(b,s):
        sew(torso,3,arm,0)
        sew(torso,4,arm,1)
    sew(b[0],-2,l[0],0)
    sew(b[1],-2,l[1],0)
    hood=panel(f'{side} hood gusset',[[0,0],[2,6],[5,11],[13,13],[21,12],[27,9],[28,3],[18,0]])
    welt=panel(f'{side} chest pocket welt',[[0,0],[12,0],[12,-1.9],[0,-1.9]])
    pocket=panel(f'{side} cargo bellows',[[0,0],[11,0],[11,-20],[0,-20]])
    flap=panel(f'{side} cargo flap',[[0,0],[12,0],[11,-4],[1,-4]])
    vamp=panel(f'{side} boot vamp',[[0,0],[8,-1],[17,-2],[23,3],[20,11],[4,10],[0,5]])
    palm=panel(f'{side} reinforced glove palm',[[0,0],[6,1],[8,7],[6,12],[4,13],[1,9]])
    sew(b[1],0,hood,-1)
    sew(b[0],5,welt,0)
    sew(l[1],3,pocket,2)
    sew(pocket,0,flap,0)
    sew(t[0],3,vamp,4)
    sew(g[0],-2,palm,0)

spec=garment.assembly().pattern
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'rf011b.json').write_text(json.dumps(dict(pattern=spec,blocks=blocks,cm=CM),indent=2,
    default=lambda value:value.tolist()))
fig,axes=plt.subplots(2,4,figsize=(14,9))
for ax,category,color in zip(axes.flat,('coverall body','articulated sleeve','hood gusset','chest pocket welt',
      'cargo legs','cargo bellows','gauntlet cuff','boot quarter'),
      ('#3e3c41','#45434a','#38363b','#444249','#45424a','#3e3b41','#cea323','#353237')):
    x=0
    for name,data in spec['panels'].items():
        if not name.startswith('Left') or category not in name:
            continue
        xy=np.asarray(data['vertices'],dtype=float)
        xy[:,0]+=x-xy[:,0].min()
        ax.fill(*xy.T,color=color,edgecolor='#242027')
        x=xy[:,0].max()+4
        for pair in spec['stitches']:
            for edge in pair[:2]:
                if edge['panel']==name:
                    ax.plot(*xy[data['edges'][edge['edge']]['endpoints']].T,color='#d9ac32',lw=1)
    ax.set(title=category.title(),xticks=[],ylabel='cm',aspect='equal')
fig.suptitle('RF011B  /  Sewer technician coverall and PPE cutting pattern',x=.09,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=140)
print(f"{len(spec['panels'])} GarmentCode panels, {len(spec['stitches'])} sewn joins")
