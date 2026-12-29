"""Vivi's moving fins, pierced ears and two rows of interlocking teeth."""
import numpy as np
from actor import chain
from kit import Grid, tube, torus
from .gnash import head_drop, smile, space
from .cut import dye
from .sal import fade, g


def teeth(f):
    # Tooth roots follow the arc of the upper lip. The lower row is set back on the mandible.
    for lower in (False, True):
        for i in range(-5, 6 if lower else 5):
            x = (i+(.0 if lower else .5))*19.5+3
            t, b = smile(x)
            t -= 1
            b += 1
            root = b+3 if lower else t-3
            length = .95+.05*np.sin(i*2.6)
            tip = b-(b-t)*.47*length if lower else t+.63*(b-t)*length
            d = 876+.00365*x*x+lower*11
            a, u = np.meshgrid(np.linspace(-np.pi, np.pi, 11), np.linspace(0, 1, 6))
            h = root+(tip-root)*u
            r = (9.6+.7*np.cos(i*.9))*(1-u**1.72)+.53
            px = x+r*np.sin(a)-u*x*.038
            depth = d-6*np.cos(a)*(1-u)-4*np.sin(u*np.pi)+(px-x)*.007*x
            def enamel(t):
                shade = .61+.39*fade(t.v, 0, .73)+.06*np.cos(17*t.u)
                return shade[..., None]*np.array([.82, .742, .63])
            grid = Grid('tooth', space(px, h, depth), wrap=True, section='face', paint=enamel,
                        bones='jaw' if lower else 'face', density=2.6, crease=68)
            f.add(grid)


def features(f):
    teeth(f)
    a, b = np.meshgrid(np.linspace(-np.pi, np.pi, 33), np.linspace(0, 1, 18))
    r = np.sin(np.pi*b)**.63
    u = 60*np.sin(a)*r
    y = 641-13*np.cos(a)*r
    d = 917+73*b+7*np.sin(2*a)*r
    def tongue(t):
        light = .58+fade(t.v, 1., .1)*(.23+.15*np.cos(t.u*6.28))
        return np.array([.48, .233, .266])*light[..., None]
    f.add(Grid('tongue', space(u, y, d), wrap=True, section='face', bones='jaw',
               paint=tongue, density=1.55, crease=124))
    for side in (-1, 1):
        centre = [side*.084, 1.898-head_drop, -.002]
        f.add(torus('hoop', centre, [side*.56, 0, .78], .017, .0026, seg=32,
                    squash=1.18, bones='face', section='face', paint=dye(0xc3ab78), crease=120))
    def joints(points):
        return [(x, y+head_drop/f.k, z) for x, y, z in points]

    fin = chain(f, ['hair0', 'lock0', 'tip0'], 'face',
                joints([(-7, 18, 782), (-53, 13, 837), (-99, 51, 888), (-122, 122, 921)]), 'hair', -1, .89)
    bang = chain(f, ['bangs'], 'face', joints([(-7, 8, 712), (-39, 47, 713)]), 'hair', -1, .42)
    # A translucent-looking web between the keel and the scalloped trailing edge.
    u, v = np.meshgrid(np.linspace(0, 1, 19), np.linspace(0, 1, 47))
    radius = np.sin(v*np.pi)**.73
    x = -22-229*v+radius*(15*np.cos(14*u)-33*(1-u))
    z = -34-319*v+radius*(53*u-20)
    y = 2011-67*v-186*v*v+radius*(112-146*u)+6*np.sin(17*u+9*v)*radius
    def web(t):
        a, b = t.get('u'), t.get('v')
        ray = np.cos(a*29+7*np.sin(b*6))**10
        grain = np.sin(a*391+b*18)**2
        edge = .35+.42*fade(a, .06, .94)+.21*ray
        shade = (edge+.08*grain)*(.93-.21*g(b-.22, .2))
        return np.array([.36, .315, .385])*shade[..., None]

    p = np.stack([x, y-head_drop*1000, z], -1)
    for side in (-1, 1):
        web_grid = Grid('hair membrane', (p+[3*side, 0, -2*side])*.001, bones=fin,
                 flip=side < 0, attrs=dict(u=u, v=v), paint=web, density=1.3)
        f.add(web_grid)
    def strand(t):
        a, b = t.get('angle'), t.get('along')
        lock = .74+.18*np.cos(3*a-2*b)**2+.13*np.sin(16*a+7*b)**4
        fibres = np.sin(74*a+4.4*np.sin(12*b)+2.5*b)**4
        sheen = .79+.23*g(b-.39, .3)+.14*g(b-.66, .08)*np.sin(12*a)**2
        return np.array([.215, .191, .259])*(lock*sheen*(.84+.24*fibres))[..., None]

    def sweep(p, widths, bones, section='face', up=(1, 0, 0), flat=.54):
        points = np.array(p)*.001-[0, head_drop, 0]
        f.add(tube('lock '+section, points, np.array(widths)*.001, flat=flat,
                   bones=bones, section=section, n=30, seg=9, up=up, crease=128, paint=strand, density=1.4))
    for j in range(6):
        s = j/5
        sweep([(-14, 2024, -15), (-64, 2075-33*s, -91), (-148, 2020-14*j, -204),
               (-216+13*s, 1901-62*s, -291), (-254+39*s, 1755+102*s, -364+20*s)],
              [27, 35-2*j, 24-2*j, 9, .2], fin, 'body')
    for j in range(15):
        s = j/7-1
        x, h, lift = 56*s, 30*s*s, 6*np.sin(j*4)
        sweep([(x*.93, 2003-h, 58), (x, 2018-h, 73-h), (x+9, 2060-h+lift, 63-h),
               (x+11, 2084-h+lift, 4), (x, 2066-h, -63), (x-24, 2014, -125-lift)],
              [1.5, 4, 5.3, 7.4, 6.5, .3], 'face', flat=.74)
    for q in (-1, 1):
        for i in range(4):
            sweep([(q*49, 2019-i*10, 22), (q*71, 2026-11*i, 1), (q*89, 2031-13*i, -45),
                   (q*(94-i*3), 2028-17*i, -92), (q*(113-i*6), 2016-24*i, -133)],
                  [3, 8, 8, 5, .25], 'face', up=(0, 1, 0))
        for j in range(4):
            sweep([(q*49, 1984, -28), (q*64, 1948, -65), (q*(70-8*j), 1879, -91),
                   (q*(81-9*j), 1802+9*j, -123)], [10, 23, 12, .3], 'face', 'body', up=(0, 0, 1))
    for i in range(4):
        sweep([(-12+i*7, 2050, 34), (-34+i*7, 2048, 65), (-66+i*7, 2017, 74),
               (-86+i*6, 1982, 56), (-98+i*6, 1949-8*i, 20)],
              [6, 12, 9, 4, .2], bang, up=(0, 0, 1))
