"""RF007C gardener block. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shell_rows=[(164,0,-7,25,32),(177,0,-9,49,42),(190,0,-11,77,57),(201,0,-10,85,64),(232,0,-1,77,68),(253,0,4,73,71),(281,0,4,71,71),(306,0,0,67,68),(335,0,-3,70,67),(350,0,-3,65,63),(363,0,-2,63,60)]
arm=[(192,78,-12,4,18),(200,82,-10,13,32),(221,88,-9,21,39),(253,95,-8,22,39),(292,100,-6,23,35),(317,105,-5,24,35),(337,108,-3,25,31),(352,110,0,22,25)]
legs=[(357,33,4,31,46),(382,37,2,40,56),(419,43,-4,46,64),(450,47,-6,49,64),(482,49,-7,48,60),(517,52,-5,46,55),(558,54,0,45,51),(602,57,4,43,46),(635,59,4,40,40),(660,61,0,38,40),(687,66,-6,40,44),(720,70,-11,42,45),(741,71,-14,41,44),(765,71,-14,34,39)]
out=Path('art/pedestrians/RF007C/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Denim and linen')
sections={}
cm=.196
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

cut('jacket',shell_rows,['Shell_left','Back_left','Shell_right','Back_right'],.89,0,[0,.6,.8,1,1.4,1,1.3,1.4,1.2,.7,.4],4)
cut('arm',arm,['Sleeve_outer','Sleeve_inner'],1,0,[0,.5,.7,1,1.2,1,.9,.6],2)
cut('legs',legs,['Leg_front','Leg_back'],.92,0,[0,.6,.7,.9,1,1.3,1.2,1,.95,.93,1.2,1.3,1,.6],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'garden.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#222840' if 'Leg' in name else '#cf8238',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF007C    /    Denim and linen, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)

