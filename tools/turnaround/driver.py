"""Everything drivers share. A cast file gives rows, outlines and paths in sheet pixels; the silhouette is measured
and the drawing is laid over the surfaces from whichever view faces them."""
import numpy as np
from kit import *
from actor import *
from actor import curve_rows, spread
import ink, seam

VIEWS = ('front', 'back', 'side')
INK = rgb(0x120d13)

def fold(a): return np.where(np.abs(a) > np.pi/2, np.sign(a)*np.pi-a, a)
def turned(a): return (np.asarray(a, 'f')+np.pi) % (2*np.pi)-np.pi
def hexed(c): return rgb(c) if isinstance(c, (int, np.integer)) else np.asarray(c, 'f')

class Profile:
    """Rings of (row, left, right, front, back[, power]) in pixels. `axis` and `rear` are the columns of the middle
    in the front and back drawings."""
    def __init__(self, fig, rows, power=2.2, axis=None, rear=None):
        t = np.asarray([list(r)+[power]*(6-len(r)) for r in rows], 'f'); t = t[np.argsort(t[:, 0], kind='stable')]
        t[:, 0] += np.arange(len(t))*1e-3
        self.fig, self.t = fig, t
        self.axis, self.rear = axis, rear
    def mid(self, y): return self.fig.middle('front', y) if self.axis is None else self.axis
    def far(self, y): return self.fig.middle('back', y) if self.rear is None else self.rear
    def at(self, y):
        y = np.clip(np.asarray(y, 'f'), self.t[0, 0], self.t[-1, 0])
        return np.moveaxis(curve_rows(self.t, y.ravel()).reshape(*y.shape, 5), -1, 0)
    def grown(self, out, power=None):
        t = self.t.copy(); t[:, [1, 3]] -= out; t[:, [2, 4]] += out
        if power: t[:, 5] = power
        return Profile(self.fig, t, axis=self.axis, rear=self.rear)
    def point(self, a, y, out=0., dy=0.):
        l, r, f, b, p = self.at(y); s, c = np.sin(a), np.cos(a); e = 2/p; k = self.fig.k
        x = (l+r)/2+np.sign(s)*np.abs(s)**e*((r-l)/2+out); z = (f+b)/2-np.sign(c)*np.abs(c)**e*((b-f)/2+out)
        return np.stack([(x-self.mid(y))*k, self.fig.Y(y+dy), self.fig.Z(z)], -1).astype('f')
    def columns(self, a, y, ease=.35, dy=0.):
        l, r, f, b, _ = self.at(y); a = turned(a); y = np.broadcast_to(y+dy, a.shape)
        x = (l+r)/2+spread(fold(a), ease)*(r-l)/2*.985; z = (f+b)/2+spread(np.abs(a)-np.pi/2, ease)*(b-f)/2*.985
        return {'front': np.stack([x, y], -1).astype('f'), 'back': np.stack([self.far(y)-(x-self.mid(y)), y], -1).astype('f'),
                'side': np.stack([z, y], -1).astype('f')}
    def angle(self, x, y):
        """Angle on the front half at a column of the front drawing."""
        l, r, _, _, p = self.at(y); u = np.clip((np.asarray(x, 'f')-(l+r)/2)/((r-l)/2), -.999, .999)
        return np.arcsin(np.sign(u)*np.abs(u)**(p/2))
    def lay(self, view, x, y, out=0.):
        """Points on the surface under pixels of one view."""
        x, y = np.broadcast_arrays(np.asarray(x, 'f'), np.asarray(y, 'f')); l, r, f, b, p = self.at(y); k = self.fig.k
        if view == 'side':
            u = np.clip((x-(f+b)/2)/((b-f)/2), -.985, .985); h = (r-l)/2*(1-np.abs(u)**p)**(1/p)+out
            return np.stack([((l+r)/2-self.mid(y)+self.fig.lit*h)*k, self.fig.Y(y), self.fig.Z(x)], -1)
        c = x if view == 'front' else self.mid(y)-(x-self.far(y)); u = np.clip((c-(l+r)/2)/((r-l)/2), -.985, .985)
        h = (b-f)/2*(1-np.abs(u)**p)**(1/p)+out; z = (f+b)/2+(h if view == 'back' else -h)
        return np.stack([(c-self.mid(y))*k, self.fig.Y(y), self.fig.Z(z)], -1)

