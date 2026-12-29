"""Fit the orange coverall, reinforced gauntlets and lugged wellies to RF011A."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, surface, tube


def digits(side):
    return [np.asarray([(side*x,d,y) for x,d,y in path]) for path in (
        [(133,14,488),(131,20,503),(129,28,514),(132,37,518)],
        [(140,9,492),(139,16,508),(137,25,521),(138,34,526)],
        [(148,3,490),(147,11,505),(145,21,516),(145,31,523)],
        [(154,-2,485),(155,5,497),(153,15,507),(151,24,512)],
        [(128,8,468),(122,15,480),(121,25,490),(124,33,496)],
    )]


def textile(name,color,roughness,scale):
    mat=material(name,color,roughness)
    nodes=mat.node_tree.nodes
    weave=nodes.new('ShaderNodeTexNoise')
    weave.inputs['Scale'].default_value=scale
    weave.inputs['Detail'].default_value=2.5
    coordinate=nodes.new('ShaderNodeTexCoord')
    bump=nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.26
    bump.inputs['Distance'].default_value=.00077
    mat.node_tree.links.new(coordinate.outputs['Object'],weave.inputs['Vector'])
    mat.node_tree.links.new(weave.outputs['Fac'],bump.inputs['Height'])
    mat.node_tree.links.new(bump.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
    return mat


def pigment(ob,grid,cloth,swatch,rng,wrap=True,dirt=1):
    x,d,y=np.moveaxis(grid,-1,0)
    x=abs(x)
    twill=.051*np.cos(3.1*y+2.76*x-.78*d)+.032*np.cos(2.02*y-2.17*x+.89*d)
    stress=.062*np.sin(.126*y+.102*x)*np.cos(.095*d-.14*y)
    soil=np.clip(.22*np.sin(y*.152+d*.061)*np.cos(x*.109+.092*d)
                +.17*np.sin(.32*y-.221*x)*np.sin(.20*d-.08*x),0,.33)
    factor=1+twill+stress-dirt*soil+rng.normal(0,.029,x.shape)
    paint(ob,factor[...,None]*np.asarray(cloth.diffuse_color[:3]),*swatch,wrap=wrap)
    ob['surfaceProfile']='workwear twill'


def closed(points):
    return np.r_[points,points[:1]]


def border(grid):
    return np.concatenate((grid[0],grid[1:,-1],grid[-1,-2::-1],grid[-2:0:-1,0],grid[:1,0]))


def band(name,y,a,shape,material,part,seam):
    angle=np.asarray(a)[None,:]
    grid=shape(np.asarray(y)[:,None],angle)
    wrap=abs(np.ptp(angle)-TAU)<.07
    net(name,grid,material,part,wrap=wrap,caps=False)
    for edge in (grid[0],grid[-1]):
        tube(name+' | stitch',closed(edge) if wrap else edge,.33,seam,part,sides=5,closed=wrap)


def body_point(rows,y,a,lift=0):
    x,d,h=np.moveaxis(section(rows,y,a,.92,0),-1,0)
    waist=np.exp(-((y-357)/49)**2)
    ripple=(.90*np.sin(.16*y+8*a)+1.09*np.cos(9*a-.072*y)+.71*np.cos(5*a+.032*y))*(.45+1.64*waist)
    return np.stack((x+(lift+ripple)*np.sin(a),d+(lift+ripple)*np.cos(a),h+.29*ripple),-1)


def projected_front(rows,x,y,lift=0):
    width=spline(rows,y)[...,2]
    a=np.arcsin(np.clip(np.sign(x)*abs(x/width)**(1/.92),-.999,.999))
    return body_point(rows,y,a,lift)


def folded_hood(cloth,binding,lining,silver,shape,rows):
    # The attached hood is dragged backward below the collar with a broad
    # rolled edge and a seam down its shaped center gusset.
    t=np.linspace(0,1,101)[:,None]
    a=np.linspace(-1,1,125)[None,:]
    x=(26+42*np.sin(pi*t*.73))*a
    y=171+(90-31*abs(a)**1.87)*t + 4.1*np.sin(2*pi*t)*np.cos(a*pi/2)
    gather=-29-(28+17*np.cos(a*pi*.5))*np.sin(pi*t*.78)-8*abs(a)*t-5*t**2
    fit_y=np.maximum(177,y)
    body_width=spline(rows,fit_y)[...,2]
    theta=pi-np.arcsin(np.clip(np.sign(x)*abs(x/body_width)**(1/.92),-.999,.999))
    back=shape(fit_y,theta,1.41)[...,1]-(3.5+9.8*np.sin(pi*t*.85))*(1-.56*abs(a))
    blend=np.clip(t/.35,0,1)
    blend=blend*blend*(3-2*blend)
    d=gather+blend*(np.minimum(gather,back)-gather)
    y=y+1.7*np.sin(14*a-16*t)*np.sin(pi*t)
    d=d+2.8*np.cos(19*a+8*t)*np.sin(pi*t)*np.abs(a)**.59
    grid=np.stack(np.broadcast_arrays(x,d,y),-1)
    net('Hood | folded three-piece outer shell',grid,cloth,'body',wrap=False)
    net('Hood | turned charcoal lining',grid+[0,2.4,1.5],lining,'body',wrap=False)
    for column in (0,-1,62):
        tube('Hood | flat felled seam',grid[:,column]+[0,-.72,0],.48,binding,'body',sides=7)
    tube('Hood | rolled outer lip',grid[-1]-[0,.78,0],1.79,cloth,'body',sides=9)
    for s in (1,-1):
        t=np.linspace(0,1,71)[:,None]
        u=np.linspace(-1,1,32)[None,:]
        points=guide([(s*31,-27,158),(s*35,-12,163),(s*33,4,168),(s*28,22,177),
                      (s*17,34,191),(s*5,39,212)],71)
        fabric_width=4.2+6.8*np.sin(t*pi)**.73
        width_shift=u*fabric_width
        fold=np.stack(np.broadcast_arrays(points[:,0,None]+s*.74*width_shift,
            points[:,1,None]+1.40*np.cos(u*pi*.75)+.24*width_shift,
            points[:,2,None]+.60*width_shift),-1)
        net('Hood | jaw-height folded collar wing',fold,cloth,'body',wrap=False)
        shade=fold.copy()
        shade[...,1] -= 1.26
        net('Hood | charcoal underside of raised collar',shade,lining,'body',wrap=False)
        tube('Hood | rolled raised collar edge',fold[:,0]+[0,.51,0],1.04,cloth,'body',sides=9)
        tube('Hood | collar edge stitch',fold[:,2]+[0,.44,.72],.39,binding,'body',sides=6)
    band('Coverall | silver back panel strip',np.linspace(282,302,10),np.linspace(pi*.67,pi*1.33,108),
         lambda y,a:shape(y,a,1.44),silver,'body',binding)


def upper(blocks,cloth,thread,lining,silver,teeth,rng):
    rows=blocks['zip coverall body']['rows']
    y=np.linspace(rows[0][0],393,222)[:,None]
    opening=.84*(1-np.clip((y-177)/39,0,1))**.88
    a=opening+(TAU-2*opening)*np.linspace(0,1,141)[None,:]
    grid=body_point(rows,y,a)
    body=net('Coverall | zip-front torso',grid,cloth,'body',wrap=False)
    pigment(body,grid,cloth,(8,546),rng,wrap=False)
    for edge in (grid[:,0],grid[:,-1]):
        tube('Coverall | zip facing topstitch',edge+[0,.81,0],.52,thread,'body',sides=7)
    y=np.linspace(216,411,127)
    teeth_line=projected_front(rows,0*y,y,1.55)
    tube('Coverall | concealed zipper seam',teeth_line,.88,thread,'body',sides=8)
    for p in teeth_line[::4]:
        tube('Coverall | recessed brass zipper tooth',np.stack((p+[-.91,.1,0],p+[.91,.1,0])),
             .30,teeth,'body',sides=5)
    ball('Coverall | zipper pull',teeth_line[3]+[0,1.5,.8],np.array([1.6,1.0,4.5]),teeth,'body',sides=16)
    folded_hood(cloth,thread,lining,silver,lambda y,a,lift:body_point(rows,y,a,lift),rows)
    return rows


def sleeves(blocks,cloth,thread,silver,rng):
    rows=blocks['shaped coverall sleeve']['rows']
    for s in (1,-1):
        def shape(y,a,lift=0):
            x,d,h=np.moveaxis(section(rows,y,a,.91,0),-1,0)
            elbow=np.exp(-((y-341)/47)**2)
            fold=(2.3+3.9*elbow)*(.56*np.cos(.179*y+5.1*a)+.31*np.sin(.116*y-8.3*a))
            fold+=1.38*np.cos(.090*y-7*a)
            return np.stack((s*(x+(lift+fold)*np.sin(a)),d+(lift+fold)*np.cos(a),h+.46*fold),-1)
        grid=shape(np.linspace(195,393,125)[:,None],np.arange(119)[None,:]*TAU/119)
        obj=net('Coverall | articulated raglan sleeve',grid,cloth,'arm')
        pigment(obj,grid,cloth,(181,546),rng)
        angles=np.arange(108)*TAU/108
        band('Coverall | upper-arm silver strip',np.linspace(285,305,11),angles,lambda y,a:shape(y,a,1.37),
             silver,'arm',thread)
        seam_y=np.linspace(209,395,112)
        outer=shape(seam_y,0*seam_y+1.60,.59)
        tube('Coverall | outer sleeve seam',outer,.40,thread,'arm',sides=6)


def lower(blocks,torso_rows,cloth,thread,silver,knee,lining,rng):
    rows = [(377,36,-8,31,49),(400,40,-8,39,51),*blocks['cargo coverall leg']['rows']]
    for s in (1,-1):
        def shape(y,a,lift=0):
            bulge=1.0+3.1*np.exp(-((y-617)/84)**2)+2.7*np.exp(-((y-728)/31)**2)
            fold=bulge*(.56*np.cos(8*a+.12*y)+.40*np.sin(6*a-.083*y))+.72*np.sin(12*a-.037*y)
            x,d,h=np.moveaxis(section(rows,y,a,.89,0),-1,0)
            # Open the two legs below the crotch, with a common waist above it.
            phi=np.interp(a%TAU,[0,pi/2,pi,4*pi/3,5*pi/3,TAU],[.52,pi/2,pi-.52,pi,0,.52])
            torso_x,torso_d,_=np.moveaxis(body_point(torso_rows,np.minimum(y,461),phi),-1,0)
            _,middle,_,radius=np.moveaxis(spline(torso_rows,np.minimum(y,461)),-1,0)
            split=(a%TAU>=4*pi/3)&(a%TAU<=5*pi/3)
            torso_x=np.where(split,0,torso_x)
            torso_d=np.where(split,middle+radius*np.interp(a%TAU,[4*pi/3,5*pi/3],[-1,1]),torso_d)
            t=np.clip((y-419)/70,0,1)
            t=t*t*(3-2*t)
            x=torso_x+(x-torso_x)*t
            d=torso_d+(d-torso_d)*t
            return np.stack((s*(x+(lift+fold*t)*np.sin(a)),d+(lift+fold*t)*np.cos(a),h+.24*t*fold),-1)
        yy=np.linspace(392,742,179)[:,None]
        a=np.arange(144)[None,:]*TAU/144
        grid=shape(yy,a)
        obj=net('Coverall | continuous cargo trouser leg',grid,cloth,'legs')
        pigment(obj,grid,cloth,(324,546),rng,dirt=1.30)
        seam=shape(np.linspace(411,738,130),pi/2,.67)
        tube('Coverall | double-needle outseam',seam,.49,thread,'legs',sides=7)
        tube('Coverall | outer fell line',seam+[s*.30,1.29,0],.30,thread,'legs',sides=6)

        y=np.linspace(565,686,83)[:,None]
        t=np.linspace(-1,1,63)[None,:]
        spread=.87-.07*np.cos(3*np.pi*np.clip((y-565)/121,0,1))
        a=t*spread
        armor=shape(y,a,1.62)
        pad=net('Coverall | contoured reinforced knee patch',armor,knee,'legs',wrap=False)
        pigment(pad,armor,knee,(482,546),rng,wrap=False,dirt=1.44)
        tube('Coverall | knee patch enclosing stitches',border(armor),.54,thread,'legs',closed=True,sides=7)

        for name,center,height,span,width,color in (
            ('Thigh cargo bellows',.93,448,88,.48,cloth),('Welted rear patch pocket',pi,407,66,.51,cloth),
        ):
            v=np.linspace(0,1,47)[:,None]
            u=np.linspace(-1,1,49)[None,:]
            y=height+span*v+6.6*u*u*np.sin(pi*v*.66)
            a=center+width*u*(.95+.06*np.sin(pi*v))
            gust=1.42+4.8*(1-u*u)*np.sin(pi*v*.91)
            panel=shape(y,a,gust)
            net('Coverall | '+name,panel,color,'legs',wrap=False)
            tube('Coverall | '+name+' edge',border(panel),.56,thread,'legs',sides=7,closed=True)
            flap=shape(height+np.linspace(-3,20,22)[:,None]+2.9*u*u,center+(width+.015)*u,6.28)
            net('Coverall | '+name+' flap',flap,cloth,'legs',wrap=False)
            tube('Coverall | cargo flap topstitch',border(flap),.42,thread,'legs',sides=6,closed=True)

        band('Coverall | lower-leg silver strip',np.linspace(703,723,11),np.arange(110)*TAU/110,
             lambda y,a:shape(y,a,1.51),silver,'legs',thread)
        trim=shape(np.linspace(734,742,12)[:,None],np.arange(88)[None,:]*TAU/88,1.26)
        net('Coverall | gathered boot opening',trim,cloth,'legs',caps=False)
        tube('Coverall | folded trouser bottom',closed(trim[-1]),.75,thread,'legs',sides=7,closed=True)


def gloves(blocks,glove,lining,thread):
    for s in (1,-1):
        rows=[(y,s*x,d,w+(2.8 if y<401 else 0),r+(2.8 if y<401 else 0))
              for y,x,d,w,r in blocks['gauntlet cuff']['rows']]
        shell('Gauntlet | heavy polymer cuff',rows,glove,'arm',power=.83,folds=1.51,sides=69)
        a=np.arange(88)*TAU/88
        cuff=section(rows,387,a,.85,.95)
        tube('Gauntlet | rolled top lip',closed(cuff),1.60,glove,'arm',sides=10,closed=True)
        tube('Gauntlet | dark line below rolled edge',closed(cuff+[0,.40,2.50]),.58,lining,'arm',sides=7,closed=True)
        shell('Palm | welded palm and knuckle casing',[
            (441,s*140,1,17,17),(454,s*140,4,15,14),(471,s*141,5,15,12),
            (485,s*143,6,16,10),(493,s*143,7,13,8),
        ],glove,'hands',power=.75,folds=.82,sides=56)
        for k,(label,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),digits(s))):
            path=guide(path,42)
            t=np.linspace(0,1,len(path))
            width=5.6 if label=='Thumb' else 5.28-.29*k
            radius=width*(1-.34*t)+.30*np.cos(t*8*pi)*(1-.51*t)
            radius*=np.clip(np.sqrt((1-t)*6.5),.24,1)
            tube(label+' | articulated coated fabric finger',path,radius,glove,'hands',sides=13)
            strip=path[4:-3]+np.c_[0*t[4:-3],radius[4:-3]*.72,0*t[4:-3]]
            tube(label+' | sealed side stitching',strip,.42,thread,'hands',sides=6)


def boots(blocks,rubber,sole,welt):
    for s in (1,-1):
        rows=[(y,s*x,d,w,r) for y,x,d,w,r in blocks['rubber boot shaft']['rows'] if y<=825]
        rows.extend([(840,s*88,13,24,38),(850,s*88,18,25,49),(859,s*88,20,28,57),
                     (868,s*88,22,30,61),(873,s*88,22,29,61)])
        shell('Wellie | rubber boot shaft and instep',rows,rubber,'boots',power=.84,folds=1.16,sides=76)
        tread=[(862,s*88,21,29.5,59),(868,s*88,22,31,64),(876,s*88,22,31,63),(880,s*88,21,28.9,61)]
        shell('Wellie | layered lugged outsole',tread,sole,'boots',power=.77,sides=81)
        a=np.linspace(0,TAU,129)
        rim=section(rows,745,a,.85,0)
        tube('Wellie | raised calf seal',rim,.90,welt,'boots',sides=8,closed=True)
        edge=section(tread,870,a,.77,0)
        tube('Wellie | tread welt',edge,.85,welt,'boots',sides=7,closed=True)
        for k in range(17):
            j=8*k%len(edge)
            center=edge[j].copy()
            center[2]=874.7
            ball('Wellie | individual outsole lug',center,np.array([2.6,2.2,3.55]),sole,'boots',sides=13)
        for offset in (-1,1):
            contour=guide([(s*(88+offset*16),65,861),(s*(88+offset*22),42,858),
                           (s*(88+offset*20),10,844),(s*(88+offset*18),-.2,815),
                           (s*(88+offset*19),-1.0,787)],62)
            tube('Wellie | heel and vamp mold seam',contour,.46,welt,'boots',sides=6)


def build(pattern):
    blocks=json.loads(pattern.read_text())['blocks']
    rng=np.random.default_rng(11014)
    orange=textile('Coverall | worn fluorescent orange twill','c75016',.83,790)
    lining=textile('Coverall | charcoal hood lining','32292b',.87,540)
    thread=material('Coverall | sun-faded orange stitching','9e4721',.84)
    silver=textile('Coverall | worn silver retroreflector tape','b7b4b4',.69,620)
    knee=textile('Coverall | soot-gray abrasion textile','494348',.84,770)
    teeth=material('Metal | oxidized closure','786355',.52,.37)
    glove=textile('Gauntlet | charcoal butyl coated fabric','352f31',.69,790)
    glove_thread=material('Gauntlet | cuff and dark sealing thread','252124',.82)
    rubber=textile('Wellie | worn black rubber','322d2d',.66,650)
    sole=material('Wellie | road-darkened sole compound','252020',.78)
    welt=material('Wellie | fretted seam and tread welt','514744',.69)

    torso_rows=upper(blocks,orange,thread,lining,silver,teeth,rng)
    sleeves(blocks,orange,thread,silver,rng)
    lower(blocks,torso_rows,orange,thread,silver,knee,lining,rng)
    gloves(blocks,glove,lining,glove_thread)
    boots(blocks,rubber,sole,welt)
    return torso_rows
