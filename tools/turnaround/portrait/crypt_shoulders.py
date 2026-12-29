"""Salvaged tire pauldrons and bone ribs over dark wrestling pads."""
import numpy as np

from kit import Grid, tube
from .crypt_hair import pixels
from .crypt_material import LEATHER, RUBBER, VIOLET, WINE, bone, cloth, fire, iron
from .cut import lined, mix, path
from .muck_surface import noise
from .sal import fade


def at(sign, a, u, lift):
    x = sign*(318+285*u)
    arc = 157+31*np.sin(u*np.pi)-19*u+lift
    y = 1559+arc*np.cos(a)+50*(1-u)+8*np.sin(a*2)*np.sin(u*np.pi)
    z = -81+arc*np.sin(a)*(1.12-.13*u)
    return np.stack(np.broadcast_arrays(x,y,z),-1)


def armor(f,alt):
    for sign in (-1,1):
        j = int(sign>0)

        def weights(p,_,j=j):
            cap = fade(abs(p[...,0]),.335,.591)*.35
            return {f'clavicle{j}':.78-cap,f'arm{j}':.22+cap}

        pad_color = WINE*.55 if alt else RUBBER*.88
        f.blob('shoulder padding leather',pixels(f,(sign*421,1650,-84)),
               np.array([100,75,129])/(f.k*1000),weights,
               lambda t,col=pad_color:cloth(t,col,.54,.76),n=11,seg=19,crease=112,density=.83)
        u,a = np.meshgrid(np.linspace(0,1,19),np.linspace(-1.72,1.72,41))
        p = at(sign,a,u,-12 if alt else 0)

        def paint(t):
            u,a = t.get('u'),t.get('a')
            base = cloth(t,RUBBER*.88 if not alt else WINE*.61,.53,.89)
            if alt:
                fibers = .83+.20*noise(t.P[...,0]*1000,t.P[...,1]*1000,t.P[...,2]*1000,.49)
                return base*fibers[...,None]
            stripe = fire((u-.5)*2.11,(1.78-abs(a))*.84)*fade(abs(a),.62,1.4)
            stripe *= fade(u,.04,.09)*fade(u,.96,.90)
            return mix(base,cloth(t,VIOLET*.86,.28,1.19),.81*stripe)

        cap = Grid('Bubba pelt pad' if alt else 'Bubba tire pauldron',p*.001,
                   bones=weights,paint=paint,attrs=dict(u=u,a=a),crease=92,flip=sign<0,
                   tags=('lining',),density=1.33)
        f.add(cap)
        lined(f,cap,0x30232a if alt else 0x241e22,11)
        for edge in (0,-1):
            path(f,'Bubba pad leather binding' if alt else 'tire sidewall bead',
                 cap.P[:,edge]*1000,8.9,lambda t:cloth(t,LEATHER*.77 if alt else RUBBER*1.19,.13,.74),
                 weights,n=35,seg=6,up=(0,1,0))
        if alt:
            ribs(f,sign,weights)
        else:
            treads(f,sign,weights)


def ribs(f,sign,weights):
    for k,a in enumerate(np.linspace(-1.17,1.23,6)):
        j = np.linspace(0,1,10)
        curve = a+.45*j*np.sign(a)+.22*np.sin(j*np.pi)*sign
        u = .07+.91*j
        p = at(sign,curve,u,18+9*np.sin(j*np.pi))
        p[0] += [sign*-18,0,0]
        p[-1] += [sign*16,-21,-1.8*np.cos(a)]
        radius = np.interp(j,[0,.12,.27,.61,.83,1],[12,18,13,17,15,5.7])
        f.add(tube('shoulder rib bone',p*.001,radius*.001,11,n=19,flat=.79,up=(0,0,1),
                   bones=weights,paint=bone,density=1.1,crease=112))
        tip = p[-2]*.66+p[-1]*.34
        claw = [tip,tip+[sign*15,-18,13],tip+[sign*8,-48,16]]
        f.add(tube('rib hook bone',np.array(claw)*.001,np.array([12,9,.4])*.001,8,n=9,flat=.76,
                   up=(0,0,1),bones=weights,paint=bone,density=.81,crease=119))


def treads(f,sign,weights):
    for k,center in enumerate(np.linspace(-1.39,1.39,10)):
        for m in range(2):
            j = np.linspace(0,1,10)
            u = (j*.36+m*.43)+.11
            a = center+(.16-.32*m)*(j-.5)
            p = at(sign,a,u,8.7+2*np.sin(j*np.pi))
            rich = RUBBER*(1.11+.19*np.sin(3.6*k+m*.21))
            f.add(tube('raised tire lug',p*.001,np.full(j.shape,.015),6,n=8,flat=.51,up=(0,1,0),
                       bones=weights,paint=lambda t,col=rich:cloth(t,col,.06,.81),density=.94,crease=50))
    for a in (-1.51,1.51):
        for u in (.08,.86):
            p = at(sign,a,u,8)
            path(f,'tire mount bolt',[p-[0,5,0],p+[0,6,0]],7.3,iron,weights,seg=8,n=5)
