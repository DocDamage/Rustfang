"""People from stage.py into the files the game reads: motion_bake.py's bones and bake.py's sheet, only quicker.
blender -b --factory-startup -P pack.py -- OUT INPUT.npz ...
What is quicker: the light in the folds is measured with fewer rays, and patches that cannot overlap are not searched."""
import sys
import time
import traceback
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import tempfile
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import bake
import motion_bake
import motion_rest
import under


def openness(pieces, rays=12, reach=.22, most=900):
    """As bake.openness, for a few hundred spots a piece, shared out among their neighbours by distance and direction."""
    rng = np.random.default_rng(3); R = rng.normal(size=(rays, 3)); R /= np.linalg.norm(R, axis=1, keepdims=True); solid, Q, base = [], [], 0
    for p in pieces:
        n = len(p.T); T = p.T if n < 6000 else None; q = p.P
        if T is None: q, T = near_grid(p.P, p.T, .006 if n < 60000 else .009)
        Q.append(q); solid.append(T+base); base += len(q)
    tree = BVHTree.FromPolygons(np.concatenate(Q).tolist(), np.concatenate(solid).tolist())
    for p in pieces:
        c = p.P[p.T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); n = np.stack([sum(np.bincount(p.T[:, k], f[:, j], minlength=len(p.P)) for k in range(3)) for j in range(3)], 1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        some = np.arange(len(p.P)) if len(p.P) <= most else rng.choice(len(p.P), most, replace=False); got = np.empty(len(some))
        for i, j in enumerate(some):
            d = R+n[j]*1.02; d /= np.linalg.norm(d, axis=1, keepdims=True); o = Vector((p.P[j]+n[j]*.008).tolist()); s = 0
            for r in d.tolist(): h = tree.ray_cast(o, Vector(r), reach)[3]; s += 1 if h is None else (h/reach)**.7*.8
            got[i] = s/rays
        if len(some) == len(p.P): p.open = got; continue
        cell = np.round(p.P/.007).astype(int); _, first, inv = np.unique(cell, axis=0, return_index=True, return_inverse=True); A, B = p.P[first], p.P[some]; val = np.empty(len(first))
        for i in range(0, len(first), 2000):
            d = np.linalg.norm(A[i:i+2000, None]-B[None], axis=2); k = np.argpartition(d, 7, 1)[:, :8]; w = 1/(np.take_along_axis(d, k, 1)+.004)*np.maximum((n[first[i:i+2000], None]*n[some][k]).sum(2), .02); val[i:i+2000] = (w*got[k]).sum(1)/w.sum(1)
        p.open = np.clip(val[inv.ravel()]*(1-.42*np.clip(bake.creases(p.P, p.T, n), -.25, 1)), 0, 1)
    return pieces


def near_grid(P, T, cell):
    """A rough copy to throw rays at: points that fall in one small cube become one."""
    _, first, inv = np.unique(np.round(P/cell).astype(int), axis=0, return_index=True, return_inverse=True); t = inv.ravel()[T]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; return P[first], t


slow_unfold = bake._unfold
def unfold(me, T, chart):
    """Only patches in which more than one triangle covers some spot need the long search; a coarse picture tells."""
    lay = me.uv_layers.active.data; uv = np.empty(len(T)*6, 'f4'); lay.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); a, b = uv[:, 1]-uv[:, 0], uv[:, 2]-uv[:, 0]; area = (a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0])/2; order = np.argsort(chart, kind='stable'); search = 0; mark = np.array(chart); shift = chart.max()+1
    for some in np.split(order, np.nonzero(np.diff(chart[order]))[0]+1):
        q = uv[some]; lo, hi = q.min((0, 1)), q.max((0, 1)); real = np.abs(area[some]).sum(); rng = np.random.default_rng(1); n = len(some)
        if n < 3: continue
        W = rng.dirichlet((1, 1, 1), (n, max(2, 400//n))); pts = (W[..., None]*q[:, None]).sum(2); own = np.repeat(np.arange(n), W.shape[1]); g = max(np.sqrt(real/n)*1.2, 1e-9); key = np.floor((pts.reshape(-1, 2)-lo)/g).astype(int); wide = key[:, 0].max()+2; cell = key[:, 0]+wide*key[:, 1]
        flips = min((area[some] > 0).mean(), (area[some] < 0).mean()); cells = len(np.unique(cell))*g*g
        if flips > .01 or real > cells*1.0: search += 1
        else: mark[some] = -1-chart[some]
    # patches that are flat are left out by handing the search patches of one triangle
    ok = mark < 0; alone = mark.copy(); alone[ok] = shift+np.arange(ok.sum()); print('searching', search, 'of', len(np.unique(chart))); slow_unfold(me, T, alone)


bake.openness, bake._unfold = openness, unfold
if __name__ == '__main__':
    out, *some = sys.argv[sys.argv.index('--')+1:]; Path(out).mkdir(parents=True, exist_ok=True)
    for f in some:
        t = time.time()
        try:
            f = Path(f).resolve(); whole = motion_rest.measure(f); motion_bake.measure = lambda _: whole; data, gone = under.cut(np.load(f)); print('kept', gone, flush=True)
            with tempfile.TemporaryDirectory() as tmp: q = Path(tmp)/f.name; np.savez(q, **data); motion_bake.export(q, Path(out).resolve())
            print('PACKED', Path(f).stem, round(time.time()-t), 's', flush=True)
        except Exception: print('FAILED', Path(f).stem); traceback.print_exc()
