"""Blender mesh, pigment and rig utilities in plate coordinates."""
import bmesh
import bpy
import numpy as np

from rig import ANKLES, FINGERS, FLOOR, JOINTS, PALMS, SCALE, hand_points, influence, xyz

AROUND = np.pi * 2


def linear(color):
    return np.maximum(0, (np.asarray(color) + .055) / 1.055) ** 2.4


def material(name, color, rough, metal=0, finish=0, coat=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*linear(np.frombuffer(bytes.fromhex(color), 'u1') / 255), 1)
    surface = m.node_tree.nodes.get('Principled BSDF').inputs
    surface['Base Color'].default_value = m.diffuse_color
    surface['Roughness'].default_value = rough
    surface['Metallic'].default_value = metal
    surface['Coat Weight'].default_value = coat
    surface['Coat Roughness'].default_value = .22
    m['finish'] = finish
    return m


def mesh(name, group, points, faces, m, palette=None, smooth=True):
    q = np.asarray(points).reshape(-1, 3)
    v = np.c_[q[:, 0], -q[:, 1], FLOOR - q[:, 2]] * SCALE
    data = bpy.data.meshes.new(name)
    data.from_pydata(v.tolist(), [], faces)
    data.validate()
    data.update()
    b = bmesh.new()
    b.from_mesh(data)
    bmesh.ops.recalc_face_normals(b, faces=list(b.faces))
    b.to_mesh(data)
    b.free()
    for mat in ([m] if isinstance(m, bpy.types.Material) else m):
        data.materials.append(mat)
    for i, p in enumerate(data.polygons):
        p.use_smooth = smooth
        if palette is not None:
            p.material_index = palette[i]
    obj = bpy.data.objects.new(name, data)
    obj['part'] = group
    bpy.context.scene.collection.objects.link(obj)
    return obj


def grid(name, group, points, m, wrap=False, cap=False, indices=None):
    rows, cols, _ = points.shape
    faces = [(i*cols+j, i*cols+(j+1)%cols, (i+1)*cols+(j+1)%cols, (i+1)*cols+j)
             for i in range(rows-1) for j in range(cols if wrap else cols-1)]
    if cap:
        faces.extend([tuple(reversed(range(cols))), tuple(range((rows-1)*cols, rows*cols))])
    return mesh(name, group, points, faces, m, indices)


def smooth_profile(rows, at):
    values = np.asarray(rows, dtype=float)
    y = values[:, 0]
    profile = values[:, 1:]
    speed = np.gradient(profile, y, axis=0)
    k = np.clip(np.searchsorted(y, at) - 1, 0, len(y) - 2)
    interval = (y[k + 1] - y[k])[:, None]
    t = ((at - y[k])[:, None] / interval)
    out = (1 - t)**2 * ((1 + 2*t)*profile[k] + t*interval*speed[k])
    return (out + t*t*((3 - 2*t)*profile[k+1] + (t - 1)*interval*speed[k+1])).T[..., None]


def ring(rows, rings, sides, sign=1, folds=0, section=1, opening=None):
    y = np.linspace(rows[0][0], rows[-1][0], rings)
    x, d, w, length = smooth_profile(rows, y)
    yy = y[:, None]
    a = np.linspace(0, AROUND, sides, endpoint=opening is not None)[None, :]
    if opening is not None:
        slit = np.interp(y, [p[0] for p in opening], [p[1] for p in opening])[:, None]
        a = slit + a * (1 - slit / np.pi)
    c, s = np.cos(a), np.sin(a)
    delta = folds * (.41*np.sin(5*a + .13*yy) + .35*np.sin(3*a - .095*yy) + .21*np.sin(9*a + .09*yy))
    return np.stack([sign*(x + (w + delta)*np.sign(s)*np.abs(s)**section),
                     d + (length + delta)*np.sign(c)*np.abs(c)**section,
                     yy + .38*delta + 0*c], axis=-1)


def piece(name, group, rows, m, rings=30, sides=48, sign=1, folds=0, section=1, opening=None):
    p = ring(rows, rings, sides, sign, folds, section, opening)
    return grid(name, group, p, m, opening is None, opening is None), p


def stitch(name, group, path, radius, m, sides=7):
    path = np.asarray(path, float)
    tangent = np.gradient(path, axis=0)
    tangent /= np.maximum(np.linalg.norm(tangent, axis=1)[:, None], 1e-7)
    a = np.eye(3)[np.argmin(np.abs(tangent[0]))]
    frames = []
    for t in tangent:
        a -= t * (a @ t)
        a /= max(1e-7, np.linalg.norm(a))
        frames.append(a.copy())
    along = np.asarray(frames)
    angle = np.linspace(0, AROUND, sides, endpoint=False)[None, :, None]
    shape = path[:, None, :] + np.broadcast_to(radius, (len(path),))[:, None, None] * (
        along[:, None, :]*np.cos(angle) + np.cross(tangent, along)[:, None, :]*np.sin(angle))
    return grid(name, group, shape, m, True, True)


