"""Editable, linked vehicle and robot displays of the sculpted RFM1 machines.

blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/machine_scene.py -- hellblock blacktop
Use -- all for every available machine. Outputs tools/sculpted/review/machines/ID.blend.
Requires Node and the same three package used by the game.
"""
import gzip
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

import bpy
import numpy as np
from mathutils import Matrix, Vector


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ASSETS = ROOT / 'assets/sculpted'
OUT = HERE / 'review/machines'
# Basis rotation takes the game's +Y up, +Z forward to Blender's +Z up, -Y forward.
BASIS = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))

# Keep the game responsible for mirrored naming, pose adaptation, folding, host
# transforms and wheel pivots. Only ship labels, matrices and palette over stdout.
POSE = r"""
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4 } from 'three';
import { decodeMachine } from './src/vehicles/forged.js';
import { FORGED } from './src/vehicles/forged/index.js';
import { loadLook } from './src/vehicles/roster.js';
import { sculptColours } from './src/sculpted/machine.js';
import { MOUNTS } from './src/garage/mounts.js';
import { createPlacer } from './src/render/rig/placer.js';
import { createSkeleton, solveSkeleton } from './src/render/rig/skeleton.js';
import { createCarMotion } from './src/vehicles/car-motion.js';
import { createLoss } from './src/build/dress.js';
const key = process.argv[1], id = key.replace(/-alt$/, '');
const raw = gunzipSync(readFileSync('assets/sculpted/' + key + '.rfm'));
const machine = decodeMachine(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const { parts } = machine;
const base = await loadLook(id);
const special = FORGED[key];
const style = special.style ?? base.style;
const rig = special.style ? style.rig : { ...style.rig, ...machine.rig };
const colors = sculptColours(key, { ...base.model.colors, ...machine.colors, ...special.colors });
const mesh = { bones: parts.map(() => ({ matrixWorld: new Matrix4() })), marks: { tint() {} } };
const mounts = { ...MOUNTS[id], ...machine.mounts, ...special.mounts };
const placer = createPlacer(parts, mesh, rig, mounts.lostWheels);
placer.wear({ pieces: [], hides: new Set(), rise: 0, lift: 0, still: false });
import { pose as robotPose } from './src/robots/pose.js';
// The guarded combat stance folds raised fists across the visor on some builds.
// Place wrists relative to each rig's shoulders for a forward-facing display.
function relaxed(arm, sign) {
  const [x, y, z] = arm.shoulder, reach = arm.upper + arm.fore;
  return [x + sign * reach * .32, y - reach * .82, z + reach * .38];
}
const drawn = robotPose({
  handL: relaxed(rig.arms.L, 1), handR: relaxed(rig.arms.R, -1),
  elbowL: .14, elbowR: .14, hip: [0, -.08, 0], plant: 1,
});
const bones = createSkeleton();
solveSkeleton(bones, drawn, rig, ...rig.stance.map(p => ({ ...p, y: 0, pitch: 0 })));
const I = new Matrix4(), car = createCarMotion(), loss = createLoss();
const pose = shown => {
  placer.place(I, I, bones, { car, shown, gear: 0, loss, drawn, boosting: false, work: {} });
  return mesh.bones.map(b => b.matrixWorld.toArray());
};
const unique = [...new Set(parts.map(p => p.shape))];
const labels = parts.map(p => ({ name: p.name, bone: p.bone, side: p.side, index: unique.indexOf(p.shape) }));
const frames = process.argv[2]==='motion' ? Array.from({length:31},(_,i)=>pose(i/30)) : undefined;
console.log(JSON.stringify({ colors, labels, vehicle: pose(0), robot: pose(1), frames }));
"""


def decode(key, motion=False):
    pose = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', POSE, key, 'motion' if motion else 'static'], cwd=ROOT))
    with gzip.open(ASSETS / f'{key}.rfm') as stream:
        if stream.read(4) != b'RFM1':
            raise ValueError(f'Expected RFM1 for {key}')
        header = json.loads(stream.read(int.from_bytes(stream.read(4), 'little')))

        def take(dtype, count, columns):
            size = np.dtype(dtype).itemsize*count*columns
            return np.frombuffer(stream.read(size), dtype).reshape(count, columns)

        parts = []
        for part in header['parts']:
            shapes = []
            for color, n, faces, paint, glow, _, shaded in part['pieces']:
                points = take('<i2', n, 3).astype('f4') / 8000
                idx = take('<u2', faces, 3)
                uv = take('<u2', faces*3, 3) if paint else None
                normals = take('i1', faces*3, 3).astype('f4') / 127
                stream.read(faces % 2)
                if shaded:
                    light = take('u1', faces, 3).astype('f4') / 255
                    stream.read(faces % 2)
                else:
                    light = np.ones((faces, 3), 'f4')
                shapes.append((color, glow, points, idx, uv, normals, light))
            parts.append(shapes)
        pictures = [stream.read(size) for size in header['art']]
        if stream.read(1):
            raise ValueError(f'Trailing data in {key}')
    return pose, parts, pictures, header.get('relief', False)


