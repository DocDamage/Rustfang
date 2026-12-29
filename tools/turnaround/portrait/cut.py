"""Garment construction for Sal. World-space measurements below are in millimetres."""
from pathlib import Path

import numpy as np

from kit import Grid, shell, rim, tube, rgb, limb_weights
from sheet import read
from .sal import fade, g


def dye(hexcode):
    return lambda t: rgb(hexcode)


def fabric(file='hellblock-wardrobe.png'):
    # Read costume colours in sRGB. studio.atlas opens darks on the old illustrated sheets.
    pixels = read(Path(__file__).resolve().parents[3]/'art/drivers'/file)
    assert pixels.shape[:2] == (1024, 1536)

    def sample(x, y):
        u, v = np.broadcast_arrays(np.clip(x-.5, 0, 1534), np.clip(y-.5, 0, 1022))
        i, j = u.astype(int), v.astype(int)
        a, b = (u-i)[..., None], (v-j)[..., None]
        top = pixels[j, i]*(1-a)+pixels[j, i+1]*a
        bottom = pixels[j+1, i]*(1-a)+pixels[j+1, i+1]*a
        return np.maximum(.014, top*(1-b)+bottom*b)**(1/.85)

    return sample


def mix(a, b, amount):
    return a+(b-a)*amount[..., None]


def path(f, name, points, radius, paint, bones, seg=7, n=13, up=(0, 0, 1), flat=1):
    p = np.array(points)*.001
    r = np.broadcast_to(radius, len(p))*.001
    return f.add(tube(name, p, r, seg, flat=flat, up=up, n=n, bones=bones, paint=paint, density=.68, crease=86))


def ring(f, name, table, bones, paint, segments=36, step=17, power=2., shape=None, density=1.):
    """Station values are height, center x, half width, front z, back z and texture row."""
    table = np.array(table, float)
    span = np.maximum(1, np.ceil(abs(np.diff(table[:, 0]))/step).astype(int))
    t = np.r_[np.concatenate([i+np.arange(n)/n for i, n in enumerate(span)]), len(span)]
    y, cx, width, front, rear, v = [np.interp(t, np.arange(len(table)), a)[:, None] for a in table.T]
    theta = np.linspace(-np.pi, np.pi, segments+1)[None]
    sin, cos = np.sin(theta), np.cos(theta)
    x = cx+width*np.sign(sin)*abs(sin)**(2/power)
    z = (front+rear+(front-rear)*np.sign(cos)*abs(cos)**(2/power))*.5
    y, a, v = (b.copy() for b in np.broadcast_arrays(y, theta, v))
    if shape:
        shape(x, y, z, a, v)
    p = np.stack([x, y, z], -1)*.001
    p[:, -1] = p[:, 0]
    grid = Grid(name, p, wrap=True, bones=bones, paint=paint, density=density,
                crease=77, attrs={'a': a, 'v': v})
    return f.add(grid)


def lined(f, surface, col, depth=4):
    colour = dye(col)
    inner = shell(surface, depth*.001, paint=colour)
    inner.density = .28
    f.grids.append(inner)
    for edge in ('bottom', 'top', 'left', 'right'):
        seam = rim(surface, inner, edge, paint=colour)
        seam.tags.add('lining')
        f.grids.append(seam)


def neck_weights(f):
    trunk = f.trunk_weights()
    upper = limb_weights([('face', 1.751, .032), ('neck', None, 0)])

    def weigh(p, grid):
        lower, neck = trunk(p, grid), upper(p, grid)
        t = fade(p[..., 1], 1.659, 1.733)
        for key in lower:
            lower[key] *= 1-t
        lower['neck'] += neck['neck']*t
        lower['face'] = neck['face']*t
        return lower

    return weigh


