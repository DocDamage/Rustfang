"""Silas Wake's front and profile measurements, in pixels on the portrait sheet."""
import numpy as np

from kit import Grid, orient
from .pigment import blend
from .sal import g, fade

# Row, cheek width, centre profile before local relief, rear edge.
OUTLINE = [
    (21, 0, 1158, 1158), (29, 88, 1064, 1340), (48, 148, 1003, 1415),
    (80, 191, 974, 1462), (128, 220, 965, 1493), (173, 230, 950, 1510),
    (212, 234, 933, 1512), (252, 230, 916, 1505), (293, 223, 904, 1500),
    (328, 215, 907, 1492), (356, 211, 920, 1481), (382, 205, 922, 1472),
    (417, 202, 913, 1467), (444, 202, 912, 1455), (476, 192, 908, 1440),
    (512, 180, 901, 1427), (546, 167, 891, 1411), (576, 158, 898, 1384),
    (613, 145, 898, 1358), (647, 133, 904, 1320), (680, 113, 905, 1274),
    (717, 96, 898, 1206), (741, 78, 896, 1138), (767, 66, 905, 1061),
    (791, 48, 915, 983), (804, 27, 928, 951), (809, 0, 941, 941)
]
UNIT = .000344


def space(x, y, d):
    return np.stack(np.broadcast_arrays(x*UNIT, 1.990+(436-y)*UNIT, .012+(1217-d)*.000319), -1)


def profile(y):
    rows = np.array(OUTLINE, 'f').T
    ref = rows[0]
    s = np.clip(np.searchsorted(ref, y)-1, 0, len(ref)-2)
    delta = ref[s+1]-ref[s]
    t = np.clip((y-ref[s])/delta, 0, 1)
    for measure in rows[1:]:
        m = np.gradient(measure, ref)
        yield measure[s]+(measure[s+1]-measure[s])*fade(t, 0, 1)+delta*t*(1-t)*(m[s]*(1-t)-m[s+1]*t)


def lip(x):
    return np.interp(x, [-124, -75, -42, -17, 0, 12, 36, 65, 116],
                     [628, 612, 607, 605, 607, 606, 608, 612, 629])


def lid(x):
    u = abs(x)
    t = np.clip((u-46)/108, 0, 1)
    arch = np.sin(np.pi*t)**.86
    return 364-23*arch, 365+12*arch


def features(x, y):
    u = abs(x)
    n = x-4+3*g(y-525, 41)
    nose = 24*g(n, 31)*g(y-393, 68)+45*g(n, 37)*g(y-481, 82)
    nose += 49*g(n, 29)*g(y-544, 35)+17*g(abs(n)-31, 19)*g(y-512, 29)
    nose -= 15*g(abs(n)-29, 12)*g(y-534, 11)
    top, base = lid(x)
    orbit = 13*g(u-105, 67)*g(y-311, 37)-6*g(u-100, 62)*g(y-354, 29)
    orbit += g(u-96, 49)*(15*g(y-356, 26)+7*g(y-top+5, 8)+7*g(y-base-6, 8))
    orbit += 3.5*g(u-100, 57)*g(y-base-17, 8)
    cheek = 24*g(u-141, 60)*g(y-454, 58)-20*g(u-137, 45)*g(y-540, 70)
    cheek -= 4*g(u-52-.51*(y-506), 11)*g(y-577, 76)
    q = y-lip(x)
    mouth = 12*g(x, 78)*g(y-602, 60)+5*g(x, 70)*g(q+10, 11)+9*g(x, 65)*g(q-9, 12)
    chin = 8*g(x, 54)*g(y-753, 40)-6*g(x, 61)*g(y-663, 24)
    return nose+orbit+cheek+mouth+chin


def head():
    theta = np.r_[np.linspace(-np.pi, -1.25, 26, endpoint=False), np.linspace(-1.25, 1.25, 151),
                  np.linspace(1.25, np.pi, 27)[1:]]
    rows = np.unique(np.r_[np.linspace(21, 299, 30), np.linspace(302, 330, 8), np.arange(331, 395, 2.6),
                           np.linspace(397, 574, 34), np.linspace(575, 653, 15),
                           np.arange(599, 612, 1), np.linspace(654, 801, 24), 806, 809])
    a, v = np.meshgrid(theta, rows)
    s, c = np.sin(a), np.cos(a)
    front = fade(c, .21, .75)
    width, _, _ = profile(v)
    y = v+(lip(width*s)-606)*front*fade(v, 563, 594)*fade(v, 690, 638)
    width, start, rear = profile(y)
    x = width*s
    u = abs(x)
    d = .5*(rear+start-(rear-start)*c)-front*features(x, y)
    d -= 23*g(u-139, 66)*g(y-431, 153)*fade(c, .03, .67)
    grow = fade(y, 300, 171)*fade(y, 20, 61)
    d -= front*grow*(2.9*np.sin(.074*x+.041*y)+1.5*np.sin(.143*x-.034*y))
    q = v-606
    oral = fade(u, 86, 49)*front
    h = y-95*(1-fade(c, -.20, .86))*fade(v, 540, 768)*fade(v, 809, 745)
    h -= 12*grow*g(abs(x)-67, 60)
    h[0] = 21
    h[-1] = 809
    d += 63*fade(abs(q), 1.88, .56)*oral
    jaw = (fade(v, 552, 752)*(1-oral)+fade(q, -2.7, 2.7)*oral)*fade(d, 1328, 1095)

    def weights(p, grid):
        return {'face': 1-jaw, 'jaw': jaw}

    grid = Grid('head', space(x, h, d), wrap=True, section='face', bones=weights, crease=163,
                attrs={'x': x, 'y': y, 'd': d, 'c': c, 'q': q})
    top, bottom = lid(x)
    m = fade(u, 38, 63)*fade(u, 172, 138)*front
    blink = (bottom-4-top-np.clip(y-top, 0, bottom-top))*m*fade(y, 300, 346)*fade(y, 415, 381)
    brow = g(u-102, 76)*g(y-311, 32)*front

    def move(key, dy, dx=0, push=0):
        grid.morph(key, np.stack(np.broadcast_arrays(dx, -dy, -push), -1)*UNIT)

    move('Blink', blink, push=-.12*blink)
    move('Look', 0, 11*m*g(y-358, 18))
    move('Focus', 15*brow+.34*blink, -np.sign(x)*7*brow)
    move('Surprise', -24*brow-.42*blink)
    move('Shout', (10*fade(q, -2, 2)-5)*oral*g(q, 34), x*.067*oral*g(q, 43))
    return orient(grid)