def packed_maps(key, pictures, relief):
    maps = []
    with TemporaryDirectory(dir=OUT) as temp:
        for i, raw in enumerate(pictures):
            name = ('paint', 'relief')[i] if relief else f'sheet-{i}'
            path = Path(temp) / f'{key}-{name}.webp'
            path.write_bytes(raw)
            image = bpy.data.images.load(str(path))
            if name == 'relief':
                image.colorspace_settings.name = 'Non-Color'
            if not image.size[0]:
                raise ValueError(f'Unreadable map {name}')
            image.pack()
            image.filepath_raw = '//' + path.name
            maps.append(image)
    return maps


def finish(palette, color, glow, layer, maps, relief):
    name = color + (' light' if glow else '') + (f' paint {layer}' if layer >= 0 else '')
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    look = palette[color]
    rgb = np.array([(look['hex'] >> shift) & 255 for shift in (16, 8, 0)]) / 255
    linear = np.where(rgb <= .04045, rgb/12.92, ((rgb+.055)/1.055)**2.4)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*linear, 1)
    mat.metallic = look.get('wear', 0)
    mat.roughness = max(.06, 1-look.get('shine', 0))
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    connect = mat.node_tree.links.new
    shader = nodes.get('Principled BSDF')
    shader.inputs['Metallic'].default_value = mat.metallic
    shader.inputs['Roughness'].default_value = mat.roughness
    if glow:
        shader.inputs['Emission Color'].default_value = mat.diffuse_color
        shader.inputs['Emission Strength'].default_value = 1.5

    def node(kind, x, y):
        new = nodes.new('ShaderNode'+kind)
        new.location = (x, y)
        return new

    base = node('RGB', -1060, 410)
    base.label = 'Base paint'
    base.outputs[0].default_value = mat.diffuse_color
    pigment = base.outputs[0]
    openness = node('Attribute', -820, -65)
    openness.attribute_name = 'Openness'
    light = openness.outputs['Fac']
    if layer >= 0:
        art = node('TexImage', -1180, 150)
        art.image = maps[layer]
        mixed = node('MixRGB', -800, 300)
        connect(art.outputs['Alpha'], mixed.inputs[0])
        connect(pigment, mixed.inputs[1])
        connect(art.outputs['Color'], mixed.inputs[2])
        pigment = mixed.outputs[0]
        if relief:
            data = node('TexImage', -1180, -330)
            data.image = maps[1]
            channels = node('SeparateColor', -810, -335)
            connect(data.outputs[0], channels.inputs[0])
            minimum = node('Math', -580, -20)
            minimum.operation = 'MINIMUM'
            connect(channels.outputs[2], minimum.inputs[0])
            connect(light, minimum.inputs[1])
            light = minimum.outputs[0]
            # The blue channel carries openness instead of normal Z.
            tangent = node('CombineXYZ', -580, -340)
            for i in range(2):
                connect(channels.outputs[i], tangent.inputs[i])
            tangent.inputs[2].default_value = 1
            normal = node('NormalMap', -355, -345)
            normal.inputs['Strength'].default_value = 1.25
            connect(tangent.outputs[0], normal.inputs['Color'])
            connect(normal.outputs[0], shader.inputs['Normal'])
        nodes.active = art
    shade = node('MixRGB', -350, 280)
    shade.blend_type = 'MULTIPLY'
    shade.inputs[0].default_value = .65
    connect(pigment, shade.inputs[1])
    connect(light, shade.inputs[2])
    connect(shade.outputs[0], shader.inputs['Base Color'])
    return mat


def geometry(item, shapes, palette, maps, relief):
    """One indexed mesh per moving part. Give each source piece its own face ID."""
    mirror = item['side'] < 0
    order = [0, 2, 1] if mirror else [0, 1, 2]
    axes = np.array([-1 if mirror else 1, -1, 1], 'f4')
    points, triangles, normals, uvs, light, slots, pieces = [], [], [], [], [], [], []
    materials = {}
    start = 0
    for piece, (color, glow, p, tri, paint, n, ao) in enumerate(shapes):
        points.append(p[:, [0, 2, 1]]*axes)
        triangles.append(tri[:, order].astype('i4')+start)
        start += len(p)
        normals.append((n[:, [0, 2, 1]]*axes).reshape(-1, 3, 3)[:, order])
        light.append(ao[:, order])
        pieces.append(np.full(len(tri), piece, 'i4'))
        layers = np.full(len(tri), -1, 'i4')
        uv = np.zeros((len(tri)*3, 2), 'f4')
        if paint is not None:
            tag = paint[:, 2].astype('i4')
            uv[:] = paint[:, :2]/65535
            uv[:, 1] = 1-uv[:, 1]
            if relief and mirror:
                flip = (tag > 0) & (tag < 65535)
                uv[flip, 0] = np.clip(2*(tag[flip]-1)/32767-uv[flip, 0], 0, 1)
            painted = tag[::3] != 65535
            layers[painted] = 0 if relief else tag[::3][painted]
        uvs.append(uv.reshape(-1, 3, 2)[:, order])
        slot = np.empty(len(tri), 'i4')
        for layer in np.unique(layers):
            slot[layers == layer] = materials.setdefault((color, glow, layer), len(materials))
        slots.append(slot)
    mesh = bpy.data.meshes.new(item['name'])
    for descriptor in materials:
        mesh.materials.append(finish(palette, *descriptor, maps, relief))
    faces = np.concatenate(triangles)
    mesh.vertices.add(start)
    mesh.vertices.foreach_set('co', np.concatenate(points).ravel())
    mesh.loops.add(faces.size)
    mesh.loops.foreach_set('vertex_index', faces.ravel())
    mesh.polygons.add(len(faces))
    mesh.polygons.foreach_set('loop_start', np.arange(0, faces.size, 3, dtype='i4'))
    mesh.polygons.foreach_set('material_index', np.concatenate(slots))
    mesh.polygons.foreach_set('use_smooth', np.ones(len(faces), bool))
    mesh.update(calc_edges=True)
    mesh.attributes.new('Openness', 'FLOAT', 'CORNER').data.foreach_set('value', np.concatenate(light).ravel())
    mesh.attributes.new('Piece', 'INT', 'FACE').data.foreach_set('value', np.concatenate(pieces))
    if any(layer >= 0 for _, _, layer in materials):
        mesh.uv_layers.new(name='Paint').data.foreach_set('uv', np.concatenate(uvs).ravel())
    mesh.normals_split_custom_set(np.concatenate(normals).reshape(-1, 3))
    return mesh


