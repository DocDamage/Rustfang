"""Requiem's layered vestments, pointed mitre and coffin hardware."""
import numpy as np

from kit import plate
from .cut import dye, path, ring
from .sal import fade, g
from .wake_body import BLACK, IVORY, PLUM, fibres
from .wake_coat import cross, panel, coat_paint
from .wake_hair import hanging

METAL = dye(0xa99573)
BONE = dye(0xbead95)


def robe(f, sample):
    for side in (-1, 1):
        suffix = '0' if side < 0 else '1'
        w = hanging(f, ['robe'+suffix, 'robe hem'+suffix, 'robe train'+suffix], 'hips',
                    [(side*95, 1266, -105), (side*154, 912, -154),
                     (side*189, 554, -211), (side*215, 133, -284)], 'cloth', side, .85)
        for i in range(4):
            u, v = np.meshgrid(np.linspace(0, 1, 36), np.linspace(0, 1, 11))
            a = (.46-.038*i)+2.68*u
            rise = (1329, 1052, 803, 552)[i]+26*np.cos(a)
            hem = (939, 676, 395, 121)[i]+52*np.cos(a)-27*np.sin(a*2)
            recess = fade(u, .75, .995)*51
            tear = 44*np.sin(77*u+i*1.2)+30*np.sin(145*u+2.1*i)+20*np.sin(27*u+4.3*i)
            low = hem+recess+tear
            if i == 3:
                low = np.maximum(46, low+65*g(u-.18, .16))
            y = rise-v*(rise-low)
            fold = 11*np.cos(29*u+i+v*2)+8*np.cos(53*u+i*.71-4*v)
            x = side*np.sin(a)*(151+28*i+(43+11*i)*v+fold)
            z = -17-(21*i+34*v)+np.cos(a)*(153+12*i+24*v+fold)
            p = np.stack([x, y, z], -1)

            def paint(t, i=i):
                base = coat_paint(sample, t, True)
                u, v = t.u, t.v
                debris = fade(v, .49, .99)*(.14+.18*np.sin(u*83+i*2.8)**2)
                tint = (.48*PLUM+.17*IVORY)*(1.+.17*np.sin(u*34+v*12))[..., None]
                return base+(tint-base)*debris[..., None]

            panel(f, f'requiem tier {i}', p, w, paint, flip=side < 0, density=1.33, lining=0x342431)
    mantle(f)


def mantle(f):
    a, v = np.meshgrid(np.linspace(.54, 2*np.pi-.54, 45), np.linspace(0, 1, 16))
    s, c = np.sin(a), np.cos(a)
    fold = (10*np.cos(a*11)+6*np.sin(a*23+v*7))*fade(v, 0, .45)
    x = (120+149*v+fold)*s
    y = 1725-v*(223+35*np.cos(a*5)+32*np.sin(a*13)+20*np.cos(a*29))
    z = (83+51*v+fold)*c-16
    p = np.stack([x, y, z], -1)
    panel(f, 'requiem mantle', p, f.cape_weights(.39), lambda t: fibres(t, .59*PLUM, .23))
    for j, s in enumerate((-1, 1)):
        w = f.arm_weights(j)
        for tier in (0, 1):
            a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 27), np.linspace(0, 1, 11))
            s1, c1 = np.sin(a), np.cos(a)
            fold = (6*np.sin(a*8+1.2*tier)+3*np.cos(a*13))*fade(v, 0, .92)
            x = s*(183-6*tier)+(55+(26+9*tier)*v+fold)*s1
            y = 1667-159*tier-v*(244+72*tier+54*np.sin(5*a)+34*np.cos(11*a+tier))
            z = 4+(78+15*v+fold)*c1
            p = np.stack([x, y, z], -1)
            panel(f, 'requiem sleeve tatter', p, w, lambda t: fibres(t, .66*PLUM, .21), density=1.23)


