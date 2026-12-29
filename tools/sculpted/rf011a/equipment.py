"""Model RF011A's worn hardhat, lamp, harness buckles and clipped gas meter."""
from math import pi

import numpy as np

from mesh import SCALE, TAU, ball, guide, material, net, paint, section, surface, tube
from wardrobe import body_point, closed, projected_front, textile


def solid_box(name, xyz, size, mat, part, edge=1.0):
    vertex=(np.asarray([(x,d,y) for y in (-1,1) for d in (-1,1) for x in (-1,1)])
            *np.asarray(size)/2+np.asarray(xyz))
    faces=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)]
    obj=surface(name,vertex,faces,mat,part)
    bevel=obj.modifiers.new('Rounded hardware edges','BEVEL')
    bevel.width=edge*SCALE
    bevel.segments=3
    bevel.harden_normals=True
    return obj


def cylinder(name, center, radii, depth, material, sides=48):
    x,d,y=center
    theta=np.arange(sides)*TAU/sides
    radius_x,radius_y=radii
    rows=[]
    for t,width in ((-.5,.94),(-.36,1),(.36,1),(.5,.92)):
        rows.append(np.c_[x+width*radius_x*np.sin(theta),d+t*depth+0*theta,
                          y+width*radius_y*np.cos(theta)])
    return net(name,np.asarray(rows),material,'head')


def helmet():
    shell=material('Helmet | weathered safety yellow polymer','daa005',.52,.04,coat=.08)
    edge=material('Helmet | edge binding in golden yellow','be8e14',.55,.04)
    strap=textile('Lamp | black elastic head strap','282628',.81,550)
    steel=material('Lamp | darkened machined bezel','333132',.48,.29)
    plastic=material('Lamp | grained switch housing','232323',.62,.03)
    lens=material('Lamp | neutral glass lens','cccac0',.27,.20,coat=.27)
    emitter=material('Lamp | pale reflector core','f1e1b4',.38,.12,coat=.13)
    fastener=material('Lamp | small steel fasteners','7e786d',.48,.53)
    rows=[(33.5,0,-9,2,5),(36,0,-9,14,18),(42,0,-9,29,30),(52,0,-9,41,42),
          (64,0,-8,48,49),(76,0,-7,53,52),(88,0,-6,54,54),(99,0,-6,54,53)]

    def crown(y,a,lift=0):
        x,d,h=np.moveaxis(section(rows,y,a,.94,0),-1,0)
        fit=np.clip((y-32)/68,0,1)
        # A shallow raised center spine follows the mold line front to back.
        ridge=(2.12*np.exp(-(x/6.1)**2)+.63*np.exp(-((abs(x)-18)/2.8)**2))*np.sin(pi*fit)**.53
        lift_over_eyes=22.5*np.maximum(0,np.cos(a))**1.23*fit**1.25
        return np.stack((x+lift*np.sin(a),d+lift*np.cos(a),
                         h+(1-np.cos(a))*3.28*fit**2-ridge-lift_over_eyes),-1)

    a=np.arange(187)[None,:]*TAU/187
    grid=crown(np.linspace(33.5,99,92)[:,None],a)
    bowl=net('Helmet | molded quarter-seamed dome',grid,shell,'head',caps=False)
    x,d,y=np.moveaxis(grid,-1,0)
    grit=np.clip(.43*np.sin(x*.268+.39*d)*np.cos(y*.332-x*.17)-.24,0,1)
    glancing=np.maximum(0,np.sin(.22*x+.62*d+.59*y))
    scuffs=np.exp(-((y-56+.086*x)/1.77)**2)*glancing*.25
    shadow=np.clip(.91-grit*.39-scuffs,0,1)
    color=shadow[...,None]*np.asarray(shell.diffuse_color[:3])
    paint(bowl,color,559,546)
    bowl['surfaceProfile']='scratched shell'
    brim=[]
    angle=np.arange(161)*TAU/161
    for y0,facing in ((95,.06),(97.3,.64),(100.2,1),(103.2,.94),(105.1,.17)):
        rim=crown(y0 if y0<=99 else 99,angle)
        extension=facing*(3.2+15.7*np.maximum(0,np.cos(angle))**2+4.4*np.maximum(0,-np.cos(angle)))
        rim+=np.c_[extension*np.sin(angle),extension*np.cos(angle),0*extension+(y0-max(33.5,min(y0,99)))]
        brim.append(rim)
    net('Helmet | peak, turned-over rim and inner edge',np.asarray(brim),shell,'head',caps=False)
    tube('Helmet | molded rim seam',closed(brim[-2]),.81,edge,'head',sides=8,closed=True)
    band=crown(np.linspace(77,86.8,23)[:,None],a,1.26)
    net('Lamp | continuous helmet elastic',band,strap,'head',caps=False)
    for row in (band[0],band[-1]):
        tube('Lamp | woven strap edge',closed(row),.62,plastic,'head',sides=7,closed=True)
    for side in (1,-1):
        for turn in (1.06,2.27):
            p=crown(82,turn*side,2.3)
            solid_box('Lamp | strap adjustment keeper',p,(5.7,4.8,9.3),steel,'head',1.15)
            ball('Lamp | keeper pin',p+[side*.9,1.66,0],np.array([.92,.6,1.07]),fastener,'head',sides=14)

    solid_box('Lamp | rubberized saddle',(0,38,60.7),(22,11,23),plastic,'head',2.1)
    for x0 in (-13.5,13.5):
        cylinder('Lamp | hinge pin',(x0,39,54),(2.65,2.65),5,fastener,sides=20)
    cylinder('Lamp | barrel body',(0,48,43),(15.6,16.4),20,plastic)
    cylinder('Lamp | machined outer collar',(0,58,42.7),(15.5,16.2),9.8,steel)
    cylinder('Lamp | inner polished reflector',(0,63,42.7),(12.25,12.8),3.2,lens)
    ball('Lamp | curved work lens',(0,65.35,42.7),np.array([11.8,2.8,12.24]),lens,'head',sides=47)
    ball('Lamp | warm reflector globe',(0,67.6,42.7),np.array([4.2,.64,4.1]),emitter,'head',sides=27)
    a=np.linspace(0,TAU,84)
    for radius,mat in ((14.5,steel),(11.55,emitter),(7.2,fastener)):
        points=np.c_[radius*np.cos(a),64.6+0*a,42.7+radius*np.sin(a)]
        tube('Lamp | bezel and reflector ring',points,.56,mat,'head',sides=7,closed=True)
    for t in np.arange(23)*TAU/23:
        p=np.array([15.2*np.cos(t),58.4,42.7+15.9*np.sin(t)])
        tube('Lamp | bezel scallop',np.array([p+[0,-2.35,0],p+[0,2.35,0]]),.46,plastic,'head',sides=5)
    cap=ball('Lamp | rubber power switch',(0,50.7,26.65),np.array([5.6,4.6,2.75]),plastic,'head',sides=24)
    cap['inspection']='Centered headlamp power switch'


