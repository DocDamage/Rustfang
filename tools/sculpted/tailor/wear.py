"""Shoes, bags, tools and jewellery for a Body."""
import math
import numpy as np
import body as hers
import lower
from body import line, loft, poly
from fit import ln, shade
from frame import lay, lin
from kit import box, cap, ell, ramp, si, spline, ss, su, tube, turn


def shoes(b, kind='boot', col='2E2A33', sole='241E20', lace='171315', k=None, tall=None, toe=None, gloss=None, stripe=None, trim=None, hang='shin', lift=0):
    """'boot' laced to over the ankle, 'low' shoe, 'sneaker' with a pale thick sole, 'loafer', 'wellie', 'ankle' boot without laces."""
    p = getattr(b, 'trousers', None)
    if p is not None and p.blouse and p.hem > 104 and kind in ('low', 'sneaker', 'loafer') and not getattr(b, 'legged', False): b.bare_legs(p.hem+70, 70, lambda c, P: c.__setitem__(slice(None), p.dark*.8))          # socks, where a cuffed leg ends above a low shoe
    T = 260.; high = tall if tall and tall > 210 and kind in ('boot', 'ankle') else 205; up_ = lambda z: np.where(np.asarray(z) > 110, 110+(np.asarray(z)-110)*95./(high-110), z); raw = lambda z: up_(np.where(np.asarray(z) < T, (np.asarray(z)-lift)*T/(T-lift), z)); k = k or b.foot(); X, F = b.F[0]+8, b.F[1]+2; kz = {'low': 1.0, 'sneaker': 1.02, 'loafer': .94}.get(kind, 1.06)*k/1.14; his = lambda P: (lambda x, l: [np.where(x < 0, -1., 1.)*(207+(np.abs(x)-X-l[0])/k/l[2]), -25+(np.asarray(P[1])-F-l[1])/k/l[2], raw(P[2])/kz])(np.asarray(P[0]), lean(np.asarray(P[2], float))); a = math.radians(-20)
    # A shaft that nothing covers follows the leg inside it, which does not stand upright.
    free = kind == 'boot' and not (p is not None and not p.blouse and p.hem < 230)
    def lean(z):
        if not free: return 0., 0., 1.
        t = ramp(z, 92, 185); x, f = b.leg_line(z); w, d = b.leg_r(z); return (x-X)*t, (f-F)*t, 1+(np.maximum(np.maximum(w, d*.9)+8, 48*k)/(48*k)-1)*t
    c0 = lin(col); dark, light = shade(col); lower.BOOT, lower.BOOTL, lower.SEAM = c0, light*.75+c0*.25, dark*.45; top = tall or {'boot': 250, 'ankle': 190, 'wellie': 312, 'low': 98, 'sneaker': 104, 'loafer': 84}[kind]; laced = kind in ('boot', 'low', 'sneaker')
    # Fit tall leather boots over tucked trousers. Ordinary work boots
    # finish inside the cuff, leaving the toe and instep free below it.
    tucked = kind == 'ankle' and high > 210 and p is not None and 145 <= p.hem < high-20 and not p.boots
    covered = kind == 'boot' and p is not None and not p.blouse and p.hem < 230
    def local(P): x, f, z = his(P); s = turn((np.abs(x), f, z), (207, -25, 0), rz=-20); return s
    def fn(P):
        q = his(P); d = lower.boot(q) if kind != 'wellie' else si(lower.boot([q[0], q[1], np.minimum(q[2], 205)])-3*ramp(q[2], 150, 250), q[2]-top, 4); u, v, z = local(P)
        if covered:
            d = si(d, P[2]-max(p.hem+14, 101*kz+lift), 5)
        if tucked:
            # Blend the ankle into a calf-shaped shaft with a raised welt.
            height = P[2]
            calf = p.leg(P)-10-4*ramp(np.abs(height-high+14), 12, 7)
            blend = ramp(height, 92, p.hem)
            d = si(d*(1-blend)+calf*blend, height-high, 5)
        if top < 200: e = z-top-10*ramp(v, 30, 66)*(kind != 'loafer')+(16*ramp(v, -6, -40) if kind == 'sneaker' else 0)*-1; d = si(d, e, 3); d = ss(d, np.maximum(np.maximum(d+7, z*-1+52), v-62), 2)
        return d
    def paint(P, n):
        q = his(P); u, v, z = local(P); c = lower.boot_c(q, n) if kind == 'boot' else np.tile(c0, (len(u), 1))
        if kind != 'boot':
            lay(c, light, .35*ramp(n[:, 2], .3, .9)); lay(c, dark*.45, .8*ln(v-42-.10*np.abs(u)*(kind != 'loafer')-(20 if kind == 'loafer' else 0), 1.5)*(z > 40)); lay(c, dark*.45, .7*ln(v+34, 1.4)*(z > 30)*(kind != 'wellie'))
            if stripe: lay(c, lin(stripe), ramp(np.abs(((v+z*.5)/15 % 1)-.5), .26, .20)*(np.abs(v+2) < 26)*(z > 44)*(z < 88)*(np.abs(n[:, 2]) < .75))
        if tucked:
            lay(c, dark, .8*ln(P[2]-high+26, 3))
            lay(c, light, .45*ln(P[2]-high+8, 3))
        if toe:
            edge = v-114+.009*(u-4)**2
            lay(c, lin(toe), ramp(edge, -2, 2))
            lay(c, dark*.48, .84*ln(edge, 2.6))
            lay(c, lin(toe)*.55, .65*ln(edge-5, 2.))
        if trim: lay(c, lin(trim), ramp(z, top-20, top-17))
        return c
    g = gloss if gloss is not None else {'boot': .5, 'low': .6, 'loafer': .65, 'sneaker': .3, 'wellie': .7, 'ankle': .5}[kind]; e = 150*k; lo, hi = (-X-e, F-140*k, 14), (X+e, F+240*k, (top+18)*kz)
    if tucked: hi = (hi[0], hi[1], max(hi[2], high+10))
    b.add('Shoes', fn, lo, hi, 2.2, paint, g, 0., hang, 2000, 1.1); pale = kind == 'sneaker'; s0 = lin(sole); up = 1.55 if pale else 1.
    def bottom(P): q = his(P); return lower.sole([q[0], q[1], np.where(q[2] > 0, q[2]/up, q[2])])
    def sole_c(P, n): c = np.tile(s0, (len(P[0]), 1)); lay(c, s0*.45, .8*ln(his(P)[2]/up-28, 2)); lay(c, lin(stripe), .9*ln(his(P)[2]/up-20, 2.4)) if pale and stripe else None; return c
    b.add('Soles', bottom, (-X-e, F-150*k, -6), (X+e, F+250*k, 48*kz*up+lift), 2.2, sole_c, .3, 0., hang, 800, .9)
    if laced:
        L = []
        def R(p, sd): z = lift+kz*(p[2] if p[2] < 110 else 110+(p[2]-110)*(high-110)/95.)*(T-lift)/T; x, f, g = lean(z); return np.array([sd*(X+x+k*g*(p[0]*math.cos(a)-p[1]*math.sin(a))), F+f+k*g*(p[0]*math.sin(a)+p[1]*math.cos(a)), z])
        rows = 7 if kind == 'boot' else 4
        for sd in (1, -1):
            for i in range(rows):
                if covered and i > 0 and (84+i*17)*kz > p.hem-8: break
                if kind == 'boot' and i > 1 and (84+i*17)*kz > getattr(b, 'hem', 999)-8: break
                z = 84+i*17 if kind == 'boot' else 74+i*7.5; f = np.interp(z, [74, 80, 110, 205], [97, 90, 74, 68]) if kind == 'boot' else 96-i*13; L.append((spline([R((u*(21 if kind == 'boot' else 17), f+4-7*u*u, z+3+u*(8 if kind == 'boot' else 3)*(1 if i % 2 else -1)), sd) for u in np.linspace(-1, 1, 9)], 14), 3.3*k/1.14))
            # The bow sits on the exposed vamp when jeans cover the tongue.
            t = R((1, 115, 82), sd) if covered and p.hem < 102*kz else L[-1][0][7]
            L += [(spline([t, t+np.array([d*17, 9, 10])*k, t+np.array([d*30, 8, -4])*k, t+np.array([d*16, 7, -10])*k, t], 14), 2.7) for d in (1, -1)]
        b.rope('Laces', L, lace, .3, 0., hang, 1000, .8, sides=6)