def coffin(f):
    corners = [(0, 1779), (231, 1905), (301, 1813), (231, 1626), (0, 1502),
               (-231, 1626), (-301, 1813), (-231, 1905)]
    corners = np.array(corners)
    outline = [a+(b-a)*u for a, b in zip(corners, np.roll(corners, -1, axis=0))
               for u in (0, .045, .23, .49, .77, .955)]

    def place(x, y, out):
        return np.stack([x, y, -141-.29*(y-1502)+.125*abs(x)-out], -1)*.001

    def wood(t):
        x, y = np.moveaxis(t.get('px'), -1, 0)
        grain = .12*np.cos(x*.132+2.5*np.sin(y*.014))+.087*np.sin(x*.87+y*.041)
        grain += .038*np.cos(x*2.2-y*.17)
        return np.array([.247, .183, .234])*(1+grain)[..., None]

    back_deck = plate('coffin wood', outline, 28, place, rise=3.6, rings=5, bevel=.98,
                      bones='chest', paint=wood, crease=86, density=1.74)
    back_deck.flip = not back_deck.flip
    f.add(back_deck)

    def inlet(x, y, out):
        a = (x+(y-1650)*.74)*.025
        b = (x-(y-1650)*.74)*.025
        bump = 6.4*(1-np.cos(a*np.pi*2)**2*np.cos(b*np.pi*2)**2)
        return place(x, y, -out-bump)

    def quilt(t):
        x, y = np.moveaxis(t.get('px'), -1, 0)
        a = np.sin((x+(y-1650)*.74)*.025*np.pi)
        b = np.sin((x-(y-1650)*.74)*.025*np.pi)
        c = .66+.35*fade(abs(a*b), .01, .98)
        return fibres(t, (.81*PLUM)*c[..., None], .14)

    inner = [(x*.992, 1698+(y-1698)*.985) for x, y in outline]
    f.add(plate('coffin quilt', inner, 13, inlet, rise=4.5, rings=14, bevel=.96,
                bones='chest', paint=quilt, crease=140, density=1.41))
    for edge, thickness in ((-2, 6.1), (29, 5.5)):
        p = [place(np.array(x), np.array(y), edge)*1000 for x, y in outline+outline[:1]]
        path(f, 'coffin rim brass', p, thickness, METAL, 'chest', n=67, seg=8, up=(0, 0, 1))
    for x, y in corners:
        for d in (1, 26):
            p = place(np.array(x*.93), np.array(1695+.94*(y-1695)), d)*1000
            path(f, 'coffin stud', [p, p+[0, 0, -6 if d>12 else 6]], 7, METAL,
                 'chest', n=5, seg=9, up=(0, 1, 0))
    def cross_way(points, radius=5.7):
        p = [place(np.array(x), np.array(y), 36)*1000 for x, y in points]
        path(f, 'coffin cross brass', p, radius, METAL, 'chest', n=23, seg=8)

    cross_way([(0, 1579), (0, 1708), (0, 1768)])
    cross_way([(-54, 1698), (-33, 1708), (0, 1707), (33, 1708), (54, 1698)])
    for s in (-1, 1):
        cross_way([(0, 1741), (s*15, 1728), (s*26, 1736), (s*19, 1745)], 3.5)


def balustrade(f):
    for j, side in enumerate((-1, 1)):
        def rigid(p, grid, j=j):
            hold = fade(p[..., 1], 1.559, 1.696)*.56
            return {f'clavicle{j}': hold, f'arm{j}': 1-hold}

        def place(a, y, r=1):
            return [side*(186+(81*np.cos(a))*r), y+8*np.cos(a*2), 4+91*np.sin(a)*r]

        angles = np.linspace(-1.47, 1.47, 44)
        for y in (1612, 1626, 1699, 1708):
            p = [place(a, y) for a in angles]
            path(f, 'shoulder rail brass', p, 3.3 if y in (1612, 1708) else 4.6,
                 METAL, rigid, n=31, seg=7, up=(0, 1, 0))
        for a, b in zip(np.linspace(-1.44, 1.05, 7), np.linspace(-1.04, 1.45, 7)):
            m = (a+b)/2
            p = [place(a, 1624), place(a, 1660), place(a+.09, 1683), place(m, 1697),
                 place(b-.09, 1683), place(b, 1660), place(b, 1624)]
            path(f, 'gothic arch brass', p, 3.5, METAL, rigid, n=15, seg=6, up=(0, 1, 0))
        for a in (-1.45, -.26, .30, 1.45):
            p = [place(a, y) for y in (1583, 1622, 1704, 1724, 1735, 1750)]
            path(f, 'rail finial brass', p, [1, 4, 5.5, 4.7, 7.5, .6], METAL,
                 rigid, n=16, seg=7, up=(0, 0, 1))


def mitre(f):
    rows = [(2085, 0, 66, 56, -74, 1), (2101, 0, 68, 59, -76, .95),
            (2131, 0, 83, 66, -70, .82), (2174, 0, 86, 69, -53, .61),
            (2212, 0, 68, 59, -38, .39), (2252, 0, 38, 49, -20, .19),
            (2294, 0, 1.2, 33, 31, 0)]

    def tailoring(x, y, z, a, v):
        z -= (y-2085)*.27
        y += 13*g(abs(x)-50, 18)*fade(v, .73, .92)*np.cos(a)
        z += 3.6*np.cos(5*a)*g(y-2182, 78)

    def silk(t):
        a, v = t.get('a'), t.get('v')
        ribs = .95+.09*np.cos(16*a+5*v)
        return fibres(t, (.77*PLUM)*ribs[..., None], .18)

    cap = ring(f, 'requiem mitre', rows, 'face', silk, 59, 10, power=1.72,
               shape=tailoring, density=1.47)
    cap.section = 'face'
    for index in (0, 2):
        pipe = path(f, 'mitre gold braid', cap.P[index]*1000, 2.35, METAL, 'face',
                    n=61, seg=8, up=(0, 1, 0))
        pipe.section = 'face'
    p = cap.P*1000
    centre = (p.shape[1]-1)//2
    for offset in (-13, 13):
        line = p[:, centre+offset]+[0, 0, 1.4]
        path(f, 'mitre gold braid', line, 2.7, METAL, 'face', n=37, seg=8).section = 'face'
    line = p[:, centre]

    def front(x, y):
        ring_z = []
        height = []
        for row in p[:, centre-12:centre+13]:
            ring_z.append(np.interp(x, row[:, 0], row[:, 2]))
            height.append(np.interp(x, row[:, 0], row[:, 1]))
        return [x, y, np.interp(y, height, ring_z)+3.4]

    for points in ([(0, y) for y in (2124, 2155, 2190, 2234, 2265)],
                   [(x, 2193+3*g(x, 12)) for x in (-33, -17, 0, 17, 33)]):
        p1 = [front(x, y) for x, y in points]
        path(f, 'mitre embroidery brass', p1, 2.7, METAL, 'face', n=29, seg=8).section = 'face'
    skull(f)


