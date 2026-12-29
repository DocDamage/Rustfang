"""RF005B sanitation uniform. Input stations in pixels from the front and side study."""
from pathlib import Path
import sys,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pyg

shirt=[(145,0,-21,35,48),(158,0,-19,60,62),(170,0,-17,89,73),(190,0,-12,111,81),(218,0,1,105,91),(247,0,11,103,96),(266,0,12,101,95),(281,0,6,97,92),(300,0,1,92,86),(324,0,-2,91,86),(346,0,-4,91,87)]
sleeve=[(170,83,-7,9,24),(183,97,-8,23,42),(209,108,-8,31,49),(242,117,-5,35,49),(269,123,-3,37,48),(288,128,-1,36,44),(311,131,0,34,42)]
trouser=[(332,44,-1,45,84),(353,46,0,48,87),(381,55,0,58,96),(411,61,-4,65,106),(435,65,-8,68,105),(458,67,-12,68,101),(489,69,-14,68,96),(531,72,-9,66,83),(579,77,-6,61,76),(612,81,-1,56,69),(642,86,-1,54,67),(683,91,-9,59,65),(726,96,-12,57,63),(764,99,-8,53,56),(786,99,-8,50,52),(796,100,-3,40,43)]
out=Path('art/pedestrians/RF005B/pattern')
out.mkdir(exist_ok=True)
jacket=pyg.Component('Sanitation work shirt')
sections={}
cm=.001987*100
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
    for side in ([''] if key=='shirt' else ['','R_']):
        parts=[]
        for name in names:
            panel=pyg.Panel(side+name)
            panel.edges=pyg.EdgeSeqFactory.from_verts(*[list(v) for v in verts],loop=True)
            jacket.subs.append(panel)
            parts.append(panel)
        for a,b in zip(parts[::2],parts[1::2]):
            for i in range(1,len(rows)-underarm):
                join(a,b,i)
        join(parts[1],parts[-1] if key=='shirt' else parts[0],-1)

cut('shirt',shirt,['Plaid_L','Yoke_L','Plaid_R','Yoke_R'],.9,0,[0,.2,.4,.7,.9,.8,.7,.8,1,1,1],3)
cut('sleeve',sleeve,['Outer','Inner'],1,0,[0,.3,.8,1,.9,.6,.35],2)
cut('trouser',trouser,['Cargo_front','Cargo_rear'],.86,0,[0,.35,.8,.9,1,1.2,1.5,1.4,1.4,1.6,1.4,1.1,.9,.9,.8,.4],4)
spec=jacket.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in jacket.subs}
assert len(spec['panels'])==12 and len(spec['stitches'])>40
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,sections=sections),indent=2,default=lambda x:x.tolist()))
fig,ax=plt.subplots(figsize=(13,4.5))
offset=0
for name,p in spec['panels'].items():
    xy=np.array(p['vertices'])
    ax.fill(xy[:,0]+offset,xy[:,1],color='#70643e' if 'Cargo' in name else '#3e3835',ec='#111923')
    for seam in spec['stitches']:
        for edge in seam[:2]:
            if edge['panel']==name:
                a,b=xy[p['edges'][edge['edge']]['endpoints']]
                ax.plot([a[0]+offset,b[0]+offset],[a[1],b[1]],color='#ee9824',lw=2)
    w=max(xy[:,0])
    ax.text(offset+w/2,-5,name,ha='center')
    offset+=w+6
ax.set_aspect('equal')
ax.set_title('RF005B    /    Sanitation work shirt, sleeves and slacks     -     GarmentCode     /     joined edges in orange',loc='left',pad=18)
ax.set_ylabel('Height (cm)')
ax.set_xticks([])
for spine in ax.spines.values():spine.set_visible(False)
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=128)
