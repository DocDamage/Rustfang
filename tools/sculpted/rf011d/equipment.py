"""RF011D's buffed white helmet, brass-ring headlamp, and short black braces."""
from math import pi

import numpy as np

from mesh import SCALE, TAU, ball, guide, material, net, paint, section, surface, tube
from wardrobe import close, project, textile


def beveled(name,p,dims,mat,part,edge):
    signs=np.asarray([(x,d,y) for y in (-1,1) for d in (-1,1) for x in (-1,1)])
    verts=np.asarray(p)+signs*np.asarray(dims)/2
    faces=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)]
    obj=surface(name,verts,faces,mat,part)
    bevel=obj.modifiers.new('Rounded molded corners','BEVEL')
    bevel.segments=3
    bevel.width=edge*SCALE
    bevel.harden_normals=True
    return obj


def barrel(name,center,width,height,length,mat,sides=54):
    a=np.arange(sides)*TAU/sides
    x,d,y=center
    rings=[]
    for t,bevel in ((-.5,.92),(-.34,1),(.35,1),(.5,.94)):
        rings.append(np.c_[x+bevel*width*np.cos(a),d+t*length+0*a,
                           y+bevel*height*np.sin(a)-t*length*.21])
    return net(name,np.asarray(rings),mat,'head')


def helmet():
    white=material('Helmet | scraped ivory polymer','d3d0c5',.58,.025,coat=.075)
    edge=material('Helmet | aged rolled-edge polymer','b3a99b',.59,.035)
    gasket=material('Helmet | black edge gasket','443b36',.72)
    web=textile('Lamp | scuffed black elastic web','2a2526',.85,668)
    rubber=material('Lamp | cast charcoal housing','282527',.65,.15)
    steel=material('Lamp | scratched gunmetal collar','454041',.42,.50)
    brass=material('Lamp | brass reflector retaining ring','ca8c2c',.41,.63)
    silver=material('Lamp | etched reflector well','d6cbc0',.30,.57)
    glass=material('Lamp | curved unlit glass','d8d3c2',.28,.18,coat=.21)
    die=material('Lamp | central pale light surface','f4e2a9',.49)
    hardhat=[
        (33.1,0,-8,2.3,4),(36,0,-8,17,20),(43,0,-9,31,33),(54,0,-9,43,46),
        (66,0,-8,49,51),(78,0,-8,55,56),(89,0,-8,59,58),(103,0,-7,59,59),
    ]

    def crown(y,a,offset=0):
        x,d,h=np.moveaxis(section(hardhat,y,a,.94,0),-1,0)
        t=np.clip((y-32)/71,0,1)
        main_rib=2.05*np.exp(-(x/6.9)**2)*np.sin(pi*t)**.54
        ridges=.82*np.exp(-((abs(x)-21.6)/2.65)**2)*np.sin(pi*t)**.92
        tilt=25.2*np.maximum(0,np.cos(a))**1.37*t**1.29
        back_clearance=9.1*np.maximum(0,-np.cos(a))**1.48*np.sin(t*pi*.72)**.85
        return np.stack((x+offset*np.sin(a),d+offset*np.cos(a)-back_clearance,
                         h+2.91*(1-np.cos(a))*t*t-tilt-main_rib-ridges),-1)

    a=np.arange(186)[None,:]*TAU/186
    y=np.linspace(33.1,103,104)[:,None]
    grid=crown(y,a)
    cap=net('Hardhat | fitted white helmet dome',grid,white,'head',caps=False)
    x,d,y=np.moveaxis(grid,-1,0)
    scuff=.16*np.exp(-((y+.20*x-62)/1.72)**2)*np.maximum(0,np.sin(.319*x+.31*d))
    scuff+=.11*np.exp(-((y-.12*x-74)/2.23)**2)*np.maximum(0,np.cos(.37*x-.77*d))
    dirt=np.clip(.28*np.cos(.18*x+.29*y)*np.sin(d*.40-.16*y)-.11,0,.16)
    specks=np.clip(np.cos(3.1*x+.9*d)*np.cos(4.9*y-.73*d)-.84,0,.16)
    brightness=.96-scuff-dirt-specks
    paint(cap,brightness[...,None]*np.asarray(white.diffuse_color[:3]),756,555)
    cap['surfaceProfile']='scratched shell'
    brim=[]
    a=np.arange(170)*TAU/170
    for y,l in ((97,.13),(100,.62),(103,1),(104.9,.92),(106.0,.24)):
        p=crown(min(y,103),a)
        extend=l*(3.0+15.0*np.maximum(0,np.cos(a))**1.52+4.4*np.maximum(0,-np.cos(a)))
        brim.append(p+np.c_[extend*np.sin(a),extend*np.cos(a),0*extend+max(0,y-103)])
    net('Hardhat | flared visor and back rim',np.asarray(brim),white,'head',caps=False)
    tube('Hardhat | molded lip edging',close(brim[-2]),.93,edge,'head',sides=10,closed=True)
    tube('Hardhat | underside rim gasket',close(brim[-1]),.55,gasket,'head',sides=8,closed=True)

    a=np.arange(160)[None,:]*TAU/160
    strap=crown(np.linspace(75.9,86.8,20)[:,None],a,1.91)
    net('Lamp | black adjustable helmet strap',strap,web,'head',caps=False)
    for line in strap[[0,-1]]:
        tube('Lamp | stitched edge of elastic strap',close(line),.57,gasket,'head',sides=7,closed=True)
    p=crown(81.8,pi,2.58)
    beveled('Lamp | rear band adjuster block',p,(19.5,4.8,15.2),rubber,'head',1.4)
    x,d,y=p
    square=np.array([(-7,0,-5),(7,0,-5),(7,0,5),(-7,0,5),(-7,0,-5)])+[x,d-2.54,y]
    tube('Lamp | unlabeled bronze slider outline',square,.71,brass,'head',sides=8,closed=True)
    for side in (1,-1):
        p=crown(80.9,side*1.2,2.99)
        beveled('Lamp | thin side keeper',p,(5.0,4.9,10.8),rubber,'head',.88)

    beveled('Lamp | head-mounted angled bracket',(1,41.8,55.2),(24.8,12.2,22.4),rubber,'head',2.4)
    barrel('Lamp | round scuffed lamp head',(1,49,41.8),16.2,17.1,22.6,rubber)
    barrel('Lamp | thin front steel bezel',(1,58.5,40.0),16.1,16.8,7.8,steel)
    barrel('Lamp | recessed brass retaining bezel',(1,62.6,39.6),14.12,14.44,4.2,brass)
    barrel('Lamp | mirror reflector',(1,65.5,39.0),11.9,12.1,2.9,silver)
    ball('Lamp | raised lens',(1,67.3,38.9),np.array([11.25,2.8,11.65]),glass,'head',sides=52)
    ball('Lamp | central diffuser',(1,69.8,38.9),np.array([3.60,.55,3.93]),die,'head',sides=23)
    t=np.linspace(0,TAU,88)
    for r,c,d in ((12.8,brass,66),(10.1,silver,68),(7.1,silver,68.8)):
        tube('Lamp | etched nested reflector ring',np.c_[1+r*np.cos(t),d+0*t,38.9+r*np.sin(t)],
             .43,c,'head',sides=7,closed=True)
    for i in range(19):
        a=i*TAU/19
        p=np.array([1+15.9*np.cos(a),57.6,40.0+16.58*np.sin(a)])
        tube('Lamp | ridged bezel grip',np.array([p+[0,1.65,-.34],p+[0,-1.76,.36]]),.47,rubber,'head',sides=6)


