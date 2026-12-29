"""RF011D's shaped orange coverall with split reflector, elastic and short braces."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, tube


def finger_paths(s):
    return [np.asarray([(s*x,d,y) for x,d,y in path]) for path in (
        [(153,12,500),(152,24,516),(149,36,529),(154,48,535)],
        [(162,7,505),(161,19,524),(158,33,538),(160,46,547)],
        [(172,2,503),(171,14,522),(167,29,535),(166,43,541)],
        [(178,-5,496),(180,8,512),(177,22,524),(173,37,531)],
        [(149,7,479),(141,15,490),(140,25,506),(145,34,514)],
    )]


def textile(name,hue,roughness,scale,strength=.33):
    mat=material(name,hue,roughness)
    tree=mat.node_tree
    coords=tree.nodes.new('ShaderNodeTexCoord')
    texture=tree.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value=scale
    texture.inputs['Detail'].default_value=3.1
    bump=tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=strength
    bump.inputs['Distance'].default_value=.00091
    tree.links.new(coords.outputs['Object'],texture.inputs['Vector'])
    tree.links.new(texture.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs['Normal'],tree.nodes['Principled BSDF'].inputs['Normal'])
    return mat


def yarn(obj,grid,mat,at,rng,*,wrap=True,soil=1):
    x,d,y=np.moveaxis(grid,-1,0)
    xx=abs(x)
    wear=.046*np.sin(.77*xx+.38*y-.52*d)+.058*np.sin(2.73*y+3.8*xx+.17*d)
    wear+=.069*np.cos(.093*y-.12*xx)*np.sin(.11*d+.28*y)
    dirt=np.clip(.18*np.sin(.16*y+.17*d)*np.cos(.22*xx-.08*d)
                 +.18*np.sin(.20*y-.22*xx)*np.sin(.27*d-.16*xx),0,.31)
    dye=(.99+wear-soil*dirt+rng.normal(0,.029,x.shape))[...,None]*np.asarray(mat.diffuse_color[:3])
    paint(obj,dye,*at,wrap=wrap)
    obj['surfaceProfile']='workwear twill'


def close(p):
    return np.r_[p,p[:1]]


def rim(grid):
    return np.r_[grid[0],grid[1:,-1],grid[-1,-2::-1],grid[-2:0:-1,0],grid[:1,0]]


def body(rows,y,a,offset=0):
    x,d,h=np.moveaxis(section(rows,y,a,.89,0),-1,0)
    compress=1.02+3.1*np.exp(-((y-377)/30)**2)
    fold=compress*(.46*np.sin(8*a+.083*y)+.37*np.cos(6*a-.118*y)+.22*np.cos(13*a-.201*y))
    return np.stack((x+(offset+fold)*np.sin(a),d+(offset+fold)*np.cos(a),h+.31*fold),-1)


def project(rows,x,y,offset=0,back=False):
    width=spline(rows,y)[...,2]
    a=np.arcsin(np.clip(np.sign(x)*abs(x/width)**(1/.89),-.999,.999))
    return body(rows,y,pi-a if back else a,offset)


def tape(name,y,a,projector,mat,thread,part,*,wrap=False):
    grid=projector(np.asarray(y)[:,None],np.asarray(a)[None,:])
    net(name,grid,mat,part,wrap=wrap,caps=False)
    for edge in (grid[0],grid[-1]):
        tube(name+' stitch',close(edge) if wrap else edge,.43,thread,part,sides=6,closed=wrap)


def hood(rows,canvas,lining,thread):
    t=np.linspace(0,1,91)[:,None]
    a=np.linspace(-1,1,109)[None,:]
    x=(35+50*np.sin(pi*t*.79))*a
    y=154+(95-48*abs(a)**1.98)*t+3.5*np.sin(pi*t)*np.cos(5*a)
    fitted=np.maximum(168,y)
    d0=project(rows,x,fitted,1.7,True)[...,1]
    start=-31-(46+1.1*np.cos(19*a))*np.sin(pi*t*.72)-6*abs(a)*t
    distance=np.clip(t/.46,0,1)
    distance=distance*distance*(3-2*distance)
    d=start+distance*(np.minimum(start,d0-5.8-7.6*np.sin(pi*t*.79))-start)
    d+=1.91*np.sin(17*a-5*t)*np.sin(pi*t)
    drape=np.stack((x,d,y),-1)
    net('Hood | broad collapsible orange shell',drape,canvas,'body',wrap=False)
    net('Hood | gray underside',drape+[0,1.95,.14],lining,'body',wrap=False)
    tube('Hood | flat-felled center spine',drape[:,54]+[0,-.64,0],.52,thread,'body',sides=7)
    tube('Hood | turned back edge',drape[-1],1.07,canvas,'body',sides=8)
    for s in (1,-1):
        path=guide([(s*40,-29,160),(s*61,-8,168),(s*56,20,186),
                    (s*34,38,207),(s*7,57,239)],56)
        t=np.linspace(0,1,len(path))[:,None]
        v=np.linspace(-1,1,31)[None,:]
        width=(5.4+9.25*np.sin(t*pi)**.77)*v
        roll=np.stack(np.broadcast_arrays(path[:,0,None]+s*.77*width,
                path[:,1,None]+.39*width+2.7*np.cos(pi*.67*v),
                path[:,2,None]+.67*width),-1)
        net('Hood | folded storm collar',roll,canvas,'body',wrap=False)
        net('Hood | charcoal collar facing',roll+[0,-1.21,0],lining,'body',wrap=False)
        tube('Hood | topstitched collar edge',roll[:,0]+[0,.55,0],.56,thread,'body',sides=6)


def upper(blocks,canvas,silver,thread,navy,lining,fastener,rng):
    rows=blocks['zip-front body']['rows']
    y=np.linspace(168,394,227)[:,None]
    edge=.99*(1-np.clip((y-168)/70,0,1))**1.48
    a=edge+(TAU-2*edge)*np.linspace(0,1,148)[None,:]
    grid=body(rows,y,a)
    garment=net('Coverall | broad zip-front jacket',grid,canvas,'body',wrap=False)
    yarn(garment,grid,canvas,(8,555),rng,wrap=False,soil=.92)
    shirt=[
        (176,0,-8,35,36),(188,0,-7,43,47),(204,0,-4,56,54),(223,0,-4,65,58),(251,0,-4,69,61),
    ]
    y0=np.linspace(176,251,67)[:,None]
    a0=np.arange(125)[None,:]*TAU/125
    shirt_shape=section(shirt,y0,a0,.90,.68)
    shirt_shape[...,2]+=14.8*np.maximum(0,np.cos(a0))**1.69*np.clip((222-y0)/46,0,1)
    net('Base layer | navy crew neck',shirt_shape,navy,'body',caps=False)
    tube('Base layer | curved ribbed crew-neck edge',close(shirt_shape[0]),1.28,navy,'body',sides=9,closed=True)
    hood(rows,canvas,lining,thread)
    for s in (1,-1):
        a0=np.linspace(.148,pi,161)
        tape('Coverall | split torso reflector',np.linspace(267,296,15),s*a0,
             lambda y,a:body(rows,y+7.7*(1-np.cos(a)),a,1.65),silver,thread,'body')
    a=np.arange(184)[None,:]*TAU/184
    y=np.linspace(375,400,32)[:,None]
    lip=1.7+1.31*np.cos(a*62+.04*y)*np.sin(pi*(y-375)/25)**.45
    casing=body(rows,y,a,lip)
    net('Coverall | gathered waist casing',casing,canvas,'waist',caps=False)
    for i in (1,5,-6,-2):
        tube('Coverall | waist casing parallel stitch',close(casing[i]),.46,thread,'waist',sides=6,closed=True)
    yy=np.linspace(225,391,90)[:,None]
    xx=np.linspace(-5,10,25)[None,:]
    placket=project(rows,xx+0*yy,yy+0*xx,1.68)
    net('Coverall | upper storm placket',placket,canvas,'body',wrap=False)
    tube('Coverall | storm tape concealed zipper',rim(placket),.55,thread,'body',sides=7,closed=True)
    for s in (1,-1):
        for x,y in ((48,193),(59,184)):
            at=project(rows,s*x,y,4.2)
            ball('Coverall | collar press fasteners',at,np.array([2.24,1.4,2.49]),fastener,'body',sides=16)
    return rows


def arms(blocks,canvas,silver,thread,rng):
    rows=blocks['set-in elbow sleeve']['rows']
    for side in (1,-1):
        def cloth(y,a,off=0):
            x,d,h=np.moveaxis(section(rows,y,a,.89,0),-1,0)
            sleeve_fold=(.95+4.9*np.exp(-((y-352)/39)**2))*(.65*np.cos(.164*y+6*a)
                         +.44*np.sin(.153*y-5.1*a)+.26*np.cos(.084*y+9*a))
            return np.stack((side*(x+(off+sleeve_fold)*np.sin(a)),d+(off+sleeve_fold)*np.cos(a),h+.35*sleeve_fold),-1)
        grid=cloth(np.linspace(193,391,130)[:,None],np.arange(128)[None,:]*TAU/128)
        arm=net('Coverall | roomy folded work sleeve',grid,canvas,'arm')
        yarn(arm,grid,canvas,(173,555),rng)
        tape('Coverall | wraparound arm reflector',np.linspace(288,316,14),np.arange(124)*TAU/124,
             lambda y,a:cloth(y+3.1*np.sin(a),a,1.63),silver,thread,'arm',wrap=True)
        yy=np.linspace(210,390,121)
        tube('Coverall | shoulder and sleeve pipe',cloth(yy,1.45,.71),.53,thread,'arm',sides=7)


def trousers(blocks,body_rows,canvas,silver,pad,thread,fastener,rng):
    rows=[(389,46,10,45,64),(414,50,8,49,64),*blocks['roomy cargo leg']['rows']]
    for side in (1,-1):
        def fit(y,a,off=0):
            x,d,h=np.moveaxis(section(rows,y,a,.87,0),-1,0)
            a=a%TAU
            mapped=np.interp(a,[0,pi/2,pi,4*pi/3,5*pi/3,TAU],[.53,pi/2,pi-.53,pi,0,.53])
            torso_x,torso_d,_=np.moveaxis(body(body_rows,np.minimum(y,472),mapped),-1,0)
            _,center,_,depth=np.moveaxis(spline(body_rows,np.minimum(y,472)),-1,0)
            shared=(a>=4*pi/3)&(a<=5*pi/3)
            torso_x=np.where(shared,0,torso_x)
            torso_d=np.where(shared,center+depth*np.interp(a,[4*pi/3,5*pi/3],[-1,1]),torso_d)
            t=np.clip((y-433)/67,0,1)
            t=t*t*(3-2*t)
            fold=(1.6+3.3*np.exp(-((y-663)/93)**2)+5.5*np.exp(-((y-735)/31)**2))*(
                .49*np.sin(7*a-.127*y)+.38*np.cos(9*a+.10*y)+.24*np.cos(11*a-.159*y))
            return np.stack((side*(torso_x+(x-torso_x)*t+(off+t*fold)*np.sin(a)),
                             torso_d+(d-torso_d)*t+(off+t*fold)*np.cos(a),h+.28*t*fold),-1)
        grid=fit(np.linspace(393,748,188)[:,None],np.arange(149)[None,:]*TAU/149)
        pant=net('Coverall | individual cargo-leg shell',grid,canvas,'legs')
        yarn(pant,grid,canvas,(316,555),rng,soil=1.48)
        y=np.linspace(424,737,112)
        tube('Coverall | double-stitched leg side seam',fit(y,pi/2,1.04),.50,thread,'legs',sides=7)
        tube('Coverall | side seam bar tack',fit(y,pi/2+.024,1.15),.40,thread,'legs',sides=6)
        y=np.linspace(578,690,74)[:,None]
        u=np.linspace(-1,1,75)[None,:]
        panel=fit(y,u*(.88+.13*np.exp(-((y-620)/31)**2)),1.48)
        patch=net('Coverall | shaped charcoal knee reinforcement',panel,pad,'legs',wrap=False)
        yarn(patch,panel,pad,(483,555),rng,wrap=False,soil=1.25)
        tube('Coverall | knee pad chain stitch',rim(panel),.52,thread,'legs',sides=7,closed=True)

        for name,phi,top,height,wide in [('rear cargo pocket',pi,408,81,.65),('outside tool pocket',1.29,497,44,.37)]:
            u=np.linspace(-1,1,55)[None,:]
            v=np.linspace(0,1,57)[:,None]
            y=top+v*height+v*5.6*u*u
            a=phi+wide*u
            bellow=2.5+5.9*(1-u*u)*np.sin(pi*.9*v)
            pocket=fit(y,a,bellow)
            flap=fit(top+np.linspace(-1.5,24,24)[:,None]+2.8*u*u,a,6.25)
            net('Coverall | '+name,pocket,canvas,'legs',wrap=False)
            net('Coverall | '+name+' button flap',flap,canvas,'legs',wrap=False)
            for layer in (pocket,flap):
                tube('Coverall | '+name+' bound seam',rim(layer),.56,thread,'legs',sides=7,closed=True)
            button=flap[-5,27]
            ball('Coverall | pocket stud',button,np.array([1.61,1.33,1.83]),fastener,'legs',sides=17)
        tape('Coverall | thick lower-leg reflector',np.linspace(695,722,14),np.arange(127)*TAU/127,
             lambda y,a:fit(y,a,1.46),silver,thread,'legs',wrap=True)
        hem=fit(np.linspace(739,748,13)[:,None],np.arange(101)[None,:]*TAU/101,1.19)
        net('Coverall | gathered hem',hem,canvas,'legs',caps=False)
        tube('Coverall | work trouser bottom roll',close(hem[-1]),.68,thread,'legs',sides=7,closed=True)
    y=np.linspace(390,484,72)[:,None]
    a=np.linspace(-1,1,21)[None,:]
    fade=np.clip((484-y)/21,0,1)**.68
    x=2.75+7.5*a*fade
    zz=y-(1-np.abs(a))*2*np.clip((y-464)/20,0,1)
    lower=project(body_rows,x,np.minimum(zz,471),.95+.90*fade)
    lower[...,1]-=4.45*np.clip((zz-445)/38,0,1)
    lower[...,2]+=np.maximum(zz-471,0)
    net('Coverall | separate lower placket',lower,canvas,'waist',wrap=False)
    tube('Coverall | lower placket stitched end',rim(lower),.49,thread,'waist',sides=7,closed=True)


def gauntlets(blocks,coating,stitch,rng):
    for s in (1,-1):
        rows=[(y,s*x,d,w+(4.6 if y<409 else 0),r+(3.6 if y<409 else 0))
              for y,x,d,w,r in blocks['heavy gauntlet cuff']['rows']]
        a=np.arange(124)[None,:]*TAU/124
        y=np.linspace(385,469,88)[:,None]
        grid=section(rows,y,a,.84,2.10)
        glove=net('Gauntlet | wide rubber-coated cuff',grid,coating,'arm')
        yarn(glove,grid,coating,(577,555),rng,soil=.71)
        tube('Gauntlet | bound rim',close(grid[2]),1.11,coating,'arm',sides=9,closed=True)
        tube('Gauntlet | service seam',grid[:,19]+[0,.61,0],.54,stitch,'arm',sides=6)
        shell('Palm | bulky seam-welded gauntlet hand',[
            (459,s*162,1,18.9,17.6),(473,s*163,3,20.1,16.3),(491,s*165,5,21.1,13.1),
            (501,s*165,6,18.7,11.5),(507,s*164,7,12.9,8.9),
        ],coating,'hands',power=.77,folds=.95,sides=64)
        for index,(label,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),finger_paths(s))):
            p=guide(path,48)
            t=np.linspace(0,1,len(p))
            width=6.45 if index==4 else 6.32-.31*index
            radius=(width*(1-.32*t)+.43*np.cos(t*7*pi)*(1-t))*np.clip(np.sqrt((1-t)*5.2),.23,1)
            tube(label+' | curved coated finger',p,radius,coating,'hands',sides=14)
            edge=p[4:-3]+np.c_[0*t[4:-3],radius[4:-3]*.87,0*t[4:-3]]
            tube(label+' | bonded finger seam',edge,.39,stitch,'hands',sides=6)


def wellies(blocks,rubber,sole,mud,thread):
    for s in (1,-1):
        rows=[(y,s*x,d,w,r) for y,x,d,w,r in blocks['wellie quarter']['rows']]
        rows.append((875,s*99,19,34,65))
        def shape(rows,y,a):
            grid=section(rows,y,a,.78,.76)
            grid[...,0]+=s*.135*np.maximum(grid[...,1]-2,0)
            return grid
        grid=shape(rows,np.linspace(744,875,95)[:,None],np.arange(98)[None,:]*TAU/98)
        net('Wellie | molded black rubber quarter',grid,rubber,'boots')
        a=np.arange(123)*TAU/123
        tube('Wellie | pulled shaft rim',close(shape(rows,748,a)),.94,thread,'boots',sides=8,closed=True)
        tread_rows=[(861,s*99,17,31,62),(867,s*99,19,34,68),(876,s*99,19,34,67),(882,s*99,18,32.5,64)]
        tread=shape(tread_rows,np.linspace(861,882,20)[:,None],a[None,:])
        net('Wellie | thick lugged ground sole',tread,sole,'boots')
        tube('Wellie | scalloped sole welt',close(tread[3]),.86,thread,'boots',sides=8,closed=True)
        for k in range(23):
            index=k*5%len(a)
            p=tread[13,index]
            ball('Wellie | textured side lug',p,np.array([2.92,3.58,3.6]),mud if k%6==0 else sole,'boots',sides=14)
        for side in (-1,1):
            p=guide([(s*99+side*20+s*8,72,859),(s*98+side*25+s*5,51,855),
                     (s*94+side*26,21,842),(s*92+side*22,-1,806),(s*92+side*26,-6,780)],56)
            tube('Wellie | shaped instep seam',p,.52,thread,'boots',sides=7)


def build(pattern):
    blocks=json.loads(pattern.read_text())['blocks']
    rng=np.random.default_rng(117454)
    canvas=textile('Coverall | scuffed flame-orange work cotton','c6571e',.87,800)
    thread=material('Coverall | rust-orange cotton thread','914527',.87)
    silver=textile('Coverall | worn broad gray reflectors','a9a7a6',.67,727)
    lining=textile('Hood | weathered dark inner facing','38302e',.87,622)
    navy=textile('Base layer | dark navy crew jersey','262939',.89,875)
    fastener=material('Hardware | scuffed snap gray','786e61',.57,.42)
    pad=textile('Coverall | worn charcoal impact patch','433c3b',.87,780)
    gloves=textile('Gauntlet | soot-black protective elastomer','2d2828',.71,634)
    weld=material('Gauntlet | bonded edge','423a38',.81)
    rubber=textile('Wellie | soiled black rubber','302b2a',.70,701)
    lug=material('Wellie | charcoal lug soles','24201f',.82)
    mud=material('Wellie | dry dirt on tread edges','3e332f',.91)
    edge=material('Wellie | streaked molded welt','4e4641',.73)
    torso=upper(blocks,canvas,silver,thread,navy,lining,fastener,rng)
    arms(blocks,canvas,silver,thread,rng)
    trousers(blocks,torso,canvas,silver,pad,thread,fastener,rng)
    gauntlets(blocks,gloves,weld,rng)
    wellies(blocks,rubber,lug,mud,edge)
    return torso
