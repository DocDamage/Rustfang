"""Shared anatomy: sheet pixels to space, projected paint, heads, eyes, mouths, hands and the 30-odd core bones."""
import numpy as np
from kit import *
import ink

BLACK = rgb(0x120d13)

class Figure:
    """`k` metres per sheet pixel. `front`, `side`, `back` are the pixel columns of the figure's axis in each view;
    the side view shows the left of the body, facing left."""
    def __init__(self, sheet, k, ground, front, side, back, tone=None):
        self.sheet, self.k, self.ground = sheet, k, ground
        self.front, self.side, self.back = front, side, back
        self.tone = tone or (lambda c: c)
        self.grids, self.bones, self.meta = [], [], {}
    # Space ---------------------------------------------------------------
    def X(self, px): return (np.asarray(px, 'f')-self.front)*self.k
    def Y(self, py): return (self.ground-np.asarray(py, 'f'))*self.k
    def Z(self, px): return (self.side-np.asarray(px, 'f'))*self.k
    def at(self, x, y, side):
        """x in pixels from the axis, y a sheet row, side a column of the side view."""
        x, y, side = np.broadcast_arrays(*(np.asarray(v, 'f') for v in (x, y, side)))
        return np.stack([x*self.k, self.Y(y), self.Z(side)], -1)
    def add(self, *grids):
        for g in grids: self.grids.append(orient(g))
        return grids[0]
    def ring(self, y, left, right, front, back, power=2.2, x=None, z=None):
        """One loft row from front-view edges and side-view edges, all in pixels."""
        cx = (left+right)/2 if x is None else x
        cz = (front+back)/2 if z is None else z
        k = self.k
        return [self.X(cx), self.Y(y), self.Z(cz), (cx-left)*k, (right-cx)*k, (cz-front)*k, (back-cz)*k, power]
    def rows(self, table, step=6, power=2.2, **kw):
        """Resamples (y, left, right, front, back[, power]) every `step` pixels, keeping the given rows."""
        t = np.asarray([list(r)+[power]*(6-len(r)) for r in table], 'f')
        ys = np.unique(np.concatenate([t[:, 0]]+[np.linspace(a, b, max(2, int(np.ceil((b-a)/step))+1))
                                                 for a, b in zip(t[:-1, 0], t[1:, 0])]).round(3))
        body = curve_rows(t, ys)
        return [self.ring(y, *r[:4], power=r[4], **kw) for y, r in zip(ys, body)]
    # Paint ---------------------------------------------------------------
    def pixels(self, t, view):
        if view in t.g.attrs:
            p = t.get(view); return p[..., 0], p[..., 1]
        y = self.ground-t.P[..., 1]/self.k
        if view == 'front': return self.front+t.P[..., 0]/self.k, y
        if view == 'back': return self.back-t.P[..., 0]/self.k, y
        return self.side-t.P[..., 2]/self.k, y
    def look(self, t, view):
        c = self.sheet.sample(*self.pixels(t, view))
        return self.tone(c)
    def wrap(self, views=('front', 'back'), side=1., bias=0., base=None, hide=None):
        """Projects the drawing from whichever view faces each texel. `hide(view, x, y)` marks pixels where something
        else is drawn on top; those take the plain colour."""
        def paint(t):
            N = t.N; score = []
            for v in views:
                score.append(t.get(v+' weight') if v+' weight' in t.g.attrs else
                             {'front': N[..., 2]+bias, 'back': -N[..., 2], 'side': np.abs(N[..., 0])*side}[v])
            pick = np.argmax(np.stack(score), 0)
            out = np.zeros(t.P.shape, 'f')
            for i, v in enumerate(views):
                m = pick == i
                if not m.any(): continue
                c = self.look(t, v)
                if hide is not None and base is not None:
                    c = ink.over(c, base, hide(v, *self.pixels(t, v)).astype('f'))
                out[m] = c[m]
            return out
        return paint
    def flat(self, color, lines=()):
        color = rgb(color) if isinstance(color, int) else np.asarray(color, 'f')
        return lambda t: np.broadcast_to(color, t.P.shape)
    # Limbs drawn at an angle, modelled hanging straight --------------------
    def trace(self, path, view='front', step=7., limits=None, trim=1.5, level=True):
        """Walks a centre line on the sheet and measures the drawing to both sides of it.
        Returns arrays: distance along, centre xy, across xy, left and right reach."""
        p = curve(path, 200); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))])
        s = np.linspace(0, d[-1], max(3, int(round(d[-1]/step))+1))
        c = np.stack([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])], 1)
        if level: across = np.tile([1., 0.], (len(s), 1))
        else:
            T = unit(np.gradient(c, axis=0)); across = np.stack([T[:, 1], -T[:, 0]], 1)
        L, R = [], []
        for i, (q, n) in enumerate(zip(c, across)):
            lim = stations(limits, s[i]/d[-1]) if limits is not None else (90, 90)
            L.append(min(self.sheet.reach(q, -n), lim[0])-trim); R.append(min(self.sheet.reach(q, n), lim[1])-trim)
        return s, c, across, np.maximum(L, 2), np.maximum(R, 2)

