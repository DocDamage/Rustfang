"""Physical corneas, dentition, cheek tape and earrings."""
import numpy as np

from kit import Grid, torus, orient
from .cut import dye
from .sal import fade, g
from .switchface import depth, eye_motion, lids, lips, space, X, Y, Z


def eye(q):
    u,v=np.meshgrid(np.linspace(0,1,47),np.linspace(0,1,19))
    x=q*(50+89*u)
    hi,lo=lids(x)
    y=hi+(lo-hi)*v
    bow=np.sin(np.pi*u)*np.sin(np.pi*v)
    d=depth(x,y)+1.8-9.1*bow
    grid=Grid('Nell cornea '+str(q),space(x,y,d),bones='face',section='face',crease=153,
              attrs=dict(x=x,y=y,bow=bow),density=2)
    blink,spread=eye_motion(x,y)
    grid.morph('Blink',np.stack([x*0,-blink*Y,-(.7+.032*blink)*Z*bow],-1))
    grid.morph('Look',np.stack([q*6.3*bow*X,1.5*spread*Y,x*0],-1))
    grid.morph('Focus',np.stack([x*0,-.32*blink*Y,x*0],-1))
    grid.morph('Surprise',np.stack([x*0,4.2*spread*Y,x*0],-1))
    return orient(grid)


def eye_paint(ref,t):
    x,y,bow=[t.get(n) for n in ('x','y','bow')]
    image=ref(386+x,y)
    iris=g(abs(x)-92,16)*g(y-413,15)*bow
    ink=g(abs(x)-92,6.5)*g(y-413,7)
    return image*(1+.16*iris[...,None]-.31*ink[...,None])


def eyes(add):
    for i,q in enumerate((-1,1)):
        add(eye(q),(1533+i*246,550,232,462),eye_paint)


def teeth(f):
    for lower in (False,True):
        for i in range(-5,6):
            x=i*12.6+(.24 if lower else -.19)*12.6+.65*np.sin(i)
            a,w=np.meshgrid(np.linspace(-np.pi,np.pi,13),np.linspace(0,1,8))
            upper,base=lips(x)
            outer=abs(i)/5
            tip=base-1.3 if lower else upper+4.5-1.6*outer
            root=base+16 if lower else upper-19
            y=root+(tip-root)*w
            r=(6.45+.36*np.cos(1.3*i)-1.65*outer**3)*(1-.22*w)
            xx=x+r*np.sin(a)
            d=depth(xx,y)+12+9*lower-6*np.cos(a)*(1+.3*np.sin(w*np.pi))
            col=np.array([.79,.735,.635])
            def paint(t):
                stain=.76+.22*fade(t.v,.065,.90)+.04*np.cos(21*t.u)**2
                return stain[...,None]*col
            tooth=Grid('Nell tooth',space(xx,y,d),wrap=True,section='face',bones='jaw' if lower else 'face',
                       paint=paint,crease=102,density=1.59)
            if lower:
                tooth.morph('Shout',np.broadcast_to([0,.0016,.001],tooth.P.shape))
            f.add(tooth)

    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,30),np.linspace(0,1,13))
    width=52*np.sin(np.pi*r)**.8
    p=space(width*np.sin(a),619+11*np.cos(a),932+112*r)
    f.add(Grid('Nell tongue',p,wrap=True,section='face',bones='jaw',paint=dye(0x70404a),crease=102))


def jewelry(f,alt):
    def tape(t):
        u,v=t.get('u'),t.get('v')
        cloth=.86+.091*np.sin(54*u)**4+.071*np.sin(31*v)**6
        return np.array([.71,.607,.494])*cloth[...,None]
    a,b=np.meshgrid(np.linspace(-1,1,19),np.linspace(-1,1,9))
    xp=126+26*a*(1-.13*abs(b)**8)-8*b
    yp=486-10*a+15*b*(1-.13*abs(a)**8)
    p=space(xp,yp,depth(xp,yp)-2.2)
    f.add(Grid('Nell cheek tape',p,bones='face',section='face',paint=tape,flip=True,
               attrs=dict(u=a,v=b),crease=92))
    silver=dye(0xae9b88)
    for q in (-1,1):
        origin=np.array([q*.071,1.532 if alt else 1.538,-.024])
        f.add(torus('Nell silver ear hoop',origin,[q*.78,-.08,.47],.0159 if alt else .0092,
                    .0017,seg=35,sides=8,bones='face',section='face',paint=silver,crease=138))
        f.add(torus('Nell ear stud',origin+[q*.002,.012,-.005],[q,.03,.1],.003,.0015,seg=16,sides=7,
                    bones='face',section='face',paint=silver,crease=109))
