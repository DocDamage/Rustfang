"""Muck's throat, bib, fitted sleeves, trousers and drainage boots."""
import numpy as np

from kit import rgb
from .cut import dye, mix, path, ring
from .muck_face import pore
from .muck_surface import noise
from .sal import fade, g

PLUM = rgb(0x574250)
PLUM_EDGE = rgb(0x76616d)
OLIVE = rgb(0x454531)
OCHRE = rgb(0xa37531)
IRON = rgb(0x4d4541)
BRASS = rgb(0xad8745)
APRON = rgb(0x454148)
LEATHER = rgb(0x56473e)
RUBBER = rgb(0x302b29)
LIME = rgb(0xb2b821)


def tone(col):
    return lambda _: col


def grain(t, col, textile=.64, dirt=.23):
    x, y, z = np.moveaxis(t.P*1000, -1, 0)
    # The pigment has high-frequency fibres, smaller stains and diffuse grime.
    thread = np.sin(2.8*y+.047*x)*np.sin(2.7*x+.99*z)
    salt = noise(x, y, z, .30)
    cloud = noise(x, y, z, .026)
    stain = noise(x, y, z, .068)
    fleck = np.maximum(0, .65*salt+.44*cloud+.22*stain)**3.6
    damp = np.maximum(0, -.14*salt+.37*cloud+.40*stain)
    grime = np.array([.263, .215, .160])
    weathered = mix(col*(1+.031*textile*thread)[..., None], grime, damp*.51*dirt)
    return weathered+(.197*fleck+.023*salt)[..., None]


def metal(col, strain=1.):
    def paint(t):
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        oxide = noise(x, y, z, .059)*.86+noise(x, y, z, .17)*.31
        scrape = np.maximum(0, np.sin(y*.59+.069*x+.104*z)*noise(x, y, z, .10))**4
        dark = np.array([.267, .176, .118])
        base = mix(col, dark, fade(oxide, .13, .75)*.72*strain)
        return base+.135*scrape[..., None]
    return paint


def flesh(alt, pale=0.):
    base = rgb(0x716443 if not alt else 0x735b64)
    throat = rgb(0xa68868 if not alt else 0xa78370)

    def paint(t):
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        a = fade(z, -36, 153)*(pale+.17*noise(x, y, z, .031))
        shade = 1+.29*pore(x, y, z)+.21*noise(x, y, z, .012)
        fleck = noise(x, y, z, .37)*noise(x+11, y, z, .24)
        return mix(base, throat, np.clip(a, 0, 1))*shade[..., None]+.19*fleck[..., None]
    return paint


def torso(f, sample, alt):
    rows = [
        (1290, 0, 121, 105, -151, 0), (1263, 0, 181, 146, -179, .03),
        (1221, 0, 232, 185, -205, .09), (1171, 0, 294, 225, -246, .17),
        (1118, 0, 315, 262, -275, .24), (1050, 0, 313, 294, -293, .33),
        (966, 0, 319, 335, -315, .45), (879, 0, 331, 391, -341, .55),
        (792, 0, 326, 413, -346, .65), (699, 0, 318, 399, -329, .76),
        (615, 0, 303, 366, -305, .87), (557, 0, 288, 333, -274, .93),
        (503, 0, 266, 278, -231, .98), (463, 0, 175, 120, -99, 1)
    ]

    def shape(x, y, z, a, v):
        s, c = np.sin(a), np.cos(a)
        r = 6*np.sin(11*a+.027*y)+4.5*np.sin(17*a-.031*y)
        r += 11*g(y-812+32*np.cos(a*3)+19*np.sin(a*3), 18)
        r += 7*np.cos(19*a-.051*y)*g(y-1030, 155)+9*g(y-611+40*np.cos(a*3), 16)
        x += r*s
        z += r*c

    skin = flesh(True, .65)

    def paint(t):
        a = t.get('a')
        c, s = np.cos(a), np.sin(a)
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        if alt:
            color = grain(t, OCHRE, .43, .51)
            dust = fade(noise(x, y, z, .029)+.54*noise(x, y, z, .082), .14, .69)
            color = mix(color, np.array([.376, .297, .195]), .31*dust)
            breast = fade(y, 1008+12*np.cos(a*3), 1056+12*np.cos(a*3))
            return mix(color, skin(t), breast)
        color = grain(t, PLUM, .86, .66)
        grime = fade(noise(x, y, z, .032)+.41*noise(x, y, z, .097), .22, .71)
        color = mix(color, np.array([.377, .321, .244]), grime*.26)
        tape = g(abs(s)-(.59+.18*fade(y, 1030, 889)), .042)
        tape *= fade(y, 895, 951)*fade(y, 1193, 1156)
        color = mix(color, grain(t, LIME, .47, .74), .9*tape)
        # The black-backed safety stencil is sampled from the wardrobe photograph.
        emblem = sample(1251-abs(z/160)*x*.359, 123+(1156-y)*.259)
        mark = fade(emblem[..., 1]-emblem[..., 2], .10, .29)*fade(abs(x), 157, 120)
        mark *= fade(c, -.55, -.85)*fade(y, 841, 895)*fade(y, 1192, 1142)
        return mix(color, emblem, .86*mark)

    grid = ring(f, 'Muck waders bib' if alt else 'Muck work jacket', rows, f.coat_weights(690, .35),
                paint, 60, 15, power=2.27, shape=shape, density=1.5)
    return grid


