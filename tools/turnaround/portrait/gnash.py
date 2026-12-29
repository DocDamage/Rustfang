"""Vivi Gnash. Front contours, profile, jaw and expression loops in portrait pixels."""
import numpy as np
from kit import Grid, orient
from .sal import g, fade
from .pigment import blend

# Row, radius at the cheek, bridge before relief, nape.
outline = [
    (3, 0, 1210, 1210), (10, 85, 1128, 1323), (35, 141, 1041, 1406),
    (80, 201, 980, 1479), (137, 242, 939, 1519), (200, 264, 922, 1530),
    (249, 273, 897, 1530), (312, 269, 880, 1527), (350, 255, 872, 1519),
    (391, 242, 885, 1507), (416, 236, 894, 1494), (452, 226, 899, 1477),
    (481, 221, 894, 1452), (522, 210, 886, 1426), (562, 204, 880, 1399),
    (591, 199, 881, 1380), (620, 190, 892, 1351), (646, 175, 896, 1318),
    (678, 144, 897, 1265), (705, 109, 889, 1178), (735, 78, 884, 1090),
    (757, 49, 903, 1002), (770, 21, 923, 957), (773, 0, 940, 940)
]
unit = .000336
head_drop = .022


def profile(y):
    rows = np.array(outline, float)
    h = rows[:, 0]
    k = np.clip(np.searchsorted(h, y)-1, 0, len(h)-2)
    span = h[k+1]-h[k]
    t = (y-h[k])/span
    for p in rows.T[1:]:
        m = np.gradient(p, h)
        smooth = t*t*(3-2*t)
        yield p[k]+(p[k+1]-p[k])*smooth+span*t*(1-t)*(m[k]*(1-t)-m[k+1]*t)


def space(x, y, d):
    return np.stack(np.broadcast_arrays(x*unit, 1.946-head_drop+(402-y)*unit, (1225-d)*.000328), -1)


def smile(x):
    stops = [-142, -110, -78, -44, -16, 1, 22, 52, 80, 108, 120, 152]
    top = np.interp(x, stops, [580, 588, 600, 603, 604, 606, 603, 599, 594, 584, 575, 566])
    base = np.interp(x, stops, [580, 588, 615, 633, 638, 640, 637, 628, 609, 585, 575, 566])
    return top, base


def lids(x):
    u = abs(x)
    v = np.clip((u-53)/104, 0, 1)
    arch = np.sin(np.pi*v)**.82
    line = 421-24*v-3*(x > 0)
    return line-19*arch, line+11*arch


def features(x, y, t, b):
    u = abs(x)
    top, bottom = lids(x)
    # Nasal bridge and tip, nostril rims, the small fold on either side of the smile.
    n = x-5
    r = 26*g(n, 27)*g(y-466, 66)+43*g(n, 35)*g(y-502, 44)+18*g(n, 22)*g(y-525, 21)
    r += 27*g(abs(n)-40, 15)*g(y-524, 18)-14*g(abs(n)-29, 11)*g(y-539, 7)
    r += 6*g(abs(n)-9, 5)*g(y-568, 15)-7*g(u-85-.85*(y-546), 11)*g(y-546, 39)
    # Brows, bony rim, upper lashes and lower eyelid.
    r += 14*g(u-94, 73)*g(y-355+.43*(u-93), 29)-33*g(u-111, 64)*g(y-402, 36)
    r += g(u-106, 50)*(22*g(y-403, 29)+9*g(y-top+5, 6)+7*g(y-bottom-5, 6)-6*g(y-top+18, 5))
    r += 28*g(u-141, 75)*g(y-476, 61)-14*g(u-177, 48)*g(y-549, 50)
    # Curled upper lip, returning under the lower lip into the cleft.
    r += 18*g(x, 117)*g(y-601, 54)-14*g(u-126, 13)*g(y-t, 21)
    r += fade(u, 127, 54)*(11*g(y-t+8, 8)+14*g(y-b-9, 12)-10*g(y-b-39, 14))
    return r+10*g(x, 54)*g(y-726, 29)