def shirt(f, sample):
    portrait = fabric('hellblock-reference.png')

    # The undershirt follows the lower pecs and the compression folds over the belt.
    def contours(x, y, z, a, v):
        u = abs(x)
        front = fade(z, 48, 151)
        z += front*(26*g(u-105, 80)*g(y-1501, 66)-13*g(x, 15)*g(y-1508, 82)
                    -11*g(y-1425-.001*(u-70)**2, 18)+6*np.cos(y*.115+x*.014)*g(y-1370, 69))
        y += front*7*g(x, 130)*g(y-1481, 71)
        # The neck column widens into the shoulders. Its tendons run down to the sternum.
        forward = fade(np.cos(a), .06, .67)
        tendon = g(u-34-(y-1690)*.37, 12)*g(y-1729, 58)
        z += forward*(6*tendon+3*g(x, 13)*g(y-1723, 15)-3*g(x, 19)*g(y-1684, 19))
        z += forward*3.4*g(y-1669-.1*u, 9)*fade(u, 15, 53)

    def paint(t):
        x, y, _ = np.moveaxis(t.P*1000, -1, 0)
        line = t.get('v')
        w = np.interp(line, [159, 207, 330, 350], [47, 48, 69, 68])
        u = 305+w*np.clip(x/162, -1, 1)
        shirt = sample(u, line)
        shirt = mix(shirt, sample(306+32*np.sin(x*.012), 273+y*.022), fade(abs(x), 154, 208))
        a = t.get('a')
        # Use the front for the throat and anatomically corresponding skin behind the jaw.
        row = np.clip(899-(y-1715)*.84, 825, 930)
        throat = portrait(391+np.clip(x, -80, 80)*2.35, row)
        cosine = np.cos(a)
        side = 1283-115*cosine
        nape = portrait(side, np.clip(row-98-79*fade(side, 1250, 1400), 684, 821))
        skin = mix(nape, throat, fade(cosine, .02, .68))
        return mix(shirt, skin, fade(line, 179, 159))

    ring(f, 'singlet', [(1805, 0, 61, 77, -62, 137), (1775, 0, 70, 82, -72, 143),
         (1747, 0, 73, 84, -77, 149), (1726, 0, 80, 89, -77, 154),
         (1711, 0, 96, 97, -76, 161), (1698, 0, 120, 107, -74, 171),
         (1682, 0, 153, 120, -79, 180),
         (1632, 0, 221, 167, -104, 202), (1580, 0, 233, 193, -131, 224),
         (1508, 0, 232, 194, -132, 259), (1442, 0, 217, 182, -133, 292),
         (1368, 0, 198, 177, -120, 327), (1300, 0, 192, 188, -117, 349),
         (1193, 0, 179, 179, -112, 350)], neck_weights(f), paint, 72, step=7, shape=contours, density=1.55)


