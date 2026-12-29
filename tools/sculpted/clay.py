"""Clay for Blender: shapes are distances in a grid of points, joined softly, carved, and turned into a mesh.
Metres, +X the figure's left, +Y up, +Z forward."""
import numpy as np
import openvdb

FAR = 1.


def _seg(X, Y, Z, a, b, ra, rb):
    """Distance to a round bar that changes thickness between two points, and how far along it is."""
    a, b = np.asarray(a, 'f4'), np.asarray(b, 'f4'); d = b-a; L = max(float(d@d), 1e-12)
    t = np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/L, 0, 1)
    return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)


def curve(points, steps=6):
    """A smooth line through points of any width (Catmull-Rom)."""
    P = np.array(points, float); out = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for t in np.linspace(0, 1, steps, endpoint=False): out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out+[P[-1]])


def turned(r):
    a, b, c = np.radians(r); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    return X@Y@np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])


class Clay:
    def __init__(self, lo, hi, h):
        self.lo, self.h = np.array(lo, 'f4'), h; self.n = np.ceil((np.array(hi)-lo)/h).astype(int)+1
        self.ax = [self.lo[i]+np.arange(self.n[i], dtype='f4')*h for i in range(3)]; self.d = np.full(self.n, FAR, 'f4')

    def _at(self, lo, hi):
        s = [slice(max(0, int((lo[i]-self.lo[i])/self.h)), min(self.n[i], int((hi[i]-self.lo[i])/self.h)+2)) for i in range(3)]
        if any(q.stop <= q.start for q in s): return None, None
        return tuple(s), (self.ax[0][s[0]][:, None, None], self.ax[1][s[1]][None, :, None], self.ax[2][s[2]][None, None, :])

    def put(self, f, lo, hi, k=.01, how='add', both=False):
        """`f` gives distances inside a box; `k` is how softly it runs into what is there. `both` repeats it at -x."""
        lo, hi = np.array(lo, float)-2*k-3*self.h, np.array(hi, float)+2*k+3*self.h
        s, at = self._at(lo, hi)
        if s:
            e, d = f(*at), self.d[s]; k = max(k, 1e-5)
            if how == 'add': t = np.clip(.5+.5*(d-e)/k, 0, 1); self.d[s] = d+(e-d)*t-k*t*(1-t)
            elif how == 'cut': t = np.clip(.5-.5*(d+e)/k, 0, 1); self.d[s] = d+(-e-d)*t+k*t*(1-t)
            elif how == 'keep': t = np.clip(.5-.5*(e-d)/k, 0, 1); q = e+(d-e)*t+k*t*(1-t); self.d[...] = FAR; self.d[s] = q
            else: self.d[s] = d+e                      # 'push': the shape says how far to move the surface in
        if both: self.put(lambda X, Y, Z: f(-X, Y, Z), [-hi[0]+2*k+3*self.h, *(lo[1:]+2*k+3*self.h)], [-lo[0]-2*k-3*self.h, *(hi[1:]-2*k-3*self.h)], k, how)
        return self

    # ---- shapes
    def ball(self, c, r, k=.02, turn=None, power=2., **o):
        """An egg, or with a higher `power` a cushion or a rounded block."""
        c, r = np.array(c, 'f4'), np.array(r if np.ndim(r) else [r]*3, 'f4'); M = turned(turn).astype('f4') if turn else None; R = float(r.max()) if turn else None

        def f(X, Y, Z):
            q = [X-c[0], Y-c[1], Z-c[2]]
            if M is not None: q = [M[0, i]*q[0]+M[1, i]*q[1]+M[2, i]*q[2] for i in range(3)]
            if power == 2: a = np.sqrt((q[0]/r[0])**2+(q[1]/r[1])**2+(q[2]/r[2])**2); b = np.sqrt((q[0]/r[0]**2)**2+(q[1]/r[1]**2)**2+(q[2]/r[2]**2)**2); return a*(a-1)/np.maximum(b, 1e-6)
            a = (np.abs(q[0]/r[0])**power+np.abs(q[1]/r[1])**power+np.abs(q[2]/r[2])**power)**(1/power); return (a-1)*float(r.min())
        e = R if turn else r; return self.put(f, c-e, c+e, k, **o)

    def bar(self, a, b, ra, rb=None, k=.02, **o): return self.line([[*a, ra], [*b, ra if rb is None else rb]], k, 1, **o)

    def line(self, points, k=.02, steps=5, flat=None, **o):
        """A tube through (x, y, z, radius) points. `flat` = (axis vector, factor) squashes it."""
        P = curve(points, steps) if steps > 1 else np.array(points, float); r = P[:, 3].max(); lo, hi = P[:, :3].min(0)-r, P[:, :3].max(0)+r

        def f(X, Y, Z):
            out = None
            for p, q in zip(P, P[1:]):
                d = _seg(X, Y, Z, p[:3], q[:3], p[3], q[3]); out = d if out is None else np.minimum(out, d)
            return out
        return self.put(f, lo, hi, k, **o)

    def box(self, c, half, round=.01, k=.01, turn=None, **o):
        c, half = np.array(c, 'f4'), np.array(half, 'f4'); M = turned(turn).astype('f4') if turn else None; e = np.full(3, np.linalg.norm(half)) if turn else half

        def f(X, Y, Z):
            q = [X-c[0], Y-c[1], Z-c[2]]
            if M is not None: q = [M[0, i]*q[0]+M[1, i]*q[1]+M[2, i]*q[2] for i in range(3)]
            q = [np.abs(v)-half[i]+round for i, v in enumerate(q)]
            return np.sqrt(sum(np.maximum(v, 0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0)-round
        return self.put(f, c-e, c+e, k, **o)

    def dist(self, P):
        """The distance to the surface from any points inside the grid."""
        q = (np.asarray(P, float)-self.lo)/self.h; q = np.clip(q, 0, self.n-1.001); i = q.astype(int); f = q-i; out = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): out = out+self.d[i[:, 0]+a, i[:, 1]+b, i[:, 2]+c]*np.where(a, f[:, 0], 1-f[:, 0])*np.where(b, f[:, 1], 1-f[:, 1])*np.where(c, f[:, 2], 1-f[:, 2])
        return out

    def snap(self, P, over=0., times=14):
        """Points moved onto the surface."""
        P = np.array(P, float); e = np.eye(3)*self.h*1.5
        for _ in range(times): d = np.clip(self.dist(P)-over, -.02, .02); g = np.stack([self.dist(P+e[k])-self.dist(P-e[k]) for k in range(3)], 1); P -= g/np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)*d[:, None]*.8
        return P

    def groove(self, points, depth, width, steps=6, loose=False, **o):
        """A crease pressed in along a line on the surface; a negative depth raises a ridge. Points may carry a strength."""
        P = np.array(points, float); P = np.c_[P, np.ones(len(P))] if P.shape[1] == 3 else P; P = curve(P, steps)
        if not loose: P[:, :3] = self.snap(P[:, :3])
        lo, hi = P[:, :3].min(0)-2.6*width, P[:, :3].max(0)+2.6*width

        def f(X, Y, Z):
            best = near = None
            for p, q in zip(P, P[1:]):
                d = q[:3]-p[:3]; t = np.clip(((X-p[0])*d[0]+(Y-p[1])*d[1]+(Z-p[2])*d[2])/max(d@d, 1e-12), 0, 1); e = (X-p[0]-t*d[0])**2+(Y-p[1]-t*d[1])**2+(Z-p[2]-t*d[2])**2; w = p[3]+(q[3]-p[3])*t
                if best is None: best, near = e, w+0*e
                else: m = e < best; best, near = np.where(m, e, best), np.where(m, w, near)
            return (depth*near*np.exp(-best/width**2)).astype('f4')
        return self.put(f, lo, hi, 0, 'push', **o)

    def smooth(self, times=1):
        for _ in range(times):
            for ax in range(3): d = self.d; m = np.moveaxis(d, ax, 0); m[1:-1] = m[1:-1]*.5+(m[:-2]+m[2:])*.25
        return self

    def mesh(self):
        """Points and triangles of the surface."""
        g = openvdb.FloatGrid(background=float(4*self.h)); g.copyFromArray(np.clip(self.d, -4*self.h, 4*self.h)); P, Q = g.convertToQuads(0.)
        P = P*self.h+self.lo; T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]).astype(int); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
        if np.einsum('ij,ij->i', a, np.cross(b, c)).sum() < 0: T = T[:, ::-1]
        return P.astype('f4'), T
