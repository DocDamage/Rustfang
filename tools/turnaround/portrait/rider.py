"""Vivi's cropped biker leathers, cotton wrap and skin. Dimensions are millimetres."""
import numpy as np

from kit import Grid, limb_weights, plate
from .cut import dye, lined, mix, path, ring
from .sal import fade, g


def project(sample, front, edge, back, flank=None, side=1):
    """Bands of reference landmarks. Blend through the photographed profile at the side seam."""
    def paint(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)

        def span(stations, u):
            rows, lo, hi = np.array(stations).T
            l, r = np.interp(row, rows, lo), np.interp(row, rows, hi)
            return sample(l+(r-l)*(.5+.49*u), row)

        fr = span(front, s)
        re = span(back, -s)
        base = mix(re, fr, fade(c, -.46, .48))
        if flank is not None:
            prof = span(flank, -c)
            base = mix(base, prof, fade(abs(c), edge, .12)*(.77+.23*side*s))
        return base
    return paint


def core(f, sample, portrait):
    weight = limb_weights([('face', 1824*.001, .018), ('neck', 1720*.001, .04), ('chest', None, 0)])
    # Follow the cylindrical throat into the trapezius. Three slits sit on her left.
    def scar(y, a):
        line = y-1791-26*np.sin(a-.6)
        window = g(a-1.17, .33)*fade(y, 1729, 1766)*fade(y, 1851, 1830)
        return (g(line+29, 2.8)+g(line, 2.6)+g(line-29, 2.5))*window

    def skin(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        front = portrait(382+121*s, 790+(row-151)*.37)
        flank = portrait(1182-53*c, 738+(row-151)*.74)
        chest = sample(313+np.interp(row, [138, 178, 219, 242], [24, 29, 41, 26])*s,
                       np.clip(row, 145, 238))
        col = mix(flank, front, fade(c, .29, .89))
        col = mix(col, chest, fade(row, 167, 215)*fade(c, .18, .73))
        return mix(col, np.array([.28, .117, .132]), scar(t.P[..., 1]*1000, a)*.77)

    def throat(x, y, z, a, v):
        relief = 4*g(abs(x)-31, 9)*g(y-1736, 69)*fade(np.cos(a), .2, .92)-4*scar(y, a)
        x += np.sin(a)*relief
        z += np.cos(a)*relief

    ring(f, 'throat', [(1923, 0, 1, -59, -61, 138), (1912, 0, 40, -26, -74, 138),
         (1888, 0, 53, -1, -88, 144), (1857, 0, 52, 20, -86, 148),
         (1839, 0, 48, 40, -81, 157), (1803, 0, 48, 55, -80, 171),
         (1769, 0, 57, 68, -86, 190), (1735, 0, 79, 83, -95, 203),
         (1689, 0, 122, 104, -105, 220), (1650, 0, 136, 112, -101, 233),
         (1604, 0, 135, 119, -97, 238)], weight, skin, 48, 10, shape=throat, density=1.28)

    def fold(x, y, z, a, v):
        c = fade(np.cos(a), .14, .92)
        belly = 6*g(y-1265, 62)-7*g(x-12, 10)*g(y-1270, 8)
        chest = 25*g(abs(x)-69, 48)*g(y-1513, 49)-11*g(x, 23)*g(y-1536, 47)
        folds = 4*np.sin(.127*y+.026*x)*g(y-1420, 76)
        z += c*(belly+chest+folds)

    def cotton(t):
        a, row = t.get('a'), t.get('v')
        s = np.sin(a)
        c = np.cos(a)
        front = sample(323+np.interp(row, [238, 259, 288, 327], [23, 29, 39, 28])*s,
                       np.maximum(row, 251-10*s)+5*g(s-.20, .44)*g(row-250, 27))
        side = sample(674+7*(1-c), np.clip(row+4, 263, 322))
        return mix(side, front, fade(c, .16, .72))

    def wrap_edge(x, y, z, a, v):
        fold(x, y, z, a, v)
        y -= fade(v, 276, 239)*fade(np.cos(a), .18, .95)*(17+31*g(x-9, 78))
        y += 4*np.sin(5*a)*g(y-1452, 14)

    weights = f.trunk_weights()
    ring(f, 'wrap top', [(1722, 0, 98, 102, -92, 241), (1669, 0, 138, 110, -94, 233),
         (1606, 0, 153, 140, -101, 253), (1547, 0, 141, 153, -101, 283),
         (1488, 0, 126, 144, -105, 310), (1447, 0, 117, 128, -101, 327)],
         weights, cotton, 52, 11, shape=wrap_edge, density=1.16)

    def abdomen(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        nx, ny, _ = np.moveaxis(t.P*1000, -1, 0)
        x = 316+np.interp(row, [335, 354, 372, 382], [31, 42, 49, 43])*s
        front = sample(x, np.clip(354+(row-333)*.54, 355, 381-9*abs(s)**1.4))
        navel = g(nx-7, 7)*g(ny-1283, 4)*fade(c, .72, .97)
        front = mix(front, np.array([.34, .23, .28]), .78*navel)
        back = sample(1222-54*s, np.clip(row+10, 354, 388-10*abs(s)))
        return mix(back, front, fade(c, -.45, .65))

    ring(f, 'waist skin', [(1454, 0, 115, 125, -96, 333), (1415, 0, 109, 115, -94, 350),
         (1360, 0, 112, 115, -94, 370), (1310, 0, 124, 125, -106, 377),
         (1250, 0, 146, 138, -115, 381), (1228, 0, 143, 111, -106, 383)],
         weights, abdomen, 46, 12, shape=fold, density=1.08)


def jacket(f, sample):
    # Zipper, cropped hem and shoulder seams share the curves of the folded leather.
    stations = np.array([
        (1717, 110, 64, -101, 71, 182), (1677, 174, 113, -118, 84, 199),
        (1634, 200, 144, -120, 126, 216), (1583, 172, 160, -116, 119, 240),
        (1545, 161, 163, -111, 101, 261), (1482, 147, 158, -106, 83, 296),
        (1428, 134, 144, -105, 76, 324), (1386, 128, 139, -100, 73, 342)], float)
    i = np.linspace(0, len(stations)-1, 36)
    y, w, fr, bk, gap, row = [np.interp(i, np.arange(len(stations)), s)[:, None] for s in stations.T]
    u = np.linspace(0, 1, 59)[None, :]
    a = np.arcsin(gap/w)*(1-2*u)+2*np.pi*u
    s, c = np.sin(a), np.cos(a)
    rim = np.minimum(u, 1-u)
    roll = 10*g(rim, .056)*g(y-1630, 99)
    wrinkle = 5*np.cos(9*a+.038*y)*g(y-1486, 95)+3*np.sin(16*a-.047*y)*g(y-1440, 93)
    x = s*(w+wrinkle)
    z = .5*(fr+bk)+(.5*(fr-bk)+wrinkle)*c+roll
    h = y-16*c*fade(y, 1584, 1706)+11*np.cos(a*2)*g(y-1394, 26)

    def paint(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        sign = np.sign(s)
        width = np.interp(row, [182, 202, 241, 286, 342], [50, 84, 88, 76, 61])
        opening = np.interp(row, [182, 202, 241, 286, 342], [38, 55, 46, 55, 56])
        edge = np.interp(row, stations[:, 5], np.arcsin(stations[:, 4]/stations[:, 1]))
        progress = fade(np.arccos(c), edge, 1.63)
        front = sample(310+sign*(opening+(width-opening)*progress), row)
        profile = sample(747-58*c, row)
        back = sample(1226-92*s, row+3+6*abs(s))
        return mix(mix(back, profile, fade(c, -.8, -.19)), front, fade(c, .06, .53))

    bones = f.trunk_weights()
    grid = Grid('rider leather', np.stack([x, h, z], -1)*.001, bones=bones, paint=paint, density=1.27,
                tags=('lining',), attrs={'a': a, 'v': np.broadcast_to(row, a.shape)})
    f.add(grid)
    lined(f, grid, 0x28222c, 3.8)
    for side in (0, -1):
        points = grid.P[:, side]*1000
        path(f, 'zipper welt', points, 3.2, dye(0x45392f), bones, n=35, up=(1, 0, 0))
        teeth = points[7:]+[0, 0, 3.8]
        def zipper(t):
            return mix(np.array([.17, .14, .12]), np.array([.71, .65, .54]),
                       .24+.68*np.cos(t.get('along')*150)**6)
        path(f, 'zipper brass', teeth, 2.0, zipper, bones, seg=6, n=28, up=(0, 1, 0))
        x, y, z = teeth[-1]
        path(f, 'zipper pull', [(x, y, z), (x+4, y-12, z+5), (x-1, y-28, z+4),
             (x-6, y-13, z+4), (x, y, z)], 2, dye(0x887862), bones, n=10)


def collar(f, sample):
    a, v = np.meshgrid(np.linspace(.87, 2*np.pi-.87, 55), np.linspace(0, 1, 13))
    s, c = np.sin(a), np.cos(a)
    edge = fade(c, -.22, .70)
    flare = (26+39*edge)*v
    x = (88+flare+21*edge*(1-v))*s
    y = 1712+(65+17*edge)*v-53*edge*(1-v)+5*np.sin(3*a)
    z = -22+(76+22*v)*c+35*edge+(27*v+22*(1-v))*edge
    bones = f.trunk_weights()

    def gold(t):
        a, v = t.get('u'), t.get('v')
        return sample(264+15*np.sin(a), 182-v*19+3*np.cos(a))

    grid = Grid('collar leather', np.stack([x, y, z], -1)*.001, bones=bones, density=1.14,
                attrs={'u': a, 'v': v}, tags=('lining',), paint=gold)
    f.add(grid)
    lined(f, grid, 0x332c2a, 4)
    path(f, 'collar welt', grid.P[-1]*1000, 3.3, dye(0x403023), bones, n=53, seg=6, up=(0, 1, 0))


def arms(f, sample):
    # Work the rolled leather around the axis, with tension folds above the cuff.
    def glove(t):
        return sample(150+10*np.sin(6*t.u), 524+20*(t.v-.5))

    f.hands(.99, 0xa192a1, glove=0x342b31, bare=.70, wide=1.04, paint=glove)
    for j, sign in enumerate((-1, 1)):
        bones = f.arm_weights(j)
        paint = project(sample, [(191, 195, 219), (216, 185, 225), (310, 180, 224), (369, 189, 212)],
                        .8, [(191, 1113, 1139), (216, 1109, 1147), (307, 1101, 1158), (366, 1091, 1132)],
                        [(191, 775, 805), (223, 767, 810), (305, 762, 809), (370, 771, 801)], -sign)

        def drape(x, y, z, a, v):
            cuff = g(y-1326, 57)
            drape = (5*np.cos(5*a+y*.048)+4*np.sin(9*a-y*.028))*(.6+cuff)
            x += drape*np.sin(a)
            z += drape*np.cos(a)
            y -= 26*fade(v, 235, 182)*(.64+.36*sign*np.sin(a))

        ring(f, 'sleeve leather', [
             (1712, sign*132, 19, 52, -41, 194), (1684, sign*177, 56, 101, -72, 201),
             (1637, sign*206, 65, 110, -83, 220), (1580, sign*222, 62, 105, -71, 245),
             (1505, sign*224, 54, 90, -66, 281), (1434, sign*226, 52, 80, -57, 318),
             (1394, sign*226, 60, 84, -60, 332), (1340, sign*226, 59, 84, -64, 352),
             (1315, sign*226, 45, 67, -52, 365), (1332, sign*226, 39, 63, -47, 361)],
             bones, paint, 36, step=15, shape=drape, density=1.13)

        def forearm(t, sign=sign):
            a, row = t.get('a'), t.get('v')
            pos = np.interp(row, [353, 392, 430, 461],
                            [188, 175, 161, 152] if sign < 0 else [420, 435, 447, 456])
            return sample(pos+11*np.sin(a), row)
        ring(f, 'forearm skin', [
             (1352, sign*226, 40, 62, -46, 356), (1301, sign*226, 42, 62, -44, 365),
             (1246, sign*226, 43, 68, -43, 393), (1177, sign*226, 36, 61, -33, 428),
             (1100, sign*226, 30, 46, -27, 457), (1049, sign*226, 27, 38, -22, 460)],
             bones, forearm, 30, 13, density=1.05)
        ring(f, 'glove cuff', [(1101, sign*226, 31, 47, -27, 459), (1096, sign*226, 39, 52, -34, 464),
             (1062, sign*226, 36, 50, -31, 477), (1052, sign*226, 31, 45, -26, 479)],
             bones, lambda t: sample(151+8*np.sin(t.get('a')), t.get('v')), 30, 10)
        def badge(x, y, d, sign=sign):
            return np.stack([sign*226+x, y, 40+d-.009*x*x], -1)*.001
        f.add(plate('glove badge', [(-20, 1029), (20, 1028), (17, 1005), (-21, 1007)],
                    4, badge, bones=f'wrist{j}', paint=dye(0xb49427), crease=68))


def leathers(f, sample, portrait):
    core(f, sample, portrait)
    jacket(f, sample)
    collar(f, sample)
    arms(f, sample)
