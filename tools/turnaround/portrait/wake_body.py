"""Silas's fitted doublet, throat, boots and sleeves. Measurements are in millimetres."""
import numpy as np

from kit import limb_weights
from .cut import dye, mix, path, ring
from .sal import fade, g

BLACK = np.array([.155, .142, .163])
PLUM = np.array([.264, .174, .278])
IVORY = np.array([.677, .601, .482])
SILVER = dye(0xa59a90)
LEATHER = np.array([.159, .146, .152])


def fibres(t, tone, strength=.07):
    x, y, z = np.moveaxis(t.P*1000, -1, 0)
    stitch = np.sin((x-.91*z)*1.93+y*.14)*np.sin(y*1.37+.16*x)
    nap = np.sin(x*.53+z*.42-y*.27)*np.sin(y*.29+x*.31-z*.17)
    return tone*(1+strength*(.51*stitch+.49*nap))[..., None]


def rubbed(t, tone):
    x, y, z = np.moveaxis(t.P*1000, -1, 0)
    dirt = (.51+.49*np.sin(x*.32-z*.22)*np.sin(y*.31+z*.17))*np.sin(y*.071+x*.063)**4
    wear = .089*dirt+.12*g(y-416+z*.067, 126)+.04*np.sin(x*.034+z*.021+y*.08)
    return fibres(t, tone+.54*wear[..., None], .13)


def neck(f, portrait):
    weight = limb_weights([('face', 1.907, .028), ('neck', 1.805, .052), ('chest', None, 0)])

    def tendon(x, y, z, a, v):
        u = abs(x)
        line = g(u-14-.26*(y-1800), 5.8)*g(y-1837, 57)
        larynx = g(x+1, 11)*g(y-1824, 15)
        z += fade(np.cos(a), -.1, .62)*(4.1*line+4.9*larynx-2.4*g(x, 23)*g(y-1797, 15))

    def skin(t):
        a, v = t.get('a'), t.get('v')
        c, s = np.cos(a), np.sin(a)
        front = portrait(393+120*s*(.77+.22*v), 817+194*v)
        profile = portrait(1224-54*c, 791+199*v)
        col = mix(profile, front, fade(c, .03, .70))
        stain = g(s-.43, .19)*g(v-.35, .23)+.42*g(s+.35, .25)*g(v-.48, .31)
        return col*(1-.15*stain[..., None])

    sections = [
        (1947, 0, 26, 19, -52, 0), (1921, 0, 32, 33, -58, .07),
        (1895, 0, 34, 39, -55, .15), (1868, 0, 35, 41, -51, .27),
        (1837, 0, 33, 48, -51, .42), (1803, 0, 38, 57, -55, .59),
        (1778, 0, 54, 66, -61, .74), (1751, 0, 85, 77, -77, .89),
        (1721, 0, 111, 89, -89, 1)
    ]
    ring(f, 'wake neck', sections, weight, skin, 43, 10, shape=tendon, density=1.52)
    ring(f, 'inner mourning collar', [(1821, 0, 39, 54, -54, 0), (1815, 0, 42, 57, -56, .18),
         (1785, 0, 57, 72, -64, .62), (1753, 0, 89, 84, -79, 1)],
         weight, lambda t: fibres(t, BLACK*.72, .15), 34, 12, density=1.14)


def vest(f, alt=False):
    def shape(x, y, z, a, v):
        cloth = 2.3*np.sin(a*12-y*.066)+1.8*np.sin(10*a+y*.044)
        cloth *= .51+g(y-1501, 102)+.33*g(y-1233, 111)
        x += cloth*np.sin(a)
        z += cloth*np.cos(a)
        z += fade(np.cos(a), .21, .76)*(10*g(abs(x)-62, 50)*g(y-1613, 74)-5*g(x, 14)*g(y-1596, 118))
        split = 27*g(x, 18)+15*g(abs(x)-83, 34)-33*g(abs(x)-38, 22)
        y += split*fade(v, .84, 1)*fade(np.cos(a), .08, .70)

    def brocade(t):
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        vine = np.sin(.26*x+.019*y+2.4*np.sin(.091*y))**6
        vine *= np.cos(y*.18+.021*z)**4
        tone = .72*PLUM if alt else BLACK*.82
        placket = g(x, 5)*fade(z, 62, 105)
        return fibres(t, tone*(1+.21*vine-.21*placket)[..., None], .10)

    layers = [
        (1762, 0, 58, 77, -61, .04), (1735, 0, 102, 90, -73, .12),
        (1687, 0, 136, 128, -89, .21), (1632, 0, 134, 136, -103, .29),
        (1561, 0, 123, 132, -104, .37), (1486, 0, 115, 125, -97, .47),
        (1412, 0, 114, 131, -99, .59), (1338, 0, 117, 130, -106, .70),
        (1252, 0, 132, 137, -107, .81), (1184, 0, 134, 129, -102, .93),
        (1126, 0, 118, 111, -94, 1)
    ]
    body = ring(f, 'wake brocade vest', layers, f.trunk_weights(), brocade, 44, 24,
                shape=shape, density=1.35)
    for side in (-1, 1):
        points = [(27*side, 1584, 133), (27*side, 1508, 132), (32*side, 1440, 133),
                  (40*side, 1374, 135), (60*side, 1304, 119), (83*side, 1229, 99)]
        path(f, 'vest seam', points, 1.65, dye(0x473743), body.bones, n=35, up=(1, 0, 0))
        for i in range(5):
            y = 1570-i*55
            x = side*(30+1.6*i)
            z = 130+.002*(y-1430)-.12*abs(x)
            path(f, 'vest button', [(x, y, z), (x, y, z+6)], 7.1, SILVER, body.bones, n=4, seg=12,
                 up=(0, 1, 0))


