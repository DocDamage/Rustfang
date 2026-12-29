"""RF002B turnout block. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

coat=[(189,0,-16,46,48),(205,0,-12,83,66),(224,0,-6,110,78),(247,0,3,111,85),(276,0,9,105,94),(295,0,8,99,93),(329,0,4,95,80),(352,0,0,90,76),(379,0,0,99,78),(417,0,0,111,87),(453,0,-1,119,91),(474,0,-1,120,91)]
arm=[(220,94,0,9,24),(234,103,0,24,44),(258,112,0,32,51),(288,122,0,38,53),(323,135,0,40,49),(348,141,1,41,47),(372,148,4,43,50),(405,159,7,41,46),(441,166,11,37,39),(457,167,13,34,38)]

out=Path('art/pedestrians/RF002B/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Turnout')
sections={}
cm=.206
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
    for side in ([''] if key=='coat' else ['','R_']):
        parts=[]
        for name in names:
            panel=pyg.Panel(side+name)
            panel.edges=pyg.EdgeSeqFactory.from_verts(*[list(v) for v in verts],loop=True)
            jacket.subs.append(panel)
            parts.append(panel)
        for a,b in zip(parts[::2],parts[1::2]):
            for i in range(1,len(rows)-underarm):
                join(a,b,i)
        join(parts[1],parts[-1] if key=='coat' else parts[0],-1)

cut('coat',coat,['Front_L','Back_L','Front_R','Back_R'],.84,.14,
    [0,.4,1,1.4,1.6,1.5,1,.8,1,1.3,1.6,1.6],4)
cut('arm',arm,['Outer','Inner'],1,0,[0,.3,.6,.8,1,1.6,1.3,.8,.5,.2],3)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==8 and len(spec['stitches'])==29
(out/'turnout.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#243846',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF002B    /    Turnout coat and sleeves     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)
