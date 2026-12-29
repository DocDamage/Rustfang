"""The second patrol officer's head, from Man 2 on the shelf (art/heads/heads.blend): a square jaw, shaved scalp and a
short trimmed beard. Millimetres from his crown: x to his left, y back, z up; placed() moves it onto his shoulders."""
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import face
from face import ball, lin, open_air, ramp, ribbon, spline
from field import Field
from kit import finish, solid

SHELF = Path(__file__).resolve().parents[3]/'art'/'heads'/'heads.blend'
K, TOP, FORE, NECK, MID = 1.06, 1819., 57., 66., -36.
SKIN, WARM, SHADE, DEEP, LIP, INK = map(lin, ('C98650', 'BC6A42', '94572F', '643722', '9E5C46', '17100F'))
DARK, HAIR = map(lin, ('17100D', '3A281E'))
_plain = _head = None


def shaped(P):
    """His own features, out of the plain head: a firm brow, and the start of a smile."""
    x, y, z = P.T.astype(float).copy(); s = np.where(x < 0, -1., 1.); a = np.abs(x); front = ramp(y, 40, 0)
    y = y-2.2*np.exp(-((a-24)/18)**2-((z+90)/7)**2)*front; z = z+2.2*np.exp(-((a-25)/9)**2-((z+177)/7)**2)*front
    a = a*(1+.05*np.exp(-(a/17)**2-((z+148)/9)**2)*front); y = y-1.6*np.exp(-((a-48)/13)**2-((z+132)/12)**2)*front
    return np.stack([s*a, y, z], 1)


# ---- where the beard grows: how far inside its trimmed edge a point is
CHEEK = np.radians((0, 13, 17, 24, 32, 42, 54, 65, 74, 80, 88)), (-195, -194, -172, -168, -174, -176, -168, -153, -136, -118, -110)


def grown(P):
    x, y, z = P; a = np.abs(x); th = np.arctan2(a, 80-y); up = np.interp(th, *CHEEK)-z
    low = z-np.interp(y, (-10, 22, 48, 66), (-224, -222, -205, -182)); back = np.interp(z, (-190, -160, -120), (60, 66, 71))-y
    beard = np.minimum(np.minimum(up, low), back)*.8
    lip = np.minimum(4.6-np.abs(z-np.interp(a, (0, 5, 15, 24, 30), (-161.5, -160.5, -162.5, -169, -180))), 32-a)
    patch = np.minimum(6.5-a, np.minimum(-188-z, z+199)); return np.maximum(beard, np.where(y < 12, np.maximum(lip, patch), -9.))


def skin(P):
    x, y, z = P.T; a = np.abs(x); c = np.tile(SKIN, (len(P), 1)); on = y < 22
    def lay(col, w): c[:] = c*(1-w[:, None])+col*w[:, None]
    lay(WARM, .30*np.exp(-((a-44)/16)**2-((z+136)/14)**2)*on); lay(WARM, .38*np.exp(-(a/15)**2-((z+146)/11)**2)*on)
    lay(WARM, .30*(a > 76)*ramp(z, -92, -115)); lay(SHADE, .42*np.exp(-((a-29)/18)**2-((z+94)/5)**2)*on)
    lay(SHADE, .30*np.exp(-((a-29)/13)**2-((z+117)/3)**2)*on); lay(SHADE, .30*np.exp(-((a-20)/3)**2-((z+148)/8)**2)*on)
    lay(DEEP, .80*np.exp(-((a-8)/5)**2-((z+155)/2.6)**2)*(y < -5)); shaved = ramp(z+.10*np.maximum(y, 0), -58, -48)*ramp(y, 0, 20)
    lay(SHADE, .16*np.maximum(shaved, ramp(y, 88, 110)*ramp(z, -160, -145)))
    lay(LIP, .80*np.exp(-((z+176.5)/6.5)**4)*ramp(a, 26, 20)*on); lay(DEEP, .8*np.exp(-((z+176.5)/1.4)**2)*ramp(a, 27, 21)*on)
    lay(DARK, .62*ramp(grown((x, y, z)), -4, 2)); return c


def placed(P, neck=True):
    """From the shelf to his shoulders, the neck eased into the collar."""
    x, y, z = np.asarray(P, float).T; x = K*x; f = FORE-K*y; far = np.hypot(x, f-MID)+1e-6
    w = ramp(z, -165, -230)*ramp(f, -5, -60)+ramp(z, -212, -246)*ramp(f, -60, -5); near = 1+(np.minimum(1, NECK/far)-1)*w*neck
    return np.stack([x*near, (f-MID)*near+MID, TOP+K*z], 1)


def thing(name, V, F, C, gloss, metal=0.):
    V = placed(V); me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], [list(q) for q in F])
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return finish(ob, V, lambda P, n: C, gloss, metal)


def moved(ob):
    me = ob.data; V = np.array([p.co[:] for p in me.vertices])*[1000, -1000, 1000]; V = placed(V*[1, -1, 1], False)*[1, -1, 1]/1000
    me.vertices.foreach_set('co', V.ravel()); me.update(); return ob