def arms(f, alt):
    skin = flesh(alt)
    f.hands(1.61, 0x8e7352 if not alt else 0x846576, nail=0x554137 if not alt else 0x554049,
            wide=1.10, paint=skin)
    for side in (-1, 1):
        j = int(side > 0)
        weights = f.arm_weights(j)
        x, wrist, z = f.joints[f'wrist{j}'][0]*1000
        elbow = f.joints[f'hand{j}'][0][1]*1000
        shoulder = f.joints[f'arm{j}'][0][1]*1000
        shift = z+4*1.61*f.k*1000
        rows = [
            (shoulder+96, x-side*30, 27, z+23, z-21, 0),
            (shoulder+66, x-side*21, 64, z+65, z-59, .04),
            (shoulder, x, 98, z+104, z-95, .11),
            (shoulder-88, x+side*5, 107, z+113, z-103, .21),
            (shoulder-151, x, 95, z+105, z-96, .28),
            (elbow+59, x, 93, z+94, z-85, .40),
            (elbow, x, 81, z+84, z-77, .53),
            (elbow-61, x, 73, z+82, z-70, .64),
            (wrist+161, x, 66, z+76, z-63, .76),
            (wrist+90, x, 59, z+64, z-46, .87),
            (wrist+41, x, 47, shift+51, shift-48, .94),
            (wrist+8, x, 38, shift+42, shift-40, .98),
            (wrist-23, x, 30, shift+35, shift-36, 1)
        ]

        def flex(xx, y, zz, a, v):
            # Forearms and rolled canvas remain continuous round the elbow.
            r = (3.5*np.sin(a*8+.064*y)+2.8*np.sin(a*11-.084*y))*(.45+g(y-elbow, 111))
            r += 5*g(y-elbow+34*np.sin(a*2), 20)*np.cos(a)
            xx += r*np.sin(a)
            zz += r*np.cos(a)

        def paint(t):
            a = t.get('a')
            y = t.P[..., 1]*1000
            coat = grain(t, PLUM, .88, .57)
            band = fade(y, elbow+39, elbow+60)*fade(y, elbow+98, elbow+79)
            safety = fade(np.cos(a), -.05, .95)*band
            return mix(coat, grain(t, LIME, .42, .59), safety*.85)

        if alt:
            ring(f, 'Muck forearm skin', rows, weights, skin, 39, 15, shape=flex, density=1.17)
            cuff(f, alt, x, wrist, shift, elbow, j, weights)
        else:
            junction = elbow-29
            reverse = np.asarray(rows[::-1])
            cut = [np.interp(junction, reverse[:, 0], column) for column in reverse.T]
            covered = [row for row in rows if row[0]>junction]+[cut]
            exposed = [cut]+[row for row in rows if row[0]<junction]
            ring(f, 'Muck forearm sleeve', covered, weights, paint, 39, 15, shape=flex, density=1.17)
            ring(f, 'Muck forearm skin', exposed, weights, skin, 39, 15, shape=flex, density=1.17)
            cuff(f, alt, x, wrist, z, elbow, j, weights)
        for i, (a, lift, width) in enumerate([
            (.92, 105, 13), (1.29, 128, 19), (1.51, 149, 11), (1.19, 156, 9),
            (1.61, 121, 7), (1.12, 163, 8), (1.76, 156, 13)
        ]):
            y = wrist+lift+60*alt
            r = np.interp(y, [wrist+35, wrist+160, elbow], [44, 61, 78])
            xx = x+side*np.sin(a)*r
            zz = z+np.cos(a)*(r+10)
            center = (xx/(f.k*1000), f.ground-y/(f.k*1000), f.side-zz/(f.k*1000))
            s = width/(f.k*1000)
            color = (0x9e7542 if alt else 0x8c7854)+i*0x010201
            f.blob('Muck forearm wart', center, (s*.72, s, s*.89), weights,
                   lambda t, col=rgb(color): grain(t, col, 0, .32), seg=13, n=9, density=.87)