def sleeves(f, alt=False):
    skin = 0xb9afb8 if alt else 0x6a6069

    def hand(t):
        return fibres(t, np.array([.40, .367, .396]) if alt else LEATHER, .18)

    f.hands(1.19, skin, glove=None if alt else 0x2c262d, bare=.87 if alt else .56,
            nail=0x504349, wide=.94, paint=hand)
    for j, sign in enumerate((-1, 1)):
        weights = f.arm_weights(j)
        x0, socket, z0 = f.joints[f'wrist{j}'][0]*1000
        # Tight above the forearm. Ease the hollow of the elbow into the gathers.
        def fold(x, y, z, a, v):
            r = 3*np.cos(7*a+.076*y)+2*np.sin(13*a-y*.063)
            r *= .69+g(y-1418, 68)+.37*g(y-1216, 81)
            x += np.sin(a)*r
            z += np.cos(a)*r
            y -= 14*fade(v, .31, 0)*(.57+.43*sign*np.sin(a))

        rows = [
            (1766, sign*138, 18, 47, -27, 0), (1738, sign*158, 45, 82, -63, .06),
            (1700, sign*178, 57, 89, -68, .13), (1642, sign*179, 55, 81, -64, .25),
            (1580, sign*177, 46, 71, -60, .36), (1505, sign*173, 43, 62, -53, .48),
            (1438, sign*171, 40, 60, -53, .56), (1371, sign*171, 42, 59, -51, .67),
            (1304, sign*171, 44, 60, -43, .75), (1244, sign*171, 41, 67, -28, .84),
            (1173, x0, 34, z0+36, z0-33, .91), (socket+83, x0, 28, z0+30, z0-26, .95),
            (socket+27, x0, 24, z0+26, z0-24, .98), (socket-5, x0, 21, z0+23, z0-23, 1)
        ]
        tone = .81*PLUM if alt else BLACK
        ring(f, 'wake sleeve', rows, weights, lambda t: fibres(t, tone, .17), 31, 23, shape=fold, density=1.30)
        cuff(f, sign, weights, alt, (x0, socket, z0))


def cuff(f, sign, weights, alt, wrist):
    x, y0, z0 = wrist
    tone = .72*PLUM if alt else .86*BLACK

    def bend(x, y, z, a, v):
        y += 9*np.cos(a)+7*sign*np.sin(a)

    grid = ring(f, 'wake cuff', [(y0+144, x, 41, z0+42, z0-39, 0), (y0+132, x, 41, z0+41, z0-39, .15),
         (y0+104, x, 40, z0+39, z0-36, .32), (y0+79, x, 36, z0+35, z0-32, .66),
         (y0+50, x, 31, z0+31, z0-31, .89), (y0+41, x, 29, z0+29, z0-29, 1)],
         weights, lambda t: fibres(t, tone), 40, 12, shape=bend, density=1.28)
    for edge in (0, -1):
        path(f, 'cuff binding', grid.P[edge]*1000, 2.9, dye(0xb8a78b), weights, n=41, seg=7, up=(0, 1, 0))
    for y in (y0+68, y0+96, y0+120):
        path(f, 'cuff button', [(x+sign*21, y, z0+30), (x+sign*22, y, z0+37)], 6, SILVER,
             weights, n=4, seg=10, up=(0, 1, 0))
    ring(f, 'shirt cuff', [(y0+53, x, 25, z0+25, z0-25, 0), (y0+43, x, 26, z0+26, z0-25, .16),
         (y0+4, x, 23, z0+24, z0-25, .87), (y0-4, x, 22, z0+23, z0-24, 1)],
         weights, lambda t: fibres(t, .77*IVORY, .11), 30, 10, shape=bend)
    # This inset continues under the hand's wrist seam as the grip bends.
    tone = np.array([.40, .367, .396]) if alt else LEATHER
    ring(f, 'grip wrist', [(y0+21, x, 22, z0+23, z0-23, 0), (y0+3, x, 21, z0+23, z0-22, .28),
         (y0-14, x, 21, z0+26, z0-22, .68), (y0-27, x, 22, z0+31, z0-24, 1)],
         weights, lambda t: fibres(t, tone, .11), 27, 10, density=.85)