def smooth_mesh(o):
    """The shelf's own smoothing, applied: points in millimetres and faces."""
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    for m in o.modifiers: m.levels = m.render_levels
    got = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = got.to_mesh()
    v, f = np.array([p.co[:] for p in me.vertices])*1000, [list(p.vertices) for p in me.polygons]; got.to_mesh_clear(); return v, f


def plain():
    global _plain
    if _plain is None:
        with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = ['Man 2', 'Man 2 eyes']
        o, e = b.objects; v, f = smooth_mesh(o); eye, _ = smooth_mesh(e); print('head points', len(v))
        keep = (v[:, 2] > -268) & ((np.abs(v[:, 0]) < 78) | (v[:, 2] > -195)) & ((v[:, 2] > -232) | (np.hypot(v[:, 0], v[:, 1]-90) < 80))
        f = [q for q in f if keep[q].all()]; f = open_air(v, f); used = np.unique(np.concatenate([np.array(q) for q in f]))
        back = np.full(len(v), -1); back[used] = np.arange(len(used)); _plain = v[used], [[int(back[i]) for i in q] for q in f], eye
        for k in (o, e): bpy.data.objects.remove(k)
    return _plain


def bare(P):
    global _head
    if _head is None: v, f, e = plain(); _head = Field(shaped(v), f, 1.6, 40.)
    return _head(P)


def combed(P): x, y, z = P; th = np.arctan2(x, 80-y); return np.sin(th*150+2.4*np.sin(z*.16+th*9)+1.5*np.sin(z*.37))


def beard():
    """Short and even, a little fuller on the chin, standing off the skin with a clean edge."""
    def fn(P):
        Q = (P[0], -P[1], P[2]); g = grown(Q); full = 3.6+2.6*ramp(Q[2], -196, -212)*ramp(np.abs(P[0]), 44, 20)
        return (bare(Q)+2.2-(full+2.2)*ramp(g, -1.6, 4.2)-.35*combed(Q)*ramp(g, 0, 4))*.85
    def paint(P, n): w = ramp(combed((P[0], -P[1], P[2])), .1, .95)[:, None]*.75; return DARK*(1-w)+HAIR*w
    moved(solid('Beard', fn, (-80, -74, -236), (80, 54, -106), 1.15, paint, .22))


def build():
    v, f, e = plain(); V = shaped(v); mine = BVHTree.FromPolygons(V.tolist(), f); thing('Head', V, f, skin(v), .36)
    def onto(xz, lift):
        r = []
        for x, z in xz: h = mine.ray_cast(Vector((x, -90, z)), Vector((0, 1, 0)))[0]; r.append((x, (h.y if h and h.y < 25 else 0)-lift, z))
        r = np.array(r); r[:, 1] = np.convolve(np.pad(r[:, 1], 3, 'edge'), np.ones(7)/7, 'valid'); return r
    face.IRIS = lin('4A2C18'); face.WHITE = lin('E8DFD2')
    for s, n in ((1, 'L'), (-1, 'R')):
        q = e[e[:, 0]*s > 0]; c = (q.min(0)+q.max(0))/2; rad = np.ptp(q[:, 0])/2; B, F, C = ball(c, rad, s); thing('Eye '+n, B, F, C, .6); gap = []
        for x in np.linspace(13, 47, 69):                    # where the lids part
            z = np.arange(-117, -89, .25); eye = c[1]-np.sqrt(np.maximum(rad**2-(x-abs(c[0]))**2-(z-c[2])**2, 0)); see = []
            for zz, yy in zip(z, eye): h = mine.ray_cast(Vector((s*x, -90, zz)), Vector((0, 1, 0)))[0]; see.append(h is None or h.y > yy+.02 and yy < c[1])
            if any(see): gap.append((x, z[see].min(), z[see].max()))
        G = np.array(gap); print('eye', n, 'from', G[0, 0], 'to', G[-1, 0], 'open', round(float((G[:, 2]-G[:, 1]).max()), 1))
        sm = lambda k: np.convolve(np.pad(G[:, k], 4, 'edge'), np.ones(9)/9, 'valid'); t = np.linspace(0, 1, len(G))
        U = onto(np.c_[s*G[:, 0], sm(2)+.3], .35); w = .5+.8*np.sin(np.pi*np.clip(t*.85+.12, 0, 1)); R, F = ribbon(U, w, w*.7)
        thing('Lids '+n, R, F, np.tile(INK, (len(R), 1)), .3); D = onto(np.c_[s*G[:, 0], sm(1)-.2], .1); w = np.full(len(G), .32)
        R, F = ribbon(D, w, w); thing('Lids lower '+n, R, F, np.tile(DEEP, (len(R), 1)), .3)
        b = spline([(9.5, -93.5), (18, -90.5), (30, -86.5), (40, -85), (48, -88.5), (55, -94)], 44); t = np.linspace(0, 1, 44)
        U = onto(np.c_[b[:, 0]*s, b[:, 1]], .2); w = 4.6*ramp(t, -.25, .12)*(1-t**3)**.8+.3; R, F = ribbon(U, w*(1+.08*np.sin(t*70)), .6+.4*w, 14)
        thing('Brows '+n, R, F, np.tile(DARK*.7+HAIR*.3, (len(R), 1))*(1+.22*np.sin(np.repeat(t, 14)*90))[:, None], .25)
    beard()