def braces(rows):
    web=textile('Braces | coarse charcoal webbing','302a29',.83,1010)
    stitch=material('Braces | two rows of faded gray thread','4e453b',.88)
    dark=material('Braces | darker folded web tail','242124',.82)
    metal=material('Hardware | oxidized open-brace slide','657073',.43,.63)

    def strap(controls,width,back):
        path=guide(controls,79)
        x=path[:,0,None]+np.linspace(-width/2,width/2,21)[None,:]
        y=path[:,1,None]+0*x
        grid=project(rows,x,y,1.97,back=back)
        net('Braces | short black shoulder web',grid,web,'body',wrap=False)
        tail=grid[-9:]+[0,-.74 if back else .74,0]
        net('Braces | rolled webbing tail',tail,dark,'body',wrap=False)
        for i in (2,-3):
            tube('Braces | woven border stitch',grid[:,i]+[0,-.46 if back else .46,0],
                 .38,stitch,'body',sides=6)
        tube('Braces | tail box stitching',tail[-2],.48,stitch,'body',sides=7)

    def adjuster(x,y,back=False):
        uv=np.array([(-8,-6),(8,-6),(10,-4),(10,4),(8,6),(-8,6),(-10,4),(-10,-4),(-8,-6)])
        xy=uv+[x,y]
        path=project(rows,xy[:,0],xy[:,1],4.17,back=back)
        tube('Braces | open rectangular adjustment buckle',path,1.17,metal,'body',sides=8,closed=True)
        line=np.linspace(-8,8,24)
        tube('Braces | buckle crossbar',project(rows,x+line,y+0*line,4.65,back=back),.79,metal,'body',sides=7)

    for s in (1,-1):
        strap([(s*63,180),(s*73,197),(s*75,230),(s*72,253),(s*70,270)],17.7,False)
        strap([(s*63,180),(s*73,201),(s*75,243),(s*73,265),(s*70,284)],17.7,True)
        front=project(rows,s*63,180,1.40)
        rear=project(rows,s*63,180,1.40,back=True)
        bridge=guide([front,(s*66,-9,177),rear],32)
        cross=np.linspace(-8.4,8.4,15)[None,:]
        rig=np.stack(np.broadcast_arrays(bridge[:,0,None]+cross,bridge[:,1,None],
                                        bridge[:,2,None]+.052*cross*cross),-1)
        net('Braces | curved over-shoulder join',rig,web,'body',wrap=False)
        adjuster(s*72.8,243)
        adjuster(s*73.3,254,back=True)


def build(rows):
    helmet()
    braces(rows)
