"""His arms: the sculpted man's from the shelf, bent to where the game's joints are and built up to a strong man's.
Millimetres: x to his left, f forward, z up."""
import bpy
import numpy as np
from arms import between
from kit import finish, ramp, si, solid, spline, turn
from limbs import AXIS, FALL, PALM, START, body, relaxed
from man_head import DARK, SHADE, SKIN, WARM, lin

# how far down the arm, its middle on the shelf, and its middle on him
WAY = [(0, (179, -4, 1415), (212, -40, 1436)), (120, (221, -8, 1308), (248, -31, 1322)), (200, (264, -5, 1240), (274, -17, 1242)), (280, (305, -3, 1170), (299, -1, 1163)), (360, (337, 18, 1096), (323, 15, 1083)), (440, (369, 36, 1021), (349, 29, 1006)), (520, (398, 62, 943), (376, 42, 929)), (600, (428, 88, 867), (402, 53, 851)), (680, (452, 108, 792), (420, 62, 773)), (760, (472, 124, 716), (432, 69, 695))]
BUILT = (0, 200, 250, 325, 370, 425, 520, 600, 760), (1.18, 1.20, 1.21, 1.15, 1.18, 1.22, 1.11, 1.07, 1.06)
WRIST = 548.


def fitted(P):
    t = (P-START)@AXIS; T = np.linspace(0, 760, 381); k = np.interp(T, [w[0] for w in WAY], np.arange(len(WAY)))
    A, B = (spline([w[i] for w in WAY], 3601) for i in (1, 2)); j = np.clip(k/(len(WAY)-1)*3600, 0, 3600).astype(int); A, B = A[j], B[j]
    smooth = lambda M: np.stack([np.convolve(np.pad(M[:, i], 12, 'edge'), np.ones(25)/25, 'valid') for i in range(3)], 1)
    D = lambda M: (lambda g: g/np.linalg.norm(g, axis=1, keepdims=True))(smooth(np.gradient(M, axis=0)))
    at = np.clip(t, 0, PALM); g = lambda M: np.stack([np.interp(at, T, M[:, i]) for i in range(3)], 1); a, b, da, db = g(A), g(B), g(D(A)), g(D(B))
    hand = ramp(t, PALM-60, PALM+20)[:, None]; db = db*(1-hand)+FALL*hand; da, db = (q/np.linalg.norm(q, axis=1, keepdims=True) for q in (da, db))
    thick = np.interp(t, *BUILT)[:, None]*(1-.30*ramp(t, 185, 135)[:, None]); q = P-a; along = np.einsum('ij,ij->i', q, da)[:, None]*da
    return b+np.einsum('ijk,ik->ij', between(da, db), along*(1+(thick-1)*hand)+(q-along)*thick)


def arms():
    v, f = body(); edge = np.interp(v[:, 2], (700, 850, 950, 1150, 1280, 1340), (300, 280, 240, 190, 185, 170)); keep = (v[:, 0] > edge) & (v[:, 2] < 1290)
    g = [q for q in f if keep[q].all()]; used = np.unique(np.concatenate([np.array(q) for q in g])); back = np.full(len(v), -1); back[used] = np.arange(len(used))
    g = [[int(back[i]) for i in q] for q in g]; p = v[used]; t = (p-START)@AXIS; q = relaxed(fitted(p), t, g, 652); c = np.tile(SKIN, (len(q), 1))
    def lay(col, w): c[:] = c*(1-w[:, None])+col*w[:, None]
    lay(SHADE, .55*ramp(t, 228, 200)); lay(WARM, .32*np.exp(-((t-648)/24)**2)); lay(WARM, .25*np.exp(-((t-345)/28)**2)*(q[:, 1] < 12)); lay(lin('E3AE82'), .4*ramp(t, 712, 735))
    V = np.concatenate([q, q*[-1, 1, 1]]); F = g+[[i+len(q) for i in k[::-1]] for k in g]; me = bpy.data.meshes.new('Arms'); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], F)
    ob = bpy.data.objects.new('Arms', me); bpy.context.scene.collection.objects.link(ob); finish(ob, V, lambda P, n: np.concatenate([c, c]), .30, 0.)
    me.calc_loop_triangles(); P = np.array([p.co[:] for p in me.vertices]); T = np.array([k.vertices[:] for k in me.loop_triangles]); T = T[P[T[:, 0], 0] > 0]; P = P-P[T].mean((0, 1))
    if np.einsum('ij,ij->i', P[T[:, 0]], np.cross(P[T[:, 1]], P[T[:, 2]])).sum() < 0: me.flip_normals()     # open at the top, so measured
    mid = np.array([np.interp(WRIST, [w[0] for w in WAY], [w[2][i] for w in WAY]) for i in range(3)]); d = np.array([.32, .12, -.94]); near = np.linalg.norm(q-mid, axis=1) < 70; watch(q[near & (np.abs((q-mid)@d) < 5)])


def watch(ring):
    """A black watch, sized to the wrist it goes round."""
    c = (ring.min(0)+ring.max(0))/2; tilt = 19; q = np.stack(turn(ring.T, c, ry=tilt)); w, d = np.abs(q[0]).max()+1.5, np.abs(q[1]).max()+1.5; print('wrist', c.round(), round(w), round(d))
    def fn(P):
        x, f, z = turn(P, c, ry=tilt); r = np.hypot(x/w, f/d)-1; strap = si(np.abs(r*min(w, d)-1.5)-2.2, np.abs(z)-11, 2); r2 = np.hypot(f, z)
        return np.minimum(strap, si(np.abs(x-w-3.5)-5, r2-19, 2.5))
    def paint(P, n):
        x, f, z = turn(P, c, ry=tilt); k = np.tile(lin('232127'), (len(x), 1)); r = np.hypot(f, z); on = x > w+7
        def lay(col, m): k[:] = k*(1-m[:, None])+lin(col)*m[:, None]
        lay('6C6A72', ramp(np.abs(r-16.5), 2, 1)*on); lay('4C5560', ramp(r, 13.5, 12.5)*on); lay('D8DCDD', ramp(np.minimum(np.abs(f)+99*(z < 0)+99*(z > 9), np.abs(z)+99*(f < 0)+99*(f > 7)), 1.3, .6)*on); return k
    solid('Watch', fn, c-[w+20, d+20, 40], c+[w+20, d+20, 40], 1.2, paint, .6)
