"""From sculpted pieces to one light model: thins every piece out, lays them all on one sheet, and bakes the colour,
the relief and the shade in the corners of the full sculpt onto it. Runs inside Blender 5.3.
File RFS1 (gzip): magic, u32 length, JSON, then for each part u16 x3 points, i8 x4 normals, u16 x2 sheet places,
u8 x4 bones, u8 x4 weights, u8 x4 finish (metal, gloss), u32 corners, i16 x4 rows of the expressions; then two WebPs."""
import gzip, json, os, struct, tempfile
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def linear(c): c = np.asarray(c, float); return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)


def hexed(h): return np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])


class Piece:
    """`P`, `T` the sculpt (metres, Y up); `C` a linear colour for every point, or for every corner; `keep` triangles in the game."""
    def __init__(self, name, P, T, C, keep, metal=0., gloss=.2, weights=None, part='body', detail=1., open=None, finish=None):
        self.name, self.P, self.T, self.C, self.keep, self.metal, self.gloss, self.weights, self.part, self.detail, self.open, self.finish = name, np.asarray(P, 'f4'), np.asarray(T, int), np.asarray(C, 'f4'), keep, metal, gloss, weights, part, detail, open, finish; self.mirror = False


def _mesh(name, P, T):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', np.asarray(P, 'f4').ravel()); me.loops.add(len(T)*3); me.loops.foreach_set('vertex_index', np.asarray(T, 'i4').ravel())
    me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, len(T)*3, 3, dtype='i4')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(T), bool)); me.validate(); return me


def _object(name, me): ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob


def _read(me):
    me.calc_loop_triangles(); P = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', P); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T); return P.reshape(-1, 3), T.reshape(-1, 3)


def clean(P, T):
    """Without the triangles that are lines, or there twice, and the points nobody uses."""
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; T = T[np.sort(np.unique(np.sort(T, 1), axis=0, return_index=True)[1])]; used, inv = np.unique(T, return_inverse=True); return P[used], inv.reshape(-1, 3)


def weld(P, T, C=None, gap=2e-4):
    """Joins points that lie on each other. `C` is per corner and is returned to match."""
    _, first, inv = np.unique(np.round(P/gap).astype(int), axis=0, return_index=True, return_inverse=True); T = inv.ravel()[T]; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])
    i = np.sort(np.unique(np.sort(T[ok], 1), axis=0, return_index=True)[1]); T = T[ok][i]; return P[first], T, None if C is None else C.reshape(-1, 3, 3)[ok][i].reshape(-1, 3)


def outward(P, T, C=None):
    """Turns every loose bit so that its faces look out: neighbours agree, and the side with more room wins."""
    edges = {}
    for i, t in enumerate(T.tolist()):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): edges.setdefault((a, b) if a < b else (b, a), []).append((i, a < b))
    near = [[] for _ in T]
    for q in edges.values():
        if len(q) == 2: near[q[0][0]].append((q[1][0], q[0][1] == q[1][1])); near[q[1][0]].append((q[0][0], q[0][1] == q[1][1]))
    flip = np.zeros(len(T), bool); seen = np.zeros(len(T), bool); tree = BVHTree.FromPolygons(P.tolist(), T.tolist()); rng = np.random.default_rng(2)
    for s in range(len(T)):
        if seen[s]: continue
        seen[s] = True; some = [s]
        for i in some:
            for j, odd in near[i]:
                if not seen[j]: seen[j] = True; flip[j] = flip[i] ^ odd; some.append(j)
        some = np.array(some); vote = 0.
        for i in rng.choice(some, min(len(some), 30), replace=False):
            c = P[T[i]]; n = np.cross(c[1]-c[0], c[2]-c[0]); l = np.linalg.norm(n)
            if l < 1e-12: continue
            n = n/l*(-1 if flip[i] else 1); m = c.mean(0)
            for d in rng.normal(size=(6, 3)):
                d = d/np.linalg.norm(d)+n*1.02
                for e in (1, -1): h = tree.ray_cast(Vector((m+n*e*3e-4).tolist()), Vector((d*e).tolist()), .5)[3]; vote += e*(.5 if h is None else h)
        if vote < 0: flip[some] ^= True
    T = np.where(flip[:, None], T[:, ::-1], T)
    if C is not None: C = np.where(flip[:, None, None], C.reshape(-1, 3, 3)[:, ::-1], C.reshape(-1, 3, 3)).reshape(-1, 3)
    return P, T, C


