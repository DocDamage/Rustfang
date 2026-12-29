"""Smaller things people wear or carry: lamps, cards on ribbons, scarves, shoulder straps, turbans, ear defenders."""
import numpy as np
from body import loft, poly
from fit import ln, shade
from frame import lay, lin
from kit import box, cap, ell, ramp, si, spline, ss, su


def headlamp(C, col='2A282D', strap=True, lift=46, th=.92):
    """A lamp on the front of a helmet."""
    p = C.at(np.array(th), np.array(0.), lift); k = C.k
    def fn(P): x, f, z = P[0]-p[0], P[1]-p[1], P[2]-p[2]; return si(np.hypot(x, z)-21*k, np.abs(f)-12, 4)
    def paint(P, n): r = np.hypot(P[0]-p[0], P[2]-p[2]); c = np.tile(lin(col), (len(r), 1)); on = P[1] > p[1]+6; lay(c, lin('B9B6BC'), ramp(r, 18*k, 17*k)*on); lay(c, lin('FFF3C8'), ramp(r, 14*k, 12.5*k)*on); return c
    C.b.add('Lamp', fn, p-[26, 18, 26], p+[26, 18, 26], 1.5, paint, .7, 0., 'head', 260, 1.4)
    if strap:
        from tops import band; band(C, th, col, 7, lift-14, name='Lamp strap', slope=.10, thick=3)


def ear_defenders(C, col='B8322E', bandc='2A282D', lift=20):
    e = C.ear(); k = C.k
    def fn(P): x, f, z = np.abs(P[0])-e[0]-6, P[1]-e[1], P[2]-e[2]; return si(np.hypot(f/1., z/1.25)-26*k, np.abs(x-8)-14, 6)
    C.b.add('Ear defenders', fn, (-e[0]-34, e[1]-34, e[2]-40), (e[0]+34, e[1]+34, e[2]+40), 2., lambda P, n: np.where((np.abs(P[0]) > e[0]+4)[:, None], lin(col), lin(bandc)), .5, 0., 'head', 420, 1.3); a = np.linspace(-1.5, 1.5, 60); r = C.skull(np.abs(a), np.where(a > 0, 1.5, -1.5))+lift; C.b.rope('Defender band', [(np.c_[np.sin(a)*r, np.full(60, e[1]), C.c[2]+np.cos(a)*r], 5.)], bandc, .4, 0., 'head', 260, 1., sides=6)


def goggles(C, up=False, lens='3A4650', frame='2A282D', strap='3A3A40', lift=0.):
    """On the eyes, or pushed up on the forehead or a hat."""
    k = C.k; z0 = C.eye[2]+(0 if not up else 62*k); th = 1.36 if not up else .95; y = C.at(np.array(th), np.array(0.), 8+lift); z0 = y[2] if up else z0; f0 = y[1] if up else C.eye[1]+2
    def fn(P): x, f, z = np.abs(P[0])-31*k, P[1]-f0+.0035*P[0]**2, P[2]-z0; o = np.hypot(x/25, z/20)-1; return si(o*20, np.abs(f-6)-13, 5)
    def paint(P, n): o = np.hypot((np.abs(P[0])-31*k)/25, (P[2]-z0)/20); c = np.tile(lin(frame), (len(o), 1)); lay(c, lin(lens), ramp(o, .80, .74)*(n[:, 1] > .2)); return c
    C.b.add('Goggles', fn, (-64*k, f0-34, z0-26), (64*k, f0+26, z0+26), 1.6, paint, .75, 0., 'head', 520, 1.3)
    from tops import band; band(C, th, strap, 8, 6+lift, name='Goggle strap', slope=.06, thick=3)


def card(b, t, x=88, z=1330, ribbon=None, col='F2EFEA', face='B07A5A', edge='4A5E9A'):
    """An identity card clipped on, or hanging from a ribbon round the neck."""
    if ribbon: x, z = 0, 1255
    def paint(u, v): c = np.tile(lin(col), (len(u), 1)); lay(c, lin(edge), 1.*(v > 14)); lay(c, lin(face), ramp(np.maximum(np.abs(u+0)-7, np.abs(v-2)-8), .5, -.5)); lay(c, lin('8A8890'), 1.*(np.abs(v+13) < 1.4)*(np.abs(u) < 11)); return c
    t.patch('Card', lambda u, v: np.maximum(np.abs(u)-16, np.abs(v)-22), x, z, 2.6, paint, (18, 25), .6, lift=6 if ribbon else 3)
    if ribbon:
        L = []
        for s in (1, -1): zz = np.linspace(z+18, 1520, 50); u = (zz-z-18)/(1520-z-18); xs = s*(3+(np.interp(66, (0, 68), (0, b.nr))+4)*u**1.1); f = t.onto(xs, zz, t.plain); L.append((np.c_[xs, f+5, b.real(zz)], 3.6))
        b.rope('Ribbon', L, ribbon, .3, 0., 'torso', 420, .9, sides=6)


def epaulettes(b, t, col='2A2A3A', bar='E0B040', n=2):
    """Straps on top of the shoulders."""
    c0 = lin(col)
    def uv(P): return b.flatx(np.abs(P[0])), P[1]-b.mid+18
    def fn(P): a, f = uv(P); return si(np.abs(t.plain(P)-5)-3, np.maximum(np.maximum(np.abs(f)-20, np.abs(a-150)-46), b.real(1390)-P[2]), 2)
    def paint(P, n_): a, f = uv(P); c = np.tile(c0, (len(a), 1)); [lay(c, lin(bar), ramp(np.abs(a-174+i*13), 4, 3)) for i in range(n)]; return c
    w = b.S[0]+50; b.add('Shoulder straps', fn, (-w, b.mid-70, b.real(1390)), (w, b.mid+50, b.real(1540)), 2., paint, .35, 0., 'chest', 420, 1.2)


def kerchief(b, t, col='2F7A74', pattern=None, tails=True, size=1.):
    """A silk scarf knotted at the throat."""
    m = b.mid; r = b.nr+7; z0 = b.real(1508); f0 = float(t.onto([0.], [1484.], t.plain)[0]); c0 = lin(col); dark, light = shade(col)
    def fn(P):
        q = np.hypot(P[0], P[1]-m+2); f = 1.6*np.sin(np.arctan2(P[0], P[1]-m)*3+P[2]*.25); ring = np.sqrt(np.maximum(np.abs(P[2]-z0-.10*(m-P[1]))-9*size, 0)**2+(q-r-3)**2)-7*size-f; knot = ell(P, (0, f0+12, z0-20), (15*size, 13*size, 14*size)); d = su(ring, knot, 6)
        if tails: g = np.where(P[1] > m, t.plain(P), 60.); d = np.minimum(d, si(np.abs(g-9)-4, np.minimum.reduce([ell((P[0]-s*(6+.30*(z0-20-P[2])), g*0, P[2]-z0+62*size), (0, 0, 0), (17*size, 40, 46*size)) for s in (1, -1)]), 3))
        return d
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); pattern and pattern(c, P, b); lay(c, light, .35*ramp(n[:, 2], .3, .9)); lay(c, dark, .6*ramp(np.sin(np.arctan2(P[0], P[1]-m)*3+P[2]*.25), -.3, -.95)); return c
    b.add('Kerchief', fn, (-r-22, m-r-22, z0-112*size), (r+22, max(m+r, f0)+90, z0+30), 1.8, paint, .45, 0., 'chest', 1100, 1.2)


def scarf(b, t, col='8A3A3E', pattern=None, tail=1, long=330, size=1.):
    """A thick winter scarf wound round the neck, an end hanging in front."""
    m = b.mid; c0 = lin(col); dark, light = shade(col); z0 = b.real(1512)
    def fn(P):
        q = np.hypot(P[0]/(b.nr+30), (P[1]-m)/(b.nr+30))-1; a = np.arctan2(P[0], P[1]-m); w = np.minimum.reduce([np.hypot(q*(b.nr+30), (P[2]-z0-h-10*np.sin(a+p))*.8)-19*size for h, p in ((-16, .4), (12, 2.6))])-2*np.sin(a*5+P[2]*.12)
        if tail: g = t.plain(P); w = np.minimum(w, si(np.abs(g-13)-7, np.maximum(np.maximum(np.abs(P[0]-tail*46-4*np.sin(P[2]*.02))-34, m+10-P[1]), np.maximum(P[2]-z0, z0-long-P[2])), 6)+1.4*np.sin(P[0]*.4))
        return ss(w, cap(P, (0, m, z0-80), (0, m, z0+90), b.nr+4), 5)
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); pattern and pattern(c, P, b); lay(c, light, .3*ramp(n[:, 2], .3, .9)); lay(c, dark, .5*(np.abs(np.sin(P[0]*.4)) > .9)*(P[2] < z0-60)); lay(c, dark, .6*ramp(n[:, 2], -.4, -.9)); return c
    r = b.nr+66; b.add('Scarf', fn, (-r, m-r, z0-(long+8 if tail else 64)), (r, m+r+110, z0+64), 2.4, paint, .15, 0., 'chest', 2200, 1.1)


def turban(C, col='3A4070', high=34, front=1.10):
    """Cloth wound round the head, crossing in front."""
    c0 = lin(col); dark, light = shade(col); k = C.k; edge = lambda ph: np.interp(np.abs(ph), (0, .5, 1.05, 1.5, 2.1, 3.15), (front, front+.10, 1.45, 2.02, 2.3, 2.36)); wind = lambda th, ph: np.sin((th-.62-.30*np.abs(np.sin(ph*.5))*np.sign(np.cos(ph)))*24+1.2*np.sin(ph))
    def fn(P): r, th, ph = C.around(P); up = 14+high*np.sin(np.clip(th*np.where(th > 1.25, .55, 1.)+np.where(th > 1.25, .5625, 0), 0, 1.75)*1.25)**.7*(1-.25*ramp(np.abs(ph), 1.2, 2.6)); return si(np.maximum((r-C.skull(th, ph)-up-3.2*wind(th, ph))*.8, -14-(r-C.skull(th, ph)-up)), (th-edge(ph))*92*k, 9)
    def paint(P, n): r, th, ph = C.around(P); w = wind(th, ph); c = np.tile(c0, (len(r), 1)); lay(c, light, .35*ramp(n[:, 2], .4, 1)); lay(c, dark, .75*ramp(w, -.55, -1)); return c
    R = 104*k+high+26; C.b.add('Turban', fn, C.c-[R, R+8, 70*k], C.c+[R, R, 112*k+high+20], 2.4, paint, .2, 0., 'head', 4200, 1.2)


