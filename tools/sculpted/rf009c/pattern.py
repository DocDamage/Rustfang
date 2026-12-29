"""RF009C line crew. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shell_rows=[(161,0,-7,32,33),(176,0,-6,56,48),(191,0,-5,87,63),(205,0,-3,100,70),(227,0,0,97,74),(247,0,4,91,80),(270,0,5,87,86),(298,0,3,85,87),(335,0,0,80,82),(358,0,-3,81,80),(381,0,-4,83,81),(401,0,-4,93,85),(432,0,-5,103,89)]
arm=[(194,91,-6,4,20),(208,94,-4,14,34),(231,101,-2,24,39),(253,108,-1,27,40),(274,115,1,29,41),(303,122,4,29,41),(335,130,8,30,37),(356,140,12,30,35),(382,146,15,29,34),(409,150,20,20,26)]
legs=[(398,39,0,43,65),(425,45,-4,47,69),(464,49,-6,52,74),(495,51,-5,53,72),(524,54,-3,53,68),(553,58,-2,54,64),(594,62,-1,51,58),(619,66,-3,46,54),(648,68,-4,44,51),(674,73,-8,46,51),(699,77,-14,46,48),(724,81,-19,44,47),(746,82,-18,44,48),(769,83,-18,42,46),(783,84,-16,36,40)]
out=Path('art/pedestrians/RF009C/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Canvas overshirt')
sections={}
cm=.195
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

cut('jacket',shell_rows,['Shell_left','Back_left','Shell_right','Back_right'],.89,0,[0,.4,.8,1.3,1.1,1.2,1.2,.9,1,1.4,1.1,.9,.8],4)
cut('arm',arm,['Sleeve_outer','Sleeve_inner'],1,0,[0,.4,.6,.7,1.1,1.2,1,.9,.5,.3],2)
cut('legs',legs,['Leg_front','Leg_back'],.91,0,[0,.6,.7,.9,1,1.3,1.2,1,.95,.93,1.2,1.3,1,.6,.4],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'line.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#222840' if 'Leg' in name else '#c79564',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF009C    /    Canvas overshirt, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)