class Driver(Figure):
    """`lit` is the side of the body the side view shows: 1 its left, -1 its right."""
    def __init__(self, sheet, name, k, lit=1, tone=None, lean=None):
        super().__init__(sheet, k, sheet.ground, *sheet.views, tone or plain)
        self.lean = lean or {}; self.lit = lit; self.meta.update(driver=name); self.face_axis, self.face_rear = self.front, self.back; self.roll = self.drop = 0.
    def middle(self, view, y):
        """Column of the spine in a drawing. `lean` {view: [(row, column), ...]} straightens a figure drawn with a sway."""
        if view not in self.lean: return getattr(self, view)
        t = np.asarray(self.lean[view], 'f'); return np.interp(y, t[:, 0], t[:, 1])
    # Measuring -----------------------------------------------------------
    def run(self, view, y, at=None):
        """Edges of the solid run through a column, or None."""
        row = self.sheet.solid[int(round(y))]; x = int(round(getattr(self, view) if at is None else at))
        if not row[x]:
            near = [d for d in range(1, 9) if row[x-d] or row[x+d]]
            if not near: return None
            x = x-near[0] if row[x-near[0]] else x+near[0]
        a = b = x
        while a > 0 and row[a-1]: a -= 1
        while b < len(row)-1 and row[b+1]: b += 1
        return a+1., b-0.
    def measured(self, ys, front=(), side=(), power=2.2, inset=1.):
        """Rows for a Profile: the drawing's own edges, held inside the given limits [(row, low, high), ...]."""
        out = []
        for y in ys:
            row = [y]
            for view, lim in (('front', front), ('side', side)):
                lo, hi = stations(lim, y) if len(lim) else (-1e4, 1e4); at = np.clip(self.middle(view, y), lo+2, hi-2)
                r = self.run(view, y, at) or (lo, hi); a, b = max(r[0]+inset, lo), min(r[1]-inset, hi)
                row += [a, b] if b-a > 3 else [lo, hi]
            out.append(row+[power(y) if callable(power) else power])
        return out
    # Paint ---------------------------------------------------------------
    def art(self, heal=(), base=None, over=None, turn=62., side=True, only=None):
        """Lays the drawing on. `heal` lists (view, outline) to paint out; `only` {view: outline} keeps the drawing
        inside an outline and uses `base` elsewhere; `side` False leaves the side view out, 'lit' uses it on one side."""
        layer = self.sheet.heal([h[1] if len(h) == 2 else (h[1], hexed(h[2])) for h in heal], cloth=True) if len(heal) else self.sheet.cloth(); base = None if base is None else hexed(base)
        filled = (np.abs(layer-self.sheet.cloth()).max(2) > 1e-4).astype('f') if layer is not None else None
        def paint(t):
            views, holes = [], []; far = np.abs(np.median(t.P[..., 0]))/self.k; in_front = self.forearms() if far < getattr(self, 'arm_x', 0)*.6 else None
            drawn = self.sheet.fill if layer is None else layer
            def inside(v, q, c):
                if only and base is not None:
                    if v in only: return ink.over(np.broadcast_to(base, c.shape), c, ink.shape(q[..., 0], q[..., 1], only[v], 2.))
                    if only.get('*'): return np.broadcast_to(base, c.shape)
                return c
            at = [t.get(v) for v in VIEWS]
            for v, q in zip(VIEWS, at):          # the nearest pixels are enough to choose by
                look = lambda m: m[np.clip(q[..., 1].astype(int), 0, len(m)-1), np.clip(q[..., 0].astype(int), 0, m.shape[1]-1)]
                hole = np.zeros(q.shape[:2], 'f') if filled is None else look(filled)
                hole = np.where(look(self.sheet.solid), hole, 4)      # past the drawing's edge there are only streaks
                if in_front is not None: hole = np.maximum(hole, look(in_front)*np.where(hole > 0, 1, 3))
                views.append(inside(v, q, self.tone(look(drawn)))); holes.append(hole)
            share = seam.weights(t.get('angle'), views, holes, turn, side, self.lit); out = np.zeros(t.P.shape, 'f')
            for v, q, part in zip(VIEWS, at, share):
                m = part > 0
                if m.any(): out[m] += inside(v, q[m], self.tone(self.sheet.sample(q[m][:, 0], q[m][:, 1], art=layer)))*part[m][:, None]
            return over(t, out) if over else out
        return paint
    def forearms(self):
        """Where the drawings show forearms and hands: whatever lies behind them was never drawn."""
        if getattr(self, 'forearms_', None) is None:
            h, w = self.sheet.solid.shape; m = np.zeros((h, w), 'f'); X, Y = np.meshgrid(np.arange(w)+.5, np.arange(h)+.5); from_ = self.rows_['elbow']-self.arm_top
            paths = [(A['c'][A['s'] >= from_], (A['L']+A['R'])[A['s'] >= from_]/2) for A in self.arm_art.values()]
            if self.arm_side is not None: s = np.asarray(self.arm_side, 'f'); s = s[len(s)//2:]; paths.append((s[:, :2], s[:, 2]))
            for c, r in paths:
                if len(c) < 2: continue
                way = unit(c[-1]-c[-2]); wide = float(np.max(r)); pts = [(p, q, u) for p, q, u in zip(c[:-1], c[1:], r)]+[(c[-1], c[-1]+way*wide*1.9, wide*.95)]
                for p, q, u in pts:
                    x0, y0 = np.maximum(np.minimum(p, q)-u-4, 0).astype(int); x1, y1 = (np.maximum(p, q)+u+5).astype(int); b = slice(y0, max(y1, y0)), slice(x0, max(x1, x0)); m[b] = np.maximum(m[b], ink.segment(X[b], Y[b], p, q)[0] < u+3)
            self.forearms_ = (m > 0).astype('f')
        return self.forearms_
    def pick(self, x, y, r=5):
        """The main lit colour round a pixel of the sheet, as it will look on the model."""
        p = self.tone(self.sheet.fill[y-r:y+r+1, x-r:x+r+1]).reshape(-1, 3); m = p.max(1); return np.median(p[m >= np.quantile(m, .45)], axis=0).astype('f')
    def raw(self, x, y, r=5):
        """The same before grading, for `heal`, which is graded with the rest of the drawing."""
        p = self.sheet.fill[y-r:y+r+1, x-r:x+r+1].reshape(-1, 3); m = p.max(1); return np.median(p[m >= np.quantile(m, .45)], axis=0).astype('f')
    def lie(self, prof, view, pts, out=3.):
        """Sheet pixels of one view as (x, row, side column) points lying on rings, for ribbons, chains and straps."""
        p = np.asarray(pts, 'f'); P = prof.lay(view, p[:, 0], p[:, 1], out); return [(float(a/self.k), float(self.ground-b/self.k), float(self.side-c/self.k)) for a, b, c in P]
    def planar(self, heal=(), side=True):
        """The same for free shapes: straight projection by normal."""
        layer = self.sheet.heal([h[1] if len(h) == 2 else (h[1], hexed(h[2])) for h in heal]) if len(heal) else None
        def paint(t):
            N = t.N; pick = np.argmax(np.stack([N[..., 2], -N[..., 2], np.abs(N[..., 0])*(.6 if side else 0)]), 0); out = np.zeros(t.P.shape, 'f')
            head = t.g.section == 'face'; y = self.ground-t.P[..., 1]/self.k; ax, re = (self.face_axis, self.face_rear) if head else (self.middle('front', y), self.middle('back', y)); x = t.P[..., 0]/self.k
            for i, c in enumerate((ax+x, re-x, self.side-t.P[..., 2]/self.k)):
                m = pick == i
                if m.any(): out[m] = self.tone(self.sheet.sample(c[m], y[m], art=layer))
            return out
        return paint
    def profiled(self, color, edge=.5):
        """The side drawing on the flanks of a shape and plain colour in front: long noses, beaks."""
        color, art = hexed(color), self.planar()
        def paint(t): m = np.abs(t.N[..., 0]) > edge; out = self.cloth(color, .7, 9)(t).copy(); a = art(t); out[m] = a[m]; return out
        return paint
    def crystal(self, color, light=1.22, dark=.62):
        """Flat facets, each in one tone."""
        color = hexed(color)
        def paint(t): v = t.N[..., 0]*.45+t.N[..., 1]*.7+np.maximum(t.N[..., 2], -.55*t.N[..., 2])*.55; c = np.where((v > .55)[..., None], np.clip(color*light, 0, 1), np.where((v > -.05)[..., None], color, color*dark)); return c.astype('f')
        return paint
    def folds(self, color, dark=.55, n=3.):
        """Long folds down a ribbon or tail of cloth."""
        color = hexed(color)
        def paint(t):
            a = t.get('along') if 'along' in t.g.attrs else t.v; s = np.sin(t.get('angle') if 'angle' in t.g.attrs else t.u*2*np.pi); w = s+.25*np.sin(a*9)+.1*np.sin(a*23); c = ink.over(np.broadcast_to(color, t.P.shape), color*dark, ink.cover(np.abs(w-.45)-.2*np.sin(np.pi*np.modf(a*n)[0]), .06))
            return ink.over(c, INK, np.maximum(ink.cover(np.abs(w+.2)-.05*np.sin(np.pi*np.modf(a*n+.4)[0]), .04), ink.cover(-(np.abs(s)-.94), .04)))
        return paint
    def cloth(self, color, dark=.55, gap=13):
        color = hexed(color)
        def paint(t):
            x, y = t.P[..., 2]*400+t.P[..., 0]*300, t.P[..., 1]*400
            return ink.over(np.broadcast_to(color, t.P.shape), color*dark, ink.hatch(x, y, .7, gap, .9, 1.1)*.7)
        return paint
    def metal(self, color, light=1.35):
        color = hexed(color)
        return lambda t: ink.over(ink.over(np.broadcast_to(color, t.P.shape), color*.5, (t.N[..., 1] < -.15).astype('f')),
                                  np.clip(color*light+.06, 0, 1), ((t.N[..., 1] > .45) & (t.N[..., 2] > .1)).astype('f'))
    # Surfaces ------------------------------------------------------------
    def dressed(self, g, prof, a, y, dy=0., ease=.35):
        a = np.broadcast_to(a, g.P.shape[:2]).astype('f'); g.attrs['angle'] = a
        g.attrs.update(prof.columns(a, np.broadcast_to(y, a.shape), ease, dy))
        return self.tilted(g)
    def tilted(self, g):
        """Heads are modelled upright; the front drawing may lean and sit higher or lower than the side one."""
        if g.section == 'face' and (self.roll or self.drop):
            x, v = g.attrs['front'][..., 0]-self.face_axis, g.attrs['front'][..., 1]-self.pivot; c, s = np.cos(self.roll), np.sin(self.roll)
            g.attrs['front'] = np.stack([self.face_axis+x*c-v*s, self.pivot+self.drop+x*s+v*c], -1).astype('f')
        return g
    def profile(self, rows, power=2.2, head=False):
        if isinstance(rows, Profile): return rows
        return Profile(self, rows, power, *((self.face_axis, self.face_rear) if head else (None, None)))
    def closed(self, name, rows, bones, paint=None, seg=28, step=6, power=2.2, caps=(True, True), section='body', **kw):
        """A solid from its rings, closed at both ends."""
        prof = self.profile(rows, power, section == 'face'); lo, hi = prof.t[0, 0], prof.t[-1, 0]
        ys = np.unique(np.concatenate([np.linspace(lo, hi, max(3, int(round((hi-lo)/step))+1)), prof.t[:, 0]]).round(2))
        keep = [ys[0]]
        for y in ys[1:]:
            if y-keep[-1] > .45 or y == ys[-1]: keep.append(y)
        ys = np.array(keep, 'f'); a = np.linspace(-np.pi, np.pi, seg+1); A, Y = np.meshgrid(a, ys)
        P = prof.point(A, Y); P[:, -1] = P[:, 0]; Pc = prof.columns(A, Y)
        for i, on in ((0, caps[0]), (-1, caps[1])):
            if on:
                mid = np.repeat(P[i:i+1 or None].mean(1, keepdims=True), seg+1, 1); P = np.vstack([mid, P] if i == 0 else [P, mid])
                Y = np.vstack([Y[:1], Y] if i == 0 else [Y, Y[-1:]]); A = np.vstack([A, A[:1]])
        g = Grid(name, P, wrap=True, section=section, bones=bones, paint=paint or self.art(), **kw)
        self.dressed(g, prof, A, Y); g.prof = prof; return self.add(g)
    def stack(self, name, rows, bones, paint=None, seg=26, fine=5., section='face', caps=(True, True), power=2.2, **kw):
        """Rings in any order, for hats and brims: (row, left, right, front, back[, power, pitch, roll]). Pitch lowers the
        front by that many pixels, roll lowers the figure's left."""
        k = self.k
        t = np.asarray([list(r)+[power, 0, 0][len(r)-5:] for r in rows], 'f'); out = [t[:1]]
        for p, q in zip(t[:-1], t[1:]):
            n = max(1, int(round(np.abs(q[:5]-p[:5]).max()/fine))); out.append(p+(q-p)*(np.arange(1, n+1)/n)[:, None])
        t = np.vstack(out)
        for i, on in ((0, caps[0]), (-1, caps[1])):
            if on: e = t[i].copy(); e[1:3] = e[1:3].mean(); e[3:5] = e[3:5].mean(); t = np.vstack([e[None], t] if i == 0 else [t, e[None]])
        axis, rear = (self.face_axis, self.face_rear) if section == 'face' else (self.middle('front', t[:, :1]), self.middle('back', t[:, :1]))
        a = np.linspace(-np.pi, np.pi, seg+1); s, c = np.sin(a)[None], np.cos(a)[None]
        y, l, r, f, b, p, pitch, roll = [t[:, i:i+1] for i in range(8)]; e = 2/p
        sx, cz = np.sign(s)*np.abs(s)**e, np.sign(c)*np.abs(c)**e; Y = y+pitch*cz+roll*sx
        x = (l+r)/2+sx*(r-l)/2; z = (f+b)/2-cz*(b-f)/2
        P = np.stack([(x-axis)*k, self.Y(Y), self.Z(z)], -1); P[:, -1] = P[:, 0]
        g = Grid(name, P, wrap=True, section=section, bones=bones, paint=paint or self.art(), **kw)
        A = np.broadcast_to(a, P.shape[:2]).astype('f'); m = fold(A); ex = (l+r)/2+spread(m, .35)*(r-l)/2*.985
        g.attrs.update(angle=A, front=np.stack([ex, Y], -1).astype('f'), back=np.stack([rear-(ex-axis), Y], -1).astype('f'),
                       side=np.stack([(f+b)/2+spread(np.abs(A)-np.pi/2, .35)*(b-f)/2*.985, Y], -1).astype('f'))
        return self.add(self.tilted(g))
    def edge(self, prof, spec, a, first):
        """A hem: a row, [(degrees, row), ...] or {'front': [(x, row)...], 'back': ...} traced on the drawings."""
        if np.isscalar(spec): return np.full(a.shape, spec, 'f')
        if isinstance(spec, dict):
            y = np.full(a.shape, first, 'f')
            for _ in range(6):
                c = prof.columns(a, y, 0.); new = y.copy()
                for v, m in (('front', np.cos(a) >= 0), ('back', np.cos(a) < 0)):
                    line = np.asarray(spec.get(v) or [(prof.far(q)-(p-prof.mid(q)) if v == 'back' else prof.mid(q)-(p-prof.far(q)), q) for p, q in (spec['front'] if v == 'back' else spec['back'])], 'f')
                    line = line[np.argsort(line[:, 0], kind='stable')]; new[m] = np.interp(c[v][..., 0], line[:, 0], line[:, 1])[m]
                y = (y+new)/2
            return new
        t = np.asarray(sorted(spec), 'f'); d = np.degrees(turned(a))
        if t[0, 0] >= 0: d = np.abs(d)
        return np.interp(d, t[:, 0], t[:, 1]).astype('f')
    def drape(self, name, rows, top, bottom, bones, opening=None, paint=None, lining=None, trim=None, thick=2.2, seg=40, step=7, power=2.2,
              section='body', span=None, out=0., **kw):
        """Cloth hung on rings: coats, skirts, capes, collars, aprons, hair. `opening` [(row, left, right)] are the columns of the
        front edges; `span` (from, to) in degrees instead, 0 facing front and rising towards the figure's left."""
        prof = self.profile(rows, power, section == 'face'); mid = float(prof.t[:, 0].mean())
        if opening is not None:
            o = np.asarray(opening, 'f'); o = o[np.argsort(o[:, 0])]
        u = np.linspace(0, 1, seg+1); closed = opening is None and span is None
        if closed: a = np.linspace(-np.pi, np.pi, seg+1)
        elif span: a = np.radians(np.linspace(*span, seg+1))
        else:
            at = lambda y: (prof.angle(np.interp(y, o[:, 0], o[:, 2]), y), 2*np.pi+prof.angle(np.interp(y, o[:, 0], o[:, 1]), y))
            lo, hi = at(np.array(mid)); a = lo+(hi-lo)*u
        y0, y1 = self.edge(prof, top, a, mid), self.edge(prof, bottom, a, mid)
        n = max(3, int(np.ceil(np.abs(y1-y0).max()/step))+1); v = np.linspace(0, 1, n)[:, None]; A = np.broadcast_to(a, (n, seg+1)).copy(); Y = y0+(y1-y0)*v
        if opening is not None:
            for _ in range(3):
                lo, hi = at(Y); A = lo+(hi-lo)*u[None]
        P = prof.point(A, Y, out)
        if closed: P[:, -1] = P[:, 0]
        g = Grid(name, P, wrap=closed, section=section, bones=bones, paint=paint or self.art(), **kw)
        self.dressed(g, prof, A, Y); g.prof = prof; g.flip = False
        # Rows run down and angles run to the figure's left, so the outside is the default side.
        N = normals(g); axis = np.stack([np.interp(Y, prof.t[:, 0], (prof.t[:, 1]+prof.t[:, 2])/2-prof.mid(prof.t[:, 0]))*self.k, P[..., 1], self.Z(np.interp(Y, prof.t[:, 0], (prof.t[:, 3]+prof.t[:, 4])/2))], -1)
        if ((P-axis)*N).sum() < 0: g.flip = True
        g.tags.add('lining'); self.grids.append(g)
        if lining is not None:
            col = hexed(lining); inner = shell_(g, thick*self.k, paint=self.cloth(col, .6, 15)); inner.density = .45; self.grids.append(inner)
            for e in ('bottom', 'top')+(() if closed else ('left', 'right')):
                r = rim(g, inner, e, paint=self.flat(col*.7 if trim is None else hexed(trim))); r.tags.add('lining'); self.grids.append(r)
        return g
    def visor(self, name, hat, y, middle, half, reach, drop, bones='face', paint=None, under=0x17131a, seg=20, curl=0., shape=3., section='face', thick=2.5, tilt=0.):
        """The peak of a cap: grows out of a hat's ring at row `y`, `middle` degrees round, `half` degrees to each side; `tilt` lifts one end and drops the other."""
        prof = self.profile(hat, head=section == 'face'); t = np.linspace(-1, 1, seg+1); a = np.radians(middle+t*half); v = np.linspace(0, 1, 7)[:, None]; m = np.radians(middle); k = self.k
        base = prof.point(a, np.full(seg+1, y, 'f')); r = reach*(1-np.abs(t)**shape)*k; side = np.sin(a-m)*k
        P = base[None]+v[..., None]*(r[:, None]*np.array([np.sin(m), 0, np.cos(m)])+(side*reach*.12)[:, None]*np.array([np.cos(m), 0, -np.sin(m)]))
        P[..., 1] -= (v**1.4*drop*k*(1-np.abs(t)**shape))+curl*k*v*(t**2)-tilt*k*v*t*(1-np.abs(t)**6)
        g = Grid(name, P.astype('f'), section=section, bones=bones, paint=paint or self.planar(), crease=60); N = normals(g)
        if N[..., 1].mean() < 0: g.flip = not g.flip
        g.tags.add('lining'); inner = shell_(g, thick*k, self.flat(hexed(under))); self.grids += [g, inner]
        for e in ('bottom', 'left', 'right'): r = rim(g, inner, e, paint=self.flat(hexed(under)*.8)); r.tags.add('lining'); self.grids.append(r)
        return g
    def patch(self, name, view, outline, on, lift=3., rise=1.5, bones=None, paint=None, n=None, bevel=.82, **kw):
        """A raised piece cut from the drawing, lying on a surface: buckles, badges, pouches, pads."""
        prof = on.prof if isinstance(on, Grid) else on; o = np.asarray(outline, 'f')
        if len(o) == 4 and n is None: o = np.vstack([a+(b-a)*np.linspace(.04, .96, 4)[:, None] for a, b in zip(o, np.roll(o, -1, 0))])
        place = lambda u, v, w: prof.lay(view, u, v, w)
        g = plate(name, o, lift, place, bevel=bevel, rise=rise, n=n, bones=bones or (on.bones if isinstance(on, Grid) else 'chest'),
                  paint=paint or (lambda t: self.look(t, 'px')), **{'crease': 32, **kw})
        if view == 'back' or (view == 'side' and self.lit < 0): g.flip = not g.flip
        g = self.add(g); g.prof = prof; return g
    def rod(self, name, pts, half, bones, paint, flat=1., up=(0, 0, 1), seg=8, section='body', head=False, n=None, **kw):
        """A tube through (x from the middle, row, side column) pixels."""
        return self.add(tube(name, [self.at(*p) for p in pts], np.asarray(half, 'f')*self.k, seg, flat=flat, up=up, n=n or 5*len(pts), section=section, bones=bones, paint=paint, **kw))
    def drum(self, name, a, b, rings, bones, paint=None, section='body', seg=18, squash=1., up=(0, 1, 0), power=2., **kw):
        """Turned parts: tanks, lenses, snouts, gauges. `rings` [(share of the way from a to b, radius)]; squash is the height over the width."""
        A, B = self.at(*a), self.at(*b); T = unit(B-A); up = (0, 0, 1) if abs(np.dot(T, unit(np.asarray(up, 'f')))) > .97 else up; U = unit(np.asarray(up, 'f')-T*np.dot(up, T)); S = np.cross(U, T); r = np.asarray([(rings[0][0], 1e-3), *rings, (rings[-1][0], 1e-3)], 'f'); th = np.linspace(-np.pi, np.pi, seg+1); e = 2/power
        c, s = np.sign(np.cos(th))*np.abs(np.cos(th))**e, np.sign(np.sin(th))*np.abs(np.sin(th))**e
        P = (A+(B-A)*r[:, :1])[:, None]+self.k*r[:, 1:, None]*(s[None, :, None]*S+c[None, :, None]*U*squash); P[:, -1] = P[:, 0]
        g = Grid(name, P.astype('f'), wrap=True, section=section, bones=bones, paint=paint or self.planar(), **{'crease': 42, **kw})
        g.attrs.update(along=np.broadcast_to(r[:, :1], P.shape[:2]).astype('f'), ring=np.broadcast_to(np.concatenate([[0], np.ones(len(r)-2), [0]])[:, None], P.shape[:2]).astype('f'), radius=np.broadcast_to(r[:, 1:]/r[:, 1].max(), P.shape[:2]).astype('f')); return self.add(g)
    def blob(self, name, c, r, bones, paint=None, section='body', n=9, seg=18, power=2., roll=0., **kw):
        """An ellipsoid at (x, row, side column) with half sizes (across, up, along)."""
        t, a = np.linspace(0, np.pi, n), np.linspace(-np.pi, np.pi, seg+1); T, A = np.meshgrid(t, a, indexing='ij'); e = 2/power; w = lambda v: np.sign(v)*np.abs(v)**e
        x, y = w(np.sin(T))*w(np.sin(A))*r[0], w(np.cos(T))*r[1]; q = np.radians(roll); P = np.stack([x*np.cos(q)-y*np.sin(q), x*np.sin(q)+y*np.cos(q), w(np.sin(T))*w(np.cos(A))*r[2]], -1)*self.k+self.at(*c); P[:, -1] = P[:, 0]
        g = Grid(name, P.astype('f'), wrap=True, section=section, bones=bones, paint=paint or self.planar(), **kw); g.attrs['angle'] = A.astype('f'); return self.add(g)
    def burst(self, name, c, axis, r0, r1, n, width, bones, paint, droop=.2, rows=1, rise=8., section='body', seg=4, flat=.6, tip=.55, jitter=.12):
        """Bristles or spikes standing out all round an axis."""
        C = self.at(*c); T = unit(np.asarray(axis, 'f')); U = unit(np.cross(T, [.3, .1, 1])); S = np.cross(T, U); k = self.k; r = np.random.default_rng(len(self.grids)+3)
        for row in range(rows):
            for i in range(n):
                a = 2*np.pi*(i+.5*(row % 2)+r.uniform(-.2, .2))/n; d = U*np.cos(a)+S*np.sin(a); L = r1*(1+r.uniform(-jitter, jitter)); o = C-T*row*rise*k
                pts = [o+d*r0*k, o+d*(r0+L)*.5*k+T*2*k, o+d*L*k+np.array([0, -droop*(L-r0)*k, 0])]
                self.add(tube(f'{name} {row} {i}', pts, np.array([width*.6, width, width*tip])*k, seg, flat=flat, up=T, n=4, section=section, bones=bones, paint=paint(i) if paint.__code__.co_varnames[0] == 'seed' else paint, crease=50, density=.7))
    def cutout(self, name, view, outline, at, thick, bones, section='body', lean=0., paint=None, rise=1., bevel=.85, about=None, **kw):
        """A flat piece in the plane of one drawing: ears, wings, plates. `at` is its side column (front and back) or its distance from
        the middle (side); `lean` swings it back per pixel away from the middle."""
        o = np.asarray(outline, 'f'); head = section == 'face'; k = self.k
        def place(u, v, w):
            u, v = np.broadcast_arrays(np.asarray(u, 'f'), np.asarray(v, 'f'))
            if view == 'side': return np.stack([((at+(about-u)*lean*np.sign(at) if about else at+0*u)+np.sign(at)*w)*k, self.Y(v), self.Z(u)], -1)
            if head and view == 'front': u, v = self.level(u, v)
            x = u-(self.face_axis if head else self.middle('front', v)) if view == 'front' else (self.face_rear if head else self.middle('back', v))-u
            return np.stack([x*k, self.Y(v), self.Z(at+np.abs(x)*lean)+(w if view == 'front' else -w)*k], -1)
        g = plate(name, o, thick, place, bevel=bevel, rise=rise, section=section, bones=bones, paint=paint or (lambda t: self.look(t, 'px')), **{'crease': 40, **kw})
        N = normals(g); m = N.reshape(-1, 3).mean(0); want = {'front': m[2] > 0, 'back': m[2] < 0, 'side': m[0]*(np.sign(at) if view == 'side' else 1) > 0}[view]
        g.flip = not g.flip if not want else g.flip; return self.add(g)
    def under(self, paint, color=0x17131a):
        """Any paint, with undersides in shadow: hat brims, awnings, peaks."""
        color = hexed(color); return lambda t: ink.over(paint(t), color, (t.N[..., 1] < -.2).astype('f'))
    def ringed(self, color, dark=.5, n=9, tip=None):
        """Horn, bone and wrapped cloth: rings across the length."""
        color = hexed(color)
        def paint(t):
            a = t.get('along') if 'along' in t.g.attrs else t.v; th = t.get('angle') if 'angle' in t.g.attrs else t.u*2*np.pi; v = a*n+.12*np.sin(th*2+a*9); i = np.floor(v+.5); c = np.broadcast_to(color, t.P.shape); c = ink.over(c, color*dark, ink.cover(-(np.sin(th)-.62), .12)*.7)
            c = ink.over(c, INK, ink.cover(np.abs(v-i)-.07, .06)*(i > .5)*.85); return c if tip is None else ink.over(c, hexed(tip), (a > .82).astype('f'))
        return paint
    def quilt(self, color, dark=.55, gap=11.):
        color = hexed(color)
        def paint(t):
            x, y = (t.P[..., 2]+t.P[..., 0]*.7)/self.k, t.P[..., 1]/self.k; d = np.minimum(*(np.abs(np.modf(np.abs(v)/gap)[0]-.5)*gap for v in (x+y+500, x-y+500))); c = np.broadcast_to(color, t.P.shape); return ink.over(ink.over(c, color*dark, ink.cover(d-1.6, 1.2)*.5), INK, ink.cover(d-.55, .5))
        return paint
    def ribbon(self, name, pts, half, bones, paint, up=(0, 0, 1), flat=.12, section='body', n=None, **kw):
        """Hanging cloth: scarf tails, sashes, loose straps. Wide across, thin along `up`."""
        return self.add(tube(name, [self.at(*p) for p in pts], np.asarray(half, 'f')*self.k, 8, flat=flat, up=up, n=n or 5*len(pts), section=section, bones=bones, paint=paint, crease=70, **kw))
    def links(self, name, pts, size, bones, color=0x8d8790, thick=.3, section='body', gap=1.45):
        """A metal chain hanging along a path of (x from the middle, row, side column)."""
        p = curve([self.at(*q) for q in pts], 200); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); r = size*self.k
        n = max(2, int(d[-1]/(r*gap))); at = np.linspace(0, d[-1], n+1); at = (at[1:]+at[:-1])/2
        for i, s in enumerate(at):
            c = np.array([np.interp(s, d, p[:, j]) for j in range(3)]); T = unit(np.array([np.interp(min(s+r, d[-1]), d, p[:, j])-np.interp(max(s-r, 0), d, p[:, j]) for j in range(3)]))
            side = unit(np.cross(T, [0, 0, 1])); axis = unit(np.cross(side, T)) if i % 2 else side
            g = torus(f'{name} {i}', c, axis, r*.62, r*thick, 10, 5, ref=T, section=section, bones=bones, paint=self.metal(color), density=.7)
            v = g.P-c; g.P = (c+v+(v@T)[..., None]*T*.45).astype('f'); self.add(g)

