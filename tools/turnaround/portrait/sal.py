"""Sal Bellows. Coordinates are measurements on the front and profile of his portrait sheet."""
import numpy as np
from kit import Grid, orient, smooth

# Row, front half-width, profile at centre (before relief), rear of skull.
# The last few stations travel back under the chin to close the mandible.
contour = [
    [3, 0, 1179, 1179], [9, 72, 1093, 1296], [26, 143, 997, 1371],
    [58, 202, 914, 1428], [95, 236, 869, 1462], [147, 258, 841, 1498],
    [178, 273, 849, 1510], [207, 279, 866, 1523], [239, 280, 898, 1529],
    [278, 276, 891, 1531], [315, 269, 882, 1532], [355, 261, 866, 1525],
    [382, 255, 858, 1518], [406, 252, 866, 1512], [428, 248, 873, 1506],
    [461, 244, 873, 1500], [502, 239, 877, 1490], [545, 231, 882, 1474],
    [578, 226, 871, 1454], [617, 223, 861, 1433], [653, 222, 862, 1411],
    [686, 215, 859, 1386], [717, 199, 849, 1355], [746, 170, 842, 1310],
    [771, 135, 849, 1250], [795, 95, 867, 1174], [810, 63, 897, 1070],
    [818, 39, 922, 998], [823, 0, 955, 955]
]
unit = .000307
axis = 391.

# Fit the portrait to a heavyweight frame. Leave the neck pivot and the rest of the skeleton fixed.
head_scale = np.array([1.36, 1.30, 1.32], 'f')


def fit_rig(f):
    pivot = f.joints['face'][0]
    def place(p):
        return pivot+(p-pivot)*head_scale
    for index, (name, parent, a, b) in enumerate(f.bones):
        if name in ('face', 'jaw'):
            f.bones[index] = (name, parent, place(a), place(b))
            f.joints[name] = place(a), place(b)


def fit_head(grid, pivot):
    grid.P = pivot+(grid.P-pivot)*head_scale
    for name, delta in grid.morphs.items():
        grid.morphs[name] = delta*head_scale


def fade(t, a, b):
    return smooth((t-a)/(b-a))


def g(t, w):
    return np.exp(-(t/w)**2)


def profile(y):
    rows = np.array(contour, float)
    h = rows[:, 0]
    k = np.clip(np.searchsorted(h, y)-1, 0, len(h)-2)
    span = h[k+1]-h[k]
    t = (y-h[k])/span
    for p in rows.T[1:]:
        m = np.gradient(p, h)
        yield p[k]+(p[k+1]-p[k])*smooth(t)+span*t*(1-t)*(m[k]*(1-t)-m[k+1]*t)


def space(x, y, depth):
    return np.stack(np.broadcast_arrays(x*unit, 1.83+(440-y)*.00029, .008+(1240-depth)*.000286), -1)


def lips(x):
    return np.interp(x, [-151, -86, -63, -24, 4, 15, 43, 74, 101, 148],
                     [658, 658, 656, 650, 649, 650, 647, 648, 650, 654])


def eyelids(x):
    u = abs(x)
    t = np.clip((u-49)/99, 0, 1)
    arch = np.sin(np.pi*t)**.81
    line = 436-2*t-1.3*(x > 0)
    return line-19*arch, line+8.4*arch


def relief(x, y):
    u = np.abs(x)
    # Fit a wide bridge, soft nasal tip and two fully rounded alae.
    n = x-4-4*g(y-514, 58)
    r = 22*g(n, 32)*g(y-456, 65)+36*g(n, 44)*g(y-511, 64)+41*g(n, 47)*g(y-542, 41)
    r += 24*g(abs(n)-48, 22)*g(y-546, 26)-15*g(abs(n)-34, 15)*g(y-565, 11)
    r += 9*g(n, 21)*g(y-570, 13)+3*g(abs(n)-12, 8)*g(y-600, 29)
    # Let the eyelids sit on a convex eye. Avoid doubling the socket shadow in the scan.
    r += 7*g(u-101, 75)*g(y-390+.14*(u-94), 30)-13*g(u-98, 63)*g(y-428, 36)
    top, base = eyelids(x)
    r += g(u-96, 49)*(16*g(y-429, 23)+4*g(y-top+5, 8)+3*g(y-base-6, 8)-2*g(y-base-20, 9))
    r += 25*g(u-151, 74)*g(y-506, 67)-5*g(u-173, 52)*g(y-607, 53)
    r -= 5*g(u-76-.44*(y-553), 12)*g(y-597, 56)
    # Rest both mouth corners against the cheek at the same depth.
    q = y-lips(x)
    r += 22*g(x-6, 127)*g(y-636, 69)-6*g(abs(x-7)-95, 16)*g(q, 15)
    r += fade(u, 110, 57)*(9*g(q+8, 12)+12*g(q-10, 13)-3*g(q, 5))
    r -= 7*g(x-6, 57)*g(y-689, 21)+4*g(x-8, 12)*g(y-760, 26)
    return r+13*g(x-7, 86)*g(y-754, 45)


