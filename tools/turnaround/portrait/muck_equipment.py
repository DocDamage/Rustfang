"""Bristles and drain hardware fabricated for Muck's two work outfits."""
import numpy as np

from kit import Grid, orient, rgb, tube
from .cut import path, ring
from .muck_body import BRASS, IRON, LEATHER, grain, metal, tone
from .muck_face import CROWN, contours


def pixels(f, point):
    x, y, z = np.asarray(point)/(f.k*1000)
    return x, f.ground-y, f.side-z


def drum(f, name, bottom, top, shape, color, bones='face', section='face', slices=34, squash=1):
    return f.drum(name, pixels(f, bottom), pixels(f, top), [(a, r/(f.k*1000)) for a, r in shape],
                  bones, color, section, seg=slices, squash=squash, density=1.04)


def shoulder_brushes(f):
    for sign in (-1, 1):
        j = int(sign > 0)
        weights = lambda p, _, j=j: {f'clavicle{j}': np.full(p.shape[:2], .66),
                                     f'arm{j}': np.full(p.shape[:2], .34)}
        base = np.array([sign*366., 1237., -26.])
        normal = np.array([sign*.47, .88, .04])
        drum(f, 'brush hub iron', base, base+26*normal,
             [(0, 80), (.16, 87), (.34, 88), (.86, 82), (1, 78)], metal(IRON),
             bones=weights, section='body', slices=38)
        drum(f, 'brush hub brass bolt', base+24*normal, base+39*normal,
             [(0, 19), (.38, 23), (1, 22)], metal(BRASS), bones=weights, section='body', slices=8)
        side = np.array([.88, -sign*.47, 0])
        toward = np.array([0, 0, 1.])
        rng = np.random.default_rng(334+j)
        for row in range(3):
            for i in range(49):
                a = (i+.43*row+rng.uniform(-.35, .35))*np.pi*2/49
                shaft = side*np.sin(a)+toward*np.cos(a)
                if shaft[0]*sign < -.30 and np.cos(a) > -.57:
                    continue
                root = base+(62+rng.uniform(-8, 4))*shaft+normal*(18-12*row)
                reach = rng.uniform(102, 179)-16*row
                mid = root+.53*reach*shaft+normal*rng.uniform(9, 16)
                tip = root+reach*shaft+normal*rng.uniform(-12, 11)+[0, -rng.uniform(20, 36), 0]
                bristle = np.array([.657, .516, .333])*rng.uniform(.71, 1.13)
                radius = rng.uniform(3.2, 5.4)
                path(f, 'shoulder brush bristle', [root, mid, tip], [radius*.83, radius, radius*.49],
                     lambda t, col=bristle: grain(t, col, .05, .37), weights, n=5, seg=5, up=normal)


