"""Sal's waxed canvas vest, standing collar and work belt."""
import numpy as np
from kit import Grid
from .cut import ring, path, lined, mix, dye
from .sal import g, fade


def vest(f, sample, skin):
    # Use a single skin from the jaw down to the zip so no seam can open in a turn.
    f.neck(36, 595, 668, skin)
    neck = f.grids.pop().bones
    trunk = f.trunk_weights()
    def w(p, grid):
        n, b = neck(p, grid), trunk(p, grid)
        t = fade(p[..., 1], 1.687, 1.718)
        return {key: n.get(key, 0)*t+b.get(key, 0)*(1-t) for key in sorted(n.keys() | b.keys())}

    def paint(t):
        v, a = t.get('v'), t.get('a')
        x, z = np.sin(a), np.cos(a)
        width = np.interp(v, [164, 191, 214, 251, 290, 348, 387, 414], [36, 62, 106, 102, 97, 94, 94, 86])
        u = 297+x*width
        front = sample(u, v)
        # Continue the plain side of his vest under the metal and split it for the opening.
        under = sample(249+np.sin(3.7*x)*17, np.maximum(v, 245))
        front = mix(front, under, fade(u, 239, 222)*fade(v, 318, 247))
        back = sample(1241-x*np.interp(v, [164, 197, 214, 267, 355, 407], [37, 94, 121, 109, 95, 99]), v)
        col = mix(back, front, fade(z, -.18, .31))
        chest = sample(292+np.clip(t.P[..., 0]*369, -38, 38), np.clip(v, 171, 217))
        col = mix(col, chest, fade(v, 217, 189)*fade(abs(x), .9, .63)*fade(z, -.15, .49))
        return mix(col, chest, fade(v, 189, 181))

    def drape(x, y, z, a, v):
        c = np.cos(a)
        peak = np.sin(7*a+.027*y)
        end = g(y-1220, 93)
        folds = 12*end*np.sin(15*a+.019*y)+6*g(y-1412, 193)*np.sin(11*a-.017*y)
        folds += (11*g(y-1225+12*peak, 18)-6*g(y-1252-10*peak, 10))*fade(y, 1172, 1212)
        tendon = g(abs(x)-58-(y-1754)*.46, 10)
        z += (7*tendon+6*g(y-1722, 13)*g(x, 14))*fade(z, 7, 54)*fade(y, 1663, 1693)
        z += 6*g(y-1666+.12*abs(x), 7)*fade(c, .45, .72)
        x += np.sin(a)*folds
        z += c*folds+fade(c, .18, .66)*(23*g(abs(x)-117, 89)*g(y-1495, 73)
                                       -8*g(y-1426+14*peak, 19)-10*g(x, 18)*g(y-1494, 58))
        z += 7*g(x, 15)*fade(c, .2, .6)*fade(y, 1540, 1501)
        y -= 18*g(y-1546, 88)*fade(c, .51, 1)

    vest = ring(f, 'vest', [
        (1803, 0, 64, 72, -50, 171), (1762, 0, 73, 79, -63, 175),
        (1727, 0, 81, 92, -72, 180), (1711, 0, 94, 102, -81, 183),
        (1701, 0, 118, 111, -91, 186), (1684, 0, 174, 125, -111, 192),
        (1664, 0, 251, 146, -125, 203), (1642, 0, 289, 174, -138, 212),
        (1605, 0, 304, 199, -157, 231), (1554, 0, 291, 218, -169, 257),
        (1494, 0, 276, 220, -170, 286), (1435, 0, 251, 205, -164, 319),
        (1358, 0, 224, 202, -142, 354), (1293, 0, 214, 197, -134, 382),
        (1218, 0, 231, 209, -145, 411), (1198, 0, 211, 193, -126, 419),
        (1145, 0, 197, 182, -115, 415)], w, paint, 80, 10, power=2.19, shape=drape, density=1.62)

    # Two overlapping facings. Find the depth at each point on the sculpted chest.
    surface = vest.P[::-1, 40:61].astype(float)*1000
    u, v = np.meshgrid(np.linspace(0, 1, 13), np.linspace(0, 1, 31))
    y = 1689-154*v
    inner = 91*(1-v**1.66)
    outer = np.interp(v, [0, .33, .55, .85, 1], [122, 209, 186, 57, 9])
    x = inner+(outer-inner)*u
    z = np.empty_like(x)
    for i, row in enumerate(y[:, 0]):
        px = [np.interp(row, line[:, 1], line[:, 0]) for line in surface.transpose(1, 0, 2)]
        pz = [np.interp(row, line[:, 1], line[:, 2]) for line in surface.transpose(1, 0, 2)]
        z[i] = np.interp(x[i], px, pz)
    z += 6+10*np.sin(u*np.pi)+4*np.sin(v*5)

    for sign in (-1, 1):
        def facing(t):
            u, v = t.get('u'), t.get('v')
            return sample(332+39*u-13*v, 229+18*v)
        p = np.stack([sign*x, y, z], -1)
        flap = f.add(Grid('vest facing', p*.001, paint=facing, bones=w, flip=sign < 0,
                          tags=('lining',), attrs={'u': u, 'v': v}, density=1.53))
        lined(f, flap, 0x292422, 8)
        path(f, 'vest piping', p[:, 0], 5.3, dye(0x312a28), w, n=32)
        path(f, 'vest welt', p[:, -1], 3.5, dye(0x57453c), w, n=32)
        at = p[11, 9]
        path(f, 'rivet snap', [at, at+[0, 0, 6]], 6, dye(0xb09b7c), w, n=4, up=(0, 1, 0))

    # A tooth track, metal slider and hollow pull follow the actual centre fold.
    seam = vest.P[:, 40].astype(float)*1000
    seam = seam[(seam[:, 1] < 1550) & (seam[:, 1] > 1168)]
    def teeth(t):
        return dye(0xae9473)(t)*(.58+.41*np.cos(114*t.get('along'))[..., None]**2)
    for side in (-1, 1):
        path(f, 'zipper track', seam+[side*3, 0, 2], 3.1, teeth, w, seg=6, n=58)
    y, z = seam[0, 1:]
    path(f, 'zipper pull', [(0, y+6, z+2), (-7, y-3, z+12), (-8, y-28, z+15), (7, y-28, z+15),
        (6, y-3, z+12), (0, y+6, z+2)], 3.8, dye(0xc5b295), w, n=26)


