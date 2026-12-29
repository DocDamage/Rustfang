"""Billet toe caps, loose work trousers and the Chain Marshal duster."""
import numpy as np

from actor import chain
from kit import Grid
from .cut import dye, path, ring, lined
from .hitchwork import DARKSTEEL, LEATHER, bolt, carving, reel
from .hitchrig import belts, harness
from .sal import fade, g


def seat(f, sample, alt):
    main = sample(231, 542) if alt else sample(262, 527)
    def paint(t):
        row, a = t.get('v'), t.get('a')
        c, s = np.cos(a), np.sin(a)
        v = np.clip(row, 435, 498)
        fr = sample((310 if alt else 322)+42*s, v)
        bk = sample(1224-91*s, v)
        col = bk+(fr-bk)*fade(c, -.55, .61)[..., None]
        return col+(main-col)*fade(row, 483, 528)[..., None]
    ring(f, 'Hank seat', [(1175, 0, 174, 161, -132, 420), (1109, 0, 200, 170, -144, 450),
         (1047, 0, 207, 167, -152, 486), (984, 0, 203, 164, -144, 519),
         (945, 0, 187, 143, -129, 540), (933, 0, 140, 125, -111, 547),
         (910, 0, 57, 77, -62, 555), (903, 0, .1, 39, 38, 558)],
         f.trunk_weights(), paint, 45, 15, density=1.15)


