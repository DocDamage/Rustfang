"""The mechanic's head, shaped from Man 0 on the shelf (art/heads/heads.blend): bald, a long nose, heavy lids, square
glasses and a full beard. Millimetres from his crown: x to his left, y back, z up; placed() moves it onto his shoulders."""
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import face
from face import ball, lin, open_air, ramp, ribbon, spline
from field import Field, drape
from kit import ell, finish, si, solid, ss, su, tube

SHELF = Path(__file__).resolve().parents[3]/'art'/'heads'/'heads.blend'
K, TOP = 1.05, 1819.
SKIN, WARM, SHADE, DEEP, LIP, INK = map(lin, ('D39569', 'C97553', 'A2633B', '7A4630', 'A9634C', '17100F'))
DARK, MID, LIGHT, SHEEN = map(lin, ('1D110C', '35211A', '543629', '8A6248'))
FRAME = lin('1A181B')
rng = np.random.default_rng(35)
_plain = None


def shaped(P):
    """His own features, out of the plain head."""
    x, y, z = P.T.astype(float).copy(); s = np.where(x < 0, -1., 1.); a = np.abs(x); front = ramp(y, 40, 0)
    w = np.exp(-(a/15)**2-((z+136)/19)**2)*front; y = y-5.*w; w = np.exp(-(a/17)**2-((z+151)/9)**2)*front; z = z-3.2*w; a = a*(1+.09*w)      # a long, strong nose
    w = np.exp(-((a-27)/22)**2-((z+90)/8)**2)*front; y = y-3.2*w                                                                            # his brow
    w = np.exp(-((a-33)/17)**2-((z+103)/5)**2)*front; z = z-2.1*w                                                                             # heavy lids
    w = np.exp(-((a-54)/14)**2-((z+130)/13)**2); y = y-1.6*w; w = np.exp(-((a-52)/16)**2-((z+156)/15)**2)*ramp(y, 60, 20); a = a-2.6*w           # cheekbones over lean cheeks
    a = a*(1-.035*ramp(z, -40, -10)*0-.02*ramp(z, -95, -40)); return np.stack([s*a, y, z], 1)


def skin(P):
    x, y, z = P.T; a = np.abs(x); c = np.tile(SKIN, (len(P), 1)); on = y < 20
    def lay(col, w): c[:] = c*(1-w[:, None])+col*w[:, None]
    lay(WARM, .34*np.exp(-((a-46)/16)**2-((z+138)/14)**2)*on); lay(WARM, .42*np.exp(-(a/15)**2-((z+146)/11)**2)*on); lay(WARM, .35*(a > 80)*ramp(z, -90, -125)*ramp(z, -175, -150))
    lay(SHADE, .34*np.exp(-((z+160+.5*(a-50))/11)**2)*ramp(a, 32, 52)*(y < 70)); lay(SHADE, .10*ramp(z, -40, -78)*ramp(y, 60, 120))
    lay(SHADE, .46*np.exp(-((a-33)/19)**2-((z+101)/5)**2)*on); lay(DEEP, .42*np.exp(-((a-34)/16)**2-((z+99.5+.02*(a-33)**2)/1.5)**2)*on); lay(SHADE, .34*np.exp(-((a-31)/13)**2-((z+122)/2.6)**2)*on)
    for h, w in ((-62, .20), (-72, .26), (-81, .16)): lay(SHADE, w*np.exp(-((z-h-3*np.cos(a/17))/1.5)**2)*ramp(a, 44, 26)*on)                      # lines on his forehead
    lay(DEEP, .85*np.exp(-((a-8.5)/5)**2-((z+162)/2.8)**2)*(y < 0)); lay(SHADE, .34*np.exp(-((a-19)/3)**2-((z+152)/8)**2)*on)
    lay(LIP, .8*np.exp(-((z+190)/5.5)**2)*ramp(a, 26, 20)*on); lay(DEEP, .8*np.exp(-((z+182.5)/1.5)**2)*ramp(a, 28, 22)*on); return c


def placed(P, neck=True):
    """From the shelf to his shoulders, the neck eased into the collar."""
    x, y, z = np.asarray(P, float).T; x = K*x; f = 90-K*y; far = np.hypot(x, f+4)+1e-6; w = ramp(z, -160, -226)*ramp(f, 25, -30)+ramp(z, -205, -246)*ramp(f, -30, 25); near = 1+(np.minimum(1, 57/far)-1)*w*neck
    return np.stack([x*near, (f+4)*near-4, TOP+K*z], 1)


