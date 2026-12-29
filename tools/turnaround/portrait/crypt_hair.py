"""Swept locks, temporal horns and the Bone Crusher's splintered antler."""
from pathlib import Path

import numpy as np

from actor import chain
from kit import Grid, torus, tube
from .crypt_face import CROWN, contour
from .crypt_material import bone, iron
from .muck_surface import film, noise
from .pigment import source
from .sal import fade, g


def pixels(f, p):
    x,y,z = np.array(p)/(f.k*1000)
    return x, f.ground-y, f.side-z


def horn(f, name, points, radius, alt=False, chipped=False):
    grid = tube(name,np.asarray(points)*.001,np.asarray(radius)*.001,31,n=44,up=(0,0,1),
                twist=.76,flat=.78,bones='face',section='face',crease=145,density=1.35,paint=bone)
    a,b = grid.attrs['angle'],grid.attrs['along']
    x,y,z = np.moveaxis(grid.P*1000,-1,0)
    origin = grid.P.mean(1,keepdims=True)
    layers = .72*np.sin(b*(73 if not alt else 43)+2.1*np.sin(a)+2*np.sin(17*b))
    grooves = fade(layers,.14,.70)*(1-fade(b,.81,1))
    mottled = noise(x,y,z,.19)+.35*noise(x,y,z,.076)
    radial = .91+.08*grooves+.052*mottled
    grid.P = origin+(grid.P-origin)*radial[...,None]
    if chipped:
        edge = fade(b,.79,.99)*(.0064*np.sin(a*5)+.0053*np.sin(a*8))
        grid.P[...,1] += edge

    def paint(t):
        along = t.get('along')
        th = t.get('angle')
        rings = np.sin(along*(73 if not alt else 43)+2.1*np.sin(th)+2*np.sin(17*along))
        crevice = fade(rings,.31,.76)*fade(along,.87,.3)
        grain = bone(t)
        root = fade(along,.31,.04)
        return grain*(1-.21*crevice-.30*root)[...,None]

    grid.paint = paint
    f.add(grid)


def horns(f, alt):
    if not alt:
        for side in (-1,1):
            stretch = 1 if side<0 else .91
            x = side*np.array([99,137,183,217,225,209,186])*stretch
            y = np.array([2030,2017,2021,2050,2102,2140,2167])+(side*.5)*np.arange(7)
            z = np.array([-49,-67,-77,-68,-57,-44,-32])
            horn(f,'temple horn',list(zip(x,y,z)),[48,48,42,35,25,13,.79])
    else:
        horn(f,'fractured horn',[(-101,2029,-41),(-139,2029,-59),(-163,2047,-69),
             (-177,2083,-64),(-174,2119,-47)], [45,45,43,31,20], True, True)
        horn(f,'antler main horn',[(108,2037,-42),(150,2047,-63),(182,2074,-69),
             (218,2112,-84),(253,2148,-87),(269,2194,-73),(263,2209,-56)],
             [46,43,34,29,24,15,9], True, True)
        for pts,radii in [
            ([(178,2077,-68),(177,2107,-57),(161,2131,-48),(158,2144,-40)],[17,14,11,7.6]),
            ([(218,2113,-84),(221,2139,-82),(210,2165,-64),(204,2173,-50)],[16,14,10,7]),
            ([(248,2143,-86),(273,2155,-77),(286,2180,-86)],[14,11,7]),
            ([(165,2053,-55),(167,2045,-44),(183,2048,-28)],[12,9,5])
        ]:
            horn(f,'antler tine horn',pts,radii,True,True)
    for side in (-1,1):
        f.add(torus('ear hoop',np.array([side*146,1910,-19])*.001,
                    (side*.73,.09,.68),.021,.0054,32,10,bones='face',section='face',
                    paint=iron,density=.98,squash=.95))