def coat(f, sample, tail):
    # The facing rolls outward at the collar. The lining, piping and hem follow those same folds.
    # Height, half width, front, rear, opening, reference row.
    stations = np.array([
        (1741, 138, 67, -120, 75, 137), (1704, 193, 152, -150, 102, 154),
        (1642, 275, 236, -175, 121, 182), (1601, 301, 250, -188, 117, 201),
        (1503, 282, 257, -175, 127, 258), (1412, 257, 247, -166, 137, 306),
        (1324, 236, 228, -148, 151, 353), (1250, 214, 208, -124, 164, 394),
        (1162, 244, 241, -140, 158, 425), (1016, 289, 257, -170, 172, 499),
        (869, 335, 259, -213, 189, 570), (693, 358, 260, -243, 209, 665),
        (607, 369, 251, -257, 223, 702)
    ], float)
    r = np.linspace(0, len(stations)-1, 83)
    y, w, zf, zb, gap, v = [np.interp(r, np.arange(len(stations)), a)[:, None] for a in stations.T]
    u = np.linspace(0, 1, 97)[None]
    a = np.arcsin(gap/w)*(1-2*u)+np.pi*2*u
    c, s = np.cos(a), np.sin(a)
    edge = np.minimum(u, 1-u)
    fold = (8*np.sin(16*a+y*.004)+5*np.sin(26*a-y*.005)+4*np.cos(33*a))*fade(y, 1246, 811)
    fold += (10*np.cos(13*a-y*.018)+5*np.sin(28*a+y*.032))*g(y-1420, 147)
    fold += 18*g(edge-.026, .018)*fade(y, 1311, 1626)+10*g(y-1328+23*np.sin(a*9), 23)
    fold += 10*g(y-637-10*np.cos(a*5), 14)
    fold -= 26*g(y-1301, 53)*fade(-c, .1, .73)
    x = (w+fold)*s
    z = .5*(zf+zb)+(.5*(zf-zb)+fold)*c+16*g(edge, .025)*fade(y, 1271, 1560)
    h = y+fade(y, 808, 607)*(16*np.sin(a*5)+5*np.sin(a*11)-22*c)
    h -= 23*fade(y, 1593, 1731)*c
    def paint(t):
        phi, row = t.get('a'), t.get('v')
        cosine = np.cos(phi)
        sign = np.sign(np.sin(phi))
        # Place the checkered badge on the left chest, then wrap the racing stripe down the spine.
        arc = np.minimum(phi, 2*np.pi-phi)
        inner = np.interp(row, stations[:, 5], np.arcsin(stations[:, 4]/stations[:, 1]))
        progress = np.clip((arc-inner)/(.5*np.pi-inner), 0, 1)
        near = np.interp(row, [137, 164, 208, 312, 353, 412, 572, 702], [53, 56, 55, 73, 82, 86, 101, 114])
        far = np.interp(row, [137, 169, 205, 307, 353, 421, 523, 702], [88, 125, 120, 112, 110, 110, 132, 154])
        fwd = sample(305+sign*(near+(far-near)*np.sin(1.48*progress)), row)
        back = sample(1235-np.sin(phi)*np.interp(row, [135, 222, 363, 421, 690], [67, 119, 99, 99, 153]), row)
        return mix(back, fwd, fade(cosine, -.28, .27))

    grid = Grid('robe', np.stack([x, h, z], -1)*.001, bones=f.coat_weights(700, .52, tail),
                paint=paint, tags=('lining',), density=1.25, attrs={'a': a, 'v': np.broadcast_to(v, a.shape)})
    f.add(grid)
    lined(f, grid, 0x61250f)
    for i in (0, -1):
        path(f, 'lapel welt', grid.P[:, i]*1000, 3.4, dye(0x391f17), grid.bones, n=85, up=(1, 0, 0))
    def folded_edge(t):
        return sample(366+7*np.sin(t.get('angle')), 184+t.get('along')*124)

    for i in (0, -1):
        points = grid.P[:25, i]*1000
        points = points.copy()
        points[:, 2] += 4
        points[0, 2] -= 24
        points[0, 1] += 5
        widths = 2+14*fade(np.arange(len(points)), 24, 4)
        path(f, 'collar roll', points, widths, folded_edge, grid.bones, seg=12, n=34, flat=.47, up=(0, 0, 1))
    return grid


def collar(f, sample):
    # Separate flared hood with a folded lip. This is the section bound to the impact cage.
    a, b = np.meshgrid(np.linspace(-1, 1, 31), np.linspace(0, 1, 17))
    u = np.abs(a)
    # Ease the upper edge into the forward lapels on either side of the throat.
    lapel = fade(u, .64, 1)*fade(b, .69, 0)
    x = a*(184+43*b-88*lapel)
    z = -158+u**2.7*222+b**2*72-75*np.sin(3.1*b)-9*np.cos(13*a+2*b)
    y = 1741-(1-u**2)*259*b-128*u*b+21*np.sin(4*u+2*b)
    y += 12*np.sin(10*b+5*a)*np.sin(b*np.pi)
    y -= 68*lapel
    z += 41*lapel
    def paint(t):
        return sample(1232-110*t.get('u'), 139+99*t.get('v'))
    grid = Grid('hood', np.stack([x, y, z], -1)*.001, bones=f.trunk_weights(), paint=paint,
                attrs={'u': a, 'v': b}, tags=('lining',), flip=True)
    f.add(grid)
    lined(f, grid, 0x79331b, 7)
    def welt(t):
        return sample(1144+166*t.get('along'), 148+6*np.sin(t.get('angle')))
    path(f, 'hood roll', grid.P[0]*1000, 14, welt, grid.bones, n=40, seg=9, up=(0, 1, 0))
    # Align all the surfaces on the cage to the 50 micron RF25 position grid before deformation.
    for part in f.grids:
        if part.name.startswith('hood'):
            part.P = np.rint(part.P*20000)/20000