def thing(name, V, F, C, gloss, metal=0.):
    V = placed(V); me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], [list(q) for q in F]); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return finish(ob, V, lambda P, n: C, gloss, metal)


def moved(ob, name):
    """A piece that was modelled beside the shelf, put in its place."""
    me = ob.data; V = np.array([p.co[:] for p in me.vertices])*[1000, -1000, 1000]; V = placed(V*[1, -1, 1], False)*[1, -1, 1]/1000; me.vertices.foreach_set('co', V.ravel()); me.update(); ob.name = name; return ob


def plain():
    global _plain
    if _plain is None:
        with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = ['Man 0', 'Man 0 eyes']
        o, e = b.objects; P = lambda o: np.array([p.co[:] for p in o.data.vertices])*1000; v = P(o); f = [list(p.vertices) for p in o.data.polygons]; keep = (v[:, 2] > -268) & ((np.abs(v[:, 0]) < 80) | (v[:, 2] > -195)) & ((v[:, 2] > -232) | (np.hypot(v[:, 0], v[:, 1]-92) < 78)); f = [q for q in f if keep[q].all()]
        lift = np.array([0, 0, 5.]); f = open_air(v+lift, f); used = np.unique(np.concatenate([np.array(q) for q in f])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); _plain = v[used], [[int(back[i]) for i in q] for q in f], P(e)
        for k in (o, e): bpy.data.objects.remove(k)
    return _plain


# ---- his beard: a solid mass over the jaw, combed, with locks lying on it
CHEEK = np.radians((0, 16, 27, 40, 52, 64, 76, 88, 100)), (-163, -163, -168, -167, -158, -145, -128, -112, -108)
_head = None


def bare(P):
    """Distance to his skin, in shelf millimetres with y back."""
    global _head
    if _head is None: v, f, e = plain(); _head = Field(shaped(v), f, 1.6, 40.)
    return _head(P)


def beard(P):
    x, y, z = P; a = np.abs(x); th = np.arctan2(a, 80-y); under = np.interp(th, *CHEEK)-z; d = bare(P)
    grow = ramp(under, -1, 26)*ramp(y, 84, 62); thick = -3+grow*(9+9*ramp(z, -165, -205)); skinny = np.maximum(d-thick, -.75*(z+172+.95*(78-y)))
    full = su(ell(P, (0, 18, -216), (74, 56, 46)), ell(P, (0, -6, -238), (56, 40, 40)), 34); full = np.maximum(full, .8*(y-60-.55*(z+205))); m = su(skinny, np.maximum(full, -under+20), 18); m = np.maximum(m, np.where(z > -190, a-74-.5*np.maximum(-172-z, 0), -99)); m = np.maximum(m, y-np.interp(z, (-215, -170, -150), (80, 76, 67)))
    lip = ell(P, (0, -36, -189.5), (17, 13, 4.2)); m = ss(m, lip, 5); return m


def stache(P):
    x, y, z = P; a = np.abs(x); d = bare(P); mid = np.interp(a, (0, 6, 16, 28, 38, 46), (-172, -172.5, -174, -181, -193, -206)); tall = np.interp(a, (0, 5, 16, 28, 38, 46), (7.5, 9, 10, 9.5, 7.5, 3)); return si(d-np.interp(a, (0, 4, 14, 30, 46), (6.5, 9.5, 12, 16, 17)), np.abs(z-mid)-tall, 9)


def combed(P): x, y, z = P; th = np.arctan2(x, 80-y); return np.sin(th*62+2.2*np.sin(z*.055+th*4)+1.3*np.sin(z*.13))