def headscarf(b, C, col='4A5A78', pattern=None, low=1455, tight=9, drape=True):
    """A scarf over the hair and round the neck, leaving the face free."""
    c0 = lin(col); dark, light = shade(col); k = C.k; e = C.eye; m = b.mid; face = lambda P: np.hypot(P[0]/(60*k), (P[2]-e[2]+14*k)/(82*k))-1
    def fn(P):
        r, th, ph = C.around(P); d = np.maximum(r-C.skull(np.minimum(th, 1.75), ph)-tight-4, -99); z = P[2]; neck = loft(P, [(b.real(1400), b.nr+92, b.nr+62, m-6, 0), (b.real(1470), b.nr+58, b.nr+40, m-4, 0), (b.real(1530), b.nr+22, b.nr+26, m+8, 0), (e[2]-60*k, 74*k, 86*k, C.c[1]+2, 0), (e[2]-10*k, 80*k, 96*k, C.c[1], 0)], 2.); d = su(np.maximum(d, (e[2]-30*k)-z), np.maximum(neck, z-e[2]), 22); a = np.arctan2(P[0], P[1]-m); fold = 3.2*np.sin(z*.13+2.2*np.sin(a*1.+.6)+a)*ramp(z, e[2]-50*k, e[2]-110*k); d = d-fold; hem = b.real(low)-16*np.cos(a)-z; body = b.body(P)-20; d = np.maximum(su(d, np.maximum(body, z-b.real(1500)), 20), hem)
        return ss(np.maximum(d, -9-d), np.maximum(face(P)*60*k, C.c[1]+30*k-P[1]), 6)
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); pattern and pattern(c, P, b); a = np.arctan2(P[0], P[1]-m); w = np.sin(P[2]*.13+2.2*np.sin(a+.6)+a); lay(c, light, .35*ramp(n[:, 2], .3, .9)); lay(c, dark, .6*ramp(w, -.4, -1)*(P[2] < e[2]-40*k)); return c
    w = b.nr+130; b.add('Head scarf', fn, (-w, m-w-10, b.real(low)-30), (w, m+w+40, C.c[2]+128*k), 2.4, paint, .2, 0., 'throat', 5200, 1.15)


def buttons2(t, zs, x, col, r=8): [t.buttons(zs, col, x=s*x, r=r) for s in (1, -1)]
def backpack_straps(b, t, col='3A3A44', x=96, low=1130, half=17):
    """The straps of a rucksack, in front."""
    c0 = lin(col); d, l = shade(col)
    def fn(P): a = b.flatx(np.abs(P[0])); zf = b.flat(P[2]); far = np.hypot(P[0], P[1]-b.mid) > b.nr+16; g = np.where(far, t.plain(P), 40.); on = P[1] > b.centre(P[2])-60; return si(np.abs(g-9)-5, np.maximum(np.maximum(np.abs(a-x-22*ramp(zf, 1250, low)*1.)-half, np.maximum(low-zf, zf-1530)), np.where(on, -9., 9.)), 4)
    w = b.S[0]+60; b.add('Rucksack straps', fn, (-w, b.mid-140, b.real(low)-8), (w, b.mid+300, b.real(1545)), 2.4, lambda P, n: (lambda c: (lay(c, l, .3*ramp(n[:, 2], .3, .9)), c)[1])(np.tile(c0, (len(P[0]), 1))), .3, 0., 'torso', 1000, 1.1)


def tote(b, t, col='E2D8C4', side=-1, size=(150, 34, 170), z=930, strap=None, base=None, mark=None):
    """A soft bag hanging from the shoulder on two straps."""
    c0 = lin(col); dark, light = shade(col); w, d, h = size; x0 = max(b.ring(b.real(1010))[0], t.trunk if hasattr(t, 'trunk') else 0)+36+d; c = np.array([side*x0, b.centre(b.real(z))-26, b.real(z)]); tp = np.array([side*(b.S[0]*.80), b.mid-14, b.S[2]+44])
    # The mouth hangs between the handle roots. Keep depth local to each
    # sample so extracting the surface in smaller batches gives the same bag.
    def panel(P):
        u, v, q = P[1]-c[1], (P[0]-c[0])*side, P[2]-c[2]
        y = np.clip(q/h, -1, 1)
        x = u/w
        drop = min(18., .14*h)*np.exp(-(x/.36)**2)*ramp(y, .3, 1.)
        pleat = np.exp(-((np.abs(x)-.55+.09*(1-y))/.105)**2)
        depth = d*(1-.22*y+.11*np.cos(4*x)-.19*pleat*ramp(y, -.6, .9))
        return u, v-3*np.sin(q*.03+u*.02), q+drop, depth, pleat
    def fn(P):
        u, v, q, depth, _ = panel(P)
        width = w*(1-.075*np.clip(q/h, -1, 1))
        body = box((u, v, q), (0, 0, 0), (width, depth, h), min(20., d*.64))
        lip = 3.2*ramp(np.abs(q-h+10), 11, 6)
        return body-lip*ramp(np.abs(v), 3, 12)
    def paint(P, n):
        u, v, q, depth, pleat = panel(P)
        k = np.tile(c0, (len(q), 1))
        if base: lay(k, lin(base), ramp(q, -h*.55, -h*.57))
        if mark: lay(k, lin(mark), ramp(np.hypot(u, q+10), w*.42, w*.40))
        lay(k, dark, .48*pleat*ramp(q, -.6*h, .9*h))
        lay(k, light, .38*ramp(n[:, 2], .25, .85))
        lay(k, dark*.45, .8*ln(q-h+19, 2.4))
        lay(k, light, .52*ln(q-h+14, 2.))
        lay(k, dark*.42, ramp(q, h-8, h-2)*ramp(np.abs(v)/depth, .82, .42))
        # Reinforced tabs where the straps meet the canvas.
        tab = np.abs(u)-w*.55
        patch = np.maximum(np.abs(tab)-12, np.abs(q-h+22)-21)
        lay(k, lin(strap or col)*.72, ramp(patch, 2, -1))
        lay(k, light, .55*ln(patch+3, 1.8))
        return k
    b.add('Shoulder bag', fn, c-[1.4*d+12, 1.08*w+10, h+10], c+[1.4*d+12, 1.08*w+10, h+10], 2.6, paint, .25, 0., 'hips', 1100, 1.)
    L = []
    for s in (1, -1):
        p0, p1 = c+[side*d*.48, s*w*.55, h-14], tp+[side*4, s*13, 0]
        k = np.linspace(0, 1, 26)[:, None]
        L.append((p0*(1-k)+p1*k+np.array([side*10, s*10, 0])*np.sin(k*np.pi), 6.5))
    b.rope('Bag straps', L, strap or col, .3, 0., 'chest', 500, 1., sides=6)


def handbag(b, t, col='6A3E2A', side=-1): tote(b, t, col, side, (108, 34, 84), 1010, None)


def headphones(b, C, col='2A2A30', on=False):
    """Round the neck, or on the ears."""
    if on: return ear_defenders(C, col, col, 26)
    m = b.mid; z = b.real(1520); r = b.nr+26; a = np.linspace(-2.2, 2.2, 60)+np.pi; b.rope('Headphone band', [(np.c_[np.sin(a)*r, m-6+np.cos(a)*r, z+6+0*a], 7.)], col, .5, 0., 'chest', 360, 1., sides=6); q = [np.array([s*r*np.sin(.80), m-2+r*np.cos(.80), z-6]) for s in (1, -1)]
    b.add('Headphones', lambda P: np.minimum.reduce([ell(P, p, (24, 24, 32)) for p in q]), (-r-10, m, z-44), (r+10, m+r+30, z+34), 1.9, lambda P, n: np.where((np.abs(P[2]-z+6) < 17)[:, None], lin(col)*2.2+.03, lin(col)), .5, 0., 'chest', 420, 1.2)


def flat_cap(C, col='6A5A4A', pattern=None):
    """A flat cap: a wide soft crown sloping down on to a short peak."""
    from tops import visor
    k = C.k; r = float(C.skull(np.array(1.06), np.array(0.)))+17; z0 = C.c[2]+r*np.cos(1.06); c = (0., C.c[1]-6*k, z0+9*k); c0 = lin(col); dark, light = shade(col); tilt = -.26
    def uv(P): f, z = P[1]-c[1], P[2]-c[2]; return P[0], f*np.cos(tilt)-z*np.sin(tilt)*-1, z*np.cos(tilt)-f*np.sin(tilt)
    def fn(P): x, f, z = uv(P); top = ell((x, f, z), (0, 8*k, 2*k), (101*k, 122*k, 52*k)); rr, th, ph = C.around(P); low = np.maximum((rr-C.skull(th, ph)-15), z-10); d = su(si(top, -z-12*k, 12), si(low, -z-30*k, 4), 24); return np.maximum(d, -(rr-C.skull(th, ph)-4))*.85
    def paint(P, n): x, f, z = uv(P); q = np.tile(c0, (len(x), 1)); pattern and lay(q, c0*.5, .55*np.maximum(ramp(np.abs((x/22 % 1)-.5), .40, .46), ramp(np.abs((f/22 % 1)-.5), .40, .46))); lay(q, light, .3*ramp(n[:, 2], .5, 1)); lay(q, dark*.6, .6*ln(x, 1.)*(z > 0)); return q
    C.b.add('Flat cap', fn, (-112*k, c[1]-140*k, c[2]-60*k), (112*k, c[1]+150*k, c[2]+72*k), 2.1, paint, .15, 0., 'head', 1500, 1.2); visor(C, z0-3, col, long=56, wide=70, dip=22)


