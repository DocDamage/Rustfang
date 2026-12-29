"""Hand-fit RF012B's scarlet hard hat, brown tool belt, pouches and meter."""
from math import pi

import numpy as np

from mesh import SCALE, TAU, ball, guide, material, net, paint, section, shell, tube
from wardrobe import body_point, dyed, edge, fitted_point, garment_material, loop


def case(name,p,size,mat,part,radius):
    p=np.asarray(p)
    cube=([(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)])
    from mesh import surface
    obj=surface(name,p+np.asarray(cube)*np.asarray(size)/2,
                [(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(1,5,6,2),(0,3,7,4)],mat,part)
    bevel=obj.modifiers.new('Formed radiused corners','BEVEL')
    bevel.width=radius*SCALE
    bevel.segments=3
    bevel.harden_normals=True
    return obj


def hardhat():
    red=material('Helmet | scuffed red thermoplastic','a23832',.56,.02,coat=.10)
    rim=material('Helmet | weathered scarlet rim','792b29',.58,.02)
    clear=material('Helmet | rubbed badge insert','afa9a4',.49,.40)
    dark=material('Helmet | charcoal inner liner','332a29',.78)
    hardhat=[(14.8,0,-7,2.8,5.4),(19,0,-8,20.8,22),(26,0,-8,32,33),(38,0,-9,43,44),
             (51,0,-9,50.2,51),(65,0,-9,53.9,54.4),(80,0,-9,57.2,57.3),(91,0,-8,58,57.1)]

    def shell_point(y,a,lift=0):
        x,d,h=np.moveaxis(section(hardhat,y,a,.935,0),-1,0)
        t=np.clip((y-14.8)/76.2,0,1)
        front=np.maximum(0,np.cos(a))
        rear=np.maximum(0,-np.cos(a))
        ridge=3.01*np.exp(-(x/5.60)**2)*np.sin(pi*t)**.61
        raised=.88*np.exp(-((abs(x)-24)/2.6)**2)*np.sin(pi*t)**.81
        return np.stack((x+lift*np.sin(a),d+lift*np.cos(a)-8.17*rear**1.27*np.sin(t*pi*.69)**.76,
                         h+3.73*rear*t*t-12.7*front**1.16*t**1.2-ridge-raised),-1)

    a=np.arange(203)[None,:]*TAU/203
    grid=shell_point(np.linspace(14.8,91,119)[:,None],a)
    dome=net('Hardhat | red molded ribbed dome',grid,red,'head',caps=False)
    x,d,y=np.moveaxis(grid,-1,0)
    scuff=np.exp(-((y-.41*x-40.1)/1.56)**2)*np.maximum(0,np.cos(.34*d+.91*x))
    scuff+=.53*np.exp(-((y+.19*d-58.1)/1.82)**2)*np.maximum(0,np.sin(.46*x+3.14*d))
    specks=np.maximum(0,np.cos(2.91*x+.54*d)*np.sin(1.41*y+.44*d)-.80)
    dirt=np.clip(.18*np.cos(.25*x-.13*y)*np.sin(.20*d+.24*y)-.071,0,.19)
    stain=np.clip(.11*scuff+.49*specks,0,.34)
    tone=(.96-dirt)[...,None]*np.asarray(red.diffuse_color[:3]) + stain[...,None]*np.array([.27,.22,.17])
    paint(dome,tone,663,719)
    dome['surfaceProfile']='scratched shell'
    a=np.arange(183)*TAU/183
    loops=[]
    for y,offset in ((85,.11),(89,.59),(91,1.0),(94,.88),(95.6,.39)):
        row=shell_point(min(y,91),a)
        over=offset*(3.7+13.9*np.maximum(0,np.cos(a))**2.25+4.31*np.maximum(0,-np.cos(a))*.91)
        loops.append(row+np.c_[over*np.sin(a),over*np.cos(a),np.repeat(max(0,y-91),len(a))])
    net('Hardhat | rounded red brim',np.asarray(loops),red,'head',caps=False)
    tube('Hardhat | weathered rim bead',loop(loops[-2]),.79,rim,'head',sides=9,closed=True)
    tube('Hardhat | tucked suspension liner',loop(loops[-1]),.71,dark,'head',sides=8,closed=True)
    for side in (1,-1):
        p=shell_point(83.1,side*1.29,1.1)
        case('Hardhat | suspension ear keeper',p,(7.17,5.86,6.90),rim,'head',1.27)
        p=shell_point(87.3,side*2.75,1.2)
        case('Hardhat | rear suspension keeper',p,(6.54,5.91,6.20),rim,'head',1.28)
    badge=shell_point(63.3,0,1.64)
    case('Hardhat | molded front badge mounting',badge,(26.1,4.15,20.2),rim,'head',3.68)
    case('Hardhat | plain rubbed front badge',badge+[0,2.61,.47],(19.1,2.04,14.7),clear,'head',2.43)


def belt(waist,shirt):
    rng=np.random.default_rng(120814)
    leather=garment_material('Kit | weathered chestnut tool leather','765238',.71,700)
    shadow=garment_material('Kit | dark brown pouch side leather','503827',.77,710)
    thread=material('Kit | brown harness stitching','8d6649',.83)
    steel=material('Hardware | rubbed nickel buckle','8f8579',.43,.59)
    rivet=material('Hardware | aged dark brass rivets','9e8059',.51,.52)
    red=material('Tool handles | worn oxide red','a43e35',.52,.025,coat=.12)
    yellow=material('Instrument | worn yellow meter body','d6a926',.51,.06,coat=.10)
    bumper=material('Instrument | dark rubber bumper','38312b',.74)
    glass=material('Instrument | dull green-gray dial window','777e70',.48,.11,coat=.16)
    ink=material('Instrument | charcoal etched dial marks','34332d',.73)

    a=np.arange(201)[None,:]*TAU/201
    y=np.linspace(361,396,44)[:,None]
    band=body_point(waist,y,a,3.22)
    ob=net('Kit | broad brown utility belt',band,leather,'pelvis',caps=False)
    dyed(ob,band,leather,(663,850),rng,wear=1.15,profile='worn leather')
    for j in (3,6,-7,-4):
        tube('Kit | double belt edging stitch',loop(band[j]),.48,thread,'pelvis',sides=7,closed=True)
    for a0 in (-2.64,-1.88,-1.13,-.66,.49,1.26,1.99,2.66):
        strip=body_point(waist,np.linspace(357,399,28)[:,None],
                         a0+np.linspace(-.064,.064,15)[None,:],5.71)
        net('Kit | thick riveted leather keeper',strip,shadow,'pelvis',wrap=False)
        for j in (2,-3):
            tube('Kit | belt keeper tack stitching',strip[j],.47,thread,'pelvis',sides=6)

    x=np.array([-15.4,15.4,19.2,19.2,15.4,-15.4,-19.2,-19.2,-15.4])+2.4
    y=np.array([364,364,368.5,388.5,392.8,392.8,388.5,368.5,364])
    buckle=fitted_point(waist,x,y,6.13)
    tube('Kit | rectangular nickel belt buckle',buckle,1.75,steel,'pelvis',sides=9,closed=True)
    x=np.linspace(-13,17.7,40)
    tube('Kit | single belt tongue',fitted_point(waist,x,377.8+0*x,7.01),.87,steel,'pelvis',sides=7)

    for s in (1,-1):
        cx=s*(92.8 if s<0 else 95)
        face=18.5 if s<0 else 5.1
        rows=[(388,cx,face-4,23,10),(402,cx,face,26,16),(427,cx+s*1.6,face,29,17),
              (449,cx+s*1.0,face+1.2,26,15),(464,cx,face+1.1,20.5,10.7)]
        shell('Kit | deep leather belt pouch',rows,shadow,'pelvis',power=.76,folds=.62,sides=78)
        a0=np.linspace(-1.08,1.08,65)[None,:]
        yy=np.linspace(397,465,71)[:,None]
        patch=section(rows,yy,a0,.78,.72)
        patch[...,1]+=1.46
        net('Kit | shaped pouch front panel',patch,leather,'pelvis',wrap=False)
        tube('Kit | box-stitched pouch edge',edge(patch),.56,thread,'pelvis',sides=7,closed=True)
        for j in (1,3):
            tube('Kit | pouch edge parallel row',patch[:,j]+[0,.37,0],.39,thread,'pelvis',sides=6)
            tube('Kit | pouch edge parallel row',patch[:,-j-1]+[0,.37,0],.39,thread,'pelvis',sides=6)
        y=np.linspace(393,416,35)[:,None]
        flap=section(rows,y+2*np.cos(a0),a0,.76,.37)
        flap[...,1]+=5.38
        net('Kit | rounded leather snap flap',flap,leather,'pelvis',wrap=False)
        tube('Kit | rolled tool pouch flap edge',edge(flap),.56,thread,'pelvis',sides=7,closed=True)
        ball('Kit | flap fastener',flap[-5,32]+[0,1.02,0],np.array([2.2,1.12,2.3]),rivet,'pelvis',sides=22)
        mount=fitted_point(waist,s*77,385,4.83)
        case('Kit | stitched leather pouch loop',mount,(18.9,6.5,31.3),leather,'pelvis',1.3)
        for k in (0,1):
            p=[cx-5+14*k,face-1+3*k,387-3.0*k]
            tube('Kit | screwdriver handle in pouch',guide([p,p+[0,.7,-10],p+[-2,2,-19]],31),
                 3.6,red,'pelvis',sides=17)

    meter=fitted_point(waist,71,399,9.6)
    case('Instrument | black belt meter bumper',meter,(34.3,18.5,45.6),bumper,'pelvis',6.3)
    case('Instrument | yellow rounded front body',meter+[0,9.05,0],(28.3,5.36,40.5),yellow,'pelvis',4.92)
    center=meter+[0,13.0,-6.0]
    ball('Instrument | recessed round dial',center,np.array([10.9,2.35,10.96]),ink,'pelvis',sides=36)
    ball('Instrument | scratch-worn dial cover',center+[0,1.84,0],np.array([8.3,.99,8.35]),glass,'pelvis',sides=37)
    theta=np.linspace(0,TAU,70)
    tube('Instrument | retaining ring',center+np.c_[9.34*np.sin(theta),2.38+0*theta,9.38*np.cos(theta)],
         .68,rivet,'pelvis',sides=7,closed=True)
    tip=np.array([3.75,.35,-4.1])
    tube('Instrument | dial needle',center+[0,3.01,0]+np.array([[0.,0.,0.],tip]),.46,ink,'pelvis',sides=7)
    ball('Instrument | gray-gold center button',meter+[0,12.5,13.1],np.array([4.38,1.33,4.31]),
         rivet,'pelvis',sides=24)
    for dx,dy in ((10,16),(-10,16),(10,-16),(-10,-16)):
        ball('Instrument | recessed case screw',meter+[dx,11.91,dy],np.array([.91,.63,.97]),steel,'pelvis',sides=18)

    for k,(x,y) in enumerate(((42.5,213),(51.0,216.3),(59.1,215.2))):
        p=fitted_point(shirt,x,y,5.75)
        q=fitted_point(shirt,x+1.89*k,244+2*k,5.6)
        tube('Kit | captive red chest tool handle',guide([p,q],32),1.87 if k<2 else 2.26,
             red,'body',sides=12)
        tube('Kit | spring clip on chest tool',guide([p+[2.08,1.15,3.5],p+[2.91,1.31,6.61],
                                                     q+[1.96,.91,-5.81]],29),.45,steel,'body',sides=7)


def build(shirt,waist):
    hardhat()
    belt(waist,shirt)
