"""Stocky RF011D craniofacial sculpt and a swept, full chevron moustache."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, guide, linear, material, net, paint, spline, surface, tube


CRANIUM=[
    (45,5,-14,12),(50,22,-15,29),(61,37,-14,44),(73,44,-13,49),
    (87,46,-12,51),(97,45,-11,49),(111,47,-10,51),(123,46,-10,51),
    (137,44,-12,52),(148,36,-13,50),(156,27,-14,44),(161.5,15,-13,36),
    (164,4,-11,25),
]
EYE_X=18.3
EYE_Y=97.2


def smooth(a,b,v):
    t=np.clip((v-a)/(b-a),0,1)
    return t*t*(3-2*t)


def planes(x,y,co):
    u=np.abs(x)
    _,center,depth=np.moveaxis(spline(CRANIUM,y),-1,0)
    facing=np.maximum(co,0)**.77

    def zone(cx,cy,w,h):
        return facing*np.exp(-((u-cx)/w)**2-((y-cy)/h)**2)

    d=center+depth*co
    d+=3.9*zone(17,86,15,5.4)-4.6*zone(18,97,11.4,5.2)
    d+=2.01*zone(18,102.6,13,2.79)+6.1*zone(29,110,15.0,11.1)
    d+=2.7*zone(34,128,10.7,15)-2.0*zone(21,130,11,7.2)
    d+=8.9*zone(0,100.3,7,14)+13.9*zone(0,112,7.4,5.7)
    d+=5.65*zone(8.9,115.2,3.5,4.2)-2.18*zone(6.6,116.6,2.34,1.56)
    d+=1.6*zone(0,122,3.9,5)
    d-=1.23*zone(13.6+.29*(y-118),128,1.9,12.4)
    baseline=132.4+.004*u*u+.43*np.cos(u*.42)
    lips=np.exp(-(u/17.5)**6)*facing
    d+=lips*(1.9*np.exp(-((y-baseline+1.85)/1.44)**2)+3.25*np.exp(-((y-baseline-1.8)/2.0)**2))
    d-=.88*lips*np.exp(-((y-baseline)/.51)**2)
    d+=3.8*zone(0,146,20,9.1)
    return d


def frontal(x,y):
    w=spline(CRANIUM,y)[...,0]
    return planes(x,y,np.sqrt(1-np.clip(x/w,-.999,.999)**2))


def lids(x):
    u=(np.abs(x)-EYE_X)/10.4
    arc=np.maximum(0,1-u*u)**.7
    level=EYE_Y-.45*u
    return level-2.78*arc,level+2.36*arc


def albedo(image,x,y):
    # Source photo landmarks: centerline at 647; eye centers about 518 and 774.
    a=np.clip(647+x/.143,0,image.shape[1]-1.001)
    b=np.clip(443+(y-EYE_Y)/.141,0,image.shape[0]-1.001)
    i,j=a.astype(int),b.astype(int)
    u,v=(a-i)[...,None],(b-j)[...,None]
    return .84*linear((image[j,i]*(1-u)+image[j,i+1]*u)*(1-v)+(image[j+1,i]*(1-u)+image[j+1,i+1]*u)*v)


def face(image,skin):
    y=np.linspace(45,164,387)[:,None]
    a=np.arange(461)[None,:]*TAU/461
    co=np.cos(a)
    x=spline(CRANIUM,y)[...,0]*np.sin(a)
    h=y+0*x
    d=planes(x,h,co)+smooth(.18,.68,co)*.029*np.sin(12*h+9.1*x)*np.cos(7.6*x-4.1*h)
    upper,lower=lids(x)
    open_eyes=(h>upper)&(h<lower)&(co>.62)
    rows,cols=x.shape
    faces=[]
    for i in range(rows-1):
        for j in range(cols):
            k=(j+1)%cols
            if not (open_eyes[i,j] and open_eyes[i,k] and open_eyes[i+1,j] and open_eyes[i+1,k]):
                faces.append((i*cols+j,i*cols+k,(i+1)*cols+k,(i+1)*cols+j))
    faces.extend((tuple(range(cols)),tuple(range((rows-1)*cols,rows*cols))))
    head=surface('RF011D | broad cranial and cheek planes',np.stack([x,d,h],-1),faces,skin,'head')
    base=np.asarray(skin.diffuse_color[:3])
    side=base*(.74+.19*co+.034*np.sin(h*.18+x*.77))[...,None]
    mix=smooth(.22,.72,co)*smooth(54,69,h)*smooth(167,157,h)
    paint(head,side+(albedo(image,x,h)-side)*mix[...,None],8,145)
    head['surfaceProfile']='skin pores'

    white=material('Eye | brown iris and warm sclera','b6977f',.26,coat=.20)
    rim=material('Skin | shaded lid margin','754431',.54)
    lashes=material('Brow | dark lash line','2b1c18',.72)
    for s in (1,-1):
        t=np.linspace(-1,1,95)[None,:]
        v=np.linspace(0,1,29)[:,None]
        x=s*(EYE_X+10.52*t)
        top,bottom=lids(x)
        x,y=np.broadcast_arrays(x,top+(bottom-top)*v)
        d=frontal(x,y)+.40+2.32*np.maximum(0,1-t*t)**.64*np.sin(pi*v)**.71
        d+=1.11*np.exp(-((abs(x)-EYE_X)/3.91)**2-((y-EYE_Y)/3.45)**2)
        eye=net('Sclera and espresso iris',np.stack([x,d,y],-1),white,'head',wrap=False)
        paint(eye,albedo(image,x-.17 if s>0 else x-.32,y+.16),484 if s>0 else 590,145,wrap=False)
        t=np.linspace(-1,1,62)
        x=s*(EYE_X+10.43*t)
        for y,mat,r in zip(lids(x),(lashes,rim),(.26,.18)):
            tube('Eye | sculpted lid edge',np.c_[x,frontal(x,y)+.43,y],.14+r*(1-t*t),mat,'head',sides=7)


def neck_and_ears(image,skin):
    rows=[(135,28,-12,30),(147,33,-9,34),(157,35,-8,37),(168,37,-7,39),
          (180,38,-7,38),(192,43,-7,40),(210,64,-9,45),(230,81,-9,50)]
    y=np.linspace(135,230,88)[:,None]
    a=np.arange(150)[None,:]*TAU/150
    w,center,depth=np.moveaxis(spline(rows,y),-1,0)
    co=np.cos(a)
    x=w*np.sin(a)
    h=y+0*x
    roll=smooth(142,155,h)*smooth(181,166,h)*(.57+.43*np.exp(-(x/20)**2))
    d=center+depth*co+4.2*roll*np.maximum(co,0)**2
    neck=net('RF011D | full throat and softened folds',np.stack([x,d,h],-1),skin,'neck')
    core=np.asarray(skin.diffuse_color[:3])*(.69+.14*co+.034*np.sin(.71*x+.11*h))[...,None]
    blend=.89*smooth(.15,.78,co)*smooth(137,159,h)*smooth(222,200,h)
    photo=albedo(image,np.clip(.93*x,-33,33),np.clip(156+.88*(h-156),150,198))
    paint(neck,core+(photo-core)*blend[...,None],707,145)
    neck['surfaceProfile']='skin pores'

    inner=material('Skin | ear concha umber','774932',.68)
    for s in (1,-1):
        ball('Ear | naturally broad pinna',(s*45.0,2.9,115.8),np.array([6.3,9.1,13.1]),skin,'head',sides=36)
        ball('Ear | soft earlobe',(s*46.4,7.3,127.3),np.array([3.3,3.0,3.5]),skin,'head',sides=27)
        ball('Ear | concha hollow',(s*47.5,10.1,115.8),np.array([2.11,1.39,5.1]),inner,'head',sides=24)
        t=np.linspace(-1.40,1.28,54)
        tube('Ear | sculpted outer helix',np.c_[s*(45.3+3.77*np.cos(t)),9.4+1.27*np.cos(t),115.8+10.9*np.sin(t)],
             .76+.32*np.cos(t)**2,skin,'head',sides=8)
        p=guide([(s*45.0,10.9,110.6),(s*46.3,11.2,115.1),(s*45.8,10.6,119.8)],20)
        tube('Ear | tragus',p,.66,skin,'head',sides=7)


def chevron():
    mats=[material('Hair | moustache '+str(i),color,.84) for i,color in enumerate(
        ('201716','281b19','352620','45332b','574239'))]
    x=np.linspace(-27.4,27.4,192)[None,:]
    t=np.linspace(0,1,44)[:,None]
    u=np.abs(x)
    envelope=np.sqrt(np.maximum(.002,1-(u/27.5)**2.15))
    top=118.8+.0109*u*u+.8*np.exp(-(u/2.7)**2)+.32*np.sin(1.17*x)
    y=top+t*12.6*envelope
    x,y=np.broadcast_arrays(x,y)
    ridges=.30*np.cos(2.0*x+1.6*y)+.14*np.cos(x*3.98-y*2.8)
    edge_roll=np.sin(pi*t)**.60
    relief=.12+(3.85*envelope+ridges)*edge_roll
    d=frontal(x,y)+relief
    net('Moustache | full chevron filament bed',np.stack([x,d,y],-1),mats[0],'head',wrap=False)

    rng=np.random.default_rng(5144)
    sections=[[] for _ in mats]
    for _ in range(4590):
        x0=rng.uniform(-26.7,26.7)
        u0=abs(x0)
        t0=rng.uniform(0,.93)
        env=np.sqrt(1-(u0/27.5)**2.15)
        y0=118.8+.0109*u0*u0+.8*np.exp(-(u0/2.7)**2)+t0*12.6*env
        length=rng.uniform(1.3,4.7)*env
        sweep=np.sign(x0)*length*(.22+.34*u0/27)
        line=[(x0,y0,-.04),(x0+sweep*.39,y0+length*.48,.44),(x0+sweep,y0+length,.12)]
        strand=[]
        for x1,y1,stray in line:
            h=frontal(x1,y1)+.14+3.89*np.sin(pi*t0)**.60*env+stray
            strand.append((x1,h,y1))
        sections[rng.choice(len(mats),p=[.34,.29,.22,.12,.03])].append(strand)
    for i,(mat,hairs) in enumerate(zip(mats,sections)):
        vertices=[];faces=[]
        for hair in hairs:
            at=len(vertices)
            width=rng.uniform(.078,.17)
            for k,(x,d,y) in enumerate(hair):
                r=width*(1-.36*k)
                vertices.extend([(x-r,d,y),(x+r,d,y),(x,d+r,y)])
            for k in (0,1):
                row=at+k*3
                faces.extend((row+j,row+(j+1)%3,row+3+(j+1)%3,row+3+j) for j in range(3))
        surface('Moustache | combed filament bundle '+str(i+1),vertices,faces,mat,'head')


def hair():
    shades=[material('Hair | soft wave '+str(i),color,.83) for i,color in enumerate(
        ('211918','2d2220','3e302c','55443d'))]
    rng=np.random.default_rng(111401)

    def volume(t,a):
        cosine=np.cos(a)
        front=smooth(-.52,.95,cosine)
        y=53+(94-73*front)*t
        w,center,depth=np.moveaxis(spline(CRANIUM,y),-1,0)
        fade=.36+.63*np.sin(pi*t)
        wave=fade*(.96*np.sin(13*a+15.4*t)+.72*np.cos(20*a-9.1*t))
        pile=1.84+wave+1.87*np.maximum(0,-cosine)
        d=center+(depth+pile)*cosine
        x=(w+pile)*np.sin(a)
        return np.stack(np.broadcast_arrays(x,d,y+.38*wave),-1)

    grid=volume(np.linspace(.006,1,112)[:,None],np.arange(153)[None,:]*TAU/153)
    mass=net('Hair | short swept occipital mass',grid,shades[0],'head',caps=False)
    x,d,y=np.moveaxis(grid,-1,0)
    streak=.83+.26*np.cos(1.16*x+.41*y)*np.sin(.17*d-.83*y)+rng.uniform(0,.09,x.shape)
    paint(mass,streak[...,None]*np.asarray(shades[0].diffuse_color[:3]),8,806)
    mass['surfaceProfile']='wavy hair'
    for i in range(291):
        a=rng.uniform(.86,TAU-.86)
        t=np.linspace(rng.uniform(.42,.78),rng.uniform(.88,1),31)
        sweep=rng.uniform(.13,.36)*(-1 if np.sin(a)>0 else 1)
        phi=a+sweep*np.sin(t*pi)+.041*np.cos(25*t+.4*i)
        path=volume(t,phi)
        path+=np.c_[.87*np.sin(phi),.91*np.cos(phi),.38*np.sin(t*18)]
        radius=rng.uniform(.19,.55)*(.57+.51*np.sin(np.linspace(0,pi,len(t))))
        tube('Hair | laid wave bundle',path,radius,shades[rng.choice(4,p=[.27,.34,.29,.10])],'head',sides=5)


def build(folder,skin):
    image=oiio.ImageBuf(str(folder/'portrait-albedo.png')).get_pixels(oiio.FLOAT)[...,:3]
    face(image,skin)
    neck_and_ears(image,skin)
    hair()
    chevron()