def display(key, mode, pose, meshes):
    group = bpy.data.collections.new(mode)
    bpy.context.scene.collection.children.link(group)
    root = bpy.data.objects.new(mode, None)
    group.objects.link(root)
    root.empty_display_size = .25
    root['machine'] = key
    bounds = []
    for item, mesh, values in zip(pose['labels'], meshes, pose[mode.lower()], strict=True):
        obj = bpy.data.objects.new(mode+' / '+item['name'], mesh)
        group.objects.link(obj)
        obj.parent = root
        obj['bone'] = item['bone']
        matrix = BASIS @ Matrix(np.array(values).reshape(4, 4).T) @ BASIS.transposed()
        obj.matrix_basis = matrix
        if max(matrix.to_scale()) < .001:
            obj.hide_viewport = obj.hide_render = True
            continue
        bounds.extend(matrix @ Vector(corner) for corner in obj.bound_box)
    limits = np.array(bounds)
    low, high = limits.min(0), limits.max(0)
    root.location.x = -.55-high[0] if mode == 'Vehicle' else .55-low[0]
    root.location.z = -low[2]
    return limits + np.array(root.location)


def studio(bounds):
    scene = bpy.context.scene
    centre = Vector((bounds.min(0)+bounds.max(0))*.5)
    group = bpy.data.collections.new('Studio')
    scene.collection.children.link(group)
    def studio_object(data, offset):
        ob = bpy.data.objects.new(data.name, data)
        group.objects.link(ob)
        ob.location = centre+Vector(offset)
        ob.rotation_euler = (-Vector(offset)).to_track_quat('-Z', 'Y').to_euler()
        ob.hide_set(True)
        return ob

    camera = scene.camera = studio_object(bpy.data.cameras.new('Both modes'), (8, -23, 7))
    camera.data.type = 'ORTHO'
    view = (bounds-np.asarray(centre)) @ np.array(camera.rotation_euler.to_matrix())
    camera.data.ortho_scale = max(np.abs(view[:, 0]).max(), np.abs(view[:, 1]).max()*16/9)*2.14
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.render.resolution_x, scene.render.resolution_y = 1280, 720
    scene.render.resolution_percentage = 100
    scene.world = bpy.data.worlds.new('Studio')
    scene.world.color = (.16, .19, .24)
    for pos, energy in [((-6, -6, 7), 1550), ((6, -4, 3), 1100), ((1, 4, 6), 1800)]:
        lamp = studio_object(bpy.data.lights.new('Softbox', 'AREA'), pos)
        lamp.data.energy = energy
        lamp.data.size = 6
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.region_3d.view_location = centre
            space.region_3d.view_rotation = camera.rotation_euler.to_quaternion()
            space.region_3d.view_distance = camera.data.ortho_scale
            space.region_3d.view_perspective = 'ORTHO'
            space.shading.color_type = 'MATERIAL'
            space.overlay.show_extras = False


def unpack(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pose, parts, pictures, relief = decode(key)
    maps = packed_maps(key, pictures, relief)
    meshes = [geometry(item, parts[item['index']], pose['colors'], maps, relief) for item in pose['labels']]
    bounds = [display(key, mode, pose, meshes) for mode in ('Vehicle', 'Robot')]
    studio(np.concatenate(bounds))
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f'{key}.blend'), compress=True, relative_remap=False)
    print('Editable', key, len(meshes), 'parts per mode,', len(maps), 'packed maps', flush=True)


if __name__ == '__main__':
    keys = sys.argv[sys.argv.index('--')+1:]
    OUT.mkdir(exist_ok=True, parents=True)
    for key in sorted(path.stem for path in ASSETS.glob('*.rfm')) if keys == ['all'] else keys:
        unpack(key)
