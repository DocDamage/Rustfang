"""Fossil shell, shark-fin crests, brass hardware and engineer boots."""
import numpy as np

from kit import Grid, plate, torus, orient
from .cut import dye, mix, path, ring
from .sal import fade, g
from .tread import boot, buckled
from .gnash import head_drop

BONE = np.array([.79, .704, .552])
BRASS = dye(0xab9874)
LEATHER = dye(0x34302e)


def calcite(t):
    a, v = t.u, t.v
    stria = .88+.046*np.cos(37*v+2*np.cos(a*31))+.027*np.sin(71*v+.94*np.sin(a*21))
    spots = .058*np.cos(178*a+53*v)*np.cos(137*v-14*a)
    return BONE*(stria+spots)[..., None]


def shoulder(f):
    def pin(p, grid):
        shoulder = fade(p[..., 1], 1.583, 1.675)*.83
        return {'clavicle0': shoulder, 'arm0': 1-shoulder}

    a, u = np.meshgrid(np.linspace(-np.pi, np.pi, 49), np.linspace(0, 1, 15))
    v = np.sin(np.pi*u*.82)
    s, c = np.sin(a), np.cos(a)
    radius = v*(1+.05*np.cos(a*7+u*9))
    y = 1664+(84*s+24*c)*radius
    z = (109*c-.11*(y-1664))*radius
    x = -176-97*np.cos(np.pi*u/2)+11*s*radius
    x += 5*np.sin(7*a+17*u)**2*radius
    p = np.stack([x, y, z], -1)*.001
    shell = Grid('pauldron shell', p, wrap=True, bones=pin, paint=calcite, density=1.38, crease=107)
    f.add(orient(shell))
    path(f, 'pauldron seam', p[-1]*1000, 4.1, dye(0x493d32), pin, n=64, up=(1, 0, 0))
    # Raised spiral casts a broken ridge across the fossil.
    phi = np.linspace(.5, 4.8*np.pi, 55)
    r = np.linspace(1, 64, len(phi))
    ridge = np.stack([-277+r*r*.014, 1663+r*np.sin(phi), r*np.cos(phi)], -1)
    path(f, 'pauldron spiral', ridge, np.linspace(1.3, 5.3, len(phi)), dye(0xbead8b), pin,
         n=65, up=(1, 0, 0))
    for i, at in enumerate(np.linspace(-2.42, 2.67, 9)):
        s, c = np.sin(at), np.cos(at)
        base = np.array([-230+9*s, 1663+70*s, 93*c])
        tip = base+[-20-19*g(i-5, 1.5), 52*s+11, 48*c]
        path(f, 'pauldron spine', [base, base*.48+tip*.52+[-11, -5, 0], tip],
             [16-3*g(i-3, 1.2), 11, .3], calcite, pin, seg=9, n=16, flat=.54, up=(0, 1, 0))
        stud = base+[13, -15*s, -12*c]
        path(f, 'pauldron rivet', [stud, stud+[-4, 0, 0]], 6, BRASS, pin, n=4, seg=9)


def fins(f):
    # Third and fourth points in each group define the rise and sweep of the blade.
    outlines = [
        [(-33, 2050, -22), (-59, 2093, -38), (-104, 2145, -75), (-137, 2156, -130),
         (-116, 2136, -128), (-92, 2088, -107), (-73, 2049, -70)],
        [(34, 2043, -36), (45, 2088, -43), (68, 2129, -73), (91, 2139, -117),
         (79, 2119, -111), (73, 2084, -97), (56, 2040, -73)],
        [(64, 1930, -72), (101, 1948, -85), (138, 1957, -123), (162, 1952, -174),
         (129, 1944, -151), (107, 1923, -137), (79, 1912, -89)]
    ]
    for i, outline in enumerate(outlines):
        outline = np.array(outline, float)
        x0, y0, z0 = outline[0]
        points = outline[:, 1:][:, ::-1]
        length = 165 if i == 2 else 123
        slope = (.78 if i == 0 else -.42) if i != 2 else -.91

        def place(z, y, h):
            lean = -.32 if i == 0 else .30
            return np.stack([x0+slope*(z-z0)+lean*(y-y0)+h, y-head_drop*1000, z], -1)*.001

        def fin(t):
            z, y = np.moveaxis(t.get('px'), -1, 0)
            u = np.clip((y-y0)/length, -.2, 1)
            return mix(calcite(t), np.array([.168, .279, .268]),
                       .56*fade(u, .4, .08)*fade(z, z0-4, z0-19))

        plate_fin = plate('fin horn', points, 8 if i == 2 else 11, place, n=29, rise=4,
                          rings=5, bones='face', paint=fin, crease=92, section='face', density=1.45)
        plate_fin.flip = not plate_fin.flip
        f.add(plate_fin)
        edge = [place(np.array(z), np.array(y), 0)*1000 for _, y, z in outline[1:5]]
        binding = path(f, 'fin binding', edge, [4.5, 3.5, .5, .3], dye(0xc6b497), 'face',
                       n=24, seg=6, flat=.62, up=(0, 0, 1))
        binding.section = 'face'


