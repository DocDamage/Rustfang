"""Surface kit. Every piece is a grid of points, so topology, UVs, skinning and paint share one parameterisation.
Coordinates are the game's: metres, Y up, the figure faces +Z and its right hand is at -X."""
import numpy as np

def orient(g):
    """Turns closed pieces and face decals to look outwards. Linings and open cloth keep the side they were given."""
    if 'lining' in g.tags or not (g.wrap or g.section == 'face'): return g
    a, b, c, d = g.P[:-1, :-1], g.P[1:, :-1], g.P[1:, 1:], g.P[:-1, 1:]
    N = np.cross(b-a, d-a)+np.cross(d-c, b-c)
    if g.flip: N = -N
    away = ((a+b+c+d)/4-g.P.reshape(-1, 3).mean(0))*N if g.wrap else N[..., 2:]
    if away.sum() < 0: g.flip = not g.flip
    return g

def lerp(a, b, t): return a + (b-a)*t
def smooth(x):
    x = np.clip(x, 0, 1); return x*x*(3-2*x)
def unit(v):
    v = np.asarray(v, 'f'); return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def rgb(h): return np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], 'f')/255

def curve(points, n, closed=False):
    """Centripetal-feeling Catmull-Rom through rows of any width, evenly spaced by length."""
    p = np.asarray(points, 'f')
    if len(p) == 2:
        return lerp(p[0], p[1], np.linspace(0, 1, n)[:, None])
    ends = np.vstack([p[-1:], p, p[:2]]) if closed else np.vstack([2*p[:1]-p[1:2], p, 2*p[-1:]-p[-2:-1]])
    out = []
    for i in range(1, len(ends)-2):
        a, b, c, d = ends[i-1:i+3]
        t = np.linspace(0, 1, 24, endpoint=False)[:, None]
        out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    out = np.vstack(out + [p[:1] if closed else p[-1:]])
    dist = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out[:, :3], axis=0), axis=1))])
    want = np.linspace(0, dist[-1], n)
    return np.stack([np.interp(want, dist, out[:, k]) for k in range(out.shape[1])], 1).astype('f')

def stations(table, at):
    """Interpolates a table whose first column is the station."""
    t = np.asarray(table, 'f'); t = t[np.argsort(t[:, 0], kind='stable')]
    return np.stack([np.interp(at, t[:, 0], t[:, k]) for k in range(1, t.shape[1])], -1)

class Grid:
    """P[row, column]. `wrap` joins the last column to the first (stored twice, for its own UV)."""
    def __init__(self, name, P, wrap=False, section='body', bones=None, paint=None, density=1., crease=48,
                 flip=False, attrs=None, tags=()):
        self.name, self.P, self.wrap, self.section = name, np.asarray(P, 'f'), wrap, section
        self.bones, self.paint, self.density, self.crease = bones, paint, density, crease
        self.flip, self.attrs, self.morphs, self.tags = flip, dict(attrs or {}), {}, set(tags)
        self.rect = None
    def size(self):
        P = self.P
        w = np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1).max()
        h = np.linalg.norm(np.diff(P, axis=0), axis=2).sum(0).max()
        return max(w, .004)*self.density, max(h, .004)*self.density
    def morph(self, name, delta):
        self.morphs[name] = self.morphs.get(name, 0) + np.asarray(delta, 'f')

def loft(name, rows, seg=24, angles=None, tilt=None, **kw):
    """Rows: x, y, z, left, right, front, back, power. Angle 0 faces +Z and grows towards +X.
    `angles` may give the columns, shared or per row; without a full turn the surface stays open."""
    rows = np.asarray(rows, 'f')
    a = np.linspace(-np.pi, np.pi, seg+1) if angles is None else np.asarray(angles, 'f')
    a = np.broadcast_to(a, (len(rows), a.shape[-1])).astype('f'); seg = a.shape[1]-1
    s, c = np.sin(a), np.cos(a)
    p = 2/rows[:, 7:8]
    x = np.sign(s)*np.abs(s)**p; z = np.sign(c)*np.abs(c)**p
    P = np.zeros((len(rows), seg+1, 3), 'f')
    P[..., 0] = rows[:, 0:1] + x*np.where(s < 0, rows[:, 3:4], rows[:, 4:5])
    P[..., 1] = rows[:, 1:2]
    P[..., 2] = rows[:, 2:3] + z*np.where(c > 0, rows[:, 5:6], rows[:, 6:7])
    if tilt is not None:
        P[..., 1] += tilt(P, a)
    g = Grid(name, P, wrap=abs(np.ptp(a[0])-2*np.pi) < 1e-4, **kw)
    g.attrs['angle'] = a
    if g.wrap: P[:, -1] = P[:, 0]
    return g