def curve_rows(t, ys):
    """Monotone interpolation, so contours do not overshoot between drawn stations."""
    x = t[:, 0]; out = []
    for k in range(1, t.shape[1]):
        y = t[:, k]; h = np.diff(x); d = np.diff(y)/h; m = np.zeros(len(x))
        for i in range(1, len(x)-1):
            if d[i-1]*d[i] > 0: m[i] = 2*d[i-1]*d[i]/(d[i-1]+d[i])
        m[0], m[-1] = d[0], d[-1]
        i = np.clip(np.searchsorted(x, ys, 'right')-1, 0, len(h)-1); u = (ys-x[i])/h[i]
        out.append((2*u**3-3*u**2+1)*y[i]+(u**3-2*u**2+u)*h[i]*m[i]+(-2*u**3+3*u**2)*y[i+1]+(u**3-u**2)*h[i]*m[i+1])
    return np.stack(out, 1)

def spread(angle, k=.5):
    """Angle from the view axis to -1..1 across the drawing, easing the stretch at the edges."""
    a = np.clip(angle/(np.pi/2), -1, 1)
    return np.sin(a*np.pi/2)*(1-k)+a*k

# Head ----------------------------------------------------------------------
class Head:
    """Rings of (row, half width, front column, back column, power) in pixels, plus displacement for features."""
    def __init__(self, fig, table, bumps=(), seg=44, bones=None):
        self.fig = fig; self.k = fig.k
        t = np.asarray(table, 'f'); self.t = t
        a = np.linspace(-1, 1, seg+1); self.angles = np.pi*(a*.62+.38*a**3)
        ys = np.unique(np.concatenate([np.linspace(t[0, 0], t[-1, 0], 40), t[:, 0]]).round(2))
        self.ys = ys; self.bumps = bumps
        self.P = self.surface(np.broadcast_to(self.angles, (len(ys), seg+1)), np.repeat(ys[:, None], seg+1, 1))
        self.bones = bones
    def surface(self, angle, y, out=0., bumps=True):
        r = curve_rows(self.t, np.asarray(y).ravel()).reshape(*np.shape(y), 4)
        hw, front, back, power = [r[..., i] for i in range(4)]
        cz = (front+back)/2; hd = (back-front)/2
        s, c = np.sin(angle), np.cos(angle); p = 2/power
        x = np.sign(s)*np.abs(s)**p*(hw+out); z = np.sign(c)*np.abs(c)**p*(hd+out)
        z = z-cz+self.fig.side
        if bumps:
            for f in self.bumps: z = z+f(x, y)*(c > 0)
        return np.stack([x*self.k, self.fig.Y(y), z*self.k], -1)
    def depth(self, x, y):
        """Surface z (metres) at pixel offsets from the axis, front half."""
        x, y = np.broadcast_arrays(np.asarray(x, 'f'), np.asarray(y, 'f')); a = np.linspace(-1.5, 1.5, 81)
        out = np.empty(x.size, 'f')
        for i, (u, v) in enumerate(zip(x.ravel(), y.ravel())):
            q = self.surface(a, np.full(a.shape, np.clip(v, self.t[0, 0], self.t[-1, 0])))
            out[i] = np.interp(u*self.k, q[:, 0], q[:, 2])
        return out.reshape(x.shape)
    def on(self, x, y, lift=1.):
        """Points on the face, `lift` pixels proud of it."""
        z = self.depth(x, y)
        return np.stack([np.asarray(x, 'f')*self.k, self.fig.Y(y), z+lift*self.k], -1)
    def grid(self, paint, name='head'):
        P = self.P.copy(); P[:, -1] = P[:, 0]
        top = np.repeat(P[:1].mean(1, keepdims=True), P.shape[1], 1); low = np.repeat(P[-1:].mean(1, keepdims=True), P.shape[1], 1)
        g = Grid(name, np.vstack([top, P, low]), wrap=True, section='face', bones=self.bones, paint=paint, density=2.6, crease=70)
        a = np.broadcast_to(self.angles, P.shape[:2]); g.attrs['angle'] = np.vstack([a[:1], a, a[-1:]]).astype('f')
        return g

