"""What the Nightmares' machines share: coachwork, wire and artillery wheels, paddles, stacks, horns, and the robots' tin.

A coach is measured off its drawing. `X`, `Y` and `Z` turn a pixel of the row of vehicles into metres.
"""
from suit import *

OLD = METAL | dict(brass=paint(0xb48a3c, .55, .5), copper=paint(0xa8623a, .5, .55), black=paint(0x2f2d2e, .2, .5), rubber=paint(0x343331, .1, .5, ''), wood=paint(0x9a6a42, .1, .55, ''), leather=paint(0x6d2a2c, .25, .4, ''), glass=paint(0x3a4048, .85, .15, ''), bone=paint(0xdccfae, .15, .5), rope=paint(0xb39a6a, .05, .4, ''), hollow=paint(0x1d1a1b, .05, .2, ''), lamp=dict(hex=0xffe3a0), eye=dict(hex=0xffb52e), tail=dict(hex=0xff3a2a), fire=dict(hex=0xff8a1e))
H, F = hull, facet
q2 = lambda pts, b=.012: hull([(s*x, y, z) for s in (1, -1) for x, y, z in pts], b)                    # the same on both sides of the middle
slab = lambda pts, x0, x1, b=.010: hull([(x, y, z) for z, y in pts for x in (x0, x1)], b)              # a side view, pushed through
plate = lambda pts, z0, z1, b=.010: hull([(x, y, z) for x, y in pts for z in (z0, z1)], b)             # a front view, pushed through
cut_side = lambda pts, x0, x1, b=.008: prism(pts, x0, x1, 'x', b)                                      # the same for outlines with a dent in them
cut_front = lambda pts, z0, z1, b=.008: prism(pts, z0, z1, 'z', b)
twice = lambda solids: [s for a in solids for s in (a, a.flipped())]
round_ = lambda n, a0=0.: [a0+2*math.pi*i/n for i in range(n)]


class Coach(Robot):
    """`car` is dict(K, f, s, b, g, t=(column of z = 0, pixels along, row of the middle, pixels across)). `bot` is dict(K, f, s, b, g) and the limbs, in pixels of the robots' own row."""
    paper = dict(flame=(400, 401))                     # nothing painted on these is a flame
    def __init__(self, id, art, car, bot, rig=None, den=(0, .8, -.3, .12), **meta):
        n = NATIVE[id.removesuffix('-alt')]['rig'] | (rig or {}); up = n['hipHeight']; chest = up+n['waist']+n['chestRise']; K, g = bot['K'], bot['g']+512; low = lambda rows: [(x, y+512) for x, y in rows]
        px = dict(K=K, f=bot['f'], s=bot['s'], b=bot['b'], chest=g-K*chest, pelvis=g-K*up, head=g-K*(chest+n['neck'][1]), headK=bot.get('headK')) | {k: low(bot[k]) for k in ('arm', 'sarm', 'leg', 'sleg') if k in bot}
        super().__init__(id, art, den=den, px=px, rig=rig, **meta); self.c = car; k = car['K']; self.CAR = car_views((car['f'], k), car['s'], (car['b'], k), car['g'], k)
        if 't' in car: z0, along, mid, across = car['t']; self.CAR['t'] = View((0, 1, 0), (z0, 0, 0, -along), (mid, across, 0, 0), .55)

    X = lambda self, px: (px-self.c['f'])/self.c['K']
    Y = lambda self, py: (self.c['g']-py)/self.c['K']
    Z = lambda self, px: (self.c['s']-px)/self.c['K']
    def side(self, *pts): return [(self.Z(a), self.Y(b)) for a, b in pts]
    def face(self, *pts): return [(self.X(a), self.Y(b)) for a, b in pts]
    def put(self, name, bone, on_car, on_bone=(0, 0, 0), r=None, fold=.25, mirror=False, **k): return self.panel(name, self.CAR, bone, on_car, on_bone, r, fold, mirror, **k)

    def finish(self, out, plates, colors, **mounts): return super().finish(out, [p for p in plates if p[0] in self.parts], colors, **mounts)

    def wheel(self, name, c, r, bone, p, turn=(0, 0, 0), fold=1., **over): return self.keep(name, {}, at=c, fold=fold, radius=r, bone=bone, bot=dict(p=list(p), r=list(turn)), **over)

    def exhaust(self, at, r=.08, p=(.24, 0, -.6), turn=(.4, 0, 0), steel='iron', glow='ember'):
        """The jet every machine has, at the tail of the vehicle and on the robot's back."""
        self.keep('jetPipe', {}, at=at, fold=1., bone='chest', bot=dict(p=list(p), r=list(turn))); a, b = nozzle(r); back = lambda q: [s.turn((0, math.pi, 0)).move(*at) for s in q]; self.add(steel, back(a)); self.add(glow, back(b), glow=True)


# ---- coachwork ------------------------------------------------------------------------------------------------------------
BOAT = [(0, 0), (.40, .16), (.78, .42), (.96, .72), (1, 1)]
BARREL = [(math.cos(a)**.62 if math.cos(a) > 1e-9 else 0, .5+.5*math.copysign(abs(math.sin(a))**.62, math.sin(a))) for a in np.linspace(-UP, UP, 13)]
TUB = [(0, 0), (.80, .0), (.93, .06), (1, .3), (1, 1)]
HOOD = [(1, 0), (1, .35), (.97, .62), (.84, .85), (.55, .97), (0, 1)]


def form(rows, sec, smooth=4):
    """The left half of a body: `rows` are (z, half its width, bottom, top, how far its top leans ahead) from the front, `sec` the outline from the middle of the floor up."""
    R = np.array([(*r, 0)[:5] if len(r) == 4 else r for r in rows], float); s = np.array(sec, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(s, axis=0).T))]; L /= L[-1]; D = np.r_[0, np.cumsum(np.abs(np.diff(R[:, 0]))+1e-4)]; D /= D[-1]
    if smooth: t = np.linspace(0, len(R)-1, (len(R)-1)*smooth+1); C = np.stack([curve([(a, 0, 0) for a in R[:, i]], smooth)[:, 0] for i in range(5)], 1); D = np.interp(t, range(len(R)), D); R = C
    at = lambda u: [float(np.interp(u, D, R[:, i])) for i in range(5)]
    def f(u, v): z, w, y0, y1, lean = at(u); a, b = np.interp(v, L, s[:, 0]), np.interp(v, L, s[:, 1]); return np.array([max(w, 0)*a, y0+(y1-y0)*b, z+lean*b])
    def mid(u, v): z, w, y0, y1, lean = at(u); return np.array([0, (y0+y1)/2, z])
    S = surface(f, mid); S.at = at; S.height = lambda y: float(np.interp(y, s[:, 1], L)); return S


def shell(m, S, bands, nu=16, nv=8, t=.03, art='fsbt', both=True):
    """The body in bands of colour, each (from v, to v, colour)."""
    for v0, v1, c in bands: m.add(c, skin(S, nu, max(1, round(nv*(v1-v0))), t, v=(v0, v1)), art=art, both=both)


def line(S, r, u=(0, 1), v=(1, 1), n=14, lift=.0, seg=6): return tube([tuple(lifted(S, a, b, lift)) for a, b in zip(np.linspace(*u, n), np.linspace(*v, n))], r, seg, 1)


def studs(S, us, vs, r=.02, lift=.0): return [orb(tuple(lifted(S, u, v, lift)), r, 6, 4) for u in us for v in vs]


def fender(path, x0, x1, drop=.16, flat_=.25):
    """A sweeping wing along `path` in (z, y): u runs along it, v from its crown at x0 out to its lip at x1. A third number moves the lip there."""
    Q = curve([(*p[:2], p[2] if len(p) > 2 else x1) for p in path], 5); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[:, :2], axis=0), axis=1))]; L /= L[-1]
    def f(u, v): z, y, w = (np.interp(u, L, Q[:, i]) for i in range(3)); a = max(0, (v-flat_)/(1-flat_))*UP; return np.array([x0+(w-x0)*(flat_*min(v/flat_, 1)+(1-flat_)*math.sin(a)), y-drop*(1-math.cos(a)), z])
    return surface(f, lambda u, v: np.array([x0-.2, np.interp(u, L, Q[:, 1])-.6, np.interp(u, L, Q[:, 0])]))


