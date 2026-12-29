"""RF012B's original facial anatomy, black bob and round dark spectacles."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, guide, linear, material, net, paint, spline, surface, tube


SKULL=[
    (39,5,-12,12),(47,27,-11,30),(64,34,-10,37),(77,36.1,-9,42),
    (88,35.8,-8,41),(98,35.2,-8,40),(110,35.4,-9,42),(122,33.4,-10,41),
    (133,29.6,-10,40),(142,23.1,-8,38),(149,13.7,-8,31),(152,3.1,-9,19),
]
EYES_X=17.28
EYES_Y=96.15


def smooth(a,b,v):
    t=np.clip((v-a)/(b-a),0,1)
    return t*t*(3-2*t)


def relief(x,y,co):
    u=np.abs(x)
    facing=np.maximum(co,0)**.78
    _,center,radius=np.moveaxis(spline(SKULL,y),-1,0)

    def zone(cx,cy,w,h):
        return facing*np.exp(-((u-cx)/w)**2-((y-cy)/h)**2)

    d=center+radius*co
    d+=2.57*zone(15.8,86.3,12.5,5.4)-3.18*zone(17.9,95.5,10.9,5.4)
    d+=1.67*zone(18.1,101.4,10.6,3.1)+5.11*zone(26.2,108,13.3,10.6)
    d-=2.0*zone(29,127,10.3,10.4)
    d+=8.1*zone(0,105.2,5.3,13.9)+10.5*zone(0,113,6.2,4.91)
    d+=4.2*zone(6.2,114.0,3.26,3.91)-1.56*zone(5.2,116.0,2.2,1.43)
    d+=1.54*zone(2.6,119.7,2.2,4.4)
    d-=1.15*zone(13.3+.31*(y-122),126.7,1.8,8.0)
    center_lip=128.5-.0106*u*u+.35*np.cos(u*.39)
    lips=facing*np.exp(-(u/15.7)**6)
    d+=lips*(2.29*np.exp(-((y-center_lip+1.86)/1.65)**2)+3.25*np.exp(-((y-center_lip-1.98)/2.11)**2))
    d-=lips*1.08*np.exp(-((y-center_lip)/.42)**2)
    d+=4.3*zone(0,140.1,17.3,7.72)
    d-=1.10*zone(0,135.1,12.9,1.81)
    return d


def front(x,y):
    w=spline(SKULL,y)[...,0]
    return relief(x,y,np.sqrt(1-np.clip(x/w,-.999,.999)**2))


def lids(x):
    u=(np.abs(x)-EYES_X)/9.70
    arc=np.maximum(0,1-u*u)**.68
    mid=EYES_Y-.67*u
    return mid-2.72*arc,mid+2.30*arc


def pigment(photo,x,y):
    u=np.clip(665.5+x/.149,0,photo.shape[1]-1.001)
    v=np.clip(438.0+(y-EYES_Y)/.130,0,photo.shape[0]-1.001)
    a,b=u.astype(int),v.astype(int)
    u,v=(u-a)[...,None],(v-b)[...,None]
    return .88*linear((photo[b,a]*(1-u)+photo[b,a+1]*u)*(1-v)+(photo[b+1,a]*(1-u)+photo[b+1,a+1]*u)*v)


def face(photo,skin):
    y=np.linspace(39,152,378)[:,None]
    a=np.arange(459)[None,:]*TAU/459
    co=np.cos(a)
    x=spline(SKULL,y)[...,0]*np.sin(a)
    h=y+0*x
    d=relief(x,h,co)+.039*np.sin(8.7*x+.91*h)*np.cos(2.98*x-7.28*h)*smooth(.36,.84,co)
    top,bottom=lids(x)
    opening=(h>top)&(h<bottom)&(co>.58)
    rows,cols=x.shape
    faces=[]
    for i in range(rows-1):
        for j in range(cols):
            k=(j+1)%cols
            if not (opening[i,j] and opening[i,k] and opening[i+1,j] and opening[i+1,k]):
                faces.append((i*cols+j,i*cols+k,(i+1)*cols+k,(i+1)*cols+j))
    faces.extend([tuple(range(cols)),tuple(range((rows-1)*cols,rows*cols))])
    skull=surface('RF012B | individual orbital and jaw planes',np.stack([x,d,h],-1),faces,skin,'head')
    tint=np.asarray(skin.diffuse_color[:3])*(.79+.16*co+.049*np.sin(.13*h+.58*x))[...,None]
    weight=smooth(.22,.74,co)*smooth(55,68,h)*smooth(154,146,h)
    paint(skull,tint+(pigment(photo,x,h)-tint)*weight[...,None],8,143)
    skull['surfaceProfile']='skin pores'

    globe=material('Eye | wet umber iris and sclera','bc9c83',.26,coat=.22)
    lash=material('Brow | short dark lash line','33211f',.69)
    wet=material('Skin | warm eyelid margins','965a47',.48)
    for s in (1,-1):
        t=np.linspace(-1,1,94)[None,:]
        v=np.linspace(0,1,27)[:,None]
        x=s*(EYES_X+9.91*t)
        lo,hi=lids(x)
        x,y=np.broadcast_arrays(x,lo+(hi-lo)*v)
        d=front(x,y)+.52+2.06*np.maximum(0,1-t*t)**.65*np.sin(pi*v)**.72
        d+=.83*np.exp(-((abs(x)-EYES_X)/3.35)**2-((y-EYES_Y)/3.64)**2)
        eye=net('Sclera and layered brown iris',np.stack((x,d,y),-1),globe,'head',wrap=False)
        paint(eye,pigment(photo,x+(.05 if s==1 else -.19),y+.16),484 if s==1 else 591,143,wrap=False)
        t=np.linspace(-1,1,51)
        x=s*(EYES_X+9.89*t)
        for y,mat,r in zip(lids(x),(lash,wet),(.23,.16)):
            tube('Eye | eyelid rim',np.c_[x,front(x,y)+.53,y],.095+r*(1-t*t),mat,'head',sides=7)


def neck(photo,skin):
    rows=[(127,20,-10,23),(140,23,-8,27),(150,24,-7,27),(160,25,-7,29),
          (173,28,-6,30),(189,37,-8,36),(205,52,-10,41),(218,62,-9,45)]
    y=np.linspace(127,218,86)[:,None]
    a=np.arange(139)[None,:]*TAU/139
    w,center,depth=np.moveaxis(spline(rows,y),-1,0)
    co=np.cos(a)
    x=w*np.sin(a)
    h=y+0*x
    d=center+depth*co+3.49*np.maximum(co,0)**2*np.exp(-((h-147)/7.25)**2-(x/11.3)**2)
    d+=1.77*np.exp(-((np.abs(x)-(.37*(h-151)+6.6))/3.19)**2-((h-168)/22.3)**2)*np.maximum(co,0)
    neck=net('RF012B | neck and clavicle transition',np.stack((x,d,h),-1),skin,'neck')
    base=np.asarray(skin.diffuse_color[:3])*(.77+.15*co+.034*np.sin(.19*h+.38*x))[...,None]
    mix=.72*smooth(.28,.83,co)*smooth(140,156,h)*smooth(212,196,h)
    paint(neck,base+(pigment(photo,np.clip(x,-28,28),np.clip(149+(h-149)*.84,143,197))-base)*mix[...,None],696,143)
    neck['surfaceProfile']='skin pores'
    inner=material('Skin | inner ear shadow','8c5b47',.66)
    for s in (1,-1):
        ball('Ear | individual pinna',(s*34.6,-.9,114.2),np.array([5.57,8.32,11.69]),skin,'head',sides=34)
        ball('Ear | concha',(s*37.5,5.5,114.23),np.array([1.97,1.32,4.45]),inner,'head',sides=20)
        t=np.linspace(-1.37,1.38,52)
        tube('Ear | naturally contoured helix',np.c_[s*(35.1+3.88*np.cos(t)),6.3+1.24*np.cos(t),
             114.0+9.68*np.sin(t)],.77,skin,'head',sides=7)
        ball('Ear | earlobe',(s*35.5,4.1,123.2),np.array([2.8,2.45,3.53]),skin,'head',sides=22)


def bob():
    rng=np.random.default_rng(121212)
    shades=[material('Hair | bob shade '+str(i+1),color,.83) for i,color in enumerate(
        ('201918','2c211e','3c2c27','514036','654f41'))]
    rows=[(42,11,-16,18),(49,28,-17,33),(61,43,-17,43),(76,53,-16,51),
          (90,57,-16,56),(104,61,-16,59),(120,63,-17,59),(135,60,-17,57),
          (147,52,-16,48),(155,41,-14,41),(160,20,-14,28)]

    def lock(t,a,detail=True):
        co=np.cos(a)
        open_face=smooth(.10,.92,co)
        end=157-96*open_face+.9*np.sin(3*a)
        y=42+(end-42)*t
        width,center,deep=np.moveaxis(spline(rows,y),-1,0)
        push=.58+smooth(.55,.94,t)
        coil=push*(1.58*np.cos(14*a+.16*y)+1.06*np.sin(21*a-.20*y)) if detail else 0
        # Behind the temples the cut moves toward the ears instead of crossing the lenses.
        d=center+(deep+coil)*co-12.1*smooth(.36,.67,co)*smooth(.93,.66,co)*smooth(.52,1,t)
        return np.stack(np.broadcast_arrays((width+coil)*np.sin(a),d,y+.41*coil),-1)

    a=np.arange(195)[None,:]*TAU/195
    grid=lock(np.linspace(.01,1,153)[:,None],a)
    ob=net('Hair | individual chin-length bob foundation',grid,shades[0],'head',caps=False)
    x,d,y=np.moveaxis(grid,-1,0)
    value=.85+.17*np.cos(.71*x+.11*y)*np.cos(.24*d-.19*y)+.055*np.sin(2.3*x+2.8*d)
    value+=rng.uniform(0,.16,x.shape)
    paint(ob,value[...,None]*np.asarray(shades[0].diffuse_color[:3]),8,816)
    ob['surfaceProfile']='bob hair'
    edge=grid[-1]
    q=a.ravel()
    inner=np.c_[34*np.sin(q),35*np.cos(q)-12,edge[:,2]-3.3]
    lining=np.linspace(0,1,29)[:,None,None]*inner + np.linspace(1,0,29)[:,None,None]*edge
    net('Hair | shaded tucked-under bob ends',lining,shades[0],'head',caps=False)
    for k in range(405):
        a=rng.uniform(.71,TAU-.71)
        end=rng.uniform(.86,1)
        t=np.linspace(rng.uniform(.24,.56),end,39)
        s=1 if np.sin(a)>0 else -1
        angle=a+s*.20*(t-.46)+.045*np.sin(17*t+.61*k)
        path=lock(t,angle)
        path+=np.c_[.92*np.sin(angle),.97*np.cos(angle),.33*np.sin(16*t)]
        taper=.68+.42*np.sin(np.linspace(0,pi,len(t)))
        tube('Hair | swept satin bob filaments',path,rng.uniform(.16,.45)*taper,
             shades[rng.choice(len(shades),p=[.25,.28,.27,.16,.04])],'head',sides=5)


def glasses():
    acetate=material('Glasses | black tortoiseshell acetate','2a2020',.41,.02,coat=.19)
    hinge=material('Metal | tiny bronze frame hinges','977954',.52,.55)
    lens=material('Lens | clear polycarbonate spectacle','e1ddd1',.13,coat=.22)
    lens.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.075
    lens.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.83
    lens.surface_render_method='DITHERED'
    t=np.linspace(0,TAU,104)
    for s in (1,-1):
        xx=14.45*np.sign(np.cos(t))*np.abs(np.cos(t))**.82
        y=97.3+11.32*np.sign(np.sin(t))*np.abs(np.sin(t))**.86-.045*xx
        x=s*(17.75+xx)
        d=39.20-.0069*x*x+.041*(y-97.3)
        p=np.c_[x,d,y]
        tube('Glasses | full rounded optic rim',p,.93,acetate,'head',sides=9,closed=True)
        thin=surface('Glasses | clear studio lens',p-[0,.39,0],[tuple(range(len(p)-1))],lens,'head')
        thin['studioOnly']=True
        thin.visible_shadow=False
        temple=guide([(s*30.9,33.2,94),(s*35.8,23.4,94.4),(s*37.1,10,95.9),
                      (s*37.7,-1.4,100.5),(s*35.3,-7,110)],36)
        tube('Glasses | fitted temple arm',temple,np.linspace(.91,.74,len(temple)),acetate,'head',sides=8)
        ball('Glasses | hinge cap',(s*31.8,32.5,94.0),np.array([1.10,.86,1.16]),hinge,'head',sides=16)
        ball('Glasses | discreet nose pad',(s*5.7,39.4,100.8),np.array([1.24,1.59,2.02]),acetate,'head',sides=18)
    bridge=guide([(-4.71,39.4,94.5),(-2.45,40.5,92.91),(0,41.2,92.6),(2.45,40.5,92.91),(4.71,39.4,94.5)],44)
    tube('Glasses | shallow bridge',bridge,.90,acetate,'head',sides=9)


def build(folder,skin):
    photo=oiio.ImageBuf(str(folder/'portrait-albedo.png')).get_pixels(oiio.FLOAT)[...,:3]
    face(photo,skin)
    neck(photo,skin)
    bob()
    glasses()
