"""Turns grids into a Blender scene, bakes the atlas and writes the game's RF25 model."""
import bpy, bmesh, gzip, json, struct
import numpy as np
from pathlib import Path
from mathutils import Vector
from kit import normals, smooth

SIZE = 2048
PAD = 3
EASE = .85     # opens the drawn darks a little, because the engine's shade and strokes land on top of them

def blend(p): return np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)     # game to Blender
def game(p): return np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)

def pack(grids, size=SIZE):
    """Shelf packing at the largest common texel density that fits."""
    sizes = [g.size() for g in grids]
    def attempt(k):
        x = y = shelf = 0; spots = []
        for i in sorted(range(len(grids)), key=lambda i: -sizes[i][1]):
            w, h = max(4, round(sizes[i][0]*k)), max(4, round(sizes[i][1]*k))
            turn = False
            if w+2*PAD > size: return None
            if x+w+2*PAD > size: x, y, shelf = 0, y+shelf, 0
            if y+h+2*PAD > size: return None
            spots.append((i, x+PAD, y+PAD, w, h)); x += w+2*PAD; shelf = max(shelf, h+2*PAD)
        return spots
    low, high = 40., 4000.
    for _ in range(26):
        mid = (low+high)/2
        if attempt(mid): low = mid
        else: high = mid
    for i, x, y, w, h in attempt(low): grids[i].rect = (x, y, w, h)
    return low

class Texels:
    """What a painter sees: interpolated attributes for each texel of one piece."""
    def __init__(self, g, w, h):
        R, C = g.P.shape[:2]
        # One gutter texel ring is painted too, then stretched.
        v = np.clip((np.arange(h)+.5)/h, 0, 1)*(R-1); u = np.clip((np.arange(w)+.5)/w, 0, 1)*(C-1)
        self.r0 = np.minimum(v.astype(int), max(R-2, 0)); self.c0 = np.minimum(u.astype(int), max(C-2, 0))
        self.fv = (v-self.r0)[:, None]; self.fu = (u-self.c0)[None]
        self.g = g; self.u = np.broadcast_to((u/(C-1))[None], (h, w)); self.v = np.broadcast_to((v/(R-1))[:, None], (h, w))
        self.P = self.get(g.P); self.N = self.get(normals(g))
    def get(self, a):
        a = self.g.attrs[a] if isinstance(a, str) else a
        r, c = self.r0, self.c0; fv, fu = self.fv, self.fu
        if a.ndim == 3: fv, fu = fv[..., None], fu[..., None]
        top = a[r][:, c]*(1-fu)+a[r][:, c+1]*fu; low = a[r+1][:, c]*(1-fu)+a[r+1][:, c+1]*fu
        return top*(1-fv)+low*fv

def atlas(grids, size=SIZE):
    pack(grids, size)
    img = np.zeros((size, size, 3), 'f'); img[:] = .1
    for g in grids:
        x, y, w, h = g.rect
        t = Texels(g, w, h)
        c = np.clip(np.broadcast_to(g.paint(t), (h, w, 3)), 0, 1)**EASE
        img[y-PAD:y+h+PAD, x-PAD:x+w+PAD] = np.pad(c, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
    return img

def skeleton(bones, name):
    """bones: [(name, parent, head, tail)] in game space."""
    rig = bpy.data.objects.new('Driver', bpy.data.armatures.new(name))
    bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
    rig.show_in_front = True; rig.data.display_type = 'STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    for n, parent, head, tail in bones:
        b = rig.data.edit_bones.new(n)
        b.head = Vector(blend(np.asarray(head, 'f'))); b.tail = Vector(blend(np.asarray(tail, 'f')))
        if parent: b.parent = rig.data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig

def mesh_of(g, material, rig, size=SIZE):
    R, C = g.P.shape[:2]
    ids = np.arange(R*C).reshape(R, C); P = g.P.reshape(-1, 3)
    # Join the seam, the poles and closed rings, so smoothing and deformation run through them.
    if g.wrap: ids[:, -1] = ids[:, 0]
    if 'ring' in g.tags: ids[-1] = ids[0]
    for r in (0, R-1):
        if np.ptp(g.P[r], axis=0).max() < 1e-6: ids[r] = ids[r, 0]
    x, y, w, h = g.rect
    U = (x+np.linspace(0, 1, C)*w)/size; V = (y+np.linspace(0, 1, R)*h)/size
    faces, uvs = [], []
    for r in range(R-1):
        for c in range(C-1):
            ring = [(r, c), (r+1, c), (r+1, c+1), (r, c+1)]
            if g.flip: ring = ring[::-1]
            f, t = [], []
            for a, b in ring:
                if ids[a, b] not in f: f.append(int(ids[a, b])); t.append((U[b], 1-V[a]))
            if len(f) > 2: faces.append(f); uvs.extend(t)
    used, back = np.unique(np.concatenate([np.array(f) for f in faces]), return_inverse=True)
    it = iter(back); faces = [[int(next(it)) for _ in f] for f in faces]
    me = bpy.data.meshes.new(g.name)
    me.from_pydata(blend(P[used]).tolist(), [], faces)
    layer = me.uv_layers.new(name='Atlas'); layer.data.foreach_set('uv', np.asarray(uvs, 'f').ravel())
    me.materials.append(material); me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    limit = np.radians(g.crease)
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > limit)
    for f in bm.faces: f.smooth = True
    bm.to_mesh(me); bm.free()
    obj = bpy.data.objects.new(g.name, me); bpy.context.collection.objects.link(obj)
    obj['section'] = g.section
    obj['rf_grid'] = [int(R), int(C), int(g.flip)]
    weights = g.bones(g.P, g) if callable(g.bones) else {g.bones: np.ones((R, C))}
    for bone, wt in weights.items():
        wt = np.broadcast_to(wt, (R, C)).reshape(-1)[used]
        if wt.max() < .004: continue
        if bone not in rig.data.bones: raise KeyError(f'{g.name}: no bone {bone}')
        group = obj.vertex_groups.new(name=bone); q = np.rint(wt*255).astype(int)
        for level in np.unique(q):
            if level: group.add(np.flatnonzero(q == level).tolist(), float(level)/255, 'REPLACE')
    if g.morphs:
        obj.shape_key_add(name='Basis')
        for key, delta in g.morphs.items():
            k = obj.shape_key_add(name=key, from_mix=False)
            if key == 'Look': k.slider_min = -1
            co = blend(P[used]+np.broadcast_to(delta, (R, C, 3)).reshape(-1, 3)[used]).astype('f')
            k.data.foreach_set('co', co.ravel())
    mod = obj.modifiers.new('Deform', 'ARMATURE'); mod.object = rig
    obj.parent = rig
    return obj