def hair(f,alt):
    rng = np.random.default_rng(871)
    hue = np.array([.165,.103,.146] if not alt else [.164,.089,.091])
    ref = source(Path(__file__).resolve().parents[3]/'art/drivers/tombhaul-reference.png', (1312,1199))
    neck = []
    for side in (-1,1):
        points = [(side*76,2033,-139),(side*79,1880,-181),(side*73,1720,-206)]
        neck.append(chain(f,[f'mane{side} root',f'mane{side} tip'],'face',
                          [pixels(f,p) for p in points],'hair',side,.69))

    for index,side in enumerate((-1,1)):
        a,v = np.meshgrid(np.linspace(1.46,np.pi,35)*side,np.linspace(0,1,23))
        c,s = np.cos(a),np.sin(a)
        low = 209+141*fade(c,.26,-.92)+23*np.sin(a*15)
        h = 53+v*low
        w,front,rear = contour(np.clip(h,0,279))
        drift = 8.7*np.sin(a*26+2.9*v)+5.5*np.sin(a*17-v*5)
        lift = (11+drift)*fade(v,.05,.36)+6*np.sin(v*np.pi)-6*fade(v,.85,1)
        x = (w+lift+13*v)*s
        z = (front+rear+(front-rear+2*lift)*c)*.5-29*fade(v,.44,1)
        p = np.stack([x,CROWN-h,z],-1)*.001

        def root_paint(t):
            a = t.get('a')
            u = 1008+106*fade(abs(a),1.46,np.pi)+25*np.sin(3.2*t.v+abs(a))
            v = 180+220*t.v+596*alt
            color, grain = film(ref,u,v,4)
            curl = .93+.075*np.cos(83*a+2.8*np.sin(t.v*7+a*8))+.042*np.sin(167*a+9*t.v)
            return np.maximum(.024,hue*curl[...,None]+(color-.18)*.12+grain*.44)

        f.add(Grid('mane hair body',p,bones=neck[index],section='face',paint=root_paint,
                   tags=('lining',),attrs=dict(a=a),crease=148,density=1.29,flip=side<0))
    for i in range(99):
        side = 1 if i%2 else -1
        outer = i>=40
        a = side*rng.uniform(1.50,3.08) if outer else rng.uniform(-1.41,1.41)
        h = rng.uniform(37,140) if outer else rng.uniform(14,63)
        w,front,rear = contour(h)
        c,s = np.cos(a),np.sin(a)
        base = np.array([(w-5)*s,CROWN-h+4,(front+rear+(front-rear+5)*c)*.5])
        t = np.linspace(0,1,11)
        length = rng.uniform(127,282) if outer else rng.uniform(32,75)
        spread = rng.uniform(14,56) if outer else rng.uniform(7,46)
        backwards = rng.uniform(43,97) if outer else rng.uniform(65,125)
        peak = rng.uniform(9,18) if outer else rng.uniform(18,30)
        arc = np.sin(t*np.pi*(1. if outer else .62))**1.05
        drift = np.sin(t*np.pi*1.76+i*1.51)*np.sin(t*np.pi)*(10 if outer else 6)
        x = base[0]+(spread*(1-(1-t)**2.2)+drift)*side
        y = base[1]+peak*arc-length*t**(1.30 if outer else 1.74)*(.90 if outer else .38)
        z = base[2]-backwards*(1-(1-t)**2.1)+18*t*t*np.sin(i*1.1)
        pts = np.column_stack([x,y,z])
        thick = rng.uniform(2.8,6.4)*(1.09 if outer else .93)
        shade = hue*rng.uniform(.82,1.15)
        active = neck[int(side>0)] if outer and i%6 else 'face'

        def paint(t,shade=shade,seed=i):
            a = np.cos(t.get('angle'))
            h = t.get('along')
            fibers = .86+.091*np.sin(29*a+seed*.65+h*1.17)+.112*np.cos(57*a+h*4.8)
            return shade*fibers[...,None]

        radius = np.interp(t,[0,.09,.37,.65,.89,1],[.46,.93,1,.72,.35,.025])*thick*.001
        f.add(tube('mane hair lock',pts*.001,radius,6,n=14,flat=.35,up=(0,.25,1),
                   bones=active,section='face',paint=paint,crease=145,density=.98))
