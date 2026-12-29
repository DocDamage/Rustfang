"""Hard-surface kit for the transforming machines, in metres: +X the machine's left, +Y up, +Z forward.

Panels are modelled where they sit on the vehicle, and armour where it sits on its bone with the limb hanging down -Y.
Any face can take the drawing straight off the sheet, whatever happens to the part afterwards.
"""
import gzip, json, math, os, struct, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import bpy, bmesh
import OpenImageIO as oiio
from mathutils import Vector

UP = math.pi/2


def euler(r):
    """Rotation matrix of an XYZ euler, as three.js composes it."""
    a, b, c = r; X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
    return X@Y@Z


PAGES = 8                                                     # most pictures of paint for one machine


class Solid:
    """A closed mesh."""
    soft = False                                       # a curved plate is shaded as one surface
    def __init__(self, bm): self.bm = bm

    @staticmethod
    def of(verts, faces):
        bm = bmesh.new(); vs = [bm.verts.new(tuple(map(float, v))) for v in verts]
        for f in faces:
            try: bm.faces.new([vs[i] for i in f])
            except ValueError: pass
        return Solid(bm).tidy()

    def tidy(self):
        bmesh.ops.remove_doubles(self.bm, verts=self.bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        if self.bm.calc_volume(signed=True) < 0: bmesh.ops.reverse_faces(self.bm, faces=self.bm.faces)
        return self

    def bevel(self, width, angle=28, segments=1):
        if width <= 0: return self
        edges = [e for e in self.bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(angle)]
        if edges: bmesh.ops.bevel(self.bm, geom=edges, offset=width, segments=segments, profile=.5, affect='EDGES', clamp_overlap=True)
        return self.tidy()

    def turn(self, r, about=(0, 0, 0)):
        M, o = euler(r), np.asarray(about, float)
        for v in self.bm.verts: v.co = Vector(M@(np.array(v.co)-o)+o)
        return self

    def move(self, *d):
        for v in self.bm.verts: v.co += Vector(d)
        return self

    def warp(self, f):
        for v in self.bm.verts: v.co = Vector(f(*v.co))
        return self.tidy()

    def copy(self): return Solid(self.bm.copy())

    def flipped(self):
        out = self.copy()
        for v in out.bm.verts: v.co.x = -v.co.x
        bmesh.ops.reverse_faces(out.bm, faces=out.bm.faces); return out

    def cut(self, *others, mode='DIFFERENCE', bevel=0.):
        """Exact boolean, done by Blender."""
        out = self
        for other in others:
            obs = []
            for s in (out, other):
                bm = s.bm.copy(); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); me = bpy.data.meshes.new('cut'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('cut', me); bpy.context.scene.collection.objects.link(ob); obs.append(ob)
            mod = obs[0].modifiers.new('cut', 'BOOLEAN'); mod.operation, mod.solver, mod.object, mod.use_self = mode, 'EXACT', obs[1], True
            bpy.context.view_layer.update(); ev = obs[0].evaluated_get(bpy.context.evaluated_depsgraph_get()); bm = bmesh.new(); bm.from_mesh(ev.to_mesh()); ev.to_mesh_clear()
            for ob in obs: m = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(m)
            bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(.6), verts=bm.verts, edges=bm.edges); out = Solid(bm).tidy()
            if not out.bm.faces: raise ValueError('nothing left after a cut')
        return out.bevel(bevel) if bevel else out

    def triangles(self):
        bm = self.bm.copy(); bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.verts.index_update()
        P = np.array([v.co for v in bm.verts], float).reshape(-1, 3); T = np.array([[v.index for v in f.verts] for f in bm.faces], int).reshape(-1, 3); bm.free(); return P, T


