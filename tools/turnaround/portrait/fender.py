"""The derby kit has one salvaged fender split into five overlapping shoulder plates."""
import numpy as np
from kit import Grid
from .cut import ring, path, mix, lined, dye
from .sal import g, fade


def arms(f, sample):
    # The palm wrap crosses the wrist. Leave the ends of his fingers bare around the grip.
    def tape(t):
        return sample(452+34*t.u, 469+61*t.v)
    f.hands(1.23, 0x94583d, glove=0x99421f, bare=.43, wide=1.03, paint=tape)
    for j, sign in enumerate([-1, 1]):
        w = f.arm_weights(j)
        def skin(t, sign=sign):
            v, a = t.get('v'), t.get('a')
            rows = [230, 255, 292, 318, 358, 383, 417, 447, 458]
            center = np.interp(v, rows, [418, 426, 422, 431, 443, 454, 456, 461, 466])
            radius = np.interp(v, rows, [5, 16, 19, 27, 25, 28, 30, 21, 17])
            u = np.sin(a)*sign
            body = sample(center+radius*u, v)
            if sign < 0:
                # The long diagonal on his right forearm appears only under the plates.
                left = np.interp(v, rows, [149, 151, 155, 155, 142, 132, 124, 118, 115])
                scar = sample(left-radius*u, np.maximum(v, 301))
                body = mix(body, scar, fade(v, 301, 322))
            return body*np.array([.88, .82, .82])

        def muscle(x, y, z, a, v):
            out = np.sin(a)*sign
            front = np.cos(a)
            # Deltoid insertion, biceps and triceps, olecranon and radius.
            x += sign*(4*g(y-1574, 81)-3*g(y-1481, 34)+8*g(y-1201, 62))*fade(out, .1, .9)
            z += front*(19*g(y-1403, 89)*g(out+.18, .6)+6*g(y-1253, 27))
            z -= 10*g(y-1313-18*out, 19)*fade(front, .15, .7)
            z += 5*g(out-.2-.004*(y-1182), .15)*g(y-1197, 76)*fade(front, .3, .7)
        ring(f, 'forearm', [(1662, 301*sign, 0, 38, 38, 230),
            (1656, 300*sign, 38, 77, -3, 232), (1646, 302*sign, 58, 109, -29, 236),
            (1631, 308*sign, 74, 125, -50, 241), (1614, 315*sign, 85, 137, -60, 251),
            (1582, 319*sign, 94, 145, -69, 268), (1528, 326*sign, 94, 140, -71, 286),
            (1484, 329*sign, 89, 128, -66, 304), (1435, 332*sign, 86, 124, -62, 326),
            (1389, 338*sign, 79, 120, -49, 349), (1332, 345*sign, 68, 109, -38, 367),
            (1301, 347*sign, 67, 104, -37, 373), (1254, 347*sign, 76, 120, -41, 396),
            (1192, 347*sign, 72, 117, -29, 420), (1120, 347*sign, 57, 104, -6, 447),
            (1053, 347*sign, 45, 94, -1, 458), (967, 347*sign, 35, 84, 6, 458)],
            w, skin, 44, 11, shape=muscle, density=1.49)

        def wind(x, y, z, a, v):
            y += 11*np.sin(a+.012*y)
            lip = 2*np.cos(y*.28+2*a)+np.cos(y*.31)
            x += np.sin(a)*lip
            z += np.cos(a)*lip

        def binding(t):
            return sample(468+17*np.sin(t.get('a')), t.get('v'))
        u = 347*sign
        ring(f, 'cotton tape', [(1093, u, 46, 90, -1, 467), (1091, u, 59, 105, -11, 470),
            (1056, u, 54, 101, -7, 483), (990, u, 45, 98, -5, 505),
            (941, u, 32, 97, 0, 533), (918, u, 27, 92, 6, 544)],
            w, binding, 34, 6, shape=wind, density=1.45)


def plates(f, sample):
    u, v = np.meshgrid(np.linspace(-1, 1, 33), np.linspace(0, 1, 11))
    iron = dye(0x998372)
    # Quilted belting spreads the load over the shoulder. Its inner lip runs into the armhole.
    a, down = np.meshgrid(np.linspace(-1.32, 1.32, 33), np.linspace(-.48, 1.74, 27))
    x = -306-139*np.sin(down)*np.cos(a*.86)
    y = 1484+182*np.cos(down)*np.cos(a*.65)
    z = 35+142*np.sin(a)
    p = np.stack([x, y, z], -1)
    def backing(t):
        return sample(246+19*t.u, 297+85*t.v)*.72
    def support(p, grid):
        w = .45*fade(p[..., 1], 1469, 1621)
        return {'clavicle0': w, 'arm0': 1-w}
    pad = f.add(Grid('leather pad', p*.001, bones=support, paint=backing, tags=('lining',)))
    lined(f, pad, 0x271e18, 19)
    for j in (0, -1):
        path(f, 'leather piping', p[:, j], 5.3, dye(0x46312a), support, n=30)
    # Curved running board. Each lip overlaps the next, capped and hollow underneath.
    for i in range(5):
        b = -.22+i*.365+.49*v
        phi = u*(1.26-.08*g(v, .12)-.08*g(v-1, .12))
        radius = 162+6*v-3*i+3*np.cos(4*phi+b)
        x = -306-(radius-4)*np.sin(b)*np.cos(phi*.86)
        y = 1484+(radius+40)*np.cos(b)*np.cos(phi*.65)-6*u**2
        z = 35+(radius+4)*np.sin(phi)
        p = np.stack([x, y, z], -1)
        def ironwork(t, i=i):
            arc, down = t.get('arc'), t.get('down')
            # Follow the curvature in the side view. Bright wear on the pressed rim.
            width = (40, 55, 61, 59, 49)[i]
            row = (189, 204, 229, 258, 287)[i]
            u = 780-width*arc
            v = row+18*down+17*arc**2
            return sample(u, v)*1.21
        # All points of each plate, its lip and fasteners rotate together about the shoulder.
        def hinge(p, grid, i=i):
            share = np.full(p.shape[:2], (.46, .43, .36, .19, .02)[i])
            return {'clavicle0': share, 'arm0': 1-share}
        panel = f.add(Grid('fender', p*.001, paint=ironwork, bones=hinge,
                           tags=('lining',), attrs={'arc': u, 'down': v}, density=1.44))
        lined(f, panel, 0x463933, 8)
        path(f, 'fender lip', p[-1], 4.3, iron, hinge, seg=6, n=32, up=(1, 1, 0))
        for j in (3, -4):
            at = p[-4, j]
            normal = at-[-288, 1486, 33]
            normal /= np.linalg.norm(normal)
            path(f, 'rivet', at+np.array([-6, 1, 4, 6, 7])[:, None]*normal, [8, 9, 7, 5, 1],
                 dye(0xb3a18a), hinge, n=5, seg=9, up=(0, 1, 0))
