"""Her arms and hands, from the sculpted woman on the shelf (art/bodies/bodies.blend), bent to where the game's joints are.
Millimetres: x to her left, f forward, z up."""
from pathlib import Path
import bpy
import numpy as np
from kit import finish, ramp, spline
from face import SKIN, SHADE, WARM, lin

SHELF = Path(__file__).resolve().parents[3]/'art'/'bodies'/'bodies.blend'
AXIS = np.array([.42, .12, -.90]); AXIS /= np.linalg.norm(AXIS); START = np.array([166, 0, 1310.])
# how far down the arm, its middle on the shelf, and its middle on her
WAY = [(0, (180, -7, 1315), (170, 11, 1322)), (120, (203, -18, 1191), (203, 10, 1205)), (210, (224, -24, 1101), (229, 7, 1116)), (320, (270, -15, 1001), (268, 10, 1028)), (400, (308, 1, 932), (308, 21, 955)), (480, (341, 25, 862), (346, 31, 880)), (560, (374, 58, 795), (364, 40, 806)), (680, (420, 88, 690), (384, 60, 688))]
PALM = 492                                                 # the wrist; past it nothing bends


def between(a, b):
    """The turn that takes one direction to another."""
    v = np.cross(a, b); c = np.einsum('ij,ij->i', a, b); K = np.zeros((len(a), 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -v[:, 2], v[:, 1], v[:, 2], -v[:, 0], -v[:, 1], v[:, 0]; return np.eye(3)+K+K@K/(1+c)[:, None, None]


def fitted(P):
    t = (P-START)@AXIS; T = np.linspace(0, 680, 341); k = np.interp(T, [w[0] for w in WAY], np.arange(len(WAY))); A, B = (spline([w[i] for w in WAY], 2801) for i in (1, 2)); j = np.clip(k/(len(WAY)-1)*2800, 0, 2800).astype(int); A, B = A[j], B[j]
    smooth = lambda M: np.stack([np.convolve(np.pad(M[:, i], 12, 'edge'), np.ones(25)/25, 'valid') for i in range(3)], 1); D = lambda M: (lambda g: g/np.linalg.norm(g, axis=1, keepdims=True))(smooth(np.gradient(M, axis=0)))
    at = np.clip(t, 0, PALM); g = lambda M: np.stack([np.interp(at, T, M[:, i]) for i in range(3)], 1); a, b, da, db = g(A), g(B), g(D(A)), g(D(B)); hand = ramp(t, PALM-60, PALM+20)[:, None]; fall = np.array([.24, .17, -.955]); db = db*(1-hand)+fall*hand; da, db = (q/np.linalg.norm(q, axis=1, keepdims=True) for q in (da, db))
    thick = 1.06+.02*hand-.36*ramp(t, 215, 165)[:, None]; return b+np.einsum('ijk,ik->ij', between(da, db), P-a)*thick


def relaxed(q, t, f):
    """Closes the spread fingers and lets them curl a little, each from its own knuckle."""
    up = np.arange(len(q))
    def top(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    tip = t > 596
    for k in f:
        for a, b in zip(k, k[1:]+k[:1]):
            if tip[a] and tip[b]: up[top(a)] = top(b)
    fall = np.array([.24, .17, -.955]); fall /= np.linalg.norm(fall); side = np.array([0, 1., 0]); side -= fall*(side@fall); side /= np.linalg.norm(side); palm = np.cross(side, fall); palm *= -np.sign(palm[0])
    root = np.array([top(i) if tip[i] else -1 for i in range(len(q))]); out = q.copy(); kinds = [r for r in np.unique(root[tip]) if (root == r).sum() > 150]; kinds.sort(key=lambda r: q[root == r].mean(0)@side)
    for r in kinds:
        m = root == r; p = q[m]; s = (p-p[0])@fall; s -= s.min(); g = [p[(s >= a) & (s <= a+9)].mean(0) for a in (0, s.max()-12)]; d = g[1]-g[0]; lean = (d@side)/(d@fall); soft = s*s/(s+9); print('finger', len(p), round(s.max()), 'at', round(g[0]@side), 'leans', round(lean, 2), 'in', round((d@palm)/(d@fall), 2)); out[m] = p-side*(lean*.72*soft)[:, None]+palm*(s*s*.0032)[:, None]
    return out


def arms():
    with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = ['Woman 0']
    o = b.objects[0]; v = np.array([p.co[:] for p in o.data.vertices])*[1000, -1000, 1000]; edge = np.interp(v[:, 2], (650, 800, 900, 1100, 1200, 1260), (250, 240, 215, 165, 165, 150)); keep = (v[:, 0] > edge) & (v[:, 2] < 1236); f = [q for q in (list(p.vertices) for p in o.data.polygons) if keep[q].all()]; bpy.data.objects.remove(o)
    used = np.unique(np.concatenate([np.array(q) for q in f])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); p = v[used]; t = (p-START)@AXIS; g = [[int(back[i]) for i in k] for k in f]; q = relaxed(fitted(p), t, g); c = np.tile(SKIN, (len(q), 1))
    def lay(col, w): c[:] = c*(1-w[:, None])+col*w[:, None]
    lay(SHADE, .55*ramp(q[:, 2], 1104, 1150)); lay(WARM, .30*np.exp(-((t-585)/22)**2)); lay(WARM, .22*np.exp(-((t-322)/26)**2)*(q[:, 1] < 6)); lay(lin('D79A6C'), .35*ramp(t, 640, 668))
    V = np.concatenate([q, q*[-1, 1, 1]]); F = g+[[i+len(q) for i in k[::-1]] for k in g]; me = bpy.data.meshes.new('Arms'); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], F); ob = bpy.data.objects.new('Arms', me); bpy.context.scene.collection.objects.link(ob)
    print('arms', len(V), q.min(0).round(), q.max(0).round()); return finish(ob, V, lambda P, n: np.concatenate([c, c]), .26, 0.)