def beret(C, col='8A2A34', tilt=1):
    """A soft round beret, pulled over to one side."""
    k = C.k; r = float(C.skull(np.array(1.0), np.array(0.)))+12; z0 = C.c[2]+r*np.cos(1.0); c = (-16*k*tilt, C.c[1]-16*k, z0+20*k); c0 = lin(col); light = shade(col)[1]; a, e = .24*tilt, .20
    def uv(P): x, f, z = P[0]-c[0], P[1]-c[1], P[2]-c[2]; x, z = x*np.cos(a)-z*np.sin(a), z*np.cos(a)+x*np.sin(a); f, z = f*np.cos(e)+z*np.sin(e), z*np.cos(e)-f*np.sin(e); return x, f, z
    def fn(P):
        x, f, z = uv(P); q = np.arctan2(x, f); top = ell((x, f, z-3*np.sin(q*3+1)), (0, 0, 6*k), (122*k, 124*k, 42*k)); rr, th, ph = C.around(P); low = np.maximum(rr-C.skull(th, ph)-11, np.abs(z+16*k)-12*k); return np.maximum(su(top, low, 10), -(rr-C.skull(th, ph)-4))*.85
    def paint(P, n): x, f, z = uv(P); q = np.tile(c0, (len(x), 1)); lay(q, light, .3*ramp(n[:, 2], .5, 1)); lay(q, c0*.45, .7*ln(z+10*k, 2)); lay(q, c0*.6, .4*ramp(np.sin(np.arctan2(x, f)*9)*ramp(z, 8, -6), .5, 1)); return q
    C.b.add('Beret', fn, (-150*k, c[1]-150*k, c[2]-70*k), (150*k, c[1]+150*k, c[2]+90*k), 2.1, paint, .12, 0., 'head', 1500, 1.2); p = np.array([c[0]-8*k*tilt, c[1]-6*k, c[2]+50*k]); C.b.add('Beret stalk', lambda P: ell(P, p, (4, 4, 9)), p-11, p+11, 1.2, col, .2, 0., 'head', 40, 1.)


def heels(b, col='2A282D', kind='pump', high=62):
    """A pointed court shoe on a slim heel, with the foot arching down into it."""
    k = b.foot()*.93; X, F = b.F[0]+6, b.F[1]+2; kz = k/1.02; ca, sa = np.cos(np.radians(-14)), np.sin(np.radians(-14)); c0 = lin(col); dark, light = shade(col)
    def his(P): x, f = (np.abs(P[0])-X)/k, (np.asarray(P[1])-F)/k; return x*ca+f*sa, -x*sa+f*ca, np.asarray(P[2])/kz
    def foot(q):
        u, v, z = q; heel = cap((u, v, z), (0, -4, 100), (0, -24, 74), 28, 27); arch = cap((u*.80, v, z), (0, 2, 84), (0, 78, 30), 26, 20); return su(heel, arch, 20)
    def shoe(q):
        u, v, z = q; t = np.clip((v-60)/90, 0, 1); toe = ell((u, v, z), (0, 88, 20), (35-8*t, 64, 19)); return su(foot(q), toe, 14)-3.4
    top = lambda v: np.interp(v, (-60, -30, 0, 40, 72, 84, 96), (98, 88, 68, 50, 40, 60, 200))
    def fn(P):
        q = his(P); u, v, z = q; s = si(shoe(q), z-top(v), 2.5); under = np.interp(v, (-60, -10, 70, 90), (54, 50, 9, 5)); s = si(s, under-z, 3); w = 9+7*np.clip(z/58, 0, 1)**1.6; stem = si(np.hypot(u, v+36+.06*z)-w, np.maximum(z-66, 1-z), 2); return su(s, stem, 9)
    def paint(P, n): u, v, z = his(P); c = np.tile(c0, (len(u), 1)); lay(c, light, .4*ramp(n[:, 2], .3, .9)); lay(c, dark*.6, .8*ramp(z, 5, 2)); lay(c, dark*.7, .6*ln(z-top(v)+3, 1.2)*(v < 90)); return c
    e = 170*k; b.add('Heels', fn, (-X-e, F-90*k, -2), (X+e, F+175*k, 108*kz), 2., paint, .75, 0., 'shin', 1500, 1.2); S = b.tones
    def skin(P, n): c = np.tile(S[0], (len(P[0]), 1)); lay(c, S[2], .25*ramp(n[:, 2], 0, -.5)); getattr(b, 'legpaint', None) and b.legpaint(c, P); return c
    b.add('Feet', lambda P: si(foot(his(P)), np.asarray(P[2])-104*kz, 4), (-X-e, F-90*k, 16), (X+e, F+130*k, 110*kz), 2.2, skin, .32, 0., 'shin', 700, 1.)


def umbrella_none(): pass


def keys(b, p, x=-100, col='D9B25A', z=None):
    """A bunch of keys hanging from the belt."""
    z0 = (z or p.belt)-16; f = 330.
    for _ in range(80): f -= np.clip(p.waist([np.array([x*1.]), np.array([f]), np.array([z0])])[0], -4, 30)*.7
    t = np.linspace(0, 2*np.pi, 26); L = [(np.c_[x+17*np.sin(t), f+12+0*t, z0-18+17*np.cos(t)], 2.6)]
    for i, q in enumerate((-.5, -.12, .3)): d = np.array([np.sin(q), .1, -np.cos(q)]); a = np.array([x+10*np.sin(q*2), f+14+i*3, z0-34]); L.append((np.array([a+d*k for k in (0, 14, 28, 42, 54)]), np.array([8., 8., 3.6, 3.6, 5.])))
    b.rope('Keys', L, col, .6, 1., 'hips', 320, 1., sides=6)


def whistle(b, t, col='2A282D', ribbon='2A282D'): card(b, t, ribbon=ribbon, col=col, face=col, edge='C9C7CC')
def medal(b, t, x=88, z=1360, col='E0B040', ribbon='A83238'): t.patch('Medal ribbon', lambda u, v: np.maximum(np.abs(u)-9, np.abs(v-14)-14), x, z, 2.4, ribbon, (12, 32)); t.patch('Medal', lambda u, v: np.hypot(u, v+10)-12, x, z, 4, col, (15, 26), .7, 1.)


class Flat:
    def __init__(s, u, v): s.on = (u, v)
def bandana(C, col='4E74B0', pattern=None, knot='back', low=1.04):
    """A square of cloth tied over the hair."""
    from tops import crown
    crown(C, 15, lambda ph: np.interp(np.abs(ph), (0, .8, 1.5, 2.2, 3.15), (low, low+.10, low+.42, low+.66, low+.72)), 2, 'Bandana', col, .15, (lambda c, th, ph: (pattern and pattern(c, th, ph), lay(c, lin('E8E4E0'), .7*(np.hypot((ph*7) % 1-.5, (th*7) % 1-.5) < .16)))) if pattern is None else lambda c, th, ph: pattern(c, None, Flat(ph*100, th*100)), seams=False)
    p = C.at(np.array(low+.62 if knot == 'back' else low-.12), np.array(3.12 if knot == 'back' else 0.), 18); s = -1 if knot == 'back' else 1
    C.b.add('Bandana knot', lambda P: np.minimum(ell(P, p, (11, 10, 10)), np.minimum(*[ell(((P[0]-p[0])*.8+k*(P[2]-p[2]+(18 if s < 0 else -12))*.5, P[1]-p[1]-s*4, P[2]-p[2]+(24 if s < 0 else -14)), (0, 0, 0), (10, 5, 26 if s < 0 else 20)) for k in (1, -1)])), p-[44, 24, 60], p+[44, 24, 44], 1.8, col, .15, 0., 'head', 300, 1.1)


def stethoscope(b, t, col='2E3440'):
    """Hung round the neck, both ends on the chest."""
    a = np.linspace(-1.9, 1.9, 40)+np.pi; r = b.nr+22; m = b.mid; L = [(np.c_[np.sin(a)*r, m-4+np.cos(a)*r, b.real(1506)+0*a], 4.2)]; p = L[0][0]
    for e, (x1, z1) in zip((p[0], p[-1]), ((76, 1330), (-84, 1290))):
        s = np.sign(e[0]); x1 = abs(x1)*s; zz = np.linspace(1492, z1, 34); xs = np.interp(zz, (z1, 1430, 1492), (x1, s*88, e[0]*.92)); f = t.onto(xs, zz, t.plain); q = np.c_[xs, f+9, b.real(zz)]; L.append((np.vstack([e, q]), 4.2)); end = q[-1]
    b.rope('Stethoscope', L, col, .5, 0., 'chest', 700, 1., sides=6); b.add('Stethoscope end', lambda P: ell(P, end, (15, 7, 15)), end-[18, 10, 18], end+[18, 10, 18], 1.3, 'C2C4CA', .8, 1., 'torso', 140, 1.1)


def drawstring(b, p, col='E8E4E0'):
    z = p.belt-20; f = 330.
    for _ in range(80): f -= np.clip(p.waist([np.array([0.]), np.array([f]), np.array([z])])[0], -4, 30)*.7
    b.rope('Drawstring', [(spline(np.array([[0, f+6, z], [s*14, f+12, z+8], [s*24, f+11, z-6], [s*6, f+10, z-10], [s*12, f+12, z-60]], float), 24), 2.8) for s in (1, -1)], col, .3, 0., 'hips', 260, 1., sides=6)


def delivery_box(b, t, col='B8C832', tape='C9C9CE', strap=None):
    from wear import backpack; b_ = b
    backpack(b, t, col, (168, 118, 196), 1255, strap or col); f = b.centre(b.real(1255)); z = b.real(1255)


