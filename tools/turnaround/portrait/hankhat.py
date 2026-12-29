"""Nape locks, working cigarette, dentition and two physical headpieces."""
import numpy as np

from kit import Grid
from .cut import dye, path
from .hitch import HEAD_DROP, lips, space
from .hitchwork import DARKSTEEL, STEEL, bolt
from .sal import fade, g


def dentistry(f):
    for bottom in (False, True):
        for i in range(-5, 6):
            x = (i+(.19 if bottom else -.17))*15.0
            upper, lower = lips(x)
            a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 13), np.linspace(0, 1, 7))
            end = lower-3 if bottom else upper+min(3, .42*(lower-upper))
            root = lower+15 if bottom else upper-23
            y = root+(end-root)*v
            s, c = np.sin(a), np.cos(a)
            r = (8.35-.08*i*i)*(.95-.17*v)
            px = x+r*s
            d = 873+.0093*px*px+4*bottom-(5.8+2.8*np.sin(np.pi*v))*c
            y -= 1.3*v*abs(s)**3*(-1 if bottom else 1)
            def enamel(t):
                shade = .74+.25*fade(t.v, .05, .95)+.07*np.sin(13*t.u+t.v)**2
                return shade[..., None]*np.array([.83, .751, .626])
            tooth = Grid('tooth', space(px, y, d), wrap=True, section='face', paint=enamel,
                         bones='jaw' if bottom else 'face', density=1.6, crease=110)
            if bottom:
                tooth.morph('Shout', np.broadcast_to([0, .0015, .0037], tooth.P.shape))
            f.add(tooth)

    a, u = np.meshgrid(np.linspace(-np.pi, np.pi, 29), np.linspace(0, 1, 14))
    r = np.sin(np.pi*u)**.61
    p = space(54*np.sin(a)*r, 611-11*np.cos(a)*r, 879+106*u)
    f.add(Grid('tongue', p, wrap=True, section='face', bones='jaw', paint=dye(0x985c5f), crease=130))


def nape(f, ref):
    # The swept hair hugs the temples, widens behind the ears and tapers into the neck.
    u, a = np.meshgrid(np.linspace(0, 1, 39), np.linspace(-1.61, 1.61, 83), indexing='ij')
    s, c = np.sin(a), np.cos(a)
    width = 77+19*fade(c, .03, .61)+8*np.sin(np.pi*u)-15*u*u
    strand = 1.65*np.sin(37*a+7*u+1.8*np.sin(5*a))*np.sin(np.pi*u)**1.5
    x = (width+strand)*s+2*np.sin(u*3.8)
    y = 1987-(79+75*c)*u+(4*np.sin(7*a-4*u)+3*np.sin(23*a))*u*u
    z = -21-(105+8*np.sin(np.pi*u)-17*u*u+strand)*c-12*u

    def roots(t):
        a, u = t.get('a'), t.get('u')
        sx = 1395+54*np.cos(2*a)+17*np.sin(4.7*u+1.05*a)
        sy = 331+205*u+19*np.sin(2*a+u)
        trace = .85+.21*np.sin(a*52+u*7.2+1.2*np.cos(8*a))**12
        return ref(sx, sy)*trace[..., None]

    f.add(Grid('nape hair layer', np.stack([x, y, z], -1)*.001, section='face',
               bones='face', tags=('lining',), flip=True, paint=roots, density=1.54, crease=145,
               attrs=dict(a=a, u=u)))


def cigarette(f):
    def burn(t):
        v, a = t.get('along'), t.get('angle')
        ash = np.array([.39, .35, .32])*(.71+.26*np.sin(91*v+17*a)**2)[..., None]
        c = np.broadcast_to(np.array([.83, .77, .68]), t.P.shape).copy()
        c *= (.89+.085*np.sin(61*v+3*a)**2)[..., None]
        c += (ash-c)*fade(v, .79, .94)[..., None]
        coal = g(v-.797, .031)*(.33+.47*np.sin(5*a+27*v)**4)
        return c+(np.array([.66, .161, .043])-c)*coal[..., None]

    path(f, 'cigarette rolled paper', [(-35, 1824, 105), (-50, 1819, 137), (-64, 1811, 167)],
         [2.7, 2.65, 2.4], burn, 'jaw', n=19, seg=11)
    f.grids[-1].section = 'face'


