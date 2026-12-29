"""Draft the individual RF011A sewer technician coverall in GarmentCode."""
import json
from pathlib import Path
import sys

import matplotlib
import numpy as np

matplotlib.use('Agg')
from matplotlib import pyplot as plt

sys.path.insert(0, str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg


# Turnaround axes: positive depth faces the camera. Heights are measured
# downward from the concept image. One unit is this model's own image pixel.
SOLE = 880
CROWN = 24
CM = 170.4/(SOLE-CROWN)
OUT = Path('art/pedestrians/RF011A/pattern')
garment = pg.Component('RF011A hooded sewer work coverall')
blocks = {}


def make_panel(name, points):
    panel = pg.Panel(name)
    panel.edges = pg.EdgeSeqFactory.from_verts(*points, loop=True)
    garment.subs.append(panel)
    return panel


def join(a, edge_a, b, edge_b):
    garment.stitching_rules.append((pg.Interface(a,a.edges[edge_a]),pg.Interface(b,b.edges[edge_b])))


def divided_block(name, rows, shifts, coupled=False):
    """Unroll the concept's individual cross-sections into cut pattern panels."""
    blocks[name] = {'rows':rows,'depthShifts':shifts,'panels':[]}
    pairs = []
    for side in ('Left','Right'):
        halves = []
        for facing,shift in zip(('front','back'),shifts):
            profile = [[0,(rows[-1][0]-rows[0][0])*CM]]
            for index,(y,_,_,width,depth) in enumerate(rows):
                # Extra front or rear ease shifts the common panel seam.
                angle=np.linspace(0,np.pi/2+shift,121)
                length=np.hypot(width*np.diff(np.sin(angle)),depth*np.diff(np.cos(angle))).sum()
                inner = 1.15*index/(len(rows)-1) if coupled else 0
                profile.append([max(inner+.3,length*CM),(rows[-1][0]-y)*CM])
            profile.append([1.15 if coupled else 0,0])
            half = make_panel(f'{side} {name} {facing}',profile)
            blocks[name]['panels'].append(half.name)
            halves.append(half)
        for i in range(1,len(rows)):
            join(halves[0],i,halves[1],i)
        if not coupled:
            join(halves[0],-1,halves[1],-1)
        pairs.append(halves)
    if coupled:
        join(pairs[0][1],-1,pairs[1][1],-1)
    return pairs


body = divided_block('zip coverall body',[
    (177,0,-7,27,28),(189,0,-8,62,37),(204,0,-11,87,50),
    (224,0,-9,91,56),(250,0,-8,91,61),(278,0,-8,88,60),
    (301,0,-9,84,57),(326,0,-9,77,53),(349,0,-9,70,49),
    (373,0,-8,69,50),(390,0,-8,74,53),(415,0,-7,84,58),
    (444,0,-7,89,60),(461,0,-6,83,60),
],[-.045,.045],coupled=True)
sleeve = divided_block('shaped coverall sleeve',[
    (195,75,-10,12,18),(207,83,-9,22,32),(228,92,-9,26,34),
    (252,99,-8,28,32),(275,107,-7,29,31),(299,113,-6,30,32),
    (323,120,-5,29,31),(344,126,-4,27,28),(363,131,-3,26,27),
    (381,134,-3,24,25),(400,136,-2,22,23),
],[.08,-.08])
leg = divided_block('cargo coverall leg',[
    (424,42,-5,40,51),(450,47,-5,45,57),(480,52,-4,46,57),
    (510,57,-3,47,55),(541,62,-1,47,52),(573,64,0,44,49),
    (601,67,0,42,46),(634,71,-1,42,42),(661,75,-2,43,41),
    (687,78,-3,45,42),(710,81,-3,45,40),(736,83,-4,44,37),
    (742,83,-4,40,36),
],[.05,-.05])
gauntlet = divided_block('gauntlet cuff',[
    (384,135,-3,25,25),(398,137,-2,25,25),(417,139,-2,22,23),
    (435,140,1,19,20),(451,141,2,16,17),
],[-.07,.07])
wellie = divided_block('rubber boot shaft',[
    (738,84,-5,33,36),(762,85,-6,33,35),(799,85,-6,27,28),
    (825,87,-3,22,23),(844,88,7,25,35),(864,88,14,28,44),
],[-.035,.035])

hood_back = make_panel('Hood center gusset',[[0,0],[9.5,0],[11,7.1],[10.2,14.8],[7.5,22.6],
                                          [2,22.6],[-.7,14.8],[-2,7.1]])
zip_guard = make_panel('Concealed zip shield',[[0,0],[3.8,.7],[4.4,42.3],[.4,43.7]])
waist = make_panel('Interior belt tunnel',[[0,0],[58.5,0],[58.5,3.8],[0,3.8]])
join(zip_guard,-1,body[0][0],-1)
join(waist,0,body[1][1],9)
for side, torso, arm, pants, wrist, boot in zip(('Left','Right'),body,sleeve,leg,gauntlet,wellie):
    for top, set_in, lower in zip(torso,arm,pants):
        join(top,2,set_in,0)
        join(top,3,set_in,1)
        join(top,-2,lower,0)
    hood = make_panel(f'{side} collapsible hood',[[0,0],[8.0,-.6],[16.7,5.5],[19.3,13.9],
                                                 [16,21.1],[9,25.5],[4,24.6],[-1,19.3]])
    join(torso[0],0,hood,0)
    join(torso[1],0,hood,1)
    for index in range(3):
        join(hood,4+index,hood_back,(1+index if side=='Left' else 5+index)%8)
    gusset = make_panel(f'{side} underarm diamond',[[0,5.8],[4.8,0],[10,5.0],[4.6,13.3]])
    join(gusset,0,torso[0],4)
    join(gusset,1,arm[0],2)
    join(gusset,2,arm[1],2)
    join(gusset,3,torso[1],4)
    cargo = make_panel(f'{side} cargo bellows pocket',[[0,0],[13.6,.5],[14.6,15.9],
                                                     [11,18.6],[1.8,18.5],[-.7,16]])
    flap = make_panel(f'{side} cargo pocket flap',[[-.5,0],[14.6,0],[13.9,4.1],[1.2,4.7]])
    join(cargo,1,pants[0],3)
    join(cargo,3,pants[0],4)
    join(flap,0,cargo,0)
    seat = make_panel(f'{side} rear work pocket',[[0,0],[12.8,-.5],[14.0,11.9],[9.4,16.2],[1.6,15],[-.5,12.4]])
    join(seat,0,pants[1],1)
    knee = make_panel(f'{side} knee reinforcement',[[0,0],[15.4,0],[17.2,6.2],[16.9,22.0],
                                                     [14.3,25.0],[1.8,24.5],[-.4,20],[-1,5.5]])
    join(knee,0,pants[0],5)
    join(knee,2,pants[0],6)
    join(knee,3,pants[0],7)
    join(knee,5,pants[0],8)
    elbow_tape = make_panel(f'{side} upper-arm reflective tape',[[0,0],[17,.4],[17.4,4.1],[.4,4.8]])
    shin_tape = make_panel(f'{side} shin reflective tape',[[0,0],[22.2,.15],[22.6,4.2],[.4,4.05]])
    join(elbow_tape,0,arm[0],5)
    join(elbow_tape,2,arm[1],5)
    join(shin_tape,0,pants[0],10)
    join(shin_tape,2,pants[1],10)
    for set_in, glove, lower, shaft in zip(arm,wrist,pants,boot):
        join(set_in,-2,glove,0)
        join(lower,-2,shaft,0)

back_tape = make_panel('Back reflective tape',[[0,0],[35.6,0],[35.6,4.6],[0,4.6]])
join(back_tape,0,body[0][1],5)
join(back_tape,2,body[1][1],5)

pattern = garment.assembly().pattern
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'rf011a.json').write_text(json.dumps({
    'cm':CM,'sole':SOLE,'helmetCrown':CROWN,'blocks':blocks,'pattern':pattern,
},indent=2,default=lambda value:value.tolist()))