def material(image):
    mat = bpy.data.materials.new('Rustfang ink'); mat.use_nodes = True; mat.use_backface_culling = True     # as in the game
    nt = mat.node_tree; nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = image; tex.interpolation = 'Linear'
    out = nt.nodes.new('ShaderNodeOutputMaterial'); glow = nt.nodes.new('ShaderNodeEmission')
    # Two-tone preview light, close to the game's shader.
    geo = nt.nodes.new('ShaderNodeNewGeometry'); dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = Vector((-.45, -.62, .64)).normalized()
    step = nt.nodes.new('ShaderNodeMapRange'); step.interpolation_type = 'SMOOTHSTEP'
    step.inputs[1].default_value = -.02; step.inputs[2].default_value = .05
    step.inputs[3].default_value = .62; step.inputs[4].default_value = 1
    mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'SCALE'
    nt.links.new(geo.outputs['Normal'], dot.inputs[0]); nt.links.new(dot.outputs['Value'], step.inputs[0])
    nt.links.new(tex.outputs['Color'], mul.inputs[0]); nt.links.new(step.outputs[0], mul.inputs['Scale'])
    nt.links.new(mul.outputs[0], glow.inputs['Color']); nt.links.new(glow.outputs[0], out.inputs['Surface'])
    return mat

def scene(label, name, grids, bones, meta, folder):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for g in grids:
        if not np.isfinite(g.P).all(): raise ValueError('Bad surface '+g.name)
    pixels = atlas(grids)
    img = bpy.data.images.new(label+' paint', SIZE, SIZE, alpha=False)
    rgba = np.ones((SIZE, SIZE, 4), 'f'); rgba[..., :3] = pixels[::-1]
    img.pixels.foreach_set(rgba.ravel()); img.update(); img.pack()
    mat = material(img)
    rig = skeleton(bones, name)
    for g in grids: mesh_of(g, mat, rig)
    s = bpy.context.scene
    s['driver'] = label; s['meta'] = json.dumps(meta); s.view_settings.view_transform = 'Standard'
    bpy.context.view_layer.update()
    return rig