def frames(points, up):
    T = unit(np.gradient(points, axis=0))
    up = np.broadcast_to(np.asarray(up, 'f'), points.shape)
    S = unit(np.cross(up, T)); N = unit(np.cross(T, S))
    return T, S, N

def tube(name, points, radii, seg=8, flat=1., up=(0, 0, 1), n=None, power=2., cap=True, twist=0., **kw):
    """A lock of hair, finger, cable or belt. `points` rows are x,y,z; `radii` half widths at those points.
    `flat` is thickness over width, measured along `up`."""
    pts = np.asarray(points, 'f'); r = np.asarray(radii, 'f').reshape(len(pts), -1)
    data = curve(np.hstack([pts, r]), n or max(6, len(pts)*4))
    pts, r = data[:, :3], np.maximum(data[:, 3], 0)
    thick = data[:, 4] if data.shape[1] > 4 else r*flat
    T, S, N = frames(pts, up)
    if cap:
        pts = np.vstack([pts[:1], pts, pts[-1:]])
        S, N = [np.vstack([v[:1], v, v[-1:]]) for v in (S, N)]
        r, thick = [np.concatenate([[0], v, [0]]) for v in (r, thick)]
    a = np.linspace(0, 2*np.pi, seg+1) + np.pi/seg*(power > 3) + twist
    s, c = np.sin(a), np.cos(a)
    x = np.sign(s)*np.abs(s)**(2/power); z = np.sign(c)*np.abs(c)**(2/power)
    P = pts[:, None] + S[:, None]*(x[None, :, None]*r[:, None, None]) + N[:, None]*(z[None, :, None]*thick[:, None, None])
    P[:, -1] = P[:, 0]
    g = Grid(name, P, wrap=True, flip=True, **kw)
    g.attrs['along'] = np.broadcast_to(np.linspace(0, 1, len(P))[:, None], P.shape[:2]).astype('f')
    g.attrs['angle'] = np.broadcast_to(a, P.shape[:2]).astype('f')
    return g

def band(name, points, half, thick, axis, closed=False, n=40, seg=8, **kw):
    """A flat strap lying on a body. `axis` is a point or curve inside; the strap's face turns away from it."""
    p = np.asarray(points, 'f'); half = np.broadcast_to(np.asarray(half, 'f'), (len(p),))
    ring = curve(np.column_stack([p, half]), n, closed); r = ring[:, 3]; ring = ring[:, :3]
    T = unit(np.gradient(ring, axis=0))
    if closed: T[0] = T[-1] = unit(ring[1]-ring[-2])
    out = ring-np.asarray(axis, 'f'); N = unit(out-(out*T).sum(1, keepdims=True)*T); W = unit(np.cross(T, N))
    if not closed:
        ring, N, W = [np.vstack([v[:1], v, v[-1:]]) for v in (ring, N, W)]; r = np.concatenate([[0], r, [0]])
    a = np.linspace(0, 2*np.pi, seg+1)+np.pi/seg; s, c = np.sin(a), np.cos(a)
    x, z = np.sign(s)*np.abs(s)**.35, np.sign(c)*np.abs(c)**.35
    t = np.where(r > 0, thick, 0)
    P = ring[:, None]+W[:, None]*(x[None, :, None]*r[:, None, None])+N[:, None]*(z[None, :, None]*t[:, None, None])
    P[:, -1] = P[:, 0]
    if closed: P[-1] = P[0]
    g = Grid(name, P, wrap=True, crease=35, tags=('ring',) if closed else (), **kw)
    g.attrs['along'] = np.broadcast_to(np.linspace(0, 1, len(P))[:, None], P.shape[:2]).astype('f')
    g.attrs['across'] = np.broadcast_to(x, P.shape[:2]).astype('f')
    # Wind the faces outwards whatever the direction of travel.
    k = len(P)//2; quad = np.cross(P[k+1, 2]-P[k, 2], P[k, 3]-P[k, 2]); mid = P[k].mean(0)
    g.flip = bool(np.dot(quad, P[k, 2:4].mean(0)-mid) < 0)
    return g