def stand(f, sample):
    # The back of the collar sits high enough to frame his jaw. Roll the two tips outwards.
    r, t = np.meshgrid(np.linspace(0, 1, 65), np.linspace(0, 1, 19))
    edge = np.abs(2*r-1)
    arc = .98*(1-2*r)+2*np.pi*r
    mouth = fade(edge, .74, 1)
    x = (170-64*t+12*mouth)*np.sin(arc)
    y = 1784-135*t-19*edge**2-44*mouth*t
    z = 10+np.cos(arc)*(162-39*t)+97*mouth*t-8*np.sin(arc*6+t*3)
    z += 23*mouth-30*t*mouth
    p = np.stack([x, y, z], -1)
    def paint(t):
        a, v = t.get('a'), t.get('v')
        back = sample(1236-62*np.sin(a), 144+33*v)
        side = sample(776-54*np.cos(a), 156+27*v)
        return mix(back, side, fade(abs(np.sin(a)), .41, .88))

    w = f.trunk_weights()
    grid = Grid('storm collar', p*.001, paint=paint, bones=w, density=1.3, tags=('lining',),
                attrs={'a': arc, 'v': t})
    f.add(grid)
    lined(f, grid, 0x231f1b, 7)
    def trim(t):
        return sample(366+4*np.sin(t.get('angle')), 280+t.get('along')*19)
    path(f, 'storm collar binding', p[0], 6, trim, w, n=68, up=(0, 1, 0))
    for i in (0, -1):
        path(f, 'storm collar edge', p[:, i], 5, dye(0xb95b26), w, n=18)
        path(f, 'storm collar seam', p[:, i]+[0, 0, -5], 8, dye(0x251f1c), w, n=18)


def cinch(f, sample):
    def band(t):
        a, v = t.get('a'), t.get('v')
        front = sample(295+90*np.sin(a), v)
        back = sample(1239-89*np.sin(a), v)
        return mix(back, front, fade(np.cos(a), -.26, .32))
    ring(f, 'belt leather', [(1210, 0, 217, 209, -141, 418), (1205, 0, 232, 216, -151, 420),
        (1148, 0, 232, 214, -151, 441), (1141, 0, 223, 210, -144, 443)],
        'spine', band, 56, 16, power=2.39, density=1.6)
    steel = dye(0xb1a597)
    path(f, 'buckle frame', [(-43, 1211, 223), (0, 1212, 224), (42, 1211, 223), (48, 1205, 223),
        (48, 1145, 222), (42, 1139, 222), (-43, 1139, 222), (-48, 1145, 222),
        (-48, 1206, 223), (-43, 1211, 223)], 7, steel, 'spine', n=45, seg=8)
    path(f, 'buckle prong', [(-51, 1175, 222), (-43, 1175, 233), (-14, 1175, 218)], 4, steel, 'spine')
    for q in (-1, 1):
        for y in (1154, 1197):
            path(f, 'belt stud', [(q*78, y, 199), (q*78, y, 213)], 6, steel, 'spine', n=3, up=(0, 1, 0))