def shell_(g, thickness, paint):
    N = normals(g)
    return Grid(g.name+' lining', g.P-N*thickness, wrap=g.wrap, section=g.section, bones=g.bones, paint=paint, crease=g.crease, flip=not g.flip, attrs=g.attrs, tags=('lining',))

def ragged(a0, a1, n, high, low, seed=1, slit=None):
    """A torn hem for `drape`: [(degrees, row)] running between the two rows given as numbers or functions of the angle."""
    r = np.random.default_rng(seed); f = lambda v, a: v(a) if callable(v) else v
    return [(a, f(low if i % 2 else high, a)+(f(low, a)-f(high, a))*r.uniform(-.3, .3)) for i, a in enumerate(np.linspace(a0, a1, n))]
def around(half, row, front, back, n=13, tilt=0.):
    """A ring of (x, row, column) points for fur and chains; `tilt` lowers the back."""
    m, d = (front+back)/2, (back-front)/2; return [(half*np.sin(a), row-tilt*np.cos(a), m-d*np.cos(a)) for a in np.linspace(-np.pi, np.pi, n)]

def circle(x, y, r, n=18, squash=1.): return [(x+r*np.cos(a), y+r*squash*np.sin(a)) for a in np.linspace(0, 2*np.pi, n, endpoint=False)]

def plain(c):
    """Keeps the sheet's colours, a touch fuller, with charcoal cloth lifted because the engine shades over it."""
    m, low = c.max(-1, keepdims=True), c.min(-1, keepdims=True); grey = c.mean(-1, keepdims=True); c = grey+(c-grey)*1.12
    dull = np.clip(1-(m-low)*5, 0, 1)*np.clip((m-.12)*12, 0, 1)*np.clip((.5-m)*5, 0, 1); return np.clip(c*(1+.24*dull), 0, 1)

def graded(gain=1.12):
    """The alternates were drawn on a darker page; this brings their colours back up."""
    return lambda c: plain(np.clip(c*np.asarray(gain, 'f'), 0, 1))
