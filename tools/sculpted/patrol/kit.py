"""Solid modelling for Blender: shapes are written as distances in millimetres (x to her left, f forward, z up), melted
together, and turned into clean meshes with colours on them."""
import math
import bpy
import numpy as np
import openvdb as vdb


def ramp(v, a, b): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def hexa(h): c = np.array([int(h[i:i+2], 16) for i in (0, 2, 4)])/255; return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def su(a, b, k): h = np.maximum(k-np.abs(a-b), 0)/k; return np.minimum(a, b)-h*h*k*.25
def ss(a, b, k): h = np.maximum(k-np.abs(a+b), 0)/k; return np.maximum(a, -b)+h*h*k*.25
def si(a, b, k): h = np.maximum(k-np.abs(a-b), 0)/k; return np.maximum(a, b)+h*h*k*.25
def turn(P, c, rx=0, ry=0, rz=0):
    """Points as seen from something at c that was turned by degrees about x, f and z."""
    x, f, z = (P[i]-c[i] for i in range(3))
    for ang, ax in ((rz, 2), (ry, 1), (rx, 0)):
        if ang:
            s, k = math.sin(math.radians(-ang)), math.cos(math.radians(ang))
            if ax == 2: x, f = x*k-f*s, x*s+f*k
            if ax == 1: z, x = z*k-x*s, z*s+x*k
            if ax == 0: f, z = f*k-z*s, f*s+z*k
    return x, f, z
def ell(P, c, r, **t):
    x, f, z = turn(P, c, **t); a = np.sqrt((x/r[0])**2+(f/r[1])**2+(z/r[2])**2)+1e-6; b = np.sqrt((x/r[0]**2)**2+(f/r[1]**2)**2+(z/r[2]**2)**2)+1e-6; return a*(a-1)/b
def cap(P, a, b, ra, rb=None, flat=1.):
    rb = ra if rb is None else rb; a, b = np.array(a, float), np.array(b, float); d = b-a; p = [P[i]-a[i] for i in range(3)]; t = np.clip(sum(p[i]*d[i] for i in range(3))/(d@d), 0, 1)
    return np.sqrt(((p[0]-d[0]*t)/flat)**2+(p[1]-d[1]*t)**2+(p[2]-d[2]*t)**2)-(ra+(rb-ra)*t)