def paper_hat(C, col='EEEAE6', stripe='B8323E'):
    """A folded cook's boat hat."""
    k = C.k; z0 = C.c[2]+40*k; m = C.c[1]
    def fn(P): x, f, z = P[0], P[1]-m, P[2]-z0-.10*np.abs(P[1]-m); w = np.interp(z, (0, 84), (88, 12))*k; return si(si(np.sqrt((x/w)**2+(f/(104*k+.10*z))**2)*w-w, np.abs(z-34)-34, 5)*.8, 99*(z*0)-99, 1)
    C.b.add('Paper hat', fn, (-90*k, m-125*k, z0-8), (90*k, m+125*k, z0+94), 2.2, lambda P, n: (lambda c: (lay(c, lin(stripe), ramp(np.abs(P[2]-z0-.10*np.abs(P[1]-m)-14), 6, 5)), c)[1])(np.tile(lin(col), (len(P[0]), 1))), .2, 0., 'head', 900, 1.2)


def head_wrap(C, col='3E5E9A', pattern=None):
    """Cloth wound up high round the hair."""
    turban(C, col, 52, 1.27)
def bow_band(C, col='D8A028'): from tops import band; band(C, .92, col, 20, 16, name='Hair band'); p = C.at(np.array(.86), np.array(0.), 24); C.b.add('Band knot', lambda P: np.minimum(ell(P, p, (11, 9, 13)), np.minimum(ell((P[0]-p[0]-15, P[1]-p[1], P[2]-p[2]-7), (0, 0, 0), (13, 7, 9)), ell((P[0]-p[0]+15, P[1]-p[1], P[2]-p[2]-7), (0, 0, 0), (13, 7, 9)))), p-[34, 14, 20], p+[34, 14, 26], 1.6, col, .15, 0., 'head', 240, 1.1)


def camera(b, t, col='26262A', z=1230, strap='26262A'):
    f = float(t.onto([0.], [z], t.plain)[0]); zc = b.real(z)
    def fn(P): q = (P[0], P[1]-f-22, P[2]-zc); return np.minimum(np.minimum(box(q, (0, 0, 0), (44, 16, 27), 6), box(q, (0, 0, 30), (15, 13, 10), 4)), si(np.hypot(q[0], q[2])-21, np.abs(q[1]-26)-20, 3))
    b.add('Camera', fn, (-50, f, zc-34), (50, f+76, zc+46), 1.6, lambda P, n: (lambda c: (lay(c, lin('9EB4C6'), ramp(np.hypot(P[0], P[2]-zc), 15, 14)*(P[1] > f+60)), lay(c, lin('8A8A90'), .8*ln(np.hypot(P[0], P[2]-zc)-17, 1.4)*(P[1] > f+60)), c)[2])(np.tile(lin(col), (len(P[0]), 1))), .5, .2, 'torso', 700, 1.3); L = []
    for s in (1, -1): zz = np.linspace(z+14, 1520, 50); u = (zz-z-14)/(1506-z); xs = s*(42+(np.interp(66, (0, 68), (0, b.nr))-36)*u); L.append((np.c_[xs, t.onto(xs, zz, t.plain)+6, b.real(zz)], 5.))
    b.rope('Camera strap', L, strap, .3, 0., 'torso', 420, .9, sides=6)


def instrument(b, t, col='3A3438', trim='C9A050', z=1210, tilt=0.):
    """A case for a guitar or a horn, on the back."""
    f = b.centre(b.real(z))
    from wear import hers; f, _ = hers.seat(lambda P: t.plain(P), 0, b.real(z), True); y = f-46; zc = b.real(z); c0 = lin(col); light = shade(col)[1]
    def edge(P): x = P[0]*np.cos(tilt)+(P[2]-zc)*np.sin(tilt); q = P[2]-zc; r = lambda c, w, h: (np.sqrt((x/w)**2+((q-c)/h)**2)-1)*min(w, h); return su(su(r(-150, 128, 126), r(20, 98, 104), 60), np.maximum(np.abs(x)-44-.04*(q-150), np.abs(q-190)-170), 60)
    b.add('Instrument case', lambda P: si(edge(P), np.abs(P[1]-y)-44, 20), (-180, y-50, zc-290), (180, y+50, zc+375), 3., lambda P, n: (lambda c: (lay(c, light, .35*ramp(n[:, 2], .3, .9)), lay(c, lin(trim), .9*ln(P[1]-y, 3)), c)[2])(np.tile(c0, (len(P[0]), 1))), .4, 0., 'chest', 1800, 1.); backpack_straps(b, t, col)


def wallet_chain(b, p, x=-110, col='C9C7CC'):
    z0 = p.belt-14; L = []; u = np.linspace(0, 1, 90); xs = x-60*u*np.sign(-x); zz = z0-150*np.sin(np.pi*u)**.8-10*u; f = np.full(90, 330.)
    for _ in range(90): f = np.maximum(f-np.clip(p.front([xs, f, zz]), -4, 30)*.7, b.centre(zz)+4)
    b.rope('Wallet chain', [(np.c_[xs, f+5, zz], 3.+1.4*np.sin(np.arange(90)*1.3))], col, .7, 1., 'hips', 420, .9, sides=6)


def barefeet(b, sole=None, strap=None, kind='slide', sock=None, thick=13):
    """Bare feet, on the ground or in sandals: 'slide' has one broad strap, 'thong' two thin ones, 'strappy' three and one round the ankle."""
    k = b.foot()*.93; X, F = b.F[0]+6, b.F[1]+2; kz = k/1.02; ca, sa = np.cos(np.radians(-14)), np.sin(np.radians(-14)); S = b.tones; up = thick if sole else 0
    def his(P): x, f = (np.abs(P[0])-X)/k, (np.asarray(P[1])-F)/k; z = np.asarray(P[2])/kz; return x*ca+f*sa, -x*sa+f*ca, np.where(z < 90, (z-up)*90/(90-up), z)
    TOES = ((-19, 122, 11.5, 15), (-3, 122, 8.5, 13), (9, 115, 8, 12), (20, 105, 7.5, 12), (29, 94, 7, 11))
    def foot(q):
        u, v, z = q; heel = cap((u, v, z), (0, -4, 100), (0, -30, 27), 28, 26); arch = cap((u*.70, v, z*1.05), (0, 4, 80), (0, 92, 17), 25, 15); d = su(heel, arch, 22)
        return si(su(d, np.minimum.reduce([ell(q, (x, y, 11), (r, l, 9.5)) for x, y, r, l in TOES]), 5), 1-z, 4)
    def fn(P): return si(foot(his(P)), np.asarray(P[2])-104*kz, 4)
    def skin(P, n):
        q = his(P); u, v, z = q; c = np.tile(S[0] if sock is None else lin(sock), (len(u), 1)); lay(c, S[2] if sock is None else lin(sock)*.6, .35*ramp(z, 8, 2))
        if sock is None: nail = np.minimum.reduce([np.hypot((u-x)/(r*.62), (v-y-l*.45)/(l*.36))-1 for x, y, r, l in TOES]); lay(c, S[1]*1.15+.05, .6*ramp(nail, .1, -.1)*(n[:, 2] > .3)); getattr(b, 'legpaint', None) and b.legpaint(c, P)
        return c
    e = 175*k; b.add('Feet', fn, (-X-e, F-90*k, -1), (X+e, F+165*k, 110*kz), 1.9, skin, .32, 0., 'shin', 1500, 1.2)
    if not sole: return
    def bed(P): u, v, z = his(P); t = np.clip((v+30)/110, 0, 1); w = 31+9*t-14*np.clip((v-100)/40, 0, 1)**2; o = np.maximum(np.abs(u-1)-w, np.maximum(v-140, -66-v)); r = np.hypot(np.maximum(np.abs(u-1)-w+16, 0), np.maximum(np.maximum(v-122, -48-v), 0))-16; return si(np.maximum(o, r), np.abs(np.asarray(P[2])/kz-up/2)-up/2, 3)
    b.add('Sandal soles', bed, (-X-e, F-90*k, -2), (X+e, F+165*k, up*kz+4), 2., sole, .25, 0., 'shin', 500, 1.); on = {'slide': lambda u, v, z: np.abs(v-62-.10*np.abs(u))-24, 'thong': lambda u, v, z: np.maximum(np.abs(np.abs(u+8)-(100-v)*.52)-5, np.maximum(v-106, 22-v)), 'strappy': lambda u, v, z: np.minimum(np.abs(v-78)-7, np.minimum(np.abs(v-44)-6, np.maximum(np.abs(z-84-.2*v)-6, v-60)))}[kind]
    b.add('Sandal straps', lambda P: (lambda q: si(foot(q)-4.5, np.maximum(on(*q), 3-q[2]), 2))(his(P)), (-X-e, F-90*k, 6), (X+e, F+165*k, 112*kz), 1.8, strap or sole, .35, 0., 'shin', 700, 1.2)
def sandals(b, col='6A4630', sock='E8E4DE', kind=None): barefeet(b, col, col, kind or ('slide' if sock else 'thong'), sock)


def skates(b, col, wheel='E0702A', lace='EEEAE4', tall=230, lift=40):
    """Laced boots on four wheels each."""
    from wear import shoes
    shoes(b, 'boot', col, '3A383E', lace, tall=tall, lift=lift); k = b.foot(); X, F = b.F[0]+8, b.F[1]+2; ca, sa = np.cos(np.radians(-20)), np.sin(np.radians(-20))
    def his(P): x, f = (np.abs(P[0])-X)/k, (np.asarray(P[1])-F)/k; return x*ca+f*sa, -x*sa+f*ca, np.asarray(P[2])
    def fn(P): u, v, z = his(P); y = np.minimum(np.abs(v+34), np.abs(v-76)); w = si(np.hypot(y, z-21)-21, np.abs(np.abs(u)-29)-12, 4); return np.minimum(w, np.minimum(si(np.hypot(y, z-21)-5, np.abs(u)-36, 1), box((u, v-21, z-36), (0, 0, 0), (13, 66, 7), 3)))
    def paint(P, n): u, v, z = his(P); y = np.minimum(np.abs(v+34), np.abs(v-76)); r = np.hypot(y, z-21); c = np.tile(lin('A8A6AC'), (len(u), 1)); lay(c, lin(wheel), 1.*(np.abs(u) > 15)*(r < 24)); lay(c, lin('E8E4E0'), ramp(r, 9, 7.5)*(np.abs(u) > 38)); return c
    e = 170*k; b.add('Wheels', fn, (-X-e, F-90*k, -1), (X+e, F+150*k, 48), 2., paint, .55, 0., 'shin', 1500, 1.1)


