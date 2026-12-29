"""MU-GILT-VESPER stage outfit. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shell_rows=[(152,0,-2,32,33),(164,0,-2,39,42),(175,0,-5,70,48),(182,0,-4,89,51),(198,0,-2,86,56),(220,0,2,73,64),(240,0,5,72,67),(258,0,3,65,62),(276,0,0,58,56),(288,0,-4,55,51),(300,0,-7,53,48),(307,0,-8,53,47)]
arm=[(177,75,-4,4,12),(183,79,-5,14,27),(203,84,-3,17,34),(223,88,-3,20,37),(260,94,-1,25,41),(287,101,1,34,46),(315,108,5,46,54),(341,111,9,53,57),(361,110,10,47,52),(378,108,12,38,46),(391,106,12,24,30),(395,106,13,15,19)]
legs=[(346,30,-6,28,38),(370,36,-8,35,49),(399,42,-8,43,59),(423,45,-6,45,59),(457,46,0,42,54),(492,49,5,37,47),(529,52,7,31,38),(553,55,7,28,34),(575,57,4,30,38),(610,62,-5,37,45),(656,70,-12,46,53),(706,76,-15,53,63),(752,82,-16,61,70),(795,88,-17,69,76)]
out=Path('art/pedestrians/MU-GILT-VESPER/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Satin bolero')
sections={}
cm=.212
def join(a,b,i):
    ea,eb=a.edges[i],b.edges[i]
    assert abs(ea.length()-eb.length())<1e-5
    jacket.stitching_rules.append((pyg.Interface(a,ea),pyg.Interface(b,eb)))

def cut(key,rows,names,power,gap,ease,underarm):
    profile=[]
    verts=[[0,0]]
    angle=np.linspace(gap,np.pi,1025)
    for (z,x,y,w,d),extra in zip(rows,ease,strict=True):
        # Half perimeter from centre opening to centre back, doubled.
        u=np.sin(angle)**power
        v=np.sign(np.cos(angle))*abs(np.cos(angle))**power*d/w
        perimeter=2*np.hypot(np.diff(u),np.diff(v)).sum()
        profile.append([x,y,d/w,perimeter])
        verts.insert(1,[(w*cm*perimeter+extra)/len(names),(rows[-1][0]-z)*cm])
    verts.append([0,verts[-1][1]])
    sections[key]=dict(hem=rows[-1][0],pieces=names,profile=profile)
    for side in ([''] if key=='jacket' else ['','R_']):
        parts=[]
        for name in names:
            panel=pyg.Panel(side+name)
            panel.edges=pyg.EdgeSeqFactory.from_verts(*[list(v) for v in verts],loop=True)
            jacket.subs.append(panel)
            parts.append(panel)
        for a,b in zip(parts[::2],parts[1::2]):
            for i in range(1,len(rows)-underarm):
                join(a,b,i)
        join(parts[1],parts[-1] if key=='jacket' else parts[0],-1)

cut('jacket',shell_rows,['Shell_left','Back_left','Shell_right','Back_right'],.93,.49,[0,.5,.7,1,.9,1,1.1,.9,.8,.6,.4,.2],4)
cut('arm',arm,['Sleeve_outer','Sleeve_inner'],1,0,[0,.4,.6,.9,1.2,1.9,2.7,3.2,2.5,1.6,1,.4],2)
cut('legs',legs,['Leg_front','Leg_back'],1,0,[0,.6,.7,.9,1,1.3,1.2,1,.95,.93,1.2,1.3,1,.4],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'vesper.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#EADAC5' if 'Leg' in name else '#852034',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('MU-GILT-VESPER    /    Bolero, bishop sleeves and flares     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)