# ---- shapes ----------------------------------------------------------------------------------------------------------
def hull(points, bevel=.012):
    bm = bmesh.new()
    for p in points: bm.verts.new(tuple(map(float, p)))
    r = bmesh.ops.convex_hull(bm, input=bm.verts); junk = [g for g in {*r['geom_interior'], *r['geom_unused']} if isinstance(g, bmesh.types.BMVert)]
    if junk: bmesh.ops.delete(bm, geom=junk, context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(2), verts=bm.verts, edges=bm.edges); return Solid(bm).tidy().bevel(bevel)


def box(c, size, bevel=.012, turn=None, taper=(1, 1)):
    """`taper` narrows the top across and in depth."""
    w, h, d = (s/2 for s in size); s = hull([(x*w*(taper[0] if y > 0 else 1), y*h, z*d*(taper[1] if y > 0 else 1)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], bevel)
    if turn: s.turn(turn)
    return s.move(*c)


def prism(outline, a, b, axis='z', bevel=.01):
    """An outline pushed through: 'z' takes (x, y), 'x' takes (z, y), 'y' takes (x, z)."""
    at = {'z': lambda p, d: (p[0], p[1], d), 'x': lambda p, d: (d, p[1], p[0]), 'y': lambda p, d: (p[0], d, p[1])}[axis]; n = len(outline)
    return Solid.of([at(p, a) for p in outline]+[at(p, b) for p in outline], [list(range(n)), list(range(2*n-1, n-1, -1))]+[[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]).bevel(bevel)


def sheet(rows, thick, bevel=.008, angle=40):
    """A plate from a grid of points, thickened away from the side its rows and columns turn round (rows x columns)."""
    G = np.array(rows, float); n, m = G.shape[:2]; N = np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1)); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
    I = G-N*thick; V = np.concatenate([G.reshape(-1, 3), I.reshape(-1, 3)]); k = n*m; F = []
    for i in range(n-1):
        for j in range(m-1): a = i*m+j; F += [[a, a+1, a+m+1, a+m], [k+a, k+a+m, k+a+m+1, k+a+1]]
    ring = [j for j in range(m)]+[i*m+m-1 for i in range(1, n)]+[(n-1)*m+j for j in range(m-2, -1, -1)]+[i*m for i in range(n-2, 0, -1)]
    return Solid.of(V, F+[[a, b, k+b, k+a] for a, b in zip(ring, ring[1:]+ring[:1])]).bevel(bevel, angle)


def loft(rings, bevel=.012, hollow=0.):
    """Closed rings of points joined up. `hollow` leaves the ends open with walls that thick."""
    R = np.array(rings, float); n, m = R.shape[:2]
    def skin(o): return [[o+i*m+j, o+i*m+(j+1) % m, o+(i+1)*m+(j+1) % m, o+(i+1)*m+j] for i in range(n-1) for j in range(m)]
    if not hollow: return Solid.of(R.reshape(-1, 3), skin(0)+[list(range(m)), [(n-1)*m+j for j in range(m)]]).bevel(bevel)
    c = R.mean(1, keepdims=True); d = np.linalg.norm(R-c, axis=-1, keepdims=True); I = c+(R-c)*np.maximum(d-hollow, d*.3)/d; k = n*m; V = np.concatenate([R.reshape(-1, 3), I.reshape(-1, 3)])
    return Solid.of(V, skin(0)+skin(k)+[[e*m+j, e*m+(j+1) % m, k+e*m+(j+1) % m, k+e*m+j] for e in (0, n-1) for j in range(m)]).bevel(bevel)


def lathe(profile, c, axis='x', seg=24, turn=None):
    """[(radius, along), ...] spun round an axis through `c`."""
    pr = np.asarray(profile, float); n = len(pr); V, F = [], []
    for i in range(seg):
        a = 2*math.pi*i/seg; s, k = math.sin(a), math.cos(a)
        for r, h in pr: V.append({'x': (h, k*r, s*r), 'y': (s*r, h, k*r), 'z': (k*r, s*r, h)}[axis])
    closed = pr[0, 0] > 1e-6 and pr[-1, 0] > 1e-6
    for i in range(seg):
        for q in range(n if closed else n-1): j = (i+1) % seg; F.append([i*n+q, i*n+(q+1) % n, j*n+(q+1) % n, j*n+q])
    s = Solid.of(V, F)
    if turn: s.turn(turn)
    return s.move(*c)