def sprayer(b, t, col='E0B820', base='2A2A2E'):
    """A tank on the back with a harness and a hose."""
    from wear import hers
    backpack_straps(b, t, base, high=None) if 0 else backpack_straps(b, t, base); f, _ = hers.seat(lambda P: t.plain(P), 0, b.real(1290), True); c = (0., f-92, b.real(1262)); h = 142
    def fn(P): x, y, z = (P[i]-c[i] for i in range(3)); r = np.hypot(x, y); tank = si(r-84, np.abs(z)-h, 26); frame = np.minimum(si(r-89, np.abs(z+h-14)-26, 5), box((x, y-80, z), (0, 0, 0), (60, 10, h+16), 5)); return np.minimum(np.minimum(tank, frame), np.minimum(si(r-24, np.abs(z-h-10)-14, 4), si(np.abs(r-34)-5, np.abs(z-h-16)-5, 2)))
    def paint(P, n): x, y, z = (P[i]-c[i] for i in range(3)); q = np.tile(lin(col), (len(x), 1)); lay(q, lin(base), 1.*((z < -h+38) | (z > h-1) | (y > 69))); lay(q, lin(col)*.5, .7*ln(np.hypot(x, z-20)-26, 1.5)*(y < -40)); return q
    b.add('Tank', fn, (-96, c[1]-96, c[2]-h-28), (96, c[1]+96, c[2]+h+36), 2.4, paint, .5, 0., 'chest', 1600, 1.); p = np.array([[40, c[1]-10, c[2]+h+4], [104, c[1]-6, c[2]+h-10], [138, c[1]+6, c[2]+20], [134, c[1]+26, c[2]-h], [80, c[1]+10, c[2]-h-46], [20, c[1]-4, c[2]-h-12]]); b.rope('Hose', [(spline(p, 40), 6.5)], base, .4, 0., 'chest', 320, 1., sides=7)


def respirator(b, t, col='9A3A6A', body='3A383E'):
    """A half mask with two filters, hanging at the collar."""
    z = b.real(1482); f = float(t.onto([0.], [1482.], t.plain)[0])+20
    def fn(P): x, y, w = np.abs(P[0]), P[1]-f, P[2]-z; can = si(np.hypot(y*.9-6+.35*(x-36), w)-25, np.abs(x-40)-13, 5); return np.minimum(su(ell((x, y, w), (0, 2, 0), (30, 26, 30)), can, 6), ell((x, y, w), (0, 26, -8), (13, 10, 13)))
    def paint(P, n): x = np.abs(P[0]); c = np.tile(lin(body), (len(x), 1)); lay(c, lin(col), 1.*(x > 30)); lay(c, lin(col)*.4, .8*ln(x-46, 1.6)); return c
    b.add('Respirator', fn, (-64, f-32, z-36), (64, f+44, z+36), 1.8, paint, .4, 0., 'torso', 800, 1.2)
def dust_mask(b, t, col='ECE8E4'): z = b.real(1482); f = float(t.onto([0.], [1482.], t.plain)[0]); b.add('Dust mask', lambda P: ell((P[0], P[1]-f, P[2]-z), (0, 8, 0), (44, 24, 30)), (-48, f-20, z-34), (48, f+36, z+34), 1.8, lambda P, n: np.where((np.abs(P[2]-z) < 1.6)[:, None], lin(col)*.6, lin(col)), .15, 0., 'torso', 300, 1.1)


def pillbox(C, col='7E2A34', trim='D9A93A'):
    from tops import kepi; kepi(C, col, trim)


def bucket(C, col='D8C8A4', ribbon=None, high=52): from tops import brimmed; brimmed(C, col, ribbon, 46, high, -30, 0, name='Bucket hat')
def shades_up(C, col='2A2A30'): goggles(C, True, '34343C', col, col, 12)
def flower(C, col='B8242E', ph=1.35, th=1.15):
    p = C.at(np.array(th), np.array(ph), 26); R = np.random.default_rng(3); L = []
    for i in range(34): q = R.normal(0, 1, 3); q /= np.linalg.norm(q); L.append((ell_leaf(p, q*20, 13), 1.))
    C.b.add('Flower', lambda P: np.minimum.reduce([ell(P, a, (13, 13, 13)) for a, _ in L]), p-44, p+44, 1.8, lambda P, n: (lambda r: lin(col)*(.35+.9*np.clip(r/34, 0, 1))[:, None])(np.sqrt(sum((P[i]-p[i])**2 for i in range(3)))), .25, 0., 'head', 420, 1.1)
def ell_leaf(p, q, r): return p+q


def necklace(b, col='E0B040', beads=7, z=1420):
    from wear import chain; chain(b, col, z, 8. if beads else 3.)


