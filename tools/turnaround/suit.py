"""What many of the machines share: helmets, boots and sleeves of armour, painted stripes, wheel arches, lamps and beacons.
Everything takes the machine first or gives back solids, and is meant to be shaped by its numbers."""
from robot import *


# ---- paint and trim ------------------------------------------------------------------------------------------------------
def _clip(P, x0, x1, y0, y1):
    for ax, lim, s in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        Q = []
        for a, b in zip(P, P[1:]+P[:1]):
            u, v = (a[ax]-lim)*s, (b[ax]-lim)*s
            if u >= 0: Q.append(a)
            if u*v < 0: t = u/(u-v); Q.append((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t))
        P = Q
        if len(P) < 3: return []
    return P


def bands(x0, x1, y0, y1, n, plane, axis='z', face=1, lean=1., fill=.5, thick=.007):
    """Slanting stripes over a rectangle. `plane` is the depth of the surface: at 0, and per metre across and up."""
    a, b, c = (*plane, 0, 0)[:3] if isinstance(plane, tuple) else (plane, 0, 0); H = lean*(y1-y0); w = (x1-x0+abs(H))/n; at = ON[axis]; out = []; s = min(H, 0)
    for i in range(n):
        u = x0-max(H, 0)+w*(i+(1-fill)/2)-s*0; P = _clip([(u, y0), (u+w*fill, y0), (u+w*fill+H, y1), (u+H, y1)], x0, x1, y0, y1)
        if len(P) > 2: out.append(hull([at(p, q, a+b*p+c*q+d) for p, q in P for d in (face*thick, -face*.012)], .0015))
    return out


def lines(points, w=.008, d=.006, axis='x', face=1):
    """Panel gaps: every pair of (u, v, depth) points is one dark line."""
    at = ON[axis]; out = []
    for (u0, v0, d0), (u1, v1, d1) in points:
        L = math.hypot(u1-u0, v1-v0); p, q = -(v1-v0)/L*w/2, (u1-u0)/L*w/2
        out.append(hull([at(u+s*p, v+s*q, k+e) for u, v, k in ((u0, v0, d0), (u1, v1, d1)) for s in (1, -1) for e in (face*d*.5, -face*.01)], 0))
    return out


# ---- the vehicle ---------------------------------------------------------------------------------------------------------
def arch(y, z, r, x0, x1, a0=0, a1=180, w=.05, lip=.10, n=13, thick=.035, square=0., bevel=.008):
    """A mudguard over a wheel, open below, with a rolled edge. `square` pulls its shoulders out into corners."""
    rows = []
    for a in np.radians(np.linspace(a0, a1, n)):
        c, s = math.cos(a), math.sin(a); k = 1+square*(1/max(abs(c), abs(s))-1); Y, Z = y+r*s*k, z+r*c*k; rows.append([(x0, Y, Z), (x0+(x1-x0)*.5, Y+w*.5, Z), (x1-.03, Y+w*.2, Z), (x1, y+(r-.03)*s*k, z+(r-.03)*c*k), (x1-.004, y+(r-lip)*s*k, z+(r-lip)*c*k)])
    return sheet(rows, thick, bevel, 34)


def lamp(m, c, w, h, face=1, case='steel', glow='lamp', d=.06, bars=0, axis='z'):
    """A square headlamp in its bezel, looking along +z (or -z, or out along x)."""
    x, y, z = c; at = {'z': lambda u, v, k: (x+u, y+v, z+face*k), 'x': lambda u, v, k: (x+face*k, y+v, z+u)}[axis]; R = lambda a, b, k0, k1, e=.006: hull([at(sx*a, sy*b, k) for sx in (1, -1) for sy in (1, -1) for k in (k0, k1)], e)
    for q in ((0, h/2+.018, w/2+.036, .018), (0, -h/2-.018, w/2+.036, .018), (w/2+.018, 0, .018, h/2), (-w/2-.018, 0, .018, h/2)): m.add(case, hull([at(q[0]+sx*q[2], q[1]+sy*q[3], k) for sx in (1, -1) for sy in (1, -1) for k in (-d, .02)], .005))
    m.add(glow, R(w/2, h/2, -d*.6, .0), glow=True); m.add('seam', R(w/2+.01, h/2+.01, -d, -d*.5, 0))
    for i in range(bars): m.add(case, hull([at(sx*.008-w/2+w*(i+1)/(bars+1), sy*h/2, k) for sx in (1, -1) for sy in (1, -1) for k in (0, .014)], .003))


def round_lamp(m, c, r, face=1, case='steel', glow='lamp', d=.10, back='dark'):
    m.add(case, lathe([(r*.84, face*-.02), (r*1.08, face*-.02), (r*1.08, face*.025), (r*.96, face*.045), (r*.84, face*.03)], c, 'z', 22)); m.add(glow, lathe([(0, face*-.01), (r*.86, face*-.01), (r*.86, face*.012), (r*.5, face*.034), (0, face*.04)], c, 'z', 20), glow=True); m.add(back, lathe([(0, -face*d), (r*.6, -face*d*.9), (r*1.0, -face*.02), (0, -face*.01)], c, 'z', 18))


def beacon(m, c, r=.05, h=.12, glow='amber', base='iron'):
    m.add(base, lathe([(0, 0), (r*1.25, 0), (r*1.2, h*.22), (0, h*.22)], c, 'y', 14)); m.add(glow, lathe([(0, h*.2), (r, h*.2), (r*.95, h*.75), (r*.6, h), (0, h)], c, 'y', 14), glow=True); m.add('seam', *[rod((c[0]+r*1.0*math.cos(a), c[1]+h*.2, c[2]+r*1.0*math.sin(a)), (c[0]+r*.92*math.cos(a), c[1]+h*.78, c[2]+r*.92*math.sin(a)), .006, seg=5) for a in np.arange(4)*UP+.4])


def bars(x0, x1, y0, y1, z, n, w=.02, d=.03, across=0, bevel=.004):
    """The upright bars of a grille, and `across` as many level ones."""
    return [box((x, (y0+y1)/2, z), (w, y1-y0, d), bevel) for x in np.linspace(x0, x1, n)]+[box(((x0+x1)/2, y, z+.004), (x1-x0+w, w*1.1, d), bevel) for y in np.linspace(y0, y1, across+2)[1:-1]]


def link(c, a, b, r=.018, turn=0, axis='y'):
    """One link of a chain, `a` across and `b` along `axis`."""
    pts = [(a*math.cos(t), b*math.sin(t), 0) for t in np.linspace(0, 2*math.pi, 12, endpoint=False)]; R = euler((0, turn, 0)); Q = [np.array(c)+R@np.array(p) for p in pts]
    if axis == 'x': Q = [np.array(c)+np.array([p[1], p[0]*math.cos(turn), p[0]*math.sin(turn)]) for p in pts]
    if axis == 'z': Q = [np.array(c)+np.array([p[0]*math.cos(turn), p[0]*math.sin(turn), p[1]]) for p in pts]
    n = len(Q); rings = []
    for i in range(n): t = Q[(i+1) % n]-Q[i-1]; t /= np.linalg.norm(t); o = Q[i]-np.mean(Q, 0); o /= np.linalg.norm(o); u = np.cross(t, o); rings.append([Q[i]+r*(math.cos(k)*o+math.sin(k)*u) for k in np.linspace(0, 2*math.pi, 6, endpoint=False)])
    R_ = np.array(rings).reshape(-1, 3); F = [[i*6+j, i*6+(j+1) % 6, ((i+1) % n)*6+(j+1) % 6, ((i+1) % n)*6+j] for i in range(n) for j in range(6)]; return Solid.of(R_, F)


