"""Waxed sea-green leather and the split tail of Vivi's Reef Ripper coat."""
import numpy as np

from actor import chain
from kit import Grid
from .cut import dye, lined, mix, path, ring
from .rider import core
from .sal import fade, g

TEAL = np.array([.153, .269, .267])
BONE = np.array([.69, .588, .454])


def leather(a, y, swatch):
    # Grain stays continuous down a cut panel, with scuffed raised creases.
    wrinkle = 1+.11*np.sin(11*a+.047*y)+.08*np.cos(22*a-.021*y)
    grain = np.sin(a*181+y*.579)*np.cos(a*229-y*.713)
    return swatch*(wrinkle+.044*grain)[..., None]


def clean_leather(sample, a, v):
    swatch = sample(1190+4*np.sin(a*5+v*.035), 316+4*np.cos(v*.051-a*3))
    return .44*np.minimum(swatch, TEAL*1.10)+.56*TEAL


def yoke(f, sample):
    stations = np.array([
        (1746, 118, 72, -90, 76, 172), (1709, 165, 113, -107, 91, 188),
        (1655, 212, 151, -123, 140, 212), (1595, 184, 176, -122, 132, 242),
        (1541, 169, 177, -114, 113, 268), (1485, 152, 168, -112, 91, 292),
        (1418, 135, 151, -108, 64, 326), (1350, 132, 138, -107, 47, 359),
        (1290, 149, 153, -122, 32, 390), (1220, 166, 163, -135, 37, 420)
    ], float)
    i = np.linspace(0, len(stations)-1, 34)
    y, w, front, back, gap, row = [np.interp(i, np.arange(len(stations)), s)[:, None] for s in stations.T]
    u = np.linspace(0, 1, 55)[None, :]
    opening = np.arcsin(gap/w)
    a = opening*(1-2*u)+2*np.pi*u
    c, s = np.cos(a), np.sin(a)
    fold = 4*np.cos(9*a+.033*y)+3*np.sin(14*a-.027*y)+9*g(np.minimum(u, 1-u), .044)*g(y-1584, 129)
    x = (w+fold)*s
    z = .5*(front+back)+(.5*(front-back)+fold)*c
    h = y-22*c*fade(y, 1590, 1746)+6*np.sin(5*a)*g(y-1470, 130)
    weights = f.trunk_weights()

    def paint(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        edge = np.interp(row, stations[:, 5], np.arcsin(stations[:, 4]/stations[:, 1]))
        lapel = fade(np.arccos(c), edge, 1.75)
        plain = clean_leather(sample, a, row)
        front = sample(376+7*lapel, np.clip(row, 221, 307))
        front = mix(plain, np.minimum(front, TEAL*1.20), .22*fade(row, 183, 239)*fade(row, 327, 282))
        badge = sample(1241-91*s, 230+(row-220)*1.21)
        mark = fade(-c, .63, .93)*fade(row, 200, 224)*fade(row, 307, 279)
        mark *= fade(badge[..., 0]-badge[..., 2], .04, .20)
        col = mix(mix(plain, front, fade(c, -.08, .73)), badge, mark)
        return leather(a, t.P[..., 1]*1000, col)

    p = np.stack([x, h, z], -1)*.001
    coat = f.add(Grid('reef coat', p, bones=weights, paint=paint, density=1.46,
                      attrs={'a': a, 'v': np.broadcast_to(row, a.shape)}, tags=('lining',)))
    lined(f, coat, 0x39303e, 3.8)
    for k in (0, -1):
        seam = p[:, k]*1000
        radius = 2.1+1.3*g(seam[:, 1]-1590, 120)
        path(f, 'lapel binding', seam, radius, dye(0xbab292), weights, n=46, up=(1, 0, 0))
        path(f, 'lapel topstitch', seam+[4*(-1 if k else 1), 0, 2], .8, dye(0x57534b),
             weights, n=46, seg=5, up=(1, 0, 0))
        rows = np.arange(20)
        columns = np.arange(6) if k == 0 else -1-np.arange(6)
        flap = p[rows[:, None], columns].copy()
        rise = fade(rows, 0, 5)*fade(rows, 19, 12)
        flap[..., 2] += (.001+.008*rise[:, None])*np.cos(np.linspace(0, 1.57, 6))
        layer = f.add(Grid('lapel leather', flap, paint=lambda t: clean_leather(sample, t.u*2, t.v*47),
                           bones=weights, flip=k < 0, density=1.35, tags=('lining',)))
        lined(f, layer, 0x2b3635, 2.2)


def collar(f, sample):
    u, v = np.meshgrid(np.linspace(0, 1, 47), np.linspace(0, 1, 11))
    a = .8+(2*np.pi-1.6)*u
    c, s = np.cos(a), np.sin(a)
    tips = fade(c, -.04, .65)
    x = s*(126+(27+31*tips)*v)
    y = 1697+(78+37*tips)*v+9*np.cos(4*a)-25*tips
    z = -15+c*(95+17*v)+14*tips+25*tips*v*v
    p = np.stack([x, y, z], -1)*.001
    weights = f.trunk_weights()

    def paint(t):
        u, v = t.u, t.v
        outer = clean_leather(sample, u*6.28, v*85)
        return mix(outer, BONE, fade(v, .89, .98)*.57)

    collar = f.add(Grid('reef collar leather', p, bones=weights, paint=paint, density=1.18,
                        flip=True, tags=('lining',)))
    lined(f, collar, 0x293838, 4)
    path(f, 'collar binding', p[-1]*1000, 3.0, dye(0xc9bc9d), weights, n=60, up=(0, 1, 0))
    for k in (0, -1):
        path(f, 'collar binding', p[:, k]*1000, 2.7, dye(0xc9bc9d), weights, n=17, up=(1, 0, 0))


def tails(f, sample):
    for sign, side in ((-1, 'left'), (1, 'right')):
        suffix = '0' if sign < 0 else '1'
        bones = chain(f, [key+suffix for key in ('cloth', 'hem', 'train')], 'hips',
                      [(sign*58, 405, 787), (sign*98, 532, 840), (sign*123, 686, 894),
                       (sign*154, 865, 911)], 'cloth', sign, .72)
        a, v = np.meshgrid(np.linspace(0, 1, 49), np.linspace(0, 1, 29))
        # Jagged double panels. Their central edges are separate from the belt down.
        first = g(a-.14, .128)
        second = .67*g(a-.55, .148)+.37*g(a-.93, .09)
        bite = 47*np.sin(a*61)*g(a-.59, .49)+18*np.sin(a*121)
        low = 749-467*first-283*second+bite
        start = .455+2.687*a
        orbit = start+v*(.67*(1-a)-.14*a)
        c, s = np.cos(orbit), np.sin(orbit)
        flare = v*(127+16*np.sin(a*10))
        fold = (11*np.cos(a*22+v*3.5)+9*np.sin(a*49-v*5))*fade(v, .02, .47)
        x = sign*s*(172+flare+fold)+sign*v**1.5*33
        y = 1241-v*(1241-low)+7*np.sin(a*11+v*17)*fade(v, .05, .5)
        z = -7+(151+52*v+fold)*c-105*v**1.44
        p = np.stack([x, y, z], -1)*.001

        def paint(t, sign=sign):
            a, v = t.u, t.v
            plain = clean_leather(sample, a*8, 101+v*502)
            rear = sample(1240-sign*(64+17*np.sin(a*3+v*16)), 451+31*np.cos(a*7-v*11))
            col = .13*np.minimum(rear, TEAL*1.18)+.87*plain
            edge = fade(v, .825+.06*np.cos(a*13), .968+.02*np.cos(a*13))
            edge = np.maximum(edge, fade(a, .024, 0)*.95)
            wear = .88+.13*np.cos(124*a-13*v)+.069*np.sin(a*435-v*353)
            return mix(leather(a*3.14, t.P[..., 1]*1000, col), BONE*wear[..., None], edge)

        tail = f.add(Grid('reef tail '+side, p, bones=bones, paint=paint, density=1.48,
                          tags=('lining',), flip=sign < 0))
        lined(f, tail, 0x443649, 4.8)
        path(f, 'tail welt', p[:, 0]*1000, 2.4, dye(0xbeb090), bones, n=45, up=(1, 0, 0))


def sleeves(f, sample, neutral):
    def glove(t):
        return sample(143+9*np.sin(5*t.u), 504+19*(t.v-.5))

    f.hands(.99, 0xa192a1, glove=0x29292d, bare=.69, claw=(11, 0xded0b8), wide=1.03, paint=glove)
    for j, sign in enumerate((-1, 1)):
        bones = f.arm_weights(j)

        def drape(x, y, z, a, v):
            fold = (4*np.sin(a*7+y*.064)+3*np.cos(a*11-y*.047))*(.47+g(y-1339, 52))
            x += np.sin(a)*fold
            z += np.cos(a)*fold
            y -= 22*fade(v, 244, 188)*(.56+.44*sign*np.sin(a))

        def paint(t):
            a, v = t.get('a'), t.get('v')
            s = np.sin(a)
            side = sample(757+7*s, np.clip(v, 291, 342))
            plain = clean_leather(sample, a, v)
            col = mix(plain, np.minimum(side, TEAL*1.18), .33*fade(np.cos(a), -.48, .52))
            return leather(a, t.P[..., 1]*1000, col)

        ring(f, 'reef sleeve leather', [
             (1710, sign*132, 20, 51, -40, 189), (1683, sign*166, 47, 92, -68, 196),
             (1645, sign*202, 62, 103, -77, 215), (1580, sign*224, 59, 100, -71, 242),
             (1502, sign*226, 51, 86, -64, 285), (1428, sign*226, 50, 80, -63, 322),
             (1392, sign*226, 60, 91, -69, 336), (1352, sign*226, 59, 86, -67, 359),
             (1319, sign*226, 44, 70, -52, 370), (1334, sign*226, 39, 65, -47, 362)],
             bones, paint, 32, step=19, shape=drape, density=1.17)

        def cuff(t):
            a, v = t.get('a'), t.get('v')
            trim = BONE*(.82+.08*np.cos(a*13)+.04*np.sin(a*154))[..., None]
            return mix(clean_leather(sample, a, v), trim, fade(v, 362, 369))

        ring(f, 'sleeve cuff', [(1368, sign*226, 60, 90, -69, 353), (1357, sign*226, 65, 93, -72, 357),
             (1343, sign*226, 63, 90, -71, 362), (1330, sign*226, 58, 84, -65, 367),
             (1317, sign*226, 46, 74, -56, 371)],
             bones, cuff, 32, 9, density=1.05)

        def forearm(t, sign=sign):
            row = t.get('v')
            x = np.interp(row, [353, 392, 430, 461],
                          [188, 175, 161, 152] if sign < 0 else [420, 435, 447, 456])
            return neutral(x+11*np.sin(t.get('a')), row)

        ring(f, 'forearm skin', [
             (1352, sign*226, 39, 61, -45, 356), (1301, sign*226, 42, 62, -44, 365),
             (1246, sign*226, 43, 68, -43, 393), (1177, sign*226, 36, 61, -33, 428),
             (1100, sign*226, 30, 46, -27, 457), (1049, sign*226, 27, 38, -22, 460)],
             bones, forearm, 28, 16, density=1.18)

        ring(f, 'glove cuff', [(1101, sign*226, 30, 46, -27, 466), (1096, sign*226, 37, 51, -33, 472),
             (1063, sign*226, 36, 49, -31, 483), (1051, sign*226, 31, 43, -26, 491)],
             bones, lambda t: sample(143+8*np.sin(t.get('a')), t.get('v')), 31, 9)


def garments(f, sample, portrait, neutral):
    core(f, neutral, portrait)

    def cotton(t):
        x, y, _ = np.moveaxis(t.P*1000, -1, 0)
        diagonal = y-.24*x
        seam = g(diagonal-1557, 3.6)+.7*g(diagonal-1516, 3)+.83*g(diagonal-1411, 4)
        seam += .68*g(y+.16*x-1461, 4.8)
        grain = .023*np.sin(x*1.7+y*.24)*np.sin(y*1.44-x*.19)
        wear = .04*g(x+28, 49)*g(y-1392, 54)+.031*g(x-55, 38)*g(y-1553, 89)
        color = np.array([.717, .649, .555])
        return color*(1-.13*seam-wear+grain)[..., None]

    upper = next(grid for grid in f.grids if grid.name == 'wrap top')
    lower = next(grid for grid in f.grids if grid.name == 'waist skin')
    lower.name = 'lower wrap'
    upper.paint = lower.paint = cotton
    yoke(f, sample)
    collar(f, sample)
    tails(f, sample)
    sleeves(f, sample, neutral)