def socks(b, col, top, low=80, rings=(), at=36):
    """Socks over the bare legs, close to their shape; rings: colours of the bands under the top."""
    if not hasattr(b, 'legmesh'): return
    q, f, cx, cf = b.legmesh; D = np.c_[q, cx, cf]; T = [t for k in f for t in ((k[0], k[1], k[2]), (k[0], k[2], k[3]))[:len(k)-2] if (q[list(t), 2] < top).any() and (q[list(t), 2] > low-30).all()]
    for _ in range(2):                                                       # finer, so that the edge and the bands are clean
        mid = {}; V = list(D); new = []
        def half(a, b_):
            key = (min(a, b_), max(a, b_))
            if key not in mid: mid[key] = len(V); V.append((D[a]+D[b_])/2)
            return mid[key]
        for a, c, e in T: x, y, z = half(a, c), half(c, e), half(e, a); new += [(a, x, z), (x, c, y), (z, y, e), (x, y, z)]
        D = np.array(V); T = [t for t in new if (D[list(t), 2] < top).any()]
    ids = np.unique(np.array(T)); back = np.full(len(D), -1); back[ids] = np.arange(len(ids)); F = back[np.array(T)].tolist(); p = D[ids]; X, Y = p[:, 3], p[:, 4]; p = p[:, :3].copy(); p[:, 2] = np.minimum(p[:, 2], top)
    r = np.hypot(p[:, 0]-X, p[:, 1]-Y)+1e-6; m = 1+(5.+1.5*ramp(p[:, 2], top-24, top-20))/r; p[:, 0] = X+(p[:, 0]-X)*m; p[:, 1] = Y+(p[:, 1]-Y)*m
    c = np.tile(lin(col), (len(p), 1)); lay(c, lin(col)*.6, .35*ramp(np.sin(np.arctan2(p[:, 1]-Y, p[:, 0]-X)*22), .3, 1.)); [lay(c, lin(k), 1.*(np.abs(p[:, 2]-top+at+i*22) < 8)) for i, k in enumerate(rings)]
    b.sheet('Socks', np.concatenate([p, p*[-1, 1, 1]]), F+[[i+len(p) for i in k[::-1]] for k in F], np.concatenate([c, c]), .15, 0., 'shin', 1600, 1., True)


def pouches(b, p, spots, leather='34313A', stud='F0B93A'):
    """Things on a belt: (x, half sizes, 1 if behind)."""
    hers.LEATH, hers.LEATHD, hers.GOLD = lin(leather), lin(leather)*.35, lin(stud); old, oldh = hers.solid, hers.hexa; hers.hexa = lambda h: lin(leather)*1.6+.02
    def made(name, fn, lo, hi, step, paint, gloss=.3, metal=0.): b.add(name, fn, lo, hi, step*1.2, paint, gloss, metal, 'hips', 80 if 'stud' in name else 380, 1.1)
    hers.solid = made; ring = lambda P: p.ring(P)-6
    try:
        for i, (x, half, back) in enumerate(spots): hers.pouch(f'Belt pouch {i}', ring, x, p.belt-4, half, bool(back))
    finally: hers.solid, hers.hexa = old, oldh


