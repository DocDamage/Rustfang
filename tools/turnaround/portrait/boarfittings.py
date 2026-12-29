"""Rigid dentition, swept bristles and soft facial fittings shared by both Gino outfits."""
import numpy as np

from kit import Grid, tube
from .gristle import lips, space
from .sal import fade, g


def enamel(t):
    a,u=t.get('angle'),t.get('along')
    ridge=.88+.13*np.cos(a*13+5*u)**4
    root=.68+.29*fade(u,.03,.68)
    return (ridge*root)[...,None]*np.array([.81,.727,.572])


def tusk(f,q,alt):
    scale=1. if q<0 else .94
    p=[(q*65,1699,116),(q*89,1697,153),(q*103,1707,164),(q*107,1728,161),
       (q*105,1752,154),(q*99,1764,145)]
    points=np.array(p,float)
    points[:,1]=1698+(points[:,1]-1698)*scale
    r=np.array([14.,18.,17.4,13.1,8.2,.22])
    def surface(t):
        col=enamel(t)
        t0=t.get('along')
        amber=fade(t0,.54,.84)*g(t.get('angle')-.7,1.54)
        stain=np.array([.43,.303,.194] if alt and q>0 else [.51,.402,.278])
        return col+(stain-col)*(amber*.39)[...,None]
    f.add(tube('lower tusk',points*.001,r*.001,seg=17,n=36,bones='jaw',section='face',paint=surface,
               up=(0,0,1),flat=.75,crease=119,density=1.55))


def teeth(f):
    for lower in (False,True):
        for i in range(-5,6):
            x=(i+(.23 if lower else -.18))*15.2+.8*np.sin(i*2.4)
            top,base=lips(x)
            a,u=np.meshgrid(np.linspace(-np.pi,np.pi,13),np.linspace(0,1,8))
            tip=base-3 if lower else top+min(5.5,.4*(base-top))
            root=base+15 if lower else top-20
            y=root+(tip-root)*u
            r=(7.6-.069*i*i+.52*np.cos(i*1.5))*(.99-.24*u)
            xx=x+r*np.sin(a)
            d=824+.0089*xx*xx+38*lower-(6.5+3.2*np.sin(u*np.pi))*np.cos(a)
            y-=2.2*abs(np.sin(a))**4*u*(1 if not lower else -1)
            def surface(t):
                ivory=np.array([.82,.713,.551])
                shade=.67+.28*fade(t.v,.05,.83)+.08*np.sin(t.u*21)**2
                return shade[...,None]*ivory
            grid=Grid('tooth',space(xx,y,d),wrap=True,section='face',paint=surface,
                      bones='jaw' if lower else 'face',density=1.65,crease=99)
            if lower:
                grid.morph('Shout',np.broadcast_to([0,.0019,.010],grid.P.shape))
            f.add(grid)
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,33),np.linspace(0,1,17))
    bell=np.sin(r*np.pi)**.69
    p=space(70*np.sin(a)*bell,613-17*np.cos(a)*bell,844+65*r)
    def tongue(t):
        val=.69+.29*fade(t.v,.82,.16)+.07*np.sin(t.u*17)**4
        return np.array([.49,.173,.177])*val[...,None]
    grid=Grid('tongue',p,wrap=True,section='face',bones='jaw',paint=tongue,crease=124,density=1.6)
    grid.morph('Shout',np.broadcast_to([0,.004,.003],grid.P.shape))
    f.add(grid)


def coiffure(f,reference):
    u,a=np.meshgrid(np.linspace(0,1,41),np.linspace(-1.46,1.46,89),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    sweep=.0030*np.sin(31*a+7*u+1.83*np.cos(8*a))*np.sin(np.pi*u)**1.4
    x=(.108+.009*np.sin(np.pi*u)-.025*u*u+sweep)*s
    y=1.951-(.114+.095*c)*u+(.004*np.sin(8*a-11*u)+.002*np.sin(26*a))*u*u
    z=-.015-(.101+.009*np.sin(np.pi*u)-.013*u*u+sweep)*c-.024*u
    def color(t):
        a,u=t.get('a'),t.get('u')
        ink=reference(1425+29*np.cos(2*a)+11*np.sin(5*u-2*a),248+273*u+27*np.sin(2*a))
        thread=.73+.32*np.sin(a*48+u*7+1.7*np.cos(8*a))**6
        return ink*thread[...,None]
    f.add(Grid('boar mane',np.stack([x,y,z],-1),bones='face',section='face',
               attrs=dict(a=a,u=u),tags=('lining',),flip=True,crease=140,paint=color,density=1.48))


def face_fittings(f,ref,alt):
    for q in (-1,1):
        tusk(f,q,alt)
    teeth(f)
    coiffure(f,ref)