def chain(a, b, n, w=.05, r=.016):
    """Links hanging from `a` to `b`, straight down."""
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b-a)/n; return [link(a+(b-a)*(i+.5)/n, w, L*.5+r*.9, r, UP*(i % 2)) for i in range(n)]


def cable(points, r=.012, seg=6, steps=1): return tube(points, r, seg, steps)


# ---- the robot -----------------------------------------------------------------------------------------------------------
def sleeve(m, bone, name, rows, c='body', trim='', wall=.05, art='fsb', ch=.05, side='', band=.06, studs=0, **k):
    """Armour all the way round a limb: (y, x0, x1, z0, z1) from the top, a collar of `trim` at either end, and studs down the front."""
    m.on(bone, name, side=side, **k); m.add(c, cuff(rows, wall, .012, ch), art=art); Y = [r[0] for r in rows]; at = lambda y: [float(np.interp(-y, [-q for q in Y], [r[i] for r in rows])) for i in range(1, 5)]; g = .014
    if trim:
        for y0, y1 in ((Y[0]+.01, Y[0]-band), (Y[-1]+band, Y[-1]-.01)): m.add(trim, cuff([(y, x0-g, x1+g, z0-g, z1+g) for y in (y0, y1) for x0, x1, z0, z1 in [at(y)]], .03, .006, ch))
    if studs: m.add('steel', *bolts([(q, y, at(y)[3]) for y in np.linspace(Y[0]-.10, Y[-1]+.10, studs) for x0, x1, *_ in [at(y)] for q in (x0+ch+.02, x1-ch-.02)], .015))
    return m


def boot(m, c='body', trim='steel', w=.24, toe=.62, heel=.36, art='fsb', cap=.55, rise=.62, dark='dark', split=2, name='boot'):
    """A heavy foot: toe cap, instep, heel and sole. `rise` is how high the cap reaches towards the ankle."""
    A = m.R['ankle']; g = -A; S = (1, -1); m.on('foot', name, (0, g*.4, .08)); q = lambda pts, b=.018: hull([(s*x, y, z) for s in S for x, y, z in pts], b); t0 = toe*(1-cap)
    m.add('iron', q([(w*.98, g+.005, t0*.3), (w*.88, g+.005, toe*.96), (w*.98, g+.07, t0*.3), (w*.88, g+.07, toe*.97), (w*.55, g+.005, toe*1.02), (w*.55, g+.06, toe*1.02)], .008), q([(w*.85, g+.005, -heel*.35), (w*.75, g+.005, -heel), (w*.85, g+.07, -heel*.35), (w*.75, g+.07, -heel)], .008))
    m.add(c, q([(w, g+.055, t0*.5), (w*.90, g+.055, toe*.93), (w*.56, g+.055, toe), (w*.94, g+A*rise*.70, t0*.5), (w*.70, g+A*rise*.42, toe*.90), (w*.45, g+A*rise, t0*.75), (w*.40, g+A*rise*.62, toe*.80)]), art=art)
    m.add(c, q([(w*.86, g+.055, -heel*.30), (w*.72, g+.055, -heel*.98), (w*.82, g+A*.52, -heel*.30), (w*.60, g+A*.50, -heel*.90), (w*.40, g+A*.66, -heel*.45)]), art=art)
    m.add(trim, facet(sym([(0, -.02, .15), (w*.50, -.04, .12), (w*.72, g+A*rise*.88, t0*.85+.03), (w*.55, g+A*rise*.78, t0*1.25+.03), (0, g+A*rise*.92, t0*1.3+.05)]), [[(0, -.02, .15), (0, g+A*rise*.92, t0*1.3+.05)]], .05), art='f')
    m.add(dark, q([(w*.62, g+.06, -heel*.5), (w*.62, g+.06, t0*.8), (w*.44, -A*.12, -.10), (w*.44, -A*.12, .12)], .02)); m.add(trim, disc(.36*A, w*.70, (0, -A*.18, 0), seg=16)); m.add('seam', *[box((x, g+A*rise*.36, toe*.80), (.010, A*rise*.62, toe*.5), 0) for x in (np.linspace(-w*.45, w*.45, split) if split else [])])
    return m


