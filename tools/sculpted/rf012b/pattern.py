"""Draft RF012B's rolled utility shirt, cargo trousers and leather kit in GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM=174.2/851
OUT=Path('art/pedestrians/RF012B/pattern')
garment=pg.Component('RF012B gray utility uniform')
blocks={}


def panel(name,vertices):
    cut=pg.Panel(name)
    cut.edges=pg.EdgeSeqFactory.from_verts(*vertices,loop=True)
    garment.subs.append(cut)
    return cut


def join(first,a,second,b):
    garment.stitching_rules.append((pg.Interface(first,first.edges[a]),pg.Interface(second,second.edges[b])))


def fitted(name,rows,ease=None,button_front=False):
    """Develop individual front and rear widths from the measured cross-sections."""
    blocks[name]=dict(rows=rows)
    pairs=[]
    for side in ('Left','Right'):
        panels=[]
        for front in (True,False):
            outline=[[0,(rows[-1][0]-rows[0][0])*CM]]
            for index,(y,_,_,w,d) in enumerate(rows):
                modifier=ease[index] if ease else 0
                a=np.linspace(0,np.pi/2+modifier*(1 if front else -1),100)
                length=np.hypot(w*np.diff(np.sin(a)),d*np.diff(np.cos(a))).sum()*CM
                outline.append([length,(rows[-1][0]-y)*CM])
            panels.append(panel(f'{side} {name} '+('front' if front else 'rear'),outline+[[0,0]]))
        for edge in range(1,len(rows)):
            join(panels[0],edge,panels[1],edge)
        if not button_front:
            join(panels[0],-1,panels[1],-1)
        pairs.append(panels)
    if button_front:
        join(pairs[0][1],-1,pairs[1][1],-1)
    return pairs


shirt=fitted('work shirt body',[
    (156,0,-8,27,27),(168,0,-9,49,38),(181,0,-10,75,47),(194,0,-9,87,55),
    (222,0,-4,91,60),(249,0,0,93,68),(278,0,0,90,64),(305,0,-3,88,58),
    (329,0,-6,86,57),(350,0,-8,86,54),(368,0,-8,83,53),
],ease=[.03,.04,.06,.08,.08,.10,.11,.09,.08,.08,.07],button_front=True)
sleeve=fitted('rolled sleeve',[
    (184,72,-11,16,23),(193,82,-10,24,34),(214,91,-8,29,37),
    (240,100,-8,30,35),(265,110,-7,31,33),(290,115,-6,31,31),
    (315,124,-4,30,28),(339,130,-4,29,27),(359,133,-3,26,24),
])
cargo=fitted('navy cargo leg',[
    (401,48,-8,39,49),(429,49,-8,46,57),(458,52,-6,50,59),(487,56,-5,52,57),
    (519,59,-4,51,52),(557,61,-3,48,49),(595,65,-2,44,45),(634,68,0,43,41),
    (673,72,-1,43,41),(711,76,-2,45,45),(744,79,-3,47,44),(771,83,-3,39,37),
    (793,85,-3,35,34),(808,86,-3,32,30),
])
boot=fitted('leather boot quarter',[
    (785,83,-4,23,27),(802,85,-6,24,27),(819,86,-4,26,34),
    (832,87,9,28,45),(847,89,17,30,57),(860,89,19,31,59),
])
back_yoke=panel('Shirt split back yoke',[[0,0],[31,0],[34,4.7],[27,8.6],[6.7,9.1],[-2.3,4.2]])
stand=panel('Collar stand',[[0,0],[20.3,.9],[39,0],[37.3,4.8],[16.9,5.4],[0,4.1]])
button_placket=panel('Button placket and facing',[[0,0],[3.1,0],[3.3,33.1],[0,34.8]])
belt=panel('Heavy single tongue tool belt',[[0,0],[105.6,0],[105.6,6.8],[0,6.8]])
join(button_placket,1,shirt[0][0],-1)
join(back_yoke,2,shirt[0][1],0)
join(back_yoke,4,shirt[1][1],0)
join(stand,1,back_yoke,0)
for side,tops,arms,legs,boots in zip(('Left','Right'),shirt,sleeve,cargo,boot):
    for a,b,c,d in zip(tops,arms,legs,boots):
        join(a,2,b,0)
        join(a,3,b,1)
        join(c,-2,d,0)
    cuff=panel(f'{side} folded sleeve band',[[0,0],[28.8,.5],[29.6,7.5],[.6,7.8]])
    join(arms[0],-2,cuff,0)
    join(arms[1],-2,cuff,2)
    leaf=panel(f'{side} spread collar point',[[0,0],[12.1,0],[14.6,4.9],[11.5,12.1],[3.5,8]])
    join(tops[0],0,leaf,0)
    join(leaf,1,stand,0 if side=='Left' else 2)
    chest=panel(f'{side} chest patch pocket',[[0,0],[12.1,0],[13.1,9.8],[10.5,13.3],[2.4,13.4],[0,11.2]])
    chest_lid=panel(f'{side} breast pocket flap',[[0,0],[12.8,0],[12.4,4.1],[2.5,5.1],[0,4]])
    join(chest,0,tops[0],4)
    join(chest_lid,0,chest,0)
    pouch=panel(f'{side} triple pleated cargo pocket',[[0,0],[17.5,-1],[20.1,18.3],[17.9,23.7],[2.6,24.2],[-.4,20.1]])
    lid=panel(f'{side} cargo pocket lid',[[0,0],[18.1,0],[17.8,5.7],[13.9,7.6],[3.1,7.6],[0,6.1]])
    join(pouch,1,legs[0],4)
    join(pouch,3,legs[0],5)
    join(lid,0,pouch,0)
    leather=panel(f'{side} leather tool pouch',[[0,0],[15.7,0],[16.9,10.1],[13.7,15],[1.8,15],[-.6,11]])
    leather_lid=panel(f'{side} leather pouch flap',[[0,0],[15.8,0],[15.4,5.2],[11.6,6.4],[2.7,6.4],[0,5]])
    loop=panel(f'{side} riveted tool belt loop',[[0,0],[3.15,0],[3.5,11.8],[.1,11.8]])
    join(leather_lid,0,leather,0)
    join(loop,-2,leather,0)
    join(loop,0,belt,0 if side=='Left' else 2)
    vamp=panel(f'{side} boot stitched toe vamp',[[0,0],[7,-1],[20.1,.8],[25,7.3],[20.7,13.3],[5.4,11.9],[0,7.0]])
    join(vamp,4,boots[0],3)
    join(vamp,2,boots[1],3)

pattern=garment.assembly().pattern
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'rf012b.json').write_text(json.dumps(dict(cm=CM,sole=865,helmetCrown=14,blocks=blocks,pattern=pattern),
                                         indent=2,default=lambda v:v.tolist()))
fig,axes=plt.subplots(2,4,figsize=(14,9),facecolor='#efebe5')
for ax,(match,label,color) in zip(axes.flat,[
    ('work shirt body','Utility shirt','#918589'),('rolled sleeve','Roll-up sleeve','#918589'),
    ('collar','Spread collar','#a29593'),('chest patch pocket','Buttoned chest pocket','#918589'),
    ('navy cargo leg','Indigo cargo leg','#333344'),('triple pleated','Cargo box pleats','#333344'),
    ('leather tool pouch','Leather utility pouch','#7d5435'),('leather boot quarter','Work boot quarters','#7d5435'),
]):
    cursor=0
    for name,data in pattern['panels'].items():
        if match not in name or name.startswith('Right'):
            continue
        xy=np.asarray(data['vertices'],dtype=float)
        xy[:,0]+=cursor-xy[:,0].min()
        ax.fill(*xy.T,color=color,edgecolor='#342e36')
        cursor=xy[:,0].max()+2.8
    ax.set(title=label,aspect='equal',xticks=[],ylabel='cm',facecolor='#f9f6ee')
fig.suptitle('RF012B gas fitter / GarmentCode cutting plan',x=.10,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=135)
print(len(pattern['panels']),'GarmentCode panels;',len(pattern['stitches']),'joined edges')