def earrings(C, col='E9B23A', r=11, kind='hoop'):
    k = C.k; e = C.ear()+np.array([2, 4, -24])*k; a = np.linspace(0, 2*np.pi, 29)
    if kind == 'hoop': C.b.rope('Earrings', [(np.c_[s*(e[0]+3*np.sin(a)), e[1]+r*.85*np.sin(a), e[2]-r*.9+r*np.cos(a)], 1.9) for s in (1, -1)], col, .75, 1., 'head', 420, 1., sides=8)
    else: C.b.add('Earrings', lambda P: ell((np.abs(P[0]), P[1], P[2]), (e[0]+2, e[1]+2, e[2]+2), (4.5, 4.5, 4.5)), (-e[0]-9, e[1]-6, e[2]-6), (e[0]+9, e[1]+10, e[2]+10), 1., col, .8, 1., 'head', 80, 1.2)


def glasses(C, col='1A181B', kind='square', lens=None, gloss=.6):
    """Frames in front of the eyes; lens: a colour for sunglasses."""
    k, b, e = C.k, C.b, C.eye; w, h = {'square': (25, 18), 'round': (21, 20), 'wide': (28, 20), 'thin': (24, 15)}[kind]; w, h = w*k, h*k; x0, f0, z0 = e[0]+1, e[1]+21*k, e[2]-2*k; p = 2. if kind == 'round' else 3.6; r = lambda P: (np.abs((np.abs(P[0])-x0)/w)**p+np.abs((P[2]-z0)/h)**p+1e-9)**(1/p); curve = lambda P: P[1]-f0+.0035*np.maximum(np.abs(P[0])-10, 0)**2; t = 2.6 if kind != 'thin' else 1.7
    def fn(P): d = si(np.abs((r(P)-1)*min(w, h))-t, np.abs(curve(P))-3, 1.5); br = si(np.hypot(np.abs(P[2]-z0-4*k-.02*P[0]**2*0)-0, curve(P))-2.6, np.abs(P[0])-x0+w*.92, 1); return np.minimum(d, br)*.9
    X = x0+w+8; b.add('Glasses', fn, (-X, f0-26, z0-h-6), (X, f0+7, z0+h+6), 1.2, col, gloss, 0., 'head', 900, 1.4); ea = C.ear(); fx = x0+w-1; ff = f0-.0035*(fx-10)**2
    b.rope('Glasses arms', [(spline([(s*fx, ff, z0+6*k), (s*(ea[0]+3), (ff+ea[1])/2, z0+6*k), (s*(ea[0]+1), ea[1]+4, z0+4*k), (s*(ea[0]-1), ea[1]-9, z0-12*k)], 18), 2.) for s in (1, -1)], col, gloss, 0., 'head', 200, .9, sides=6)
    if lens: b.add('Lenses', lambda P: si((r(P)-1)*min(w, h)+1, np.abs(curve(P))-1.2, .5)*.9, (-X, f0-20, z0-h-3), (X, f0+5, z0+h+3), 1.4, lambda P, n: (lambda c: (lay(c, c*0+.75, .4*ln((P[2]-z0)-(np.abs(P[0])-x0)*.8-3, 3)), c)[1])(np.tile(lin(lens), (len(P[0]), 1))), .85, 0., 'head', 300, 1.3)


def bib(b, top, col, high=1385, wide=(92, 122), tape=None, buckle='D9B25A', pocket=True, strap=74, cross=20, gloss=.2):
    """The top of dungarees: a bib in front, a lower one behind, straps over the shoulders."""
    c0 = lin(col); dark, light = shade(col); at = lambda P: (b.flatx(np.abs(P[0])), b.flat(P[2]), P[1] > b.centre(P[2])); side = b.flatx(np.array([b.ring(b.belt)[0]+60]))[0]
    def body(zf, a, on): return np.where(on, np.maximum(a-np.interp(zf, (1010, 1090, 1170, 1240, high), (side, side, wide[1]+16, wide[1]-8, wide[0])), zf-high), np.maximum(a-np.interp(zf, (1010, 1090, 1180, 1290), (side, side, 92, cross+14)), zf-1290))
    def straps(zf, a, on): return np.where(on, np.maximum(np.abs(a-np.interp(zf, (high-30, 1480, 1520), (strap-4, strap+8, strap+34)))-19, high-34-zf), np.maximum(np.abs(a-np.interp(zf, (1270, 1480, 1520), (cross, strap+8, strap+34)))-19, 1262-zf))
    def fn(P): a, zf, on = at(P); g = np.where(np.hypot(P[0], P[1]-b.mid) > b.nr+20, top.plain(P), 40.); return np.minimum(si(np.abs(g-5)-3, np.maximum(body(zf, a, on), 1015-zf), 2), si(np.abs(g-7.5)-3, straps(zf, a, on), 2))
    def paint(P, n):
        a, zf, on = at(P); g = top.plain(P); c = np.tile(c0, (len(a), 1)); e = body(zf, a, on); s = straps(zf, a, on); lay(c, light, .3*ramp(n[:, 2], .3, .8)); tape and tape(c, P, b); lay(c, dark*.5, .8*ln(e+7, 1.3)); lay(c, dark*.5, .8*ln(s+4, 1.1)*(g > 7)); lay(c, dark, .35*ramp(np.sin(a*.09+zf*.05)+np.sin(zf*.11-a*.03), 1, 1.8))
        if pocket: q = np.maximum(a-56, np.abs(zf-1290)-44); lay(c, dark*.5, .9*ln(q, 1.8)*on); lay(c, dark*.5, .9*ln(zf-1316, 1.5)*(a < 56)*on)
        return c
    w = b.S[0]+40; b.add('Bib', fn, (-w-40, b.mid-230, b.real(1010)), (w+40, b.mid+300, b.real(1575)), 2.4, paint, gloss, 0., 'torso', 3200, 1.1); xs = np.interp(strap-4, (0, 68, 224), (0, b.nr, b.S[0]+22)); f = top.onto([xs, -xs], [high-18, high-18], top.plain)
    for x, g in zip((xs, -xs), f): b.add('Bib buckle '+('L' if x > 0 else 'R'), lambda P: ss(box(P, (x, g+11, b.real(high-18)), (17, 3, 15), 3), box(P, (x, g+14, b.real(high-18)), (10, 9, 5), 2), 1), (x-20, g, b.real(high-18)-18), (x+20, g+18, b.real(high-18)+18), 1.3, buckle, .7, 1., 'torso', 140, 1.2)


