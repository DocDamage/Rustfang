"""The officer's face, shaped from a sculpted head off the shelf (art/heads/heads.blend, made by heads.py).
Millimetres from her crown: x to her left, y back, z up. Everything is placed on the head as it came, then moved along."""
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from kit import finish

SHELF = Path(__file__).resolve().parents[3]/'art'/'heads'/'heads.blend'
K = 1.04                                                   # her head beside the shelf's
_plain = None

lin = lambda h: np.array([(lambda c: c/12.92 if c < .04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2], 16)/255) for i in (0, 2, 4)])
SKIN, WARM, SHADE, DEEP, LIP, LIPD, INK, BROW, WHITE, IRIS, RIM = map(lin, ('C68450', 'C46B47', '9A5A35', '6E3B24', 'A8604A', '83483A', '17100F', '20140F', 'E9DFD2', '6A3818', '1D0F0B'))


def ramp(v, a, b): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)


def shaped(P):
    """Her own features, out of the plain head."""
    x, y, z = P.T.astype(float).copy(); s = np.where(x < 0, -1., 1.); a = np.abs(x); front = ramp(y, 40, 0)
    w = np.exp(-(a/24)**2-((z+174.5)/11)**2)*front; z = z+(z+174.5)*.40*w; y = y-2.8*w; a = a*(1-.03*w)                              # fuller lips
    w = np.exp(-((a-33)/22)**2-((z+107)/15)**2)*front; u = np.clip((a-33)/16, -1.2, 1.2); a = a+(a-33)*.10*w; z = z+(z+107)*np.where(z > -107, -.02, .10)*w+1.7*u*w     # almond eyes, lifted outside
    w = np.exp(-(a/20)**2-((z+143)/13)**2)*front; a = a*(1-.13*w); z = z+1.2*w                                                        # a neater nose
    w = np.exp(-((a-53)/15)**2-((z+126)/13)**2); y = y-2.4*w; a = a+1.6*w                                                              # cheekbones
    w = np.exp(-((a-46)/18)**2-((z+152)/15)**2)*front; a = a-1.8*w; y = y+1.2*w                                                        # and the hollow below
    w = np.exp(-((z+192)/17)**2)*ramp(a, 18, 44)*ramp(y, 85, 45); a = a+2.2*w                                                          # jaw
    return np.stack([s*a, y, z], 1)


def spline(P, n):
    P = np.array(P, float); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); out = []
    for t in np.linspace(0, k[-1], n):
        i = min(np.searchsorted(k, t, 'right')-1, len(P)-2); u = (t-k[i])/(k[i+1]-k[i]); a, b, c, d = Q[i:i+4]; out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(out)


def skin(P):
    x, y, z = P.T; a = np.abs(x); c = np.tile(SKIN, (len(P), 1)); on = y < 20
    def lay(col, w): c[:] = c*(1-w[:, None])+col*w[:, None]
    lay(WARM, .30*np.exp(-((a-46)/15)**2-((z+134)/13)**2)*on); lay(WARM, .28*np.exp(-(a/13)**2-((z+141)/9)**2)*on)
    lay(SHADE, .42*np.exp(-((z+150+.55*(a-50))/9)**2)*ramp(a, 32, 52)*(y < 70)); lay(SHADE, .18*ramp(z, -212, -222)*ramp(z, -262, -232)*ramp(y, 90, 30))
    lay(SHADE, .40*np.exp(-((a-33)/19)**2-((z+97.5)/4.5)**2)*on); lay(DEEP, .45*np.exp(-((a-34)/16)**2-((z+98.5-.02*(a-33)**2*-1)/1.6)**2)*on); lay(SHADE, .22*np.exp(-((a-33)/15)**2-((z+115.5)/3)**2)*on)
    lay(DEEP, .85*np.exp(-((a-8.5)/4.6)**2-((z+146)/2.6)**2)*(y < 0)); lay(SHADE, .30*np.exp(-((a-17.5)/3)**2-((z+144)/7)**2)*on)
    top = np.interp(a, (0, 3, 7, 14, 21, 26.5), (-166, -165, -164.4, -167, -171.8, -176.2)); low = np.interp(a, (0, 8, 15, 21, 26.5), (-186, -185.4, -183, -179.6, -176.6)); mid = np.interp(a, (0, 5, 15, 22, 26.5), (-174.6, -174.1, -174.4, -175.7, -176.4)); m = (a < 27.5)*on
    lay(LIPD, ramp(z, top+.7, top-.7)*ramp(z, mid-.4, mid+.4)*m); lay(LIP, ramp(z, low-.7, low+.7)*ramp(z, mid+.4, mid-.4)*m); lay(lin('C4836A'), .40*np.exp(-(a/10)**2-((z+179.5)/2.2)**2)*m); lay(INK, .75*np.exp(-((z-mid)/.6)**2)*ramp(a, 27, 24)*m); lay(SHADE, .40*np.exp(-(a/14)**2-((z+189)/2.6)**2)*on)
    return c