def whiskers():
    fn = lambda P: beard((P[0], -P[1], P[2]-5000)) if 0 else beard((P[0], -P[1], P[2])); paint = lambda P, n: (lambda w: DARK*(1-w)+MID*w)(ramp(combed((P[0], -P[1], P[2])), .1, .95)[:, None])
    moved(solid('Beard', lambda P: (fn(P)-.9*combed((P[0], -P[1], P[2])))*.8, (-92, -84, -305), (92, 62, -98), 1.5, paint, .3), 'Beard'); L = []
    # locks: start all over it and run down, towards the middle at the bottom
    n = 2100; S_ = np.c_[rng.uniform(-80, 80, n), rng.uniform(-78, 74, n), rng.uniform(-285, -112, n)]; S_ = S_[np.abs(beard(S_.T)) < 24]; from field import settle
    S_ = settle(beard, S_, 0, 10); th = np.arctan2(np.abs(S_[:, 0]), 80-S_[:, 1]); ok = (np.abs(beard(S_.T)) < 1.5) & (bare(S_.T) > 5) & (np.interp(th, *CHEEK)-S_[:, 2] > 8) & (S_[:, 1] < 66); S_ = S_[ok]; keep = []
    for i, p in enumerate(S_):
        if all(np.linalg.norm(p-S_[j]) > 7.5 for j in keep): keep.append(i)
    S_ = S_[keep]; m = 18; long = rng.uniform(30, 46, len(S_)); lean = rng.normal(0, .16, len(S_)); wave = rng.uniform(0, 6.28, len(S_))
    def way(P, t): return np.c_[-.0045*P[:, 0]+lean+.34*np.sin(wave+t*7), -.10-.0*P[:, 1], -np.ones(len(P))]
    lines, up = drape(beard, S_, way, long, m, .6); t = np.linspace(0, 1, m)
    for i in range(len(lines)):
        p = lines[i]; low = ramp(p[-1, 2], -225, -280); q = p+up[i]*(low*7*t**2)[:, None]+np.array([0, 0, -1.])*(low*9*t**2)[:, None]; w = rng.uniform(3.4, 5.2)*np.sin(np.pi*np.clip(t*.9+.07, 0, 1))**.6*(1-.35*t); b = LIGHT if rng.random() > .6 else MID; hi = (rng.uniform(.15, .7)*np.exp(-((t-.45)/.28)**2))[:, None]*.5
        L.append((q*[1, -1, 1], w, (DARK+(b-DARK)*ramp(t, 0, .25)[:, None])*(1-hi)+SHEEN*hi, up[i]*[1, -1, 1]))
    moved(tube('Beard locks', L, MID, .38, sides=10, flat=.6, ridge=.10), 'Beard locks'); L = []; print('beard locks', len(lines))
    moved(solid('Moustache', lambda P: (stache((P[0], -P[1], P[2]))-.6*np.sin(np.abs(P[0])*.55+P[2]*.9))*.8, (-56, 0, -218), (56, 78, -154), 1.2, lambda P, n: (lambda w: DARK*(1-w)+MID*w)(ramp(np.sin(np.abs(P[0])*.55+P[2]*.9), 0, .9)[:, None]), .3), 'Moustache')
    for s in (1, -1):
        for r in range(4):
            for c in range(7):
                a0 = 2+c*5.6+rng.uniform(-1.5, 1.5); h = np.interp(a0, (0, 16, 28, 38, 46), (-172, -174, -181, -193, -206))+7-r*4.6+rng.uniform(-1, 1); p, u = drape(stache, np.array([[s*a0, -50, h]]), lambda P, t: np.array([[s*1., 0, -.25-.022*abs(P[0, 0])]]), np.array([rng.uniform(15, 22)]), 12, .5); t = np.linspace(0, 1, 12)
                w = rng.uniform(2.2, 3.1)*np.sin(np.pi*np.clip(t*.9+.08, 0, 1))**.6; b = LIGHT if rng.random() > .5 else MID; hi = (rng.uniform(.2, .7)*np.exp(-((t-.45)/.28)**2))[:, None]*.5; L.append((p[0]*[1, -1, 1], w, (DARK+(b-DARK)*ramp(t, 0, .2)[:, None])*(1-hi)+SHEEN*hi, u[0]*[1, -1, 1]))
    moved(tube('Moustache locks', L, MID, .38, sides=8, flat=.6, ridge=.10), 'Moustache locks')


