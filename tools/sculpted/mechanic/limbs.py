"""His arms and hands, off the sculpted man on the shelf (art/bodies/bodies.blend), bent to where the game's joints are.
Millimetres: x to his left, f forward, z up."""
from pathlib import Path
import bpy
import numpy as np
from arms import between
from kit import finish, ramp, spline
from head import DARK, SHADE, SKIN, WARM, lin

SHELF = Path(__file__).resolve().parents[3]/'art'/'bodies'/'bodies.blend'
SIZE = 1.058
AXIS = np.array([.42, -.05, -.90]); AXIS /= np.linalg.norm(AXIS); START = np.array([180, 0, 1421.])
# how far down the arm, its middle on the shelf, and its middle on him
WAY = [(0, (179, -4, 1415), (180, -4, 1421)), (120, (221, -8, 1308), (214, 0, 1305)), (200, (264, -5, 1240), (238, 6, 1228)), (280, (305, -3, 1170), (258, 12, 1152)), (360, (337, 18, 1096), (276, 22, 1073)), (440, (369, 36, 1021), (301, 32, 998)), (520, (398, 62, 943), (330, 42, 924)), (600, (428, 88, 867), (358, 50, 848)), (680, (452, 108, 792), (376, 56, 770)), (760, (472, 124, 716), (388, 62, 692))]
PALM = 540
FALL = np.array([.20, .10, -.97]); FALL /= np.linalg.norm(FALL)


def body():
    """The sculpted man in his place: points and faces."""
    with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = ['Man 0']
    o = b.objects[0]; v = np.array([p.co[:] for p in o.data.vertices])*[1000, -1000, 1000]*SIZE; f = [list(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o); return v, f


def fitted(P):
    t = (P-START)@AXIS; T = np.linspace(0, 760, 381); k = np.interp(T, [w[0] for w in WAY], np.arange(len(WAY))); A, B = (spline([w[i] for w in WAY], 3601) for i in (1, 2)); j = np.clip(k/(len(WAY)-1)*3600, 0, 3600).astype(int); A, B = A[j], B[j]
    smooth = lambda M: np.stack([np.convolve(np.pad(M[:, i], 12, 'edge'), np.ones(25)/25, 'valid') for i in range(3)], 1); D = lambda M: (lambda g: g/np.linalg.norm(g, axis=1, keepdims=True))(smooth(np.gradient(M, axis=0)))
    at = np.clip(t, 0, PALM); g = lambda M: np.stack([np.interp(at, T, M[:, i]) for i in range(3)], 1); a, b, da, db = g(A), g(B), g(D(A)), g(D(B)); hand = ramp(t, PALM-60, PALM+20)[:, None]; db = db*(1-hand)+FALL*hand; da, db = (q/np.linalg.norm(q, axis=1, keepdims=True) for q in (da, db))
    thick = 1.03+.03*hand-.30*ramp(t, 330, 270)[:, None]; return b+np.einsum('ijk,ik->ij', between(da, db), P-a)*thick


def relaxed(q, t, f, tip_at):
    """Closes the spread fingers and lets them curl a little, each from its own knuckle."""
    up = np.arange(len(q)); tip = t > tip_at
    def top(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    for k in f:
        for a, b in zip(k, k[1:]+k[:1]):
            if tip[a] and tip[b]: up[top(a)] = top(b)
    side = np.array([0, 1., 0]); side -= FALL*(side@FALL); side /= np.linalg.norm(side); palm = np.cross(side, FALL); palm *= -np.sign(palm[0]); root = np.array([top(i) if tip[i] else -1 for i in range(len(q))]); out = q.copy()
    for r in [r for r in np.unique(root[tip]) if (root == r).sum() > 120]:
        m = root == r; p = q[m]; s = (p-p[0])@FALL; s -= s.min(); g = [p[(s >= a) & (s <= a+9)].mean(0) for a in (0, s.max()-12)]; d = g[1]-g[0]; lean = (d@side)/(d@FALL); soft = s*s/(s+9); print('finger', len(p), round(s.max()), 'at', round(g[0]@side), 'leans', round(lean, 2)); out[m] = p-side*(lean*.85*soft)[:, None]+palm*(s*s*.0030)[:, None]
    return out


def arms(v, f):
    edge = np.interp(v[:, 2], (700, 850, 950, 1150, 1280, 1340), (300, 280, 240, 190, 185, 170)); keep = (v[:, 0] > edge) & (v[:, 2] < 1290); g = [q for q in f if keep[q].all()]; used = np.unique(np.concatenate([np.array(q) for q in g])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); g = [[int(back[i]) for i in q] for q in g]; p = v[used]; t = (p-START)@AXIS; print('arm reaches', t.max().round())
    q = relaxed(fitted(p), t, g, 652); c = np.tile(SKIN, (len(q), 1))
    def lay(col, w): c[:] = c*(1-w[:, None])+col*w[:, None]
    lay(SHADE, .55*ramp(q[:, 2], 1070, 1110)); lay(WARM, .34*np.exp(-((t-648)/24)**2)); lay(WARM, .25*np.exp(-((t-345)/28)**2)*(q[:, 1] < 16)); lay(lin('E0AC86'), .4*ramp(t, 712, 735)); hair = ramp(np.sin(t*.42+np.arctan2(p[:, 1], p[:, 0]-370)*17)*np.sin(t*.13+2*np.arctan2(p[:, 1], p[:, 0]-370)*9), .62, .9)*ramp(t, 370, 410)*ramp(t, 545, 500); lay(DARK, .20*hair)
    V = np.concatenate([q, q*[-1, 1, 1]]); F = g+[[i+len(q) for i in k[::-1]] for k in g]; me = bpy.data.meshes.new('Arms'); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], F); ob = bpy.data.objects.new('Arms', me); bpy.context.scene.collection.objects.link(ob); finish(ob, V, lambda P, n: np.concatenate([c, c]), .26, 0.)
    # the arms are open at the top, so which side is out has to be measured, not guessed
    me.calc_loop_triangles(); P = np.array([p.co[:] for p in me.vertices]); T = np.array([t.vertices[:] for t in me.loop_triangles]); T = T[P[T[:, 0], 0] > 0]; P = P-P[T].mean((0, 1))
    if np.einsum('ij,ij->i', P[T[:, 0]], np.cross(P[T[:, 1]], P[T[:, 2]])).sum() < 0: me.flip_normals()
    return ob
