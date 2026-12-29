"""Lacquer's wet eyes, ears, moustache and jaw-bound dentition."""
import numpy as np

from kit import Grid, orient, torus, tube
from .cut import mix, dye
from .lacquer_face import X, Y, Z, depth, eye_motion, lids, lips, space
from .sal import fade, g


def eye(q):
    u,v=np.meshgrid(np.linspace(0,1,49),np.linspace(0,1,23))
    x=q*(49+87*u)
    high,low=lids(x)
    y=high+(low-high)*v
    bow=np.sin(np.pi*u)*np.sin(np.pi*v)
    cover=fade(u,.19,.0)+fade(u,.78,1.)
    d=depth(x,y)+1.7+3.19*cover-8.6*bow
    grid=Grid('Leon eye '+str(q),space(x,y,d),bones='face',section='face',crease=145,
              attrs=dict(x=x,y=y,bow=bow),density=1.7)
    blink,spread=eye_motion(x,y)
    grid.morph('Blink',np.stack((x*0,-blink*Y,-(.95+.052*blink)*Z*bow),axis=-1))
    grid.morph('Focus',np.stack([x*0,-.41*blink*Y,x*0],-1))
    grid.morph('Surprise',np.stack([x*0,6*spread*Y,x*0],-1))
    grid.morph('Look',np.stack([q*(3*spread+4.8*bow)*X,2*spread*Y,x*0],-1))
    return orient(grid)


def ocular_paint(ref,t):
    x,y,bow=[t.get(k) for k in ('x','y','bow')]
    d=y-(451+.8*np.sign(x))
    iris=np.sqrt(((abs(x)-92+1.1*np.sign(x))/20)**2+(d/19.8)**2)
    rim=fade(iris,1.02,.92)
    pupils=fade(iris,.41,.32)
    base=ref(414+x,y)
    eye_white=np.array([.649,.575,.492])
    base=mix(base,eye_white,.35*bow*(1-rim))
    boundary=fade(bow,.28,.07)
    base=mix(base,np.array([.239,.150,.113]),boundary*.90)
    threads=(np.sin(x*.76+y*.58)+np.sin(x*.22-y*.81))*.07
    cornea=np.array([.285,.148,.085])*(.62+.46*bow+threads)[...,None]
    base=mix(base,cornea,rim*.63)
    base=mix(base,np.array([.023,.012,.013]),pupils*.91)
    catch=g(abs(x)-89+1*np.sign(x),2.55)*g(d+4.3,1.6)*rim*.58
    return mix(base,np.array([.82,.75,.67]),catch)


def eyes(add):
    for i,q in enumerate((-1,1)):
        add(eye(q),(1530+i*249,543,231,468),ocular_paint)


def ear(q):
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,52),np.linspace(0,1,33))
    v=np.minimum(1,r/.83)
    u,w=np.sin(a)*v,np.cos(a)*v
    x=176+32*u+6*w-9*g(v-.5,.26)
    y=510+94*w-8*u
    d=1210+66*u-29*w+13*g(v-.44,.28)
    root=fade(r,.83,1)
    x+=(162-x)*root
    y+=(510+38*w-y)*root
    d+=(1211+30*u-d)*root
    return orient(Grid('Leon ear '+str(q),space(q*x,y,d),wrap=True,section='face',bones='face',
                       attrs=dict(x=x,y=y,d=d,a=a,r=v),crease=145))


def ear_paint(ref,t):
    d,y,r=[t.get(k) for k in ('d','y','r')]
    x=1214+.86*(d-1210)
    y=np.minimum(y,597)
    forward=ref(np.clip(x,1163,1280),np.clip(y,425,596))
    base=ref(1179+18*np.sin(y*.012),523+25*np.sin(d*.029))
    return mix(forward,base,fade(r,.88,1)*.45)


def ears(add):
    for i,q in enumerate((-1,1)):
        add(ear(q),(1530,7+266*i,493,247),ear_paint)


def teeth(f):
    for lower in (False,True):
        for i in range(-5,6):
            x=(i+.15*lower)*17.3+.7*np.sin(i*2.3)
            a,v=np.meshgrid(np.linspace(-np.pi,np.pi,14),np.linspace(0,1,10))
            top,bottom=lips(x)
            edge=abs(i)/5
            tip=bottom-1.1+2*edge if lower else top+5-4.7*edge
            root=bottom+24 if lower else top-24
            y=root+(tip-root)*v
            r=(8.7+.8*np.cos(1.3*i)-2.1*edge**3)*(1-.23*v)
            xx=x+r*np.sin(a)
            d=depth(xx,y)+18+10*lower-6.1*np.cos(a)*(1+.31*np.sin(v*np.pi))+9*edge**2

            def paint(t):
                shade=.73+.23*fade(t.v,.03,.85)+.04*np.cos(21*t.u)**2
                return shade[...,None]*np.array([.757,.690,.596])
            tooth=Grid('Leon tooth',space(xx,y,d),wrap=True,section='face',bones='jaw' if lower else 'face',
                       paint=paint,crease=105,density=1.35)
            if lower:
                tooth.morph('Shout',np.broadcast_to([0,.0034,.0011],tooth.P.shape))
            f.add(tooth)
    a,v=np.meshgrid(np.linspace(-np.pi,np.pi,27),np.linspace(0,1,14))
    xx=74*np.sin(np.pi*v)**.64*np.sin(a)
    p=space(xx,668+12*np.cos(a),943+129*v)
    f.add(Grid('Leon tongue',p,wrap=True,section='face',bones='jaw',paint=dye(0x674040),crease=101))


def fittings(f,alt):
    teeth(f)
    brass=dye(0xb2996d if alt else 0xc3ad84)
    for q in (-1,1):
        pos=space(q*178,599,1170)
        f.add(torus('Leon ear hoop',pos,[q*.88,0,.48],.0088,.0018,seg=24,sides=8,
                    squash=.77,bones='face',section='face',paint=brass,crease=105))
        for i in range(25):
            u=i/24
            x=q*(12+102*u)
            wave=.6*np.sin(i*1.65)+.8*np.cos(i*7.6)
            y=602+29*u**1.3-13*u**6+6.5*wave
            rows=[(x-2.5*q,y-1.6),(x+2*q,y+1.3),(x+9.5*q,y+4.4),(x+13*q,y+2.9)]
            p=[space(a,b,depth(a,b)-(.65+2.1*u)) for a,b in rows]
            color=0xa08775 if i%8==5 else 0x3c302d
            f.add(tube('Leon whisker',p,[.00009,.00019,.00016,.000027],seg=4,n=8,
                       bones='face',section='face',paint=dye(color),density=.46,crease=99))
