"""RF004C traffic block. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

vest=[(160,0,-4,34,35),(170,0,-4,58,48),(181,0,-6,82,54),(213,0,-4,78,59),(237,0,6,73,66),(250,0,10,72,70),(268,0,8,71,68),(284,0,4,68,65),(310,0,2,70,65),(334,0,3,76,68),(365,0,1,82,72),(398,0,1,86,75)]
sleeve=[(183,77,-1,7,13),(197,81,-2,16,31),(229,89,-2,18,35),(264,95,-2,19,32),(306,101,0,20,28),(329,105,0,20,26),(356,114,4,21,30),(383,119,8,19,27),(402,123,10,14,21)]
trouser=[(372,39,0,40,61),(400,41,-4,44,69),(430,44,-8,45,71),(460,46,-6,44,69),(502,49,-4,39,62),(550,52,-1,35,51),(596,56,4,32,43),(624,59,3,33,45),(674,65,-2,34,45),(745,73,-5,32,43),(792,78,0,34,47),(833,79,0,29,41)]

out=Path('art/pedestrians/RF004C/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Traffic vest')
sections={}
cm=.203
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
    for side in ([''] if key=='vest' else ['','R_']):
        parts=[]
        for name in names:
            panel=pyg.Panel(side+name)
            panel.edges=pyg.EdgeSeqFactory.from_verts(*[list(v) for v in verts],loop=True)
            jacket.subs.append(panel)
            parts.append(panel)
        for a,b in zip(parts[::2],parts[1::2]):
            for i in range(1,len(rows)-underarm):
                join(a,b,i)
        join(parts[1],parts[-1] if key=='vest' else parts[0],-1)

cut('vest',vest,['Safety_L','Yoke_L','Safety_R','Yoke_R'],.91,.04,[0,.2,.3,.5,1,.9,.8,.7,.9,1,1,1],3)
cut('sleeve',sleeve,['Sleeve_outer','Sleeve_inner'],1,0,[0,.3,.4,.5,.7,.9,.7,.5,0],2)
cut('trouser',trouser,['Front_crease','Rear_crease'],.88,0,[0,.25,.6,.7,.6,.5,.55,.7,.44,.34,.5,.38],3)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'traffic.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#da6126' if 'Safety' in name or 'Yoke' in name else '#243846',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF004C    /    Traffic vest, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)
