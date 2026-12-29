"""Cast steel, hardware and garment construction used on both Hank Hitch outfits."""
import numpy as np

from kit import plate, torus
from .cut import dye, path

STEEL = dye(0x9e9183)
DARKSTEEL = dye(0x5d544e)
LEATHER = dye(0x403433)


def carving(f, name, outline, z, depth, bones, paint, rise=4, segments=None):
    def place(x, y, d):
        return np.stack([x, y, z(x, y)+d], -1)*.001
    return f.add(plate(name, outline, depth, place, n=segments, rings=4, rise=rise,
                       bones=bones, paint=paint, density=1.12, crease=61))


def chainmail(f, name, points, bones, radius=13, tube=3.35, scale=1.36):
    # Alternating forged links lie in the hanging curve; each remains a round steel section.
    from kit import curve, unit
    p = np.array(points, float)*.001
    length = np.linalg.norm(np.diff(p, axis=0), axis=1).sum()
    count = max(3, round(length/(1.57*radius*.001)))
    line = curve(p, count)
    direction = unit(np.gradient(line, axis=0))
    for i, (pos, y) in enumerate(zip(line, direction)):
        x = unit(np.cross(y, np.array([0, 0, 1])))
        if i%2:
            x = unit(np.cross(x, y))
        f.add(torus(name, pos, x, radius*.001, tube*.00117, seg=12, sides=6,
                    ref=y, squash=scale, bones=bones, paint=dye(0x928371), crease=102))


def ring_link(f, name, point, r, bones, tube=4):
    f.add(torus(name, np.array(point)*.001, [0, 0, 1], r*.001, tube*.001,
                seg=24, sides=8, squash=1.1, bones=bones, paint=STEEL, crease=106))


def hook(f, point, size, bones):
    x, y, z = point
    path(f, 'tow hook steel', [(x, y, z), (x+5*size, y-17*size, z), (x+13*size, y-35*size, z+2*size),
         (x+5*size, y-48*size, z+4*size), (x-14*size, y-47*size, z+4*size),
         (x-25*size, y-34*size, z+3*size), (x-25*size, y-18*size, z)],
         np.array([6, 8, 10, 10, 9, 6, 1.5])*size, STEEL, bones, n=25, seg=9, up=(0, 0, 1), flat=.57)


def buckle(f, name, point, shape, bones):
    x, y, z = point
    w, h = shape
    p = [(x-w, y-h, z), (x-w, y+h, z), (x+w, y+h, z), (x+w, y-h, z), (x-w, y-h, z)]
    path(f, name+' buckle', p, 3.6, STEEL, bones, n=24, seg=7, up=(0, 0, 1))
    path(f, name+' pin', [(x-w, y, z), (x+6, y, z+3)], 2.7, STEEL, bones, n=5, seg=6, up=(0, 1, 0))


def bolt(f, name, x, y, z, bones, radius=4):
    return path(f, name+' rivet', [(x, y, z), (x, y, z+3.7)], radius, STEEL, bones, n=3, seg=7)


def webbing(f, name, p, width, bones, paint=LEATHER):
    path(f, name, p, width, paint, bones, seg=9, n=16, up=(0, 0, 1), flat=.17)


def reel(f, name, centre, width, r, bones, amber=False):
    x, y, z = centre
    caps = dye(0x956a37) if amber else DARKSTEEL
    path(f, name+' spool', [(x-width*.55, y, z), (x+width*.55, y, z)], r*.91, caps, bones,
         seg=16, n=4, up=(0, 1, 0))
    for i in range(11):
        px = x+width*(i/10-.5)
        radius = r*(1.03 if i in (0, 10) else .89)
        src = caps if amber or i in (0, 10) else STEEL
        ring = torus(name+' wire', [px*.001, y*.001, z*.001], [1, 0, 0], radius*.001, width*.000038,
                     seg=18, sides=6, bones=bones, paint=src, crease=95)
        f.add(ring)
