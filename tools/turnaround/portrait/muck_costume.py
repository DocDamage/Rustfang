"""Plum sanitation workwear and the Sludge Baron's ochre waders."""
import numpy as np

from kit import Grid, rgb, torus
from actor import chain
from .cut import fabric, lined, mix, path
from .muck_body import APRON, BRASS, IRON, LEATHER, LIME, OCHRE, OLIVE, PLUM, PLUM_EDGE
from .muck_body import arms, grain, metal, tone, torso, trousers
from .muck_equipment import crown, drum, goggles, hair, pixels, shoulder_brushes
from .muck_surface import noise
from .sal import fade, g


def drape(f, name, p, paint, bones, attrs, lining, flip=False):
    mesh = Grid(name, p*.001, bones=bones, paint=paint, attrs=attrs, crease=127,
                tags=('lining',), density=1.33, flip=flip)
    f.add(mesh)
    lined(f, mesh, lining, 4.5)
    return mesh


def front_apron(f):
    a, v = np.meshgrid(np.linspace(-1, 1, 43), np.linspace(0, 1, 48))
    sides = abs(a)
    y = (1038-161*sides**3)*(1-v)+(420+36*sides**1.63+11*np.cos(a*5))*v
    x = a*(186+135*fade(v, 0, .55)-21*fade(v, .72, 1))
    z = 332+116*np.sin(v*2.7)-98*sides**2-40*fade(v, .8, 1)
    z += 8*np.sin(a*17+v*5)*v+18*g(v-.44-.13*a*a, .091)
    z -= 11*g(v-.31-.13*a*a, .057)+9*g(v-.67+.19*a, .084)
    weights = f.coat_weights(700, .54)

    def paint(t):
        v, a = t.get('v'), t.get('a')
        x, y, _ = np.moveaxis(t.P*1000, -1, 0)
        # Reflective yellow blocks live at the hem. Wear exposes the canvas underneath.
        band = fade(v, .863, .881)*fade(v, .99, .968)*fade(abs(a), .49, .69)
        tread = fade(np.sin((x+.58*y)*.113), -.06, .26)
        color = grain(t, APRON, 1, .71)
        wear = fade(noise(x, y, 0, .035)+.43*noise(x, y, 0, .085), .05, .67)
        wear *= .60+.40*fade(v, .35, 1)
        color = mix(color, np.array([.442, .351, .277]), .41*wear)
        return mix(color, grain(t, LIME*.87, .78, .83), .77*band*tread)

    mesh = drape(f, 'Muck apron', np.stack([x, y, z], -1), paint, weights, {'v': v, 'a': a}, 0x4c3b3a)
    edge = tone(APRON*.75)
    for points in (mesh.P[0], mesh.P[-1], mesh.P[:, -1], mesh.P[:, 0]):
        path(f, 'Muck apron welt', points*1000, 4.0, edge, weights, n=57, seg=6, up=(0, 0, 1))


def standing_collar(f):
    a, v = np.meshgrid(np.linspace(.54, np.pi*2-.54, 55), np.linspace(0, 1, 22))
    c, s = np.cos(a), np.sin(a)
    x = (201+139*v)*s+7*np.sin(12*a)*np.sin(v*np.pi)
    z = (.66+v*.46)*(276*c-24)-22*np.sin(v*np.pi)
    y = 1329-59*c-186*v+8*np.sin(a*6)*np.sin(v*np.pi)
    y -= 40*fade(c, .33, .85)*fade(v, .6, 0)

    def paint(t):
        v = t.get('v')
        a = t.get('a')
        binding = g(v-.925, .027)*fade(np.cos(a), -.12, .65)
        return mix(grain(t, PLUM, 1, .62), grain(t, LIME, .61, .51), .80*binding)

    w = f.cape_weights(.26)
    collar = drape(f, 'Muck storm collar', np.stack([x, y, z], -1), paint, w,
                   {'a': a, 'v': v}, 0x4f3c49)
    path(f, 'Muck collar welt', collar.P[0]*1000, 6.1, tone(PLUM_EDGE*.86), w, n=87, seg=7,
         up=(0, 1, 0))


