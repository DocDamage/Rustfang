"""Hank's rolled sleeves, work shirt, apron and steel shoulder rig."""
import numpy as np

from kit import Grid, limb_weights
from .cut import dye, lined, path, ring
from .hitchwork import DARKSTEEL, carving, reel, bolt
from .sal import fade, g


def throat(f, ref):
    def flesh(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        front = ref(385+171*s, row+23*np.abs(s))
        side = ref(1257-155*c, row+17)
        return side+(front-side)*fade(c, .14, .9)[..., None]

    def tendons(x, y, z, a, v):
        z += (5*g(abs(x)-29-.29*(1740-y), 12)-4*g(x, 17))*fade(np.cos(a), .1, .97)*g(y-1729, 53)

    weights = limb_weights([('face', 1.759, .034), ('neck', 1.713, .044), ('chest', None, 0)])
    ring(f, 'Hank throat', [(1844, 0, 0, -44, -44, 688), (1820, 0, 47, -16, -75, 709),
         (1785, 0, 58, 12, -86, 742), (1747, 0, 63, 54, -92, 794),
         (1705, 0, 70, 71, -94, 854), (1673, 0, 89, 86, -96, 905),
         (1640, 0, 117, 101, -101, 951), (1608, 0, 145, 119, -107, 974),
         (1539, 0, 115, 127, -109, 993)], weights, flesh, 48, 12, shape=tendons, density=1.18)


def shirt(f, sample, alt):
    weights = f.trunk_weights()
    def cord(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        if alt:
            fore = sample(313+25*s, np.minimum(374, 350+(row-205)*.18))
            back = sample(1204-55*s, np.minimum(358, row))
        else:
            fore = sample(326+31*s, 229+16*fade(row, 188, 279))
            back = sample(1223-84*s, 159+(row-159)*.37)
        line = .93+.07*np.cos(67*s+.07*row)**2
        return (back+(fore-back)*fade(c, -.48, .6)[..., None])*line[..., None]

    def folds(x, y, z, a, v):
        c = fade(np.cos(a), .17, .92)
        z += c*(15*g(abs(x)-112, 63)*g(y-1515, 90)-9*g(x, 23)*g(y-1521, 99))
        z += c*3*np.sin(.124*y+.045*x)*g(y-1306, 95)
        y -= c*76*g(x, 77)*fade(y, 1531, 1688)

    ring(f, 'Hank undershirt', [(1715, 0, 89, 111, -108, 166), (1648, 0, 182, 138, -136, 185),
         (1593, 0, 231, 162, -149, 208), (1522, 0, 222, 174, -158, 241),
         (1439, 0, 205, 171, -146, 279), (1342, 0, 195, 169, -141, 321),
         (1256, 0, 187, 167, -140, 360), (1156, 0, 174, 160, -137, 404)],
         weights, cord, 59, 13, shape=folds, density=1.29)
    if not alt:
        bib(f, sample, weights)


def bib(f, sample, weights):
    def denim(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        fr = sample(281+11*s+6*np.cos(row*.026), 350+12*np.sin(.051*row)+6*np.sin(3*s))
        fr *= (.93+.08*np.cos(s*31+row*.07)**6)[..., None]
        rear = sample(1228-18*s+21*np.sin(row*.016), 239+14*np.cos(3*s)+19*np.sin(a))
        return rear+(fr-rear)*fade(c, -.62, .65)[..., None]

    def edge(x, y, z, a, v):
        c = np.cos(a)
        y -= 132*fade(abs(c), .80, .23)*fade(v, 315, 219)
        z += 4*np.sin(14*a+y*.041)*g(y-1306, 100)+15*fade(c, .1, .94)*fade(v, 388, 220)

    ring(f, 'Hank bib denim', [(1568, 0, 168, 169, -147, 220), (1537, 0, 172, 180, -158, 242),
         (1450, 0, 183, 188, -157, 283), (1341, 0, 191, 184, -149, 330),
         (1242, 0, 193, 177, -147, 376), (1163, 0, 181, 168, -142, 409)],
         weights, denim, 57, 13, shape=edge, density=1.23)
    profile = lambda x, y: 187-.0015*x*x-6*g(y-1435, 62)
    badge = [(-95, 1397), (96, 1397), (104, 1252), (61, 1228), (-66, 1225), (-103, 1251)]
    def applique(t):
        u, v = np.moveaxis(t.get('px'), -1, 0)
        return sample(334+.48*u, 294+.48*(1398-v))
    carving(f, 'bib pocket', badge, profile, 8, weights, applique, rise=4, segments=26)


def storm_collar(f, sample, alt):
    v, a = np.meshgrid(np.linspace(0, 1, 13), np.linspace(.70, np.pi*2-.70, 56), indexing='ij')
    c, s = np.cos(a), np.sin(a)
    reach = fade(c, -.31, .7)
    x = (101+31*v+26*reach)*s
    y = 1688-33*reach+v*(56+30*reach)+6*np.sin(2*a)
    z = -24+(86+31*v)*c+49*reach

    def fabric(t):
        a, v = t.get('a'), t.get('v')
        if alt:
            return sample(1234-68*np.sin(a), 155-24*v)
        return sample(1219-66*np.sin(a), 147-24*v)
    g = Grid('Hank collar cloth', np.stack([x, y, z], -1)*.001, bones=f.trunk_weights(),
             attrs=dict(a=a, v=v), tags=('lining',), paint=fabric, flip=True, density=1.27)
    f.add(g)
    lined(f, g, 0x383039 if not alt else 0x403b37, 3.8)
    path(f, 'Hank collar welt', g.P[-1]*1000, 2.8, dye(0x4d454b), g.bones, seg=6, n=55, up=(0, 1, 0))


def sleeves(f, sample, alt):
    def gloves(t):
        return sample(95+10*np.sin(4*t.u), 509+16*t.v)
    f.hands(1.46, 0xb98262, glove=0x3d3531, bare=.66, wide=.99, paint=gloves)
    for j, sign in enumerate((-1, 1)):
        bones = f.arm_weights(j)

        def sleeve(t, sign=sign):
            a, row = t.get('a'), t.get('v')
            s, c = np.sin(a), np.cos(a)
            if alt:
                pos = np.interp(row, [172, 225, 276, 323, 365, 392], [207, 190, 158, 127, 125, 122])
                if sign > 0:
                    pos = np.interp(row, [172, 225, 276, 323, 365, 392], [414, 430, 444, 457, 466, 477])
                    tex_row = np.maximum(row, 275-29*fade(c, -.68, .8))
                else:
                    tex_row = row
                front = sample(pos+22*s, tex_row)
                side = sample(808-23*c, np.clip(row-5, 267, 377))
                mix = fade(abs(c), .72, .1)*.49
            else:
                pos = np.interp(row, [165, 225, 274, 313, 348], [205, 177, 161, 159, 163])
                xr = 314+sign*(314-pos)+30*s
                cloth_row = np.interp(row, [165, 225, 274, 348], [233, 240, 279, 344])
                front = sample(xr, cloth_row)
                side = sample(808-28*c, np.clip(cloth_row, 239, 319))
                mix = fade(abs(c), .72, .1)*.69
            return front+(side-front)*mix[..., None]

        def folds(x, y, z, a, row):
            wrinkle = (6*np.sin(6*a+.069*y)+4*np.cos(9*a-.042*y))*(.72+g(y-1290, 115))
            x += np.sin(a)*wrinkle
            z += np.cos(a)*wrinkle
            y += 10*np.cos(a*2+1.1)*g(y-1283, 126)

        cuff_y = 1179 if alt else 1282
        cuff_row = 373 if alt else 328
        ring(f, 'Hank sleeve', [(1670, 190*sign, 0, 38, 38, 168), (1667, 201*sign, 37, 104, -52, 168),
             (1646, 239*sign, 79, 138, -95, 185), (1609, 259*sign, 89, 142, -105, 205),
             (1533, 263*sign, 84, 133, -95, 242), (1465, 263*sign, 77, 123, -83, 275),
             ((1301 if alt else 1370), 262*sign, 76, 112, -78, cuff_row-35),
             (cuff_y+45, 263*sign, 76, 110, -71, cuff_row-18),
             (cuff_y+29, 262*sign, 86, 112, -80, cuff_row-8),
             (cuff_y+4, 262*sign, 82, 103, -74, cuff_row+6),
             (cuff_y, 262*sign, 66, 88, -62, cuff_row+8),
             (cuff_y+18, 262*sign, 62, 81, -56, cuff_row+6)],
             bones, sleeve, 37, 14, shape=folds, density=1.25)

        def arm(t, sign=sign):
            a, row = t.get('a'), t.get('v')
            a0 = 389 if alt else 330
            if sign < 0:
                span = [127, 121, 102, 99] if alt else [153, 123, 106, 99]
            else:
                span = [461, 473, 491, 499] if alt else [469, 504, 520, 524]
            pos = np.interp(row, [a0, 398, 432, 445], span)
            return sample(pos+10*np.sin(a), np.clip(row, a0+4, 435))
        bulk = 7 if sign < 0 else -4
        ring(f, 'Hank forearm', [(cuff_y+41, sign*262, 49+bulk, 69, -57, cuff_row),
             (cuff_y-2, sign*262, 57+bulk, 76, -61, cuff_row+9),
             (1174 if not alt else 1137, sign*262, 59+bulk, 76, -62, 393),
             (1102, sign*262, 49+bulk, 68, -51, 420), (1024, sign*262, 39, 58, -41, 440),
             (982, sign*262, 34, 48, -37, 447)], bones, arm, 34, 13, density=1.13)

        cuff = lambda t: sample(107+14*np.sin(t.get('a')), np.clip(t.get('v'), 444, 464))
        ring(f, 'Hank glove cuff', [(1051, sign*262, 41, 60, -46, 443),
             (1046, sign*262, 49, 66, -51, 450), (1006, sign*262, 46, 65, -49, 461),
             (991, sign*262, 38, 56, -42, 466)], bones, cuff, 31, 10, density=1.14)
        z = lambda x, y, sign=sign: 56-.004*(x-262*sign)**2
        plate = [(sign*262-36, 1040), (sign*262+35, 1040), (sign*262+34, 1012), (sign*262-32, 1010)]
        carving(f, 'gauntlet steel', plate, z, 9, bones, DARKSTEEL, segments=18)
        for d in (-22, 22):
            bolt(f, 'gauntlet', sign*262+d, 1026, 63, bones)


def shoulders(f, sample, alt):
    if alt:
        winch(f, sample)
        return
    for j, sign in enumerate((-1, 1)):
        # A broad curved hook is a separate forged part above the cloth shoulder.
        a, u = np.meshgrid(np.linspace(-.73*np.pi, .98*np.pi, 35), np.linspace(0, 1, 11))
        r = 31+(12+13*fade(a, 1.8, -.4))*u
        x = sign*(247+r*np.cos(a))
        y = 1605+.82*r*np.sin(a)+5*u
        rows = [1552, 1609, 1646, 1667]
        cx = np.interp(y, rows, [263, 259, 239, 201])
        w = np.interp(y, rows, [85, 89, 79, 37])
        fr = np.interp(y, rows, [134, 142, 138, 104])
        bk = np.interp(y, rows, [-92, -105, -95, -52])
        sphere = (1-np.clip(abs(x*sign-cx)/w, 0, .96)**2)**.5
        z = (fr+bk)*.5+(fr-bk)*.5*sphere+10+3*u
        weights = f.arm_weights(j)

        def oxide(t):
            return sample(202+19*np.sin(t.get('a')), 193+18*t.v)
        gr = Grid('shoulder hook steel', np.stack([x, y, z], -1)*.001, bones=weights,
                  attrs=dict(a=a), paint=oxide, density=1.22, flip=sign<0, tags=('lining',))
        f.add(gr)
        lined(f, gr, 0x493b32, 4.0)
        for d, h in [(-23, -37), (32, -24), (39, 20)]:
            bolt(f, 'hook', sign*(247+d), 1605+.82*h, 144-.0048*(h+6)**2, weights, 3.8)


def winch(f, sample):
    soft = lambda p, g: {'clavicle1': np.full(p.shape[:2], .51), 'arm1': np.full(p.shape[:2], .49)}
    path(f, 'winch back shaft', [(197, 1612, -112), (307, 1612, -112)], 26, DARKSTEEL, soft, n=6, seg=16)
    reel(f, 'shoulder winch', (255, 1621, 139), 103, 30, soft)
    for x in [196, 311]:
        outline = [(x-12, 1695), (x+14, 1685), (x+20, 1582), (x+7, 1547), (x-11, 1555), (x-19, 1637)]
        carving(f, 'winch brass frame', outline, lambda x,y: 136-abs(y-1614)*.13, 17, soft,
                dye(0xac742b), rise=6)
        for y in (1675, 1576):
            bolt(f, 'winch', x, y, 146, soft, 5.5)
        path(f, 'winch steel brace', [(x, 1680, 151), (x, 1701, 42), (x, 1687, -35), (x, 1614, -105)],
             [11, 14, 14, 9], dye(0x9c6627), soft, n=17, seg=8, flat=.83)
    for y, z in ((1681, 153), (1548, 148)):
        path(f, 'winch brace bar', [(192, y, z), (313, y-11, z-2)], 12, dye(0x9c6120),
             soft, n=10, seg=9, up=(0, 0, 1), flat=.69)


def upper(f, sample, portrait, alt):
    throat(f, portrait)
    shirt(f, sample, alt)
    storm_collar(f, sample, alt)
    sleeves(f, sample, alt)
    shoulders(f, sample, alt)