def wing(m, S, color, trim='', nu=22, nv=5, t=.035, r=.022, art='sfbt', inner=0.):
    m.add(color, skin(S, nu, nv, t), art=art)
    if trim: m.add(trim, line(S, r, v=(1, 1), n=nu+1))
    if inner: m.add(color, line(S, r, v=(0, 0), n=nu+1))


def deck(m, w, z0, z1, y, n, color='wood', gap=.008, t=.03, art='t'):
    """Planks along the car between z0 and z1: `w` gives half the width at any z."""
    W = max(w(z) for z in np.linspace(z0, z1, 30)); E = np.linspace(-W, W, n+1); Z = np.linspace(z0, z1, 60)
    for a, b in zip(E, E[1:]):
        inside = [z for z in Z if w(z) >= max(abs(a), abs(b))-.35*(b-a)]
        if len(inside) > 1: m.add(color, H([(x, y+d, z) for x in (a+gap, b-gap) for d in (0, -t) for z in (min(inside), max(inside))], .004), art=art)


def pane(m, pts, axis, at, color='glass', rim='', d=.02, w=.03, glow=False):
    """A window: its outline in (x, y) looking along 'z', or in (z, y) looking along 'x', and a frame round it."""
    P = [(at, y, u) if axis == 'x' else (u, y, at) for u, y in pts]; e = np.array((1, 0, 0) if axis == 'x' else (0, 0, 1))*math.copysign(d, at); m.add(color, H([tuple(np.array(p)+e*k) for p in P for k in (0, .6)], 0), glow=glow)
    if rim: m.add(rim, *[rod(tuple(np.array(a)+e*.5), tuple(np.array(b)+e*.5), w*.5, seg=6) for a, b in zip(P, P[1:]+P[:1])])


def bench(m, c, w, h, d, n=5, color='leather', lean=.25):
    """A buttoned seat of upright rolls, with its cushion."""
    x, y, z = c
    for i in range(n): u = x-w/2+w*(i+.5)/n; m.add(color, rounded(rod((u, y, z), (u, y+h, z-h*lean), w/n*.56, w/n*.50, 9)), rounded(rod((u, y+.02, z+.02), (u, y+.04, z+d), w/n*.54, seg=9)))
    m.add(color, tube([(x-w/2, y+h*.9, z-h*lean*.9), (x, y+h*1.06, z-h*lean), (x+w/2, y+h*.9, z-h*lean*.9)], w/n*.42, 8, 4))


def steer(m, c, r, lean=.9, rim='brass', spokes=4, column=.4, face=1, handles=0):
    """A steering wheel leaning back by `lean`, or a ship's wheel with `handles`."""
    c = np.array(c, float); n = np.array([0, math.sin(lean), -math.cos(lean)*face]); b = np.array([0, math.cos(lean), math.sin(lean)*face]); a = np.array([1., 0, 0]); at = lambda q, k=1.: c+k*r*(math.cos(q)*a+math.sin(q)*b)
    m.add(rim, tube([at(q) for q in np.linspace(0, 2*math.pi, 21)], r*.075, 7, 1), *[rod(c, at(q), r*.05, seg=6) for q in round_(spokes, .4)], orb(c, r*.17, 10, 7))
    if handles: m.add(rim, *[rod(at(q), at(q, 1.30), r*.055, r*.08, 7) for q in round_(handles, .2)])
    if column: m.add('iron', rod(c-n*.02, c-n*column, r*.12, seg=8))


def wheel_joint(m, host, centre, rake):
    # The same local wheel and rake follow the host's entire path through the fold.
    parent = m.parts[host]['info']
    delta = np.array(centre)-parent['car']['p']
    folded = np.array(parent['bot']['p'])+parent.get('fold', 1.)*delta
    home = dict(p=list(centre), r=[rake, 0., 0.])
    packed = dict(p=folded.tolist(), r=home['r'])
    m.part('steeringWheel', m.CAR, (0, 0, 0), home, parent['bone'], packed,
           handwheel=-4.8, column=host, delay=parent['delay'])


def coach_wheel(m, host, c, r, rake, length, spokes):
    axis = np.array([0, -math.sin(rake), math.cos(rake)])
    def at(t): return np.array(c)+axis*t
    m.back(host)
    m.add('iron', rod(at(.012), at(length), .019, seg=12))
    m.add('brass', rod(at(.027), at(.062), .029, seg=12),
          rod(at(length*.65), at(length*.92), .022, .034, 12))
    wheel_joint(m, host, c, rake)
    m.add('wood', tube([(r*math.cos(a), r*math.sin(a), 0) for a in np.linspace(0, math.tau, 41)], .014, 9, 1))
    m.add('trim', disc(.041, .016, (0, 0, 0), 'z', 20, .005))
    m.add('brass', disc(.026, .009, (0, 0, -.02), 'z', 20, .003))
    for a in round_(spokes, -math.pi/2):
        m.add('trim', rod((0, 0, 0), (r*math.cos(a), r*math.sin(a), 0), .011, .007, 8))


def rail(m, pts, h, color='brass', r=.014, ball=.035, rope='rope', sag=.05):
    """Posts with a ball on each, and a rope or a bar from one to the next."""
    tops = [(x, y+h, z) for x, y, z in pts]; m.add(color, *[rod(p, q, r, seg=7) for p, q in zip(pts, tops)], *[orb(q, ball, 9, 7) for q in tops], *[disc(r*2.2, .012, p, 'y', 9, .004) for p in pts])
    if rope: m.add(rope, *[tube([a, ((a[0]+b[0])/2, (a[1]+b[1])/2-sag, (a[2]+b[2])/2), b], r*.9, 6, 4) for a, b in zip(tops, tops[1:])])


def pipes(m, color, paths, r=.04, collars='brass', steps=4):
    """Exhaust plumbing, with a collar at every bend."""
    for P in paths:
        m.add(color, tube(P, r, 9, steps))
        if collars: m.add(collars, *[orb(p, r*1.35, 9, 6, (1, 1, 1)) for p in P[1:-1]])


def tank(m, a, b, r, color='iron', band='brass', n=3, seg=16):
    """A riveted cylinder with hoops."""
    a, b = np.array(a, float), np.array(b, float); m.add(color, rounded(rod(a, b, r, seg=seg, bevel=r*.16))); u = (b-a)/np.linalg.norm(b-a); m.add(band, *[rod(p-u*r*.10, p+u*r*.10, r*1.07, seg=seg) for p in (a+(b-a)*t for t in np.linspace(.08, .92, n))])


def stack(m, P, r, color='black', band='brass', flare=1.25, n=2, seg=14, inside='hollow'):
    """A chimney along the path P, with a collar and a lip."""
    P = [np.array(p, float) for p in P]; Q = curve(P, 4) if len(P) > 2 else np.array(P); m.add(color, tube(P, r, seg, 4 if len(P) > 2 else 1)); e = Q[-1]-Q[-2]; e /= np.linalg.norm(e); s = Q[1]-Q[0]; s /= np.linalg.norm(s); top = Q[-1]
    m.add(band, rod(top-e*r*.7, top-e*r*.05, r*1.14, seg=seg), rod(top-e*r*.05, top+e*r*.14, r*flare, seg=seg), rod(Q[0], Q[0]+s*r*.4, r*1.2, seg=seg)); m.add(inside, rod(top+e*r*.02, top+e*r*.16, r*.86, seg=seg))
    for i in range(1, n): k = i/n*(len(Q)-1); j = int(k); q = Q[j]+(Q[min(j+1, len(Q)-1)]-Q[j])*(k-j); m.add(band, rod(q-s*r*.16, q+s*r*.16, r*1.12, seg=seg))


