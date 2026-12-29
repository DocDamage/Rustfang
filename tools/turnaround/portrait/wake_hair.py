"""Silver hair and framed mourning lace, bound to the face and cloth chains."""
import numpy as np

from actor import chain
from kit import Grid, tube
from .cut import dye, mix, path
from .sal import fade, g
from .wake_face import profile, space


def hanging(f, names, parent, points, kind='cloth', side=1, soft=.83):
    stations = [(x*.001/f.k, f.ground-y*.001/f.k, f.side-z*.001/f.k) for x, y, z in points]
    return chain(f, names, parent, stations, kind, side, soft)


def hair(f, sample, alt):
    for side in (-1, 1):
        q = '0' if side < 0 else '1'
        curl = hanging(f, ['temple'+q, 'curl'+q], 'face', [(side*40, 2069, 32),
                         (side*72, 1958, 38), (side*74, 1787, 36)], 'hair', side, .49)
        for i in range(5):
            v = i/4
            if alt:
                controls = [(side*(36+4*v), 2092-23*v, 40-11*v), (side*(60+12*v), 1971, 64-19*v),
                            (side*(67+9*v), 1863, 61-11*v), (side*(76+15*v), 1749-34*v, 47-25*v)]
                widths = [2+3*v, 7+1.3*v, 7+1.5*v, .2]
            else:
                controls = [(side*(11+8*v), 2117-7*v, 53-17*v), (side*(47+7*v), 2089-14*v, 71-8*v),
                            (side*(62+9*v), 2015-17*v, 56-11*v), (side*(82+7*v), 1965-18*v, 47-9*v),
                            (side*(68-3*v), 1914-15*v, 47-10*v), (side*(79+13*v), 1870-17*v, 53-9*v),
                            (side*(72+3*v), 1808-24*v, 38-12*v), (side*(97-6*v), 1783-20*v, 29-17*v)]
                widths = [2.5, 6+4*v, 7.5, 8-2*v, 8-2*v, 6.7-1.8*v, 3.5, .2]

            def argent(t, i=i, side=side):
                a, b = t.get('angle'), t.get('along')
                x = 1435+26*np.sin(a*.68+b*3.3+side)+5*i
                y = 330+445*b+26*np.cos(a*.51)
                swatch = sample(x, y)
                filament = .94+.072*np.cos(a*8+4*np.sin(3*b))+.04*np.sin(a*54+b*2)
                return np.clip(swatch, .40, .79)*filament[..., None]

            grid = tube('wake hair lock', np.array(controls)*.001, np.array(widths)*.001,
                        seg=8, n=38, flat=.54, up=(0, 0, 1), bones=curl,
                        section='face' if i < 3 else 'body', paint=argent, density=1.56, crease=163)
            f.add(grid)

    queue = hanging(f, ['wake queue', 'wake queue tip'], 'neck',
                    [(0, 1996, -73), (0, 1811, -146), (14, 1639, -125)], 'hair', -1, .63)
    for i in range(7):
        s = i/3-1
        x = s*79
        wave = 19 if alt else 35
        points = [(x*.71, 2044, -71), (x, 1975, -105), (x*.73-4, 1899, -129),
                  (x+wave*np.cos(i*2.3), 1804, -148), (x-.65*wave*np.cos(i*2.3), 1729, -148),
                  (x+12, 1661+16*np.sin(i*1.9), -138)]
        r = np.array([10, 18, 16, 16, 10, .3])*(.68+.33*np.cos(s))

        def locks(t, i=i):
            a, v = t.get('angle'), t.get('along')
            var = .86+.12*np.cos(a*5+.8*i)+.047*np.cos(29*a-4*v)
            return sample(1430+17*np.sin(a*2+v*3), 511+182*v)*var[..., None]

        f.add(tube('wake hair fall', np.array(points)*.001, r*.001, seg=7, n=30, flat=.66,
                   up=(0, 0, 1), bones=queue, paint=locks, density=1.32, crease=160))