def thin(P, T, keep, fine=None):
    """The same shape with about `keep` triangles. `fine` (0 to 1 for every point) says where to spare them."""
    if len(T) <= keep: return clean(P, T)
    ob = _object('thin', _mesh('thin', P, T)); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = keep/len(T); m.use_collapse_triangulate = True
    if fine is not None:
        g = ob.vertex_groups.new(name='fine'); q = np.round(np.clip(fine, 0, 1)*10).astype(int)
        for v in np.unique(q): g.add(np.nonzero(q == v)[0].tolist(), 1-v/10, 'REPLACE')
        m.vertex_group = 'fine'; m.vertex_group_factor = 1
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); out = _read(me); e.to_mesh_clear(); bpy.data.objects.remove(ob); return clean(*out)


def _area(q): a, b = q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]; return float(np.abs(a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0]).sum()/2)


def seams(P, T, cone=.30, least=24):
    """Cuts a surface into large patches that lie nearly flat, and says which edges are cut."""
    import heapq
    c = P[T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); area = np.linalg.norm(f, axis=1); N = f/np.maximum(area, 1e-12)[:, None]; edges = {}
    for i, t in enumerate(T.tolist()):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): edges.setdefault((a, b) if a < b else (b, a), []).append(i)
    near = [[] for _ in T]
    for q in edges.values():
        if len(q) == 2: near[q[0]].append(q[1]); near[q[1]].append(q[0])
    chart = np.full(len(T), -1); sizes = []; Nl = N.tolist(); al = area.tolist()
    for seed in np.argsort(-area).tolist():
        if chart[seed] >= 0: continue
        k = len(sizes); s = [v*al[seed] for v in Nl[seed]]; heap = [(0., seed)]; n = 0
        while heap:
            _, i = heapq.heappop(heap)
            if chart[i] >= 0: continue
            l = (s[0]**2+s[1]**2+s[2]**2)**.5 or 1; v = Nl[i]
            if n and (v[0]*s[0]+v[1]*s[1]+v[2]*s[2])/l < cone: continue
            chart[i] = k; n += 1; a = al[i]; s = [s[j]+v[j]*a for j in range(3)]; l = (s[0]**2+s[1]**2+s[2]**2)**.5 or 1
            for j in near[i]:
                if chart[j] < 0: w = Nl[j]; heapq.heappush(heap, (1-(w[0]*s[0]+w[1]*s[1]+w[2]*s[2])/l, j))
        sizes.append(n)
    for _ in range(3):                                     # crumbs join the neighbour they share most edges with
        for i in np.nonzero(np.array(sizes)[chart] < least)[0].tolist():
            big = [chart[j] for j in near[i] if sizes[chart[j]] > sizes[chart[i]]]
            if big: j = max(set(big), key=big.count); sizes[chart[i]] -= 1; chart[i] = j; sizes[j] += 1
    print('patches', len(np.unique(chart))); return chart, {e for e, q in edges.items() if len(q) != 2 or chart[q[0]] != chart[q[1]]}


