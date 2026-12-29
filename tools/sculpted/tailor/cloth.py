"""Clothes cut for a Body: shirts, jackets, coats, dresses, trousers, skirts, and what is sewn on them. Every garment is a
solid laid over the sculpted body with drawn folds. Places are given as they lie on the second patrol officer
(flat heights: crotch 823, belt 1033, shoulder 1437, collar 1540), so one drawing fits everybody."""
import numpy as np
from body import line, loft, poly, strokes
from clothes import LEGF, press, rounds
from fit import ln, shade
from frame import lay, lin
from kit import box, cap, ell, ramp, si, spline, ss, su, turn
from quick import solid

VEES = {'vee': [(-66, 1640), (66, 1640), (44, 1536), (5, 1452), (-5, 1452), (-44, 1536)], 'shirt': [(-66, 1640), (66, 1640), (42, 1536), (5, 1470), (-5, 1470), (-42, 1536)], 'deep': [(-70, 1640), (70, 1640), (52, 1536), (6, 1330), (-6, 1330), (-52, 1536)], 'lapel': [(-70, 1640), (70, 1640), (56, 1536), (10, 1240), (-10, 1240), (-56, 1536)],
        'scoop': [(-92, 1640), (92, 1640), (88, 1520), (66, 1462), (34, 1436), (-34, 1436), (-66, 1462), (-88, 1520)], 'crew': [(-76, 1640), (76, 1640), (72, 1536), (52, 1508), (22, 1496), (-22, 1496), (-52, 1508), (-72, 1536)]}
SLEEVEF = [(96, .55, 150, .32, 8), (60, .36, 112, .18, 8), (-100, .56, -150, .33, 8), (-60, .40, -118, .20, 8), (130, .30, 172, .14, 8), (-126, .28, -170, .12, 8), (30, .88, 100, .74, 9), (150, 1.02, 80, .86, 11), (40, 1.14, 116, 1.0, 11), (168, 1.22, 96, 1.10, 9), (-60, .84, -128, .70, 8), (-24, 1.12, -100, .98, 8), (20, 1.42, 88, 1.28, 9), (150, 1.55, 84, 1.42, 9), (-40, 1.50, -112, 1.36, 9), (30, 1.72, 110, 1.60, 8), (-160, 1.78, -96, 1.66, 8), (160, 1.90, 100, 1.80, 7), (-20, 1.90, 40, 1.80, 7)]


def folds(seed, n=1., waist=True):
    """Creases of a shirt: under the arms, across the back, and gathered at the bottom; everyone's fall a little differently."""
    r = np.random.default_rng(seed); j = lambda k: r.uniform(-k, k); L = []
    for a, b, c, d, w in ((34, 1342, 60, 1262, 8), (22, 1190, 58, 1112, 9), (40, 1140, 78, 1078, 8), (14, 1270, 36, 1196, 7), (66, 1106, 84, 1068, 6), (-34, 1400, -66, 1250, 10), (-26, 1300, -58, 1180, 9), (-50, 1220, -84, 1112, 9), (-22, 1170, -52, 1090, 8), (-60, 1120, -86, 1070, 7)):
        for s in (0, 1): e, g, h = j(5), j(12), w*n*r.uniform(.8, 1.1); L.append((abs(180*s-a-e) if a > 0 else (a+e if not s else -180-a-e), b+g, abs(180*s-c-e) if c > 0 else (c+e if not s else -180-c-e), d+g, h))
    return L+([(d, 1062, d+j(6), 1062+r.uniform(22, 46), n*r.uniform(3, 5)) for d in range(-172, 180, 21)] if waist else [])


def cloth_light(c, n, crease, u, v):
    """Shade the face of the weave, the rolled edge of a fold and its recessed centre.
    Keep the highlight in the dye family so dark workwear doesn't turn silver."""
    up = ramp(n[:, 2], .12, .60)
    shade = 1.-.51*ramp(crease, 7, -8)
    shade *= 1.-.34*ramp(crease, 5, -5)*ramp(n[:, 2], .05, -.3)
    lip = ln(crease-11, 10)*(.4+.6*up)
    # A slight variation in yarn colour survives the coarse vertex sampling.
    warp = np.sin(.41*u+.28*v+.65*np.sin(.07*v))
    weft = np.sin(.37*v-.17*u+.4*np.sin(.11*u))
    gain = shade*(1.+.024*warp+.017*weft+.095*lip)
    c *= gain[:, None]
    c += (np.sqrt(np.maximum(c, 0))*.088+.009)*(up*shade)[:, None]
    return c


def topstitch(c, across, along, mask=1.):
    """A pressed seam and short catches of thread on the turned-under edge, in mm."""
    seam = ln(across, 3.2)*mask
    thread = ln(across-4.7, 2.1)*mask
    catches = ramp(np.cos(along*(2*np.pi/13.)), -.62, .16)
    c *= (1.-.52*seam)[:, None]
    c += (.043+.18*c)*(thread*(.32+.68*catches))[:, None]


WALL = 5.          # how thick cloth is, in millimetres: clothes are sheets with an inside, not blocks


def inside(c, field, P, n, col, where=True):
    """The darker inside of a garment: where going the way the surface faces leads further in."""
    on = where & (np.ones(len(c), bool))
    if on.any():
        Q = [np.asarray(q)[on] for q in P]; w = np.zeros(len(c)); w[on] = field([q+3*n[on, i] for i, q in enumerate(Q)])-field(Q) < -.6; lay(c, col, .8*w)
    return c


