"""Fit RF012B's gray work shirt, bare forearms, cargo trousers and lace-up boots."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, tube


def finger_paths(s):
    return [np.asarray([(s*x,d,y) for x,d,y in path]) for path in (
        [(143,16,480),(141,20,493),(139,26,506),(140,31,515)],
        [(150,11,484),(148,15,500),(145,22,515),(145,27,526)],
        [(157,5,484),(156,11,497),(153,17,510),(151,25,521)],
        [(163,1,479),(163,6,491),(160,11,503),(158,17,513)],
        [(137,10,460),(132,15,471),(130,22,481),(134,28,489)],
    )]


def garment_material(name,color,rough,frequency):
    mat=material(name,color,rough)
    nodes=mat.node_tree
    coords=nodes.nodes.new('ShaderNodeTexCoord')
    noise=nodes.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=frequency
    noise.inputs['Detail'].default_value=2.8
    bump=nodes.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.28
    bump.inputs['Distance'].default_value=.00066
    nodes.links.new(coords.outputs['Object'],noise.inputs['Vector'])
    nodes.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    nodes.links.new(bump.outputs['Normal'],nodes.nodes['Principled BSDF'].inputs['Normal'])
    return mat


def dyed(mesh,grid,mat,swatch,rng,wrap=True,wear=.4,profile='workwear twill'):
    x,d,y=np.moveaxis(grid,-1,0)
    x=np.abs(x)
    tone=1+.048*np.sin(3.9*x+2.7*y-.63*d)+.042*np.cos(4.52*d-1.95*y+.63*x)
    tone+=.079*np.sin(.18*x+.071*y)*np.cos(.16*d-.12*y)
    rub=np.clip(.22*np.sin(.172*y-.21*d)*np.cos(.064*x+.109*y)-.05,0,.17)
    tone+=rng.normal(0,.035,x.shape)-wear*rub
    paint(mesh,tone[...,None]*np.asarray(mat.diffuse_color[:3]),*swatch,wrap=wrap)
    mesh['surfaceProfile']=profile


def loop(points):
    return np.r_[points,points[:1]]


def edge(grid):
    return np.r_[grid[0],grid[1:,-1],grid[-1,-2::-1],grid[-2:0:-1,0],grid[:1,0]]


def body_point(rows,y,a,lift=0):
    x,d,h=np.moveaxis(section(rows,y,a,.91,0),-1,0)
    gather=.56+2.24*np.exp(-((y-343)/29)**2)
    fold=gather*(.91*np.sin(8.4*a-.114*y)+.42*np.cos(10.1*a+.17*y)+.39*np.cos(5*a+.05*y))
    return np.stack((x+(lift+fold)*np.sin(a),d+(lift+fold)*np.cos(a),h+.30*fold),-1)


def fitted_point(rows,x,y,lift=0,back=False):
    w=spline(rows,y)[...,2]
    angle=np.arcsin(np.clip(np.sign(x)*abs(x/w)**(1/.91),-.999,.999))
    return body_point(rows,y,pi-angle if back else angle,lift)


def shirt(rows,gray,dark,thread,button,rng):
    y=np.linspace(156,370,231)[:,None]
    opening=.92*(1-np.clip((y-156)/55,0,1))**.82
    a=opening+(TAU-2*opening)*np.linspace(0,1,145)[None,:]
    mesh=body_point(rows,y,a)
    front=net('Shirt | tucked gray utility cotton',mesh,gray,'body',wrap=False)
    dyed(front,mesh,gray,(8,558),rng,wrap=False)
    under_rows=[(166,0,-7,26,24),(174,0,-6,31,33),(188,0,-6,40,41),(208,0,-5,55,51)]
    shell('Shirt | dark inner collar facing',under_rows,dark,'body',sides=78,power=.92)
    for s in (1,-1):
        leaf=guide([(s*24,-5,154),(s*35,10,162),(s*35,28,180),(s*21,42,193),(s*8,48,207)],62)
        u=np.linspace(-1,1,29)[None,:]
        t=np.linspace(0,1,len(leaf))[:,None]
        width=u*(2.3+7.9*np.sin(pi*t)**.79)
        fold=np.stack(np.broadcast_arrays(leaf[:,0,None]+s*width*.96,
                         leaf[:,1,None]+.47*width+2.29*np.cos(u*pi*.87),leaf[:,2,None]+.72*width),-1)
        net('Shirt | pressed spread collar point',fold,gray,'body',wrap=False)
        net('Shirt | underside of spread collar',fold-[0,1.23,0],dark,'body',wrap=False)
        tube('Shirt | collar edge stitches',fold[:,1]+[0,.39,0],.31,dark,'body',sides=6)

    y=np.linspace(205,360,112)[:,None]
    x=np.linspace(-4.7,6.2,22)[None,:]
    placket=fitted_point(rows,x+0*y,y+0*x,1.14)
    net('Shirt | button placket and stitched facing',placket,gray,'body',wrap=False)
    for p in (placket[:,3],placket[:,-3]):
        tube('Shirt | placket chain stitch',p+[0,.34,0],.34,thread,'body',sides=6)
    for y0 in (217,241,263,286,311,336,355):
        p=fitted_point(rows,1.0,y0,1.9)
        ball('Shirt | smoke gray button',p,np.array([2.67,1.35,2.61]),button,'body',sides=24)
        tube('Shirt | crimped button thread',np.c_[p[0]+np.linspace(-.66,.66,8),np.repeat(p[1]+1.39,8),
                                                 np.repeat(p[2],8)],.21,thread,'body',sides=5)
    for s in (1,-1):
        y=np.linspace(229,284,68)[:,None]
        u=np.linspace(-1,1,64)[None,:]
        x=s*(49.7+22.2*u)
        t=np.clip((y-230)/54,0,1)
        x=x*(1-.033*t)
        h=y+4.4*(1-u*u)*t**3
        bulge=1.33+2.82*(1-u*u)*np.sin(t*pi*.89)
        patch=fitted_point(rows,x,h,bulge)
        net('Shirt | gusseted chest pocket',patch,gray,'body',wrap=False)
        tube('Shirt | chest pocket welt',edge(patch),.43,thread,'body',closed=True,sides=7)
        flap_y=226+np.linspace(0,15,24)[:,None]+2.4*(1-u*u)
        flap=fitted_point(rows,s*(49.7+22.7*u)+0*flap_y,flap_y,3.49)
        net('Shirt | pressed chest flap',flap,gray,'body',wrap=False)
        tube('Shirt | chest flap topstitch',edge(flap),.36,thread,'body',closed=True,sides=7)
        knob=fitted_point(rows,s*50.2,237.4,5.17)
        ball('Shirt | chest flap button',knob,np.array([2.36,1.38,2.53]),button,'body',sides=22)
    x=np.linspace(-82,82,132)
    y=207.4+2.3*np.cos(x*.020)
    tube('Shirt | split back yoke seam',fitted_point(rows,x,y,1.28,True),.46,thread,'body',sides=6)
    for s in (1,-1):
        y=np.linspace(211,245,43)
        x=s*(3.6+1.7*np.sin(np.linspace(0,pi,len(y))))
        tube('Shirt | center back ease',fitted_point(rows,x,y,.81,True),.39,dark,'body',sides=6)


def sleeves(rows,gray,thread,dark,rng):
    for s in (1,-1):
        def arm(y,a,lift=0):
            x,d,h=np.moveaxis(section(rows,y,a,.91,0),-1,0)
            mobile=1.0+3.7*np.exp(-((y-329)/33)**2)
            fold=mobile*(.71*np.sin(.183*y-6.2*a)+.51*np.cos(.088*y+4.72*a)+.20*np.cos(.303*y+9.3*a))
            return np.stack((s*(x+(lift+fold)*np.sin(a)),d+(lift+fold)*np.cos(a),h+.34*fold),-1)
        a=np.arange(123)[None,:]*TAU/123
        grid=arm(np.linspace(184,357,124)[:,None],a)
        piece=net('Shirt | loose sleeves folded at elbows',grid,gray,'arm')
        dyed(piece,grid,gray,(166,558),rng)
        y=np.linspace(201,346,87)
        tube('Shirt | flat sleeve seam',arm(y,pi/2,.75),.42,thread,'arm',sides=7)
        y=np.linspace(338,362,27)[:,None]
        roll=arm(y,a,2.67+1.17*np.cos((y-338)*pi/12))
        band=net('Shirt | turned double cuff',roll,gray,'arm',caps=False)
        band['Tailor']='Doubled exterior roll follows forearm'
        for row in (roll[1],roll[-2]):
            tube('Shirt | rolled cuff seam',loop(row),.61,dark,'arm',sides=7,closed=True)


def forearms(skin,under,nails,rng):
    for s in (1,-1):
        rows=[
            (343,s*131,-3,22.9,20.1),(360,s*134,-2,21.5,19.5),(382,s*139,-1,18,17.4),
            (403,s*145,0,15.8,15.5),(426,s*149,1,13.1,13.2),(448,s*151,2,11.2,11.7),
            (463,s*151,4,12.3,11.78),
        ]
        arm_y=np.linspace(343,463,107)[:,None]
        a=np.arange(141)[None,:]*TAU/141
        grid=section(rows,arm_y,a,.96,.32)
        x,d,y=np.moveaxis(grid,-1,0)
        tendons=np.exp(-((y-427)/29)**2)*np.maximum(0,np.cos(a))**1.7
        d+=tendons*(.72*np.sin(a*9.3)+.36*np.cos(a*15.1))
        grid=np.stack([x,d,y],-1)
        part=net('Skin | anatomical forearm and wrist',grid,skin,'arm')
        freckles=np.clip(np.cos(x*.91+1.2*d)*np.sin(.63*y)-.9,0,.1)*.9
        tone=(.93+.12*np.cos(a)+.045*np.sin(.12*x+.16*y)-freckles)
        paint(part,tone[...,None]*np.asarray(skin.diffuse_color[:3]),306,558)
        part['surfaceProfile']='skin pores'

        palm=shell('Palm | radial tendons and knuckle plate',[
            (449,s*150,2,10.9,10.8),(458,s*150,5,12,10.4),(469,s*151,7,13.6,9.9),
            (479,s*151,8,14.1,8.8),(488,s*151,9,11,6.5),
        ],skin,'hands',power=.77,folds=.51,sides=64)
        palm['surfaceProfile']='skin pores'
        for k,(name,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),finger_paths(s))):
            p=guide(path,42)
            t=np.linspace(0,1,len(p))
            width=4.85 if k==4 else 4.55-.30*k
            taper=(width*(1-.32*t)+.31*np.exp(-((t-.38)/.085)**2)+.22*np.exp(-((t-.70)/.071)**2))
            taper*=np.clip(np.sqrt((1-t)*6.3),.23,1)
            tube(name+' | modeled fingers and knuckles',p,taper,skin,'hands',sides=14)
            nail=p[-4]+[s*taper[-4]*.74,-.61,-.62]
            ball(name+' | short natural nail',nail,np.array([.69,1.72,2.75 if k<4 else 2.29]),
                 nails,'hands',sides=18)
            for i in (12,26):
                x,d,y=p[i]
                crease=np.array([(x+s*taper[i]*.70,d-1.12,y-.36),(x+s*taper[i]*.99,d,y),
                                 (x+s*taper[i]*.70,d+1.36,y-.32)])
                tube(name+' | knuckle crease',crease,.16,under,'hands',sides=6)


def lower(rows,navy,seam,binding,rng):
    waist=[(356,0,-7,83,53),(374,0,-7,86,55),(394,0,-8,94,60),(420,0,-11,103,68),
           (443,0,-12,108,68),(466,0,-12,105,65),(487,0,-10,99,58)]
    rows=[(360,39,-8,39,49),(393,43,-8,44,53),*rows]
    for s in (1,-1):
        def fit(y,a,off=0):
            a=a%TAU
            x,d,h=np.moveaxis(section(rows,y,a,.88,0),-1,0)
            v=np.interp(a,[0,pi/2,pi,4*pi/3,5*pi/3,TAU],[.53,pi/2,pi-.53,pi,0,.53])
            q=np.minimum(y,487)
            x0,d0,_=np.moveaxis(body_point(waist,q,v),-1,0)
            _,center,_,deep=np.moveaxis(spline(waist,q),-1,0)
            together=(a>=4*pi/3)&(a<=5*pi/3)
            x0=np.where(together,0,x0)
            d0=np.where(together,center+deep*np.interp(a,[4*pi/3,5*pi/3],[-1,1]),d0)
            t=np.clip((y-433)/66,0,1)
            t=t*t*(3-2*t)
            crease=(1.62+3.13*np.exp(-((y-726)/87)**2)+4.31*np.exp(-((y-778)/29)**2))*(
                   .56*np.cos(7.6*a+.121*y)+.43*np.sin(9.1*a-.083*y)+.18*np.sin(12*a+.082*y))
            return np.stack((s*(x0+(x-x0)*t+(off+crease*t)*np.sin(a)),
                              d0+(d-d0)*t+(off+crease*t)*np.cos(a),h+.23*crease*t),-1)
        grid=fit(np.linspace(359,808,207)[:,None],np.arange(148)[None,:]*TAU/148)
        panel=net('Cargo | high-waisted articulated indigo leg',grid,navy,'legs')
        dyed(panel,grid,navy,(457,558),rng,wear=.57)
        y=np.linspace(414,798,136)
        for a in (1.55,1.59):
            tube('Cargo | doubled outer seam',fit(y,a,.71),.43,seam,'legs',sides=7)
        for name,center,top,span,width in (
            ('outside cargo bellows',1.17,491,108,.55),('rear inset welt',pi,412,59,.42),
        ):
            u=np.linspace(-1,1,61)[None,:]
            v=np.linspace(0,1,62)[:,None]
            y=top+span*v+4.5*u*u*v
            a=center+width*u*(.96+.07*np.sin(pi*v))
            plait=(3.6+2.1*np.cos(4.2*pi*u))*(1-u*u)*np.sin(pi*.86*v)
            patch=fit(y,a,1.58+plait)
            net('Cargo | '+name,patch,navy,'legs',wrap=False)
            tube('Cargo | '+name+' perimeter stitch',edge(patch),.52,seam,'legs',sides=7,closed=True)
            flap=fit(top+np.linspace(-1.5,25,27)[:,None]+3.4*(1-u*u),center+(width+.025)*u,5.9)
            net('Cargo | '+name+' turned flap',flap,navy,'legs',wrap=False)
            tube('Cargo | '+name+' flap stitches',edge(flap),.59,binding,'legs',sides=7,closed=True)
        a=np.arange(98)[None,:]*TAU/98
        hem=fit(np.linspace(797,808,18)[:,None],a,1.36)
        net('Cargo | doubled boot hem',hem,navy,'legs',caps=False)
        tube('Cargo | boot hem topstitch',loop(hem[-2]),.56,seam,'legs',sides=6,closed=True)
    a=np.arange(148)[None,:]*TAU/148
    y=np.linspace(356,387,51)[:,None]
    grid=body_point(waist,y,a,1.13)
    net('Cargo | contour waistband',grid,navy,'pelvis',caps=False)
    y=np.linspace(385,480,100)
    fly=fitted_point(waist,1.4+5.83*np.sin((y-385)/93*pi*.61),y,1.14)
    tube('Cargo | concealed fly stitching',fly,.46,seam,'pelvis',sides=6)
    return waist


def footwear(rows,leather,seams,sole,tan,steel,rng):
    for s in (1,-1):
        molded=[(y,s*x,d,w,r) for y,x,d,w,r in rows]
        def fit(rows,y,a):
            p=section(rows,y,a,.82,.58)
            p[...,0]+=s*.122*np.maximum(p[...,1],0)
            return p
        grid=fit(molded,np.linspace(785,860,94)[:,None],np.arange(117)[None,:]*TAU/117)
        upper=net('Boot | stitched chestnut leather upper',grid,leather,'boots')
        dyed(upper,grid,leather,(628,558),rng,wear=1.30,profile='worn leather')
        base=[(850,s*90,19,29.8,58),(855,s*90,19,32,61),(861,s*90,20,33.2,62),(865,s*90,19,32.1,59.0)]
        a=np.arange(134)*TAU/134
        tread=fit(base,np.linspace(850,865,23)[:,None],a[None,:])
        net('Boot | lugged polyurethane sole',tread,sole,'boots')
        tube('Boot | welting stitch',loop(tread[6]),.79,seams,'boots',sides=7,closed=True)
        for k in range(22):
            p=tread[15,(k*6)%len(a)]
            ball('Boot | inset outsole lug',p,np.array([3.25,3.71,3.07]),sole,'boots',sides=16)
        for side in (1,-1):
            p=guide([(s*91+side*17,65,850),(s*90+side*25,44,842),
                  (s*88+side*24,26,834),(s*85+side*18,13,811),(s*84+side*15,9,792)],47)
            tube('Boot | rolled side panel welt line',p,.58,seams,'boots',sides=7)
        left=[];right=[]
        theta=np.linspace(0,TAU,29)
        for k,y in enumerate((795,801.5,808.8,815.7,822.7,829.4,836)):
            for side,rail in zip((-1,1),(left,right)):
                p=fit(molded,y,side*(.32+.069*np.sin(k*.74)))
                p+=np.array([0,2.01,0])
                rail.append(p)
                tube('Boot | lacing eyelet',p+np.c_[1.71*np.sin(theta),0*theta,1.61*np.cos(theta)],
                     .49,steel,'boots',closed=True,sides=6)
        for i in range(len(left)-1):
            for a,b in ((left[i],right[i+1]),(right[i],left[i+1])):
                half=.5*(a+b)+[0,2.15,-.70]
                tube('Boot | tensioned crossed waxed lace',guide([a,half,b],16),.76,tan,'boots',sides=7)
        p=(left[0]+right[0])*.5+[0,2.7,0]
        for f in (1,-1):
            points=guide([p,p+[f*10,0,-1.2],p+[f*13,1.6,-5.3],p+[f*7,2.5,-6.4],p],27)
            tube('Boot | bow-tied top lace',points,.71,tan,'boots',sides=6)


def build(pattern,skin):
    blocks=json.loads(pattern.read_text())['blocks']
    rng=np.random.default_rng(120022)
    gray=garment_material('Shirt | worn gray-violet cotton','847d80',.83,680)
    thread=material('Shirt | charcoal topstitch','665d60',.83)
    dark=garment_material('Shirt | darker inside cuff and collar','6a6268',.87,535)
    button=material('Shirt | worn gunmetal polymer buttons','4c4549',.62,.15)
    navy=garment_material('Cargo | dyed blue-black cotton twill','272839',.86,752)
    seam=material('Cargo | slate seam thread','4e4c53',.82)
    binding=material('Cargo | pressed pocket binding','3d3c4b',.78)
    under=material('Skin | fine crease shadow','ac7657',.63)
    nails=material('Skin | natural warm nail','c8947c',.52,coat=.08)
    leather=garment_material('Boot | creased oiled chestnut leather','6f4932',.65,825)
    boot_seam=material('Boot | scratched reinforced welt','624a38',.75)
    sole=material('Boot | dark rubber sole','352925',.81)
    lace=material('Boot | umber braided laces','ad8862',.86)
    hardware=material('Boot | rubbed steel eyelets','8f7763',.47,.53)
    shirt(blocks['work shirt body']['rows'],gray,dark,thread,button,rng)
    sleeves(blocks['rolled sleeve']['rows'],gray,thread,dark,rng)
    forearms(skin,under,nails,rng)
    waist=lower(blocks['navy cargo leg']['rows'],navy,seam,binding,rng)
    footwear(blocks['leather boot quarter']['rows'],leather,boot_seam,sole,lace,hardware,rng)
    return blocks['work shirt body']['rows'],waist