def between(head, name, upper, lower, cols, rows, lift, **kw):
    """A decal between two drawn curves on the face. Curves are (x, y) pixels; `rows` are 0..1 heights."""
    u, l = curve(upper, cols), curve(lower, cols); f = np.asarray(rows, 'f')[:, None, None]
    q = u[None]*(1-f)+l[None]*f
    g = Grid(name, head.on(q[..., 0], q[..., 1], lift), section='face', bones=head.bones, flip=False, density=3.2, crease=180, **kw)
    if u[-1, 0] < u[0, 0]: g.flip = True
    g.attrs['px'] = q.astype('f'); return g

def line(head, name, pts, lift, cols=14, color=BLACK, taper=True, **kw):
    """A brush line as geometry: rows of (x, y, half width)."""
    p = curve(pts, cols); T = unit(np.gradient(p[:, :2], axis=0)); n = np.stack([-T[:, 1], T[:, 0]], 1)
    q = np.stack([p[:, :2]-n*p[:, 2:3], p[:, :2], p[:, :2]+n*p[:, 2:3]])
    g = Grid(name, head.on(q[..., 0], q[..., 1], lift), section='face', bones=head.bones, density=1., crease=180,
             paint=lambda t: np.broadcast_to(color, t.P.shape), **kw)
    g.flip = bool(T[:, 0].sum() < 0); g.attrs['px'] = q.astype('f'); return g

def shift(head, g, fn):
    """Morph deltas from a pixel displacement field fn(x, y) -> (dx, dy, lift)."""
    x, y = g.attrs['px'][..., 0], g.attrs['px'][..., 1]
    dx, dy, dz = np.broadcast_arrays(*fn(x, y), x)[:3]
    base = head.on(x, y, 0); moved = head.on(x+dx, y+dy, 0); moved[..., 2] += dz*head.k
    return moved-base

def eye(head, side, upper, lower, iris, lash, under, brow, sclera, paint_iris, wide=6.5, name='eye'):
    """Layered cel eye with blink, focus, surprise and look morphs. Points are for the left eye; `side` mirrors."""
    flip = lambda pts: [[side*p[0], *p[1:]] for p in pts]
    up, low = curve(upper, 40), curve(lower, 40)
    top = lambda x: np.interp(np.abs(x), up[:, 0], up[:, 1]); bottom = lambda x: np.interp(np.abs(x), low[:, 0], low[:, 1])
    x0, x1 = up[0, 0], up[-1, 0]
    def lid(x, y): return np.clip((bottom(x)-y)/np.maximum(bottom(x)-top(x), .5), 0, 1.6)
    hump = lambda x: np.sin(np.pi*np.clip((np.abs(x)-x0)/(x1-x0), 0, 1))
    def moves(g, amount=1.):
        g.morph('Blink', shift(head, g, lambda x, y: (0, (bottom(x)-y)*(.96 if amount else 1)*(lid(x, y) > 0), 0)))
        g.morph('Focus', shift(head, g, lambda x, y: (0, 2.*hump(x)*lid(x, y), 0)))
        g.morph('Surprise', shift(head, g, lambda x, y: (0, -wide*hump(x)*lid(x, y)+1.5*hump(x)*(1-lid(x, y)), 0)))
        return g
    white = moves(between(head, f'{name} white', flip(upper), flip(lower), 13, np.linspace(0, 1, 6), .55, paint=sclera))
    ix, iy, r = iris
    xs = np.linspace(ix-r, ix+r, 11); h = np.sqrt(np.maximum(r*r-(xs-ix)**2, 0))
    a = np.maximum(iy-h, top(xs)); b = np.maximum(np.minimum(iy+h, bottom(xs)), a)
    f = np.linspace(0, 1, 8)[:, None]; q = np.stack([np.broadcast_to(xs*side, (8, 11)), a*(1-f)+b*f], -1)
    disc = Grid(f'{name} iris', head.on(q[..., 0], q[..., 1], .85), section='face', bones=head.bones, density=5, crease=180,
                paint=paint_iris, flip=side < 0)
    disc.attrs['px'] = q.astype('f'); disc.attrs['full'] = np.stack([q[..., 0]*side, q[..., 1]], -1).astype('f')
    moves(disc); disc.morph('Look', shift(head, disc, lambda x, y: (2.6, 0, 0)))
    lashes = moves(line(head, f'{name} lash', flip(lash), 1.5, 18))
    lashes.morphs['Blink'] = shift(head, lashes, lambda x, y: (0, (bottom(x)-top(x))*.9, 0))
    lashes.morphs['Surprise'] = shift(head, lashes, lambda x, y: (0, -wide*hump(x), 0))
    lashes.morphs['Focus'] = shift(head, lashes, lambda x, y: (0, 2.*hump(x), 0))
    lower_line = line(head, f'{name} under', flip(under), 1.1, 12)
    lower_line.morph('Surprise', shift(head, lower_line, lambda x, y: (0, 1.5*hump(x), 0)))
    b = line(head, f'{name} brow', flip(brow), 1.6, 14)
    inner = lambda x: 1-np.clip((np.abs(x)-x0)/(x1-x0), 0, 1)
    b.morph('Focus', shift(head, b, lambda x, y: (-side*.8, 2.2*inner(x)+.6, 0)))
    b.morph('Surprise', shift(head, b, lambda x, y: (0, -6.-2*inner(x), 0)))
    return [white, disc, lashes, lower_line, b]