def box(P, c, half, r=2., **t):
    q = [np.abs(v)-h+r for v, h in zip(turn(P, c, **t), half)]; return np.sqrt(sum(np.maximum(v, 0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0)-r


def solid(name, fn, lo, hi, step, paint, gloss=.35, metal=0., relax=0):
    """The mesh where fn is zero. Looks coarsely first and finely only near the surface."""
    lo, hi = np.array(lo, float), np.array(hi, float); C = step*4; n = np.ceil((hi-lo)/C).astype(int)+1; ax = [lo[i]+C*np.arange(n[i]) for i in range(3)]; G = np.meshgrid(*ax, indexing='ij'); D = fn([g.astype('f4') for g in G]); near = np.abs(D) < C*2.2
    A = np.repeat(np.repeat(np.repeat(np.where(D > 0, C, -C).astype('f4'), 4, 0), 4, 1), 4, 2); idx = np.argwhere(near); off = np.stack(np.meshgrid(*[np.arange(4)]*3, indexing='ij'), -1).reshape(-1, 3)
    for part in np.array_split(idx, max(1, len(idx)//20000)):
        cell = (part[:, None]*4+off[None]).reshape(-1, 3); W = (lo+(cell-1.5)*step).astype('f4'); A[cell[:, 0], cell[:, 1], cell[:, 2]] = fn([W[:, 0], W[:, 1], W[:, 2]])
    g = vdb.FloatGrid(background=C); g.copyFromArray(A); V, Q = g.convertToQuads(isovalue=0.)[:2]; V = lo+(V-1.5)*step
    me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], Q.tolist()); me.validate(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if relax: m = ob.modifiers.new('relax', 'SMOOTH'); m.iterations = relax; m.factor = .5
    return finish(ob, V, paint, gloss, metal)


def finish(ob, V, paint, gloss, metal):
    import bmesh
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    n = np.empty(len(V)*3, 'f4'); me.vertices.foreach_get('normal', n); n = n.reshape(-1, 3)*[1, -1, 1]; c = paint([V[:, 0], V[:, 1], V[:, 2]], n) if callable(paint) else np.broadcast_to(paint, (len(V), 3)); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(V))].astype('f4').ravel())
    key = f'paint {gloss:.2f} {metal:.0f}'; m = bpy.data.materials.get(key)
    if not m:
        m = bpy.data.materials.new(key); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; v = m.node_tree.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; m.node_tree.links.new(v.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 1-gloss; b.inputs['Metallic'].default_value = metal
    me.materials.append(m); ob['gloss'], ob['metal'] = gloss, metal; return ob


def tube(name, paths, paint, gloss=.35, metal=0., sides=8, flat=1., ridge=0.):
    """Tapering tubes along points: a list of (points, radii)."""
    V, F, K = [], [], []
    for pts, rad, *more in paths:
        up = np.asarray(more[1]) if len(more) > 1 else None
        p = np.asarray(pts, float); rad = np.broadcast_to(rad, len(p)); w = np.gradient(p, axis=0); w /= np.linalg.norm(w, axis=1, keepdims=True)+1e-9; u = np.cross(w[0], [0, 0, 1.]); u = u if np.linalg.norm(u) > .1 else np.cross(w[0], [1., 0, 0]); base = len(V)
        for i in range(len(p)):
            if up is not None: u = np.cross(w[i], up[i])
            u = u-w[i]*(u@w[i]); u /= np.linalg.norm(u)+1e-9; v = np.cross(w[i], u)
            for k in range(sides): a = k/sides*2*np.pi; g = np.cos(4*a) if ridge else 0; V.append(p[i]+rad[i]*(1+ridge*g)*(np.cos(a)*u+np.sin(a)*v*flat)); K.append(more[0][i]*(1+1.6*ridge*g) if more else paint)
        for i in range(len(p)-1):
            for k in range(sides): a, b = base+i*sides+k, base+i*sides+(k+1) % sides; F.append((a, b, b+sides, a+sides))
        F += [tuple(base+k for k in range(sides))[::-1], tuple(base+(len(p)-1)*sides+k for k in range(sides))]
    V = np.array(V); me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], F); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); C = np.array(K) if not callable(paint) else None; return finish(ob, V, paint if C is None else (lambda P, n: C), gloss, metal)


def spline(pts, n):
    """A smooth line through points."""
    p = np.asarray(pts, float); q = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); t = np.linspace(0, len(p)-1-1e-6, n); i = t.astype(int); t = (t-i)[:, None]; a, b, c, d = q[i], q[i+1], q[i+2], q[i+3]
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3)


def shoot(out, views, size, centre, high, samples=20, lens=None):
    """Photographs from (name, degrees round) at a height, in millimetres."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x, sc.render.resolution_y = size; sc.render.film_transparent = False
    w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.50, .52, .58, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    if 'Key' not in bpy.data.objects:
        for n, e, s, at in (('Key', 75, 1.6, (-1.6, -2.4, 3.0)), ('Rim', 60, 1.0, (1.8, 1.8, 2.6)), ('Fill', 18, 2.5, (2.2, -2.2, 1.2))):
            l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.size = s; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = at; from mathutils import Vector; o.rotation_euler = (Vector((0, 0, 1.2))-o.location).to_track_quat('-Z', 'Y').to_euler()
        c = bpy.data.objects.new('Eye', bpy.data.cameras.new('Eye')); sc.collection.objects.link(c); sc.camera = c
    c = sc.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = high/1000*max(1, size[0]/size[1])
    for name, yaw in views:
        a = math.radians(yaw); c.location = (centre[0]/1000+math.sin(a)*4, -centre[1]/1000-math.cos(a)*4, centre[2]/1000); c.rotation_euler = (math.pi/2, 0, a); sc.render.filepath = f'{out}-{name}.png'; bpy.ops.render.render(write_still=True)
