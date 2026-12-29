"""Inspect the exported RFS1 mesh and maps. Run in Blender 5.3 with
blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/driver_review.py -- hellblock ...
"""
import gzip
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
import numpy as np
import OpenImageIO as oiio
from mathutils import Vector

HERE = Path(__file__).resolve().parent
REVIEW = HERE / 'review'


def read_driver(path, tmp, rig_data=None):
    # Match src/sculpted/file.js, changing from game Y-up to Blender Z-up.
    with gzip.open(path) as stream:
        if stream.read(4) != b'RFS1':
            raise ValueError(f'Not a sculpt: {path}')
        info = json.loads(stream.read(int.from_bytes(stream.read(4), 'little')))
        lo, hi = np.array(info['box'])
        meshes = {}
        for part in info['parts']:
            n = part['vertices']
            p = lo + np.frombuffer(stream.read(n*6), '<u2').reshape(n, 3) / 65535 * (hi-lo)
            stream.read((n % 2)*2)
            normals = np.frombuffer(stream.read(n*4), 'i1').reshape(n, 4)[:, :3] / 127
            uv = np.frombuffer(stream.read(n*4), '<u2').reshape(n, 2) / 65535
            uv[:, 1] = 1 - uv[:, 1]
            skin = np.frombuffer(stream.read(n*8), 'u1').reshape(n, 8)
            if part['name'] == 'face':
                labels = np.array([b[0] for b in info['bones']])[skin[:, 0]]
                main = p[np.isin(labels, ['face', 'jaw'])]
                if len(main):
                    info['portrait'] = np.percentile(main, [1, 99], axis=0)
            finish = np.frombuffer(stream.read(n*4), 'u1').reshape(n, 4) / 255
            idx = np.frombuffer(stream.read(part['indices']*4), '<u4')
            moves = {key: np.frombuffer(stream.read(rows*8), '<i2').reshape(-1, 4)
                     for key, rows in part['morphs']}
            if rig_data is not None:
                rig_data[part['name']] = skin, moves
            mesh = bpy.data.meshes.new(part['name'])
            mesh.from_pydata(p[:, [0, 2, 1]] * [1, -1, 1], [], idx.reshape(-1, 3))
            mesh.polygons.foreach_set('use_smooth', np.ones(len(mesh.polygons), bool))
            mesh.normals_split_custom_set_from_vertices(normals[:, [0, 2, 1]] * [1, -1, 1])
            mesh.uv_layers.new().data.foreach_set('uv', uv[idx].astype('f4').ravel())
            for i, key in enumerate(('metal', 'gloss')):
                mesh.attributes.new(key, 'FLOAT', 'POINT').data.foreach_set('value', finish[:, i].astype('f4'))
            meshes[mesh.name] = mesh
        colour, relief = tmp / 'colour.webp', tmp / 'relief.webp'
        for file, size in zip((colour, relief), info['images'], strict=True):
            file.write_bytes(stream.read(size))
        if stream.read(1):
            raise ValueError(f'Unexpected trailing bytes: {path}')
    material = finish_material(colour, relief)
    for mesh in meshes.values():
        mesh.materials.append(material)
        place(mesh, (0, 0, 0))
    return info


def finish_material(colour, relief):
    mat = bpy.data.materials.new('Sculpt')
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    connect = mat.node_tree.links.new
    shader = nodes.get('Principled BSDF')
    art = nodes.new('ShaderNodeTexImage')
    art.image = bpy.data.images.load(str(colour))
    bump = nodes.new('ShaderNodeTexImage')
    bump.image = bpy.data.images.load(str(relief))
    bump.image.colorspace_settings.name = 'Non-Color'
    split = nodes.new('ShaderNodeSeparateColor')
    connect(bump.outputs[0], split.inputs[0])
    # Blue is ambient openness, red and green are tangent-space normal components.
    shade = nodes.new('ShaderNodeMixRGB')
    shade.blend_type = 'MULTIPLY'
    shade.inputs[0].default_value = .68
    connect(art.outputs[0], shade.inputs[1])
    connect(split.outputs[2], shade.inputs[2])
    connect(shade.outputs[0], shader.inputs['Base Color'])
    xy = nodes.new('ShaderNodeCombineXYZ')
    xy.inputs[2].default_value = 1
    for i in range(2):
        connect(split.outputs[i], xy.inputs[i])
    normal = nodes.new('ShaderNodeNormalMap')
    connect(xy.outputs[0], normal.inputs['Color'])
    connect(normal.outputs[0], shader.inputs['Normal'])
    for key, socket in [('metal', 'Metallic'), ('gloss', 'Roughness')]:
        attr = nodes.new('ShaderNodeAttribute')
        attr.attribute_name = key
        out = attr.outputs['Fac']
        if key == 'gloss':
            invert = nodes.new('ShaderNodeMath')
            invert.operation = 'SUBTRACT'
            invert.inputs[0].default_value = 1
            connect(out, invert.inputs[1])
            out = invert.outputs[0]
        connect(out, shader.inputs[socket])
    return mat