def ellipsoid(name, group, center, radius, m, sides=20):
    u = np.linspace(-1.568, 1.568, sides//2+1)[:, None]
    a = np.linspace(0, AROUND, sides, endpoint=False)[None, :]
    p = np.stack([np.cos(u)*np.sin(a), np.cos(u)*np.cos(a), np.sin(u)+0*a], -1)
    return grid(name, group, np.asarray(center) + p*np.asarray(radius), m, True, True)


def panel(name, group, profile, depth, m):
    q = np.asarray(profile)
    p = np.vstack([q, q + [0, depth, 0]])
    n = len(q)
    faces = [tuple(range(n)), tuple(reversed(range(n, 2*n)))]
    faces.extend((j, (j+1)%n, (j+1)%n+n, j+n) for j in range(n))
    ob = mesh(name, group, p, faces, m, smooth=False)
    bevel = ob.modifiers.new('Pressed edge', 'BEVEL')
    bevel.width = min(abs(depth)*.22, .7) * SCALE
    bevel.segments = 2
    return ob


rng = np.random.default_rng(48013)


def paint(ob, rgb, map_type='surface'):
    shape = rgb.shape[:2]
    ob['paint'] = [shape[1], shape[0]]
    ob['paint_type'] = map_type
    prop = ob.data.color_attributes.new(name='Pigment', type='FLOAT_COLOR', domain='POINT')
    prop.data.foreach_set('color', np.c_[np.clip(rgb.reshape(-1, 3), 0, 1), np.ones(np.prod(shape))].astype('f').ravel())
    original = ob.data.materials[0]
    copy = original.copy()
    vc = copy.node_tree.nodes.new('ShaderNodeVertexColor')
    vc.layer_name = 'Pigment'
    copy.node_tree.links.new(vc.outputs[0], copy.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    ob.data.materials[0] = copy


def pigment(mat):
    return np.array(mat.diffuse_color[:3])


def armature():
    def link(name, head, tip, parent):
        bone = data.edit_bones.new(name)
        bone.head = xyz(*head)
        bone.tail = xyz(*tip)
        if parent is not None:
            bone.parent = data.edit_bones[names[parent]]
        names.append(name)

    candidates = [o for o in bpy.context.scene.objects if 'part' in o]
    data = bpy.data.armatures.new('Static Â· 45 bind joints')
    ob = bpy.data.objects.new('Static performance rig', data)
    ob.show_in_front = True
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    names = []
    link('pelvis', JOINTS[0], JOINTS[1], None)
    link('spine', JOINTS[1], JOINTS[2], 0)
    link('head', JOINTS[2], (0, -7, 29), 1)
    for i, side in enumerate(('L', 'R')):
        j = 3 + 2*i
        link('upper_arm.'+side, JOINTS[j], JOINTS[j+1], 1)
        link('forearm.'+side, JOINTS[j+1], PALMS[i], j)
    for i, side in enumerate(('L', 'R')):
        j = 7 + 2*i
        link('thigh.'+side, JOINTS[j], JOINTS[j+1], 0)
        link('shin.'+side, JOINTS[j+1], ANKLES[i], j)
    for i, side in enumerate(('L', 'R')):
        s = 1 - 2*i
        palm = 11 + 16*i
        link('palm.'+side, PALMS[i], hand_points(s, 'middle')[0], 4+2*i)
        for digit in FINGERS:
            p = hand_points(s, digit)
            for j in range(3):
                link(f'{digit}.{j+1}.{side}', p[j], p[j+1], palm if j == 0 else len(names)-1)
    for i, side in enumerate(('L', 'R')):
        link('foot.'+side, ANKLES[i], (ANKLES[i][0], 48, 837), 8+2*i)
    bpy.ops.object.mode_set(mode='OBJECT')
    assert len(names) == 45
    for mesh_ob in candidates:
        p = np.empty(len(mesh_ob.data.vertices)*3, dtype='f')
        mesh_ob.data.vertices.foreach_get('co', p)
        w = influence(mesh_ob['part'], mesh_ob.name, p.reshape(-1, 3)[:, [0,2,1]]*[1,1,-1])
        for col in np.flatnonzero(w.max(axis=0)):
            group = mesh_ob.vertex_groups.new(name=names[col])
            for weight in np.unique(w[:, col]):
                if weight:
                    group.add(np.flatnonzero(w[:, col] == weight).tolist(), float(weight), 'REPLACE')
        deform = mesh_ob.modifiers.new('Performance deformation', 'ARMATURE')
        deform.object = ob
    ob.select_set(False)
    return ob