def _flat(me, P, T, chart):
    """Patches the unwrapping gave up on are pressed flat instead."""
    lay = me.uv_layers.active.data; uv = np.empty(len(T)*6, 'f4'); lay.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); c = P[T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); real = np.linalg.norm(f, axis=1)/2; a, b = uv[:, 1]-uv[:, 0], uv[:, 2]-uv[:, 0]; got = (a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0])/2; order = np.argsort(chart, kind='stable'); n = 0
    for some in np.split(order, np.nonzero(np.diff(chart[order]))[0]+1):
        k = got[some]/np.maximum(real[some], 1e-12); m = np.median(k)
        pairs = np.c_[T[some].ravel(), np.round(uv[some].reshape(-1, 2)*1e5).astype(int)]; split = len(np.unique(pairs, axis=0)) > len(np.unique(pairs[:, 0]))*1.02+1
        if not split and m > 0 and (k > .12*m).mean() > .97 and (k < 9*m).mean() > .97: continue
        n += 1; w = f[some].sum(0); w = w/np.linalg.norm(w) if np.linalg.norm(w) > 1e-9 else np.array([0., 0., 1.]); u = np.cross((0, 1, 0) if abs(w[1]) < .9 else (0, 0, 1), w); u /= np.linalg.norm(u); q = c[some]; uv[some] = np.stack([q@u, q@np.cross(w, u)], -1)
    lay.foreach_set('uv', uv.ravel()); print('pressed flat', n)


def _unfold(me, T, chart):
    """Where a patch lies over itself, what is on top moves off to be a patch of its own."""
    lay = me.uv_layers.active.data; uv = np.empty(len(T)*6, 'f4'); lay.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); order = np.argsort(chart, kind='stable'); moved = tris = 0; wide = 4*np.abs(uv).max()+1
    todo = [s for s in np.split(order, np.nonzero(np.diff(chart[order]))[0]+1) if len(s) > 2]
    while todo:
        some = todo.pop(); q = uv[some].astype('f8'); n = len(some); mid = q.mean(1); spots = np.concatenate([mid[None], *[(mid*.4+q[:, k]*.6)[None] for k in range(3)]]); over = np.zeros((n, n), bool); a, b = q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]; det = a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0]; det = np.where(np.abs(det) < 1e-14, np.inf, det)
        for s in spots:
            for i in range(0, n, 1500):
                d = s[None, i:i+1500]-q[:, None, 0]; u = (d[..., 0]*b[:, None, 1]-d[..., 1]*b[:, None, 0])/det[:, None]; v = (a[:, None, 0]*d[..., 1]-a[:, None, 1]*d[..., 0])/det[:, None]; over[:, i:i+1500] |= (u > .01) & (v > .01) & (u+v < .99)
        np.fill_diagonal(over, False); over |= over.T
        if not over.any(): continue
        edges = {}; near = [[] for _ in range(n)]
        for i, t in enumerate(T[some].tolist()):
            for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                e = tuple(sorted(e)); near[i] += [j for j in edges.get(e, ())]; [near[j].append(i) for j in edges.get(e, ())]; edges.setdefault(e, []).append(i)
        area = np.where(np.isfinite(det), np.abs(det), 0); left = np.ones(n, bool); first = True
        while left.any():                                  # grow a piece that nowhere covers itself, then another from the rest
            seed = int(np.argmax(np.where(left, area*(1-.9*over.any(1)), -1))); mine = np.zeros(n, bool); shut = np.zeros(n, bool); line = [seed]
            for i in line:
                if mine[i] or shut[i] or not left[i]: continue
                mine[i] = True; shut |= over[i]; line += [j for j in near[i] if left[j] and not mine[j] and not shut[j]]
            left &= ~mine
            if not first: moved += 1; tris += int(mine.sum()); uv[some[mine]] += np.array([wide*(moved % 64+1), wide*(moved//64+1)], 'f4')
            first = False
    lay.foreach_set('uv', uv.ravel()); print('unfolded', moved, 'pieces of', tris, 'triangles')


def creases(P, T, n, rounds=5):
    """How deep in a fold every point lies: about 0 on a flat place, 1 in a sharp groove, below 0 on a ridge."""
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); count = np.maximum(np.bincount(E[:, 0], minlength=len(P)), 1); Q = P.astype(float); step = np.linalg.norm(P[E[:, 0]]-P[E[:, 1]], axis=1).mean()
    mean = lambda v: np.bincount(E[:, 0], v[E[:, 1]], minlength=len(P))/count
    for _ in range(rounds): Q = np.stack([mean(Q[:, k]) for k in range(3)], 1)
    c = ((Q-P)*n).sum(1)/step; return mean(c)


def openness(pieces, rays=18, reach=.22, most=4500):
    """How much light gets to every point of every piece, with all of the others in the way."""
    P = np.concatenate([p.P for p in pieces]); at = np.cumsum([0]+[len(p.P) for p in pieces])
    solid = []; base = 0; Q = []
    for p in pieces:
        q, t = thin(p.P, p.T, 24000); Q.append(q); solid.append(t+base); base += len(q)
        if p.mirror: Q.append(q*(-1, 1, 1)); solid.append(t[:, ::-1]+base); base += len(q)
    tree = BVHTree.FromPolygons(np.concatenate(Q).tolist(), np.concatenate(solid).tolist()); rng = np.random.default_rng(3); R = rng.normal(size=(rays, 3)); R /= np.linalg.norm(R, axis=1, keepdims=True)
    for p in pieces:
        n = np.zeros_like(p.P); c = p.P[p.T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0])
        for k in range(3): np.add.at(n, p.T[:, k], f)
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); some = np.arange(len(p.P)) if len(p.P) < most else rng.choice(len(p.P), most, replace=False); got = np.empty(len(some))
        for i, j in enumerate(some):
            d = R+n[j]*1.02; d /= np.linalg.norm(d, axis=1, keepdims=True); o = Vector((p.P[j]+n[j]*.006).tolist()); s = 0
            for r in d.tolist(): h = tree.ray_cast(o, Vector(r), reach)[3]; s += 1 if h is None else (h/reach)**.7*.8
            got[i] = s/rays
        if len(some) == len(p.P): p.open = got; continue
        from mathutils.kdtree import KDTree
        kd = KDTree(len(some)); [kd.insert(v, i) for i, v in enumerate(p.P[some].tolist())]; kd.balance()
        q, t = p.P, None; out = np.empty(len(q))           # spread from the points that were measured to their neighbours
        cell = np.round(q/.0055).astype(int); key, first, inv = np.unique(cell, axis=0, return_index=True, return_inverse=True); val = np.empty(len(first))
        for i, j in enumerate(first):
            near = kd.find_n(q[j].tolist(), 6); w = np.array([1/(d+.002) for _, _, d in near])*np.array([max(.02, float(n[some[k]]@n[j])) for _, k, _ in near]); val[i] = (w*got[[k for _, k, _ in near]]).sum()/w.sum()
        out = val[inv.ravel()]; p.open = np.clip(out*(1-.42*np.clip(creases(p.P, p.T, n), -.25, 1)), 0, 1)
    return pieces