def thing(name, V, F, C, gloss):
    """A piece in its place on her body: millimetres, x to her left, f forward, z up."""
    V = placed(np.asarray(V, float)); me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], F); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return finish(ob, V, lambda P, n: C, gloss, 0.)


def ribbon(L, tall, deep, sides=12):
    """A flattened rope along points."""
    n = len(L); e = np.gradient(L, axis=0); e /= np.linalg.norm(e, axis=1, keepdims=True); out = np.array([0, -1., 0]); up = np.cross(e, out); up /= np.linalg.norm(up, axis=1, keepdims=True); g = np.arange(sides)*2*np.pi/sides
    V = (L[:, None]+up[:, None]*(np.cos(g)[None, :, None]*tall[:, None, None])+out*(np.sin(g)[None, :, None]*deep[:, None, None])).reshape(-1, 3); return V, [[i*sides+j, i*sides+(j+1) % sides, (i+1)*sides+(j+1) % sides, (i+1)*sides+j] for i in range(n-1) for j in range(sides)]


def ball(c, r, side):
    """An eyeball looking straight ahead, its colours painted by angle, with a light in it."""
    V, F, C = [], [], []; nu, nv = 72, 72
    for i in range(nv+1):
        t = np.pi*(i/nv)**1.35
        for j in range(nu):
            g = 2*np.pi*j/nu; q = np.array([np.sin(t)*np.cos(g), -np.cos(t), np.sin(t)*np.sin(g)]); V.append(c+r*q); k = WHITE*(1-.35*ramp(q[2], .1, .6)); iris = IRIS*(1.25-.75*ramp(q[2], -.35, .35)); k = k+(RIM-k)*ramp(t, .60, .57); k = k+(iris-k)*ramp(t, .53, .49); k = k+(INK*.4-k)*ramp(t, .25, .225)
            C.append(k+(np.ones(3)-k)*ramp(np.hypot(q[0]+.16, q[2]-.17), .085, .065)+(np.ones(3)-k)*.35*ramp(np.hypot(q[0]-.17, q[2]+.18), .06, .035))
    return V, [[i*nu+j, i*nu+(j+1) % nu, (i+1)*nu+(j+1) % nu, (i+1)*nu+j] for i in range(nv) for j in range(nu)], np.clip(C, 0, 1)


def placed(P):
    """From the shelf to her shoulders: her eyes at their height, the neck eased into the collar."""
    x, y, z = P.T; x = K*x; f = 72-K*y; back = ramp(f, 12, -38); f = f+12-7*ramp(z, -205, -244)*(1-back)
    far = np.hypot(x, f-2)+1e-6; w = ramp(z, -150, -222)*back+ramp(z, -200, -238)*(1-back); near = 1+(np.minimum(1, 46/far)-1)*w
    return np.stack([x*near, (f-2)*near+2, 1565+K*(z+107)], 1)


def clumps(f, which):
    """The faces in `which`, in groups that share edges."""
    at = {}
    for i in which:
        for a, b in zip(f[i], f[i][1:]+f[i][:1]): at.setdefault((min(a, b), max(a, b)), []).append(i)
    near = {i: set() for i in which}
    for g in at.values():
        for i in g: near[i].update(g)
    left, out = set(which), []
    while left:
        todo = [left.pop()]; group = list(todo)
        while todo: more = near[todo.pop()] & left; left -= more; todo += more; group += more
        out.append(group)
    return sorted(out, key=len, reverse=True)


def open_air(v, f):
    """Leaves out the insides of the mouth and the nose, which would come through the skin once she is reshaped."""
    t = BVHTree.FromPolygons(v.tolist(), f); D = [Vector(d).normalized() for d in ((0, -1, 0), (.5, -1, 0), (-.5, -1, 0), (0, -1, .5), (0, -1, -.5), (0, -.6, -1), (.4, -.6, -1), (-.4, -.6, -1), (1, -.4, 0), (-1, -.4, 0), (1, -.4, -.7), (-1, -.4, -.7), (1, -.4, .6), (-1, -.4, .6))]; out = []
    for i, q in enumerate(f):
        c = v[q].mean(0)
        if abs(c[0]) > 32 or c[1] > 45 or not -202 < c[2] < -126: out.append(i); continue
        n = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]]); n /= np.linalg.norm(n)+1e-9; p = Vector(c+n*.05)
        if any(d.dot(n) > .05 and t.ray_cast(p, d)[0] is None for d in D): out.append(i)
    gone = clumps(f, sorted(set(range(len(f)))-set(out)))
    back = [i for g in gone if len(g) < 60 for i in g]; keep = clumps(f, out+back)[0]; return [f[i] for i in sorted(keep)]