categories = [
    ('zip coverall body','Coverall body','#d8612b'),('shaped coverall sleeve','Articulated sleeve','#d8612b'),
    ('cargo coverall leg','Coverall leg','#d8612b'),('hood','Collapsible hood','#d8612b'),
    ('cargo','Cargo and flap','#d8612b'),('reinforcement','Knee overlay','#34333c'),
    ('reflective tape','Reflective trim','#b5b5b7'),('gauntlet cuff','Gauntlet cuff','#393940'),
]
fig, axes = plt.subplots(2,4,figsize=(14,9))
fig.patch.set_facecolor('#f3eee4')
for ax,(key,title,color) in zip(axes.flat,categories):
    start = 0
    for name, data in pattern['panels'].items():
        if key.casefold() not in name.casefold() or name.startswith('Right'):
            continue
        xy = np.asarray(data['vertices'],dtype=float)
        xy[:,0] += start-xy[:,0].min()
        ax.fill(*xy.T,color=color,edgecolor='#2a2630',linewidth=1.1)
        start = xy[:,0].max()+3.0
    ax.set(title=title,aspect='equal',xticks=[],ylabel='cm',facecolor='#faf8f3')
fig.suptitle('RF011A sewer technician / GarmentCode cutting plan',x=.10,ha='left')
fig.tight_layout()
fig.savefig(OUT/'pattern.png',dpi=135)
print(len(pattern['panels']),'GarmentCode panels;',len(pattern['stitches']),'joined edges')