def trousers(f, alt=False):
    def wrinkles(x, y, z, a, v):
        r = (2.4*np.sin(a*8+.054*y)+1.8*np.sin(a*11-.074*y))*(
            .56+g(y-744, 86)+.76*g(y-334, 73))
        x += np.sin(a)*r
        z += np.cos(a)*r
        y += 3.5*np.cos(3*a)*g(y-719, 51)

    for j, sign in enumerate((-1, 1)):
        weights = f.leg_weights(j)
        sections = [
            (1223, 89, 60, 112, -100, 0), (1157, 94, 66, 109, -104, .09),
            (1082, 98, 63, 99, -95, .2), (1003, 101, 56, 92, -82, .31),
            (924, 102, 54, 81, -78, .42), (839, 101, 51, 70, -73, .53),
            (752, 100, 48, 66, -71, .66), (685, 99, 43, 59, -65, .72),
            (614, 99, 45, 57, -62, .80), (536, 96, 43, 54, -61, .87),
            (464, 96, 40, 53, -57, .93), (380, 96, 33, 49, -53, 1)
        ]
        rows = [(y, sign*x, w, z, rear, v) for y, x, w, z, rear, v in sections]
        ring(f, 'wake trousers', rows, weights, lambda t: fibres(t, .76*BLACK, .16),
             31, 27, shape=wrinkles, density=1.16)
        boot(f, j, sign, weights, alt)


def boot(f, j, sign, weights, alt):
    x = sign*96

    def crease(x, y, z, a, v):
        r = (3.4*np.sin(.093*y+5*a)+2.2*np.cos(.18*y-7*a))*g(y-239, 93)
        z += np.cos(a)*r
        x += np.sin(a)*r

    rows = [(421, 36, 52, -50, .0), (410, 42, 57, -59, .03), (386, 42, 59, -58, .09),
            (336, 37, 53, -55, .19), (284, 35, 53, -53, .31), (226, 35, 63, -52, .43),
            (183, 34, 81, -55, .52), (142, 42, 114, -56, .64), (97, 49, 160, -55, .75),
            (69, 53, 206, -53, .85), (43, 53, 214, -52, .94), (29, 51, 209, -51, 1)]
    ring(f, 'wake boot leather', [(y, x, w, a, b, v) for y, w, a, b, v in rows], weights,
         lambda t: rubbed(t, LEATHER*.69), 36, 15, power=2.61, shape=crease, density=1.44)
    foot = f'foot{j}'
    ring(f, 'boot welt', [(46, x, 54, 211, -53, 0), (42, x, 57, 217, -56, .2),
         (31, x, 57, 218, -57, .81), (27, x, 56, 215, -56, 1)],
         foot, dye(0x4e4140), 39, 6, power=2.8)
    ring(f, 'boot sole', [(28, x, 55, 214, -56, 0), (22, x, 57, 215, -56, .22),
         (12, x, 55, 213, -54, .74), (9, x, 52, 210, -52, 1)],
         foot, dye(0x2b2426), 38, 6, power=2.88)
    ring(f, 'boot heel', [(32, x, 44, 27, -53, 0), (19, x, 46, 28, -56, .34),
         (6, x, 43, 26, -54, 1)], foot, dye(0x31282b), 28, 7, power=3.5)
    top = [(x+sign*11, y, z) for y, z in [(415, 55), (375, 61), (329, 56), (279, 59),
           (227, 67), (185, 85), (136, 121), (102, 152)]]
    path(f, 'boot seam', top, 1.7, dye(0x534641), weights, n=38, seg=6, up=(1, 0, 0))
    for y, z in [(398, 57), (364, 59), (332, 58), (295, 55), (258, 59), (220, 66), (185, 83)]:
        if not alt or y in (398, 332, 258, 185):
            path(f, 'boot band', [(x-sign*24, y-8, z-10), (x, y, z+5), (x+sign*24, y+5, z-6)],
                 4.1, dye(0x504146), weights, n=8, seg=7, flat=.47)
            xx = x+sign*26
            path(f, 'boot button', [(xx, y+4, z-9), (xx, y+4, z-2)], 4.3, SILVER, weights,
                 n=4, seg=9, up=(0, 1, 0))
