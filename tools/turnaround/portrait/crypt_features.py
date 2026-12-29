"""Lid surfaces, lens detail, ears and real teeth for Bubba's portrait atlas."""
import numpy as np

from kit import Grid, orient, tube
from .crypt_face import depth, eye_axes, lips, makeup, pigment, space
from .muck_surface import noise
from .pigment import blend
from .sal import fade, g


def eye(side, lid):
    cx, cy, half, high = eye_axes(side)
    a, r = np.meshgrid(np.linspace(-np.pi, np.pi, 55), np.linspace(0, 1, 24))
    s, c = np.sin(a), np.cos(a)
    vertical = high*(.75+.25*(1-abs(s)))+1.8*fade(c, .76, -.55)
    tilt = s*side*(-2.9)+.42*s*s
    if lid:
        dx = (half+16*r)*s
        dy = (vertical+(13-3*c)*r)*c+tilt
        edge = 2.5*(1-r)+2.7*g(r-.18-.08*s,.21)*fade(c,-.61,.83)
        edge += 4.4*g(r-.49,.28)*fade(c,.31,-.81)-2.1*fade(r,.57,1)
    else:
        dx = half*r*s
        dy = vertical*r*c+tilt*r
        edge = 1.9+4.8*np.sqrt(np.maximum(0, 1-r*r))
    x, h = cx+dx, cy+dy
    z = depth(x, h)+edge
    grid = Grid('eyelid' if lid else 'eye iris', space(x, h, z), wrap=True, section='face', bones='face',
                crease=144, attrs=dict(x=x, h=h, z=z, c=np.ones_like(x), dy=dy, dx=dx, r=r, a=a))

    for key, ratio, shift, move in [('Blink', .006, 4.1, 0), ('Focus', .65, 2.1, -1.6*side),
                                     ('Surprise', 1.26, -2.8, 0), ('Look', .99, .4, 3.8),
                                     ('Shout', .93, -1.7, 0)]:
        mask = fade(r, .94, .12) if lid else 1
        drift = (0 if lid else fade(r, .95, .23))*move if key == 'Look' else move*mask
        xx = x+drift
        hh = h+(dy-tilt*(1 if lid else r))*(ratio-1)*mask+shift*mask
        inset = (4+20*(1-r)) if key == 'Blink' and not lid else 0
        zz = depth(xx, hh)+edge-inset
        grid.morph(key, space(xx, hh, zz)-grid.P)
    return orient(grid)


def iris(_, t):
    x, h, r = [t.get(a) for a in ('dx', 'dy', 'r')]
    radius = np.hypot((x+1.8)/10.2, (h+.55)/9.4)
    angle = np.arctan2(h+1.5,x+2)
    veins = .29*np.cos(angle*53+9*radius)+.26*np.cos(angle*31-8*radius)
    sclera = np.array([.595,.545,.490])*(1-.19*fade(r,.65,1))[..., None]
    base = np.array([.519,.398,.218])*(.78+.26*veins+.20*noise(x,h,r*63,.32))[..., None]
    base = blend(base, np.array([.109,.082,.046]), fade(radius,.83,1.06))
    base = blend(base, np.array([.019,.013,.012]), fade(radius,.39,.31))
    col = blend(sclera, base, fade(radius, 1.13, .97))
    reflection = .47*g(np.hypot(x+4,(h+1.4)*1.21),1.28)+.08*g(np.hypot(x+2,h+4),1.09)
    return col+reflection[..., None]


def lid(ref, t, alt, softness):
    x, h, z, c = [t.get(a) for a in ('x', 'h', 'z', 'c')]
    r, a = t.get('r'), t.get('a')
    base = pigment(ref, x, h, z, c, alt)
    if alt:
        base = makeup(base,x,h,z,c)
    warmth = [.443,.292,.316] if not alt else [.491,.319,.264]
    shadow = fade(r,.67,.06)*.24+g(r-.45-.09*np.sin(a),.14)*.095
    return blend(base, np.array(warmth), softness*shadow*2)*(1-shadow)[...,None]