def helmet(m, c='body', trim='steel', face='bare', eye='eye', k=1.35, wide=1., tall=1., brim=.07, crest=.05, ear=.055, jaw=1., at=(0, 0, 0), art='fs', slant=.012, visor=False, name='helmet'):
    """A knight of the road: dome, brim, crest, ear discs, cheek guards and a folded face. The eyes glow."""
    m.on('head', name, (0, .1*k, 0)); T = lambda p: (p[0]*k*wide+at[0], p[1]*k*(tall if p[1] > .16 else 1)+at[1], p[2]*k+at[2]); H = lambda pts, b=.008: hull([T(p) for p in pts], b*k); both_ = lambda pts, b=.008: H([(s*x, y, z) for s in (1, -1) for x, y, z in pts], b)
    m.add('dark', both_([(.095, .22, .06), (.10, .02, .05), (.05, -.08, .08), (.10, .22, -.12), (.09, .0, -.11), (.05, -.10, -.05)], .01))
    P = [facet_ for facet_ in [facet([T(p) for p in sym([(0, .175, .125), (.078, .175, .105), (.090, .06, .095), (.070, -.045*jaw, .10), (.035, -.115*jaw, .125), (0, -.12*jaw, .135)])], [[T(p) for p in ((0, .175, .125), (0, .075, .172), (0, -.12*jaw, .135))], [T(p) for p in ((.090, .06, .095), (.045, .045, .145), (0, .0, .160))], [T(p) for p in ((-.090, .06, .095), (-.045, .045, .145), (0, .0, .160))]], .04*k)]]; m.add(face, *P, art='f'); m.add('seam', *[hull([T((s*x, y, z)) for x, y, z in ((.004, -.030-.026*i, .160-.008*i), (.040, -.024-.026*i, .134-.004*i), (.004, -.038-.026*i, .160-.008*i), (.040, -.032-.026*i, .134-.004*i), (.02, -.03-.026*i, .10))], 0) for i in range(3) for s in (1, -1)])
    if visor: m.add('seam', both_([(.098, .150, .085), (.03, .152, .150), (.098, .085, .085), (.03, .080, .155), (.06, .11, .05)], .002)); m.add(eye, both_([(.090, .138, .092), (.02, .140, .160), (.090, .100, .092), (.02, .097, .162), (.06, .12, .06)], .002), glow=True)
    else: m.add('seam', *[H([(s*x, y, z) for x, y, z in ((.014, .118, .158), (.082, .148+slant, .108), (.084, .098+slant, .106), (.020, .088, .160), (.05, .11, .08))], .001) for s in (1, -1)]); m.add(eye, *[H([(s*x, y, z) for x, y, z in ((.024, .112, .158), (.072, .132+slant, .120), (.074, .108+slant, .118), (.028, .094, .158), (.05, .11, .09))], .001) for s in (1, -1)], glow=True)
    m.add(c, *[H([(s*x, y, z) for x, y, z in ((.085, .13, .10), (.118, .13, .05), (.085, -.04, .115), (.115, -.05, .05), (.070, -.10, .10), (.090, -.09, .02), (.122, .13, -.06), (.112, -.02, -.07), (.09, .05, .0))], .008) for s in (1, -1)], art=art)
    dome = [[(-.128, y0), (-.125, y1), (-.095, y2), (-.045, y3), (0, y3+.006), (.045, y3), (.095, y2), (.125, y1), (.128, y0)] for y0, y1, y2, y3 in ((.150, .190, .222, .238), (.13, .215, .262, .285), (.10, .22, .275, .300), (.04, .19, .245, .270), (-.02, .13, .175, .195))]; z = (.125, .075, -.01, -.10, -.145)
    m.add(c, sheet([[T((x*(1 if i < 3 else .94 if i == 3 else .80), y, z[i]-.35*abs(x)*(i == 0)-.0)) for x, y in row] for i, row in enumerate(dome)], .03*k, .006*k, 30), art=art)
    if brim: m.add(c, H([(s*x, y, z) for s in (1, -1) for x, y, z in ((.0, .185, .125+brim), (.075, .175, .105+brim*.8), (.128, .160, .05), (.0, .225, .13), (.07, .215, .11), (.126, .190, .05), (.0, .20, .125+brim))], .006), art=art)
    if crest: m.add(c, H([(s*.026, y, z) for s in (1, -1) for y, z in ((.20, .135), (.25+crest, .105), (.30+crest, .0), (.27+crest, -.10), (.18, -.15), (.24, 0))], .008), art=art); m.add(trim, H([(s*.018, y, z) for s in (1, -1) for y, z in ((.200, .148), (.235+crest*.8, .122), (.22, .10))], .003))
    if ear: m.add(trim, *[lathe([(0, .0), (ear*k, .0), (ear*k, .024*k), (ear*.7*k, .04*k), (0, .04*k)], (0, 0, 0), 'x', 16) .copy().move(*T((.120, .085, -.015))) if s > 0 else lathe([(0, .0), (ear*k, .0), (ear*k, -.024*k), (ear*.7*k, -.04*k), (0, -.04*k)], (0, 0, 0), 'x', 16).move(*T((-.120, .085, -.015))) for s in (1, -1)]); m.add('iron', *[disc(ear*.38*k, .012*k, T((s*.156, .085, -.015)), seg=10) for s in (1, -1)])
    return m


def back_plate(m, c='iron', w=.42, y0=-.45, y1=.45, z=-.26, d=.10, trim='steel', name='backPlate'):
    """What closes the back of the chest: a housing with a spine of vents."""
    m.on('chest', name); m.add(c, hull([(s*x, y, q) for s in (1, -1) for x, y, q in ((w, y1, z+.04), (w*.85, y1, z-d), (w, (y0+y1)/2, z+.04), (w*.95, (y0+y1)/2+.1, z-d), (w*.6, y0, z+.06), (w*.5, y0, z-d*.7))], .02), art='b')
    m.add(trim, *[box((0, y, z-d-.01), (w*.8, .035, .04), .008) for y in np.linspace(y1-.12, (y0+y1)/2, 4)]); return m


def jet(m, name, r, at=None, bot=None, steel='iron', **over):
    """One of the machine's own jets, with a new nozzle of radius `r`. `at` and `bot` move it."""
    n = {k: v for k, v in {**m.n['moving'][name], **over}.items() if v is not None}; car, was = dict(n.pop('car')), dict(n.pop('bot')); car['p'] = list(at) if at is not None else (np.array(car['p'])-m.shift).tolist(); a, b = nozzle(r)
    m.part(name, {}, (0, 0, 0), car, n.pop('bone'), {**was, **(bot or {})}, mirror=n.pop('mirror', False), **n).add(steel, a); m.add('ember', b, glow=True)


def look(f, s, b, ground, wide, high, long):
    """Views of a drawn vehicle whose length is not to the scale of its height: pixels a metre across, up and along."""
    v = (ground, 0, -high, 0); return {'f': View((0, 0, 1), (f, wide, 0, 0), v), 's': View((1, 0, 0), (s, 0, 0, -long), v), 'b': View((0, 0, -1), (b, -wide, 0, 0), v)}


def ribbed(points, r, n, c='hose', dark='seam', m=None, seg=14):
    """A ribbed hose."""
    Q = curve(points, 8); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; at = lambda s: np.array([np.interp(s, L, Q[:, i]) for i in range(3)]); m.add(dark, tube(points, r*.88, seg, 6)); e = L[-1]/n
    for i in range(n): a, b = at(L[-1]*i/n), at(L[-1]*(i+1)/n); d = (b-a)/np.linalg.norm(b-a); u = np.cross(d, (.3, .9, .2)); u /= np.linalg.norm(u); w = np.cross(d, u); m.add(c, loft([[a+d*e*t+k*r*(math.cos(q)*u+math.sin(q)*w) for q in np.linspace(0, 2*math.pi, seg, endpoint=False)] for t, k in ((.04, .90), (.30, 1.), (.70, 1.), (.96, .90))], 0))


def broom(m, c, r, y0, y1, n=40, spread=1.3, color='bristle', seed=3):
    """Bristles hanging from a ring at height y1 down to y0."""
    g = np.random.default_rng(seed); x, _, z = c
    for ring_, k in ((n, 1.), (int(n*.7), .72)):
        for i in range(ring_): a = 2*math.pi*(i+g.uniform(-.2, .2))/ring_; q = r*k; w = math.pi*q/ring_*1.25; o = np.array([math.cos(a), 0, math.sin(a)]); t = np.array([-o[2], 0, o[0]]); e = y0+g.uniform(0, .10)*(y1-y0); R = q*(1+(spread-1)*g.uniform(.8, 1.05)); C = np.array([x, 0, z]); m.add(color, hull([C+o*q+t*w*s+[0, y1, 0]+o*d for s in (1, -1) for d in (-.02, .012)]+[C+o*(R+d)+t*w*s*1.05+[0, e, 0] for s in (1, -1) for d in (-.02, .006)], 0))


def orb(c, r, seg=16, n=9, squash=(1, 1, 1)):
    """A ball, or an egg."""
    s = lathe([(r*math.sin(a), -r*math.cos(a)) for a in np.linspace(0, math.pi, n)], (0, 0, 0), 'y', seg)
    for v in s.bm.verts: v.co = Vector((v.co.x*squash[0], v.co.y*squash[1], v.co.z*squash[2]))
    return s.move(*c)