def cuff(f, alt, x, wrist, z, elbow, j, weights):
    y = wrist+110 if alt else elbow-9
    side = 1 if j else -1
    w = 69 if alt else 97

    def bend(xx, yy, zz, a, v):
        yy += 8*np.sin(a)*side+5*np.cos(2*a)
        xx += 2.5*np.sin(a*9)*np.sin(a)
        zz += 2.5*np.sin(a*9)*np.cos(a)

    rows = [(y+31, x, w-9, z+w-5, z-w+6, 0), (y+26, x, w-1, z+w+4, z-w, .11),
            (y+18, x, w+3, z+w+9, z-w-2, .27), (y-13, x, w+3, z+w+7, z-w-2, .73),
            (y-24, x, w-1, z+w-1, z-w+3, .91), (y-29, x, w-13, z+w-10, z-w+12, 1)]
    if alt:
        rows = [(yy, xx, ww, front+4, rear-4, v) for yy, xx, ww, front, rear, v in rows]
    grid = ring(f, 'Muck metal cuff' if alt else 'Muck rolled sleeve', rows, weights,
                metal(IRON) if alt else lambda t: grain(t, PLUM_EDGE, .97, .57),
                42, 7, shape=bend)
    for end in (1, -2):
        path(f, 'cuff brass seam' if alt else 'sleeve binding', grid.P[end]*1000, 3.3,
             metal(BRASS) if alt else tone(PLUM_EDGE*.80), weights, n=49, seg=6, up=(0, 1, 0))
    if alt:
        rng = np.random.default_rng(29+j)
        for i in range(82):
            a = (i+rng.uniform(-.3, .3))*np.pi*2/82
            outward = np.array([np.sin(a), 0, np.cos(a)])
            root = np.array([x, y-16+7*np.sin(a)*side, z])+outward*(w+rng.uniform(-4, 4))
            leaf = root+outward*rng.uniform(4, 17)+[0, -rng.uniform(52, 75), 0]
            color = rgb(0xad9671)*rng.uniform(.71, 1.09)
            path(f, 'cuff brush bristle', [root, .5*(root+leaf), leaf], [2.1, 2.3, .92],
                 lambda t, color=color: grain(t, color, 0, .36), weights, n=5, seg=5)
        for a in np.linspace(-np.pi, np.pi, 10, endpoint=False):
            vec = np.array([np.sin(a), 0, np.cos(a)])
            center = np.array([x, y+9, z])
            path(f, 'cuff rivet', [center+vec*w, center+vec*(w+9)], 4.8, metal(BRASS), weights, n=4, seg=9)


