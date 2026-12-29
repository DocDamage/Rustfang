"""Hank's scanned facial proportions and working jaw. Heights in the source are in pixels."""
import numpy as np

from kit import Grid, orient, smooth
from .pigment import blend
from .sal import fade, g

# Source x axis is 384. The profile outline includes the chin, before adding nasal relief.
OUTLINE = [
    (8, 0, 1165, 1165), (29, 92, 1037, 1360), (65, 150, 948, 1433), (107, 183, 910, 1467),
    (165, 201, 898, 1481), (224, 206, 887, 1492), (277, 209, 878, 1489),
    (321, 214, 867, 1479), (369, 215, 871, 1466), (417, 215, 865, 1460),
    (463, 216, 862, 1445), (504, 213, 861, 1432), (530, 207, 872, 1416),
    (563, 202, 865, 1402), (600, 198, 868, 1378), (640, 194, 877, 1342),
    (676, 185, 864, 1303), (710, 168, 846, 1266), (733, 128, 854, 1195),
    (749, 83, 866, 1118), (757, 39, 887, 1030), (764, 0, 930, 930),
]
SCALE = .000390
HEAD_DROP = .052


def space(x, y, d):
    return np.stack(np.broadcast_arrays(x*.000441, 1.91+(374-y)*SCALE, (1198-d)*.000345), -1)


def profile(y):
    rows = np.array(OUTLINE, float)
    h = rows[:, 0]
    k = np.clip(np.searchsorted(h, y)-1, 0, len(h)-2)
    span = h[k+1]-h[k]
    t = np.clip((y-h[k])/span, 0, 1)
    for p in rows.T[1:]:
        m = np.gradient(p, h)
        yield p[k]+(p[k+1]-p[k])*smooth(t)+span*t*(1-t)*(m[k]*(1-t)-m[k+1]*t)


def lips(x):
    stops = [-100, -81, -51, -22, 1, 21, 47, 68, 89, 100]
    top = np.interp(x, stops, [604, 594, 583, 581, 582, 581, 584, 591, 599, 603])
    base = top+np.interp(x, stops, [0, 1, 6, 9, 9.3, 8.5, 6, 3, 1, 0])
    return top, base


def lids(x):
    p = np.clip((abs(x)-55)/97, 0, 1)
    curve = np.sin(p*np.pi)**.82
    mid = 380-21*p+4*g(x+87, 43)
    return mid-15*curve, mid+7*curve


def relief(x, y):
    u = abs(x)
    brow = 30*g(u-113, 88)*g(y-328+.08*(u-98), 27)
    n = x-5+3*np.sin(y*.031)
    nose = 58*g(n, 30)*g(y-421, 83)+58*g(n, 44)*g(y-478, 35)
    nose += 18*g(n, 29)*g(y-503, 23)+28*g(abs(n)-47, 16)*g(y-489, 23)
    nose -= 15*g(abs(n)-36, 11)*g(y-508, 8)
    top, bottom = lids(x)
    eyes = -30*g(u-99, 56)*g(y-369, 29)+15*g(u-102, 50)*g(y-371, 18)
    eyes += 6*g(y-top+6, 5)*g(u-104, 45)+5*g(y-bottom-7, 8)*g(u-101, 59)
    orbit = 17*g(u-138, 59)*g(y-423, 32)+21*g(u-165, 50)*g(y-475, 64)
    folds = -9*g(y-400-.003*(u-90)**2, 5)*g(u-99, 62)-16*g(u-169, 48)*g(y-560, 44)
    smile, base = lips(x)
    mouth = 17*g(x, 78)*g(y-586, 36)+7*g(x, 60)*g(y-567, 18)
    mouth += 8*g(y-smile+8, 7)*g(x, 70)+10*g(y-base-14, 13)*g(x, 68)-9*g(y-634, 9)*g(x, 57)
    folds -= 5*g(abs(x)-61-.45*(y-518), 8)*g(y-546, 38)
    folds -= 5*g(abs(x)-22, 7)*g(y-303, 29)
    return brow+nose+eyes+orbit+mouth+folds+13*g(x, 77)*g(y-703, 27)


