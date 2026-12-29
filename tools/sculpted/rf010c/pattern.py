"""RF010C water mains. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shell_rows=[(152,0,1,29,31),(167,0,0,46,38),(184,0,-3,81,52),(199,0,-5,95,57),(224,0,-4,92,61),(249,0,-2,83,64),(271,0,-1,76,63),(310,0,0,68,57),(346,0,0,64,55)]
bib=[(260,0,3,66,68),(282,0,2,70,68),(316,0,0,78,65),(343,0,-1,78,66),(386,0,-3,84,71),(422,0,-6,89,74),(447,0,-6,93,75),(468,0,-2,79,61),(483,0,0,33,41)]
arm=[(189,84,-4,6,14),(202,88,-5,15,28),(224,94,-6,20,34),(250,99,-9,21,35),(281,104,-8,22,34),(305,109,-8,24,34),(328,113,-5,24,31),(348,117,-2,20,27)]
legs=[(418,42,-2,39,63),(440,43,-2,44,67),(465,46,1,48,68),(486,47,1,49,67),(518,49,0,49,62),(549,54,-2,51,57),(575,58,-1,53,53),(594,61,-3,50,51),(616,64,-9,45,53),(637,67,-16,49,53),(659,69,-22,47,52),(682,72,-25,44,49),(705,74,-28,33,40),(712,74,-29,31,38)]
out=Path('art/pedestrians/RF010C/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Flannel')
sections={}
cm=.216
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
    for side in ([''] if key in ('jacket','bib') else ['','R_']):
        parts=[]
        for name in names:
            panel=pyg.Panel(side+name)
            panel.edges=pyg.EdgeSeqFactory.from_verts(*[list(v) for v in verts],loop=True)
            jacket.subs.append(panel)
            parts.append(panel)
        for a,b in zip(parts[::2],parts[1::2]):
            for i in range(1,len(rows)-underarm):
                join(a,b,i)
        join(parts[1],parts[-1] if key in ('jacket','bib') else parts[0],-1)

cut('jacket',shell_rows,['Shell_left','Back_left','Shell_right','Back_right'],.91,0,[0,.6,.9,1,.8,1,.9,.7,.5],3)
cut('bib',bib,['Bib_L','Seat_L','Bib_R','Seat_R'],.86,0,[0,.3,.6,.9,1.1,1.2,.8,.6,.4],1)
cut('arm',arm,['Sleeve_outer','Sleeve_inner'],1,0,[0,.4,.5,.9,1.1,1,.8,.4],2)
cut('legs',legs,['Leg_front','Leg_back'],.89,0,[0,.6,.7,.9,1,1.3,1.2,1,.95,.93,1.2,1.3,1,.5],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==16 and len(spec['stitches'])>40
(out/'waders.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#544F39' if any(k in name for k in ('Leg','Bib','Seat')) else '#953E2E',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF010C    /    Flannel, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)