def glasses(tree):
    """Thick square frames; the arms follow his temples to the top of his ears."""
    P = []; g = np.linspace(0, 2*np.pi, 57); r = lambda q: np.sign(q)*np.abs(q)**.52
    bow = lambda a: -27.5+9.5*(a/60)**2.4
    for s in (1, -1):
        a = 32.5+25.5*r(np.cos(g)); z = -110.5+17*r(np.sin(g))+1.2*(a-32.5)/25; P.append((np.c_[s*a, bow(a), z]*[1, -1, 1], np.full(57, 2.5)*(1+.35*ramp(np.sin(g), .2, .9))))
        y = np.linspace(-16, 84, 26); x = []
        for k in y:
            h = tree.ray_cast(Vector((s*130, k, -103)), Vector((-s, 0, 0)))[0]; x.append(max(abs(h.x)+2.6 if h else 60, 60.5) if k < 62 else x[-1]+.05)
        x = np.convolve(np.pad(x, 3, 'edge'), np.ones(7)/7, 'valid'); z = np.interp(y, (-16, 60, 84), (-101, -103, -105)); arm = np.c_[s*x, y, z]; hook = arm[-1]+np.array([[0, 6, -3], [-s*1, 11, -9], [-s*2, 14, -17.]]); arm = np.vstack([[[s*58, -18.5, -101]], arm, hook]); P.append((arm*[1, -1, 1], np.interp(np.arange(len(arm)), (0, 3, len(arm)-1), (3.2, 2.5, 1.8))))
    b = np.linspace(-8.5, 8.5, 13); P.append((np.c_[b, np.full(13, -27.5), -107+3.2*np.cos(b/8.5*1.4)]*[1, -1, 1], np.full(13, 2.4)))
    moved(tube('Glasses', P, FRAME, .7, sides=10), 'Glasses')


def build():
    v, f, e = plain(); flat = BVHTree.FromPolygons(v.tolist(), f); V = shaped(v); mine = BVHTree.FromPolygons(V.tolist(), f); thing('Head', V, f, skin(v), .34)
    def onto(xz, lift):
        r = []
        for x, z in xz: h = mine.ray_cast(Vector((x, -90, z)), Vector((0, 1, 0)))[0]; r.append((x, (h.y if h and h.y < 25 else 0)-lift, z))
        r = np.array(r); r[:, 1] = np.convolve(np.pad(r[:, 1], 3, 'edge'), np.ones(7)/7, 'valid'); return r
    face.IRIS = lin('5A3A22'); face.WHITE = lin('E6DDD0')
    for s, n in ((1, 'L'), (-1, 'R')):
        q = e[e[:, 0]*s > 0]; c = (q.min(0)+q.max(0))/2; rad = np.ptp(q[:, 0])/2; B, F, C = ball(c, rad, s); thing('Eye '+n, B, F, C, .6); gap = []
        for x in np.linspace(17, 52, 71):                    # where the lids part
            z = np.arange(-124, -96, .25); eye = c[1]-np.sqrt(np.maximum(rad**2-(x-abs(c[0]))**2-(z-c[2])**2, 0)); see = []
            for zz, yy in zip(z, eye): h = mine.ray_cast(Vector((s*x, -90, zz)), Vector((0, 1, 0)))[0]; see.append(h is None or h.y > yy+.02 and yy < c[1])
            if any(see): gap.append((x, z[see].min(), z[see].max()))
        G = np.array(gap); print('eye', n, 'from', G[0, 0], 'to', G[-1, 0], 'open', round(float((G[:, 2]-G[:, 1]).max()), 1)); sm = lambda k: np.convolve(np.pad(G[:, k], 4, 'edge'), np.ones(9)/9, 'valid'); t = np.linspace(0, 1, len(G))
        U = onto(np.c_[s*G[:, 0], sm(2)+.3], .35); w = .45+.75*np.sin(np.pi*np.clip(t*.85+.12, 0, 1)); R, F = ribbon(U, w, w*.7); thing('Lids '+n, R, F, np.tile(INK, (len(R), 1)), .3); D = onto(np.c_[s*G[:, 0], sm(1)-.2], .1); w = np.full(len(G), .32); R, F = ribbon(D, w, w); thing('Lids lower '+n, R, F, np.tile(DEEP, (len(R), 1)), .3)
        b = spline([(11, -93.5), (18, -91), (28, -89), (38, -88), (47, -90), (55, -95.5)], 44); t = np.linspace(0, 1, 44); U = onto(np.c_[b[:, 0]*s, b[:, 1]], .2); w = 4.*ramp(t, -.2, .14)*(1-t**3)**.8+.3; R, F = ribbon(U, w*(1+.10*np.sin(t*70)), .6+.42*w, 14); thing('Brows '+n, R, F, np.tile(DARK*.6+MID*.4, (len(R), 1))*(1+.25*np.sin(np.repeat(t, 14)*90))[:, None], .25)
    glasses(mine); whiskers()