def mouth(head, upper, lower, paint, drop=11., name='mouth', pen=1.1):
    """Upper teeth, throat, tongue and lower teeth share one strip; at rest the throat is folded shut.
    v < .4 upper teeth, .4-.86 throat, > .86 lower teeth."""
    rows = [0, .3, .62, .93, .945, .96, .975, .985, 1.]
    g = between(head, name, upper, lower, 17, rows, .7, paint=paint)
    low = np.asarray(lower, 'f'); x0, x1 = low[0, 0], low[-1, 0]
    hump = lambda x: np.clip(1-((x-(x0+x1)/2)/((x1-x0)/2))**2, 0, 1)**.7
    f = np.asarray([0, .02, .06, .12, .3, .52, .74, .88, 1.])[:, None]
    g.morph('Shout', shift(head, g, lambda x, y: (0, drop*hump(x)*f, 0)))
    a = line(head, name+' upper line', [[*p[:2], w] for p, w in zip(upper, np.sin(np.linspace(.35, 2.9, len(upper)))*pen)], 1.2)
    b = line(head, name+' lower line', [[*p[:2], w] for p, w in zip(lower, np.sin(np.linspace(.2, 2.95, len(lower)))*pen*.8)], 1.15)
    b.morph('Shout', shift(head, b, lambda x, y: (0, drop*hump(x), 0)))
    return [g, a, b]