def flat(P, c, k=1., axis='z', face=1, d=(0, .01), turn=0.):
    """A paper-thin shape: `P` in (across, up), blown up by k and turned, stuck on a wall through c."""
    s, q = math.sin(turn), math.cos(turn); a, b = d; at = {'z': lambda u, v, e: (c[0]+face*u, c[1]+v, c[2]+face*e), 'x': lambda u, v, e: (c[0]+face*e, c[1]+v, c[2]-face*u), 'y': lambda u, v, e: (c[0]+u, c[1]+face*e, c[2]-v)}[axis]; Q = [((u*q-v*s)*k, (u*s+v*q)*k) for u, v in P]; n = len(Q)
    return Solid.of([at(u, v, a) for u, v in Q]+[at(u, v, b) for u, v in Q], [list(range(n))[::-1], list(range(n, 2*n))]+[[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)])


def oval(rx, ry, c=(0, 0), n=20, a0=0, a1=2*math.pi): return [(c[0]+rx*math.cos(a), c[1]+ry*math.sin(a)) for a in np.linspace(a0, a1, n, endpoint=abs(a1-a0) < 6.28)]


def louvres(m, c, w, h, n, axis='z', face=1, case='steel', slat='iron'):
    """A framed vent."""
    r = lambda x0, x1, y0, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; e = .04*max(w, h)+.01
    m.add('seam', flat(r(-w/2, w/2, -h/2, h/2), c, 1, axis, face, (-.01, .008))); m.add(case, *[flat(r(*q), c, 1, axis, face, (-.01, .030)) for q in ((-w/2-e, w/2+e, h/2, h/2+e), (-w/2-e, w/2+e, -h/2-e, -h/2), (-w/2-e, -w/2, -h/2, h/2), (w/2, w/2+e, -h/2, h/2))]); m.add(slat, *[flat(r(-w/2, w/2, y-.22*h/n, y+.22*h/n), c, 1, axis, face, (0, .022)) for y in np.linspace(-h/2, h/2, 2*n+1)[1::2]])


def aim(d, n, D, N):
    """The turn that points `d` along `D` while the face `n` looks towards `N`."""
    def frame(a, b): a = np.array(a, float); a /= np.linalg.norm(a); b = np.array(b, float); b -= a*(a@b); b /= np.linalg.norm(b); return np.stack([a, b, np.cross(a, b)], 1)
    return angles(frame(D, N)@frame(d, n).T)


def seat(q, car, bot, r, fold=1.):
    """Where the part that turns about `q` must go so that its point `car` lands on `bot`."""
    return (np.array(bot, float)-fold*euler(r)@(np.array(car, float)-q)).tolist()


# ---- shared by the later machines ------------------------------------------------------------------------------------------
def pads(m, name, a, b, n, w, pad=('rubber', 'steel'), offset=0.):
    """A run of track pads from `a` to `b`, both [z, y] from the middle of the unit, sliding by their own spacing."""
    L = math.hypot(b[0]-a[0], b[1]-a[1]); dz, dy = (b[0]-a[0])/L, (b[1]-a[1])/L; step = L/n; t = math.atan2(dy, -dz); m.keep(name, {}); o = m.now['origin']
    for i in range(n-1):
        c = o+[0, a[1]+dy*step*(i+.5)+offset, a[0]+dz*step*(i+.5)]; m.add(pad[0], box((0, 0, 0), (w, .036, step*.74), .006, (t, 0, 0)).move(*c)); m.add(pad[1], *[box((x*w*.27, -.024, 0), (w*.40, .034, step*.24), .004, (t, 0, 0)).move(*c) for x in (-1, 1)])


def drum(m, name, r, w, teeth=0, hub='body', n=0, colors=('rubber', 'steel', 'iron', 'chrome')):
    """A wheel inside a track, seen from +X. `n` pads go round it with the belt."""
    m.keep(name, {}); c = m.now['origin']; rub, met, low, shine = colors; h = w/2; m.add(low, lathe([(0, -h*.8), (r*.86, -h*.8), (r*.86, h*.80), (r*.62, h*.86), (r*.58, h*.62), (0, h*.62)], c, 'x', 22)); m.add(hub, lathe([(0, h*1.06), (r*.26, h*1.02), (r*.32, h*.70), (0, h*.60)], c, 'x', 14)); m.add(met, ring(r*.60, r*.84, .012, (c[0]+h*.86, c[1], c[2]), 'x', 22))
    m.add(shine, *[lathe([(0, 0), (r*.055, 0), (r*.045, .02), (0, .02)], (c[0]+h*.70, c[1]+r*.45*math.cos(a), c[2]+r*.45*math.sin(a)), 'x', 6) for a in np.arange(6)*math.pi/3])
    if teeth: m.add(met, *[box((0, r*.90, 0), (.04, r*.22, r*.18), .006).turn((2*math.pi*i/teeth, 0, 0)).move(c[0]+h*.5, c[1], c[2]) for i in range(teeth)])
    for i in range(n): a = 2*math.pi*i/n; m.add(rub, box((0, r, 0), (w, .036, r*5.4/n), .006).turn((a, 0, 0)).move(*c)); m.add(met, *[box((x*w*.27, r+.024, 0), (w*.40, .034, r*1.7/n), .004).turn((a, 0, 0)).move(*c) for x in (-1, 1)])


def stripe(pts, c, axis='x', face=1, t=.006): return flat(pts, c, 1, axis, face, (-.03, t))


def scales(rows, thick=.04, bevel=.006):
    """Overlapping plates: each row is a line of points across the top and one across the bottom."""
    return [sheet([a, [tuple(np.array(p)*.5+np.array(q)*.5+np.array(o)) for p, q, o in zip(a, b, [(0, 0, 0)]*len(a))], b], thick, bevel, 30) for a, b in rows]


def fan_grille(m, c, r, d, face=-1, case='iron', blade='steel', n=7, spokes=6):
    """A round radiator fan behind its guard, looking along z."""
    x, y, z = c; m.add(case, ring(r*.90, r*1.08, d, c, 'z', 26)); m.add('seam', disc(r*.92, .01, (x, y, z-face*d*.4), 'z', 22, .002)); m.add(blade, *[hull([(x+q*r*math.cos(a+t), y+q*r*math.sin(a+t), z+face*d*h) for q, t, h in ((.16, -.2, -.2), (.16, .25, .3), (.84, -.12, -.2), (.84, .32, .3))], .001) for a in np.arange(n)*2*math.pi/n], disc(r*.22, d*.6, c, 'z', 14))
    m.add(case, *[hull([(x+q*math.cos(a)-s*.010*math.sin(a), y+q*math.sin(a)+s*.010*math.cos(a), z+face*(d+e)) for q in (r*.15, r*.98) for s in (1, -1) for e in (0, -.014)], 0) for a in np.arange(spokes)*2*math.pi/spokes+.3], ring(r*.52, r*.57, .008, (x, y, z+face*d), 'z', 22))