def trousers(f, alt):
    for j, side in enumerate((-1, 1)):
        weights = f.leg_weights(j)
        x = side*f.leg_x*f.k*1000
        y = f.joints[f'shin{j}'][1][1]*1000
        z = f.joints[f'foot{j}'][0][2]*1000

        def bunch(xx, yy, zz, a, v):
            c, s = np.cos(a), np.sin(a)
            r = (.75+g(yy-y-65, 89)+.73*g(yy-361, 49))*(5.2*np.sin(9*a+.049*yy)+4.3*np.sin(6*a-.071*yy))
            r += 9*g(yy-380+42*np.cos(a*2), 24)+9*g(yy-y-55+17*np.sin(a*2), 14)
            xx += r*s
            zz += r*c

        def paint(t):
            xx, yy, zz = np.moveaxis(t.P*1000, -1, 0)
            line = fade((xx-x)*side, 62, 91)*g(t.get('a')-side*1.36, .19)
            cloth = grain(t, OCHRE if alt else PLUM*.77, .64, .71)
            return mix(cloth, grain(t, (OCHRE*.73 if alt else LIME), .46, .56), .84*line)

        rows = [(548, x*.85, 124, 269, -253, 0), (506, x*.97, 135, 257, -249, .10),
                (464, x, 129, 240, -235, .22), (416, x, 122, 214, -221, .36),
                (377, x, 112, 192, -207, .47), (337, x, 98, 155, -197, .57),
                (299, x, 92, 137, -178, .69), (249, x, 76, z+106, z-112, .83),
                (y+30, x, 64, z+82, z-82, .94), (y-1, x, 57, z+73, z-73, 1)]
        ring(f, 'Muck work trousers', rows, weights, paint, 41, 13, shape=bunch, density=1.31)
        boots(f, alt, j, x, y, z, weights)


def boots(f, alt, j, x, y, z, weights):
    height = [
        (y+45, 57, z+75, z-77, 0), (y+35, 65, z+81, z-85, .06),
        (y+22, 66, z+83, z-85, .12), (y-13, 67, z+83, z-79, .27),
        (y-45, 74, z+113, z-80, .42), (118, 84, z+179, z-81, .57),
        (97, 97, z+222, z-82, .70), (69, 112, z+251, z-87, .81),
        (48, 117, z+258, z-90, .96), (35, 117, z+257, z-90, 1)
    ]
    rows = [(yy, x, w, front, rear, v) for yy, w, front, rear, v in height]
    casing = metal(IRON if alt else LIME*.80, .63)

    def paint(t):
        xx, yy, zz = np.moveaxis(t.P*1000, -1, 0)
        toe = fade(zz-z, 123, 150)*fade(yy, 145, 106)
        face = g(abs(xx-x), 101)*fade(zz-z, 222, 249)*fade(yy, 69, 54)
        slot = g(yy-61, 11)*fade(np.cos((xx-x)/7.6), .48, .9)*face
        plate = casing(t)*(1-(.79 if alt else .16)*slot)[..., None]
        return mix(grain(t, LEATHER*.77, .34, .68), plate, toe)

    boot = ring(f, 'Muck boot leather', rows, weights, paint, 47, 10, power=2.58, density=1.34)
    foot = f'foot{j}'
    ring(f, 'boot iron welt', [(47, x, 117, z+254, z-88, 0), (44, x, 121, z+260, z-91, .1),
         (31, x, 121, z+261, z-92, .85), (28, x, 119, z+259, z-90, 1)],
         foot, metal(IRON), 45, 5, power=2.8)
    ring(f, 'boot rubber sole', [(30, x, 120, z+259, z-91, 0), (24, x, 122, z+260, z-91, .23),
         (9, x, 120, z+259, z-90, .9), (5, x, 117, z+256, z-87, 1)],
         foot, lambda t: grain(t, RUBBER, 0, .42), 48, 6, power=2.89)
    for a in np.linspace(-np.pi, np.pi, 27, endpoint=False):
        s, c = np.sin(a), np.cos(a)
        xx = x+120*np.sign(s)*abs(s)**.72
        zz = z+83+177*np.sign(c)*abs(c)**.72
        path(f, 'boot sole lug', [(xx, 8, zz), (xx+4*s, 15, zz+4*c), (xx, 22, zz)],
             6.2, tone(RUBBER*.82), foot, n=4, seg=6)
    for i, lift in enumerate((47, 73, 97)):
        yy = y-lift
        start = x-42
        end = x+41
        path(f, 'boot binding', [(start, yy-7, z+82+i*17), (x-16, yy, z+106+i*15),
              (x+18, yy, z+110+i*15), (end, yy+5, z+86+i*19)],
             6.8, tone(LEATHER*.85), weights, n=14, seg=7, flat=.55)
    path(f, 'boot heel seam', boot.P[:13,-1]*1000, 2.9, tone(LEATHER*.66), weights, n=20, seg=7)