def lantern(m, c, r, d=.22, shell_='brass', rim='brass', glass='lamp', grid=True, face=(0, 0, 1), cone=.55):
    """A drum headlamp looking along `face`, with crossed wires over its glass."""
    c = np.array(c, float); n = np.array(face, float); n /= np.linalg.norm(n); u = np.cross((0, 1, 0), n); u /= np.linalg.norm(u); v = np.cross(n, u)
    m.add(shell_, rounded(rod(c-n*d, c-n*d*.45, r*cone, r*.95, 18)), rounded(rod(c-n*d*.45, c, r*.95, r*.98, 18))); m.add(rim, tube([c+r*(math.cos(a)*u+math.sin(a)*v) for a in np.linspace(0, 2*math.pi, 25)], r*.13, 7, 1)); m.add(glass, rod(c-n*.01, c+n*r*.10, r*.90, r*.62, 18), glow=glass in ('lamp', 'fire', 'eye', 'tail', 'spark', 'poison'))
    if grid: m.add(rim, *[rod(c+n*r*.09+w*k*r+x*math.sqrt(max(.84-k*k, .01))*r, c+n*r*.09+w*k*r-x*math.sqrt(max(.84-k*k, .01))*r, r*.028, seg=5) for w, x in ((u, v), (v, u)) for k in (-.4, 0, .4)])


def horn_bell(m, root, path, r0, r1, color='brass', inside='hollow', petals=0, steps=5, flare=2.2, seg=18, lip=''):
    """A gramophone's horn: a pipe along `path` that opens into a bell `r1` across, scalloped if it has petals."""
    Q = curve([root, *path], steps); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); L = np.linspace(0, 1, len(Q)); a0 = np.cross(T[-1], (0, 1, .01)); a0 /= np.linalg.norm(a0)
    def f(u, v): q, t = (np.array([np.interp(v, L, X[:, i]) for i in range(3)]) for X in (Q, T)); t /= np.linalg.norm(t); a = a0-t*(a0@t); a /= np.linalg.norm(a); b = np.cross(t, a); w = r0+(r1-r0)*v**flare*(1+(.09*math.cos(petals*2*math.pi*u) if petals else 0)*v**3); return q+w*(math.cos(2*math.pi*u)*a+math.sin(2*math.pi*u)*b)
    S = surface(f, lambda u, v: np.array([np.interp(v, L, Q[:, i]) for i in range(3)])); n = max(seg, petals*4); m.add(color, skin(S, n, 10, .018), art=''); m.add(lip or color, tube([tuple(S(u, 1.)) for u in np.linspace(0, 1, n+1)], r1*.05, 6, 1)); m.add(inside, rod(tuple(S.c(0, .62)), tuple(S.c(0, .66)), r0+(r1-r0)*.62**flare*.9, seg=12)); return S


def fangs(m, tops, L, r=.05, color='bone', lean=(0, 0, 0), way=-1, jag=.7):
    """A row of teeth from the points `tops`, long and short in turn."""
    m.add(color, *[spike(p, (p[0]+lean[0], p[1]+way*L*(1 if i % 2 == 0 else jag)+lean[1], p[2]+lean[2]), r*(1 if i % 2 == 0 else .85), 6) for i, p in enumerate(tops)])


def spikes(m, points, L, r, color='steel', seg=6): m.add(color, *[spike(p, tuple(np.array(p, float)+np.array(n, float)/np.linalg.norm(n)*L), r, seg) for p, n in points])


def grate(m, outline, z, n, bar='iron', glow='fire', across=0, d=.05, t=.022, along='x'):
    """Bars in front of a fire: `outline(k)` gives the low and high end of the bar at k from 0 to 1, as (x, y)."""
    K = np.linspace(0, 1, n); P = [outline(k) for k in K]; m.add(glow, *[H([(*q, z-d-e) for q in (*a, *b) for e in (0, .02)], 0) for a, b in zip(P, P[1:])], glow=True); m.add(bar, *[rod((*a, z), (*b, z), t, seg=6) for a, b in P[1:-1]])


# ---- wheels ---------------------------------------------------------------------------------------------------------------
def rubber(m, c, r, w, rim=.74, lugs=20, tread=.035, color='rubber'):
    """A narrow old tyre with blocks across it."""
    h = w/2; m.add(color, rounded(lathe([(r*rim, -h*.7), (r*(rim+.10), -h*.96), (r*.93, -h*.92), (r*.98, -h*.55), (r*.98, h*.55), (r*.93, h*.92), (r*(rim+.10), h*.96), (r*rim, h*.7)], c, 'x', 30)))
    if lugs: m.add(color, *[box((x*h*.48, r*.985, 0), (h*.82, r*tread*2, r*3.6/lugs), 0).turn((2*math.pi*(i+k*.5)/lugs, 0, 0)).move(*c) for i in range(lugs) for k, x in enumerate((-1, 1))])


def artillery(m, c, r, w, spokes=10, rim='brass', spoke='brass', hub='brass', rimR=.74, back='seam', thick=.055, cap=.16, disc_=''):
    """Spokes, felloe and hub, the same from inside and out."""
    h = w/2; m.add(rim, lathe([(r*(rimR-.10), -h*.62), (r*rimR, -h*.74), (r*rimR, h*.74), (r*(rimR-.10), h*.62)], c, 'x', 28)); m.add(spoke, *[rod((0, r*.12, 0), (0, r*(rimR-.06), 0), r*thick, r*thick*.8, 7).turn((a, 0, 0)).move(*c) for a in round_(spokes)])
    m.add(hub, lathe([(0, -h*.8), (r*cap*.7, -h*.8), (r*cap, -h*.4), (r*cap, h*.4), (r*cap*.9, h*.86), (r*cap*.55, h*1.04), (0, h*1.08)], c, 'x', 14)); m.add('iron', *[lathe([(0, 0), (r*.022, 0), (r*.022, h*.1), (0, h*.1)], (c[0]+h*.72, c[1]+r*(cap*.72)*math.cos(a), c[2]+r*cap*.72*math.sin(a)), 'x', 5) for a in round_(6)])
    if disc_: m.add(disc_, disc(r*(rimR-.08), h*.12, c, 'x', 24))


def wires(m, c, r, w, n=18, rim='brass', wire='chrome', hub='brass', rimR=.76):
    """A wire wheel: two crossed rows of thin spokes."""
    h = w/2; m.add(rim, lathe([(r*(rimR-.06), -h*.66), (r*rimR, -h*.76), (r*rimR, h*.76), (r*(rimR-.06), h*.66)], c, 'x', 28)); a_ = round_(n)
    m.add(wire, *[rod((c[0]+e*h*.55, c[1]+r*.12*math.cos(a), c[2]+r*.12*math.sin(a)), (c[0]+e*h*.05, c[1]+r*(rimR-.05)*math.cos(a+t), c[2]+r*(rimR-.05)*math.sin(a+t)), r*.016, seg=4) for i, a in enumerate(a_) for e, t in (((1, .26) if i % 2 else (1, -.26)), ((-1, .26) if i % 2 else (-1, -.26)))])
    m.add(hub, lathe([(0, -h*.8), (r*.13, -h*.7), (r*.13, h*.7), (r*.11, h*.95), (r*.06, h*1.15), (0, h*1.18)], c, 'x', 14))


def petals(m, c, r, n=12, color='white', heart='brass', axis='x', face=1, w=.30, t=.03, core=.26, squash=1., lean=.25):
    """A daisy about `c`, looking along `axis`."""
    at = {'x': lambda u, v, d: (c[0]+face*d, c[1]+v, c[2]-face*u), 'z': lambda u, v, d: (c[0]+face*u, c[1]+v, c[2]+face*d), 'y': lambda u, v, d: (c[0]+u, c[1]+face*d, c[2]-v)}[axis]
    for i in range(n):
        a = 2*math.pi*i/n; s, k = math.sin(a), math.cos(a); rot = lambda p, q: (p*k+q*s, (q*k-p*s)*squash); L = [(0, r*core*.7), (r*w*.34, r*.45), (r*w*.5, r*.78), (r*w*.26, r*.97), (0, r), (-r*w*.26, r*.97), (-r*w*.5, r*.78), (-r*w*.34, r*.45)]
        m.add(color, H([at(*rot(*p), d+t*lean*2*(abs(p[1])/r)) for p in L for d in (-t*.5, 0)]+[at(*rot(0, r*q), t*.9) for q in (.4, .8)], .002))
    m.add(heart, orb(c, r*core, 14, 9, {'x': (.55, 1, 1), 'z': (1, 1, .55), 'y': (1, .55, 1)}[axis]))