def cape(f, sample):
    a, v = np.meshgrid(np.linspace(.58, 2*np.pi-.58, 76), np.linspace(0, 1, 36))
    s, c = np.sin(a), np.cos(a)
    x = (186+281*v**.69)*s
    z = (189+158*v)*c-49*(1-c)*v
    y = 1313-322*v-116*fade(c, .18, -.84)*v**1.55+42*c*(1-v)
    y += 128*g(v-.52, .27)*abs(s)**1.65
    gathers = (11*np.sin(19*a+.21*v)+6*np.cos(29*a-v*4))*fade(v, .18, 1)
    gathers += 15*np.sin(9*a-v*6)*np.sin(v*np.pi*.84)
    x += gathers*s
    z += gathers*c
    y += 14*np.sin(a*8+v)*v**2+10*np.cos(a*19)*v**3

    def paint(t):
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        a = t.get('a')
        v = t.get('v')
        from_back = sample(1253-115*np.sin(a), 614+97*v)
        tarp = grain(t, OLIVE, .89, .68)
        damp = .24*fade(-np.cos(a), .30, .83)*fade(abs(x), 351, 276)
        coat = mix(tarp, from_back, damp)
        abrasion = .23*g(v-.99, .03)*(.62+.38*np.sin(x*.17+y*.34))
        return mix(coat, np.array([.55, .487, .326]), abrasion)

    weights = f.cape_weights(.39)
    grid = drape(f, 'Muck olive cape', np.stack([x, y, z], -1), paint, weights,
                  {'a': a, 'v': v}, 0x323029)
    path(f, 'Muck cape hem', grid.P[-1]*1000, 3.7, tone(OLIVE*.78), weights, n=91, seg=7, up=(0, 1, 0))
    for edge in (0, -1):
        path(f, 'Muck cape leading edge', grid.P[:, edge]*1000, 4.9, tone(OLIVE*.88),
             weights, n=61, seg=7, up=(1, 0, 0))

    a, v = np.meshgrid(np.linspace(-1, 1, 44), np.linspace(0, 1, 28))
    x = a*(191+56*np.sin(v*2.6))
    y = (1332-65*abs(a))*(1-v)+(974+108*abs(a)**.72)*v
    z = -273-93*np.sin(v*2.95)+103*abs(a)**1.82+13*np.cos(13*a+v*9)*np.sin(v*np.pi)
    fold = 12*np.cos((v-.11*a*a)*20)*np.sin(v*np.pi)
    z -= fold
    hood = drape(f, 'Muck folded hood', np.stack([x, y, z], -1), lambda t: grain(t, OLIVE*.88, .95, .56),
                 weights, {'v': v}, 0x39352b, flip=True)
    path(f, 'Muck hood seam', hood.P[0]*1000, 9.4, tone(OLIVE*.92), weights, n=62, seg=9, up=(0, 1, 0))
    path(f, 'Muck hood hem', hood.P[-1]*1000, 5.1, tone(OLIVE*.78), weights, n=49, seg=7, up=(0, 1, 0))
    for sign in (-1, 1):
        x = sign*203
        p, q = (x, 1162, 195), (x+3*sign, 1162, 225)
        drum(f, 'cape brooch brass rim', p, q, [(0, 30), (.60, 33), (.95, 33), (1, 30)],
             metal(BRASS), bones='chest', section='body', slices=30)
        drum(f, 'cape brooch iron boss', q, (x+3*sign, 1164, 236), [(0, 27), (.20, 26), (1, 21)],
             metal(IRON), bones='chest', section='body', slices=27)
        for a in np.linspace(-np.pi, np.pi, 5, endpoint=False):
            p = np.array([x+14*np.sin(a), 1164+14*np.cos(a), 237])
            path(f, 'cape brooch brass rivet', [p-[0,0,3], p+[0,0,4]], 4.4,
                 metal(BRASS), 'chest', n=4, seg=8)
    f.links('cape fastening chain', [pixels(f, p) for p in [
        (-190, 1144, 232), (-125, 1093, 250), (-52, 1072, 287), (52, 1071, 286),
        (126, 1094, 254), (190, 1146, 239)]], 6.9, 'chest', 0x807161, .32, gap=1.38)