def pinna(side):
    a, r = np.meshgrid(np.linspace(-np.pi, np.pi, 49), np.linspace(0, 1, 27))
    u, v = np.sin(a)*r, np.cos(a)*r
    reach = fade(v, .53, .92)
    h = 138+44*v-20*reach
    z = -26+(38*u-27*reach)+15*v
    x = (119+23*r+21*reach+7*g(r-.82,.14)-10*g(r-.46,.28)-30*fade(r,.89,1))*side
    grid = Grid('ear', space(x, h, z), wrap=True, section='face', bones='face',
                crease=126, attrs=dict(x=x, h=h, z=z, c=np.full_like(x,.40), r=r, a=a))
    return orient(grid)


def enamel(_, t):
    x, y, z = np.moveaxis(t.P*1000, -1, 0)
    mottled = noise(x,y,z,.24)
    stain = .72+.21*fade(t.v,.05,.69)+.14*mottled
    return np.array([.764,.663,.488])*stain[..., None]


def ivory(_, t):
    x, y, z = np.moveaxis(t.P*1000, -1, 0)
    strata = noise(x,y,z,.13)+.58*noise(x,y,z,.39)
    stain = .72+.18*t.v+.16*strata+.08*np.sin(t.u*109+1.3*strata)
    return np.array([.790,.663,.444])*stain[..., None]


def teeth(lower):
    spacing = ([-69,-53,-37,-20,-3,14,31,49,67] if lower else [-71,-53,-36,-17,0,19,37,56,71])
    for j, x in enumerate(spacing):
        a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 14), np.linspace(0, 1, 11))
        bulb = np.sin(np.pi*v)**.23
        top, base = lips(x)
        h = base-7.0 if lower else top+7.8
        broad = 7.6+1.6*np.sin(j*5.27)
        size = 17.2+2.9*np.cos(j*5.91+4*lower)
        dx = broad*np.sin(a)*bulb+.9*np.cos(j*5.66)*(v-.5)
        height = h+(v if lower else v-1)*size+2.5*np.sin(a)*bulb
        z = depth(np.full_like(v,x),np.full_like(v,h))-20.8+5.9*np.cos(a)*bulb
        p = space(x+dx, height, z)
        p[0], p[-1] = p[0].mean(0), p[-1].mean(0)
        yield orient(Grid('tooth', p, wrap=True, section='face', bones='jaw' if lower else 'face', crease=157))


def tusk(side):
    lean = -.6 if side<0 else 1
    x = np.array([87,94,101,102,98,91])*side
    y = np.array([212,201,185,167,148,136])+lean*np.array([0,2,3,5,5,6])
    z = np.array([107,133,154,168,172,170])+lean*np.array([2,3,4,5,5,4])
    grid = tube('tusk', space(x,y,z), np.array([15.7,16.9,14.1,9.5,5.1,.58])*.001, 21,
                up=(0, 0, 1), n=42, section='face', bones='jaw', crease=148)
    return orient(grid)


def tongue():
    a, v = np.meshgrid(np.linspace(-np.pi,np.pi,35),np.linspace(0,1,22))
    radius = np.sin(v*np.pi)**.57
    x = 56*radius*np.sin(a)+3*np.sin(v*7)
    h = 197+12*radius*np.cos(a)+13*v
    z = 79+43*v-5.3*g(x,7)*fade(v,.29,.76)
    p = space(x,h,z)
    p[0], p[-1] = p[0].mean(0), p[-1].mean(0)
    return orient(Grid('tongue', p, wrap=True, bones='jaw', section='face', crease=148))


def mouth_parts():
    for i, side in enumerate((-1,1)):
        yield tusk(side), (1424+i*318, 472, 299, 202), ivory
    for lower in (False,True):
        for i, grid in enumerate(teeth(lower)):
            yield grid, (1424+i*68, 690+int(lower)*66, 57, 54), enamel
    yield tongue(), (1424, 825, 614, 192), lambda _, t: np.array([.364,.146,.181])*(.85+.12*t.v[...,None])