def rod(a, b, r, r2=None, seg=10, bevel=0.):
    """A round bar between two points."""
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); s = lathe([(0, 0), (r, 0), (r if r2 is None else r2, L), (0, L)], (0, 0, 0), 'z', seg); q = Vector((0, 0, 1)).rotation_difference(Vector(d/L)).to_matrix()
    for v in s.bm.verts: v.co = q@v.co+Vector(a)
    return s.tidy().bevel(bevel)


def curve(points, steps=4):
    P = np.array(points, float); out = []
    for i in range(len(P)-1):                          # Catmull-Rom
        a, b, c, d = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for t in np.linspace(0, 1, steps, endpoint=False): out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out+[P[-1]])


def tube(points, r, seg=8, steps=4):
    Q = curve(points, steps); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); n = np.cross(T[0], (0.31, .9, .2)); n /= np.linalg.norm(n); R = []
    for q, t in zip(Q, T): n = n-t*np.dot(n, t); n /= np.linalg.norm(n); b = np.cross(t, n); R.append([q+r*(math.cos(a)*n+math.sin(a)*b) for a in np.linspace(0, 2*math.pi, seg, endpoint=False)])
    return loft(R, 0)


def sweep(path, profile, up=(0, 1, 0), bevel=.01):
    """A (out, up) outline carried along a path; out is to the right of the way it runs, seen from above."""
    Q = np.array(path, float); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); up = np.array(up, float); R = []
    for q, t in zip(Q, T): o = np.cross(t, up); o /= np.linalg.norm(o); w = np.cross(o, t); R.append([q+a*o+b*w for a, b in profile])
    return loft(R, bevel)


def rect(x0, x1, z0, z1, y, c=.05):
    """A level ring with its corners taken off, for lofts down a limb."""
    return [(x0+c, y, z0), (x1-c, y, z0), (x1, y, z0+c), (x1, y, z1-c), (x1-c, y, z1), (x0+c, y, z1), (x0, y, z1-c), (x0, y, z0+c)]


def wheel(c, r, w, spokes=5, lugs=22):
    """A fat tyre on a five-spoke rim that faces +X. Returns {colour: [solids]}."""
    h = w/2; T = lathe([(r*.63, -h*.86), (r*.8, -h), (r*.94, -h*.93), (r*.985, -h*.7), (r*.985, h*.7), (r*.94, h*.93), (r*.8, h), (r*.63, h*.86)], c, 'x', 32)
    rim = [lathe([(r*.56, h*.1), (r*.67, h*.1), (r*.67, h*.98), (r*.62, h*1.05), (r*.57, h*.92)], c, 'x', 32), lathe([(0, h*.98), (r*.10, h*.95), (r*.15, h*.72), (r*.17, h*.2), (0, h*.2)], c, 'x', 10)]
    arms, blocks = [], []
    for i in range(spokes): arms.append(hull([(h*.80, r*.13, z*r*.10) for z in (-1, 1)]+[(h*.62, r*.62, z*r*.10) for z in (-1, 1)]+[(h*.2, r*.13, z*r*.14) for z in (-1, 1)]+[(h*.2, r*.62, z*r*.15) for z in (-1, 1)], .008).turn((2*math.pi*i/spokes, 0, 0)).move(*c))
    for i in range(lugs):
        for k, x in enumerate((-1, 1)): blocks.append(box((x*h*.45, r*.985, 0), (h*.80, r*.05, r*.20), .006).turn((2*math.pi*(i+k*.5)/lugs, 0, 0)).move(*c))
    nuts = [rod((h*.6, r*.25*math.cos(a), r*.25*math.sin(a)), (h*.86, r*.25*math.cos(a), r*.25*math.sin(a)), r*.03, seg=6).move(*c) for a in np.arange(5)*2*math.pi/5+.6]
    return {'rubber': [T]+blocks, 'chrome': rim+nuts, 'steel': arms, 'seam': [lathe([(0, -h*.55), (r*.62, -h*.55), (r*.62, h*.12), (0, h*.12)], c, 'x', 20)]}