def kneepads(b, p, col='2C2A30', strap='35333A'):
    """Hard pads strapped over the knees."""
    k = b.N[2]-6; c0 = lin(col); at = lambda P: (np.radians(p.turned(P)-90)*p.around(P[2])[2], P[2]-k, p.leg(P))
    def fn(P): u, v, d = at(P); r = (np.abs(u/62)**2.6+np.abs(v/82)**2.6+1e-9)**(1/2.6); pad = si(np.abs(d-9)-11-5*ramp(r, .9, .3), (r-1)*60, 6); st = si(np.abs(d-3)-4, np.minimum(np.abs(v-34), np.abs(v+40))-10, 2); return np.minimum(pad, st)
    def paint(P, n): u, v, d = at(P); r = (np.abs(u/62)**2.6+np.abs(v/82)**2.6+1e-9)**(1/2.6); c = np.tile(c0, (len(u), 1)); lay(c, lin(strap), 1.*(r > 1.02)); lay(c, c0*.4, .9*ln((r-.72)*60, 2)); lay(c, c0*1.6+.03, .35*ramp(n[:, 2], .2, .8)); return c
    x = b.N[0]+150; f = b.leg_line(k)[1]; b.add('Knee pads', fn, (-x, f-150, k-100), (x, f+170, k+100), 2.3, paint, .45, 0., 'legs', 1100, 1.2)


def harness(b, top, p, col='8A5E38', metal='C9C7CC', loops=True, high=1330, wide=15, thighs=True):
    """A climbing harness: braces crossing behind, a strap on the chest, a broad belt and loops round the thighs."""
    c0 = lin(col); dark, light = shade(col); z0 = p.belt+6
    def fn(P):
        a = b.flatx(np.abs(P[0])); zf = b.flat(P[2]); on = P[1] > b.centre(P[2]); far = np.hypot(P[0], P[1]-b.mid) > b.nr+20; g = np.where(far, top.plain(P), 40.); ln_ = np.where(on, a-np.interp(zf, (1050, 1300, 1520), (84, 74, 92)), a-np.interp(zf, (1050, 1300, 1480, 1540), (92, 6, 78, 110))); st = np.maximum(np.maximum(np.abs(ln_)-wide, 1040-zf), zf-1530); ch = np.maximum(np.maximum(np.abs(zf-high)-12, a-80), np.where(on, -9., 9.)); d = si(np.abs(g-9)-3.2, np.minimum(st, ch), 2)
        w = p.waist((P[0], P[1], np.clip(P[2], z0-30, z0+30))); d = np.minimum(d, si(np.abs(w-14)-6, np.abs(P[2]-z0)-30, 4)); l = p.leg(P) if thighs else 90.+0*P[0]; t = P[2]-(b.crotch-34)-.42*(np.abs(P[0])-b.leg_line(P[2])[0]); return np.minimum(d, si(np.abs(l-9)-5, np.abs(t)-17, 2))
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); lay(c, light, .3*ramp(n[:, 2], .3, .8)); lay(c, dark, .6*ramp(np.sin(P[0]*.12)+np.sin(P[2]*.10), 1.1, 1.8)); return c
    w = max(b.S[0], b.hips(12, 26)[1])+70; b.add('Harness', fn, (-w, b.mid-270, b.crotch-160), (w, b.mid+320, b.real(1560)), 2.6, paint, .35, 0., 'torso', 4200, 1.1); xs = np.interp(76, (0, 68, 224), (0, b.nr, b.S[0]+22)); L = []; f = top.onto([xs, -xs], [high, high], top.plain); sq = lambda x, y, z, s: spline(np.array([(x-s, y, z-s), (x+s, y, z-s), (x+s, y, z+s), (x-s, y, z+s), (x-s, y, z-s)], float), 24)
    for x, y in zip((xs, -xs), f): L.append((sq(x, y+16, b.real(high), 16), 3.2))
    f = 330.
    for _ in range(80): f -= np.clip(p.waist([np.array([0.]), np.array([f]), np.array([z0])])[0], -4, 30)*.7
    L.append((sq(0, f+24, z0, 24), 4.)); b.rope('Harness buckles', L, metal, .7, 1., 'torso', 500, 1., sides=6)
    if loops:
        for s in (1, -1): x = s*(p.side+2); m = b.leg_line(z0-90)[1]; t = np.linspace(0, 2*np.pi, 40); b.rope('Rope loop '+('L' if s > 0 else 'R'), [(np.c_[x+s*(26+10*np.sin(t)), m+70*np.cos(t)+16, z0-96+84*np.sin(t)*1.], 6.5)], '9A6E40', .3, 0., 'hips', 360, .9, sides=7)