class Top:
    """A shirt, sweater, jacket, coat or dress. `ease` is how far it stands off the body, `hem` a flat height (1026 is tucked in
    at the belt, 960 over it, 600 a coat), `neck` a shape from VEES, `open` how far a front stands apart."""
    def __init__(s, b, name, col, hem=1026, ease=1., neck='crew', sleeve='short', cuff='hem', open=0, flare=20, fold=1., pattern=None, tuck=True, trim=None, gloss=.22, arm=1., inner=0., puff=0, skirt=None, seams=True, press=1., back=True, armband=None):
        s.b, s.name, s.col, s.hem, s.ease, s.neck, s.cuff, s.open, s.flare, s.pattern, s.gloss, s.inner = b, name, lin(col), hem, ease, neck, cuff, open, flare, pattern, gloss, inner; s.dark, s.light = shade(col); s.edged = trim is not None; s.trim = lin(trim) if trim else s.col*.75+s.light*.25; s.seam = s.dark*.45; s.fold, s.p, s.seams, s.arm_e, s.tuck = fold, press, seams, arm, tuck
        s.filled = tuck and hem >= 1015 and not open; s.armband = armband; s.puff = puff; b.covers = getattr(b, 'covers', [])+([s] if not tuck and 60 < hem < 1180 and name not in ('Dress', 'Skirt', 'Inner') else []); s.L = folds(b.seed, fold, tuck); s.reach = b.reach(sleeve) if sleeve else 0; s.sleeve = sleeve; s.low = b.real(hem); s.skirt = skirt or hem < 900; s.under = b.hips(12, 24)[0]; s.trunk = b.ring(b.real(1230))[0]+10*ease+4; s.back = back
        if s.skirt:
            z = b.crotch+10; w, bk, fr = b.ring(b.crotch+60); w = max(w, b.hips(20, 26)[1]+6); e = s.loose(np.array([900.]))[0]; rb = b.ring(b.belt); mid = lambda r: (r[1]+r[2])/2; deep = lambda r: (r[2]-r[1])/2
            narrow = min(0., b.leg_line(s.low)[0]+b.leg_r(s.low)[0]+14-w-e) if flare <= 6 else 0.; W0, D0, M0 = w+e, deep((w, bk, fr))+e+14, mid((w, bk, fr)); W1, D1, M1 = rb[0]+e*.6+6, deep(rb)+e*.6+6, mid(rb); s.rows = []
            for t in np.linspace(0, 1, 7): q = t*t*(3-2*t) if narrow < 0 else t; s.rows.append((z-(z-s.low+30)*t, W0+(flare+narrow)*q, D0+flare*.75*t, M0*(1-t)+(b.leg_line(s.low)[1]+4)*t, 0))
            for t in np.linspace(0, 1, 9):
                q = .55*np.cos(t*np.pi/2)+.45*(1-t*t*(3-2*t)); h = z+(b.belt+10-z)*t; r = b.ring(h); m, d, g = M1+(M0-M1)*q, D1+(D0-D1)*q, .6*e+15; fr_, bk_ = max(m+d, r[2]+g), min(m-d, r[1]-g); row = (h, max(W1+(W0-W1)*q, r[0]+g), (fr_-bk_)/2, (fr_+bk_)/2, 0)
                if t == 0: s.rows[0] = row                                   # clear of whatever is worn under it
                else: s.rows.append(row)
            s.rows.append((b.belt+90, rb[0]-26, deep(rb)-26, M1, 0))
    def loose(s, zf):
        base = np.interp(zf, (1020, 1060, 1120, 1200, 1300, 1400, 1500), (14, 16, 27, 25, 13, 8, 6)) if s.tuck else np.interp(zf, (900, 1020, 1120, 1200, 1300, 1400, 1500), (15, 16, 19, 17, 12, 8, 6)); return base*s.ease+s.inner
    def plain(s, P):
        d = s.b.body(P)-s.loose(s.b.flat(P[2]))
        if s.sleeve: q, h, _ = s.b.along(P, 3); d = su(d, si(q-s.wide(h)+1.5, h-46, 10), 34)
        elif s.neck == 'tank' or not s.sleeve: d = si(su(d, loft(P, s.b.trap(5+s.inner), 2.), 30) if s.neck in ('tank', 'scoop') and s.name != 'Inner' else d, np.abs(P[0])-s.trunk, 14)
        if not s.tuck and s.hem < 1015: d = su(d, si(loft(P, s.under, 2.3)-9*s.ease-s.inner*.4, P[2]-s.b.belt-60, 50), 44)
        if s.skirt: d = su(d+.4*np.maximum(s.b.belt-15-P[2], 0), si(loft(P, s.rows, 2.9), P[2]-s.b.belt-70, 44), 34)
        g = getattr(s.b, 'gown', None)
        if g is not None and g is not s and s.name != 'Skirt': d = np.minimum(d, g.plain(P)-7)          # lies over the dress
        zf = s.b.flat(P[2]); a = s.b.flatx(np.abs(P[0])); return si(d, zf-1540+np.minimum(.44*np.maximum(a-64, 0), 36)-min(s.inner, 14)*.7, 12)          # shoulders slope away from the neck
    def creases(s, P):
        zf = s.b.flat(P[2]); a = s.b.turned(P); d = rounds(a, zf, s.L, 3.)
        if s.skirt: g = np.sin(np.radians(a*9+20*np.sin(np.radians(a*2+s.b.seed))+zf*.02)); d = np.minimum(d, 14+85*ramp(zf, 860, 940)-18*ramp(g, .4, 1.)*ramp(zf, 890, 620)*s.fold*min(1., .3+s.flare/70))
        return d
    puff = 0
    def front(s, P): d = press(s.plain(P), s.creases(P), 10.*s.p, 3.5*s.p); return d-10*np.sqrt(np.abs(np.sin(s.b.flat(P[2])*np.pi/s.puff)))+4 if s.puff else d
    def cut(s, P, d):
        """Hem, neckline and opening."""
        b = s.b; x, f, z = P; zf = b.flat(z); a = b.flatx(np.abs(x)); d = si(si(d, s.low-z, 5), zf-1538, 4)
        if s.neck in VEES: d = ss(d, np.maximum(poly(a, zf, VEES[s.neck]), b.mid+18-f), 3)
        c = b.mid; r = b.nr+(6 if s.neck in ('crew', 'shirt', 'vee', 'stand', 'turtle') else 30 if s.neck == 'tank' else 14); d = ss(d, np.maximum(np.hypot(x, f-c+3)-r, b.real(1526)-z), 4)
        if s.neck == 'tank': d = ss(d, np.maximum(poly(a, zf, [(-80, 1640), (80, 1640), (76, 1510), (62, 1456), (32, 1426), (-32, 1426), (-62, 1456), (-76, 1510)]), b.mid+10-f), 3); d = ss(d, np.maximum(np.maximum(poly(a, zf, [(118, 1640), (300, 1640), (300, 1240), (190, 1250), (156, 1292), (128, 1372), (118, 1440)]), -999), -999), 3)
        if s.open: w = s.open*np.interp(zf, (s.hem, 1200, 1400, 1500), (1.25, 1., 1.05, 1.5)); d = ss(d, np.maximum(np.abs(x)-w, b.centre(z)-f), 4)
        return d
    def body(s, P): return s.cut(P, s.front(P))
    def sheet(s, P): f = s.front(P); return s.cut(P, f), f if s.open else np.maximum(f, P[2]-s.b.real(1235))          # a closed top lies on the chest and shoulders
    def dye(s, P, n, fold, arm=None):
        c = np.tile(s.col, (len(P[0]), 1))
        s.b.on = (arm[1]*1.25, arm[0]) if arm else None
        if s.pattern: s.pattern(c, P, s.b)
        s.b.on = None
        if arm and s.armband: s.armband(c, *arm)
        u, v = (arm[1]*1.25, arm[0]) if arm else (s.b.turned(P)*2.6, P[2])
        return cloth_light(c, n, fold, u, v)
    def paint(s, P, n):
        b = s.b; x, f, z = P; a = np.abs(x); zf = b.flat(z); c = s.dye(P, n, s.creases(P)); ahead = f > b.centre(z)
        if s.seams:
            u = b.turned(P)*2.6
            if s.back: topstitch(c, zf-1428+.08*a, u, ~ahead)
            topstitch(c, z-s.low-22, u)
            side = 90*2.6
            topstitch(c, (u+side) % (2*side)-side, z, zf < 1300)
            if not s.open and s.name in ('Shirt', 'Coat', 'Jacket', 'Waistcoat', 'Blazer'):
                # Paired folded edges flanking the buttons or zip.
                topstitch(c, 16-a, z, ahead)
                c *= (1.-.09*ramp(a, 17, 14)*ahead)[:, None]
            if s.open: lay(c, s.seam, .7*ln(a-s.open*np.interp(zf, (s.hem, 1200, 1400, 1500), (1.25, 1., 1.05, 1.5))-16, 1.3)*ahead)
            if s.edged and s.neck in ('vee', 'scoop') and not s.open: e = poly(b.flatx(a), zf, VEES[s.neck]); lay(c, s.trim, ramp(e, 15, 13)*ahead); lay(c, s.seam, .8*ln(e-14, 1.3)*ahead)
            if s.neck == 'crew': e = poly(b.flatx(a), zf, VEES['crew']); lay(c, s.trim, ramp(e, 17, 15)*ahead); lay(c, s.seam, .8*ln(e-16, 1.3)*ahead)
        return c
    # ---- sleeves
    def wide(s, h):
        b = s.b; e = np.interp(h/max(b.run[3], 1), (-.2, 0, .5, 1, 1.8), (4, 6, 12, 14, 12))*(.45+.55*s.ease)*s.arm_e+s.inner*np.interp(h, (0, 160), (.5, 1)); r = b.arm_r(np.clip(h, 60, None))+e; r = np.where(h < 70, r*np.interp(h, (-70, 0, 70), (.62, .79, .98)), r)
        if s.cuff in ('rib', 'band'): r = r+np.interp(h, (s.reach-120, s.reach-46, s.reach-30, s.reach-20), (0, 7, 5, 0))-2
        if s.cuff == 'coat': r = r-np.interp(h, (s.reach-220, s.reach-20), (0, 9))
        return r
    def sleeve_folds(s, h, ang): E = s.b.run[3]; return rounds(ang, h, [(a, u*E if u < 1 else np.interp(u, (1, 2), (E, s.b.run[5])), c, v*E if v < 1 else np.interp(v, (1, 2), (E, s.b.run[5])), w*s.fold) for a, u, c, v, w in SLEEVEF if max(u, v) < s.reach/E*1.02 or s.reach > 1.4*E], 1.1)
    def sleeves(s):
        b = s.b; R = s.reach; E = b.run[3]; longish = R > .8*E
        def fn(P):
            d, h, ang = b.along(P); r = s.wide(h); k = press(d-r, s.sleeve_folds(h, ang), 7.*s.p, 3.2*s.p)
            if s.puff: k = k-10*np.sqrt(np.abs(np.sin(h*np.pi/s.puff)))+4
            if s.cuff == 'hem': k = k-1.5*ramp(h, R-24, R-21)
            if s.cuff == 'band': k = np.where(h > R-46, d-(b.arm_r(h)+8+s.inner), k)
            o = k
            if s.cuff == 'rib': o = su(np.maximum(k, h-R+22), si(d-(b.arm_r(h)+6+s.inner), R-50-h, 5), 14); k = su(np.maximum(k, h-R+22), si(d-(b.arm_r(h)+6+s.inner)+.8*np.sin(np.radians(ang*22)), np.maximum(h-R, R-50-h), 5), 14)
            if s.cuff == 'coat': k = o = k-4*ramp(h, R-52, R-49)
            if s.cuff == 'roll': q = np.sqrt(np.maximum(np.abs(h-R+16)-9, 0)**2+(d-r-1)**2)-10; q2 = np.sqrt(np.maximum(np.abs(h-R+42)-7, 0)**2+(d-r)**2)-8; k = np.minimum(np.maximum(k, h-R+20), np.minimum(q, q2))
            return si(k, h-R, 4), np.maximum(o, max(R-150, 50)-h)          # hollow from the cuff to well above it
        def paint(P, n):
            d, h, ang = b.along(P); c = s.dye(P, n, s.sleeve_folds(h, ang), (h, ang)); lay(c, s.seam, .7*ln(h-10-9*np.cos(np.radians(ang))))
            if s.cuff == 'hem': lay(c, s.seam, .8*ln(h-R+23)); lay(c, s.dark*.5, .85*ramp(d-s.wide(h), -3.5, -6)*ramp(h, R-60, R-38))
            if s.cuff == 'band': lay(c, s.trim, ramp(h, R-47, R-45)); lay(c, s.seam, .8*ln(h-R+46)); lay(c, s.seam, .7*ln(np.abs(ang+20)-1.5, 2)*(h > R-46))
            if s.cuff == 'rib': lay(c, s.trim, ramp(h, R-48, R-46)); lay(c, s.dark, .6*ramp(np.sin(np.radians(ang*22)), .1, .9)*(h > R-46)); lay(c, s.seam, .8*ln(h-R+47))
            if s.cuff == 'coat': lay(c, s.trim, ramp(h, R-51, R-49)); lay(c, s.seam, .8*ln(h-R+50)); lay(c, s.dark*.5, .85*ramp(d-s.wide(h), -3.5, -6)*ramp(h, R-60, R-38))
            if s.cuff == 'roll': lay(c, s.seam, .7*ln(h-R+30, 2.)); lay(c, s.dark, .5*ramp(np.sin(np.radians(ang*4+h*6)), .5, 1)*(h > R-54))
            if s.seams and s.cuff in ('hem', 'band', 'coat'):
                topstitch(c, R-h-8, ang*1.25)
            return c
        end = b.arm[:, 0].max()+110; low = b.S[2]-R-60; b.add(s.name+' sleeves', fn, (-end, b.S[1]-150, max(low, 500)), (end, b.S[1]+260, b.S[2]+110), 2.4, paint, s.gloss, 0., 'arms' if longish else 'arm', 4400 if longish else 2600, 1.05, wall=WALL)
    # ---- what stands round the neck
    def collar(s, kind, col=None, size=1., worn_under=False):
        b = s.b; c0 = lin(col) if col else s.trim; dark = c0*.4; m = b.mid-2; nr = b.nr; real = b.real; tr = lambda h, r, c=0: (real(h), r, r, m+c, 0); over = lambda P: su(s.plain(P), loft(P, [tr(1450, nr+34, 4), tr(1496, nr+22, 2), tr(1536, nr+10), tr(1568, nr+5), tr(1610, nr+5)], 2.), 26)
        top = {'stand': 1572, 'turtle': 1582, 'fur': 1575, 'hood': 1580}.get(kind, 1572); n0 = [tr(1440, nr+24, 4), tr(1496, nr+13, 1), tr(1536, nr+7), tr(1610, nr+6)]; hang = 'chest'; tris = 1000
        def flat(P): return b.flatx(np.abs(P[0])), b.flat(P[2]), P[1]-b.mid
        if kind == 'shirt':
            WING = [(52, 1562), (80, 1564), (104, 1530), (128*size, 1478-20*(size-1)), (108*size, 1444-30*(size-1)), (62, 1464), (44, 1494), (40, 1544)]
            def fn(P):
                a, zf, g = flat(P); n = loft(P, [tr(1450, nr+34), tr(1496, nr+20), tr(1536, nr+9), tr(1610, nr+8)], 2.); band = np.maximum(np.maximum(np.abs(n-2)-3, np.maximum(zf-(1552 if worn_under else 1558), (np.where(g < 10, 1530, 1500) if worn_under else 1500)-zf)), -np.maximum(a-50, 18-g)); o = over(P); wing = np.maximum(np.abs(o-7)-3.6, np.maximum(poly(a, zf, WING), 8-g)); back = np.maximum(np.abs(o-7)-3.6, np.maximum(np.maximum(zf-1562, np.maximum(1484+.10*a-zf, np.hypot(a, g)-114)), g-14)); return np.minimum(np.maximum(wing, 26-g) if worn_under else su(wing, back, 6), band)-.8
            def paint(P, n): a, zf, g = flat(P); c = np.tile(c0, (len(a), 1)); s.pattern and not col and s.pattern(c, P, b); lay(c, s.seam, .7*ln(poly(a, zf, WING)+6, 1.2)*(g > 10)); lay(c, s.seam, .7*ln(zf-1491-.10*a, 1.2)*(g < 10)); lay(c, dark, .8*(n[:, 2] < -.5)); return c
        elif kind in ('stand', 'turtle'):
            t = 9 if kind == 'turtle' else 4.5; gap = s.open and kind == 'stand'
            def fn(P):
                a, zf, g = flat(P); k = loft(P, n0, 2.); lift = 1.2*np.sin(np.radians(b.turned(P)*40)) if kind == 'turtle' else 0; d = np.sqrt(np.maximum(np.maximum(zf-top+8, 1488-zf), 0)**2+np.maximum(np.abs(k-3)-t+3, 0)**2)-3+lift*.4; d = d if kind == 'stand' else su(d, np.sqrt(np.maximum(np.abs(zf-1548)-14, 0)**2+(k-7)**2)-8, 8); return np.maximum(d, (-9 if not gap else s.open*.8)-a+99*(g < 0)*0-99*(g < 0)) if kind == 'stand' else d
            def paint(P, n): a, zf, g = flat(P); c = np.tile(c0, (len(a), 1)); lay(c, dark, (.55 if kind == 'turtle' else .3)*ramp(np.sin(np.radians(b.turned(P)*(40 if kind == 'turtle' else 1))), .2, .9)*(kind == 'turtle')); c = np.where((zf < 1524)[:, None], s.col, c) if col and kind == 'stand' else c; lay(c, s.seam, .7*ln(zf-1566, 1.2)*(kind == 'stand')); lay(c, s.seam, .8*ln(P[0], 1.2)*(g > 0)*(kind == 'stand')); return c
        elif kind == 'flat':
            def fn(P): a, zf, g = flat(P); o = over(P); return np.maximum(np.abs(o-4)-3., np.maximum(np.hypot(a, g+6)-112, 1455-zf))
            def paint(P, n): a, zf, g = flat(P); c = np.tile(c0, (len(a), 1)); lay(c, s.seam, .7*ln(np.hypot(a, g+6)-104, 1.2)); return c
        elif kind == 'fur':
            tris = 1200; R = np.random.default_rng(b.seed); L = []
            for i in range(620):
                a, q = R.uniform(-np.pi, np.pi), R.uniform(-.9, 2.5); zf = 1512+24*np.sin(q)+R.uniform(-14, 14); r0 = np.interp(zf, (1430, 1480, 1540, 1610), (nr+66, nr+50, nr+24, nr+16))+17*size*np.cos(q); e = np.array([np.sin(a), np.cos(a), 0.]); d = e*np.cos(q)*.7+np.array([0, 0, np.sin(q)*.5-.75])+R.normal(0, .3, 3); d /= np.linalg.norm(d); p0 = np.array([0, m, real(zf)])+e*r0; t = np.linspace(0, 1, 7)[:, None]; w = R.uniform(0, 1); L.append((p0+d*30*size*t+np.cross(d, R.normal(size=3))*7*t**2, 5.4*(1-t[:, 0])**.7+.3, np.tile(c0*(.55+.7*w)+(.03*w), (7, 1))))
            b.rope(s.name+' collar tufts', L, c0, .3, 0., 'chest', 5200, .9, sides=5)
            def fn(P): a, zf, g = flat(P); k = loft(P, [tr(1430, nr+66), tr(1480, nr+50), tr(1540, nr+24), tr(1610, nr+16)], 2.); r = b.turned(P); f = 4*np.sin(np.radians(r*13)+zf*.16)+3*np.sin(np.radians(r*29)-zf*.23)+2*np.sin(np.radians(r*47)+zf*.4); return (np.sqrt(np.maximum(np.abs(zf-1512)-30, 0)**2+(k*1.)**2)-19*size-f*.3)*.8
            def paint(P, n): a, zf, g = flat(P); r = b.turned(P); w = ramp(np.sin(np.radians(r*31)+zf*.3+1.5*np.sin(zf*.2+r*.1)), 0, .95); c = np.tile(c0, (len(a), 1)); lay(c, c0*.8+np.array([.6, .6, .65])*.2, .6*w); return c
        elif kind == 'hood':
            tris = 1600; light0 = shade(col)[1] if col else s.light
            def fn(P): a, zf, g = flat(P); q = np.hypot(np.maximum(np.abs(np.hypot(P[0]/(nr+40), (P[1]-m+26)/(nr+32))-1)*(nr+36), 0), (zf-1512-10*ramp(g, 40, -60)+18*ramp(g, 10, 70))*.62)-24*size; bag = ell((P[0], P[1]-m+nr+58+.35*(real(1470)-P[2]), P[2]-real(1452)), (0, 0, 0), (104*size, 40*size, 100*size)); q = su(q, bag, 34); return ss(q, cap(P, (0, m, real(1440)), (0, m, real(1660)), nr+7), 6)
            def paint(P, n): a, zf, g = flat(P); c = s.dye(P, n, np.full(len(a), 9.)) if not col else np.tile(c0, (len(a), 1)); lay(c, light0, .3*ramp(n[:, 2], .3, .8)); lay(c, dark, .7*ramp(np.hypot(P[0], P[1]-m), nr+26, nr+12)); lay(c, s.seam, .5*ln(P[0], 1.2)*(g < 0)); return c
        elif kind == 'lapel':
            low = 1268; OUT = [(58, 1574), (86, 1576), (112, 1520), (126, 1470), (98, 1452), (136, 1430), (112, 1360), (20, low), (8, low+4), (44, 1420), (50, 1500)]
            def fn(P): a, zf, g = flat(P); o = over(P); d = np.maximum(np.abs(o-6)-3.4, np.maximum(poly(a, zf, OUT), -g+6)); back = np.maximum(np.abs(o-7)-3.6, np.maximum(np.maximum(zf-1576, np.maximum(1482+.10*a-zf, np.hypot(a, g)-116)), g-12)); return su(d, back, 6)-.8
            def paint(P, n): a, zf, g = flat(P); c = np.tile(c0, (len(a), 1)); s.pattern and not col and s.pattern(c, P, b); e = poly(a, zf, OUT); lay(c, s.seam, .8*ln(line(a, zf, [(60, 1470), (100, 1453)]), 1.4)*(g > 0)); lay(c, s.seam, .5*ln(e+5, 1.1)); return c
        z0 = real(1440 if kind != 'lapel' else 1255)-10; b.add(s.name+' collar', fn, (-190, m-(175 if kind != 'hood' else 260), z0-(110 if kind == 'hood' else 0)), (190, m+220, real(1612)), 1.9, paint, .5 if kind == 'fur' else s.gloss, 0., hang, tris, 1.1)
    # ---- fastenings
    def onto(s, xs, zf, fn=None):
        """Where the cloth lies at places on the front."""
        f = np.full(len(xs), 330.); x, z = np.asarray(xs, float), s.b.real(np.asarray(zf, float)); g = fn or s.front
        for _ in range(70): f = np.maximum(f-np.clip(g([x, f, z]), -4, 30)*.7, s.b.centre(z)+8)
        return f
    def zip(s, top=1500, low=None, col='B9B6BC', x=0.):
        zs = np.linspace(top, (low or s.hem)+4, 160); f = s.onto(zs*0+x, zs, s.body if s.neck not in VEES else s.front); s.b.rope(s.name+' zip', [(np.c_[zs*0+x, f+1.6, s.b.real(zs)], 3.2+.6*np.sign(np.sin(np.arange(160)*1.6)))], col, .6, 1., 'torso', 700, .8, sides=6); pz = zs[3]
        s.b.add(s.name+' zip pull', lambda P: box(P, (x, f[3]+7, s.b.real(pz)-14), (5, 3, 15), 2.5), (x-8, f[3]-3, s.b.real(pz)-34), (x+8, f[3]+14, s.b.real(pz)+6), 1., col, .7, 1., 'chest', 60, 1.)
    def buttons(s, zs, col, x=0., r=6.5, placket=True):
        xs = np.full(len(zs), float(x)); fs = s.onto(xs, zs); z = s.b.real(np.asarray(zs, float)); s.b.add(s.name+' buttons', lambda P: np.minimum.reduce([ell(P, (u, f+2, w), (r, 4.2, r)) for u, f, w in zip(xs, fs, z)]), (min(xs)-r-3, fs.min()-8, z.min()-r-3), (max(xs)+r+3, fs.max()+9, z.max()+r+3), 1.2, col, .55, 0., 'torso', 60*len(zs), 1.1)
    def patch(s, name, shape, x, z, thick, paint, ext, gloss=.3, metal=0., lift=1., tris=300, detail=1.4, fn=None, hang='torso', back=False):
        """Something flat, laid on the front (or back) at flat (x, z); shape(u, v) is its outline in millimetres."""
        b = s.b; zc = b.real(z); g = fn or s.front; sgn = -1 if back else 1; f = 330.*sgn
        for _ in range(80): f -= sgn*np.clip(g([np.array([x*1.]), np.array([f]), np.array([zc])])[0], -4, 30)*.7
        near = lambda P: np.where((P[1]-b.centre(P[2]))*sgn > -20, g(P), 99.); w, h = ext
        b.add(name, lambda P: si(np.abs(near(P)-lift-thick/2)-thick/2, shape(P[0]-x, P[2]-zc), 1.4), (x-w-5, f-70, zc-h-5), (x+w+5, f+70, zc+h+5), 1.3 if w < 40 else 1.7, (lambda P, n: paint(P[0]-x, P[2]-zc)) if callable(paint) else paint, gloss, metal, hang, tris, detail)
    def pocket(s, x, z, half=(54, 62), flap=True, col=None, both=True, slant=0, hang='torso', button=None):
        """A sewn-on pocket, on both sides unless told otherwise."""
        base = lin(col) if col is not None else s.trim; w, h = half
        for sgn in ((1, -1) if both else (1,)):
            def shape(u, v): return box((u, u*0, v), (0, 0, 0), (w, 9, h), min(w, h)*.18)
            def paint(u, v):
                c = np.tile(base, (len(u), 1)); e = np.maximum(np.abs(u)-w, np.abs(v)-h)
                topstitch(c, -e-5, u+v)
                lay(c, s.seam, .6*ramp(e, -1.8, -.4))
                if flap: edge = h*.42-.0022*(w*w-u*u)*.6; lay(c, s.seam, .95*ln(v-edge, 2.4)); lay(c, s.dark, .5*ramp(v, edge-9, edge-1)*(v < edge)); lay(c, lin(button), 1.*ramp(np.hypot(u, v-edge-9), 6, 5)) if button else None
                else: lay(c, s.seam, .8*ln(v-h+13, 1.4))
                return c
            s.patch(f'{s.name} pocket {"L" if sgn > 0 else "R"} {int(z)}', shape, x*sgn, z, 4.5, paint, half, s.gloss, 0., 1., 260, 1.1, hang=hang)
    def lined(s, P, n):
        c = s.paint(P, n)
        return c if s.filled else inside(c, s.front, P, n, s.dark*.6)
    def make(s, arms=True, glove=None, tris=6500, ink=None):
        b = s.b; w = b.S[0]+70; w2 = (max(r[1] for r in s.rows)+30) if s.skirt else 0; r = b.ring(b.belt); hang = 'coat' if s.skirt else 'torso'; b.add(s.name, s.body if s.filled else s.sheet, (-max(w, w2, r[0]+60), b.centre(b.S[2])-270-w2*.3, s.low-6), (max(w, w2, r[0]+60), b.centre(b.S[2])+290+w2*.3, b.real(1590)), 2.9 if s.filled else 2.5, s.lined, s.gloss, 0., hang, (tris+(2500 if s.skirt else 0))*(1 if s.filled else 1.8), 1.05, wall=0. if s.filled else WALL)
        if s.sleeve: s.sleeves()
        if arms: b.arms(s.reach if s.sleeve else None, glove, ink=ink)
        return s