def pigment(sample, t):
    x, y, d, c, q = [t.get(k) for k in ('x', 'y', 'd', 'c', 'q')]
    front = sample(393+x, np.clip(y, 29, 801))
    side = sample(np.clip(d, 819, 1505), np.clip(y, 51, 798))
    hair = sample(1358+89*np.cos(y*.012+d*.008), np.clip(y*.47+36, 82, 372))
    side = blend(side, hair, fade(d, 1338, 1476)*fade(y, 763, 583))
    col = blend(side, front, fade(c, .26, .73))
    col = blend(col, hair, fade(y, 86, 22)*fade(c, .76, .20))
    # The outer ear and side fringe have their own geometry. Sample under both joins.
    col = blend(col, hair, fade(abs(x), 164, 204)*fade(y, 432, 296)*fade(c, .81, .22))
    eye = g(abs(x)-101, 53)*g(y-358, 19)*fade(c, .61, .84)
    col += eye[..., None]*(.029+.49*col)
    glint = g(abs(x)-100, 2.9)*g(y-350, 2.2)*fade(c, .64, .86)
    col += glint[..., None]*.28
    corner = g(abs(x)-70, 31)*g(q+1.7, 3.2)*fade(c, .57, .83)
    col *= 1-.17*corner[..., None]
    dark = np.array([.015, .006, .008])+fade(q, 0, 1.8)[..., None]*np.array([.039, .013, .018])
    return blend(col, dark, fade(abs(x), 80, 43)*fade(abs(q), 1.96, .85)*fade(c, .62, .82))


def pinna(side):
    a, r = np.meshgrid(np.linspace(-np.pi, np.pi, 49), np.linspace(0, 1, 22))
    t = np.minimum(r*1.21, 1)
    u, v = np.sin(a)*t, np.cos(a)*t
    d = 1296+58*u-17*v
    y = 454+94*v
    cup = 16*g(t-.84, .15)+8*g(t-.51, .18)-18*g(u+.19, .39)*g(v, .58)
    x = 211+18*u+cup-58*fade(r, .80, 1)
    grid = Grid('ear '+str(side), space(side*x, y, d), wrap=True, section='face', bones='face',
                crease=149, attrs={'d': d, 'y': y})
    return orient(grid)


def teeth():
    for lower in (False, True):
        for i in range(-4, 4):
            x = (i+.5)*18
            a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 10), np.linspace(0, 1, 7))
            r = np.sin(v*np.pi)**.26
            height = (v if lower else v-1)*23
            y = lip(x)+(8 if lower else 10)+height
            d = 932+x*x*.0038+lower*13-6*np.cos(a)*r
            p = space(x+8.8*r*np.sign(np.sin(a))*abs(np.sin(a))**.68, y, d)
            # Both arches sit behind closed lips. The upper edge clears the lip as the jaw drops.
            p += [0, 0, .009] if lower else [0, -.006, .003]
            p[-1] = p[-1].mean(0)
            p[0] = p[0].mean(0)
            yield orient(Grid('tooth', p, wrap=True, bones='jaw' if lower else 'face',
                              section='face', crease=136, attrs={'gold': np.full(a.shape, abs(x)>58)}))


def enamel(sample, t):
    ivory, gold = np.array([.68, .60, .49]), np.array([.64, .48, .27])
    return blend(ivory, gold, t.get('gold'))*(.75+.23*np.sin(t.v*3.14)+.04*np.cos(t.u*55))[..., None]


def portrait(add):
    add(head(), (6, 6, 1696, 1010), pigment)
    for i, side in enumerate((-1, 1)):
        add(pinna(side), (1716, 6+313*i, 314, 297), lambda ref, t: ref(t.get('d'), t.get('y')))
    for i, grid in enumerate(teeth()):
        add(grid, (1716+(i%8)*41, 641+(i//8)*94, 31, 84), enamel)
