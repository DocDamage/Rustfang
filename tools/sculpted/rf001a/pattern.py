"""GarmentCode cutting blocks for RF001A's patrol uniform and plate carrier."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM=171.7/839
OUT=Path('art/pedestrians/RF001A/pattern')
patrol=pg.Component('RF001A patrol uniform')
blocks={}


def panel(name,points):
    piece=pg.Panel(name)
    piece.edges=pg.EdgeSeqFactory.from_verts(*points,loop=True)
    patrol.subs.append(piece)
    return piece


def seam(a,edge,b,other):
    patrol.stitching_rules.append((pg.Interface(a,a.edges[edge]),pg.Interface(b,b.edges[other])))


def block(name,rows,openings=None):
    pairs=[]
    for side in ('Left','Right'):
        parts=[]
        for view in ('front','back'):
            outline=[[0,(rows[-1][0]-rows[0][0])*CM]]
            for i,(y,_,_,w,d) in enumerate(rows):
                start=openings[i] if view=='front' and openings else 0
                t=np.linspace(start,np.pi/2,101)
                arc=np.hypot(w*np.diff(np.sin(t)),d*np.diff(np.cos(t))).sum()
                outline.append([arc*CM,(rows[-1][0]-y)*CM])
            parts.append(panel(f'{side} {name} {view}',[*outline,[0,0]]))
        for edge in range(1,len(rows)):
            seam(parts[0],edge,parts[1],edge)
        if not openings:
            seam(parts[0],-1,parts[1],-1)
        pairs.append(parts)
    seam(pairs[0][1],-1,pairs[1][1],-1)
    blocks[name]=dict(rows=rows,opening=openings,panels=[piece.name for parts in pairs for piece in parts])
    return pairs


shirt=block('patrol shirt',[(144,0,-8,24,31),(151,0,-8,49,39),(170,0,-8,77,47),
    (191,0,-7,91,53),(216,0,-6,94,62),(244,0,-6,89,65),(269,0,-7,79,62),
    (299,0,-7,76,57),(332,0,-7,73,53),(359,0,-7,75,54)],
    [.88,.62,.37,.123,.014,.014,.014,.014,.014,.014])
sleeve=block('short sleeve',[(175,84,-8,7,15),(186,91,-8,17,28),(204,97,-7,21,31),
    (226,105,-5,23,30),(248,111,-3,23,28),(270,117,-1,24,26)])
trousers=block('patrol cargo leg',[(412,51,-6,42,50),(449,55,-6,47,53),(476,61,-7,46,51),
    (514,66,-6,44,46),(555,70,-5,41,44),(600,76,-4,40,41),
    (644,81,-6,39,39),(693,86,-7,39,38),(731,89,-9,36,36),(762,94,-9,32,33),(783,96,-9,28,29)])
boots=block('duty boot quarter',[(757,96,-9,24,27),(776,96,-9,25,29),(798,97,-8,27,31),
    (819,98,-5,29,34),(835,98,8,32,45),(848,98,15,34,53),(857,99,15,35,54)])
for side,j,s,t,b in zip(('Left','Right'),shirt,sleeve,trousers,boots):
    for torso,arm in zip(j,s):
        seam(torso,2,arm,0)
        seam(torso,3,arm,1)
    collar=panel(f'{side} collar leaf',[[0,0],[4,4.4],[10,4.7],[14,2.8],[10,0],[5,-2.6]])
    seam(j[0],0,collar,1)
    cargo=panel(f'{side} cargo bellows',[[0,0],[10.2,0],[10,-14.2],[8.7,-17.6],[1,-17.6],[0,-14]])
    flap=panel(f'{side} cargo pocket flap',[[0,0],[11,0],[11,-3.8],[.2,-4]])
    seam(t[1],2,cargo,-1)
    seam(cargo,0,flap,0)
    vamp=panel(f'{side} duty boot vamp',[[0,0],[8,-1],[17,-1],[22,4.6],[18,11],[4,10],[0,6]])
    seam(b[0],4,vamp,4)
    carrier=panel(f'{side} carrier side wrap',[[0,0],[11.0,0],[12.2,-8.5],[12.2,-15.6],[0,-15.6]])
    strap=panel(f'{side} carrier shoulder webbing',[[0,0],[5.6,0],[5.6,-22.5],[0,-22.5]])
    seam(strap,2,carrier,0)
front=panel('Carrier front ballistic pocket',[[0,0],[4,6],[20,6],[24,0],[25,-19],[21,-23],[3,-23],[-1,-19]])
rear=panel('Carrier back ballistic pocket',[[0,0],[5,8],[21,8],[26,0],[26,-20],[22,-24],[3,-24],[0,-20]])
for edge in (3,4,6,7):
    seam(front,edge,rear,edge)
belt=panel('Duty belt nylon backbone',[[0,0],[92,0],[92,-5.7],[0,-5.7]])
seam(belt,1,belt,3)
for n in range(3):
    pocket=panel(f'Carrier utility pouch {n+1}',[[0,0],[8,0],[8,-10],[7,-12],[1,-12],[0,-10]])
    seam(front,5,pocket,0)

data=patrol.assembly().pattern
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'rf001a.json').write_text(json.dumps(dict(pattern=data,blocks=blocks,cm=CM),indent=2,
    default=lambda value:value.tolist()))
fig,axes=plt.subplots(2,4,figsize=(14,9))
for ax,words,color in zip(axes.flat,('Left patrol shirt','Left short sleeve','Carrier front','Carrier back',
        'Left patrol cargo leg','Left cargo bellows','Left duty boot quarter','Duty belt'),
        ('#363e54','#3d465e','#353439','#403e41','#353e56','#343c53','#494243','#413b3c')):
    cursor=0
    for name,piece in data['panels'].items():
        if not name.startswith(words):
            continue
        xy=np.asarray(piece['vertices'],dtype=float)
        xy[:,0]+=cursor-xy[:,0].min()
        ax.fill(*xy.T,color=color,edgecolor='#242028')
        cursor=xy[:,0].max()+4
        for stitches in data['stitches']:
            for edge in stitches[:2]:
                if edge['panel']==name:
                    ax.plot(*xy[piece['edges'][edge['edge']]['endpoints']].T,color='#d7a85b',lw=1)
    ax.set(title=words.removeprefix('Left ').title(),xticks=[],ylabel='cm',aspect='equal')
fig.suptitle('RF001A  /  Patrol uniform and protective carrier',x=.09,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=140)
print(f"{len(data['panels'])} GarmentCode panels with {len(data['stitches'])} stitched joins")