def hip_bag(b, p, x=-175, col='232127', trim='C23A3E', mark='F2F2F2', size=(44, 30, 56), low=34):
    """A soft pouch hanging from the belt, with a medical star on it."""
    z = p.belt-low-size[2]*.6; g = lambda P: p.waist((P[0], P[1], np.maximum(P[2], p.b.crotch+20)))-4
    for _ in range(12):
        f, rz = hers.seat(g, x, z, False)
        if abs(float(g([np.array([x]), np.array([f]), np.array([z])])[0])) < 2.5 and abs(rz) < 78: break
        x *= .95
    a = math.radians(rz); out = np.array([-math.sin(a), math.cos(a)]); w, d, h = size; c = (x+out[0]*(d+4), f+out[1]*(d+4), z); q = lambda P: turn(P, c, rz=rz)
    def paint(P, n): u, v, g = q(P); k = np.tile(lin(col), (len(u), 1)); e = np.maximum(np.abs(u)-w, np.abs(g)-h); lay(k, lin(trim), .95*ln(e+8, 2.6)); lay(k, lin(trim), .9*ln(v-d*.1, 2.4)); star = isinstance(mark, str) and mark == 'F2F2F2'; m = np.minimum.reduce([np.maximum(np.abs(u*np.cos(t)+(g+8)*np.sin(t))-4, np.abs(-u*np.sin(t)+(g+8)*np.cos(t))-16) for t in (0, np.pi/3, -np.pi/3)]); m = m if star else np.hypot(u, g-h*.18)-5; lay(k, lin(mark), ramp(m, .8, -.8)*(v > d*.7)); return k
    r = math.hypot(w, d)+8; b.add('Hip bag', lambda P: box(q(P), (0, 0, 0), size, 13), (c[0]-r, c[1]-r, z-h-6), (c[0]+r, c[1]+r, z+h+6), 1.8, paint, .35, 0., 'hips', 500, 1.4); return np.array(c, float), out


def radio(b, top, x=140, zf=1500, col='2B2A2F', cord=True, aerial=False):
    """A radio on the shoulder, and its curled cord."""
    f = top.onto([x], [zf-20])[0]; c = (x, f+20, b.real(zf)); T = dict(rx=-14, rz=-16, ry=8)
    def fn(P):
        q = turn(P, c, **T); d = ss(box(q, (0, 0, 0), (28, 15, 38), 8), box(q, (0, 17, 4), (20, 5, 23), 3), 1.5); d = np.minimum(d, np.maximum(box(q, (0, 13.5, 4), (19, 2.5, 22), 1), -np.maximum(np.abs((q[2]+3) % 7-3.5)-1.4, 12-q[1]))); d = su(d, box(q, (0, -14, -14), (12, 12, 18), 5), 4); return np.minimum(d, cap(q, (18, -4, 34), (20, -6, 92), 4, 2.6)) if aerial else d
    def paint(P, n): q = turn(P, c, **T); k = np.tile(lin(col), (len(q[0]), 1)); on = (np.abs(q[0]) < 20)*(np.abs(q[2]-4) < 23)*(q[1] > 9); lay(k, lin('77747C'), on*1.); lay(k, lin('1A191C'), on*ramp(np.abs((q[2]+3) % 7-3.5), 2, 1.2)); return k
    b.add('Radio', fn, np.array(c)-[52, 44, 52], np.array(c)+[56, 44, 104 if aerial else 54], 1.6, paint, .5, 0., 'chest', 560, 1.4)
    if cord:
        zs = np.linspace(zf-34, 1064, 420); xs = x+6*np.sin(np.linspace(0, 3, 420)); g = top.onto(xs, zs); w = np.c_[xs, g+6, b.real(zs)]; w[:, 1] = np.convolve(np.pad(w[:, 1], 12, 'edge'), np.ones(25)/25, 'valid')+2; t = np.arange(420)*.62; d = np.gradient(w, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); u = np.cross(d, [1., 0, 0]); u /= np.linalg.norm(u, axis=1, keepdims=True); v = np.cross(d, u); b.rope('Cord', [(w+4.8*(np.cos(t)[:, None]*u+np.sin(t)[:, None]*v), 1.8)], '2A282D', .5, 0., 'torso', 900, .8, sides=6)


def badge(b, top, x=102, zf=1420, col='F0B93A', size=1., shape='star'):
    star = lambda u, v: poly(u/size, v/size, [(-24, 14), (-18, 25), (0, 30), (18, 25), (24, 14), (23, -10), (12, -26), (0, -35), (-12, -26), (-23, -10)])*size
    def paint(u, v): c = np.tile(lin(col), (len(u), 1)); r = np.hypot(u, v+2)/size; lay(c, lin(col)*.4, ln(r-13, 1.8)); lay(c, lin(col)*.4, ln(star(u, v)/size+4, 1.3)); lay(c, lin(col)*.5, ln(r-5-3*np.cos(np.arctan2(u, v+2)*5), 1.6)); return c
    top.patch('Badge', star, x, zf, 6, paint, (30*size, 40*size), .75, 1., 2, 300, 2.)