def head():
    # Higher density in the frontal 120 degrees. Place edge loops on both lids and lips.
    arc = np.r_[np.linspace(-np.pi, -1.25, 34, endpoint=False),
                np.linspace(-1.25, 1.25, 177), np.linspace(1.25, np.pi, 35)[1:]]
    rows = np.unique(np.r_[np.linspace(3, 350, 39), np.linspace(351, 411, 12),
                           np.linspace(413, 469, 22), np.linspace(470, 586, 30),
                           np.linspace(587, 609, 5), np.linspace(610, 685, 26),
                           645, 646, 647, 648, 649, 650, 651, 652, 653, 654, 655,
                           np.linspace(687, 810, 23), 813, 816, 818, 820, 822, 823])
    a, row = np.meshgrid(arc, rows)
    cos, sin = np.cos(a), np.sin(a)
    front = fade(cos, .17, .76)
    half, _, _ = profile(row)
    y = row+(lips(half*sin)-650)*front*fade(row, 575, 637)*fade(row, 720, 665)
    half, start, end = profile(y)
    x = half*sin
    u = np.abs(x)
    # Broad, fairly flat cheek plane and a deeper back to the cranium.
    side = (start+end)*.5
    depth = side-(end-start)*.5*cos
    depth -= front*relief(x, y)
    depth -= 21*fade(cos, 0, .62)*g(u-164, 65)*g(y-458, 192)
    # Combed waves grow from the cranium. Keep the fine strands in the texture atlas.
    hair = fade(y, 234, 177)*fade(y, 4, 41)
    phase = x*.078+2.6*np.sin(y*.019+x*.007)
    ridge = 4.3*np.sin(phase)+1.9*np.sin(phase*2.1+.022*y)
    depth -= hair*front*ridge
    # The underside of the jaw runs up to the ear. Taper the occiput into the nape.
    h = y-(1-fade(cos, -.21, .87))*fade(row, 561, 775)*105*fade(row, 823, 766)
    h -= 19*g(x+93, 107)*hair*fade(cos, -.21, .67)
    h += 12*g(y-150, 76)*fade(u, 119, 265)
    h -= (9+2*np.sin(phase))*g(y-70, 54)*fade(y, 3, 24)*fade(cos, 0, .64)
    h[-1] = 823
    q = row-650
    hinge = fade(abs(x-5), 99, 55)*front
    jaw = fade(y, 565, 730)*(1-hinge)+fade(q, -2, 2)*hinge
    jaw *= fade(depth, 1290, 1130)
    h += 9*fade(row, 644, 746)*fade(row, 823, 763)*fade(abs(x), 98, 181)
    # Tuck the oral seam inside the lips. The interior unfolds with the mandible.
    depth += 63*fade(abs(q), 1.98, .56)*hinge
    def bones(p, grid):
        return {'jaw': jaw, 'face': 1-jaw}
    grid = Grid('head', space(x, h, depth), wrap=True, section='face', bones=bones, crease=165,
                attrs=dict(x=x, y=h, d=depth, c=cos, q=q, jaw=jaw))
    top, bottom = eyelids(x)
    mask = fade(u, 41, 63)*fade(u, 166, 135)*front
    height = np.maximum(bottom-top, .1)
    closed = np.clip((y-top)/height, 0, 1)
    blink = (bottom-3-top-closed*height)*mask*fade(y, 371, 417)*fade(y, 471, 445)
    def move(key, dy, dx=0, back=0):
        grid.morph(key, np.stack(np.broadcast_arrays(dx*unit, -dy*unit, -back*unit), -1))
    move('Blink', blink, back=-blink*.12)
    move('Look', 0, 10*mask*g(y-428, 17))
    brow = g(u-99, 82)*front*g(y-384, 31)
    move('Focus', brow*13+blink*.37, -np.sign(x)*brow*6)
    move('Surprise', -brow*22-blink*.43)
    move('Shout', hinge*(7*fade(q, -2, 2)-4)*g(q, 33), x*.08*hinge*g(q, 42))
    return orient(grid)
