"""RF011D's individual box-pleated coverall drafted with GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg

CM=184.6/859
OUT=Path('art/pedestrians/RF011D/pattern')
garment=pg.Component('RF011D elastic-back coverall')
blocks={}


def panel(name, vertices):
    mesh=pg.Panel(name)
    mesh.edges=pg.EdgeSeqFactory.from_verts(*vertices,loop=True)
    garment.subs.append(mesh)
    return mesh


def join(a,i,b,j):
    garment.stitching_rules.append((pg.Interface(a,a.edges[i]),pg.Interface(b,b.edges[j])))


def drafted(name,rows,front_ease,back_ease,waist_join=False):
    """Develop the section lengths of each side into front and rear cut panels."""
    sides=[]
    blocks[name]={'rows':rows,'frontEase':front_ease,'backEase':back_ease}
    for side in ('Left','Right'):
        halves=[]
        for label,ease in (('front',front_ease),('back',back_ease)):
            points=[[0,(rows[-1][0]-rows[0][0])*CM]]
            for i,(y,_,_,w,d) in enumerate(rows):
                phi=np.linspace(0,np.pi/2+ease,103)
                width=np.hypot(w*np.diff(np.sin(phi)),d*np.diff(np.cos(phi))).sum()
                # A soft cross-grain chest ease in the zipper half.
                allowance=1.2*np.sin(np.pi*i/(len(rows)-1)) if waist_join and label=='front' else 0
                points.append([width*CM+allowance,(rows[-1][0]-y)*CM])
            halves.append(panel(f'{side} {name} {label}',points+[[0,0]]))
        for i in range(1,len(rows)):
            join(halves[0],i,halves[1],i)
        if not waist_join:
            join(halves[0],-1,halves[1],-1)
        sides.append(halves)
    if waist_join:
        join(sides[0][1],-1,sides[1][1],-1)
    return sides


torso=drafted('zip-front body',[
    (168,0,-9,34,34),(179,0,-11,70,44),(196,0,-10,102,53),(217,0,-7,111,65),
    (245,0,-4,111,72),(274,0,0,113,77),(301,0,7,114,82),(330,0,11,113,85),
    (354,0,14,107,83),(374,0,14,101,79),(393,0,12,98,75),(417,0,11,105,69),
    (442,0,6,111,66),(472,0,1,109,65),
],.09,-.09,waist_join=True)
sleeves=drafted('set-in elbow sleeve',[
    (193,89,-13,18,24),(209,103,-12,30,40),(235,116,-9,34,43),(267,127,-7,35,41),
    (297,139,-5,35,38),(322,147,-3,35,36),(350,154,-2,32,32),(374,157,0,30,29),
    (395,158,0,27,27),(408,159,1,25,25),
],.03,-.03)
pants=drafted('roomy cargo leg',[
    (438,53,3,51,61),(467,55,0,56,60),(496,58,-2,58,58),(529,61,-3,59,54),
    (557,64,-4,57,54),(589,69,-3,51,51),(620,74,-2,49,47),(650,77,-1,47,43),
    (680,81,-1,49,47),(709,87,-1,50,47),(733,89,-3,48,44),(748,90,-4,45,40),
],.045,-.045)
gloves=drafted('heavy gauntlet cuff',[
    (385,158,-1,31,29),(401,159,-1,31,29),(416,159,0,29,28),
    (434,160,1,25,23),(451,162,2,21,20),(469,163,3,19,17),
],-.01,.01)
boot=drafted('wellie quarter',[
    (744,90,-8,35,38),(772,91,-9,34,37),(805,92,-10,30,30),(828,94,-7,27,28),
    (842,96,2,28,42),(855,99,13,30,56),(871,99,18,33,64),
],.05,-.05)

hood_center=panel('Hood crown center strip',[[0,0],[11.2,.2],[12.4,7.4],[11.6,17.1],
                                           [7.2,23.5],[2.0,23.5],[-.9,17],[-1.8,6.5]])
zip_guard=panel('Long concealed storm placket',[[0,0],[6.6,1.2],[6.4,58.4],[2.1,61.3],[-.3,59.8]])
waist=panel('Gathered elastic waist casing',[[0,0],[131.5,0],[131.5,4.6],[0,4.6]])
join(zip_guard,-1,torso[0][0],-1)
join(waist,0,torso[1][1],10)
for side,body,arms,legs,cuffs,boots in zip(('Left','Right'),torso,sleeves,pants,gloves,boot):
    for upper,sleeve,trouser,cuff,shaft in zip(body,arms,legs,cuffs,boots):
        join(upper,2,sleeve,0)
        join(upper,3,sleeve,1)
        join(upper,-2,trouser,0)
        join(sleeve,-2,cuff,0)
        join(trouser,-2,shaft,0)
    hood=panel(f'{side} low folded hood',[[0,0],[8.3,-1.7],[17.9,4.0],[22.5,11.1],[21.7,19.1],
                                          [15.6,25.2],[8.5,28.2],[3.2,25],[-.4,15.8]])
    join(body[0],0,hood,0)
    join(body[1],0,hood,1)
    for k in range(3):
        join(hood,3+k,hood_center,(1+k if side=='Left' else 5+k)%8)
    cargo=panel(f'{side} outside cargo patch',[[0,0],[10.7,-.8],[12.5,13.1],[10.4,16.4],[1.2,16.4],[-.6,13.9]])
    rear=panel(f'{side} deep rear hip pocket',[[0,0],[14.8,-.4],[16,16.8],[12.9,20.5],[3.4,20.5],[0,17.2]])
    yoke=panel(f'{side} rear pocket flap',[[0,0],[15.3,.2],[14.7,4.7],[12.5,5.8],[2.3,5.8],[.6,5]])
    join(cargo,1,legs[0],4)
    join(rear,0,legs[1],1)
    join(rear,2,legs[1],2)
    join(yoke,0,rear,0)
    knee=panel(f'{side} box-stitched knee pad',[[0,0],[18.0,-.2],[20.1,6.2],[19.7,18.0],
                                                [17.1,23.7],[3.1,24.7],[-1.3,20.5],[-1.7,7.0]])
    join(knee,0,legs[0],5)
    join(knee,3,legs[0],6)
    join(knee,5,legs[0],7)
    for label,width,depth,host,edge in [('chest reflector',21,4.3,body[0],5),('arm reflector',20,4.4,arms[0],5),
                                      ('boot hem reflector',23,5.9,legs[0],10)]:
        band=panel(f'{side} {label}',[[0,0],[width,.4],[width+.3,depth],[.3,depth]])
        join(band,0,host,edge)
back_band=panel('Continuous back reflector',[[0,0],[44.8,.3],[44.8,5.9],[0,5.7]])
join(back_band,0,torso[0][1],5)
join(back_band,2,torso[1][1],5)

pattern=garment.assembly().pattern
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'rf011d.json').write_text(json.dumps({'cm':CM,'sole':882,'helmetCrown':23,'blocks':blocks,'pattern':pattern},
                                         indent=2,default=lambda value:value.tolist()))
fig,axes=plt.subplots(2,4,figsize=(14,9),facecolor='#f4eee2')
for ax,(category,label,color) in zip(axes.flat,[
    ('zip-front body','Body and zipper','#d65d1b'),('set-in elbow','Sleeve cutting pieces','#d65d1b'),
    ('roomy cargo','Cargo leg','#d65d1b'),('low folded','Three-piece hood','#d65d1b'),
    ('waist casing','Elastic casing','#bb541c'),('rear hip pocket','Rear patch pocket','#d65d1b'),
    ('knee pad','Knee reinforcement','#383337'),('reflector','Reflective trim','#b9b7b6'),
]):
    cursor=0
    for name,data in pattern['panels'].items():
        if category not in name or name.startswith('Right'):
            continue
        p=np.asarray(data['vertices'],dtype='f8')
        p[:,0]+=cursor-p[:,0].min()
        ax.fill(*p.T,color=color,edgecolor='#2d2526')
        cursor=p[:,0].max()+2.9
    ax.set(title=label,aspect='equal',xticks=[],ylabel='cm',facecolor='#fcf8ef')
fig.suptitle('RF011D sewer technician / GarmentCode cutting plan',x=.10,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=135)
print(len(pattern['panels']),'GarmentCode panels;',len(pattern['stitches']),'joined edges')