def _shown(me, colors, name):
    corner = len(colors) == len(me.loops) and len(colors) != len(me.vertices); a = me.color_attributes.new(name, 'FLOAT_COLOR', 'CORNER' if corner else 'POINT'); a.data.foreach_set('color', np.c_[colors, np.ones(len(colors))].astype('f4').ravel())


def _side_by_side(jobs, size, reach):
    """Bakes the three pictures in Blenders of their own, with the pieces so far apart that none gets in another's way."""
    import shutil, subprocess
    from concurrent.futures import ThreadPoolExecutor
    d = Path(tempfile.mkdtemp(prefix='rustfang-bake-')); corner = any(len(j['C']) != len(j['P']) for j in jobs); join = lambda k: np.concatenate([j[k] for j in jobs]); away = lambda i: np.array([i % 4, i//4 % 4, i//16], 'f4')*2.5
    at = np.cumsum([0]+[len(j['P']) for j in jobs]); T = np.concatenate([j['T']+a for j, a in zip(jobs, at)]).astype('i4'); lat = np.cumsum([0]+[len(j['Q']) for j in jobs]); F = np.concatenate([j['F']+a for j, a in zip(jobs, lat)]).astype('i4')
    C = np.concatenate([j['C'] if not corner or len(j['C']) != len(j['P']) else j['C'][j['T'].ravel()] for j in jobs]); base = dict(size=size, reach=reach, P=np.concatenate([j['P']+away(i) for i, j in enumerate(jobs)]).astype('f4'), T=T, Q=np.concatenate([j['Q']+away(i) for i, j in enumerate(jobs)]).astype('f4'), F=F, U=join('U').astype('f4'))
    out = {}; todo = [('colour', 'EMIT', C), ('open', 'EMIT', np.repeat(join('O')[:, None], 3, 1)), ('relief', 'NORMAL', None)]
    def one(job):
        kind, how, c = job; np.savez(d/f'{kind}.npz', how=how, **base, **({} if c is None else {'C': c.astype('f4')}))
        q = subprocess.run([bpy.app.binary_path, '-b', '--factory-startup', '--python-exit-code', '3', '-t', '8', '-P', __file__, '--', 'hand', str(d/f'{kind}.npz')], env={**os.environ, 'BLENDER_USER_RESOURCES': str(d)}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        if q.returncode: raise RuntimeError(kind+q.stdout.decode(errors='replace')[-1500:])
        out[kind] = np.load(d/f'{kind}.out.npy')
    try:                                                   # two at a time: a third can run out of memory
        with ThreadPoolExecutor(2) as pool: list(pool.map(one, todo))
    finally: shutil.rmtree(d, ignore_errors=True)
    for a in out.values():
        for _ in range(6):
            bare = a[..., 3] < .5; near = np.zeros_like(a)
            for i, j in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, 1), (1, -1), (-1, -1)): near += np.roll(np.where(bare[..., None], 0, a), (i, j), (0, 1))
            m = bare & (near[..., 3] > .5); a[m] = near[m]/near[m][:, 3:]
    return out


def _hand(path):
    d = np.load(path); size, reach, how = int(d['size']), float(d['reach']), str(d['how']); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False
    mat = bpy.data.materials.new('sculpt'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'paint'; nt.links.new(at.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs['Emission'], o.inputs['Surface'])
    im = bpy.data.images.new('sheet', size, size, alpha=True, float_buffer=True, is_data='relief' in path or 'open' in path); im.generated_color = (0, 0, 0, 0); node = nt.nodes.new('ShaderNodeTexImage'); node.image = im; nt.nodes.active = node
    hi = _object('full', _mesh('full', d['P'], d['T'])); lo = _object('game', _mesh('game', d['Q'], d['F'])); lo.data.uv_layers.new(name='sheet').data.foreach_set('uv', d['U'].ravel())
    if 'C' in d.files: _shown(hi.data, d['C'], 'paint')
    for ob in (hi, lo): ob.data.materials.append(mat); ob.select_set(True)
    bpy.context.view_layer.objects.active = lo; bpy.ops.object.bake(type=how, use_selected_to_active=True, cage_extrusion=reach, max_ray_distance=reach*2.5, use_clear=False, margin=0, normal_space='TANGENT'); np.save(str(path).replace('.npz', '.out.npy'), np.array(im.pixels[:], 'f4').reshape(size, size, 4)[::-1])


_t = [__import__('time').time()]
def tick(why): import time; print(why, round(time.time()-_t[0], 1), 's', flush=True); _t[0] = time.time()


def bake(id, pieces, out, bones, size=2048, extra=None, expressions=None, skin=None, swap=None, reach=.008, quality=(90, 92)):
    """`skin` turns points of a piece into {bone: weight array}; `expressions` is {name: function of points giving moves}."""
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False
    if any(p.open is None for p in pieces): openness([p for p in pieces])
    tick('shade'); low = [thin(p.P, p.T, p.keep, p.finish) for p in pieces]; tick('thinned')
    # one sheet for everybody
    P = np.concatenate([q[0]*p.detail for p, q in zip(pieces, low)]); start = np.cumsum([0]+[len(q[0]) for q in low]); T = np.concatenate([q[1]+s for q, s in zip(low, start)])
    ob = _object('sheet', _mesh('sheet', P, T)); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.object.mode_set(mode='OBJECT'); chart, cut = seams(P, T); tick('patches'); ev = np.empty(len(ob.data.edges)*2, 'i4'); ob.data.edges.foreach_get('vertices', ev); ob.data.edges.foreach_set('use_seam', [tuple(sorted(e)) in cut for e in ev.reshape(-1, 2).tolist()]); ob.data.uv_layers.new(name='sheet')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED' if len(T) < 30000 else 'CONFORMAL', margin=0); bpy.ops.object.mode_set(mode='OBJECT'); tick('unwrapped'); _flat(ob.data, P, T, chart); _unfold(ob.data, T, chart); tick('flat'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=3/size, shape_method='CONCAVE' if len(T) < 30000 else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT'); tick('packed')
    me = ob.data; uv = np.empty(len(me.loops)*2, 'f4'); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); L = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', L); assert (L.reshape(-1, 3) == T).all(); bpy.data.objects.remove(ob); print('sheet used', round(_area(uv.reshape(-1, 3, 2)), 2))
    tick('laid out'); at_loop, jobs = 0, []
    for p, (Q, F) in zip(pieces, low): jobs.append(dict(P=p.P, T=p.T, C=p.C, O=np.clip(p.open, 0, 1), Q=Q, F=F, U=uv[at_loop:at_loop+len(F)*3])); at_loop += len(F)*3
    px = _side_by_side(jobs, size, reach); tick('baked')
    parts = {}; at_loop = 0
    for p, (Q, F) in zip(pieces, low):
        U = uv[at_loop:at_loop+len(F)*3]; at_loop += len(F)*3
        lo = _object(p.name+' game', _mesh(p.name+' game', Q, F))
        lm = lo.data; n = np.array([c.vector for c in lm.corner_normals], 'f4'); w = skin(p, Q) if skin else p.weights(Q)
        row = np.c_[Q[F.ravel()].round(5), n.round(2), U.round(6)]; key, first, inv = np.unique(row, axis=0, return_index=True, return_inverse=True); v = F.ravel()[first]
        ids, ws = np.zeros((len(Q), 4), 'u1'), np.zeros((len(Q), 4)); names = list(w); W = np.stack([w[b] for b in names], 1); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); order = np.argsort(-W, 1)[:, :4]; top = np.take_along_axis(W, order, 1); top[top < .02] = 0; top /= top.sum(1, keepdims=True)
        ids[:, :order.shape[1]] = np.array([bones.index(b) for b in names])[order]; ws[:, :order.shape[1]] = top; w8 = np.round(ws*255).astype(int); w8[:, 0] += 255-w8.sum(1)
        part = parts.setdefault(p.part, dict(P=[], N=[], U=[], I=[], S=[], F=[], W=[], n=0)); part['P'].append(Q[v]); part['N'].append(n[first]); part['U'].append(U[first]); part['I'].append(inv.reshape(-1, 3)+part['n']); part['S'].append(np.c_[ids[v], w8[v]]); part['F'].append(np.tile([p.metal*255, p.gloss*255, 0, 0], (len(v), 1))); part['W'] += [p.name]*len(v); part['n'] += len(v)
        # Optional free-hanging panel. Store falloff and front/back position
        # in the two spare finish channels shared by the colour and depth passes.
        if getattr(p, 'drape', None) is not None:
            hip, centre = p.drape
            t = np.clip((hip+.10-Q[v,1])/.20, 0, 1)
            part['F'][-1][:,2] = 255*t*t*(3-2*t)
            part['F'][-1][:,3] = 255*np.clip(.5+(Q[v,2]-centre)/.22, 0, 1)
        if p.mirror:                                       # the other side: the same place on the sheet, the other bones
            flip = np.array([-1, 1, 1], 'f4'); b = np.asarray(swap)[ids[v]]; part['P'].append(Q[v]*flip); part['N'].append(n[first]*flip); part['U'].append(U[first]); part['I'].append(inv.reshape(-1, 3)[:, ::-1]+part['n']); part['S'].append(np.c_[b, w8[v]]); part['F'].append(part['F'][-1]); part['W'] += [p.name]*len(v); part['n'] += len(v)
    full = px['colour'][..., 3] > .5
    print('covered', round(full.mean(), 3)); colour = np.where(full[..., None], np.clip(px['colour'][..., :3], 0, 1), px['colour'][..., :3].reshape(-1, 3)[full.ravel()].mean(0)); srgb = np.where(colour <= .0031308, colour*12.92, 1.055*np.maximum(colour, 1e-9)**(1/2.4)-.055)
    rel = px['relief'][..., :3]*2-1; bad = (rel[..., 2] < .15) | (px['relief'][..., 3] < .5); rel[bad] = (0, 0, 1); relief = np.stack([rel[..., 0]*.5+.5, rel[..., 1]*.5+.5, np.where(px['open'][..., 3] > .5, px['open'][..., 0], 1)], -1)
    files = []
    for name, a, q in (('colour', srgb, quality[0]), ('relief', relief, quality[1])):
        import OpenImageIO as oiio
        img = oiio.ImageBuf(oiio.ImageSpec(size, size, 3, 'uint8')); img.set_pixels(img.roi, np.ascontiguousarray(a.astype('f4'))); img.specmod().attribute('compression', f'webp:{q}'); tmp = os.path.join(tempfile.gettempdir(), f'rustfang-{id}-{name}-{os.getpid()}.webp'); assert img.write(tmp), img.geterror(); files.append(Path(tmp).read_bytes()); os.remove(tmp)
    allP = np.concatenate([np.concatenate(p['P']) for p in parts.values()]); lo, hi = allP.min(0)-1e-4, allP.max(0)+1e-4; body, head, tris = [], [], 0
    for name, p in parts.items():
        Q, N, U, I, S, F = (np.concatenate(p[k]) for k in 'PNUISF'); rows = []; moves = []
        for key, f in (expressions or {}).items() if name == 'face' else ():
            d = f(Q, np.array(p['W'])); m = np.nonzero(np.abs(d).max(1) > 1e-4)[0]; moves.append([key, len(m)]); rows.append(np.c_[m.astype('u2').astype('i2'), np.round(d[m]*10000).astype('i2')].astype('<i2').tobytes())
        body += [np.round((Q-lo)/(hi-lo)*65535).astype('<u2').tobytes(), b'\0\0'*(len(Q) % 2), np.round(np.c_[N, np.zeros(len(N))]*127).astype('i1').tobytes(), np.round(np.c_[U[:, 0], 1-U[:, 1]]*65535).astype('<u2').tobytes(), S.astype('u1').tobytes(), np.round(F).astype('u1').tobytes(), I.astype('<u4').tobytes(), *rows]
        head.append(dict(name=name, vertices=len(Q), indices=I.size, morphs=moves)); tris += len(I)
    text = json.dumps(dict(id=id, box=[lo.tolist(), hi.tolist()], parts=head, images=[len(f) for f in files], **(extra or {})), separators=(',', ':')).encode(); text += b' '*(-len(text) % 4)
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    with open(out, 'wb') as f, gzip.GzipFile('', 'wb', 9, f, mtime=0) as g: g.write(b'RFS1'+struct.pack('<I', len(text))+text+b''.join(body)+b''.join(files))
    print(id, 'triangles', tris, 'KB', os.path.getsize(out)//1024, 'pictures', [len(f)//1024 for f in files])


if __name__ == '__main__':
    import sys
    if 'hand' in sys.argv: _hand(sys.argv[-1])