def kabuto(m, c, trim, gold, k=1.35, horn=(.50, .42), guard=.30, at=(0, 0, 0), art='fsb', name='kabuto'):
    """A war helmet: bowl, brim, neck guard in tiers and two crescent horns with a disc between them."""
    m.on('head', name, (0, .2, 0)); T = lambda p: (p[0]*k+at[0], p[1]*k+at[1], p[2]*k+at[2]); H = lambda pts, b=.008: hull([T(p) for p in pts], b*k); S = lambda pts, b=.008: H([(s*x, y, z) for s in (1, -1) for x, y, z in pts], b)
    m.add(c, S([(.13, .16, .08), (.14, .16, -.10), (.115, .28, .05), (.11, .28, -.10), (.05, .335, -.02), (.05, .20, .17), (.09, .16, -.17)], .010), S([(.13, .165, .14), (.14, .18, .06), (.04, .16, .235), (.04, .185, .225), (.12, .19, .12)], .005), art=art)
    for i in range(3): r, y = .155+.045*i*guard/.30, .16-.055*i; m.add(c, sheet([[T((R*math.sin(a), Y, -R*math.cos(a)-.0)) for a in np.linspace(-1.75, 1.75, 11)] for R, Y in ((r, y), (r+.05, y-.075))], .016*k, .004, 30), art='sb'); m.add(trim, tube([T(((r+.052)*math.sin(a), y-.076, -(r+.052)*math.cos(a))) for a in np.linspace(-1.75, 1.75, 9)], .008*k, 5, 1))
    w, h = horn
    for s in (1, -1): P_ = [(.03, .20, .20), (w*.45, .22, .21), (w*.80, .32, .19), (w, .20+h, .15)]; Q = [(.03, .26, .195), (w*.40, .29, .205), (w*.66, .38, .185), (w, .20+h, .15)]; m.add(gold, *[H([(s*x, y, z+e) for x, y, z in (P_[i], P_[i+1], Q[i], Q[i+1]) for e in (-.010, .010)], .002) for i in range(3)])
    m.add(gold, disc(.052*k, .02*k, T((0, .235, .215)), 'z', 18)); m.add('eye', disc(.022*k, .026*k, T((0, .235, .215)), 'z', 12), glow=True); return m


def warface(m, c='bare', k=1.35, at=(0, 0, 0), beard=True, name='skull'):
    """An iron face mask under a helmet's brim."""
    m.on('head', name, (0, .1, 0)); T = lambda p: (p[0]*k+at[0], p[1]*k+at[1], p[2]*k+at[2]); S = lambda pts, b=.006: hull([T((s*x, y, z)) for s in (1, -1) for x, y, z in pts], b*k)
    m.add('iron', S([(.10, .20, .06), (.10, .0, .04), (.05, -.08, .06), (.10, .20, -.12), (.09, 0, -.11)], .01), rod(T((0, -.20, -.05)), T((0, .03, -.03)), .070*k, seg=12)); m.add(c, S([(.075, .05, .125), (.085, -.02, .09), (.02, .06, .165), (.03, -.10, .15), (.0, -.12, .15), (.07, -.08, .09)]), art='f'); m.add('seam', S([(.092, .135, .09), (.02, .13, .145), (.088, .06, .10), (.02, .065, .15), (.05, .1, .03)], .002)); m.add('eye', *[hull([T((s*x, y, z)) for x, y, z in ((.022, .092, .157), (.076, .118, .118), (.074, .092, .120), (.030, .078, .156), (.05, .1, .09))], .001) for s in (1, -1)], glow=True)
    if beard: m.add(c, *[S([(.045-.01*i, -.05-.035*i, .150), (.02, -.075-.035*i, .175), (.03, -.05-.035*i, .13)], .002) for i in range(3)])


def shard(p, q, w, t=.04, n=(0, 0, 1), belly=.35):
    """A crystal or a blade of ice from `p` to the point `q`: `w` wide at its belly, ridged on both faces."""
    p, q, n = (np.array(v, float) for v in (p, q, n)); d = q-p; a = np.cross(d, n); a /= np.linalg.norm(a); n = np.cross(a, d); n /= np.linalg.norm(n); b = p+d*belly
    return hull([tuple(v) for v in (p+a*w*.28, p-a*w*.28, p+n*t*.5, p-n*t*.5, b+a*w*.5, b-a*w*.5, b+n*t, b-n*t, q)], .002)


FLAME = [(0, -.50), (.26, -.40), (.36, -.12), (.27, .14), (.22, .02), (.14, .24), (.05, .50), (-.02, .22), (-.12, .34), (-.13, .06), (-.26, .16), (-.35, -.12), (-.25, -.40)]
def flame(c, k, axis='z', face=1, t=.008): return flat([(x*k, y*k) for x, y in FLAME], c, 1, axis, face, (-.012, t))


def flake(c, k, axis='z', face=1, t=.008):
    """A snowflake of six barbed arms."""
    out = []
    for i in range(6):
        for pts in ([(-.03, 0), (.03, 0), (.03, .5), (-.03, .5)], [(0, .26), (.13, .38), (.10, .42), (0, .32)], [(0, .32), (-.10, .42), (-.13, .38), (0, .26)]): out.append(flat([(x*k, y*k) for x, y in pts], c, 1, axis, face, (-.012, t), i*math.pi/3))
    return out


def feathers(m, color, rows, t=.03, tip=None):
    """A fan of blades: each row is (root, point, width); `tip` paints the last third."""
    m.add(color, *[shard(p, q, w, t) for p, q, w in rows], art='fsb')
    if tip: m.add(tip, *[shard(tuple(np.array(p)*.45+np.array(q)*.55), tuple(np.array(q)*1.03-np.array(p)*.03), w*.86, t*1.25, belly=.12) for p, q, w in rows], art='fsb')


def belts(m, name, c, w=.46, hub='body', pad=('rubber', 'steel')):
    """The short track unit of Warbringer and Graveworm round `c`: hull, four runs of pads, two drums, three road wheels."""
    X, _, z = c; side = lambda pts, x0, x1, b=.012: hull([(x, y, z+e) for e, y in pts for x in (x0, x1)], b)
    m.add('dark', side([(-.42, .06), (.42, .06), (.72, .32), (.78, .52), (.60, .70), (-.60, .70), (-.78, .52), (-.72, .32)], X-w*.45, X+w*.40, .02)); m.add('iron', side([(-.5, .34), (.5, .34), (.56, .46), (.4, .52), (-.4, .52), (-.56, .46)], X+w*.38, X+w*.49)); m.add('steel', *bolts([(X+w*.49, .44, z+e) for e in np.linspace(-.4, .4, 5)], .02, .02, 'x'))
    pads(m, name+'Ground', (.42, -.36), (-.42, -.36), 7, w, pad); pads(m, name+'Tail', (-.42, -.36), (-.765, -.055), 4, w, pad); pads(m, name+'Return', (-.6, .36), (.6, .36), 10, w, pad); pads(m, name+'Nose', (.765, -.055), (.42, -.36), 4, w, pad); drum(m, name+'Sprocket', .24, w, 10, hub, 13); drum(m, name+'Idler', .24, w, 0, hub, 13)
    for i in range(3): drum(m, f'{name}Road{i}', .15, w, 0, hub)


