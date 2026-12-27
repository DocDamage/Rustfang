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