def harness(rows):
    web=textile('Harness | worn charcoal nylon webbing','2e2929',.84,780)
    border_mat=material('Harness | bonded triple stitching','4b443d',.84)
    buckle=material('Hardware | rubbed blackened steel','635b56',.44,.55)
    matte=material('Hardware | gray rough strap slides','363033',.65,.13)

    def front(x,y,lift=0):
        return projected_front(rows,x,y,lift)

    def belt(y,a,lift=0):
        return body_point(rows,y,a,lift)

    def rear(x,y,lift=0):
        width=np.asarray([body_point(rows,h,pi/2)[0] for h in y.ravel()]).reshape(y.shape)
        a=pi-np.arcsin(np.clip(np.sign(x)*abs(x/width)**(1/.92),-.998,.998))
        return body_point(rows,y,a,lift)

    def webbing(name,control,width,project,part,lift=2.02):
        path=guide(control,91)
        t=np.linspace(-1,1,19)[None,:]
        x=path[:,0,None]+width/2*t
        y=path[:,1,None]+np.zeros_like(x)
        grid=project(x,y,lift+.62*np.cos(pi*t*.84))
        net(name,grid,web,part,wrap=False)
        for column in (2,-3):
            tube(name+' | stitched edge',grid[:,column]+[0,.39 if project==front else -.39,0],
                 .40,border_mat,part,sides=6)
        return grid

    def buckle_at(name,x,y,w,h,reflector,mat,part='body'):
        corners=np.array([[-.5,-.38],[-.38,-.5],[.38,-.5],[.5,-.38],[.5,.38],
                          [.38,.5],[-.38,.5],[-.5,.38],[-.5,-.38]])
        path=reflector(x+w*corners[:,0],y+h*corners[:,1],4.43)
        tube(name,path,1.27,mat,part,sides=8,closed=True)
        xline=np.linspace(x-w*.40,x+w*.40,15)
        tube(name+' | locking bar',reflector(xline,y+0*xline,4.45),1.0,mat,part,sides=7)

    for s in (1,-1):
        webbing('Harness | front shoulder web',[(s*44,190),(s*50,212),(s*50.6,243),(s*49.1,283),
             (s*46.5,318),(s*47.5,350),(s*52,375)],15.5,front,'body')
        webbing('Harness | concealed shoulder return',[(s*43,188),(s*53,206),(s*64.8,243),
             (s*69.3,269),(s*66,311),(s*57,357)],13.1,rear,'body')
        for y,x in ((225,50.4),(260,50),(336,46.9)):
            buckle_at('Harness | rectangular adjustment slide',s*x,y,17.5,9.4,front,buckle)
        for y in (347,369):
            p=front(s*57,y,4.2)
            solid_box('Harness | folded keeper sleeve',p,(9.5,4.2,13.5),matte,'body',1.2)

    x=np.linspace(-49,49,108)[None,:]
    y=np.linspace(254,266,16)[:,None]
    strap=front(x+0*y,y+0*x,3.06)
    net('Harness | front sternum strap',strap,web,'body',wrap=False)
    for row in strap[[1,-2]]:
        tube('Harness | chest strap stitch',row+[0,.38,0],.40,border_mat,'body',sides=6)
    buckle_at('Harness | sternum release',0,260,24.3,13.5,front,buckle)
    a=np.arange(183)[None,:]*TAU/183
    y=np.linspace(354,389,43)[:,None]
    girdle=belt(y,a,2.18)
    net('Harness | padded black waist belt',girdle,web,'belt',caps=False)
    for i in (2,6,-7,-3):
        strap=girdle[i]
        tube('Harness | waist belt edge stitch',closed(strap),.37,border_mat,'belt',sides=6,closed=True)
    buckle_at('Harness | waist buckle',1,369.9,30.7,24.7,front,buckle,part='belt')
    for t in (-2.57,-1.71,-.94,.99,1.82,2.67):
        yy=np.linspace(353,393,30)[:,None]
        angle=t+np.linspace(-.091,.091,12)[None,:]
        retainer=belt(yy,angle,4.57)
        net('Harness | belt keeper',retainer,matte,'belt',wrap=False)
        tube('Harness | bar tack',retainer[3],.46,border_mat,'belt',sides=6)
        tube('Harness | bar tack',retainer[-3],.46,border_mat,'belt',sides=6)

    # Sleeve-hung clip and compact meter follow the supported hip.
    monitor_x=63
    depth=front(monitor_x,376,3.64)[1]+5.8
    case=material('Meter | rugged molded yellow housing','d9a522',.48,.02,coat=.08)
    bumper=material('Meter | charcoal shock bumper','252126',.63)
    screen=material('Meter | scratched pale display','8a9080',.42,.11,coat=.14)
    text=material('Meter | dark LCD marks','373d36',.66)
    clip=material('Hardware | oxidized alloy gate clip','959087',.43,.52)
    t=np.linspace(0,TAU,82)
    tube('Meter | oval attachment carabiner',np.c_[monitor_x+5.3*np.cos(t),depth-.98+0*t,361+10.7*np.sin(t)],
         1.29,clip,'belt',sides=8,closed=True)
    solid_box('Meter | rotating belt clip',(monitor_x,depth-9,379),(9.4,3.6,17.4),bumper,'belt',1.1)
    solid_box('Meter | bumper',(monitor_x,depth,394),(26,18,47),bumper,'belt',5.0)
    solid_box('Meter | yellow instrument face',(monitor_x+.18,depth+8.1,393.6),(22.6,7.0,41.8),case,'belt',3.16)
    solid_box('Meter | inset LCD bezel',(monitor_x,depth+11.5,385),(16.1,1.9,13.6),bumper,'belt',1.6)
    solid_box('Meter | recess display',(monitor_x,depth+12.35,385),(12.9,1.5,10.4),screen,'belt',1.0)
    for k in range(4):
        solid_box('Meter | etched display marks',(monitor_x-3.52+k*2.25,depth+13.22,385.1),
                  (1.21,.12,3.18),text,'belt',.02)
    ball('Meter | round attached power button',(monitor_x-1.3,depth+11.61,404),
         np.array([3.37,1.55,3.39]),bumper,'belt',sides=23)
    for x,y in ((-7.8,-16.0),(7.8,-16.0),(-7.8,16.8),(7.8,16.8)):
        ball('Meter | recessed case screw',(monitor_x+x,depth+11.19,394+y),np.array([.9,.47,.90]),
             clip,'belt',sides=15)
    for y in (395.3,398.0,400.8):
        solid_box('Meter | protective sampling inlet',(monitor_x+7.21,depth+11.62,y),(2.67,.75,.73),bumper,'belt',.15)


def build(torso_rows):
    helmet()
    harness(torso_rows)