def mane(t, C, col, low=1300, n=60, wave=6., wide=1., tips=None):
    """Long loose hair down the back, lying on whatever is worn."""
    b = t.b; R = np.random.default_rng(b.seed+3); c0, c1 = lin(col), lin(tips or col); dark = c0*.5; zl = b.real(low); L = []; layer = [(1., 6.), (.93, 17.)]
    for j, (sc, out) in enumerate(layer):
        for i in range(n//(1+j)):
            ph = np.pi+(i/(n//(1+j)-1)-.5)*2.5*sc+R.normal(0, .03); th = R.uniform(1.0, 1.5); p0 = C.at(np.array(th), np.array(ph), 13+out*.4); zs = np.linspace(p0[2]-50, zl+R.uniform(-26, 34)+30*abs(np.sin(ph)), 16); u = np.linspace(0, 1, 16); half = np.interp(b.flat(zs), (low, 1420, 1500, 1600), (132, 140, 104, 84))*wide; x = np.sin(ph)/np.sin(1.25)*half*(1-.12*u**3); f = np.full(16, -330.)
            for _ in range(60): f = np.minimum(f+np.clip(t.plain([x, f, zs]), -4, 30)*.7, b.centre(zs)-6)
            skull = np.array([C.at(np.array(1.75), np.array(ph), 12)[1]]*16); f = np.where(b.flat(zs) > 1500, np.minimum(f, skull+0), f)-out; q = np.vstack([p0, C.at(np.array(min(th+.45, 1.75)), np.array(ph), 15+out*.4), np.c_[x, f, zs]]); q = spline(q, 40); k = np.linspace(0, 1, 40); a0 = R.uniform(0, 6.28); q = q+np.c_[np.sin(k*wave*3+a0), .4*np.cos(k*wave*3+a0), 0*k]*(wave*ramp(k, .15, .6))[:, None]; w = ramp(k, .45, .95)[:, None]; lit = .75+.55*R.uniform(); c = (c0*(1-w)+c1*w)*lit+dark*.2; hi = (np.exp(-((k-.3)/.1)**2)+.6*np.exp(-((k-.7)/.1)**2))[:, None]*.25; L.append((q, 10.5*np.sin(np.pi*np.clip(k*.86+.12, 0, 1))**.5, c*(1-hi)+hi*(c0*.6+.14)))
    b.rope('Long hair', L, col, .4, 0., 'hair', 6500, 1.1, sides=6)


def toque(C, col='ECE9E4', high=150):
    """A tall pleated chef's hat."""
    from tops import band
    k = C.k; zb = C.c[2]+C.skull(np.array(1.12), np.array(0.))*np.cos(1.12); cy = C.c[1]-8*k; c0 = lin(col); r0 = 97*k
    def at(P): z = P[2]-zb; y = P[1]-cy+.10*z; return np.hypot(P[0]*1.06, y*.94), np.arctan2(P[0], y), z
    def fn(P): r, a, z = at(P); u = np.clip(z/high, 0, 1); R = r0*(1+.17*u**1.4)*(1+.022*np.sin(a*24)*ramp(u, .14, .4)); return si(si(r-R, z-high-4*np.sin(a*3), 26), -z-26, 6)*.9
    def paint(P, n): r, a, z = at(P); c = np.tile(c0, (len(r), 1)); lay(c, c0*.5, .55*ramp(np.sin(a*24), -.2, -1.)*ramp(z, high*.18, high*.34)); lay(c, c0*.45, .7*ln(z-high*.2, 1.6)); return c
    C.b.add('Chef hat', fn, (-r0*1.4, cy-r0*1.5-high*.12, zb-30), (r0*1.4, cy+r0*1.4, zb+high+12), 2.2, paint, .15, 0., 'head', 2600, 1.1)


def posy(b, t, x, z, cols=('F0ECE6', 'E0B428'), n=9, r=11, leaf='4A6A3A'):
    """A small bunch of flowers standing in a pocket."""
    f = float(t.onto([x], [z], t.plain)[0]); zc = b.real(z); R = np.random.default_rng(int(abs(x)*7+z)); at = np.c_[x+R.uniform(-30, 30, n), f+R.uniform(10, 26, n), zc+R.uniform(0, 46, n)]; at[0] = x, f+18, zc+30; C0 = np.array([lin(cols[i % len(cols)]) for i in range(n)])
    def fn(P): return np.minimum.reduce([np.sqrt(sum((P[k]-p[k])**2 for k in range(3)))-r*(.85+.15*np.cos(5*np.arctan2(P[2]-p[2], P[0]-p[0]))) for p in at])
    def paint(P, n_): d = np.array([sum((P[k]-p[k])**2 for k in range(3)) for p in at]); i = d.argmin(0); q = np.sqrt(d.min(0)); return C0[i]*(.55+.5*np.clip(q/r, 0, 1))[:, None]
    lo, hi = at.min(0)-r-3, at.max(0)+r+3; b.add('Flowers %d' % x, fn, tuple(lo), tuple(hi), 1.8, paint, .25, 0., 'coat', 700, 1.1)
    b.rope('Stems %d' % x, [(np.linspace([x+(p[0]-x)*.4, f+6, zc-30], p, 6), 2.4) for p in at], leaf, .25, 0., 'coat', 200, .9, sides=5)


def cook_buttons(t, col='2A282D', w=40): buttons2(t, [1400, 1330, 1260, 1190], w, col, 8)


def weld_mask(C, col='34323A', strap='26242A'):
    """A welder's mask pushed up, open side to the front."""
    from tops import band
    k = C.k; c = (0., C.c[1]+34*k, C.c[2]+92*k); c0 = lin(col); dark, light = shade(col); R = (98*k, 96*k, 104*k)
    def fn(P): o = ell(P, c, R); f, z = P[1]-c[1], P[2]-c[2]; return si(np.abs(o)-3.2, np.maximum(f-.32*z-30*k, -z-42*k), 3)*.8
    def paint(P, n): o = ell(P, c, R); q = np.tile(c0, (len(o), 1)); lay(q, light, .3*ramp(n[:, 2], .4, 1)); lay(q, dark*.5, .8*ramp(o, 0, -2)); return q
    C.b.add('Welding mask', fn, tuple(c[i]-R[i]-6 for i in range(3)), tuple(c[i]+R[i]+6 for i in range(3)), 2.2, paint, .4, 0., 'head', 1100, 1.1); band(C, 1.0, strap, 11, 14, name='Mask band')


def _brow(C):
    k = C.k; zb = C.c[2]+float(C.skull(np.array(1.12), np.array(0.)))*np.cos(1.12); cy = C.c[1]-8*k
    def at(P): z = P[2]-zb; y = P[1]-cy; return np.hypot(P[0]*1.10, y*.93), np.arctan2(P[0], y), z-.16*(y-90*k)*-1*0-.13*(y-90*k)
    return k, zb, cy, at
def field_cap(C, col='A08A62', pattern=None, badge=None):
    """A soldier's soft cap: straight sides, a flat top and a short peak."""
    from tops import visor
    k, zb, cy, at = _brow(C); c0 = lin(col); dark, light = shade(col); r0 = 103*k; b = C.b
    def fn(P): r, a, z = at(P); return np.maximum(si(r-r0-3*np.sin(a*2)*ramp(z, 10, 60)*0, z-68*k, 9), -z-6)*.9
    def paint(P, n): r, a, z = at(P); c = np.tile(c0, (len(r), 1)); pattern and pattern(c, P, b); k_ = c.copy(); lay(c, k_*.45, .75*ln(z-20*k, 1.4)); lay(c, k_*.45, .7*ln(z-58*k, 1.4)); lay(c, k_*1.35, .3*ramp(n[:, 2], .5, 1)); badge and lay(c, lin(badge), ramp(np.hypot(P[0], z-38*k), 11, 10)*(P[1] > cy)); return c
    b.add('Field cap', fn, (-r0-8, cy-r0*1.2, zb-46*k), (r0+8, cy+r0*1.2, zb+92*k), 2.1, paint, .15, 0., 'head', 1300, 1.2); visor(C, zb+4, col, long=66, wide=74, dip=18, lift=24)
def side_cap(C, col='4A4E34', trim=None, badge='E0A93A'): paper_hat(C, col, trim or tuple(lin(col)*.6)); k = C.k; z = C.c[2]+40*k+40; badge and C.b.add('Cap badge', lambda P: ell(P, (40*k, C.c[1]+78*k, z), (9, 9, 9)), (24*k, C.c[1]+60*k, z-14), (56*k, C.c[1]+98*k, z+14), 1.4, badge, .7, 1., 'head', 70, 1.)
def sailor_hat(C, col='EEEBE6', band_=None):
    """A sailor's round white hat with its brim turned up."""
    k, zb, cy, at = _brow(C); r0 = 101*k; c0 = lin(col)
    def fn(P): r, a, z = at(P); brim = si(np.abs(r-r0-7-.10*z)-5, np.abs(z-20*k)-24*k, 5); dome = np.maximum(ell((r, z*0, z), (0, 0, 14*k), (r0-1, 1e3, 52*k)), -z-6); return np.minimum(brim, dome)*.85
    def paint(P, n): r, a, z = at(P); c = np.tile(c0, (len(r), 1)); [lay(c, c0*.55, .6*ln(z-q*k, 1.1)*(r > r0)) for q in (6, 18, 30)]; band_ and lay(c, lin(band_), 1.*(z < 14*k)*(r > r0)); return c
    C.b.add('Sailor hat', fn, (-r0-22, cy-r0*1.3, zb-46*k), (r0+22, cy+r0*1.3, zb+92*k), 2., paint, .2, 0., 'head', 1500, 1.2)


def armour(b, col='8A7A58', pattern=None, hem=1080):
    """A plate carrier with rows of loops and a row of magazine pouches."""
    from cloth import Top
    rows = lambda c, P, b: [lay(c, c*.55, .7*ln((b.flat(P[2]) % 34)-17, 1.6)*(np.abs(P[0]) < 118)*(b.flat(P[2]) < 1400))] and None
    v = Top(b, 'Plate carrier', col, hem=hem, ease=1.2, inner=24, neck='tank', sleeve=None, tuck=False, fold=.25, pattern=lambda c, P, b: (pattern and pattern(c, P, b), rows(c, P, b)) and None); v.make(arms=False)
    for x in (0, 62, -62): v.patch('Pouch %d' % x, lambda u, w: box((u, u*0, w), (0, 0, 0), (27, 9, 46), 7), x, 1150, 24, lin(col)*.85, (30, 50), .2, tris=160)
    return v
def bedroll(b, t, col='6A7040', z=1490):
    """A rolled mat across the top of a rucksack."""
    from wear import hers
    f, _ = hers.seat(lambda P: t.plain(P), 0, b.real(1300), True); c = (0., f-78, b.real(z)); c0 = lin(col)
    def paint(P, n): y, w = P[1]-c[1], P[2]-c[2]; q = np.tile(c0, (len(y), 1)); lay(q, c0*.4, .85*ramp(np.sin((np.hypot(y, w)+np.arctan2(w, y)*2)*.75), .5, .9)*(np.abs(P[0]) > 172)); lay(q, lin('34302C'), 1.*(np.abs(np.abs(P[0])-92) < 9)); return q
    b.add('Bedroll', lambda P: si(np.hypot(P[1]-c[1], P[2]-c[2])-56, np.abs(P[0])-176, 5), (-182, c[1]-62, c[2]-62), (182, c[1]+62, c[2]+62), 2.6, paint, .2, 0., 'chest', 900, 1.)


def poncho(b, col='5A6438', low=560, point=.75, pattern=None, fringe=None, gloss=.15, name='Poncho', seam=1545, over=None):
    """A blanket worn over the shoulders and upper arms, longest in the middle."""
    E = b.run[3]; c0 = lin(col); dark, light = shade(col); m = b.mid; z0 = b.real(low)
    rg = b.ring(b.real(1330)); w0, fr, bk = max(rg[0], b.ring(b.crotch+60)[0])+6, max(rg[2], b.ring(b.belt)[2])+12, min(rg[1], b.ring(b.crotch+60)[1])-8; hang_ = [(b.real(1470), w0*.62, (fr-bk)/2*.80, (fr+bk)/2-6, 0)]+[(b.real(q), w0*(1+.12*u), (fr-bk)/2*(1+.10*u), (fr+bk)/2, 0) for q, u in ((1350, 0), (1200, .3), (1000, .7), (760, 1), (380, 1.3))]
    def fall(P): return z0+point*np.abs(P[0])*(1-.25*ramp(np.abs(P[0]), 200, 420))
    def field(P):
        q, h, _ = b.along(P, 3); a = si(q-b.arm_r(np.clip(h, 60, None))-34, h-E*1.18, 14); t = su(su(b.body((P[0], P[1], np.maximum(P[2], b.belt)))-26, loft(P, hang_, 2.3)-10, 60), a, 120); t = su(t, over.plain(P)-15, 40) if over else t; t = si(t, (P[2]-b.real(1566)+.44*np.sqrt(P[0]**2+400))*.9, 40); g = b.turned(P); return t-5*np.sin(np.radians(g*11)+.004*P[2])*ramp(P[2], b.real(1380), b.real(1050))
    def fn(P): o = field(P); d = si(si(o, fall(P)-P[2], 5), b.flat(P[2])-seam+4, 4); return ss(d, np.maximum(np.hypot(P[0], P[1]-m+3)-b.nr-8, b.real(1522)-P[2]), 4), o
    def paint(P, n):
        c = np.tile(c0, (len(P[0]), 1)); e = P[2]-fall(P); pattern and pattern(c, P, b, e); lay(c, light, .25*ramp(n[:, 2], .3, .8)); lay(c, dark, .5*ramp(np.sin(np.radians(b.turned(P)*11)+.004*P[2]), .55, 1.)*ramp(P[2], b.real(1380), b.real(1050))); lay(c, dark*.5, .7*ln(e-14, 1.4)); return c
    X = b.S[0]+E+120; b.add(name, fn, (-X, m-330, z0-8), (X, m+360, b.real(1590)), 2.5, paint, gloss, 0., 'coat', 11000, 1., wall=5.)
    if fringe:
        R = np.random.default_rng(b.seed); L = []
        for s in (1, -1):
            for u in np.linspace(-X+90, X-90, 74):
                f = 340.*s; P = lambda f: [np.array([u]), np.array([f]), np.array([0.])]; z = float(fall([np.array([u]), None, None])[0])+8
                for _ in range(60): f -= s*np.clip(field([np.array([u]), np.array([f]), np.array([z])])[0], -4, 30)*.7
                if abs(f-m) < 340 and field([np.array([u]), np.array([f]), np.array([z])])[0] < 4: L.append((np.array([[u, f-3*s, z], [u+R.normal(0, 2), f-2*s, z-22], [u+R.normal(0, 5), f-5*s, z-R.uniform(42, 56)]]), np.array([4., 3.4, 1.6])))
        b.rope(name+' fringe', L, fringe, .15, 0., 'coat', 1500, .9, sides=5)
def edge_bands(cols, at=(30, 62, 94), half=6): return lambda c, P, b, e: [lay(c, lin(k), ramp(np.abs(e-a)-half, .8, -.8)*(.55+.45*(np.sin((P[0]+P[1])*.22+i) > -.2))) for i, (a, k) in enumerate(zip(at, cols))] and None


def straps(b, t, col, pattern=None, half=17, low=1035, back='x', x=84, name='Braces', clip='C9A050', deep=3.2, over=None):
    """Two bands over the shoulders, really lying on the clothes: crossed behind ('x'), or a stole that only goes round the neck (None)."""
    c0 = lin(col); dark, light = shade(col); z1 = b.real(1040); body = over or t.plain
    def fn(P):
        Q = (P[0], P[1], np.maximum(P[2], z1)); a = b.flatx(np.abs(P[0])); zf = b.flat(P[2]); on = P[1] > b.centre(Q[2]); g = np.where(np.hypot(P[0], P[1]-b.mid) > b.nr+6, body(Q), 40.)
        front = np.maximum(np.abs(a-np.interp(zf, (1050, 1300, 1520), (x, x-6, x+4)))-half, low-zf); rear = np.maximum(np.abs(a-np.interp(zf, (1050, 1300, 1480, 1540), (92, 6, 78, x+4)))-half, 1040-zf) if back else np.maximum(1478-zf, a-x-half)
        return si(np.abs(g-deep-3)-deep, np.maximum(np.where(on, front, rear), zf-1535), 2)*.9
    def paint(P, n):
        c = np.tile(c0, (len(P[0]), 1)); lay(c, light, .3*ramp(n[:, 2], .3, .8)); a = b.flatx(np.abs(P[0])); zf = b.flat(P[2]); pattern and pattern(c, a-x, zf); clip and lay(c, lin(clip), 1.*(np.abs(zf-low-26) < 8)*(back is not None)); return c
    w = b.S[0]+70; b.add(name, fn, (-w, b.mid-270, b.real(min(low, 1040) if back else low)-6), (w, b.mid+330, b.real(1560)), 2.4, paint, .25, 0., 'torso' if back else 'coat', 3200, 1.1)


def on(b, t):
    """Lets things that hang from trousers hang from the garment over them."""
    from types import SimpleNamespace as N
    def belt_on(col, buckle='CFCDD2', half=16, *rest): from cast.a118_126 import belt_over; belt_over(b, t, col, buckle, 1050, half)
    return N(b=b, waist=t.plain, belt=b.belt, side=b.ring(b.belt)[0]+20, seat=12, belt_on=belt_on)
def cord(b, t, col='E4D6B0', x=60, long=230, z=1062):
    """A rope round the waist, knotted, with two ends hanging."""
    from cast.a118_126 import belt_over
    belt_over(b, t, col, col, z, 9); L = []
    for i, (dx, n) in enumerate(((0, long), (20*np.sign(x), long-46))):
        zs = b.real(np.linspace(z+4, z-n, 14)); xs = np.full(14, x+dx*1.)+4*np.sin(np.arange(14)*.8+i); f = np.maximum.accumulate(t.onto(xs, b.flat(zs), t.plain))+9; q = np.c_[xs, f, zs]; r = np.full(14, 6.); r[-3:] = (10, 12, 7); L.append((q, r))
    b.rope('Cord ends', L, col, .2, 0., 'coat', 900, 1., sides=8); f = float(t.onto([x+8], [z], t.plain)[0]); b.rope('Cord knot', [(np.array([[x-8, f+12, b.real(z)], [x+8, f+18, b.real(z)+3], [x+24, f+12, b.real(z)]]), np.array([11., 14., 11.]))], col, .2, 0., 'coat', 260, 1., sides=8)


def veil(b, C, t, col='2E3050', low=1240, back=-6, band_=None, lift=12, wide=1.):
    """Cloth from the crown of the head down over the shoulders and back."""
    c0 = lin(col); dark, light = shade(col); k = C.k; e = C.eye; m = b.mid; y0 = C.c[1]+back
    def solid(P):
        r, th, ph = C.around(P); d = r-C.skull(np.minimum(th, 1.8), ph)-lift; u = [(b.real(low), 168*wide, 92, m-34, 0), (b.real(1440), 158*wide, 90, m-28, 0), (b.real(1500), 128*wide, 88, m-18, 0), (e[2]-70*k, 98*k*wide, 100*k, C.c[1]-6, 0), (e[2]+10*k, 88*k, 104*k, C.c[1]-2, 0)]
        d = su(np.maximum(d, e[2]-40*k-P[2]), np.maximum(loft(P, u, 2.2), P[2]-e[2]-10*k), 26); a = np.arctan2(P[0], m-P[1]); d = d-6*np.sin(a*7+.5*np.sin(P[2]*.01))*ramp(P[2], e[2]-30*k, b.real(1380)); return su(d, np.maximum(t.plain(P)-10, P[2]-b.real(1530)), 14)
    def fn(P): d = solid(P); f = P[1]-y0-20*ramp(P[2], e[2]+40*k, e[2]+90*k)+26*ramp(P[2], b.real(1520), b.real(1400)); return si(np.maximum(d, -6-d), np.maximum(f, b.real(low)-P[2]-14*np.cos(P[0]*.02)), 4)*.9
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); a = np.arctan2(P[0], m-P[1]); lay(c, light, .3*ramp(n[:, 2], .3, .9)); lay(c, dark, .55*ramp(np.sin(a*7+.5*np.sin(P[2]*.01)), -.3, -1)*ramp(P[2], e[2], b.real(1450))); band_ and lay(c, lin(band_), np.maximum(ramp(P[1]-y0+(-20)*ramp(P[2], e[2]+40*k, e[2]+90*k)+26*ramp(P[2], b.real(1520), b.real(1400)), -12, -8), 0.*P[2])); return c
    w = 300*wide; b.add('Veil', fn, (-w, m-260, b.real(low)-20), (w, y0+70, C.c[2]+140*k), 2.8, paint, .2, 0., 'coat', 5200, 1.2)


def shoulder_pads(b, t, col, stripe=None):
    """The broad shoulders of a football player, under the shirt."""
    c0 = lin(col); dark, light = shade(col); z = b.real(1452); m = b.mid; x = b.S[0]+6; from kit import ell
    def fn(P):
        d = su(ell((np.abs(P[0])-x, P[1]-m, P[2]-z), (0, 0, 0), (92, 104, 62)), np.maximum(t.plain(P)-7, 1395-b.flat(P[2])), 40)
        return np.maximum(np.maximum(d, np.maximum(1392-b.flat(P[2]), b.flat(P[2])-1517)), b.nr+38-np.hypot(P[0], P[1]-m))
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); lay(c, light, .3*ramp(n[:, 2], .3, .9)); lay(c, dark, .5*ln(np.abs(P[0])-x+46, 2)); stripe and lay(c, lin(stripe), 1.*(np.abs(np.abs(P[0])-x-34) < 8)); return c
    b.add('Shoulder pads', fn, (-x-120, m-190, b.real(1385)), (x+120, m+190, b.real(1545)), 2.8, paint, .25, 0., 'torso', 3000, 1.)


def shin_guards(b, p, col, stripe=None, low=110, high=500, thick=13, wide=1., slim=400):
    """Broad pads down the front of the shins, with straps behind."""
    c0 = lin(col); dark, light = shade(col); z0, z1 = b.real(low), b.real(high)
    def mid(P): L = b.leg_line(P[2]); return np.abs(P[0])-L[0], P[1]-L[1]
    def fn(P): u, f = mid(P); l = p.leg(P); a = np.maximum(z0-P[2], P[2]-z1); pad = si(np.abs(f-p.around(np.clip(P[2], z0, z1))[3]-thick-8+(u/slim)**2*26)-thick, np.maximum(a, np.abs(u)-slim), 9) if slim < 300 else si(np.abs(l-thick-3)-thick, np.maximum(np.maximum(a, np.abs(u)-slim), -f+6-60*(wide-1)), 5); strap = si(np.abs(l-5)-3.5, np.minimum(np.abs(P[2]-z0-.3*(z1-z0)), np.abs(P[2]-z0-.75*(z1-z0)))-11, 2); return np.minimum(pad, strap)
    def paint(P, n): u, f = mid(P); c = np.tile(c0, (len(P[0]), 1)); on = f > 4; lay(c, light, .25*ramp(n[:, 1], .4, 1)); lay(c, dark, .75*ln(((P[2]-z0) % 74)-37, 2.2)*on); stripe and lay(c, lin(stripe), 1.*(np.abs(u+.35*(P[2]-(z0+z1)/2)*.5) < 17)*on); lay(c, lin('34323A'), 1.*(~on)); return c
    w = b.hips(12, 26)[1]+110; b.add('Shin guards', fn, (-w, b.mid-230, z0-6), (w, b.mid+260, z1+6), 2.8, paint, .35, 0., 'shin', 3200, 1.)


def air_tank(b, t, col='B8BAC0', hose='26242A', side=None):
    """A diver's bottle on the back, or one slung under each arm."""
    r = 56 if side is None else 40; za, zb = b.real(1050), b.real(1420)
    y = b.ring(b.real(1250))[1]-r-26; xs = (0.,) if side is None else (-(b.S[0]+66), b.S[0]+66); L = []; H = []
    if side is not None: y = b.mid-40; za, zb = b.real(985), b.real(1255)
    for x in xs: z = np.array([za, za+8, za+30, (za+zb)/2, zb-40, zb-14, zb, zb+6, zb+34]); L.append((np.c_[0*z+x, 0*z+y, z], np.array([r*.55, r*.88, r, r, r, r*.78, r*.4, 15., 15.])))
    b.rope('Air tank', L, col, .75, .35, 'torso', 1400, 1., sides=20); zt = zb+20
    if side is None:
        for s in (1, -1): f = float(t.onto([s*96.], [1370], t.plain)[0]); H.append((spline(np.array([(s*12, y, zt), (s*70, y+30, zt+70), (s*(b.nr+62), b.mid-10, b.real(1556)), (s*108, b.mid+90, b.real(1500)), (s*96, f+18, b.real(1370))], float), 40), 8.)); H.append((np.array([[s*96, f+16, b.real(1376)], [s*96, f+20, b.real(1360)], [s*96, f+18, b.real(1342)]]), np.array([16., 24., 14.])))
    if H: b.rope('Air hoses', H, hose, .5, 0., 'torso', 900, 1., sides=8)


def sash(b, t, col, marks=(), side=1, half=36):
    """A broad ribbon from one shoulder to the other hip, with badges on it."""
    c0 = lin(col); dark, light = shade(col); R = np.random.default_rng(b.seed); line = lambda P: (P[0]*side*np.where(P[1] > b.centre(P[2]), 1., 1.)+(b.flat(P[2])-1270)*.62)*.85
    def fn(P): g = np.where(np.hypot(P[0], P[1]-b.mid) > b.nr+8, t.plain(P), 40.); zf = b.flat(P[2]); return si(np.abs(g-6)-3, np.maximum(np.abs(line(P))-half, np.maximum(1035-zf, zf-1535)), 2)*.9
    def paint(P, n):
        c = np.tile(c0, (len(P[0]), 1)); u = line(P); zf = b.flat(P[2]); on = P[1] > b.centre(P[2]); lay(c, dark, .7*(np.abs(np.abs(u)-half+5) < 1.6))
        for i, k in enumerate(marks): zz = 1470-i*46; lay(c, lin(k), ramp(np.hypot(u-(-1)**i*11, (zf-zz)*1.15)-14, 1, -1)*on); lay(c, lin('F4EBD8'), ramp(np.hypot(u-(-1)**i*11, (zf-zz)*1.15)-5, 1, -1)*on)
        return c
    w = b.S[0]+70; b.add('Sash', fn, (-w, b.mid-270, b.real(1030)), (w, b.mid+330, b.real(1560)), 2.4, paint, .2, 0., 'torso', 3000, 1.1)


def wide_sleeves(b, col, edge=None, deep=104, start=.45, end=.97):
    """Kimono sleeves: from above the elbow they widen front to back and stand open at the wrist."""
    c0 = lin(col); dark, light = shade(col); h0, h1 = b.run[3]*start, b.run[5]*end
    def oval(P, less=0.):
        q, h, a = b.along(P, 6); a = np.radians(a); side = b.arm_r(np.clip(h, 60, None))+17-less; long = side+(deep-side)*ramp(h, h0, h1); u, v = q*np.cos(a)/side, q*np.sin(a)/long; return (np.sqrt(u*u+v*v)-1)*side, h
    def fn(P):
        d, h = oval(P); d = si(d, np.maximum(h0-h, h-h1), 6); return ss(d, np.maximum(oval(P, 5.)[0], h0+60-h), 2)
    def paint(P, n):
        _, h = oval(P); c = np.tile(c0, (len(h), 1)); lay(c, light, .25*ramp(n[:, 2], .3, .8)); lay(c, dark, .4*ramp(np.sin(P[1]*.13+h*.01), .6, 1.)); edge and lay(c, lin(edge), 1.*(h > h1-16)); return c
    X = np.abs(b.arm[:, 0]).max()+deep; b.add('Wide sleeves', fn, (-X, b.mid-deep-110, b.real(700)), (X, b.mid+deep+150, b.real(1420)), 2.8, paint, .15, 0., 'arms', 3200, 1.)


def plumes(b, cols, n=9, long=230, rise=.9):
    """Feathers fanned out over each shoulder; cols: one colour after the other."""
    z = b.real(1452); x = b.S[0]-34
    for i, col in enumerate(cols):
        L = []
        for s in (1, -1):
            for k in range(i, n, len(cols)):
                u = k/(n-1.)-.5; a = rise-1.5*abs(u); t = np.linspace(0, 1, 9); r = long*(1-.35*abs(u))*(1-.12*i); L.append((np.c_[s*(x+r*t*np.cos(a)), b.mid+u*190*(.35+.65*t), z+r*t*np.sin(a)-r*.55*t**2.4], 3+17*np.sin(np.pi*np.clip(t*.93+.05, 0, 1))**.8))
        b.rope('Feathers %d' % i, L, col, .3, 0., 'chest', 1600, .9, sides=8)


def ruff(b, col, edge='D8A02E', n=11, long=190):
    """A stage collar of stiff pleated blades standing round the back of the neck."""
    z = b.real(1486)
    for name, c, w, k in (('Collar blades', col, 15., 1.), ('Collar edges', edge, 5., 1.06)):
        L = []
        for a in np.radians(np.linspace(-8, 188, n)): t = np.linspace(0, 1, 7); r = (b.nr+34)+long*.62*t*k; L.append((np.c_[r*np.cos(a), b.mid-r*np.sin(a)*.8-(5 if w < 9 else 0), z+long*t*k*(.62+.38*np.sin(a))], w*(.55+.75*t)))
        b.rope(name, L, c, .4, .4 if w < 9 else 0., 'chest', 1200, .9, sides=8)


def cape(b, col, hem=400, edge=None, open=150, lining=None):
    """A long cloak that falls behind the arms from the shoulders."""
    from cloth import Top
    t = Top(b, 'Cape', col, hem=hem, ease=2., inner=24, neck='deep', sleeve=None, open=open, flare=80, tuck=False, seams=False, pattern=(lambda c, P, b: lay(c, lin(edge), 1.*(b.flat(P[2]) < hem+16))) if edge else None); t.make(arms=False); return t


def binoculars(b, t, z=1215, col='2A282E', strap='3A3436'):
    """Field glasses on the chest, their strap round the neck."""
    zc = b.real(z); f = float(t.onto([0.], [float(z)], t.plain)[0])+26
    b.rope('Field glasses', [(np.array([[s*24, f, zc+34], [s*24, f, zc+6], [s*28, f+2, zc-6], [s*28, f+2, zc-40]]), np.array([13., 15., 21., 22.])) for s in (1, -1)]+[(np.array([[-22, f, zc+4], [22, f, zc+4]]), 9.)], col, .5, .2, 'chest', 500, 1., sides=12)
    L = []
    for s in (1, -1): zs = np.linspace(z+34, 1470, 12); x = s*np.linspace(40, b.nr+20, 12); L.append((np.c_[x, t.onto(x, zs, t.plain)+3, [b.real(q) for q in zs]], 4.))
    b.rope('Field glass strap', L, strap, .3, 0., 'chest', 260, 1., sides=6)


def elbow_pads(b, col='2A282E', shell='45434C'):
    """Hard cups strapped round both elbows, and guards at the wrists."""
    E, W = b.run[3], b.run[5]; c0, c1 = lin(col), lin(shell)
    def fn(P): q, h, a = b.along(P, 6); r = b.arm_r(np.clip(h, 60, None)); cup = 9*ramp(np.hypot((h-E)/44, (np.abs(a)-180)/75), 1., .75); return np.minimum(si(np.abs(q-r-6-cup)-5, np.abs(h-E)-58, 4), si(np.abs(q-r-5)-4, np.abs(h-W+26)-34, 4))
    def paint(P, n): q, h, a = b.along(P, 6); c = np.tile(c0, (len(h), 1)); lay(c, c1, 1.*(np.hypot((h-E)/44, (np.abs(a)-180)/75) < .95)); lay(c, c0*.5, .7*(np.abs(np.abs(h-E)-46) < 2)); return c
    X = np.abs(b.arm[:, 0]).max()+80; b.add('Elbow and wrist guards', fn, (-X, b.mid-190, b.real(780)), (X, b.mid+190, b.real(1300)), 2.6, paint, .4, 0., 'arms', 1600, 1.)


def megaphone(b, p, x=-1):
    z = b.real(930); w = b.ring(z)[0]*.94+44; f = b.centre(z)+34
    b.rope('Megaphone', [(np.array([[-w, f, z+34], [-w, f+4, z-10], [-w, f+12, z-70], [-w, f+18, z-98]]), np.array([18., 20., 44., 54.]))], 'E8E0D4', .5, 0., 'hips', 300, 1., sides=16); b.rope('Megaphone rim', [(np.array([[-w, f+17, z-92], [-w, f+18, z-101]]), 56.), (np.array([[-w, f, z+30], [-w, f, z+48]]), 20.)], '8A2434', .5, 0., 'hips', 200, 1., sides=16)


def witch_hat(C, col='34305A', ribbon='D8A02E'):
    """A wide brim and a tall point that has slumped to one side."""
    from tops import brimmed
    brimmed(C, col, ribbon, 74, 40); k, m, z = C.k, C.c[1], C.c[2]+104*C.k; b = C.b
    b.rope('Hat point', [(spline(np.array([(0, m, z-10), (4, m-8, z+50), (16, m-22, z+104), (44, m-34, z+136), (74, m-40, z+128)], float), 24), np.interp(np.linspace(0, 1, 24), (0, .3, .7, 1), (92*k, 66, 30, 7)))], col, .15, 0., 'head', 900, 1., sides=20)


def wreath(C, col='C08A2E', gloss=.4, n=17):
    """Leaves laid round the head from temple to temple behind."""
    L = []
    for i, ph in enumerate(np.linspace(-2.9, 2.9, n)):
        for s in (1, -1): p = np.asarray(C.at(np.array(1.0), np.array(ph), 10), float).ravel(); q = np.asarray(C.at(np.array(1.0-.16*s), np.array(ph+.17), 24), float).ravel(); L.append((np.array([p, (p+q)/2+[0, 0, 3], q]), np.array([2.5, 8., 1.5])))
    C.b.rope('Leaf crown', L, col, gloss, 0., 'head', 900, 1., sides=6)