def plate(b, top, x=-102, zf=1400, col='F0B93A', half=(34, 8), text='6B4510', name='Name plate', metal=1., gloss=.7):
    w, h = half
    def paint(u, v): c = np.tile(lin(col), (len(u), 1)); lay(c, lin(text), ramp(np.maximum(np.abs(v)-h*.32, np.abs(u)-w*.74), .4, -.4)*(np.abs((u % 7)-3.5) > .9)); return c
    top.patch(name, lambda u, v: np.maximum(np.abs(u)-w, np.abs(v)-h), x, zf, 3.5, paint, (w+2, h+3), gloss, metal, 2, 80, 2.)


def shields(b, top, base='1D2A5E', edge='F4B52C', h=70, both=True, kind='shield', mark=None):
    """Badges on both upper sleeves."""
    def uv(P): d, g, ang = b.along(P); return d, (ang-8)*np.pi/180*top.wide(np.full_like(d, h)), h-g
    def fn(P): d, u, v = uv(P); q = poly(u*1.15, v*1.15, hers.SHIELD) if kind == 'shield' else np.hypot(u, v)-33; out = si(np.abs(d-top.wide(h-v)-1.5)-2.4, q, 1.2); return out if both else np.where(P[0] > 0, out, 9.)
    def paint(P, n):
        d, u, v = uv(P); u, v = u*1.15, v*1.15; s = poly(u, v, hers.SHIELD) if kind == 'shield' else np.hypot(u, v)-38; c = np.tile(lin(edge), (len(u), 1)); lay(c, lin(base), ramp(s, -5, -6)); r = np.hypot(u, v+4)
        if mark: q = np.minimum.reduce([np.maximum(np.abs(u*np.cos(a)+v*np.sin(a))-5, np.abs(-u*np.sin(a)+v*np.cos(a))-21) for a in (0, np.pi/3, -np.pi/3)]); lay(c, lin(mark), ramp(q, .8, -.8)); return c
        lay(c, lin(edge), ramp(r, 15, 14)); lay(c, lin(edge)*.45, ln(r-9, 1.6)); lay(c, lin(edge), ramp(np.abs(v-31), 4, 3)*ramp(np.abs(u), 26, 25)*(np.abs((u % 6)-3) > .8)); return c
    p = b.arm[0]*0+np.array([np.interp(h, b.run, b.arm[:, i]) for i in range(3)]); x = p[0]+110; b.add('Patches', fn, (-x, p[1]-80, p[2]-75), (x, p[1]+95, p[2]+75), 1.5, paint, .3, 0., 'arm', 420, 1.7)


def chain(b, col='E9B23A', drop=1452, r=2.4, wide=62, pendant=None, fn=None):
    """A necklace lying on the chest."""
    a = np.linspace(-1, 1, 90); xs = wide*np.sin(a*np.pi/2)*1.05; zf = drop+(1530-drop)*np.abs(a)**2.2; g = fn or getattr(b, 'bared', None) or (lambda P: b.body(P, True)); f = np.full(90, 330.)
    for _ in range(70): f = np.maximum(f-np.clip(g([xs, f, b.real(zf)]), -4, 30)*.7, b.mid-24)
    w = np.c_[xs, f+r, b.real(zf)]; b.rope('Chain', [(w, r*(1+.35*np.sign(np.sin(np.arange(90)*1.9))))], col, .8, 1., 'chest', 500, 1., sides=6)
    if pendant: p = w[45]-[0, -2, 13]; b.add('Pendant', lambda P: ell(P, p, (8, 4, 11)), p-[11, 7, 14], p+[11, 7, 14], 1.1, pendant, .8, 1., 'chest', 80, 1.3)


def watch(b, col='232127', face='D8DCDD', left=True, sleeve=False):
    """On one wrist, sized to it."""
    h0 = b.run[5]-14; s = 1 if left else -1; p = np.array([np.interp(h0, b.run, b.arm[:, i]) for i in range(3)]); r = float(b.arm_r(h0))+(5 if not sleeve else 12); e = b.arm[5]-b.arm[4]; e /= np.linalg.norm(e); c0 = lin(col)
    def uv(P): d, h, ang = b.along(P); return d, h-h0, ang*np.pi/180*r
    def fn(P): d, v, u = uv(P); o = si(np.minimum(np.abs(d-r)-3., 99), np.abs(v)-11, 2); q = si(np.abs(d-r-4)-5, np.hypot(u, v)-18, 2.5); return np.where(P[0]*s > 0, np.minimum(o, q), 9.)
    def paint(P, n): d, v, u = uv(P); g = np.hypot(u, v); on = d > r+3; c = np.tile(c0, (len(d), 1)); lay(c, lin('6C6A72'), ln(g-15.5, 2)*on); lay(c, lin(face), ramp(g, 13, 12)*on); lay(c, c0*.5, ramp(np.minimum(np.abs(u)+99*(v < 0)+99*(v > 9), np.abs(v)+99*(u < 0)+99*(u > 7)), 1.6, .8)*on); return c
    m = r+34; q = p*[s, 1, 1]; b.add('Watch', fn, q-m, q+m, 1.5, paint, .6, 0., 'fore', 600, 1.5)