# Hands ---------------------------------------------------------------------
def fist(fig, side, wrist, palm, paint, skin, finger=5.4, nail=None, bone='wrist', grip=11., thick=9.5, span=17., bare=.45):
    """A hand closed round a handle that runs front to back. `wrist` is the joint (x offset, row, side column) in
    pixels; `palm` its length. Returns grids and the handle centre."""
    k = fig.k; W = fig.at(side*wrist[0], wrist[1], wrist[2]); name = f'{"right" if side < 0 else "left"} '
    b = bone+('0' if side < 0 else '1'); out = []
    def P(x, y, z): return W+np.array([side*x, -y, z])*k      # x away from the body, y down, z forward
    rows = []
    for y, w, d, x in ((-6, .82, .62, 0), (4, .84, .66, 0), (.3*palm, 1., .88, 0), (.62*palm, 1.05, 1., .5), (.86*palm, 1., 1.03, 1.5), (palm, .66, .92, 2.5)):
        c = P(x, y, 0); rows.append([c[0], c[1], c[2], thick*w*k, thick*w*k, span*d*k, span*d*k, 2.7])
    c = P(3, palm+3, 0); rows.append([c[0], c[1], c[2], 1e-5, 1e-5, 1e-5, 1e-5, 2])
    out.append(loft(name+'palm', rows, 14, bones=b, paint=paint, crease=60))
    R = grip+finger; cx, cy = thick-R+2.5, palm+R*.42
    for i, z in enumerate((.74, .26, -.23, -.7)):
        size = finger*(1, 1.06, 1, .84)[i]; r = R*(1, 1.03, 1, .9)[i]; z = z*span
        ang = np.radians([28, -8, -52, -98, -142, -188, -216]); pts = [P(cx+r*np.cos(a), cy-r*np.sin(a), z) for a in ang]
        rad = np.array([.95, 1.1, 1, 1.04, .94, .9, .62])*size*k
        g = tube(name+f'finger {i}', pts, rad, 8, up=(0, 0, 1), n=15, bones=b, paint=paint, density=1.2)
        if skin is not None:
            g.paint = (lambda skin, glove: lambda t: np.where((t.get('along') > bare)[..., None], skin(t), glove(t)))(skin, paint)
        out.append(g)
    pts = [P(-thick*.2, palm*.22, span*.72), P(-thick*.75, palm*.52, span*1.12), P(-thick*1.1, palm*.9, span*1.2), P(-thick*.9, palm*1.24, span*1.02)]
    g = tube(name+'thumb', pts, np.array([1.25, 1.25, 1.06, .7])*finger*k, 8, up=(1, 0, 0), n=11, bones=b, paint=paint, density=1.2)
    if skin is not None:
        g.paint = (lambda skin, glove: lambda t: np.where((t.get('along') > bare+.1)[..., None], skin(t), glove(t)))(skin, paint)
    out.append(g)
    return out, P(cx, cy, 0)

# Bones ---------------------------------------------------------------------
def core(fig, hips, spine, chest, neck, face, jaw, chin, shoulder, elbow, wrist, hip, knee, ankle, toe, crown):
    """Joint positions as (x offset, row, side column) pixels; limbs are given for the left side."""
    A = lambda p: fig.at(*p); B = []
    def add(n, parent, a, b): B.append((n, parent, A(a), A(b)))
    add('hips', None, hips, spine); add('spine', 'hips', spine, chest); add('chest', 'spine', chest, neck)
    add('neck', 'chest', neck, face); add('face', 'neck', face, crown); add('jaw', 'face', jaw, chin)
    for i, q in enumerate((-1, 1)):
        m = lambda p: (q*p[0], *p[1:]); j = str(i)
        add('clavicle'+j, 'chest', (q*shoulder[0]*.3, shoulder[1]-6, shoulder[2]), m(shoulder))
        add('arm'+j, 'clavicle'+j, m(shoulder), m(elbow))
        add('elbow'+j, 'arm'+j, m(elbow), (q*elbow[0], elbow[1], elbow[2]-20))
        add('hand'+j, 'arm'+j, m(elbow), m(wrist)); add('wrist'+j, 'hand'+j, m(wrist), (q*wrist[0], wrist[1]+40, wrist[2]))
        add('leg'+j, 'hips', m(hip), m(knee)); add('knee'+j, 'leg'+j, m(knee), (q*knee[0], knee[1], knee[2]-30))
        add('shin'+j, 'leg'+j, m(knee), m(ankle)); add('foot'+j, 'shin'+j, m(ankle), m(toe))
    fig.bones += B; fig.joints = {n: (a, b) for n, _, a, b in B}
    fig.meta['stand'] = round(float(A(hips)[1]), 5)

def chain(fig, names, parent, points, kind, side, soft=1.):
    """Free-swinging links. `points` has one more entry than `names`."""
    P = [fig.at(*p) for p in points]
    for i, n in enumerate(names):
        fig.bones.append((n, names[i-1] if i else parent, P[i], P[i+1])); fig.joints[n] = (P[i], P[i+1])
    fig.meta.setdefault('chains', []).append(dict(bones=list(names), tip=[round(float(v), 5) for v in P[-1]], kind=kind, side=side, soft=soft))
    lengths = [np.linalg.norm(b-a) for a, b in zip(P[:-1], P[1:])]
    def weigh(Q, g):
        d = np.linalg.norm(Q-P[0], axis=-1); out = {}; left = np.ones(d.shape, 'f'); reach = 0
        w = smooth(d/(lengths[0]*.7)); out[parent] = left*(1-w); left = left*w
        for n, l in zip(names[:-1], lengths[:-1]):
            reach += l; w = smooth((d-reach+l*.35)/(l*.7)); out[n] = left*(1-w); left = left*w
        out[names[-1]] = left; return out
    return weigh