def strap(f):
    a, v = np.meshgrid(np.linspace(.88, 2*np.pi-.88, 63), np.linspace(0, 1, 11))
    h = 63+36*v+14*(1-np.cos(a))
    w, lo, hi = contours(h)
    lift = 11+3*np.sin(v*np.pi)+8*np.maximum(0,np.cos(a))
    x = (w+lift)*np.sin(a)
    z = (lo+hi+(lo-hi+2*lift)*np.cos(a))*.5
    strap = Grid('goggle strap leather', np.stack([x, CROWN-h, z], -1)*.001,
                 paint=lambda t: grain(t, LEATHER*.65, .98, .24), section='face', bones='face',
                 crease=122, tags=('lining',))
    f.add(orient(strap))
    for edge in (0, -1):
        edge_path = tube('strap stitched edge', strap.P[edge], np.full(len(a[0]), .0022), 6,
                         up=(0, 1, 0), n=61, bones='face', section='face', paint=tone(LEATHER*.95), density=.7)
        f.add(edge_path)
    return strap.P[len(v)//2, [0, -1]]*1000


def goggle_hinge(f, band, base, normal, sign):
    foot = base+np.array([sign*41, -4, 8])+8*normal
    end = band+np.array([sign*3, -1, -9])
    bridge = np.array([foot, .64*foot+.36*end+[sign*5, -3, 4], end])
    f.add(tube('goggle strap leather tab', bridge*.001, [.0145, .016, .0175], 10,
               flat=.28, up=(0, .18, 1), bones='face', section='face',
               paint=lambda t: grain(t, LEATHER*.67, .91, .52), n=17, crease=102))
    bronze = metal(BRASS*.90, .97)
    front = np.array([sign*.53, .18, .82])
    up = np.array([-.14*sign, .94, -.07])
    lip = bridge[1]+front*6.1
    for offset in (-11, 11):
        p = lip+offset*up
        drum(f, 'goggle hinge brass rivet', p, p+6.5*front,
             [(0, 5.2), (.58, 5.5), (1, 3.2)], bronze, slices=9)
    for p in (foot, end):
        cap = p+front*6.1
        drum(f, 'goggle hinge brass ferrule', cap-up*15, cap+up*13,
             [(0, 5.7), (.12, 7.7), (.88, 7.7), (1, 5.9)], bronze, slices=14)


def goggles(f):
    ends = strap(f)
    for sign in (-1, 1):
        pos = np.array([sign*84, 1684, 135.])
        normal = np.array([sign*.31, .41, .858])
        face = pos+73*normal
        goggle_hinge(f, ends[int(sign<0)], pos, normal, sign)
        drum(f, 'goggle backing leather', pos+4*normal, face, [(0, 44), (.12, 51), (.85, 53), (1, 51)],
             lambda t: grain(t, LEATHER*.67, .3, .5))
        drum(f, 'goggle rim brass', face-17*normal, face+4*normal,
             [(0, 51), (.19, 54), (.34, 54), (.89, 53), (1, 47)], metal(BRASS*.94, .91))

        def lens(t):
            dx, _, _ = np.moveaxis((t.P-face*.001)*1000, -1, 0)
            tint = .70+.24*t.get('radius')+.1*np.sin(dx*.38)**18
            return np.array([.274, .296, .137])*tint[..., None]

        drum(f, 'goggle lens', face+4*normal, face+13*normal,
             [(0, 46), (.36, 43), (.70, 34), (.92, 19), (1, 4)], lens, slices=42)
        across = np.array([.94, 0, -.34*sign])
        up = np.cross(normal, across)
        for k in range(6):
            a = (k+.5)*np.pi/3
            bolt = face+47*(across*np.sin(a)+up*np.cos(a))
            drum(f, 'goggle rim rivet', bolt, bolt+4.6*normal, [(0, 3.8), (1, 3.6)], metal(IRON), slices=7)
    f.add(tube('goggle bridge leather', np.array([[-66, 1702, 170], [-22, 1691, 190], [21, 1690, 192],
          [65, 1702, 171]])*.001, [.011, .015, .015, .011], 9, bones='face', section='face',
          paint=lambda t: grain(t, LEATHER*.60, .7, .62), n=18, crease=102))


def hair(f):
    rng = np.random.default_rng(121)
    for i in range(87):
        a = rng.uniform(-np.pi, np.pi)
        h = rng.uniform(16, 79)*(1.03-.38*np.cos(a))
        w, front, back = contours(h)
        c, s = np.cos(a), np.sin(a)
        base = np.array([(w-1)*s, CROWN-h, (front+back+(front-back-4)*c)*.5])
        reach = rng.uniform(22, 99)
        aim = np.array([s*.88+.25, rng.uniform(.18, .82), -.53+.29*c])*reach
        lo = base+aim*.36+[rng.uniform(-17, 14), 12, -4]
        hi = base+aim*.75+[rng.uniform(-13, 18), rng.uniform(0, 19), 0]
        tip = base+aim+[rng.uniform(-19, 17), rng.uniform(-20, 6), -12]
        thick = rng.uniform(1.3, 4.6)
        hue = np.array([.094, .075, .060])*rng.uniform(.64, 1.29)

        def paint(t, hue=hue):
            s = np.sin(t.get('angle'))
            fiber = .79+.22*np.sin(42*s+2.1*t.v)+.13*np.cos(s*21+.38*t.v)
            return hue*fiber[..., None]

        f.add(tube('hair wet lock', np.array([base, lo, hi, tip])*.001,
                   thick*np.array([1., 1.09, .62, .045])*.001, 7, up=(0, 1, 0), flat=.58,
                   bones='face', section='face', paint=paint, n=15, density=.88, crease=130))


def crown(f):
    # Ring shell with real vertical drain ports. Their curved edge strips reveal the inset wall.
    bottom, top = 1666., 1900.
    z0 = 3.
    count = 20
    aperture = [-2, -1, 0, 1, 2, -9, 8, 9]
    angles = np.linspace(-np.pi, np.pi, count, endpoint=False)
    copper = metal(BRASS, .63)
    iron = metal(IRON*.86, 1.13)

    def section(a, v, inset=0):
        y = bottom+(top-bottom)*v+11*np.cos(a)-9*np.sin(a)
        r = 148+80*v+2.7*np.sin(a*9+v*3)-inset
        x = r*np.sin(a)-11*v
        z = z0+(r*.86+8*v)*np.cos(a)+32*v
        return np.stack(np.broadcast_arrays(x, y, z), -1)*.001

    def panel(name, angles, levels, inset=0, flip=True):
        a, v = np.meshgrid(angles, levels)
        g = Grid(name, section(a, v, inset), bones='face', section='face', paint=iron, crease=97,
                 density=1.10, flip=flip, tags=('lining',))
        return f.add(g)

    for i, a in enumerate(angles):
        delta = np.pi/count
        # The ports open between the upper rim and lower reinforcing band.
        cut = (i-count//2) in aperture
        for low, high in ([(0, .24), (.78, 1)] if cut else [(0, 1)]):
            panel('crown drain iron', np.linspace(a-delta, a+delta, 10), np.linspace(low, high, 13))
        if cut:
            slit = delta*.51
            panel('crown drain iron', np.linspace(a-delta, a-slit, 5), np.linspace(.24, .78, 8))
            panel('crown drain iron', np.linspace(a+slit, a+delta, 5), np.linspace(.24, .78, 8))
            for side in (-1, 1):
                wall = np.linspace(.24, .78, 14)
                angle = np.full_like(wall, a+side*slit)
                points = np.stack([section(angle, wall), section(angle, wall, 11)], 1)
                f.add(Grid('crown brass slot wall', points, bones='face', section='face', paint=copper,
                           crease=80, tags=('lining',), flip=side>0))
    # A second circular wall sits behind the holes. The front reads as an actual recess.
    a = np.linspace(-np.pi, np.pi, 73)
    v = np.linspace(.10, .99, 24)
    p, q = np.meshgrid(a, v)
    f.add(Grid('crown drain backing', section(p, q, 24), wrap=True, bones='face', section='face',
               paint=metal(IRON*.52), crease=129, tags=('lining',), flip=True))
    for v, radius in ((0, 9), (.075, 4), (.94, 6), (1., 10)):
        f.add(tube('crown rim brass', section(a, v), np.full(len(a), radius*.001), 8, bones='face', section='face',
                   paint=copper, n=74, up=(0, 1, 0), crease=93, density=.9))
    for i, theta in enumerate(np.linspace(-np.pi, np.pi, 9, endpoint=False)):
        p = section(theta, .98)*1000
        q = p+np.array([19*np.sin(theta), 76 if i%2 else 62, 20*np.cos(theta)])
        f.add(tube('crown brass point', np.array([p, p+(q-p)*.52, q])*.001,
                   [.020, .012, .0048], 9, flat=.34, up=(np.sin(theta), 0, np.cos(theta)), bones='face',
                   section='face', paint=copper, n=12, crease=80))
        f.blob('crown bead', pixels(f, q), np.array([9, 9, 9])/(f.k*1000), 'face', copper,
               section='face', n=9, seg=15)
    p = section(1.45, .39)*1000
    q = p+[75, 11, 13]
    drum(f, 'crown brass drain outlet', p, q, [(0, 37), (.13, 39), (.31, 30), (.69, 29), (.80, 35), (1, 36)],
         copper)
    drum(f, 'crown outlet recess', q-[.4, 0, 0], q+[.6, 0, 0], [(0, 24), (1, 25)],
         tone(rgb(0x221c18)))