def strap_pair(f, alt):
    w = f.trunk_weights()
    for sign in (-1, 1):
        points = np.array([(89, 1263, -106), (136, 1260, -20), (156, 1251, 91), (164, 1203, 155),
                           (162, 1130, 217), (151, 1057, 271), (149, 998, 308), (143, 961, 343)], float)
        if alt:
            points[:, 0] *= 1.08
            points[:, 2] -= 5
        points[:, 0] *= sign
        base = LEATHER*.90 if alt else APRON*.81
        path(f, 'bib strap leather', points, [14, 20, 24, 25, 25, 24, 24, 19],
             lambda t: grain(t, base, .84, .48), w, n=38, seg=10, up=(0, 0, 1), flat=.31)
        xx, yy, zz = points[-3]
        shape = [[-28, 25, -11], [28, 25, -11], [28, -28, 15], [-28, -28, 15], [-28, 25, -11]]
        edge = np.array(shape)+[xx, yy, zz+12]
        path(f, 'bib buckle brass', edge, 4.9, metal(BRASS), w, n=22, seg=9, flat=.78)
        path(f, 'bib buckle brass pin', [(xx, yy+20, zz+6), (xx, yy-15, zz+24)],
             3.8, metal(BRASS), w, n=7, seg=7)


def tailoring(f, surface, alt):
    """Place seam tapes directly on the fitted shell, including its compression folds."""
    p = surface.P*1000
    rows, cols = p.shape[:2]
    middle = cols//2
    heights = p[:, middle, 1]

    def placed(xy, lift):
        points = []
        for x, y in xy:
            station = np.interp(y, heights[::-1], np.arange(rows)[::-1])
            i = min(int(station), rows-2)
            ease = station-i
            ring = p[i]*(1-ease)+p[i+1]*ease
            front = ring[middle-cols//4:middle+cols//4+1]
            z = np.interp(x, front[:, 0], front[:, 2])
            points.append((x, y, z+lift))
        return points

    def sew(name, xy, width, col, height=4):
        p = placed(xy, height)
        path(f, name, p, width, lambda t: grain(t, col, .76, .63), surface.bones,
             n=28, seg=7, flat=.51, up=(0, 0, 1))

    if alt:
        sew('Muck wader bib binding', [(-172, 1019), (-96, 1035), (0, 1042), (96, 1035), (172, 1019)],
            7.6, OCHRE*.72)
        sew('Muck wader hip seam', [(-275, 841), (-170, 812), (0, 794), (170, 812), (275, 841)],
            9.0, OCHRE*.77)
        sew('Muck wader double seam', [(-271, 829), (-169, 800), (0, 782), (169, 800), (271, 829)],
            2.75, OCHRE*1.15)
        sew('Muck bib patch pocket', [(-86, 931), (-82, 859), (-60, 844), (54, 844), (78, 858), (82, 926)],
            4.0, OCHRE*.76)
        sew('Muck bib pocket welt', [(-88, 933), (-44, 929), (13, 930), (82, 926)], 7.3, OCHRE*.81)
        for x in (-145, 152):
            sew('Muck rag attachment leather', [(x-23, 840), (x, 824), (x+22, 839)], 7.9, LEATHER, 13)
    else:
        for sign in (-1, 1):
            edge = [(sign*x, y) for x, y in [(96, 1198), (101, 1122), (104, 1066), (98, 1011)]]
            sew('Muck jacket chest topstitch', edge, 2.30, PLUM_EDGE*.86)
            pocket = [(sign*x, y) for x, y in [(186, 1034), (203, 1007), (247, 996), (275, 974)]]
            sew('Muck jacket pocket edge', pocket, 5.1, PLUM_EDGE*.76)
        sew('Muck jacket facing', [(0, 1239), (3, 1179), (5, 1121), (4, 1052)], 4.7, PLUM*.81)


def belt_kit(f):
    for j, sign in enumerate((-1, 1)):
        side = np.array([sign*.77, 0, .63])
        face = np.array([sign*269, 718+j*15, 334])
        b = np.array([sign*.63, 0, -.77])
        o = np.array([[-53, 88], [52, 88], [61, 61], [58, -70], [37, -88], [-35, -88], [-61, -61], [-61, 60]])

        def body(t):
            return grain(t, LEATHER, .40, .92)

        def pouch(name, outline, depth, shade):
            from kit import plate

            def place(u, v, w):
                return (face+u[..., None]*b+v[..., None]*[0, 1, 0]+w[..., None]*side)*.001

            grid = plate(name, outline, depth, place, rise=32, bevel=.81, n=25,
                         bones='hips', paint=shade, crease=73, density=1.08)
            grid.flip = sign < 0
            f.add(grid)
        pouch('Muck tool pouch leather', o, 44, body)
        flap = np.array([[-58, 89], [56, 89], [61, 65], [41, 27], [0, 18], [-45, 31], [-63, 55]])
        pouch('Muck tool pouch flap leather', flap, 49, lambda t: grain(t, LEATHER*1.12, .35, .79))
        p = face+side*77+[0, 36, 0]
        path(f, 'tool pouch brass stud', [p, p+side*9], 7.2, metal(BRASS), 'hips', n=5, seg=10)
    for i, y in enumerate((818, 780, 742)):
        p = np.array([227+i*5, y, 371-i*3])*.001
        f.add(torus('tool chain iron', p, (.67, 0, .82) if i%2 else (.88, 0, -.64),
                    .021, .0058, 26, 8, squash=.82, bones='hips', paint=metal(IRON)))
    rag(f, False, -1, -225, 775, 447, 253, 52, 6)
    top = np.array([256, 708, 429])
    bottom = top+np.array([31, -92, -9])
    path(f, 'hand brush leather handle', [top, bottom], [13, 23], tone(LEATHER), 'hips', n=12, seg=15)
    rng = np.random.default_rng(521)
    for i in range(78):
        a = rng.uniform(-np.pi, np.pi)
        r = rng.uniform(5, 22)
        d = np.array([np.sin(a), 0, np.cos(a)])
        p = bottom+r*d+[0, 4, 0]
        q = p+rng.uniform(7, 25)*d+[10, -rng.uniform(60, 81), -5]
        col = rgb(0xa18b69)*rng.uniform(.66, 1.13)
        path(f, 'hand brush bristle', [p, (p+q)*.5, q], [2.0, 2.1, .9],
             lambda t, col=col: grain(t, col, .14, .42), 'hips', n=5, seg=5)


def rag(f, alt, sign, xx, yy, zz, length, width, seed, swing=True):
    a, v = np.meshgrid(np.linspace(-1, 1, 16), np.linspace(0, 1, 20))
    fray = (11*np.sin(a*34+seed)+19*np.sin(a*12-seed)+27*np.cos(a*6+seed))*v**9
    fray *= fade(v, .39, 1)
    x = xx+a*width*(.98-.40*v+.27*np.sin(v*np.pi*.91))+sign*v*20+8*np.sin(6*v+seed)
    y = yy-length*v+fray
    z = zz-(49 if zz>0 else -55)*v**1.2+np.sin(a*6+v*4+seed)*(5+9*v)
    z += 28*np.sin(v*np.pi)
    col = OLIVE*1.17 if alt else rgb(0xb4ad94)

    def paint(t):
        x, y, z = np.moveaxis(t.P*1000, -1, 0)
        nap = grain(t, col, .93, .87)
        stain = fade(t.get('v'), .81, .98)
        stain *= .38+.24*np.sin(x*.053+z*.08)
        return mix(nap, np.array([.27, .212, .132]), stain)

    if swing:
        label = f'muck cloth {sign} {seed}'
        points = [(xx, yy, zz), (xx+sign*14, yy-length*.48, zz+11),
                  (xx+sign*18, yy-length, zz-(39 if zz>0 else -31))]
        weights = chain(f, [label+' root', label+' hem'], 'hips', [pixels(f, p) for p in points],
                        'cloth', sign, soft=.67 if alt else .84)
    else:
        weights = f.skirt_weights(f.ground-yy/(f.k*1000), f.ground-(yy-length)/(f.k*1000), .66)
    drape(f, 'Muck wader rag' if alt else 'Muck belt rag', np.stack([x, y, z], -1), paint,
          weights, {'v': v}, 0x48452e if alt else 0x8b7e61, flip=zz<0)


def dress(f, alt):
    sample = fabric('guttermaw-costume.png')
    jacket = torso(f, sample, alt)
    tailoring(f, jacket, alt)
    trousers(f, alt)
    arms(f, alt)
    strap_pair(f, alt)
    if alt:
        cape(f, sample)
        crown(f)
        for sign in (-1, 1):
            for i in range(3):
                rag(f, True, sign, sign*(178+38*i), 832-20*i, 410-31*i,
                    389+35*i, 25+10*i, 2+i, swing=i in (0, 2))
                rag(f, True, sign, sign*(155+44*i), 766-13*i, -334+12*i,
                    324+27*i, 26+10*i, 7+i, swing=i==1)
    else:
        front_apron(f)
        standing_collar(f)
        belt_kit(f)
        shoulder_brushes(f)
        hair(f)
        goggles(f)