def skull(f):
    shape = [(-68, 2087), (-54, 2111), (-24, 2115), (8, 2127), (38, 2123), (60, 2110),
             (66, 2092), (56, 2085), (28, 2095), (10, 2081), (-3, 2090),
             (-22, 2074), (-43, 2047), (-56, 2032), (-52, 2062)]

    def relief(x, y, d):
        z = 98+d-.004*(x+9)**2+.11*(2090-y)
        z += 11*g(x+31, 20)*g(y-2093, 17)-7*g(x+26, 13)*g(y-2099, 8)
        return np.stack([x, y, z], -1)*.001

    def bone(t):
        x, y = np.moveaxis(t.get('px'), -1, 0)
        socket = .52*g(x+29, 12)*g(y-2101, 8)+.34*g(x-25, 15)*g(y-2109, 8)
        speck = .046*np.sin(x*1.48+y*.97)*np.cos(x*.68-y*.81)
        return IVORY*(.94-socket+speck)[..., None]

    f.add(plate('bird skull horn', shape, 12, relief, rise=9, rings=7, n=53, bevel=.92,
                bones='face', paint=bone, crease=101, section='face', density=1.75))
    p = [relief(np.array(x), np.array(y), d)*1000 for x, y, d in
         [(-53, 2044, 7), (-42, 2076, 15), (-24, 2094, 15), (0, 2108, 8)]]
    path(f, 'bird skull ridge', p, [1.3, 3.2, 4, 1.5], BONE, 'face', n=26, seg=8).section = 'face'


def stoles(f):
    weights = f.coat_weights(665, .22)
    for side, back in ((-1, False), (1, False), (0, True)):
        u, v = np.meshgrid(np.linspace(-1, 1, 15), np.linspace(0, 1, 25))
        end = 693-81*max(side, 0)
        if back:
            end = 550
        top = 1713 if not back else 1533
        x = side*(95+54*v)+u*(24+6*v)
        y = top-(top-end)*v+79*abs(u)**1.12*fade(v, .92, 1)
        if back:
            z = -181-38*v+8*np.cos(u*4.1)
        else:
            z = 142+13*np.sin(v*8)+37*v+6*np.cos(u*4)
        p = np.stack([x, y, z], -1)

        def silk(t):
            u = abs(t.u*2-1)
            v = t.v
            piping = g(u-.86, .034)+.53*g(u-.77, .025)
            curl = g(u-.44-.08*np.cos(v*51), .043)*fade(v, .22, .35)
            star = sum(g(v-v0, .014)*fade(u, .62, .06)+g(v-v0, .049)*g(u, .071)
                       for v0 in (.27, .50, .78))
            thread = np.clip(piping+.71*curl+.89*star, 0, 1)
            col = (.67*PLUM)*(1-thread[..., None])+IVORY*thread[..., None]
            return fibres(t, col, .21)

        grid = panel(f, 'requiem stole', p, weights, silk, flip=back, density=1.39, lining=0x483242)
        for k in (0, -1):
            path(f, 'stole piping', p[:, k], 1.7, METAL, grid.bones, n=45, seg=6, up=(1, 0, 0))


def rosary(f):
    for i in range(2):
        for k in range(18):
            u = k/17
            x = -47+106*u
            y = 1295-(121+i*82)*np.sin(u*np.pi)-18*i
            z = 171+22*np.sin(u*np.pi)
            r = 5.1+1.7*(k%6==0)+.58*np.cos(k*2.7)
            path(f, 'rosary bead', [(x, y-r*.78, z), (x, y, z), (x, y+r*.78, z)],
                 [.4, r, .4], BONE, 'hips', n=5, seg=7, up=(0, 0, 1))
    cross(f, 'rosary cross brass', 10, 1032, 196, 18, 29, 'hips', METAL)