def spiral(c, k, axis='z', face=1, turns=1.6, w=.13, t=.008):
    """A worm's spiral, painted on."""
    n = 14; P_ = lambda a, e: ((.10+.40*a/(turns*2*math.pi)+e)*math.cos(a)*k, (.10+.40*a/(turns*2*math.pi)+e)*math.sin(a)*k); A = np.linspace(0, turns*2*math.pi, n+1)
    return [flat([P_(a, -w*.5*q), P_(a, w*.5*q), P_(b, w*.5*r), P_(b, -w*.5*r)][::-1], c, 1, axis, face, (-.012, t)) for i in range(n) for a, b, q, r in [(A[i], A[i+1], 1-.7*(i/n)**3, 1-.7*((i+1)/n)**3)]]


def screw(p0, p1, r0, r1, turns, thick=.05, deep=.24, axis='z', seg=16):
    """A drill along z from `p0` to `p1` (x, y shared): a cone with a thread wound round it."""
    x, y = p0[:2]; z0, z1 = p0[2], p1[2]; core = lathe([(0, 0), (r0*(1-deep), 0), (max(r1*(1-deep), .004), z1-z0), (0, z1-z0)] if z1 > z0 else [(0, z1-z0), (max(r1*(1-deep), .004), z1-z0), (r0*(1-deep), 0), (0, 0)], (x, y, z0), 'z', 20)
    n = int(turns*seg); out = []
    for i in range(n):
        q = []
        for j in (i, i+1): u = j/n; a = 2*math.pi*turns*u; R = r0+(r1-r0)*u; Z = z0+(z1-z0)*u; q += [(x+R*(1-deep*1.3)*math.cos(a), y+R*(1-deep*1.3)*math.sin(a), Z-thick), (x+R*(1-deep*1.3)*math.cos(a), y+R*(1-deep*1.3)*math.sin(a), Z+thick), (x+R*math.cos(a), y+R*math.sin(a), Z)]
        out.append(hull(q, 0))
    return core, out


def keyhole(c, k, axis='z', face=1, t=.012): return [flat([(x*k, y*k) for x, y in p], c, 1, axis, face, (-.012, t)) for p in ([(.5*math.cos(a), .32+.5*math.sin(a)) for a in np.arange(14)*2*math.pi/14], [(-.20, .1), (.20, .1), (.40, -.90), (-.40, -.90)])]


def shutter(m, c, w, h, axis='z', face=1, rim='trim', slat='dark', n=7, t=.05, bar=.07, back='seam'):
    """A roller shutter in a riveted frame, lying in the plane across `axis`."""
    B = lambda u, v, su, sv, d, e, b=.008: box((c[0]+(face*e if axis == 'x' else u), c[1]+v, c[2]+(face*e if axis == 'z' else u)), (d if axis == 'x' else su, sv, d if axis == 'z' else su), b)
    m.add(back, B(0, 0, w*.96, h*.96, t*.6, -t*.2)); m.add(slat, *[B(0, -h/2+bar+(h-2*bar)*(i+.5)/n, w-2*bar, (h-2*bar)/n*.72, t*.8, t*.18) for i in range(n)]); m.add(rim, *[B(s*(w-bar)/2, 0, bar, h, t, t*.4) for s in (1, -1)], *[B(0, s*(h-bar)/2, w, bar, t, t*.4) for s in (1, -1)])
    m.add('steel', *[B(s*(w-bar)/2, q*(h-bar)/2, bar*.42, bar*.42, .02, t*.95, .004) for s in (1, -1) for q in (1, -1)])


def swirl(c, k, axis='z', face=1):
    """A showman's scroll: two curls and a leaf between them."""
    off = lambda s: (c[0], c[1], c[2]-face*s*.30*k) if axis == 'x' else (c[0]+face*s*.30*k, c[1], c[2])
    out = []
    for s in (1, -1):
        n = 9; A = np.linspace(.6, 3.2*math.pi, n+1); P_ = lambda a, e: (s*(.05+.024*a+e)*math.cos(a)*k, (.05+.024*a+e)*math.sin(a)*k); out += [flat([P_(a, -.030), P_(a, .030), P_(b, .030), P_(b, -.030)][::-s], off(s), 1, axis, face, (-.010, .008)) for a, b in zip(A, A[1:])]
    return out+[flat([(0, -.26*k), (.09*k, .02*k), (0, .34*k), (-.09*k, .02*k)], c, 1, axis, face, (-.010, .010))]


def planks(m, color, n, a0, a1, top, low, y0, y1, trim=None, squash=.72, tip=.06, gap=.03, t=.026, art='fsb', edge=.022):
    """A tier of long plates round the hips, from angle `a0` to `a1` (0 is out to the side, UP is the front), `top` and `low` from the middle."""
    A = np.linspace(a0, a1, n+1); at = lambda r, y, a, g: ((r+g)*math.cos(a), y, (r*squash+g)*math.sin(a))
    for a, b in zip(A, A[1:]):
        a, b = a+gap/2, b-gap/2; c = (a+b)/2; rim = [(top, y0, a), (low, y1, a), (low*1.01, y1-tip, c), (low, y1, b), (top, y0, b)]; m.add(color, hull([at(*q, g) for q in rim for g in (0, t)], .003), art=art)
        if trim: m.add(trim, *[hull([at(*q, g) for q in (p, q_) for g in (-.004, t+.008)]+[tuple(np.array(at(*q, g))*[1, 1, 1]+np.array([0, edge, 0])) for q in (p, q_) for g in (-.004, t+.008)], 0) for p, q_ in zip(rim[1:3], rim[2:4])])


def star(c, k, axis='z', face=1, t=.012): return [flat([(0, 0), (k*math.sin(a), k*math.cos(a)), (k*.42*math.sin(a+.628), k*.42*math.cos(a+.628))][::-1], c, 1, axis, face, (-.012, t)) for a in np.arange(5)*2*math.pi/5]+[flat([(0, 0), (k*.42*math.sin(a-.628), k*.42*math.cos(a-.628)), (k*math.sin(a), k*math.cos(a))][::-1], c, 1, axis, face, (-.012, t)) for a in np.arange(5)*2*math.pi/5]


def moon(m, c, k, axis='z', face=1, color='body', rays=16):
    A = np.linspace(.62, 2*math.pi-.62, 11); P_ = lambda a: ((k*math.cos(a), k*math.sin(a)), (k*(.34+.72*math.cos(a*.86+.44)), k*.80*math.sin(a*.86+.44)))
    m.add(color, *[flat([P_(a)[0], P_(b)[0], P_(b)[1], P_(a)[1]], c, 1, axis, face, (-.012, .012)) for a, b in zip(A, A[1:])], *[flat([(k*r*math.cos(a+e), k*r*math.sin(a+e)) for r, e in ((1.16, -.03), (1.5 if i % 2 else 1.34, 0), (1.16, .03))], c, 1, axis, face, (-.012, .006)) for i, a in enumerate(np.arange(rays)*2*math.pi/rays)])


