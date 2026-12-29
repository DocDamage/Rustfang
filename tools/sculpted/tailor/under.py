"""Cuts away what nobody can see under somebody's clothes, so that it cannot come through them when they move.
`cut(data)` takes what stage.py wrote and gives the same names back with less in them."""
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SKIN = ('Arms', 'Chest', 'Shoulders', 'Legs', 'Feet')
LOWER = ('trousers', 'legs')
REACH = .6
# how far in from the last spot that shows a piece goes on, in metres: legs swing further under a coat than an arm in a sleeve
KEEP = {'skin': .035, 'lower': .045, 'cloth': .04, 'hang': .11}


def coarse(P, T, cell):
    n = normals(P, T); way = np.argmax(np.abs(n), 1); way = way*2+(n[np.arange(len(P)), way] > 0)          # the two sides of a sheet stay two
    _, first, inv = np.unique(np.c_[np.round(P/cell).astype(int), way], axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); t = inv[T]
    return first, inv, t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]


def normals(P, T):
    c = P[T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); n = np.stack([sum(np.bincount(T[:, k], f[:, j], minlength=len(P)) for k in range(3)) for j in range(3)], 1)
    return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def cut(data):
    data = {k: data[k] for k in data.files} if hasattr(data, 'files') else dict(data); names = [k[:-2] for k in data if k.endswith('|P')]
    hang = {n: str(data[n+'|hang']) if n+'|hang' in data else 'chest' for n in names}; short = {n: n.split('.')[0] for n in names}
    cloth = {}
    for n in names:
        if short[n] in SKIN or hang[n] in ('head', 'hair', 'fore') or len(data[n+'|T']) < 3000: continue
        P = data[n+'|P'].astype(float); first, _, t = coarse(P, data[n+'|T'], .005); cloth[n] = P[first], t
    rng = np.random.default_rng(4); R = rng.normal(size=(16, 3)); R /= np.linalg.norm(R, axis=1, keepdims=True); report = {}
    for n in names:
        if hang[n] in ('head', 'hair', 'fore', 'shin') and short[n] not in SKIN: continue
        skin = short[n] in SKIN; others = [c for m, c in cloth.items() if m != n or not skin]
        if not others: continue
        base = np.cumsum([0]+[len(p) for p, _ in others]); tree = BVHTree.FromPolygons(np.concatenate([p for p, _ in others]).tolist(), np.concatenate([t+b for (_, t), b in zip(others, base)]).tolist())
        P, T = data[n+'|P'].astype(float), data[n+'|T']; first, inv, t = coarse(P, T, .009); Q = P[first]; N = normals(P, T)[first]; seen = np.zeros(len(Q), bool)
        for i in range(len(Q)):
            d = R+N[i]*1.05; o = Vector((Q[i]+N[i]*.003).tolist())
            if hang[n] in LOWER: d = d[d[:, 1] > -.35*np.linalg.norm(d, axis=1)]          # straight up from below nobody looks
            for v in ([N[i], *d] if hang[n] not in LOWER or N[i][1] > -.35 else d):
                if tree.ray_cast(o, Vector(v.tolist()), REACH)[0] is None: seen[i] = True; break
        if seen.all(): continue
        keep = KEEP['skin' if short[n] in SKIN else 'lower' if hang[n] in LOWER else 'hang' if hang[n] == 'coat' else 'cloth']; stay = seen.copy()
        if seen.any():
            kd = KDTree(int(seen.sum())); [kd.insert(q, 0) for q in Q[seen].tolist()]; kd.balance()
            for i in np.nonzero(~seen)[0]: stay[i] = kd.find(Q[i].tolist())[2] < keep
        good = stay[inv][T].any(1)
        if good.mean() > .97: continue
        used, new = np.unique(T[good], return_inverse=True); report[n] = round(float(good.mean()), 2)
        if len(used) < 30:
            for k in [k for k in data if k.rsplit('|', 1)[0] == n]: del data[k]
            continue
        size = len(P); corners = len(T)*3
        for k in [k for k in data if k.rsplit('|', 1)[0] == n]:
            a = data[k]
            if k.endswith('|T'): data[k] = new.reshape(-1, 3).astype(a.dtype)
            elif a.ndim and len(a) == size: data[k] = a[used]
            elif a.ndim and len(a) == corners: data[k] = a[np.repeat(good, 3)]
        look = data[n+'|look'].copy(); look[2] = max(look[2]*good.mean(), 60); data[n+'|look'] = look
    return data, report