def plate(name, outline, depth, place, bevel=.75, rise=0., rings=3, n=None, **kw):
    """A slab with a drawn outline: domed centre, bevel, wall. `place(u,v,w)` puts sheet pixels in space."""
    o = np.asarray(outline, 'f')
    if n: o = curve(o, n+1, closed=True)[:-1]
    o = np.vstack([o, o[:1]]); mid = o[:-1].mean(0)
    rows = []
    for k in range(rings+1):
        f = bevel*k/rings
        rows.append(np.column_stack([lerp(mid, o, f), np.full(len(o), depth+rise*(1-f*f))]))
    rows.append(np.column_stack([o, np.full(len(o), depth*.55)]))
    rows.append(np.column_stack([o, np.zeros(len(o))]))
    q = np.stack(rows)
    P = place(q[..., 0], q[..., 1], q[..., 2])
    area = np.sum(o[:-1, 0]*o[1:, 1]-o[1:, 0]*o[:-1, 1])
    g = Grid(name, P, wrap=True, flip=area < 0, **kw)
    g.attrs['px'] = q[..., :2].astype('f')
    g.attrs['ring'] = np.broadcast_to(np.linspace(0, 1, len(rows))[:, None], q.shape[:2]).astype('f')
    return g

def torus(name, centre, axis, R, r, seg=20, sides=8, arc=2*np.pi, ref=(0, 1, 0), squash=1., **kw):
    axis = unit(axis); u = unit(np.cross(ref, axis)); v = np.cross(axis, u)
    a = np.linspace(0, arc, seg+1)[:, None]; b = np.linspace(0, 2*np.pi, sides+1)[None]
    ring = R + r*np.cos(b)
    P = np.asarray(centre, 'f') + (ring*np.cos(a))[..., None]*u + (ring*np.sin(a)*squash)[..., None]*v \
        + (r*np.sin(b)*np.ones_like(a))[..., None]*axis
    P[:, -1] = P[:, 0]
    if arc > 6.28: P[-1] = P[0]
    g = Grid(name, P, wrap=True, flip=False, tags=('ring',) if arc > 6.28 else (), **kw)
    g.attrs.update(along=np.broadcast_to(a/arc, P.shape[:2]).astype('f'), angle=np.broadcast_to(b, P.shape[:2]).astype('f')); return g

def sheet_strip(name, rows, **kw):
    """An open surface given directly as rows of points."""
    return Grid(name, np.asarray(rows, 'f'), **kw)

def shell(g, thickness, name=None, paint=None):
    """The lining behind an open surface, joined to it along the free edge."""
    N = normals(orient(g))
    inner = Grid(name or g.name+' lining', g.P - N*thickness, wrap=g.wrap, section=g.section, bones=g.bones,
                 paint=paint or g.paint, density=g.density*.5, crease=g.crease, flip=not g.flip, attrs=g.attrs, tags=('lining',))
    return inner

def rim(g, inner, edge, name=None, paint=None):
    pick = {'top': (0, slice(None)), 'bottom': (-1, slice(None)), 'left': (slice(None), 0), 'right': (slice(None), -1)}[edge]
    P = np.stack([g.P[pick], inner.P[pick]])
    flip = (edge in ('bottom', 'left')) ^ g.flip
    return Grid(name or g.name+' '+edge, P, wrap=g.wrap and edge in ('top', 'bottom'), section=g.section, bones=g.bones,
                paint=paint or g.paint, density=.6, crease=g.crease, flip=not flip,
                attrs={k: np.stack([v[pick], v[pick]]) for k, v in g.attrs.items()})

def normals(g):
    P = g.P
    du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0)
    if g.wrap:
        d = (P[:, 1]-P[:, -2])*.5; du[:, 0] = d; du[:, -1] = d
    n = np.cross(dv, du)
    length = np.linalg.norm(n, axis=2, keepdims=True)
    n = np.where(length > 1e-10, n/np.maximum(length, 1e-10), 0)
    # Poles borrow the ring beside them.
    for a, b in ((0, 1), (-1, -2)):
        if len(n) > 2:
            bad = length[a, :, 0] < 1e-9; n[a, bad] = n[b, bad]
    return -n if g.flip else n

def limb_weights(table):
    """[(y, bone), ...] from top to bottom with (y, half blend) between neighbours."""
    def weigh(P, g):
        y = P[..., 1]; out = {}; left = np.ones_like(y)
        for bone, cut, half in table:
            if cut is None:
                out[bone] = out.get(bone, 0)+left; break
            down = smooth((cut+half-y)/(2*half))
            out[bone] = out.get(bone, 0)+left*(1-down); left = left*down
        return out
    return weigh