def tied(b, p, col, z=1012, sleeves=True):
    """The top of a coverall worn down: a roll of cloth round the hips, its sleeves knotted in front."""
    c0 = lin(col); dark, light = shade(col); zc = b.real(z); ring = lambda P: p.waist((P[0], P[1], np.clip(P[2], zc-50, zc+45))); w = b.ring(zc); m = (w[1]+w[2])/2
    def fold(P): a = b.turned(P); g = P[2]-zc; return 5.5*np.sin(g*.15+2.2*np.sin(np.radians(a*2+30))+1.2*np.sin(np.radians(a*5)))+3*np.sin(g*.29-2*np.sin(np.radians(a*3)))
    def fn(P): d = ring(P); g = P[2]-zc; a = b.turned(P); u = np.sqrt((np.maximum(np.abs(g-6)-10, 0)/1.)**2+(d-9)**2)-22; e = np.sin(np.radians(a+90)); l = np.sqrt((np.maximum(np.abs(g+44+14*e-10*np.sin(np.radians(a*2+40)))-26-10*e, 0))**2+(d-6)**2)-17; return (np.minimum(u, l)-fold(P)*.8)*.78
    def paint(P, n): f = fold(P); c = np.tile(c0, (len(f), 1)); lay(c, light, .4*ramp(n[:, 2], .2, .8)); lay(c, dark, .7*ramp(f, -2, -7)); lay(c, dark, .6*ramp(n[:, 2], -.35, -.8)); return c
    b.add('Tied top', fn, (-w[0]-95, m-255, zc-125), (w[0]+95, m+280, zc+58), 2.5, paint, .2, 0., 'hips', 3200, 1.05)
    if not sleeves: return
    f = 330.
    for _ in range(80): f -= np.clip(ring([np.array([0.]), np.array([f]), np.array([zc])])[0], -4, 30)*.7
    L = []; k = lambda pts, r: L.append((spline([(x, f+g, zc+z) for x, g, z in pts], 34), np.interp(np.linspace(0, 1, 34), np.linspace(0, 1, len(r)), r)))
    k([(-86, 2, 22), (-46, 26, 12), (0, 36, 2), (26, 30, -20), (34, 20, -90), (44, 16, -170), (40, 14, -232)], (30, 32, 26, 32, 40, 44, 40)); k([(86, 2, 22), (46, 26, 10), (4, 42, -4), (-22, 32, -26), (-36, 22, -96), (-48, 18, -168), (-52, 16, -214)], (30, 32, 26, 32, 40, 44, 40)); k([(-30, 44, 10), (0, 58, 0), (30, 44, -12)], (22, 32, 22)); b.rope('Tied sleeves', L, col, .2, 0., 'hips', 1500, 1.1, sides=20, flat=.55, ridge=.11)


def apron(b, top, col='E6E0D2', low=560, strap=True, high=1340, pocket=True, p=None, pattern=None, edging=None):
    """A bib apron over whatever is worn."""
    c0 = lin(col); dark, light = shade(col); L = b.real(low); H = b.real(high); g0 = lambda P: top.plain((P[0], P[1], np.maximum(P[2], b.crotch+30 if b.belly is None else b.belly[0][2]-20))); sw = b.hips(12, 26)[1]
    if getattr(top, 'skirt', None) and top.hem < 900: g0 = top.plain          # hangs on the skirt under it
    def g(P): Q = (P[0], P[1], np.maximum(P[2], b.crotch+40)); return su(su(g0(P), si(loft(Q, b.hips(30, 46)[0], 2.8), P[2]-b.belt-20, 60), 70), p.leg((np.clip(P[0], -p.side*.92, p.side*.92), P[1], P[2]))-3 if hasattr(p, 'leg') else 99., 30) if p else g0(P)
    def edge(P): zf = b.flat(P[2]); a = b.flatx(np.abs(P[0])); return np.maximum(a-np.interp(zf, (low, 1000, 1060, 1200, high), (max(236, sw*1.2), max(232, sw*1.2), 220, 134, 92)), np.maximum(L-P[2], P[2]-H))
    def fn(P): o = P[1]-b.centre(P[2]); w = 3*np.sin(P[0]*.05+P[2]*.006)*ramp(P[2], b.belt, L); return si(np.where(o > -34, np.abs(g(P)-7-w-10*ramp(P[2], b.belt-60, L))-2.4, 60.), edge(P), 1.5)*.9
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); pattern and pattern(c, P, b); edging and lay(c, lin(edging), ramp(edge(P)+11, -1, 1)); lay(c, dark, .45*ramp(np.sin(P[0]*.05+P[2]*.006), -.3, -1)*ramp(P[2], b.belt, L)); lay(c, dark*.6, .7*ln(edge(P)+8, 1.3)); lay(c, dark*.6, .8*ln(box((P[0], P[0]*0, P[2]-b.real(930)), (0, 0, 0), (95, 9, 62), 8), 1.6)) if pocket else None; return c
    w = b.ring(b.belt)[0]+60; b.add('Apron', fn, (-w-50, b.cp[1]-30, L-4), (w+50, b.cp[1]+330, H+4), 2.4, paint, .2, 0., 'coat', 3000, 1.1); r = lambda P: g(P)-6; b.add('Apron strings', lambda P: si(np.abs(r(P))-3, np.abs(P[2]-b.real(1050))-9, 2), (-w-20, b.cp[1]-230, b.real(1035)), (w+20, b.cp[1]+260, b.real(1065)), 2.2, col, .2, 0., 'hips', 300, .8)
    if strap: b.add('Apron strap', lambda P: si(np.abs(np.where(np.hypot(P[0], P[1]-b.mid) > b.nr+18, top.plain(P), 40.)-6)-2.6, np.maximum(np.maximum(np.abs(b.flatx(np.abs(P[0]))-80-.06*(b.flat(P[2])-high))-9, b.flat(P[2])-1520), H-14-P[2]), 2), (-120, b.mid-150, H-18), (120, b.mid+260, b.real(1560)), 2.2, col, .2, 0., 'chest', 420, .9)