def head():
    arcs = np.r_[np.linspace(-np.pi, -1.21, 29, endpoint=False),
                 np.linspace(-1.21, 1.21, 161), np.linspace(1.21, np.pi, 30)[1:]]
    rows = np.r_[np.linspace(3, 317, 33), np.linspace(322, 361, 8), np.linspace(364, 439, 25),
                 np.linspace(443, 552, 27), np.linspace(555, 591, 15), np.arange(592, 610, 1.5),
                 np.linspace(610, 642, 10), np.linspace(643, 682, 14), np.linspace(685, 759, 17), 765, 771, 773]
    a, v = np.meshgrid(arcs, rows)
    s, c = np.sin(a), np.cos(a)
    front = fade(c, .23, .77)
    width, start, end = profile(v)
    top, bottom = smile(190*s)
    shift = np.clip((v-603)/35, 0, 1)
    y = v+front*fade(v, 525, 599)*fade(v, 746, 638)*((top-603)*(1-shift)+(bottom-638)*shift)
    width, start, end = profile(y)
    x = width*s
    u = abs(x)
    top, bottom = smile(x)
    d = (start+end-(end-start)*c)*.5-front*features(x, y, top, bottom)
    d -= 17*fade(c, 0, .6)*g(u-146, 52)*g(y-419, 133)
    d -= fade(y, 208, 116)*front*(5*np.sin(.079*x+.042*y)+3*np.sin(.17*x+.011*y))
    # Sink the strip behind the two rows of teeth. It stretches as the lower jaw rotates.
    lips = fade(u, 123, 80)*front
    mouth = fade(y-top, -.6, 4)*fade(y-bottom, .7, -4)*lips
    d += mouth*61
    jaw = fade(y, 512, 696)*(1-lips)+fade(v, 607, 631)*lips
    jaw *= fade(d, 1320, 1130)
    # Pull the rear loop up behind the jaw. The front stays on the photographed chin.
    h = y-127*(1-fade(c, -.16, .82))*fade(v, 506, 728)*fade(v, 773, 705)
    h += 13*g(u-143, 87)*g(y-645, 65)*fade(v, 767, 704)

    def bones(p, grid):
        return {'face': 1-jaw, 'jaw': jaw}
    grid = Grid('head', space(x, h, d), wrap=True, section='face', bones=bones, crease=162,
                attrs=dict(x=x, y=h, d=d, c=c, mouth=mouth))
    high, low = lids(x)
    aperture = np.maximum(low-high, .01)
    eye = fade(u, 38, 67)*fade(u, 176, 148)*front
    blink = (low-4-high-np.clip(y-high, 0, aperture))*eye*fade(y, 346, 385)*fade(y, 463, 423)
    brow = g(u-105, 86)*g(y-349+.41*(u-110), 32)*front
    def move(key, dy, dx=0, back=0):
        grid.morph(key, unit*np.stack(np.broadcast_arrays(dx, -dy, -back), -1))
    move('Blink', blink, back=-.06*blink)
    move('Look', 0, 13*eye*g(y-402, 19))
    move('Focus', 18*brow+.38*blink, -np.sign(x)*7*brow)
    move('Surprise', -25*brow-.37*blink)
    move('Shout', (9*shift-4)*lips*g(v-620, 46), .05*x*lips*g(v-610, 41))
    return orient(grid)


def colour(sample, t):
    x, y, d, c, mouth = [t.get(k) for k in ('x', 'y', 'd', 'c', 'mouth')]
    u = abs(x)
    front = sample(385+x, np.clip(y, 17, 763))
    side = sample(np.clip(d, 868, 1481), np.maximum(y, 48))
    hair = sample(1340+83*np.cos(d*.012+y*.006), np.clip(y*.61, 110, 295))
    # Leave space for the separate swept ears, and keep the three scars on her left only.
    neutral = sample(385-u*.71, np.clip(y, 230, 709))
    side = blend(side, neutral, fade(d, 936, 990)*fade(d, 1150, 1082)*g(y-479, 104)*(x < 0))
    side = blend(side, hair, fade(d, 1177, 1250)*fade(y, 608, 481))
    side = blend(side, hair, fade(d, 1365, 1456))
    front = blend(front, hair, fade(y, 162, 61)*fade(u, 120, 193))
    col = blend(side, front, fade(c, .36, .81))
    col = blend(col, hair, fade(y, 82, 12))
    eye = g(u-109, 42)*g(y-403, 14)*fade(c, .7, .83)
    col += eye[..., None]*(.013+.63*col)
    glint = g(u-105, 2.4)*g(y-398, 2.1)*fade(c, .71, .84)
    col += glint[..., None]*.51
    lit_skin = fade(y, 129, 235)*fade(d, 1288, 1148)
    col = col*(1.+.095*lit_skin[..., None])+np.array([.008, .010, .016])*lit_skin[..., None]
    depth = g(x, 95)*fade(y, 602, 640)
    cavity = np.array([.019, .005, .011])+np.array([.018, .004, .011])*depth[..., None]
    return blend(col, cavity, fade(mouth, .08, .64))


def ear(side):
    a, r = np.meshgrid(np.linspace(-np.pi, np.pi, 51), np.linspace(0, 1, 25))
    t = np.minimum(r*1.23, 1)
    u = np.sin(a)*t
    v = np.cos(a)*t
    point = g(u-.64, .39)*g(v+.72, .35)
    d = 1265+72*u+70*point-21*v
    h = 435+79*v-32*point
    x = 257+34*u+35*point+16*g(t-.86, .1)+10*g(t-.47, .14)-78*fade(r, .83, 1)
    return orient(Grid('ear '+str(side), space(side*x, h, d), wrap=True, section='face', bones='face',
                       crease=151, attrs=dict(d=d, h=h)))


def portrait(add):
    add(head(), (6, 6, 1696, 1010), colour)
    for i, side in enumerate((-1, 1)):
        add(ear(side), (1716, 6+i*316, 314, 303), lambda ref, t: ref(t.get('d'), t.get('h')))
