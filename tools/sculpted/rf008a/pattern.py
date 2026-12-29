"""Draft RF008A in cm. Each row is a front and profile landmark (height, centre x, centre depth, half width, half depth)."""
import sys,json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path('vendor/GarmentCode').resolve()))
import pygarment as pg
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
out=Path('art/pedestrians/RF008A/pattern')
out.mkdir(exist_ok=True)
block=pg.Component('StreetCleaner')
cuts={}
def draft(key,rows,count,exponent,start,extra):
    vertices=[[0,0]]
    sections=[]
    a=np.linspace(0,np.pi/2,600)
    for y,x,d,w,h in rows:
        perimeter=4*np.hypot(np.diff(np.cos(a)**exponent),np.diff(np.sin(a)**exponent*h/w)).sum()
        vertices.insert(1,[(perimeter*w*.213+extra)/count,(rows[-1][0]-y)*.213])
        sections.append([x,d,h/w,perimeter])
    vertices.append([0,vertices[-1][1]])
    def sew(p,q,i):
        assert abs(p.edges[i].length()-q.edges[i].length())<1e-5
        block.stitching_rules.append((pg.Interface(p,p.edges[i]),pg.Interface(q,q.edges[i])))
    panels=[]
    for j in range(4):
        p=pg.Panel(key+[' LF',' LB',' RF',' RB'][j])
        p.edges=pg.EdgeSeqFactory.from_verts(*[v[:] for v in vertices],loop=True)
        block.subs.append(p)
        panels.append(p)
    for p,q in zip(panels[::2],panels[1::2]):
        for i in range(1,len(rows)-start):sew(p,q,i)
        if count==2:sew(p,q,-1)
    if count==4:sew(panels[1],panels[3],-1)
    cuts[key]=dict(profile=sections,power=exponent,hem=rows[-1][0],names=[p.name for p in panels])
draft('Polo',[(143,0,2,35,38),(158,0,1,57,54),(176,0,-1,90,59),(204,0,-4,86,66),(239,0,-5,82,70),(271,0,-4,77,68),(306,0,0,75,67),(338,0,2,79,65),(355,0,1,80,66),(374,0,2,77,64),(400,0,0,84,67),(422,0,0,90,68)],4,.89,3,1.2)
draft('Sleeve',[(174,84,0,5,17),(191,87,0,19,32),(216,96,1,20,34),(242,102,0,25,35),(268,108,0,29,35)],2,.94,2,1)
draft('Seat',[(388,0,-3,78,60),(420,0,-3,87,65),(448,0,-5,93,65),(463,0,-5,95,65),(484,0,-4,89,60)],4,.84,2,1.1)
draft('Short',[(433,44,0,44,53),(461,46,-2,48,62),(486,49,0,49,64),(519,56,0,47,62),(565,63,2,46,59),(596,65,1,45,54)],2,.82,2,1.15)
spec=block.assembly().pattern
spec['panels']={p.name:spec['panels'][p.name] for p in block.subs}
(out/'uniform.json').write_text(json.dumps(dict(pattern=spec,cuts=cuts),indent=2,default=lambda a:a.tolist()))
fig,ax=plt.subplots(figsize=(14,4))
offset=0
for n,p in spec['panels'].items():
    x,y=np.array(p['vertices']).T
    ax.fill(x+offset,y,color={'Short':'#59523a','Sleeve':'#ffdf1e','Polo':'#ecd426','Seat':'#686945'}[n.split()[0]],ec='#171829')
    ax.text(offset+x.max()/2,-7,n,ha='center',size=8)
    offset+=x.max()+6
ax.set_aspect('equal')
ax.set_ylabel('cm')
ax.set_xticks([])
ax.set_title('RF008A    /    STREET CLEANER      +      GarmentCode     /     front and back panels',loc='left')
fig.savefig(out/'pattern.png',bbox_inches='tight',dpi=140)
print(len(spec['panels']),len(spec['stitches']))