def crown(m, c, r, h, n, color, a0=0, a1=2*math.pi, squash=1., drips=0, ball=.16):
    """Points with a ball on each, round `c`; `drips` run down from the band."""
    x, y, z = c; A = np.linspace(a0, a1, n+1); at = lambda a, y_, g=0: (x+(r+g)*math.cos(a), y+y_, z+(r+g)*squash*math.sin(a))
    m.add(color, *[hull([at(q, v, g) for q in (a, b) for v in (0, h*.30) for g in (-.02*(r+.5), .02*(r+.5))], .003) for a, b in zip(A, A[1:])], *[hull([at(a, h*.26, -.015), at(b, h*.26, -.015), at(a, h*.26, .02), at(b, h*.26, .02), at((a+b)/2, h*(1 if i % 2 else .76), .07*r)], .003) for i, (a, b) in enumerate(zip(A, A[1:]))], *[orb(at((a+b)/2, h*(1.04 if i % 2 else .80), .07*r), h*ball*.62, 8, 6) for i, (a, b) in enumerate(zip(A, A[1:]))])
    for i in range(drips): a = a0+(a1-a0)*(i+.5)/drips; L = h*(.5+.7*((i*37) % 10)/10); m.add(color, rod(at(a, .04, .02), at(a, -L, .035), h*.075, h*.05, 7), orb(at(a, -L, .035), h*.075, 8, 6))


def arc_rib(c, r, a0, a1, z, w, axis='z', n=7, lift=1.): return tube([(c[0]+r*math.cos(a), c[1]+r*lift*math.sin(a), z) for a in np.linspace(a0, a1, n)], w, 7, 1)


# ---- patterns that follow a curved surface: a surface is a function of (u, v), each from 0 to 1, with a middle `c` -------
def surface(f, c): f.c = c if callable(c) else np.array(c, float); return f


def rounded(s): s.soft = True; return s


def lathed(profile, c=(0, 0, 0), a0=0., a1=2*math.pi, squash=1., smooth=4):
    """Turned about y: `profile` is (radius, height) from the top, u goes round (0 is out to the side, UP the front) and v down."""
    P = np.array([p[:2] for p in curve([(r, y, 0) for r, y in profile], smooth)]) if smooth else np.array(profile, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; L /= L[-1]
    def f(u, v): a = a0+(a1-a0)*u; r = max(np.interp(v, L, P[:, 0]), 0); return np.array([c[0]+r*math.cos(a), c[1]+np.interp(v, L, P[:, 1]), c[2]+r*squash*math.sin(a)])
    return surface(f, (c[0], c[1]+P[:, 1].mean(), c[2]))


def mudguard(c, r, h, x0, w, a0, a1, long=1.):
    """A rounded fender over a wheel at `c`: u goes from angle `a0` (0 is ahead) over the top, v from the crown out to the lip."""
    def f(u, v): a, b = math.radians(a0+(a1-a0)*u), v*UP; q = r+h*math.cos(b); return np.array([x0+w*math.sin(b), c[1]+q*math.sin(a), c[2]+q*math.cos(a)*long])
    return surface(f, (x0-w*.4, c[1], c[2]))


def lifted(S, u, v, d):
    """The point `d` above a surface."""
    e = 2e-3; clip = lambda x: min(max(x, 0.), 1.); u, v = clip(u), clip(v); P = S(u, v); n = np.cross(S(clip(u+e), v)-S(clip(u-e), v), S(u, clip(v+e))-S(u, clip(v-e))); L = np.linalg.norm(n); c = S.c(u, v) if callable(S.c) else S.c; n = n/L if L > 1e-9 else np.array([0, np.sign(P[1]-c[1]) or 1., 0]); return P+n*(d if n@(P-c) >= 0 else -d)


def skin(S, nu, nv, t=.03, u=(0, 1), v=(0, 1), lift=0.):
    """A stretch of the surface as a plate."""
    U, V = np.linspace(*u, nu+1), np.linspace(*v, nv+1); P = [lifted(S, a, b, d) for d in (lift, lift-t) for b in V for a in U]; w = nu+1; k = w*(nv+1); at = lambda i, j: j*w+i; F = []
    for j in range(nv):
        for i in range(nu): q = [at(i, j), at(i+1, j), at(i+1, j+1), at(i, j+1)]; F += [q, [k+x for x in q[::-1]]]
    rim = [at(i, 0) for i in range(w)]+[at(nu, j) for j in range(1, nv+1)]+[at(i, nv) for i in range(nu-1, -1, -1)]+[at(0, j) for j in range(nv-1, 0, -1)]
    return rounded(Solid.of(P, F+[[a, b, k+b, k+a] for a, b in zip(rim, rim[1:]+rim[:1])]))


def strips(S, n, nv=6, odd=0, lift=.006, t=.02, wide=1, each=2, v=(0, 1)): return [skin(S, wide, nv, t, (i/n, (i+1)/n), v, lift) for i in range(odd, n, each)]


def _plaque(S, ring_, mid, lift, t):
    P = [p for i, p in enumerate(ring_) if np.hypot(*np.subtract(p, ring_[i-1])) > 1e-6]; n = len(P)
    if n < 3: return []
    half = [tuple((np.array(p)+mid)/2) for p in P]; V = [lifted(S, *q, d) for d in (lift, lift-t) for q in [*P, *half, mid]]; k = 2*n+1; F = []
    for i in range(n): j = (i+1) % n; a = [[i, j, n+j, n+i], [n+i, n+j, 2*n]]; F += a+[[k+x for x in q[::-1]] for q in a]+[[i, j, k+j, k+i]]
    return [rounded(Solid.of(V, F))]


def diamonds(S, nu, nv, odd=0, lift=.006, t=.02, k=1.):
    """Every other diamond of a harlequin pattern `nu` by `nv` half-diamonds. The rest is what lies underneath."""
    out = []; hold = lambda p: (min(max(p[0], 0.), 1.), min(max(p[1], 0.), 1.))
    for i in range(odd, nu+1, 2):
        for j in range(odd, nv+1, 2):
            q = [hold(((i+k*x)/nu, (j+k*y)/nv)) for x, y in ((1, 0), (.5, .5), (0, 1), (-.5, .5), (-1, 0), (-.5, -.5), (0, -1), (.5, -.5))]; out += _plaque(S, q, tuple(np.mean(q, 0)), lift, t)
    return out


def decal(S, P, u, v, k, lift=.012, t=.03, turn=0., sub=2):
    """The outline `P` (across, up), `k` big, laid on the surface about (u, v)."""
    e = 5e-3; su, sv = np.linalg.norm(S(u+e, v)-S(u-e, v))/(2*e), np.linalg.norm(S(u, v+e)-S(u, v-e))/(2*e); s, c = math.sin(turn), math.cos(turn); P = [np.array(p, float) for p in P]; Q = [a+(b-a)*i/sub for a, b in zip(P, P[1:]+P[:1]) for i in range(sub)]
    return _plaque(S, [(u-(x*c-y*s)*k/su, v-(x*s+y*c)*k/sv) for x, y in Q], (u, v), lift, t)


STAR = [(r*math.sin(a), r*math.cos(a)) for i in range(10) for r, a in ((1 if i % 2 == 0 else .44, i*math.pi/5),)]


def coil(a, b, r, w, n, seg=14):
    """A spring from `a` to `b`: `n` turns of wire `w` thick."""
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); d /= L; p = np.cross(d, (.31, .17, .93)); p /= np.linalg.norm(p); q = np.cross(d, p); return tube([a+d*L*i/(n*seg)+r*(math.cos(2*math.pi*i/seg)*p+math.sin(2*math.pi*i/seg)*q) for i in range(n*seg+1)], w, 6, 1)