# ---- the drawing as paint --------------------------------------------------------------------------------------------
def _grow(a, n, f):
    for ax in (0, 1):
        b = a.copy()
        for k in range(1, n+1): b = f(b, f(np.roll(a, k, ax), np.roll(a, -k, ax)))
        a = b
    return a


class Sheet:
    """Flames, scratches and rubbed edges of the drawing as see-through paint, so the metal under it can be any colour."""
    def __init__(self, path, scale=3., flame=(27, 35)):
        self.k = k = scale; kept = Path(tempfile.gettempdir())/f'rustfang-{Path(path).stem}-{scale}-{hash((flame, os.path.getmtime(path), os.path.getmtime(__file__)))}.npy'
        if kept.exists(): self.flat = np.load(kept); return
        src = oiio.ImageBuf(str(path)); W, H = int(src.spec().width*k), int(src.spec().height*k); ss = lambda x, p, q: (lambda t: t*t*(3-2*t))(np.clip((x-p)/(q-p), 0, 1))
        a = np.clip(oiio.ImageBufAlgo.resize(oiio.ImageBufAlgo.channels(src, (0, 1, 2)), filtername='lanczos3', roi=oiio.ROI(0, W, 0, H, 0, 1, 0, 3)).get_pixels(oiio.FLOAT), 0, 1)
        L = a@np.array([.3, .59, .11], 'f'); hi, lo = a.max(-1), a.min(-1); sat = (hi-lo)/np.maximum(hi, 1e-3); hue = 60*np.where(hi == a[..., 0], (a[..., 1]-a[..., 2])/np.maximum(hi-lo, 1e-3), 3.)
        fire = ss(hue, *flame)*ss(sat, .35, .55)*ss(hi, .5, .66)*(hue < 62); n = max(1, int(round(k*.5))); fire = ss(sum(np.roll(fire, (i, j), (0, 1)) for i in range(-n, n+1) for j in range(-n, n+1))/(2*n+1)**2, .34, .66)
        ink = ss(L, .40, .20); r = max(1, int(round(k*.95))); core = _grow(_grow((ink > .55).astype('f'), r, np.minimum), r+int(round(k*.9)), np.maximum); ink = ink*(1-core); pale = ss(L, .74, .88)*(1-fire)*ss(.42-sat, 0, .16)*ss(sat, .06, .14); pale = pale*(1-_grow(_grow((pale > .3).astype('f'), n+1, np.minimum), 2*n+2, np.maximum))
        paper = np.median(a[int(4*k):int(12*k), :int(W*.4)].reshape(-1, 3), 0); bare = 1-_grow(1-ss(np.abs(a-paper).max(-1), .11, .05), n, np.maximum); fire, ink, pale = (v*(1-bare) for v in (fire, ink, pale))
        out = np.zeros((H, W, 4), 'f'); out[..., :3] = np.stack([np.ones_like(L), .55+.2*ss(L, .55, .8), .06+.08*ss(L, .6, .8)], -1); out[..., 3] = fire*.98
        for m, c in ((pale*.6, (1., .86, .68)), (ink*.88, (.10, .07, .07))):
            o = m+out[..., 3]*(1-m); out[..., :3] = (np.array(c, 'f')*m[..., None]+out[..., :3]*(out[..., 3]*(1-m))[..., None])/np.maximum(o, 1e-4)[..., None]; out[..., 3] = o
        self.flat = out; self.flat[..., :3] *= out[..., 3:]
        for stale in kept.parent.glob(f'rustfang-{Path(path).stem}-{scale}-*.npy'): stale.unlink(missing_ok=True)
        np.save(kept, self.flat)

    def wants(self, x0, y0, x1, y1): return True       # whether there is anything here to paint with

    def burns(self, x0, y0, x1, y1):
        q = self.flat[max(0, int(y0*self.k)):int(y1*self.k), max(0, int(x0*self.k)):int(x1*self.k)]; return ((q[..., 0] > .8) & (q[..., 2] < .3)).mean() > .02

    def patch(self, x0, y0, x1, y1, w, h):
        """A rectangle of the drawing at any size."""
        q, k = self.flat, self.k; X = np.clip(x0*k+(np.arange(w)+.5)*(x1-x0)*k/w-.5, 0, q.shape[1]-1.01); Y = np.clip(y0*k+(np.arange(h)+.5)*(y1-y0)*k/h-.5, 0, q.shape[0]-1.01)
        i, j = X.astype(int), Y.astype(int); f, g = (X-i)[None, :, None], (Y-j)[:, None, None]; at = lambda a, b: q[np.ix_(a, b)]
        o = (at(j, i)*(1-f)+at(j, i+1)*f)*(1-g)+(at(j+1, i)*(1-f)+at(j+1, i+1)*f)*g; o[..., :3] /= np.maximum(o[..., 3:], 1e-4); return o