def shell_hat(f, sample, alt):
    # The strongest forward pitch belongs to the visor. The shell only leans a few degrees.
    a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 77), np.linspace(0, 1, 34))
    rx = 108*np.sin(v*np.pi*.5)**.89
    rz = np.where(np.cos(a)>0, 157., 119.)*np.sin(v*np.pi*.5)**.88
    x = rx*np.sin(a)
    y = 1974+(115 if alt else 111)*np.cos(v*np.pi*.5)**1.2
    y += 6*np.sin(a)*v+2*np.cos(a)*v
    z = -22+rz*np.cos(a)
    if alt:
        seam = 2.7*np.cos(a*5)**12*v
        x += np.sin(a)*seam
        z += np.cos(a)*seam

    def cap(t):
        a, v = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        row = 9+42*(1-np.cos(v*np.pi*.5))
        if alt:
            front = sample(301+43*s, row)
            side = sample(761-40*c, row)
            rear = sample(1231-36*s, row)
        else:
            front = sample(308+33*s, np.minimum(row, 47-5*s))
            band = fade(v, .92, .997)[..., None]
            front = front+(np.array([.13, .194, .36])-front)*band
            side = sample(762-30*c, np.minimum(row, 48-3*c))
            rear = sample(1220-32*s, np.minimum(row, 47))
        mix = fade(c, -.56, .65)
        out = rear+(front-rear)*mix[..., None]
        amount = fade(abs(c), .69, .09)*.83
        return out+(side-out)*amount[..., None]

    crown = Grid('marshal helmet' if alt else 'tow cap', np.stack([x, y, z], -1)*.001,
                 wrap=True, section='face', paint=cap, bones='face', density=1.67, crease=122,
                 attrs=dict(a=a, v=v))
    f.add(crown)

    u, a = np.meshgrid(np.linspace(0, 1, 14), np.linspace(-np.pi if alt else -1.78, np.pi if alt else 1.78, 63),
                       indexing='ij')
    s, c = np.sin(a), np.cos(a)
    flare = 34+24*np.maximum(c, 0)**2 if alt else 4+73*np.maximum(c, 0)**.77
    x = (107+flare*u)*s
    y = 1974+6*s+5*c+(16*c-12*s*s)*u
    if not alt:
        y -= u*(11+13*s+7*np.maximum(c, 0))
        y += 12*s*s*u*u
    z = -22+(np.where(c>0, 156, 118)+flare*u)*c
    def bill(t):
        a, u = t.get('a'), t.get('u')
        if alt:
            return sample(300+68*np.sin(a), 65+12*u-5*np.cos(a))
        return sample(267+39*np.sin(a), 57+12*u)
    bones = 'face'
    p = np.stack([x, y, z], -1)*.001
    for sign in (-1, 1):
        f.add(Grid('hat brim', p+np.array([0, sign*.0024, 0]), wrap=alt, section='face',
                   tags=('lining',), flip=sign<0, bones=bones, attrs=dict(a=a, u=u),
                   density=1.28, paint=bill if sign>0 else dye(0x373039)))
    welt = path(f, 'hat brim welt', p[-1]*1000, 2.3, DARKSTEEL, bones, seg=7, n=63, up=(0, 1, 0))
    welt.section = 'face'
    # Turn the shell inward underneath the edge before it meets the forehead.
    u, a = np.meshgrid(np.linspace(0,1,8), np.linspace(-np.pi,np.pi,75), indexing='ij')
    s, c = np.sin(a), np.cos(a)
    x = (108-42*u)*s
    y = 1975-18*u+6*s+4*c
    rz = np.where(c>0, 157-67*u, 119-49*u)
    z = -22+rz*c
    f.add(Grid('hat sweatband', np.stack([x,y,z],-1)*.001, wrap=True, bones=bones,
               section='face', tags=('lining',),
               paint=dye(0x3c393d if alt else 0x253754), crease=120))
    if alt:
        lamp(f)


def lamp(f):
    # Glass lens is seated within the stepped steel bezel.
    def lens_paint(t):
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        light = .68+.29*g(x+74, 12)*g(y-2028, 12)
        flutes = .77+.27*np.cos(x*1.22)**8
        return np.array([.99, .686, .28])*(light*flutes)[..., None]

    for t, z, r, color in [('lamp body', 73, 20, DARKSTEEL), ('lamp rim', 105, 21, STEEL),
                            ('lamp glass', 116, 17.2, lens_paint)]:
        p = [(-77, 2024, z+3), (-77, 2024, z+13)]
        lamp_part = path(f, t, p, r, color, 'face', n=4, seg=24, up=(0, 1, 0))
        lamp_part.section = 'face'
    for x in (-99, -55):
        bolt(f, 'lamp', x, 2012, 115, 'face', radius=3).section = 'face'


def headwear(f, sample, ref, alt):
    first = len(f.grids)
    dentistry(f)
    nape(f, ref)
    cigarette(f)
    shell_hat(f, sample, alt)
    for grid in f.grids[first:]:
        grid.P[..., 1] -= HEAD_DROP
