"""RF006C traffic block. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shell_rows=[(168,0,-5,42,41),(181,0,-6,76,70),(196,0,-6,99,78),(219,0,-4,109,86),(247,0,5,107,95),(274,0,9,101,104),(293,0,10,98,104),(324,0,5,101,99),(350,0,0,109,101),(372,0,-4,118,107),(405,0,-5,124,114),(430,0,-6,126,113),(447,0,-6,127,112)]
arm=[(195,90,-11,9,24),(208,98,-9,21,42),(236,111,-6,26,50),(275,126,-4,31,53),(303,132,0,31,48),(338,141,6,36,49),(364,151,13,34,45),(391,161,19,32,42),(411,166,22,30,35),(421,167,22,20,29)]
legs=[(379,55,-1,51,93),(420,59,-7,61,100),(447,63,-9,65,101),(466,65,-10,65,101),(496,67,-12,65,99),(542,69,-10,65,90),(587,73,-7,62,77),(609,78,-3,57,70),(645,83,1,60,68),(686,87,-5,56,68),(716,92,-13,59,66),(734,96,-14,60,63),(753,96,-8,51,58),(773,98,-9,44,55),(791,98,-7,35,45)]
out=Path('art/pedestrians/RF006C/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Road jacket')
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

cut('jacket',shell_rows,['Shell_left','Back_left','Shell_right','Back_right'],.86,.136,[0,.4,.8,1.3,1.1,1.2,1.2,.9,1,1.4,1.1,.9,.8],4)
cut('arm',arm,['Sleeve_outer','Sleeve_inner'],1,0,[0,.4,.6,.7,1.1,1.2,1,.9,.5,.3],2)
cut('legs',legs,['Leg_front','Leg_back'],.89,0,[0,.6,.7,.9,1,1.3,1.2,1,.95,.93,1.2,1.3,1,.6,.4],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'road.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#222840' if 'Leg' in name else '#ddd72a',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF006C    /    Road jacket, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)