class View:
    """How a space lies on the sheet: `u` and `v` are (pixel at the origin, pixels per metre of x, y and z), seen from `n`."""
    def __init__(self, n, u, v, least=.42): self.n, self.u, self.v, self.least = np.array(n, float)/np.linalg.norm(n), np.array(u, float), np.array(v, float), least
    def at(self, P): return np.stack([self.u[0]+P@self.u[1:], self.v[0]+P@self.v[1:]], -1)


def car_views(f, s, b, ground, k):
    """(centre column, pixels per metre across) for front and back, and the column of z = 0 for the side."""
    v = (ground, 0, -k, 0); return {'f': View((0, 0, 1), (f[0], f[1], 0, 0), v), 's': View((1, 0, 0), (s, 0, 0, -k), v), 'b': View((0, 0, -1), (b[0], -b[1], 0, 0), v)}


def bone_views(L, k, **views):
    """Views of a limb of length L from the pixels of its two joints."""
    out = {}
    for v, ((u0, v0), (u1, v1)) in views.items():
        du, dv = (u1-u0)/L, (v1-v0)/L; q = math.hypot(du, dv); c, s = dv/q*k, -du/q*k                 # across the limb, to the viewer's right
        n, (x, z) = {'f': ((0, 0, 1), (1, 0)), 's': ((1, 0, 0), (0, -1)), 'b': ((0, 0, -1), (-1, 0))}[v]; out[v] = View(n, (u0, x*c, -du, z*c), (v0, x*s, -dv, z*s))
    return out