def place(data, position):
    obj = bpy.data.objects.new(data.name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = position
    return obj


def review(name, tmp):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    sys.path.insert(0, str(HERE))
    from driver_scene import SHEET_ARMS, bind_driver
    data = {} if name in SHEET_ARMS else None
    info = read_driver(HERE.parents[1] / 'assets/sculpted' / f'{name}.rfs', tmp, data)
    if data is not None:
        bind_driver(name, info, data)
    lo, hi = np.array(info['box'])
    height = hi[1] - lo[1]
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 4
    scene.cycles.max_bounces = 1
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = 'Standard'
    scene.world = bpy.data.worlds.new('Studio')
    scene.world.color = (.14, .17, .22)
    for pos, power, size in [((-3, -4, 5), 460, 4), ((3, -3, 2), 180, 3), ((2, 2, 4), 540, 2)]:
        lamp = place(bpy.data.lights.new('Studio', 'AREA'), pos)
        lamp.data.energy = power
        lamp.data.size = size
        lamp.rotation_euler = (Vector((0, 0, height*.7)) - lamp.location).to_track_quat('-Z', 'Y').to_euler()
    camera = scene.camera = place(bpy.data.cameras.new('Lens'), (0, 0, 0))
    camera.data.type = 'ORTHO'
    scene.render.resolution_percentage = 100
    scene.render.resolution_y = 512
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'

    def shot(x, centre, scale, width):
        camera.location = Vector(centre) + Vector((x, -5, 0))
        camera.rotation_euler = (Vector(centre) - camera.location).to_track_quat('-Z', 'Y').to_euler()
        camera.data.ortho_scale = scale
        scene.render.resolution_x = width
        scene.render.filepath = str(tmp / f'{width}.png')
        bpy.ops.render.render(write_still=True)
        return oiio.ImageBuf(scene.render.filepath).get_pixels(oiio.UINT8)

    bones = {key: point for key, _, point in info['bones']}
    x, y, z = bones['face']
    # Fit the projected silhouette, including any off-centre equipment.
    angle = .85 if name in SHEET_ARMS else 2.6
    right = Vector((5, angle, 0)).normalized()
    edges = []
    graph = bpy.context.evaluated_depsgraph_get()
    for obj in scene.objects:
        if obj.type != 'MESH':
            continue
        mesh = obj.evaluated_get(graph).data
        points = np.empty(len(mesh.vertices)*3, 'f4')
        mesh.vertices.foreach_get('co', points)
        u = points.reshape(-1, 3) @ np.array(right)
        edges.extend([u.min(), u.max()])
    centre = right * ((max(edges)+min(edges))/2)
    centre.z = (hi[1]+lo[1])/2
    full = shot(angle, centre, max(height, (max(edges)-min(edges))*512/352)*1.08, 352)
    scale = height*.225
    centre = (x, -z, y + height*.043)
    if 'portrait' in info:
        a, b = info['portrait']
        mid = (a+b)*.5
        centre = (mid[0], -mid[2], mid[1])
        scale = max(scale, (b[1]-a[1])*1.22, (b[0]-a[0])*1.08)
    portrait = shot(0, centre, scale, 512)
    sheet = oiio.ImageBuf(oiio.ImageSpec(864, 512, 3, 'uint8'))
    sheet.set_pixels(sheet.roi, np.concatenate((full, portrait), axis=1))
    dest = REVIEW / f'driver-{name}.png'
    if not sheet.write(str(dest)):
        raise RuntimeError(sheet.geterror())
    camera.location = Vector(centre) + Vector((-5, -.12, 0))
    camera.rotation_euler = (Vector(centre)-camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.ortho_scale = max(scale, (b[2]-a[2])*1.22) if 'portrait' in info else scale
    scene.render.filepath = str(REVIEW / f'profile-{name}.png')
    bpy.ops.render.render(write_still=True)
    print(dest, flush=True)


if __name__ == '__main__':
    REVIEW.mkdir(exist_ok=True)
    for driver in sys.argv[sys.argv.index('--')+1:]:
        with TemporaryDirectory(dir=REVIEW) as folder:
            review(driver, Path(folder))