def head():
    arc = np.r_[np.linspace(-np.pi, -1.29, 33, endpoint=False),
                np.linspace(-1.29, 1.29, 137), np.linspace(1.29, np.pi, 34)[1:]]
    row = np.r_[np.linspace(8, 269, 30), np.linspace(274, 333, 14),
                np.linspace(336, 401, 22), np.linspace(403, 545, 28),
                np.linspace(546, 575, 11), np.arange(576, 601, 1.4),
                np.linspace(601, 641, 14)[1:], np.linspace(643, 755, 31), 760, 764]
    a, v = np.meshgrid(arc, row)
    sin, cos = np.sin(a), np.cos(a)
    front = fade(cos, .10, .74)
    width, _, _ = profile(v)
    t, b = lips(width*sin)
    mid = np.clip((v-582)/9, 0, 1)
    y = v+front*fade(v, 528, 579)*fade(v, 654, 601)*((t-582)*(1-mid)+(b-591)*mid)
    width, lo, hi = profile(y)
    x = width*sin+7*front*g(y-701, 45)*(1-sin*sin)
    d = (lo+hi-(hi-lo)*cos)*.5-front*relief(x, y)
    top, bottom = lips(x)
    oral = fade(abs(x), 103, 66)*front
    cavity = fade(y-top, -.8, 2.5)*fade(y-bottom, .9, -2.8)*oral
    d += cavity*59
    # Run the back of the jaw into the ear and upper throat.
    h = y-123*(1-fade(cos, -.11, .84))*fade(v, 508, 722)*fade(v, 765, 710)
    jaw = (fade(y, 543, 703)*(1-oral)+fade(v, 583, 590)*oral)*fade(d, 1308, 1112)

    def bones(_, __):
        return {'face': 1-jaw, 'jaw': jaw}

    grid = Grid('head', space(x, h, d), wrap=True, section='face', bones=bones, crease=158,
                attrs=dict(x=x, y=h, d=d, c=cos, mouth=cavity, v=v))
    high, low = lids(x)
    blink = (low-high-2-np.clip(y-high, 0, low-high))*fade(abs(x), 40, 64)*fade(abs(x), 172, 149)
    blink *= front*fade(y, 318, 351)*fade(y, 414, 391)
    brow = g(abs(x)-107, 82)*g(y-328+.065*(abs(x)-96), 31)*front

    def key(name, dy, dx=0, dz=0):
        grid.morph(name, np.stack(np.broadcast_arrays(dx*.000441, -dy*SCALE, dz*.000345), -1))
    key('Blink', blink, dz=-.16*blink)
    key('Look', 0, 11*front*g(abs(x)-100, 53)*g(y-372, 17))
    key('Focus', .53*blink+14*brow, -np.sign(x)*6*brow)
    key('Surprise', -.58*blink-26*brow)
    key('Shout', (8*mid-4)*oral*g(y-597, 49), .05*x*oral*g(y-597, 45))
    return orient(grid)


def paint_face(ref, t):
    x, y, d, cos, mouth = [t.get(a) for a in ('x', 'y', 'd', 'c', 'mouth')]
    front = ref(384+x, np.clip(y, 12, 748))
    side = ref(np.clip(d, 804, 1478), np.clip(y, 43, 748))
    swept = ref(1390+66*np.sin(d*.012+y*.016), np.clip(59+.73*y, 62, 613))
    end = fade(d, 1260, 1380)*fade(y, 594, 479)
    side = blend(side, swept, end)
    side = blend(side, swept, fade(d, 1370, 1473))
    col = blend(side, front, fade(cos, .31, .78))
    col = blend(col, swept, fade(y, 100, 25)*fade(cos, .83, .16))
    eye = g(abs(x)-101, 43)*g(y-371, 12)*fade(cos, .66, .87)
    col += eye[..., None]*(.017+.53*col)
    col += .29*(g(abs(x)-98, 2.3)*g(y-368, 1.8)*fade(cos, .71, .89))[..., None]
    inner = g(x, 67)*fade(t.get('v'), 588, 594)*.9
    inside = np.array([.014, .002, .004])+np.array([.028, .006, .007])*inner[..., None]
    return blend(col, inside, fade(mouth, .012, .43))


def ear(side):
    a, r = np.meshgrid(np.linspace(-np.pi, np.pi, 57), np.linspace(0, 1, 29))
    p = np.minimum(r*1.24, 1)
    u, v = np.sin(a)*p, np.cos(a)*p
    d = 1253+56*u-27*v
    y = 446+96*v
    x = 211+22*u+20*g(p-.85, .115)+12*g(p-.46, .14)-19*g(p-.31, .24)-63*fade(r, .81, 1)
    grid = Grid('ear '+str(side), space(side*x, y, d), wrap=True, section='face', bones='face',
                crease=144, attrs=dict(d=d, y=y))
    return orient(grid)


def portrait(add):
    face = head()
    face.P[..., 1] -= HEAD_DROP
    add(face, (6, 6, 1696, 1010), paint_face)
    for i, side in enumerate((-1, 1)):
        pinna = ear(side)
        pinna.P[..., 1] -= HEAD_DROP
        add(pinna, (1716, 6+i*313, 314, 298), lambda ref, t: ref(t.get('d'), t.get('y')))