def plain():
    """The head as it lies on the shelf, and its eyeballs."""
    global _plain
    if _plain is None:
        with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = ['Woman 0', 'Woman 0 eyes']
        o, e = b.objects; P = lambda o: np.array([p.co[:] for p in o.data.vertices])*1000; v = P(o); f = [list(p.vertices) for p in o.data.polygons]; keep = (v[:, 2] > -262) & ((np.abs(v[:, 0]) < 76) | (v[:, 2] > -190)) & ((v[:, 2] > -225) | (np.hypot(v[:, 0], (v[:, 1]-88)) < 74)); f = [q for q in f if keep[q].all()]
        f = open_air(v, f); used = np.unique(np.concatenate([np.array(q) for q in f])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); _plain = v[used], [[int(back[i]) for i in q] for q in f], P(e)
        for k in (o, e): bpy.data.objects.remove(k)
    return _plain


def tree(): v, f, e = plain(); return BVHTree.FromPolygons(placed(shaped(v)).tolist(), f)


def lobe():
    """Where an earring hangs: low on the ear, in the middle of the lobe."""
    v = plain()[0]; P = placed(shaped(v)); e = P[(P[:, 0] > 70) & (P[:, 2] < 1535) & (P[:, 2] > 1490)]; low = e[e[:, 2] < e[:, 2].min()+7]; return low[:, 0].mean(), low[:, 1].mean(), low[:, 2].min()+3


def build():
    v, f, e = plain(); flat = BVHTree.FromPolygons(v.tolist(), f)
    def onto(xz, lift):                                    # a drawn line, dropped onto the face from the front
        r = []
        for x, z in xz: h = flat.ray_cast(Vector((x, -90, z)), Vector((0, 1, 0)))[0]; r.append((x, (h.y if h and h.y < 25 else 0)-lift, z))
        r = np.array(r); k = np.arange(len(r)); r[:, 1] = np.convolve(np.pad(r[:, 1], 3, 'edge'), np.ones(7)/7, 'valid'); return r
    thing('Head', shaped(v), f, skin(v), .36)
    for s, n in ((1, 'L'), (-1, 'R')):
        q = e[e[:, 0]*s > 0]; c = (q.min(0)+q.max(0))/2; r = np.ptp(q[:, 0])/2; c2 = c+np.array([0, 0, .2]); V, F, C = ball(c2, r, s); thing('Eye '+n, V, F, C, .6)
        up = spline([(18.5, -108.6), (21.5, -105.4), (26, -102.4), (31, -101), (36, -101), (41, -102.4), (45.5, -105), (49, -106.6), (52.5, -106.2)], 40); L = onto(np.c_[up[:, 0]*s, up[:, 1]], .5); t = np.linspace(0, 1, 40)
        w = .55+1.65*np.sin(np.pi*np.clip(t*.80+.16, 0, 1))**1.1*np.where(t > .86, (1-t)/.14, 1); V, F = ribbon(L, w, w*.7); thing('Lashes '+n, shaped(V), F, np.tile(INK, (len(V), 1)), .3)
        lo = spline([(24, -111.4), (30, -112.9), (36, -112.9), (42, -111.4), (47, -108.6)], 24); L = onto(np.c_[lo[:, 0]*s, lo[:, 1]], .1); w = np.linspace(.2, .6, 24); V, F = ribbon(L, w, w); thing('Lashes lower '+n, shaped(V), F, np.tile(RIM, (len(V), 1)), .3)
        b = spline([(13, -90.2), (18, -88.8), (26, -86.6), (35, -84.6), (43, -85.2), (49, -88.2), (54, -92.4)], 40); L = onto(np.c_[b[:, 0]*s, b[:, 1]], -.1); w = 2.9*ramp(t, -.12, .16)*(1-t**2.3)**.8+.25; V, F = ribbon(L, w, .35+.33*w, 14); thing('Brows '+n, shaped(V), F, np.tile(BROW, (len(V), 1)), .25)