def spike(p, q, r, seg=6): return rod(p, q, r, .004, seg)


def bigtop(m, c, r, h, n, base='white', stripe_='body', trim='trim', drop=.12, points=0, posts=8, flag='body', squash=1., sag=.1, k=1.):
    """A tent roof: `n` gores, a scalloped (or pointed) skirt, a ball on every other seam and a pennant."""
    x, y, z = c; S = lathed([(.03, h), (r*.5, h*(.5-sag)), (r, 0)], c, 0, 2*math.pi, squash); m.add(base, skin(S, n, 5, .04), art='f'); m.add(stripe_, *strips(S, n, 5, 0, .008))
    at = lambda a, y_, g=0.: (x+(r+g)*math.cos(a), y+y_, z+(r+g)*squash*math.sin(a))
    for i in range(n):
        a, b = 2*math.pi*i/n, 2*math.pi*(i+1)/n; low = ((.5, -drop*1.5),) if points else ((.85, -drop*.72), (.5, -drop), (.15, -drop*.72)); m.add(stripe_ if i % 2 == 0 else base, hull([at(a+(b-a)*t, q, g) for t, q in ((0, .02), (1, .02), (1, -drop*.35), (0, -drop*.35), *low) for g in (-.015, .02)], .003))
    m.add(trim, lathe([(r-.02, .0), (r+.03, .0), (r+.03, .035), (r-.02, .035)], c, 'y', n*2) if squash == 1 else tube([at(a, .015, .01) for a in np.linspace(0, 2*math.pi, n*2+1)], .02, 6, 1), orb((x, y+h+.05*k, z), .06*k, 10, 8))
    for i in range(posts): a = 2*math.pi*(i+.5)/posts; p = at(a, .03, .0); m.add(trim, spike((p[0], p[1], p[2]), (p[0], p[1]+.24*k, p[2]), .035*k) if points else orb((p[0], p[1]+.05*k, p[2]), .045*k, 8, 6))
    m.add('iron', rod((x, y+h, z), (x, y+h+.20*k, z), .012*k, seg=6)); w = [(t, .035*math.sin(t*9)) for t in np.linspace(0, 1, 7)]
    m.add(flag, *[hull([(x+e, y+h+(.17+b+s*(1-t*.8)*.055)*k, z-(.0+t*.46)*k) for (t, b) in (p, q) for s in (1, -1) for e in (-.006, .006)], 0) for p, q in zip(w, w[1:])]); return S


def horn(path, r, squash=1., blunt=.7, across=(1, 0, 0)):
    """A tapering tube along `path`, `r` thick at its root and `squash` as wide as it is deep: u goes round, v along."""
    Q = curve(path, 5); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); A = np.array(across, float); L = np.linspace(0, 1, len(Q))
    def f(u, v, k=1.): q, t = (np.array([np.interp(v, L, X[:, i]) for i in range(3)]) for X in (Q, T)); a = A-t*(A@t); a /= np.linalg.norm(a); b = np.cross(t, a); w = k*r*max(1-v, 0)**blunt; return q+w*(squash*math.cos(2*math.pi*u)*a+math.sin(2*math.pi*u)*b)
    return surface(f, lambda u, v: f(u, v, 0))


def cape(path, w, across=(1, 0, 0), cup=.12, tip=.0, side=1):
    """A coat tail along `path`: u goes across it, v down. `side` is the face that patterns go on."""
    Q = curve(path, 5); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); A = np.array(across, float); L = np.linspace(0, 1, len(Q))
    def f(u, v): q, t = (np.array([np.interp(v, L, X[:, i]) for i in range(3)]) for X in (Q, T)); a = A-t*(A@t); a /= np.linalg.norm(a); b = np.cross(t, a); k = w*(.42+.95*v)*min(1, ((1.0-v)/.52)**.85+tip); return q+a*k*(u-.5)+b*cup*k*(1-(2*u-1)**2)
    def c(u, v): p = f(u, v); e = 1e-2; n = np.cross(f(min(u+e, 1), max(v, e))-f(max(u-e, 0), max(v, e)), f(u, min(v+e, 1))-f(u, max(v-e, 0))); return p-side*n*1e3
    return surface(f, c)


def crescent(c, R, a0, a1, w, t=.03, axis='z', n=9, root=.25):
    """A curved blade about `c`: from angle `a0`, where it is `root` of its width, to a point at `a1`."""
    out = []; at = {'z': lambda x, y, d: (c[0]+x, c[1]+y, c[2]+d), 'x': lambda x, y, d: (c[0]+d, c[1]+y, c[2]+x)}[axis]; W = lambda k: w*(root+(1-root)*math.sin(min(k/.45, 1)*UP) if k < .45 else math.cos((k-.45)/.55*UP)**.8)+.004
    for i in range(n): out.append(hull([at(q*math.cos(a), q*math.sin(a), d*e) for k in (i/n, (i+1)/n) for a in (a0+(a1-a0)*k,) for q, e in ((R, .15), (R-W(k)*.55, 1), (R-W(k), .4)) for d in (t, -t)], 0))
    return out


def truss(p, q, w, h, n, r=.022, k=.6):
    """A square lattice girder from `p` to `q` along z."""
    p, q = np.array(p, float), np.array(q, float); at = lambda i, sx, sy: tuple(p+(q-p)*i/n+[sx*w, sy*h, 0]); out = [rod(at(0, a, b), at(n, a, b), r, seg=7) for a in (1, -1) for b in (1, -1)]
    for i in range(n): u, v = (1, -1) if i % 2 else (-1, 1); out += [rod(at(i, a, u), at(i+1, a, v), r*k, seg=6) for a in (1, -1)]+[rod(at(i, u, 1), at(i+1, v, 1), r*k, seg=6)]
    return out


def pendant(m, c, k=1., chain_='trim', gem='body'):
    """A bell or a jewel on a short chain, hanging from `c`."""
    x, y, z = c; m.add(chain_, rod(c, (x, y-.13*k, z), .012*k, seg=6), orb((x, y-.17*k, z), .055*k, 10, 7)); m.add(gem, lathe([(0, -.46*k), (.07*k, -.32*k), (.035*k, -.22*k), (0, -.22*k)], c, 'y', 6))