def export(path, quality=None):
    """Reads whatever the open scene holds, so hand edits survive."""
    s = bpy.context.scene; rig = bpy.data.objects['Driver']; rig.data.pose_position = 'REST'
    meta = json.loads(s['meta']); order = [b.name for b in rig.data.bones]
    if len(order) > 256: raise ValueError('RF25 supports at most 256 bones')
    # Keep auxiliary cage masks and pin groups out of the skeleton weights.
    if 'rustfang_physics' in s:
        meta['physics'] = json.loads(s['rustfang_physics'])
    head = {b.name: game(np.array(b.head_local)) for b in rig.data.bones}
    bones = [[b.name, b.parent.name if b.parent else None, [round(float(v), 5) for v in head[b.name]]] for b in rig.data.bones]
    objects = sorted((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: o.name)
    for o in objects:
        if o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]: k.value = 0
    bpy.context.view_layer.update(); graph = bpy.context.evaluated_depsgraph_get()
    parts, body = [], bytearray()
    distant = bytearray()
    if meta.get('portrait'):
        from portrait.distance import coarse
        meta['distance'] = []
    for section in ('face', 'body'):
        rows, tris, first, deltas = [], [], 0, {}
        reduced = []
        for o in objects:
            if o.get('section') != section: continue
            ev = o.evaluated_get(graph); me = ev.to_mesh(); me.calc_loop_triangles()
            nl = len(me.loops); vi = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', vi)
            co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); co = game(co.reshape(-1, 3))
            no = np.empty(nl*3, 'f'); me.corner_normals.foreach_get('vector', no); no = game(no.reshape(-1, 3))
            uv = np.empty(nl*2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
            # Pin groups and cage masks are not deform bones.
            names = {g.index: order.index(g.name) for g in o.vertex_groups if g.name in order}
            skin = np.zeros((len(me.vertices), 8), 'u1')
            for i, v in enumerate(me.vertices):
                weights = ((g.weight, names[g.group]) for g in v.groups if g.weight > 0 and g.group in names)
                top = sorted(weights, reverse=True)[:4]
                total = sum(a for a, _ in top)
                if not total: raise ValueError('Unweighted '+o.name)
                q = [round(255*a/total) for a, _ in top]; q[0] += 255-sum(q)
                for j, ((_, b), a) in enumerate(zip(top, q)): skin[i, j] = b; skin[i, 4+j] = a
            q = np.zeros(nl, dtype=[('p', '<u2', 3), ('uv', '<u2', 2), ('n', 'i1', 3), ('x', 'i1'), ('s', 'u1', 8)])
            q['p'] = np.rint((co[vi]+[1.6, .4, 1.6])*20000).clip(0, 65535)
            q['uv'] = np.rint(np.column_stack([uv[:, 0], 1-uv[:, 1]])*65535).clip(0, 65535)
            q['n'] = np.rint(no*127); q['s'] = skin[vi]
            keep, where, back = np.unique(q, return_index=True, return_inverse=True)
            t = np.empty(len(me.loop_triangles)*3, 'i'); me.loop_triangles.foreach_get('loops', t)
            t = back[t].reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
            rows.append(keep); tris.append(t+first)
            if meta.get('portrait'):
                reduced.append(coarse(o, uv[where], t)+first)
            if o.data.shape_keys:
                basis, *keys = o.data.shape_keys.key_blocks
                a = np.empty(len(co)*3, 'f'); basis.data.foreach_get('co', a)
                for k in keys:
                    b = np.empty_like(a); k.data.foreach_get('co', b)
                    d = np.rint(game((b-a).reshape(-1, 3))*10000).astype(int)[vi[where]]
                    hit = np.flatnonzero(d.any(1))
                    if len(hit):
                        e = np.zeros(len(hit), dtype=[('i', '<u2'), ('d', '<i2', 3)]); e['i'] = hit+first; e['d'] = d[hit]
                        deltas.setdefault(k.name, []).append(e)
            first += len(keep); ev.to_mesh_clear()
        v = np.concatenate(rows); i = np.concatenate(tris).astype('<u2')
        if first > 65535: raise ValueError(f'{section} has {first} vertices')
        morphs = []
        chunk = v['p'].tobytes()+v['uv'].tobytes()+np.column_stack([v['n'], v['x']]).tobytes()+v['s'].tobytes()+i.tobytes()
        for k in ('Blink', 'Focus', 'Surprise', 'Look', 'Shout'):
            e = np.concatenate(deltas[k]) if k in deltas else np.zeros(0, dtype=[('i', '<u2'), ('d', '<i2', 3)])
            if section == 'face': morphs.append([k, len(e)]); chunk += e.tobytes()
        parts.append(dict(name=section, vertices=first, indices=int(i.size), morphs=morphs)); body += chunk
        print(section, first, 'vertices', i.size//3, 'triangles')
        if reduced:
            far = np.concatenate(reduced).astype('<u2')
            distant += far.tobytes()
            meta['distance'].append(int(far.size))
            print(section, far.size//3, 'triangles at distance')
    img = next(i for i in bpy.data.images if i.name.endswith(' paint'))
    tmp = Path(bpy.app.tempdir)/'paint.webp'
    if quality is None:
        quality = 96 if meta.get('portrait') else 88
    f = s.render.image_settings; f.file_format = 'WEBP'; f.quality = quality; f.color_mode = 'RGB'
    s.view_settings.view_transform = 'Standard'; img.save_render(str(tmp), scene=s)
    webp = tmp.read_bytes(); tmp.unlink()
    info = json.dumps(dict(bones=bones, parts=parts, texture=len(webp), **meta), separators=(',', ':')).encode()
    info += b' '*(-(len(info)+8) % 4)
    raw = b'RF25'+struct.pack('<I', len(info))+info+bytes(body)+bytes(distant)+webp
    Path(path).write_bytes(gzip.compress(raw, compresslevel=6, mtime=0))
    print('Exported', path, Path(path).stat().st_size, 'texture', len(webp))