def paddle(m, c, r, w, n=12, board='red', rim='iron', hub='brass', spoke='iron', core=.24, out=1.04, inner=.36, t=.03):
    """A paddle wheel: boards between two hoops, on spokes."""
    h = w/2; m.add(rim, *[lathe([(r*.84, x-.025), (r*.96, x-.025), (r*.96, x+.025), (r*.84, x+.025)], c, 'x', 30) for x in (-h, h)], lathe([(r*inner, -h*.9), (r*(inner+.06), -h*.9), (r*(inner+.06), h*.9), (r*inner, h*.9)], c, 'x', 20))
    m.add(board, *[box((0, r*(out+.52)/2, 0), (w*.94, r*(out-.52), t), .006, (0, 0, 0)).turn((a+.22, 0, 0)).move(*c) for a in round_(n)], *[H([(x*h*.94, r*q, z*r) for x in (1, .86) for q, z in ((.44, .015), (.44, -.015), (.88, .15), (.88, -.11))], .004).turn((a, 0, 0)).move(*c) for a in round_(n)], art='')
    m.add(spoke, *[rod((x, 0, 0), (x, r*.9, 0), r*.03, seg=6).turn((a+.11, 0, 0)).move(*c) for a in round_(n//2) for x in (h*.7, -h*.7)]); m.add(hub, lathe([(0, -h*1.0), (r*core*.8, -h*1.0), (r*core, -h*.7), (r*core, h*.8), (r*core*.7, h*1.08), (r*core*.4, h*1.22), (0, h*1.26)], c, 'x', 16)); m.add('iron', *bolts([(c[0]+h*1.02, c[1]+r*core*.78*math.cos(a), c[2]+r*core*.78*math.sin(a)) for a in round_(8)], r*.03, .02, 'x'))


# ---- the robots' tin ------------------------------------------------------------------------------------------------------
def tin(m, bone, name, rows, color, trim='', squash=1., a=(0, 2*math.pi), at=(0, 0, 0), nu=18, t=.04, art='fsb', c=(0, 0), r=.018, side='', smooth=4, bands_=(), **k):
    """Round armour about a limb: `rows` are (radius, height) from the top."""
    S = lathed(rows, (c[0], 0, c[1]), *a, squash, smooth); m.on(bone, name, at, side, **k); m.add(color, skin(S, nu, max(2, len(rows)*2-2), t), art=art)
    if trim: m.add(trim, *[line(S, r, v=(q, q), n=nu+1) for q in (0, 1)], *[line(S, r, u=(q, q), n=9) for q in ((0, 1) if a[1]-a[0] < 6.2 else ())])
    for v0, v1, col in bands_: m.add(col, skin(S, nu, 1, t*.6, v=(v0, v1), lift=.012))
    return S


def guard(m, bone, name, outline, ridges, color, trim='', at=(0, 0, 0), t=.05, face='z', side='', r=.018, art='fsb', out=1, **k):
    """A folded plate with a rolled edge: `outline` in (across, up, depth)."""
    m.on(bone, name, at, side, **k); m.add(color, facet(outline, ridges, t, face, out), art=art); w = ON[face]
    if trim: P = [w(*p) for p in outline]; m.add(trim, *[rod(a, b, r, seg=6) for a, b in zip(P, P[1:]+P[:1])], *[orb(p, r*1.02, 6, 4) for p in P])


def joint(m, bone, name, r, w, color='brass', at=(0, 0, 0), cap='iron', **k):
    """A round pivot with a bolt in it, through the limb."""
    m.on(bone, name, at, **k); m.add(color, disc(r, w, at, 'x', 18)); m.add(cap, disc(r*.55, w*1.12, at, 'x', 12)); m.add('steel', *[lathe([(0, 0), (r*.14, 0), (r*.14, s*.02), (0, s*.02)], (at[0]+s*w*1.12, at[1], at[2]), 'x', 6) for s in (1, -1)])


def talons(m, bone, name, n=4, L=.42, palm=.15, color='steel', claw='bone', r=.045, at=(0, 0, 0), spread=.55, curl=.5, thumb=True, side=''):
    """A clawed hand: a palm, and fingers of two joints with a hooked nail on each."""
    m.on(bone, name, at, side); m.add('iron', rod((0, .04, 0), (0, -.10, 0), palm*.5, seg=12)); m.add(color, hull([(x*palm*.55, y, z*palm) for x in (1, -1) for y, z in ((-.06, .7), (-.06, -.7), (-palm*1.7, 1.), (-palm*1.7, -1.))], .02))
    rows = [((0, z*palm*.85), (.12, z*spread*.45)) for z in np.linspace(1, -1, n)]+([((-palm*.4, palm*1.0), (-.55, .55))] if thumb else [])
    for i, ((x, z), (dx, dz)) in enumerate(rows):
        k = L*(1 if 0 < i < n-1 else .88); p0 = np.array([x+.02, -palm*(1.6 if i < n else .7), z]); d = np.array([dx, -1, dz]); d /= np.linalg.norm(d); p1 = p0+d*k*.40; e = d+np.array([-curl*.6, 0, 0]); e /= np.linalg.norm(e); p2 = p1+e*k*.26; g = e+np.array([-curl*1.2, .1, 0]); g /= np.linalg.norm(g); p3 = p2+g*k*.55
        m.add(color, rod(p0, p1, r, r*.9, 7), orb(p1, r*1.15, 8, 6), rod(p1, p2, r*.9, r*.8, 7)); m.add(claw, *[rod(a, b, u, w, 7) for a, b, u, w in ((p2-e*.02, p2+g*k*.25+e*k*.05, r*.95, r*.6), (p2+g*k*.25+e*k*.05, p3, r*.6, .004))])


def clawfoot(m, name='claws', toes=3, L=.55, w=.24, color='steel', claw='bone', h=.18, back=True, r=.10):
    """Toes that end in nails, on the ground."""
    g = -m.R['ankle']; m.on('foot', name, (0, g*.5, .1)); m.add('iron', q2([(w*.6, g+.02, -.2), (w*.7, g+.02, .18), (w*.4, g+h*1.6, .1), (w*.4, g+h*1.6, -.16)], .02))
    for i, x in enumerate(np.linspace(-1, 1, toes)):
        d = np.array([x*.35, 0, 1]); d /= np.linalg.norm(d); p = np.array([x*w*.7, g+h*.9, .10]); q = p+d*L*.5+[0, -.01, 0]; m.add(color, rounded(rod(p, q, r, r*.85, 9)), orb(q, r*.95, 9, 6)); e = q+d*L*.5; m.add(claw, rod(q+d*.02, (q+e)/2+[0, .03, 0], r*.8, r*.5, 8), rod((q+e)/2+[0, .03, 0], (e[0], g+.02, e[2]), r*.5, .006, 8))
    if back: m.add(claw, rod((0, g+h*.8, -.18), (0, g+.02, -.18-L*.45), r*.7, .006, 8))



def heels(m, color='body', trim='brass', w=.13, toe=.46, name='heel', back=.24):
    """A pointed shoe on a high heel."""
    A = m.R['ankle']; g = -A; m.on('foot', name, (0, g*.4, .08)); q = lambda pts, b=.014: q2(pts, b)
    m.add(color, q([(w*.8, g+.02, toe*.55), (w*.2, g+.02, toe*1.12), (w*.9, g+.12, toe*.5), (w*.2, g+.10, toe*1.1), (w*.8, -.02, -.02), (w*.7, .03, -.14), (w*.6, g+A*.45, -.16), (w*.6, g+A*.30, .10)]), art='fs'); m.add(trim, q([(w*.85, g, toe*.5), (w*.2, g, toe*1.15), (w*.85, g+.03, toe*.5), (w*.2, g+.03, toe*1.15)], .004)); m.add(trim, rod((0, g+A*.55, -.12), (0, g, -back), .055, .028, 9), disc(.045, .015, (0, g+.015, -back), 'y', 10)); m.add('iron', disc(.09, w*1.0, (0, 0, 0), 'x', 14))


def arc_plate(c, r0, r1, a0, a1, x0, x1, n=10, b=0., long=1.):
    """Part of a ring about an axle at `c`, in degrees: 0 is ahead and 90 up."""
    A = np.radians(np.linspace(a0, a1, n+1)); at = lambda a, r, x: (x, c[1]+r*math.sin(a), c[2]+r*math.cos(a)*long); V = [at(a, r, x) for a in A for r, x in ((r0, x0), (r1, x0), (r1, x1), (r0, x1))]; k = 4
    return Solid.of(V, [[i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j] for i in range(n) for j in range(k)]+[[0, 1, 2, 3], [n*k+j for j in range(k)]]).bevel(b)




def chevrons(m, color, pts, z, t=.02): m.add(color, *[H([(x, y, z+d) for x, y in p for d in (0, t)], .003) for p in pts])


def pilot(m, w, y0, y1, z0, z1, n=6, bar='steel', frame='iron', r=.028, tip=.0):
    """A cowcatcher: bars fanned from a top beam down to a pointed shoe."""
    top = lambda k: (k*w*.62, y1, z0-abs(k)*.10); low = lambda k: (k*w, y0+tip*(1-abs(k)), z1-abs(k)*(z1-z0)*1.05)
    K = np.linspace(-1, 1, 2*n+1); m.add(bar, *[rod(top(k), low(k), r*(1.5 if abs(k) in (0, 1) else 1), seg=7) for k in K]); m.add(frame, *[rod(low(a), low(b), r*1.5, seg=7) for a, b in ((-1, 0), (0, 1))], *[rod(top(a), top(b), r*1.4, seg=7) for a, b in ((-1, 0), (0, 1))], *[orb(low(k), r*2, 8, 6) for k in (-1, 0, 1)])


def flues(m, x, z, y0, y1, r=.09, color='iron', collar='brass'):
    """What the chimneys stand on when they are on a robot's back."""
    m.on('chest', 'flues', (0, y0, z)); m.add(color, *[rod((s*x, y0, z), (s*x, y1, z), r, seg=10) for s in (1, -1)], *[rod((0, y0+.05, z+.10), (s*x, y0+.05, z), r*.8, seg=8) for s in (1, -1)]); m.add(collar, *[ring(r*.9, r*1.25, .03, (s*x, y1-.06, z), 'y', 14) for s in (1, -1)])


def bent(outline, at, thick=.03, ridges=(), bevel=.004):
    """A flat shape of any outline in (a, b), carried to its place by at(a, b, d)."""
    return facet([(a, b, 0) for a, b in outline], [[(*p, 0) if len(p) == 2 else p for p in r] for r in ridges], thick, 'z', 1, 0).bevel(bevel).warp(at)


def mothwing(m, at, outline, root, eye=None, r=.12, cols=('white', 'body', 'trim', 'blood', 'black'), t=.03, edge=.05, veins=None, squash=1.35, w=.016):
    """A moth's wing: a pale membrane in a dark border, veins from its root, and an eye on both faces."""
    pale, dark, vein, red, pupil = cols; m.add(pale, bent(outline, at, t), art=''); P = [np.array(p, float) for p in outline]; mid = np.mean(P, 0); In = [p+(mid-p)*min(edge*2.2/max(np.linalg.norm(mid-p), 1e-6), .5) for p in P]; n = len(P)
    for i in range(n): j = (i+1) % n; m.add(dark, Solid.of([at(*q, d) for d in (.012, -t-.012) for q in (P[i], P[j], In[j], In[i])], [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]))
    for i in (veins if veins is not None else range(n)): q = P[i]*.96+mid*.04; b = np.array(root, float); m.add(vein, tube([at(*(b+(q-b)*k+np.array([-(q-b)[1], (q-b)[0]])*.06*math.sin(math.pi*k)), -t*.5) for k in np.linspace(0, 1, 5)], w, 5, 1))
    if eye:
        for d, face in ((.018, 1), (-t-.018, -1)):
            for col, k, e in ((pupil, 1.0, 0), (red, .82, .006), (pupil, .26, .012)): Q = [(eye[0]+k*r*math.cos(a)*(1 if col != pupil or k > .5 else .8), eye[1]+k*r*squash*math.sin(a)) for a in round_(14)]; V = [at(*q, d+face*e) for q in Q]+[at(*q, d+face*(e-.014)) for q in Q]; f = list(range(14)); m.add(col, Solid.of(V, [f, [14+i for i in f[::-1]]]+[[i, (i+1) % 14, 14+(i+1) % 14, 14+i] for i in f]))


def antennae(m, x, y, z, reach=.6, color='trim', r=.018, bead=0, back=-.1, up=.4):
    """Two feelers that curl outwards."""
    for s in (1, -1):
        P = [(s*x, y, z), (s*(x+.10*reach), y+up*.75, z+back*.2), (s*(x+.45*reach), y+up*1.08, z+back*.7), (s*(x+.90*reach), y+up*.95, z+back), (s*(x+reach), y+up*.82, z+back)]; m.add(color, tube(P, r, 6, 4))
        if bead: m.add(color, *[orb(tuple(q), r*1.7, 6, 4) for q in curve(P, bead)[1::2]])
        else: m.add(color, orb(P[-1], r*2, 7, 5))


def leaf(m, color, path, w, across=(0, 0, 1), t=.035, cup=.10, trim='', art='fsb', face=(1, 0, 0), r=.016, tip=.72):
    """A long pointed plate along `path`, widest a third of the way down, bulging towards `face`."""
    Q = curve(path, 5); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); L = np.linspace(0, 1, len(Q)); A = np.array(across, float); N = np.array(face, float)
    def f(u, v): q, d = (np.array([np.interp(v, L, X[:, i]) for i in range(3)]) for X in (Q, T)); a = A-d*(A@d); a /= np.linalg.norm(a); b = np.cross(d, a); b = b if b@N > 0 else -b; k = w*(math.sin(min(v/.36, 1)*UP*.72+.28*UP) if v < .36 else max(math.cos((v-.36)/.64*UP), 0)**tip); return q+a*k*(u-.5)+b*cup*k*4*u*(1-u)
    S = surface(f, lambda u, v: np.array([np.interp(v, L, Q[:, i]) for i in range(3)])-N*.5); m.add(color, skin(S, 6, 12, t, v=(0, .985)), art=art)
    if trim: m.add(trim, *[line(S, r, u=(e, e), v=(0, .985), n=13) for e in (0, 1)], line(S, r, v=(0, 0), n=7))
    return S


# ---- tackle and timber -----------------------------------------------------------------------------------------------------
def twist(m, path, r=.05, strands=3, turns=5, color='rope', seg=5, steps=4):
    """A laid rope: strands wound round one another along `path`."""
    Q = curve(path, max(steps, 1)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; n = int(turns*5)+1; S = np.linspace(0, L[-1], n); P = np.array([[np.interp(s, L, Q[:, i]) for i in range(3)] for s in S]); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    a = np.cross(T, (.31, .9, .27)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(T, a)
    for k in range(strands): w = 2*math.pi*(turns*np.linspace(0, 1, n)+k/strands); m.add(color, rounded(tube(P+r*.52*(np.cos(w)[:, None]*a+np.sin(w)[:, None]*b), r*.58, seg, 1)))


def reel(m, c, r, w, flange=0., coil_='rope', side='iron', hub='iron', n=8, t=.04, seg=20):
    """A drum of cable on an axle along x: `r` to the outside of the coil, `flange` to the rim of its cheeks."""
    x, y, z = c; m.add(hub, disc(r*.6, w/2, c, 'x', 14)); m.add(coil_, *[rounded(lathe([(r*.62, -w/n*.5), (r*.93, -w/n*.48), (r, 0), (r*.93, w/n*.48), (r*.62, w/n*.5)], (x-w/2+w*(i+.5)/n, y, z), 'x', seg)) for i in range(n)])
    if flange: m.add(side, *[lathe([(0, -t/2), (flange, -t/2), (flange, t/2), (0, t/2)], (x+s*(w/2+t/2), y, z), 'x', seg+4) for s in (1, -1)]); m.add('steel', *[orb((x+s*(w/2+t), y+flange*.8*math.cos(a), z+flange*.8*math.sin(a)), .022, 6, 4) for s in (1, -1) for a in round_(8)], *[disc(r*.22, .04, (x+s*(w/2+t), y, z), 'x', 10) for s in (1, -1)])


def beam(m, a, b, w=.10, d=.10, color='wood', straps=0, strap='iron', up=(1, 0, 0), art=''):
    """A squared timber or girder from `a` to `b`, with iron straps."""
    a, b = np.array(a, float), np.array(b, float); u = (b-a)/np.linalg.norm(b-a); x = np.array(up, float); x = x-u*(x@u); x /= np.linalg.norm(x); y = np.cross(u, x); bar = lambda p, q, w, d: H([tuple(e+x*w*.5*i+y*d*.5*j) for e in (p, q) for i in (1, -1) for j in (1, -1)], .006); m.add(color, bar(a, b, w, d), art=art)
    for k in range(straps): p = a+(b-a)*(k+.5)/straps; m.add(strap, bar(p-u*.035, p+u*.035, w*1.16, d*1.16))


def sheave(m, c, r, w=.10, color='red', rim='iron'):
    """A pulley wheel in its cheeks."""
    m.add(color, disc(r, w*.5, c, 'x', 20)); m.add(rim, *[ring(r*.78, r*1.03, w*.12, (c[0]+s*w*.5, c[1], c[2]), 'x', 20) for s in (1, -1)], disc(r*.26, w*.8, c, 'x', 10))


def tackle(m, c, drop=.3, k=1., hook='iron', block='iron', rope='rope', kind='hook', gape=.0):
    """A pulley block on its falls, with a hook or a grab under it. `c` is where the rope comes from."""
    x, y, z = c; m.add(rope, *[rod((x+s*.05*k, y, z), (x+s*.05*k, y-drop, z), .014*k, seg=5) for s in (1, -1)]); y -= drop; m.add(block, box((x, y-.08*k, z), (.13*k, .24*k, .16*k), .03*k)); m.add('brass' if kind != 'grab' else block, disc(.055*k, .085*k, (x, y-.07*k, z), 'x', 12)); y -= .20*k
    if kind == 'hook': m.add(hook, rod((x, y+.04*k, z), (x, y-.05*k, z), .032*k, seg=8), tube([(x, y-.04*k, z), (x, y-.10*k, z+.02*k), (x, y-.18*k, z+.11*k), (x, y-.29*k, z+.10*k), (x, y-.34*k, z-.02*k), (x, y-.28*k, z-.13*k), (x, y-.20*k, z-.14*k)], .036*k, 8, 3), spike((x, y-.21*k, z-.14*k), (x, y-.10*k, z-.10*k), .036*k))
    else:
        m.add(hook, rod((x, y+.04*k, z), (x, y-.08*k, z), .05*k, seg=8), orb((x, y-.10*k, z), .07*k, 9, 6)); n = 4 if kind == 'grab' else 2
        for a in round_(n, .78 if n == 4 else 0): d = np.array([math.sin(a), 0, math.cos(a)]); P = [np.array([x, y-.10*k, z]), np.array([x, y-.10*k, z])+d*.16*k, np.array([x, y-.24*k, z])+d*.24*k, np.array([x, y-.38*k, z])+d*(.17+gape)*k, np.array([x, y-.46*k, z])+d*(.05+gape)*k]; m.add(hook, tube(P[:4], .034*k, 7, 3), spike(tuple(P[3]-(P[4]-P[3])*.1), tuple(P[4]), .036*k))


def barnacles(m, points, r=.05, color='bone', seed=5):
    """Little clusters of craters."""
    g = np.random.default_rng(seed)
    for (x, y, z), n in points:
        n = np.array(n, float); n /= np.linalg.norm(n); a = np.cross(n, (.3, .8, .5)); a /= np.linalg.norm(a); b = np.cross(n, a)
        for i in range(4): p = np.array([x, y, z])+(a*g.uniform(-1, 1)+b*g.uniform(-1, 1))*r*1.15*(i > 0); k = r*g.uniform(.55, 1.05); m.add(color, rod(tuple(p-n*k*.3), tuple(p+n*k*.75), k, k*.58, 7)); m.add('hollow', rod(tuple(p+n*k*.70), tuple(p+n*k*.79), k*.34, seg=6))


def shield_grille(m, c, O, n, d=.05, shell_='steel', bar='steel', back='hollow', lean=0., w=.12, along=True, r=.012):
    """A radiator with any outline: half of it in (x, y) from the top of the middle down to its foot, about `c`."""
    x, y, z = c; E = list(O)+[(-a, b) for a, b in O[::-1] if a > 1e-6]; at = lambda a, b, q: (x+a, y+b, z+q+lean*b); mid = np.mean([b for _, b in O])
    m.add(back, H([at(a*.92, mid+(b-mid)*.95, q) for a, b in E for q in (-d, -d*.4)], 0)); m.add(shell_, *[H([at(*q, e) for q in (p, p_, (p[0]*(1-w), mid+(p[1]-mid)*(1-w)), (p_[0]*(1-w), mid+(p_[1]-mid)*(1-w))) for e in (-d, d*.6)], .005) for p, p_ in zip(E, E[1:]+E[:1])])
    X = [a for a, _ in O]; k = int(np.argmax(X)); up, lo = O[:k+1], O[k:][::-1]; W = X[k]
    for q in np.linspace(-1, 1, n+2)[1:-1]: a = abs(q)*W; hi = np.interp(a, [p[0] for p in up], [p[1] for p in up]); lw = np.interp(a, [p[0] for p in lo], [p[1] for p in lo]); m.add(bar, rod(at(q*W, mid+(lw-mid)*.94, 0), at(q*W, mid+(hi-mid)*.94, 0), r, seg=5))


# ---- sound -----------------------------------------------------------------------------------------------------------------
def speaker(m, c, r, axis='x', face=1, cone='teal', rim='trim', surround='rubber', d=.35, cap=True):
    """A loudspeaker set into a ring, with bolts round its edge."""
    f = face; m.add(surround, lathe([(0, -f*r*d), (r, -f*r*d), (r, f*r*.06), (r*.86, f*r*.10), (r*.80, 0), (0, 0)] if f > 0 else [(0, 0), (r*.80, 0), (r*.86, f*r*.10), (r, f*r*.06), (r, -f*r*d), (0, -f*r*d)], c, axis, 26)); m.add(cone, lathe([(r*.10, -f*r*.16), (r*.80, f*r*.03), (r*.82, f*r*.05), (r*.80, f*r*.06), (r*.10, -f*r*.10)], c, axis, 26)); m.add(rim, ring(r*.84, r*.92, r*.05, tuple(np.array(c)+np.array({'x': (1, 0, 0), 'z': (0, 0, 1), 'y': (0, 1, 0)}[axis])*f*r*.07), axis, 26), ring(r*.46, r*.50, r*.012, tuple(np.array(c)-np.array({'x': (1, 0, 0), 'z': (0, 0, 1), 'y': (0, 1, 0)}[axis])*f*r*.03), axis, 24))
    if cap: m.add(rim, orb(c, r*.20, 12, 8, {'x': (.5, 1, 1), 'z': (1, 1, .5), 'y': (1, .5, 1)}[axis]))


# ---- dirt ------------------------------------------------------------------------------------------------------------------
def cage(m, color, paths, r=.035, knots='', mirror=True):
    """Bent tubing with a clamp at every corner."""
    for P in paths:
        S = [tube(P, r, 8, 1), *[orb(p, r*1.25, 8, 6) for p in P]]; m.add(color, *(twice(S) if mirror else S))
        if knots: m.add(knots, *(twice if mirror else list)([orb(p, r*1.5, 8, 6) for p in P[1:-1]]))


def spring(m, a, b, r, color='red', core='iron', n=7, w=.02):
    """A shock absorber in its coil."""
    m.add(color, coil(a, b, r, w, n)); a, b = np.array(a, float), np.array(b, float); m.add(core, rod(a, b, r*.42, seg=8), rod(a, a+(b-a)*.10, r*1.05, seg=10), rod(b-(b-a)*.10, b, r*1.05, seg=10))


def knobbly(m, c, r, w, colors=('rubber', 'rim', 'iron', 'trim'), lugs=15, rim=.50, holes=6):
    """A fat tyre for mud, its blocks wrapped down over the shoulders."""
    m.add('', tyre(c, r, w, 'dish', 0, rim, .05, holes=holes, colors=colors)); h = w/2
    for i in range(lugs):
        for s in (1, -1): a = 2*math.pi*(i+(.5 if s < 0 else 0))/lugs; m.add(colors[0], H([(s*x, r*y, r*z) for x, y, z in ((.02, 1.03, .13), (.02, 1.03, -.11), (h*.86, 1.02, .10), (h*.86, 1.02, -.15), (h*1.05, .84, .08), (h*1.05, .84, -.12), (.02, .93, .13), (h*.8, .8, -.1))], .008).turn((a, 0, 0)).move(*c), H([(s*x, r*y, r*z) for x, y, z in ((h*.98, .83, .055), (h*.98, .83, -.085), (h*1.03, .66, .03), (h*1.03, .66, -.05), (h*.8, .8, 0))], .004).turn((a+.16, 0, 0)).move(*c))


def floodlight(m, c, r, d=.12, shell_='shade', rim='trim', glass='lamp', post=.12):
    """A round lamp behind wire, on a stalk."""
    x, y, z = c; lantern(m, c, r, d, shell_, rim, glass, True); m.add('iron', rod((x, y-r*.9, z-d*.5), (x, y-r-post, z-d*.5), .018, seg=6))


# ---- honey -----------------------------------------------------------------------------------------------------------------
def honeycomb(m, S, nu, nv, w, h, r=.86, fill=(), hole='hollow', honey='honey', t=.012):
    """Cells cut in a panel: `S(u, v)` with the sides `w` by `h`, `nv` rows of `nu` cells."""
    R = min(w/(nu+.5)/math.sqrt(3), h/(1.5*nv+.5))
    for j in range(nv):
        for i in range(nu):
            c = ((i+.5+.5*(j % 2))*math.sqrt(3)*R, (1+1.5*j)*R); P = [((c[0]+R*r*math.sin(a))/w, (c[1]+R*r*math.cos(a))/h) for a in round_(6)]; m.add(honey if (i*7+j*3) % 11 in fill else hole, H([tuple(lifted(S, u, v, d)) for u, v in P for d in (-.004, t)], 0))


def drips(m, points, L=.16, r=.026, color='honey', out=(0, 0, 0)):
    """Honey running down from `points`, longer and shorter in turn."""
    for i, (x, y, z) in enumerate(points): k = L*(1, .5, .8, .35, .65)[i % 5]; m.add(color, orb((x, y, z), r*1.5, 8, 6), rod((x, y, z), (x+out[0]*k, y-k, z+out[2]*k), r*1.1, r*.7, 7), orb((x+out[0]*k, y-k, z+out[2]*k), r*1.0, 7, 5, (1, 1.4, 1)))


def jar(m, c, r, h, clay='clay', lid='cloth', a0=0.):
    """A stone jar with a cloth tied over it, and honey down its side."""
    x, y, z = c; m.add(clay, rounded(lathe([(0, 0), (r*.72, 0), (r*.98, h*.30), (r, h*.52), (r*.80, h*.78), (r*.62, h*.84), (0, h*.84)], c, 'y', 18)), art=''); m.add(lid, rounded(lathe([(r*.60, h*.80), (r*.86, h*.74), (r*.90, h*.80), (r*.68, h*.90), (r*.66, h*.98), (0, h)], c, 'y', 14))); m.add('leather', ring(r*.62, r*.72, h*.02, (x, y+h*.86, z), 'y', 16)); drips(m, [(x+r*.86*math.cos(a), y+h*.76, z+r*.86*math.sin(a)) for a in (a0, a0+.4, a0+.8)], h*.36, r*.12)


def hexes(m, R, y, z0, z1, n=6, r=.032, color='iron', k=1.0, x=0., studs_='steel'):
    """Straps in a honeycomb round a cylinder about the line (x, y), from z0 back to z1."""
    a = R*2*math.pi/n/math.sqrt(3)*k; at = lambda t, z: (x+R*1.02*math.sin(t), y+R*1.02*math.cos(t), z); E = {}; T = 2*math.pi/n; i = -1
    while z0-1.5*a*i > z1-a:
        for j in range(n):
            cz, ct = z0-1.5*a*i, (j+.5*(i % 2))*T; V = [(cz+a*math.cos(q), ct+T/math.sqrt(3)*math.sin(q)) for q in round_(6)]
            for p, q in zip(V, V[1:]+V[:1]):
                if all(z1-1e-6 <= w[0] <= z0+1e-6 for w in (p, q)): E[tuple(sorted((round(w[0], 3), round(w[1] % (2*math.pi), 3)) for w in (p, q)))] = (p, q)
        i += 1
    for p, q in E.values(): m.add(color, tube([at(p[1]+(q[1]-p[1])*k_, p[0]+(q[0]-p[0])*k_) for k_ in (0, .5, 1)], r, 6, 1))
    m.add(studs_, *[orb(at(t, z), r*1.35, 7, 5) for z, t in {w for e in E for w in e}])


# ---- gothic ----------------------------------------------------------------------------------------------------------------
def ogive(w, h, spring_=.55, n=5):
    """A pointed arch from (-w/2, 0) round to (w/2, 0)."""
    a = [(w/2*math.cos(q)**.8, h*(spring_+(1-spring_)*math.sin(q))) for q in np.linspace(0, UP, n+1)][:-1]; return [(-w/2, 0)]+[(-x, y) for x, y in a]+[(0, h)]+a[::-1]+[(w/2, 0)]


def lancet(m, at, w, h, rim='trim', r=.018, pane_='', drapes='', bars=0, d=.012, sill=True):
    """A pointed window: `at(a, b, out)` puts it on the wall. Curtains, a pane or nothing behind the tracery."""
    O = ogive(w, h); P = [at(a, b, d) for a, b in O]; m.add(rim, tube(P+([P[0]] if sill else []), r, 6, 1))
    if pane_: m.add(pane_, H([at(a, b, e) for a, b in O for e in (-.01, .004)], 0))
    if drapes:
        for s in (1, -1): D = [(s*w*.47, .02*h), (s*w*.47, h*.56), (s*w*.25, h*.86), (0, h*.97), (s*w*.10, h*.62), (s*w*.30, h*.36), (s*w*.26, .02*h)]; m.add(drapes, H([at(a, b, e) for a, b in D[:4]+D[4:5] for e in (0, .012)], .002), H([at(a, b, e) for a, b in (D[0], D[1], D[5], D[6]) for e in (0, .018)], .002)); m.add('trim', rod(at(s*w*.47, h*.36, .02), at(s*w*.28, h*.36, .024), r*.7, seg=5))
    for k in range(bars): a = w*((k+1)/(bars+1)-.5); m.add(rim, rod(at(a, 0, d), at(a, h*(.55+.45*math.sqrt(max(1-(2*a/w)**2, 0))), d), r*.7, seg=5))


def stained(m, S, nu, nv, cols, lead='trim', lift=.004, t=.012, u=(0, 1), v=(0, 1), seed=4, r=.008, jag=.30):
    """Leaded glass of many colours over a surface."""
    g = np.random.default_rng(seed); P = [[(np.clip(i+g.uniform(-jag, jag)*(0 < i < nu)+.5*(j % 2)*(0 < i < nu), 0, nu)/nu, (j+g.uniform(-jag, jag)*(0 < j < nv))/nv) for i in range(nu+1)] for j in range(nv+1)]; at = lambda p, d: tuple(lifted(S, u[0]+(u[1]-u[0])*p[0], v[0]+(v[1]-v[0])*min(p[1], 1), d))
    for j in range(nv):
        for i in range(nu): q = (P[j][i], P[j][i+1], P[j+1][i+1], P[j+1][i]); m.add(cols[int(g.integers(len(cols)))], *[H([at(p, d) for p in tri for d in (lift-t, lift)], 0) for tri in (((q[0], q[1], q[2]), (q[0], q[2], q[3])) if (i+j) % 2 else ((q[0], q[1], q[3]), (q[1], q[2], q[3])))]); m.add(lead, rod(at(q[0], lift+.003), at(q[3], lift+.003), r, seg=4), rod(at(q[0], lift+.003), at(q[1], lift+.003), r, seg=4))


def dragon(m, c, k, color='trim'):
    """A little silver dragon with its wings up, looking ahead."""
    T = lambda x, y, z: (c[0]+x*k, c[1]+y*k, c[2]+z*k); m.add(color, skin(horn([T(0, .1, -.55), T(0, .16, -.2), T(0, .30, .05), T(0, .62, .14), T(0, .74, .32)], .15*k, 1, .35), 8, 10, .01), H([T(*p) for p in ((.07, .82, .24), (-.07, .82, .24), (.05, .68, .58), (-.05, .68, .58), (0, .88, .30), (0, .70, .24))], .004), tube([T(0, .1, -.5), T(0, .04, -.75), T(0, .14, -.95)], .03*k, 5, 2), *[spike(T(s*.05, .84, .24), T(s*.09, 1.0, .06), .03*k, 5) for s in (1, -1)], *[rod(T(s*.08, .2, z), T(s*.1, -.02, z+.08), .035*k, seg=5) for s in (1, -1) for z in (.0, -.25)])
    for s in (1, -1): R_ = T(s*.06, .34, -.02); Q = [T(s*.30, .98, -.10), T(s*.62, 1.10, -.62), T(s*.44, .72, -.62), T(s*.36, .46, -.62), T(s*.16, .24, -.36)]; m.add(color, *[rod(R_, q, .022*k, .012*k, 5) for q in Q], *[H([R_, a, b, tuple(np.array(R_)+[.004, .004, .004])], .003) for a, b in zip(Q, Q[1:])])


def fleur(m, at, k, color='trim'):
    """A fleur-de-lis on a wall."""
    P = [[(0, 1), (.16, .55), (0, -.1), (-.16, .55)], [(.12, .1), (.46, .62), (.70, .40), (.52, .16), (.58, .40), (.40, .42)], [(-.34, .0), (.34, .0), (.34, -.14), (-.34, -.14)], [(0, -.1), (.18, -.5), (0, -.8), (-.18, -.5)]]
    for i, p in enumerate(P):
        for s in ((1, -1) if i == 1 else (1,)): m.add(color, H([at(s*a*k, b*k, d) for a, b in p for d in (0, .014)], .002))


def batwing(m, O, at, skin_='red', bone='trim', root=0, tips=(), t=.022, r=.03):
    """A web of leather between ribs. `O` is its outline, `tips` the corners the ribs run to."""
    m.add(skin_, bent(O, at, t), art=''); R_ = at(*O[root], 0); m.add(bone, *[rod(R_, at(*O[i], -t*.5), r, r*.35, 6) for i in tips]); m.add(bone, tube([at(*p, -t*.5) for p in O[root:tips[0]+1]], r*1.1, 6, 1))


# ---- the laboratory --------------------------------------------------------------------------------------------------------
def tesla(m, c, r, h, ball=.09, halo=(), turns=7, base='bronze', wire='copper', rim='trim'):
    """A copper coil on its stand, with a ball and rings of tube over it. `halo` is (radius, how far up) of each ring."""
    x, y, z = c; m.add(base, lathe([(0, 0), (r*1.5, 0), (r*1.5, h*.05), (r*1.15, h*.10), (r*1.1, h*.14), (0, h*.14)], c, 'y', 18), rod((x, y, z), (x, y+h, z), r*.42, seg=12)); m.add(wire, *[rounded(lathe([(r*.5, -h*.034), (r*.94, -h*.030), (r*1.04, 0), (r*.94, h*.030), (r*.5, h*.034)], (x, y+h*(.18+.66*(i+.5)/turns), z), 'y', 18)) for i in range(turns)])
    m.add(rim, *[tube([(x+R*math.cos(a), y+k*h, z+R*math.sin(a)) for a in np.linspace(0, 2*math.pi, 25)], r*.11, 7, 1) for R, k in halo], *[rod((x+r*.4*math.cos(a), y+k*h, z+r*.4*math.sin(a)), (x+R*math.cos(a), y+k*h, z+R*math.sin(a)), r*.06, seg=5) for R, k in halo for a in round_(4, .4)], rod((x, y+h*.84, z), (x, y+h*.92, z), r*.8, seg=14)); m.add(wire, orb((x, y+h+ball*.4, z), ball, 18, 12))


def glassware(m, c, w, h, seed=2):
    """What stands on a shelf in a laboratory: flasks, a retort, a coil. Lit from behind."""
    g = np.random.default_rng(seed); x, y, z = c; n = max(2, int(w/.16))
    for i in range(n):
        q = z-w/2+w*(i+.5)/n; k = h*g.uniform(.45, .9); t = int(g.integers(4))
        if t == 0: m.add('phial', rounded(lathe([(0, 0), (.055, 0), (.06, k*.5), (.022, k*.7), (.022, k), (0, k)], (x, y, q), 'y', 12)), glow=True)
        elif t == 1: m.add('phial', orb((x, y+.07, q), .065, 12, 8), glow=True); m.add('trim', rod((x, y+.12, q), (x, y+k, q), .018, seg=7))
        elif t == 2: m.add('copper', rounded(rod((x, y, q), (x, y+k*.7, q), .055, seg=12))); m.add('trim', rod((x, y+k*.7, q), (x, y+k*.8, q), .03, seg=8))
        else: m.add('trim', rod((x, y, q), (x, y+k, q), .012, seg=6), ring(.03, .05, .012, (x, y+k*.6, q), 'x', 12)); m.add('phial', rod((x, y, q), (x, y+k*.4, q), .045, seg=10), glow=True)


def rivets(m, S, n, vs, color='trim', r=.016, u=(.03, .97)): m.add(color, *studs(S, np.linspace(*u, n), vs, r, .004))


def vertebra(m, p, k, up, along, color='bone', wings_=1., rib_=0., way=(0, -1, 0)):
    """One bone of a spine at p. `along` is the way the spine runs and `up` where its thorn points."""
    a = np.array(along, float); a /= np.linalg.norm(a); u = np.array(up, float); u = u-a*(u@a); u /= np.linalg.norm(u); s_ = np.cross(a, u); T = lambda x, y, z: tuple(np.array(p)+k*(x*s_+y*u+z*a)); m.add(color, H([T(x, y, z) for x in (.34, -.34) for y in (.22, -.26) for z in (.34, -.34)]+[T(0, .36, 0)], .01), H([T(x, y, z) for x, y, z in ((.10, .20, .24), (-.10, .20, .24), (.08, .20, -.20), (-.08, .20, -.20), (0, .98, -.34), (.02, .9, -.2))], .006), *[H([T(s*x, y, z) for x, y, z in ((.28, .14, .18), (.28, -.14, .18), (.28, .1, -.16), (.80*wings_, .10, -.10), (.78*wings_, -.06, .04))], .006) for s in (1, -1)])
    if rib_: w = np.array(way, float); q = np.array(T(0, -.1, 0)); m.add(color, skin(horn([q, q+w*rib_*.45+u*k*.25, q+w*rib_*.8+u*k*.10, q+w*rib_-u*k*.2], k*.26, 1, .6), 7, 9, .012))