def rag(b, p, x=-150, col='B8322E', z=925, back=False):
    """A cloth hanging out of a pocket."""
    c0 = lin(col); dark, light = shade(col); f, rz = hers.seat(lambda P: p.waist(P)-8, x, b.real(z)+40, back); a = math.radians(rz); out = np.array([-math.sin(a), math.cos(a)]); side = np.array([math.cos(a), math.sin(a)]); Z = b.real(z)+62
    def uv(P): return (P[0]-x)*side[0]+(P[1]-f)*side[1], (P[0]-x)*out[0]+(P[1]-f)*out[1], np.clip((Z-P[2])/200, 0, 1.2)
    def fn(P): u, w, t = uv(P); fold = 6*t**.7*np.sin(u*.10/(.55+.6*t)+.8); half = 34+34*t**.7; hem = Z-P[2]-(196-.0085*(u+10)**2+7*np.sin(u*.10+1)); return si(np.abs(w-17-15*t-fold)*.75-3, np.maximum(np.abs(u)-half, np.maximum(hem, P[2]-Z)), 3)*.8
    def paint(P, n): u, w, t = uv(P); g = np.sin(u*.13/(.55+.6*t)+.8); c = np.tile(c0, (len(u), 1)); lay(c, dark, .7*ramp(g, -.1, -.85)); lay(c, light, .4*ramp(g, .45, .95)); return c
    b.add('Rag', fn, (x-90, f-90, Z-215), (x+90, f+90, Z+4), 1.7, paint, .2, 0., 'hips', 700, 1.1)


def backpack(b, top, col='3A4A6A', size=(130, 70, 190), z=1270, strap=None):
    c0 = lin(col); dark, light = shade(col); w, d, h = size; f, rz = hers.seat(lambda P: top.plain(P), 0, b.real(z), True); c = (0, f-d+4, b.real(z)); s0 = strap or col
    def fn(P): q = [P[i]-c[i] for i in range(3)]; m = box(q, (0, 0, 0), (w, d, h), 34); pk = box(q, (0, -d-10, -h*.36), (w*.72, 26, h*.42), 18); m = su(m, pk, 6); return m if w < 120 else np.minimum(su(m, box(q, (0, -8, h-14), (w*.92, d*1.02, 34), 28), 5), box((np.abs(q[0]), q[1], q[2]), (w+14, 4, -h*.4), (24, d*.62, h*.36), 18))
    def paint(P, n): q = [P[i]-c[i] for i in range(3)]; k = np.tile(c0, (len(q[0]), 1)); lay(k, light, .35*ramp(n[:, 2], .4, .9)); lay(k, dark*.5, .85*ln(np.hypot(np.maximum(np.abs(q[0])-w*.6, 0)*1., np.maximum(q[2]-h*.35, 0))-h*.45, 2.2)*(q[1] > -d*.75)*0+.85*ln(q[1]+d*.25, 2.2)); lay(k, dark*.5, .8*ln(q[2]+h*.02, 2)*(q[1] < -d*.8)*(np.abs(q[0]) < w*.74)); return k
    b.add('Backpack', fn, (-w-46, c[1]-d-42, c[2]-h-6), (w+46, c[1]+d+8, c[2]+h+26), 3., paint, .25, 0., 'chest', 2200, 1.)
    b.add('Backpack straps', lambda P: si(np.abs(top.plain(P)-7)-5, np.maximum(np.abs(b.flatx(np.abs(P[0]))-108-14*np.exp(-((b.flat(P[2])-1330)/70)**2))-19, np.maximum(b.real(1190)-P[2], P[2]-b.real(1500))), 3), (-190, c[1], b.real(1190)-3), (190, b.mid+260, b.real(1500)+3), 2.4, s0, .25, 0., 'chest', 900, .95)


def sling(b, top, col='6A4630', bag=(95, 34, 75), side=-1, z=905, strap=None, front=0):
    """A bag at the hip on a strap across the body."""
    c0 = lin(col); dark, light = shade(col); w = b.ring(b.real(z))[0]; x = side*(w+30+.30*bag[0]); m = b.cp[1]+front+34; c = np.array([x, m, b.real(z)-20]); a, d, h = bag; cs, sn = np.cos(.62), np.sin(.62)       # turned a little to the front, as it lies on the hip
    def own(P): v, o = P[1]-c[1], (P[0]-c[0])*side; return v*cs-o*sn, o*cs+v*sn, P[2]-c[2]
    def fn(P): q = own(P); k = box(q, (0, 0, 0), (a, d, h), 14); fl = box(q, (0, 5, h*.35), (a+4, d+4, h*.68), 14); return np.minimum(k, fl)
    def paint(P, n): q = own(P); k = np.tile(c0, (len(q[0]), 1)); lay(k, light, .35*ramp(n[:, 2], .4, .9)); lay(k, dark*.5, .85*ln(q[2]+h*.33, 2.4)*(q[1] > 0)); lay(k, lin('D9B25A'), ramp(np.hypot(q[0], q[2]+h*.26), 9, 8)*(q[1] > 0)); return k
    r = max(a, d)+14; b.add('Bag', fn, c-[a*sn+d+16, a+16, h+8], c+[a*sn+d+16, a+16, h+16], 2.2, paint, .4, 0., 'hips', 900, 1.1); zb = c[2]+h*.8; top_ = np.array([-side*(b.nr+38), b.S[2]+20])
    def belt(P): t = (P[2]-zb)/(top_[1]-zb); xx = x*.93+(top_[0]-x*.93)*np.clip(t, 0, 1.1); return si(np.abs(top.plain(P)-6)-3, np.maximum(np.abs((P[0]-xx)*.75)-13, zb-P[2]), 2)
    b.add('Bag strap', belt, (-b.S[0]-60, b.mid-190, zb-4), (b.S[0]+60, b.mid+270, b.real(1510)), 2.4, strap or col, .35, 0., 'torso', 800, .9)
