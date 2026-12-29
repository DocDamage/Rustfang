"""How far any point is from a sculpted surface, so that cloth and hair can be laid over it."""
import numpy as np
import openvdb as vdb


class Field:
    def __init__(self, V, F, step=2., reach=60.):
        V = np.asarray(V, 'f4'); T = np.array([(q[0], q[i], q[i+1]) for q in F for i in range(1, len(q)-1)], 'u4'); self.lo = V.min(0)-reach-step*2; self.step = step
        n = np.ceil((V.max(0)+reach+step*2-self.lo)/step).astype(int)+1; g = vdb.FloatGrid.createLevelSetFromPolygons((V-self.lo)/step, triangles=T, halfWidth=reach/step)
        self.A = np.full(n, reach/step, 'f4'); g.copyToArray(self.A); self.A *= step; self.n = n; self.reach = reach

    def blurred(self, mm):
        """Loses hollows and muscles smaller than this, as cloth does."""
        r = max(1, int(round(mm/self.step))); k = np.ones(2*r+1)/(2*r+1)
        for ax in (0, 1, 2):
            for _ in (0, 1): B = np.cumsum(np.insert(np.pad(self.A, [(r, r) if i == ax else (0, 0) for i in range(3)], 'edge').astype('f8'), 0, 0, ax), ax); m = B.shape[ax]; self.A = ((np.take(B, range(2*r+1, m), ax)-np.take(B, range(0, m-2*r-1), ax))*k[0]).astype('f4')
        return self

    def __call__(self, P):
        q = [(np.asarray(P[i], 'f8')-self.lo[i])/self.step for i in range(3)]; q = [np.clip(v, 0, self.n[i]-1.001) for i, v in enumerate(q)]; i = [v.astype(int) for v in q]; t = [v-j for v, j in zip(q, i)]; d = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): d = d+self.A[i[0]+a, i[1]+b, i[2]+c]*(t[0] if a else 1-t[0])*(t[1] if b else 1-t[1])*(t[2] if c else 1-t[2])
        return d


def slope(fn, P, h=1.):
    """Which way a distance grows, at rows of points."""
    g = np.stack([fn((P+h*e).T)-fn((P-h*e).T) for e in np.eye(3)], 1); return g/(np.linalg.norm(g, axis=1, keepdims=True)+1e-9)


def settle(fn, P, out=0., times=6):
    """Moves points onto the surface."""
    for _ in range(times): P = P-(np.clip(fn(P.T)-out, -12, 12))[:, None]*slope(fn, P)
    return P


def drape(fn, start, way, long, n, out=0.):
    """Lines that run over a surface from `start`, along way(points, share of the length)."""
    P = settle(fn, np.asarray(start, float), out); L = [P]; step = (np.asarray(long)/(n-1))[:, None]
    for k in range(1, n):
        g = slope(fn, P); d = way(P, k/(n-1)); d = d-g*np.einsum('ij,ij->i', d, g)[:, None]; d /= np.linalg.norm(d, axis=1, keepdims=True)+1e-9; P = settle(fn, P+d*step, out, 2); L.append(P)
    return np.stack(L, 1), slope(fn, np.concatenate(np.stack(L, 1))).reshape(len(P), n, 3)