def hardware(f, sample):
    for i, y in enumerate((1303, 1228)):
        w = 145+17*i
        d = 146+12*i
        h = 19+6*i
        ring(f, 'waist belt', [(y+h, 0, w, d, -121, 388), (y+h-4, 0, w+6, d+6, -127, 394),
             (y-h+4, 0, w+6, d+4, -129, 415), (y-h, 0, w, d, -122, 421)],
             'hips', LEATHER, 55, 8, density=1.38)
        buckled(f, 'waist', 15+i*9, y, d+13, 24+7*i, h-4, 'hips', -.04)
        for k, x in enumerate((-94, -64, -40, 69, 101)):
            front = d+5-.0022*x*x
            path(f, 'belt stud', [(x, y, front-3), (x, y, front+4)], 3.8, BRASS, 'hips', n=3, seg=8)
    for long in (False, True):
        for i in range(17):
            u = i/16
            x = -47-(80+27*long)*u
            y = 1218-80*np.sin(u*np.pi*.72)-(57+86*long)*u**1.86
            z = 165-31*u
            a = (1, .18, .23) if i%2 else (.21, .38, 1)
            f.add(torus('hip chain', np.array([x, y, z])*.001, a, .009, .0023,
                        seg=15, sides=6, squash=1.27, bones='hips', paint=BRASS, crease=98))
    shell = [(-154, 1090), (-146, 1082), (-129, 1061), (-124, 1045), (-132, 1034),
             (-156, 1030), (-175, 1042), (-181, 1056), (-174, 1070), (-161, 1085)]

    def place(x, y, z):
        return np.stack([x, y, 143+z-.011*(x+151)**2], -1)*.001

    f.add(plate('scallop shell', shell, 5, place, n=29, rise=7, rings=5,
                bones='hips', paint=calcite, crease=80, density=1.46))
    for q in (-24, -14, -6, 4, 13, 21):
        points = [(-154, 1087, 146), (-152+q*.45, 1060, 153), (-151+q, 1044+abs(q)*.25, 149)]
        path(f, 'scallop rib', points, [1.0, 1.8, .4], dye(0xbca782), 'hips', n=12, seg=6)


def legs(f, sample):
    heights = [(1171, 90, 64, 129, -115, 442), (1133, 91, 79, 135, -122, 455),
               (1088, 92, 82, 135, -124, 478), (1014, 100, 77, 125, -107, 511),
               (931, 109, 69, 111, -103, 552), (852, 113, 64, 101, -97, 592),
               (765, 111, 57, 92, -83, 637), (688, 103, 55, 88, -68, 671),
               (634, 100, 51, 82, -65, 701), (575, 103, 51, 78, -70, 729),
               (506, 103, 60, 78, -83, 765), (449, 101, 55, 72, -77, 795),
               (411, 99, 47, 62, -63, 811)]

    def fold(x, y, z, a, v):
        r = (3*np.sin(8*a+.077*y)+3*np.cos(13*a-.045*y))*(.36+.83*g(y-649, 100)+g(y-438, 62))
        x += np.sin(a)*r
        z += np.cos(a)*r

    def trousers(t):
        a, row = t.get('a'), t.get('v')
        right = t.P[..., 0] > 0
        col = sample(np.where(right, 353, 254)+16*np.sin(a), np.clip(row, 530, 608))
        fibre = .79+.13*np.sin(a*12+row*.13)+.08*np.cos(row*.31-a*23)+.05*np.sin(a*217-row*.61)
        seam = fade(abs(np.cos(a)), .13, .024)
        return col*fibre[..., None]+.018*seam[..., None]

    ring(f, 'reef trouser seat', [(1256, 0, 145, 140, -115, 416), (1200, 0, 154, 140, -119, 429),
         (1157, 0, 163, 143, -124, 450), (1092, 0, 163, 133, -124, 481),
         (1037, 0, 153, 121, -115, 505), (999, 0, 104, 97, -84, 523), (980, 0, .1, 5, 4, 529)],
         f.trunk_weights(), trousers, 37, 18, density=1.18)
    for j, side in enumerate((-1, 1)):
        bones = f.leg_weights(j)
        rings = [(y, side*x, w, front, rear, v) for y, x, w, front, rear, v in heights]
        ring(f, 'reef trousers', rings, bones, trousers, 38, 18, shape=fold, density=1.25)
        knee(f, j, side, bones)
        start = len(f.grids)
        def boot_hide(x, y):
            return sample(218+9*np.cos(x*.061+side), 948+11*np.sin(y*.053))

        boot(f, boot_hide, j, side, bones)
        for grid in f.grids[start:]:
            if grid.name in ('sole lug', 'sole yellow'):
                grid.paint = calcite
        if side > 0:
            ring(f, 'thigh strap', [(944, 111, 67, 111, -104, 548), (937, 111, 73, 118, -109, 553),
                 (900, 111, 73, 112, -105, 577), (895, 111, 68, 108, -103, 581)],
                 bones, LEATHER, 36, 10)
            buckled(f, 'thigh', 133, 919, 119, 19, 14, bones, -.09)


def knee(f, j, side, weights):
    x = side*101
    ring(f, 'knee strap', [(688, x, 53, 86, -75, 678), (682, x, 57, 91, -78, 683),
         (648, x, 57, 90, -77, 699), (640, x, 53, 86, -74, 707)],
         weights, LEATHER, 35, 9)
    shape = [(-61, 699), (-45, 707), (-25, 734), (18, 737), (35, 718), (54, 714),
             (56, 690), (75, 675), (59, 657), (59, 639), (32, 623), (18, 580),
             (0, 605), (-27, 595), (-32, 636), (-63, 625), (-53, 649), (-73, 665)]

    def place(u, v, z):
        return np.stack([x+u, v, 97+z-.0039*u*u-.0018*(v-659)**2], -1)*.001

    bone = f'knee{j}'
    f.add(plate('knee horn', shape, 13, place, n=46, rise=15, rings=5,
                bones=bone, paint=calcite, crease=96, density=1.51))
    for u, y in ((-33, 697), (26, 710), (-39, 651), (39, 663)):
        p = place(np.array(u), np.array(y), 14)*1000
        path(f, 'knee rivet', [p, p+[0, 0, 7]], 3.8, BRASS, bone, n=5, seg=8)


def details(f, sample):
    shoulder(f)
    fins(f)
    hardware(f, sample)
    legs(f, sample)