def pants(f, sample, sign, j, alt):
    # Heavier work denim holds the accordion folds around the shin and trouser break.
    bones = f.leg_weights(j)
    cx = 219 if sign<0 else 408
    rcx = 1319 if sign<0 else 1127

    def paint(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        drift = np.interp(row, [439, 535, 688, 768, 873], [21, 15, 4, 2, -8])*sign
        if alt:
            base_u = 316+sign*(56-drift)+18*s
            tr = np.interp(row, [430, 541, 657, 736, 869], [515, 558, 606, 760, 835])
            front = sample(base_u, tr)
            back = sample(1269-67*sign-31*s, 771+np.clip(row-765, 0, 82))
        else:
            front = sample(cx-drift+37*s, row)
            back = sample(rcx+back_drift(row, sign)-41*s, row)
        value = back+(front-back)*fade(c, -.46, .69)[..., None]
        if alt:
            stripe = fade(row, 789, 796)*fade(row, 820, 814)
            value += (sample(245+18*s, 803)-value)*stripe[..., None]
        side = sample(770-26*c, np.clip(row, 485, 861))
        dist = fade(abs(c), .74, .1)*(.39 if alt else .65)
        dist *= 1-fade(row, 554, 575)*fade(row, 748, 729)
        if alt:
            dist *= .28
        return value+(side-value)*dist[..., None]

    def creases(x, y, z, a, row):
        mod = 6+4*np.sin(2*a+y*.009)
        bend = g(y-652, 112)+.98*g(y-360, 122)
        wrinkle = mod*np.sin(5*a+y*.067)*bend+5*np.sin(13*a-y*.031)*g(y-974, 112)
        x += np.sin(a)*wrinkle
        z += np.cos(a)*wrinkle
        y += 14*np.cos(2*a+1.22)*g(y-308, 155)

    ring(f, 'Hank work trousers', [(1118, sign*101, 89, 157, -133, 445),
         (1043, sign*114, 106, 169, -143, 479), (959, sign*122, 108, 172, -139, 520),
         (863, sign*126, 100, 157, -132, 567), (758, sign*130, 91, 158, -122, 620),
         (668, sign*132, 79, 150, -115, 661), (606, sign*133, 78, 144, -114, 689),
         (539, sign*134, 86, 158, -123, 723), (440, sign*135, 86, 149, -116, 772),
         (357, sign*136, 87, 144, -102, 818), (294, sign*137, 83, 136, -96, 842),
         (251, sign*139, 78, 121, -94, 865), (222, sign*140, 70, 109, -86, 882)],
         bones, paint, 42, 13, density=1.24, shape=creases)
    if alt:
        knee(f, sample, sign, j, bones)
    else:
        patch(f, sample, sign, j, bones)
    boot(f, sample, sign, j, alt, bones)


def back_drift(row, sign):
    return sign*np.interp(row, [437, 536, 655, 720, 876], [17, 9, -10, -17, -3])


def patch(f, sample, sign, j, bones):
    # Cargo pocket faces the camera and the outer seam, sewn to the same thigh.
    def place(u, v):
        return 149-.004*(u-sign*159)**2-sign*.22*(u-sign*153)+7*g(v-808, 70)

    p = np.array([[-48, 864], [45, 874], [54, 768], [29, 747], [-48, 754]], float)
    p[:, 0] *= sign
    p[:, 0] += 157*sign
    def art(t):
        x, y = np.moveaxis(t.get('px'), -1, 0)
        return sample((201 if sign<0 else 423)+(x-157*sign)*.51, 572+(865-y)*.71)
    carving(f, 'Hank cargo pocket', p, place, 9, bones, art, rise=6, segments=24)
    if sign > 0:
        points = [(91, 679), (156, 680), (190, 658), (187, 563), (151, 544), (93, 552)]
        def repair(t):
            x, y = np.moveaxis(t.get('px'), -1, 0)
            return sample(414+(x-134)*.53, 685+(678-y)*.45)
        carving(f, 'Hank knee repair', points, lambda x,y: 150-.004*(x-132)**2,
                5, bones, repair, segments=26, rise=2)


def knee(f, sample, sign, j, bones):
    x = sign*134
    ring(f, 'Hank knee strap', [(644, x, 78, 151, -112, 657), (637, x, 84, 155, -122, 672),
         (586, x, 85, 158, -127, 690), (572, x, 77, 148, -113, 721)], bones, LEATHER, 28, 16)
    p = [(-62, 674), (-44, 687), (47, 687), (64, 659), (50, 559), (32, 548), (-44, 548), (-59, 568)]
    profile = lambda u,v: 150-.0037*(u-x)**2-.0006*(v-617)**2
    def worn(t):
        u, v = np.moveaxis(t.get('px'), -1, 0)
        return sample((239 if sign<0 else 392)+.44*(u-x), 708-.43*(v-620))
    carving(f, 'Hank knee steel', [(x+u,v) for u,v in p], profile, 11, f'knee{j}', worn, segments=32, rise=15)
    for dx in (-45, 41):
        for v in (572, 664):
            bolt(f, 'Hank knee', x+dx, v, profile(x+dx, v)+18, f'knee{j}', 5.3)


def boot(f, sample, sign, j, alt, bones):
    foot = f'foot{j}'
    x = sign*137
    fx = 203 if sign<0 else 419
    bx = 1321 if sign<0 else 1124

    def paint(t):
        a, row = t.get('a'), t.get('v')
        s, c = np.sin(a), np.cos(a)
        front = sample(fx+np.interp(row, [854, 896, 931, 983], [28, 27, 30, 40])*s, row)
        if alt:
            clearer = sample(fx+25+12*s, 943+np.sin(row*.054)*8)
            front += (clearer-front)*g(row-891, 24)[..., None]*.88
        rear = sample(bx-31*s, row)
        side = sample(747-65*c, np.maximum(row, 889))
        base = rear+(front-rear)*fade(c, -.33, .64)[..., None]
        return base+(side-base)*fade(abs(c), .73, .15)[..., None]*.78

    ring(f, 'Hank boot leather', [(273, x, 70, 106, -86, 854), (251, x, 77, 118, -91, 867),
         (219, x, 71, 105, -86, 886), (180, x, 69, 109, -81, 910), (135, x, 65, 128, -78, 934),
         (104, x, 72, 175, -80, 950), (74, x, 84, 219, -85, 966),
         (53, x, 87, 232, -93, 985), (36, x, 85, 229, -88, 991)],
         bones, paint, 45, 11, power=2.7, density=1.3)

    shell = [(-76, 45), (-76, 71), (-59, 96), (-31, 109), (24, 111), (60, 99), (78, 72), (79, 45)]
    def steel(t):
        u, v = np.moveaxis(t.get('px'), -1, 0)
        return sample(fx+(u-x)*.52, 989-(v-51)*.54)
    carving(f, 'Hank toe cap steel', [(x+u,v) for u,v in shell],
            lambda u,v: 228-.003*(u-x)**2-1.19*np.maximum(0, v-54),
            9, foot, steel, segments=32, rise=8)
    tread = dye(0x3a302b)
    ring(f, 'Hank sole', [(48, x, 88, 234, -91, 993), (43, x, 93, 243, -99, 994),
         (25, x, 94, 244, -99, 997), (17, x, 91, 240, -97, 1001),
         (12, x, 88, 235, -93, 1005), (12, x, 0, 54, 54, 1008)],
         foot, tread, 42, 8, power=3.52)
    for y in range(9):
        z = -74+y*36
        span = 72 if y in (0, 8) else 86
        path(f, 'sole lug', [(x-span, 13, z), (x+span, 13, z)], 15, tread, foot,
             n=5, seg=6, up=(0, 1, 0), flat=.77)

    if alt:
        reel(f, 'ankle tension', (x, 181, 127), 91, 28, bones, amber=True)
        ring(f, 'Hank ankle strap', [(256, x, 75, 119, -88, 853), (251, x, 81, 124, -98, 855),
             (219, x, 78, 117, -95, 872), (214, x, 72, 109, -86, 878)], bones, LEATHER, 38, 9)
        for u in (-55, 55):
            path(f, 'ankle steel fork', [(x+u, 240, 95), (x+u, 222, 120), (x+u, 183, 151),
                 (x+u, 152, 126), (x+u, 142, 121)], [8, 10, 11, 9, 7],
                 DARKSTEEL, bones, n=16, seg=8, flat=.64)
            bolt(f, 'ankle', x+u, 185, 149, bones, 7)
    else:
        lace = dye(0x274c9a)
        for k in range(6):
            y = 222-14*k
            z = np.interp(y, [145, 174, 212, 226], [128, 112, 106, 108])
            for q in (-1, 1):
                path(f, 'boot lace', [(x+q*39, y+6, z-1), (x, y, z+10), (x-q*35, y-8, z+1)],
                     2.8, lace, bones, n=8, seg=6)
                bolt(f, 'eyelet', x+q*39, y+6, z-3, bones, 2.4)


def trousers(f, sample, alt):
    seat(f, sample, alt)
    belts(f, sample, alt)
    for j, sign in enumerate((-1, 1)):
        pants(f, sample, sign, j, alt)
    harness(f, sample, alt)


def coat(f, sample):
    tail = chain(f, ['cloth0', 'hem0', 'train0'], 'hips',
                 [(0, 421, f.side+83), (0, 529, f.side+108), (0, 650, f.side+129),
                  (0, 803, f.side+137)], 'cloth', 1, .89)
    tab = np.array([
        (1695, 130, 101, -121, 81, 155), (1652, 196, 141, -143, 96, 175),
        (1598, 248, 184, -166, 103, 199), (1518, 232, 187, -169, 96, 234),
        (1416, 220, 193, -161, 101, 280), (1315, 209, 195, -158, 105, 330),
        (1212, 211, 196, -152, 121, 379), (1097, 232, 203, -159, 125, 428),
        (931, 251, 212, -174, 129, 506), (783, 279, 219, -190, 138, 599),
        (617, 301, 209, -211, 145, 681), (489, 320, 197, -248, 149, 752),
        (372, 325, 187, -263, 145, 809)
    ], float)
    r = np.linspace(0, len(tab)-1, 68)
    y, w, fr, bk, gap, row = [np.interp(r, np.arange(len(tab)), v)[:, None] for v in tab.T]
    u = np.linspace(0, 1, 77)[None, :]
    a = np.arcsin(gap/w)*(1-2*u)+np.pi*2*u
    s, c = np.sin(a), np.cos(a)
    folds = (9*np.sin(a*13+y*.014)+5*np.cos(a*24-y*.009)+3*np.sin(a*39+y*.027))
    folds *= .37+fade(y, 1260, 601)*1.3
    edge = np.minimum(u, 1-u)
    folds += 12*g(edge-.027, .036)*fade(y, 1180, 1650)
    y = y+fade(y, 651, 378)*(21*np.sin(a*8)+19*np.cos(19*a)+15*np.sin(a*45)-32*c)
    x = (w+folds)*s
    z = .5*(fr+bk)+(.5*(fr-bk)+folds)*c
    h = y-16*c*fade(y, 1500, 1645)

    def paint(t):
        a, row = t.get('a'), t.get('v')
        c, s = np.cos(a), np.sin(a)
        reach = fade(np.arccos(c), .59, 1.53)
        x = 311+np.sign(s)*(66+reach*(36+47*fade(row, 443, 754)))
        fr = sample(x, np.interp(row, [155, 227, 432, 550, 637, 809], [185, 252, 465, 540, 590, 752]))
        bx = 1230-(64+46*fade(row, 470, 754))*s
        by = 507+(row-470)*.66+9*np.sin(a*3)
        back = sample(np.clip(bx, 1129, 1320), np.clip(by, 480, 736))
        clean = sample(1200-27*s+11*np.sin(row*.026), 576+27*np.sin(a*4+row*.019))
        keep = fade(row, 398, 484)*fade(row, 809, 723)
        back = clean+(back-clean)*keep[..., None]
        # The jacket from the sheet is unobstructed inside the central back badge.
        tx = 1245-124*s
        badge = sample(tx, 221+(row-220)*.84)
        mark = fade(-c, .54, .86)*fade(row, 181, 200)*fade(row, 304, 276)*fade(abs(s), .76, .69)
        back = back+(badge-back)*mark[..., None]
        col = back+(fr-back)*fade(c, -.41, .65)[..., None]
        visible = fade(row, 505, 554)
        col = col+(clean-col)*(1-visible)[..., None]*.84*fade(c, -.51, .32)[..., None]
        stripe_at = 689-39*c+14*np.sin(a+.76)
        stripe = fade(row, stripe_at-20, stripe_at-18)*fade(row, stripe_at+17, stripe_at+14)
        amber = sample(1188+18*s, 683+7*np.sin(7*a+.08*row))
        grit = .89+.14*np.sin(81*a+row*.39)**2
        return (col+(amber-col)*stripe[..., None])*grit[..., None]

    weights = f.coat_weights(804, .50, tail)
    duster = Grid('Hank duster', np.stack([x, h, z], -1)*.001, bones=weights, tags=('lining',),
             attrs=dict(a=a, v=np.broadcast_to(row, a.shape)), paint=paint, density=1.36)
    f.add(duster)
    lined(f, duster, 0x534842, 4.4)
    for i in (0, -1):
        path(f, 'Hank duster welt', duster.P[:, i]*1000, 3.6, LEATHER, weights, n=69, seg=7, up=(1, 0, 0))