class Machine:
    """Parts by name, each with a place on the vehicle and one on the robot, and the solids that make it up."""
    half = None
    paper = {}                                         # how the sheet is read
    draft = False                                      # quick, bulky pictures, for looking at
    reader = Sheet
    def __init__(self, id, art, **meta): self.id, self.meta, self.parts, self.now, self.sheet, self.atlas = id, meta, {}, None, self.reader(art, **self.paper), []

    def part(self, name, views, origin, car, bone, bot, fold=None, mirror=False, tuck=0, **extra):
        """`origin` is the point of the modelling space that sits at `car` and at `bot`; `fold` is its size on the robot.
        `tuck` instead is the size on the vehicle of something modelled as big as it is on the robot."""
        assert name not in self.parts, f'two parts are called {name}'
        if tuck: fold = 1/tuck
        full = lambda p: p if isinstance(p, dict) else dict(p=list(p))
        self.now = dict(name=name, views=views, origin=np.array(origin, float), tuck=tuck or 1, mirror=mirror, pieces=[], info=dict(car=full(car), bone=bone, bot=full(bot), **({'fold': fold} if fold else {}), **extra)); self.parts[name] = self.now; return self

    def add(self, color, *solids, art='', glow=False, soft=False, both=False):
        """`art` names the views these solids are painted from; `both` repeats them on the other side of the centre line."""
        for s in solids:
            if isinstance(s, dict):
                for c, some in s.items(): self.add(c, *some, both=both)
            elif isinstance(s, (list, tuple)): self.add(color, *s, art=art, glow=glow, soft=soft, both=both)
            else: self.now['pieces'] += [(color, q, art, glow, soft or s.soft) for q in ([s, s.flipped()] if both else [s])]
        return self

    # ---- an alternate built on the original's spec
    def other(self, car, bot, row=400):
        """The alternate is drawn `car` pixels further right in the row of vehicles, and `bot` in the row of robots (front, side, back)."""
        self.half = car, bot, row

    def drop(self, *names):
        for n in names: del self.parts[n]

    def back(self, name, clear=False, without=()):
        """Goes back to a part to add to it, first taking out everything or some colours."""
        p = self.now = self.parts[name]; p['pieces'] = [] if clear else [q for q in p['pieces'] if q[0] not in without]; return self

    def recolor(self, colors, *names):
        for n in names: p = self.parts[n]; p['pieces'] = [(colors.get(c, c), *q) for c, *q in p['pieces']]

    def _across(self, w):
        if not self.half: return 0
        car, bot, row = self.half; return (car if w.v[0] < row else bot)[2 if w.n[2] < -.5 else 0 if w.n[2] > .5 or w.n[1] > .5 else 1]

    def _charts(self):
        """Which corners take which patch of the drawing, and where that patch goes in the layers."""
        uses, boxes, shelves, out = {}, [], [], {}
        for p in self.parts.values():
            for i, (_, s, art, _, _) in enumerate(p['pieces']):
                if not art: continue
                P, T = s.triangles(); C = P[T]; n = np.cross(C[:, 1]-C[:, 0], C[:, 2]-C[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); best = np.full(len(T), -1); score = np.zeros(len(T)); views = [p['views'][v] if isinstance(v, str) else v for v in art if not isinstance(v, str) or v in p['views']]
                for j, w in enumerate(views): d = n@w.n; m = (d > w.least) & (d > score); best[m], score[m] = j, d[m]
                for j, w in enumerate(views):
                    m = best == j
                    if m.any(): uses.setdefault((p['name'], id(w)), []).append((i, m, w.at(C[m])+[self._across(w), 0]))
        for (name, _), some in uses.items(): q = np.concatenate([u[2].reshape(-1, 2) for u in some]); a, b = q.min(0)-1.5, q.max(0)+1.5; self.sheet.wants(*a, *b) and boxes.append((name, a, b, self.sheet.k if self.sheet.burns(*a, *b) else self.sheet.k*.6, some))
        for shrink in .95**np.arange(24):                      # a machine with a lot of armour is painted a little coarser
            shelves, spots = [], []
            for name, a, b, k, some in sorted(((name, a, b, np.ceil((b-a)*min(k*shrink, 506/max(b-a))).astype(int), some) for name, a, b, k, some in boxes), key=lambda b: -b[3][1]):
                w, h = k; sh = next((s for s in shelves if s[2]+w <= 512 and h <= s[3]), None)
                if not sh: used = lambda l: sum(s[3] for s in shelves if s[0] == l); l = next(l for l in range(99) if used(l)+h <= 512); sh = [l, used(l), 0, h]; shelves.append(sh)
                spots.append((*sh[:3], name, a, b, w, h, some)); sh[2] += w
            if max((s[0] for s in shelves), default=0) < PAGES: break
        for l, y, x, name, a, b, w, h, some in spots:
            while len(self.atlas) <= l: self.atlas.append(np.zeros((512, 512, 4), 'f'))
            self.atlas[l][y:y+h, x:x+w] = self.sheet.patch(*a, *b, w, h)
            for i, m, q in some: r = ((q-a)/(b-a)*[w, h]+[x, y])/512; out.setdefault((name, i), []).append((m, r, l))
        return out

    def write(self, path):
        charts = self._charts(); head, body, tris, pics = [], [], 0, []
        for p in self.parts.values():
            rows = []
            for i, (color, s, _, glow, soft) in enumerate(p['pieces']):
                P, T = s.triangles(); C = P[T]; n = np.cross(C[:, 1]-C[:, 0], C[:, 2]-C[:, 0]); area = np.linalg.norm(n, axis=1); keep = area > 1e-11; A = np.zeros((len(T), 3, 3)); A[..., 2] = 65535
                for m, uv, l in charts.get((p['name'], i), []): A[m, :, :2] = np.clip(uv, 0, 1)*65535; A[m, :, 2] = l
                T, n, A = T[keep], n[keep], A[keep]; u = n/area[keep][:, None]; N = np.zeros((len(T)*3, 3)); order = np.argsort(T.ravel(), kind='stable'); start = np.searchsorted(T.ravel()[order], np.arange(len(P)+1))
                for size in np.unique(np.diff(start)):         # corners round every point, points with as many faces together
                    if size: at = order[start[:-1][np.diff(start) == size][:, None]+np.arange(size)]; g = at//3; near = np.einsum('vac,vbc->vab', u[g], u[g]) > .80; N[at] = np.einsum('vab,vbc->vac', near, n[g])
                N = N.reshape(-1, 3, 3)
                N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-12); q = np.round((P-p['origin'])*p['tuck']*8000).astype(int)
                if np.abs(q).max() > 32767 or len(P) > 65535: raise ValueError(p['name']+' is too big')
                painted = (p['name'], i) in charts; body += [q.astype('<i2').tobytes(), T.astype('<u2').tobytes()]+([np.round(A).astype('<u2').tobytes()] if painted else [])+[np.round(N*127).astype('i1').tobytes(), b'\0'*(len(T) % 2)]
                rows.append([color, len(P), len(T), int(painted), int(glow), int(soft)]); tris += len(T)
            head.append(dict(name=p['name'], mirror=p['mirror'], pieces=rows, **p['info']))
        def picture(n):
            kind, how = ('png', 'png:1') if self.draft else ('webp', 'webp:88')
            img = oiio.ImageBuf(oiio.ImageSpec(512, 512, 4, 'uint8')); img.set_pixels(img.roi, np.ascontiguousarray(self.atlas[n])); img.specmod().attribute('compression', how); tmp = f'{path}.{n}.{kind}'
            if not img.write(tmp): raise OSError(img.geterror())
            data = Path(tmp).read_bytes(); os.remove(tmp); return data
        with ThreadPoolExecutor(4) as pool: pics = list(pool.map(picture, range(len(self.atlas))))
        text = json.dumps(dict(id=self.id, parts=head, art=[len(a) for a in pics], **self.meta), separators=(',', ':')).encode(); text += b' '*(-len(text) % 4)
        with open(path, 'wb') as f, gzip.GzipFile('', 'wb', 1 if self.draft else 9, f, mtime=0) as g: g.write(b'RFM1'+struct.pack('<I', len(text))+text+b''.join(body)+b''.join(pics))
        print(self.id, 'triangles', tris, 'parts', len(head), 'layers', len(pics), 'KB', os.path.getsize(path)//1024); return tris

    def blend(self, path):
        """The editable model: every part as objects at their place on the vehicle or the bone they were modelled on."""
        colors = {}
        for p in self.parts.values():
            for i, (color, s, *_) in enumerate(p['pieces']):
                me = bpy.data.meshes.new(p['name']); s.bm.to_mesh(me); ob = bpy.data.objects.new(f"{p['name']}.{color}.{i}", me); bpy.context.scene.collection.objects.link(ob)
                if color not in colors: colors[color] = bpy.data.materials.new(color)
                me.materials.append(colors[color])
        bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
