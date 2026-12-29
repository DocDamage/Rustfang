"""RF008C raincoat. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shell_rows=[(159,0,-6,55,57),(174,0,-9,83,72),(188,0,-10,100,81),(211,0,-9,119,91),(247,0,-5,119,100),(277,0,0,111,107),(302,0,2,111,112),(336,0,7,114,116),(374,0,10,121,120),(408,0,10,126,121),(446,0,11,130,122),(495,0,11,131,122),(518,0,11,131,122)]
arm=[(198,108,-9,8,20),(213,114,-9,17,37),(236,120,-11,24,45),(263,128,-9,31,51),(304,143,-8,33,53),(338,154,-6,34,50),(369,163,1,33,47),(395,172,8,34,45),(415,174,14,33,42),(431,175,18,27,33)]
legs=[(436,50,4,52,78),(469,53,2,53,80),(505,55,-6,57,82),(536,57,-9,61,84),(557,59,-10,61,82),(581,62,-8,60,79),(605,63,-6,58,73),(631,64,-3,54,65),(645,66,-3,51,61),(658,68,-6,53,61),(675,70,-12,54,60),(689,71,-14,56,56),(704,72,-16,50,54),(717,72,-16,46,51),(727,72,-16,37,46)]
out=Path('art/pedestrians/RF008C/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Street slicker')
sections={}
cm=.207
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

cut('jacket',shell_rows,['Shell_left','Back_left','Shell_right','Back_right'],.9,.015,[0,.4,.8,1.3,1.1,1.2,1.2,.9,1,1.4,1.1,.9,.8],4)
cut('arm',arm,['Sleeve_outer','Sleeve_inner'],1,0,[0,.4,.6,.7,1.1,1.2,1,.9,.5,.3],2)
cut('legs',legs,['Leg_front','Leg_back'],.87,0,[0,.6,.7,.9,1,1.3,1.2,1,.95,.93,1.2,1.3,1,.6,.4],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'slicker.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#514928' if 'Leg' in name else '#ffbd09',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF008C    /    Street slicker, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)