class Pants:
    """Trousers, shorts or tights. `ease` in millimetres off the leg by height, `hem` a height in millimetres."""
    def __init__(s, b, col, ease=(14, 16, 22, 26, 22), hem=None, belt=1046, fold=1., pattern=None, blouse=False, gloss=.2, name='Trousers', roll=None, press=1., seat=12, trim=None, boots=None, wide=False):
        s.wide = wide; b.trousers = s; b.slim = boots == 0. and not blouse
        boots = boots if boots is not None else (0. if blouse or ease[1] < 12 else .98)
        s.b, s.col, s.name, s.fold, s.pattern, s.gloss, s.roll, s.p = b, lin(col), name, fold, pattern, gloss, roll, press; s.dark, s.light = shade(col); s.seam = s.dark*.45; s.trim = lin(trim) if trim else s.light; s.hem = hem if hem is not None else (b.F[2]+34 if blouse else 62.); s.hem = b.wellie()-26 if hem == 'wellie' else s.hem; b.hem = s.hem; s.up = min(s.hem+(170 if s.hem > 230 else 80), b.crotch-60); s.blouse, s.top, s.seat = blouse, b.real(belt), seat; s.belt = b.real(1033)
        z = np.array([0., b.F[2], b.N[2]*.62, b.N[2], b.crotch]); s.e = z, np.array(ease, float); s.ang = b.seed*.7 % 9; s.boots = boots; s.fork = min(b.crotch-10, max(b.size.get('fork', b.crotch)+18, b.crotch-(95 if max(ease) > 23 else 45))); s.hip, s.side = b.hips(seat, float(np.interp(b.crotch-70, *s.e)))
    def around(s, z):
        c, f = s.b.leg_line(z); w, d = s.b.leg_r(z); e = np.interp(z, *s.e); w = np.minimum(w+e, np.interp(z, (s.b.N[2], s.b.crotch-170, s.b.crotch-20, s.b.crotch+80), (400, 330, s.side, s.side-6))-c); w = np.minimum(w, c-4)*ramp(z, s.fork+40, s.fork-60)*s.wide+w*(1-ramp(z, s.fork+40, s.fork-60)*s.wide); w = np.maximum(w, 46.); k = ramp(z, s.fork-90, s.fork+20); a, o = (c-w)*(1-k)-5*k, c+w; c, w = (a+o)/2, (o-a)/2       # the seat hangs down to the fork
       
        if s.boots: k = ramp(z, 640, 150)**.8; w, d = np.maximum(w, 72*k*s.boots), np.maximum(d, 84*k*s.boots)
        g = 15*np.exp(-((z-s.hem-46)/40)**2) if s.blouse else 0; k = ramp(z, s.hem+22, s.hem-6)*(.12 if s.blouse else 0); return c, f, (w+g)*(1-k), (d*.97+e+g)*(1-k)
    def leg(s, P): c, f, w, d = s.around(P[2]); x, g = (np.abs(P[0])-c)/w, (P[1]-f)/d; r = (np.abs(x)**2.2+np.abs(g)**2.2+1e-9)**(1/2.2); return si((r-1)*np.minimum(w, d)+.0021*np.maximum(P[2]-s.b.crotch-36, 0)**2, P[2]-s.b.crotch-180, 60)
    def turned(s, P): c, f, w, d = s.around(P[2]); return np.degrees(np.arctan2(P[1]-f, np.abs(P[0])-c))
    def waist(s, P): return s.b.body((P[0], P[1], np.maximum(P[2], s.b.crotch-10)))-s.seat if s.side < s.b.ring(s.b.crotch+50)[0]+s.seat+6 else su(s.b.body((P[0], P[1], np.maximum(P[2], s.b.crotch-10)))-s.seat, loft(P, s.hip, 2.3), 24)
    def plain(s, P): return su(s.leg(P), np.maximum(s.waist(P)+.0052*np.maximum(s.b.crotch-P[2], 0)**2, s.fork-6-P[2]), 46)
    def creases(s, P):
        r = P[0] < 0; zf = s.b.flat(P[2])
        if s.wide: return 14-15*ramp(np.sin(np.radians(s.turned(P)*6+18*np.sin(zf*.008+r)+s.ang*9)), .3, 1.)*ramp(zf, 860, 560)
        return rounds(s.turned(P)+(13+s.ang)*r, zf+21*r-s.ang, [(a, u, c, v, w*s.fold) for a, u, c, v, w in LEGF], 1.75)+90*ramp(zf, 780, 860)
    def front(s, P): return press(s.plain(P), s.creases(P), 13.*s.p, 5.*s.p)
    def fn(s, P):
        o = s.front(P); d = si(si(o, P[2]-s.top, 4), s.hem-P[2], 4)
        for t in getattr(s.b, 'covers', []): d = np.maximum(d, np.where(P[2] > t.low-60, np.minimum(t.front(P)+WALL+6-1.3*np.maximum(t.low+6-P[2], 0), 30), -99))   # stays inside what hangs over it
        if s.roll: k = s.leg(P); q = np.sqrt(np.maximum(np.abs(P[2]-s.hem-s.roll/2)-s.roll/2+6, 0)**2+np.maximum(np.abs(k-2)-3, 0)**2)-5; d = np.minimum(d, q)
        return d if s.blouse else (d, np.maximum(np.maximum(o, d-np.maximum(s.hem-P[2], 0)*9)*(P[2] > s.hem+8)+o*(P[2] <= s.hem+8), P[2]-s.up))
    def paint(s, P, n):
        b = s.b; x, f, z = P; a = np.abs(x); c = np.tile(s.col, (len(x), 1)); zf = b.flat(z); cr = s.creases(P); ahead = f > b.centre(z)
        b.on = np.where(P[2] > b.crotch, b.turned(P)*2.6, s.turned(P)*1.6), b.flat(P[2])
        if s.pattern: s.pattern(c, P, b)
        cloth_light(c, n, cr, *b.on)
        b.on = None
        t = s.turned(P); lay(c, s.seam, .7*ln(t*1.75, 1.6)*(z < b.crotch+20)); lay(c, s.seam, .7*ln(z-s.hem-20, 1.4)*(not s.blouse)); lay(c, s.seam, .8*ln(x)*(~ahead)*(z > b.crotch-20)); lay(c, s.seam, .7*ln(line(x, zf, [(0, 1040), (0, 880), (0, 830)]), 1.5)*ahead); lay(c, s.seam, .6*ln(line(x, zf, [(26, 1030), (24, 915), (4, 880)]), 1.3)*ahead)
        lay(c, s.seam, .75*ln(line(a, zf, [(104, 1020), (150, 930), (190, 905)]), 1.6)*ahead); pk = poly(a, zf, [(46, 985), (138, 985), (136, 890), (92, 866), (50, 890)]); lay(c, s.seam, .8*ln(pk, 1.6)*(~ahead)); lay(c, s.seam, .5*ln(pk+6, 1.)*(~ahead)); s.blouse or inside(c, s.front, P, n, s.dark*.5, z < s.up+8)
        topstitch(c, t*1.65, z, z < b.crotch+20)
        topstitch(c, -pk-4, a+zf, ~ahead)
        if s.roll: lay(c, s.trim, .75*ramp(z, s.hem+s.roll+3, s.hem+s.roll)); lay(c, s.seam, .8*ln(z-s.hem-s.roll-2, 1.6))
        return c
    def cargo(s, z=655, size=(66, 92), col=None):
        """Pockets on the outside of both thighs."""
        b = s.b; base = lin(col) if col is not None else s.col; zc = b.real(z); w, h = size
        def shape(P): u = s.turned(P)*np.pi/180*(s.around(P[2])[2]); r = lambda c, hw, hh, k: np.sqrt(np.maximum(np.abs(u-8)-hw+k, 0)**2+np.maximum(np.abs(P[2]-c)-hh+k, 0)**2)-k; d = s.leg(P)*.5+s.front(P)*.5; m = si(d-13, r(zc, w, h, 9), 6); fl = si(d-18, r(zc+h*.72, w+6, h*.38, 8), 5); return np.where((np.abs(P[0]) > b.T[0]*.5) & (np.abs(s.turned(P)) < 100), np.minimum(m, fl), 9.)
        def paint(P, n): u = s.turned(P)*np.pi/180*(s.around(P[2])[2])-8; c = np.tile(base, (len(u), 1)); s.pattern and s.pattern(c, P, b); dark, light = shade(base); lay(c, light, .45*ramp(n[:, 2], .3, .8)); e = zc+h*.34; lay(c, s.seam, .9*ramp(np.abs(P[2]-e), 3, 1.4)); lay(c, s.seam, .7*ln(np.maximum(np.abs(u)-w+7, zc-h+7-P[2]), 1.2)*(P[2] < e)); lay(c, s.seam, .7*ln(np.maximum(np.abs(u)-w, e+7-P[2]), 1.2)*(P[2] > e)); return c
        x = b.T[0]+150; b.add('Cargo pockets', shape, (-x, b.leg_line(zc)[1]-170, zc-h-22), (x, b.leg_line(zc)[1]+190, zc+h+26), 2.4, paint, s.gloss, 0., 'legs', 900, 1.1)
    def belt_on(s, col='2A282D', buckle='E6C46A', half=22, over=0., loops=True):
        """A leather belt at the top of the trousers."""
        b = s.b; z0 = s.belt; c0 = lin(col); ring = lambda P: s.waist((P[0], P[1], np.clip(P[2], z0-half, z0+half)))-over; w = b.ring(z0); m = (w[1]+w[2])/2; lo, hi = (-w[0]-70, m-230, z0-half-8), (w[0]+70, m+260, z0+half+8)
        def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); lay(c, c0*.35, ln(np.abs(P[2]-z0)-half+5, 1.2)); lay(c, c0*.7+np.array([.25, .25, .27]), .35*ramp(n[:, 2], .4, .8)); return c
        b.add('Belt', lambda P: si(np.abs(ring(P)-3)-4.5, np.abs(P[2]-z0)-half, 3), lo, hi, 2.2, paint, .5, 0., 'hips', 520, 1.); s.ring = ring
        if buckle: bh = half+5; b.add('Buckle', lambda P: np.minimum(ss(si(np.abs(ring(P)-10)-3, np.maximum(np.abs(P[0])-bh*1.05, np.abs(P[2]-z0)-bh), 3), np.maximum(np.abs(P[0])-bh*.68, np.abs(P[2]-z0)-bh*.62), 2), si(np.abs(ring(P)-9)-2.5, np.maximum(np.abs(P[0]-2)-2.6, np.abs(P[2]-z0)-bh*.8), 1.5)), (-bh*1.2, m+20, z0-bh-5), (bh*1.2, m+260, z0+bh+5), 1.3, buckle, .75, 1., 'hips', 240, 1.4)
        if loops: g = (40, 140, 0, 180, -40, -140, -90); b.add('Belt loops', lambda P: si(np.abs(ring(P)-6)-3, np.maximum(np.minimum.reduce([np.abs((b.turned(P)-a+180) % 360-180)*2.9-7 for a in g]), np.abs(P[2]-z0)-half-4), 2), (lo[0], lo[1], lo[2]), hi, 2., s.col*.75+s.light*.2, s.gloss, 0., 'hips', 260, .9)
    def make(s, tris=7000, hang='legs'):
        b = s.b; w = b.ring(b.crotch+60)[0]; x = max(w+70, b.F[0]+190); m = b.leg_line(200.)[1]; b.add(s.name, s.fn, (-x, min(m, b.cp[1])-240, s.hem-10), (x, max(m, b.cp[1])+250, s.top+8), 3., s.paint, s.gloss, 0., 'trousers', tris, 1.05, wall=0. if s.blouse else WALL); return s