def veil(f, sample, alt):
    lower = 245 if alt else 426
    y0 = 2100 if alt else 2127
    bones = hanging(f, ['veil0', 'veil1', 'veil2'], 'face',
                    [(0, y0, -51), (0, y0-95, -112), (0, y0-200, -156), (0, y0-lower, -179)],
                    'cloth', 1, .72)

    def place(u, v):
        a = (.68+.71*v)*(1-2*u)+2*np.pi*u
        c, s = np.cos(a), np.sin(a)
        width = 43+39*fade(v, .0, .28)+(58 if alt else 102)*v
        pleat = (4*np.cos(a*9+3*v)+3*np.sin(a*15-v*5)+1.8*np.cos(a*26))*fade(v, .02, .24)
        x = (width+pleat)*s
        edge = 23*np.sin(41*u+.8)+16*np.sin(83*u)+13*np.sin(12*u)
        y = y0-v*(lower+edge*fade(v, .63, 1))-11*c*v+6*fade(v, .26, 0)*np.sin(a*2)
        crown = 18 if alt else 45
        z = -47-55*v+(43+58*v+pleat)*c+crown*fade(v, .37, 0)
        return np.stack([x, y, z], -1)*.001

    def damask(t):
        u, v = t.u, t.v
        tx = 1250+37*np.sin(9*u+1.4*v)
        ty = (112 if alt else 73)+32*v
        wool = sample(tx, ty)
        filament = .91+.079*np.cos(24*u-4*v)+.041*np.sin(126*u+51*v)
        col = mix(wool, np.array([.174, .149, .177]), np.full(u.shape, .58))
        return col*filament[..., None]

    def anchor(p, grid):
        skin = bones(p, grid)
        fall = fade(y0-p[..., 1]*1000, 12, 112)
        skin = {name: influence*fall for name, influence in skin.items()}
        skin['face'] += 1-fall
        return skin

    u, v = np.meshgrid(np.linspace(0, 1, 67), np.linspace(0, .70 if alt else .49, 31))
    p = place(u, v)
    for reverse in (False, True):
        f.add(Grid('veil crown', p+[0, 0, -.00055 if reverse else 0], paint=damask,
                   bones=anchor, section='face', flip=reverse, density=1.29, tags=('lining',)))
    if not alt:
        crown(f, damask)

    # Thin open lace hangs below the pleats. Both faces share the same moving patch.
    fan = 22 if alt else 28
    for i in range(fan):
        u0 = i/(fan-1)
        tip = 1-.10*np.sin(i*1.68)**4
        u, v = np.meshgrid(np.linspace(-.0031, .0031, 2), np.linspace(.40 if not alt else .62, tip, 14))
        u = np.clip(u+u0+.005*np.sin(v*21+i*.91), 0, 1)
        add_lace(f, place(u, v), bones, 0x4d404a)
    for i in range(9):
        row = (.47 if not alt else .64)+i*(.053 if not alt else .035)
        u, v = np.meshgrid(np.linspace(.005, .995, 47), np.linspace(row, row+.006, 2))
        v += .013*np.sin(u*95+.49*i)+.014*np.cos(u*45-1.2*i)
        add_lace(f, place(u, np.minimum(v, .999)), bones, 0x50404c)
    florets = 9 if alt else 15
    for i in range(florets):
        u = .035+i*.91/(florets-1)
        a = np.linspace(0, 2*np.pi, 13)
        for v in (.60, .75, .89) if not alt else (.73, .90):
            r = 1+.23*np.sin(a*4)
            p = place(u+.010*r*np.cos(a), v+.022*r*np.sin(a))*1000
            path(f, 'lace knot', p, .51 if not alt else .58, dye(0x574550), bones, n=9, seg=4, flat=.63)


def add_lace(f, p, bones, hexcode):
    for flip in (False, True):
        offset = [0, 0, .00024] if flip else [0, 0, 0]
        f.add(Grid('veil lace', p+offset, paint=dye(hexcode), bones=bones, tags=('lining',),
                   flip=flip, density=.27))


def crown(f, paint):
    # Fit the fabric directly over the scanned crown. Its scalloped edge leaves the silver part visible.
    a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 71), np.linspace(0, 1, 19))
    c, s = np.cos(a), np.sin(a)
    front = fade(c, .03, .96)
    lower = 75+144*(1-front)+5*np.sin(a*15)*fade(v, .43, 1)
    row = 21+(lower-21)*v
    width, fore, rear = profile(row)
    size = fade(row, 21, 46)
    relief = size*(6+3*np.cos(11*a)+2*np.sin(18*a+.014*row))
    x = (width+relief)*s
    d = .5*(fore+rear-(rear-fore)*c)-relief*c
    h = row-7-9*size*g(abs(x)-68, 63)
    p = space(x, h, d)
    grid = Grid('veil crown binding', p, wrap=True, section='face', bones='face',
                paint=paint, crease=153, density=1.54)
    f.add(grid)
    # Follow the actual visible edge. The underside runs back into the top pleats.
    binding = path(f, 'veil binding', p[-1]*1000, 1.3, dye(0x3c3039), 'face',
                   n=65, seg=6, up=(0, 1, 0))
    binding.section = 'face'
