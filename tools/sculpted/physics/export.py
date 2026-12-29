"""Build a physics sidecar from a Blender scene, matching the *shipped* body vertex order."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import sys

import bpy
from mathutils import Matrix
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
TO_GAME = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))
SPRING = dict(mass=1., stiffness=160., damping=14., gravity=3., inertia=1., radius=.01, angle=.45)
CAGE = dict(mass=1., stiffness=700., damping=18., gravity=.15, inertia=.18, radius=.01, volume=.9)


def shipped_body(path):
    with gzip.open(path) as stream:
        if stream.read(4) != b'RFS1':
            raise ValueError('Expected RFS1')
        info = json.loads(stream.read(int.from_bytes(stream.read(4), 'little')))
        lo, hi = np.array(info['box'])
        for part in info['parts']:
            n = part['vertices']
            xyz = np.frombuffer(stream.read(n*6), '<u2').reshape(n, 3)
            stream.read(2*(n % 2) + 8*n)  # padding, packed normals, UVs
            skin = np.frombuffer(stream.read(n*8), 'u1').reshape(n, 8)
            if part['name'] == 'body':
                return info, lo + xyz/65535*(hi-lo), skin, hashlib.sha256(np.asarray(info["box"], "<f8").tobytes() + xyz.tobytes()).hexdigest()
            stream.read((part['indices'] + n)*4 + sum(size*8 for _, size in part['morphs']))
    raise ValueError('Missing RFS body')


def points(obj):
    # Original coordinates only. Never bind an evaluated pose to the render mesh.
    return np.array([tuple(TO_GAME @ (obj.matrix_world @ v.co)) for v in obj.data.vertices])


def group(obj, name):
    index = obj.vertex_groups[name].index
    return np.array([next((g.weight for g in v.groups if g.group == index), 0.)
                     for v in obj.data.vertices])


def properties(obj, defaults):
    params = {key: float(obj.get('rf_'+key, value)) for key, value in defaults.items()}
    for key, value in params.items():
        maximum = dict(radius=1., angle=np.pi, volume=1.).get(key, 100000.)
        if not (.0001 if key == 'mass' else 0.) <= value <= maximum:
            raise ValueError(f'{obj.name}: invalid {key} = {value}')
    return params


def bindings(vertices, mask, cage, tetra):
    # Barycentric weights inside an authored volume. Outside or on a cloth
    # surface use inverse distance to up to four points. Preserve painted falloff.
    active = np.flatnonzero(mask > .0001)
    if not len(active):
        raise ValueError('Empty influence group')
    selected = vertices[active]
    d2 = ((selected[:, None, :] - cage[None, :, :])**2).sum(axis=2)
    nearest = d2.argsort(axis=1)[:, :4]
    weights = 1/np.maximum(np.take_along_axis(d2, nearest, axis=1), 1e-12)
    weights /= weights.sum(axis=1, keepdims=True)
    assigned = np.zeros(len(active), bool)
    for cell in tetra:
        a, b, c, d = cage[cell]
        basis = np.stack([b-a, c-a, d-a])
        if abs(np.linalg.det(basis)) < 1e-12:
            raise ValueError(f'Degenerate tetrahedron {cell}')
        coords = (selected-a) @ np.linalg.inv(basis)
        bary = np.column_stack([1-coords.sum(axis=1), coords])
        inside = (bary.min(axis=1) >= -1e-7) & ~assigned
        nearest[inside] = cell
        weights[inside] = np.maximum(0., bary[inside])
        assigned |= inside
    pairs = []
    for vertex, neighbors, values in zip(active, nearest, weights):
        for index, influence in zip(neighbors, values*mask[vertex]):
            strength = round(float(influence), 7)
            if strength > 0:
                pairs.append([int(vertex), int(index), strength])
    if not pairs or len(pairs) > 65536:
        raise ValueError('Expected 1 to 65536 bindings. Check influence group coverage.')
    return pairs


def export_cage(obj, body, vertices, bones):
    p = points(obj)
    if not 3 <= len(p) <= 128:
        raise ValueError(f'{obj.name}: expected 3 to 128 points')
    bone = obj['rf_bone']
    if bone not in bones:
        raise ValueError(f'Missing anchor {bone}')
    mod = next((m for m in obj.modifiers if m.type == 'CLOTH'), None)
    pin_name = obj.get('rf_pins') or (mod and mod.settings.vertex_group_mass) or 'Pins'
    pins = np.flatnonzero(group(obj, pin_name) >= .5).tolist()
    if not 0 < len(pins) < len(p):
        raise ValueError(f'{obj.name}: need both fixed and free points')
    tetra = json.loads(obj.get('rf_tetrahedra', '[]'))
    edges = {tuple(sorted(e.vertices)) for e in obj.data.edges}
    for cell in tetra:
        if len(cell) != 4 or any(type(i) is not int or not 0 <= i < len(p) for i in cell):
            raise ValueError(f'Invalid tetrahedron {cell}')
        edges.update((i, j) for i in cell for j in cell if i < j)
    if not 0 < len(edges) <= 512 or len(tetra) > 384:
        raise ValueError(f'{obj.name}: invalid constraint count')
    mask = group(body, obj['rf_group'])
    return dict(bone=bone, points=p.round(7).tolist(), edges=sorted(edges), tetrahedra=tetra,
                pins=pins, bindings=bindings(vertices, mask, p, tetra), **properties(obj, CAGE))


def sample_clip(scene, rig, spec, bones):
    start, end = spec['start'], spec['end']
    tracks = {name: [] for name in spec['bones']}
    if len(tracks) != len(spec['bones']) or len(tracks) > 256:
        raise ValueError('Expected unique bone names and at most 256 tracks')
    if not tracks or not bones.issuperset(tracks) or not 1 <= end-start <= 599:
        raise ValueError(f'Bad clip range or bones: {spec}')
    original = scene.frame_current
    try:
        for frame in range(start, end+1):
            scene.frame_set(frame)
            evaluated = rig.evaluated_get(bpy.context.evaluated_depsgraph_get())
            basis = TO_GAME @ rig.matrix_world.to_quaternion().to_matrix()
            for name, samples in tracks.items():
                pose = evaluated.pose.bones[name]
                # Blender rest bones have roll and a local +Y axis. Game bones
                # have bind translations only. Strip both rest and parent rotation.
                def delta(b):
                    return b.matrix.to_3x3() @ b.bone.matrix_local.to_3x3().inverted()
                local = delta(pose)
                if pose.parent:
                    local = delta(pose.parent).inverted() @ local
                q = (basis @ local @ basis.transposed()).to_quaternion().normalized()
                xyzw = [q.x, q.y, q.z, q.w]
                if samples and np.dot(samples[-1], xyzw) < 0:
                    xyzw = [-x for x in xyzw]
                samples.append([round(v, 7) for v in xyzw])
    finally:
        scene.frame_set(original)
    return dict(name=spec['name'], fps=scene.render.fps/scene.render.fps_base,
                tracks=[dict(bone=name, rotations=rotations) for name, rotations in tracks.items()])


def export(scene, rig, body, model, info, vertices):
    bones = {b[0] for b in info['bones']}
    if rig.get('driver', model) != model or info.get('id', model) != model:
        raise ValueError('Mismatched model identity')
    check = points(body)
    if check.shape != vertices.shape or not np.allclose(check, vertices, atol=.000005, rtol=0):
        raise ValueError('Body vertices do not match shipped RFS bind positions and order')
    springs = []
    for pb in rig.pose.bones:
        if pb.get('rf_spring'):
            if pb.name not in bones:
                raise ValueError(f'Unknown game bone {pb.name}')
            springs.append(dict(bone=pb.name, **properties(pb, SPRING)))
    cages = [export_cage(o, body, vertices, bones) for o in scene.objects
             if o.type == 'MESH' and o.get('rf_bone')]
    clips = [sample_clip(scene, rig, spec, bones) for spec in json.loads(scene.get('rf_clips', '[]'))]
    if clips and not 1 <= clips[0]['fps'] <= 240:
        raise ValueError('Use a scene frame rate between 1 and 240')
    names = {c['name'] for c in clips}
    if len(names) != len(clips) or not all(isinstance(n, str) and n for n in names):
        raise ValueError('Clip names must be unique, non-empty strings')
    if len(springs) > 256 or len(clips) > 64:
        raise ValueError('Expected at most 256 spring bones and 64 clips')
    if not (springs or cages or clips) or len(cages) > 8:
        raise ValueError('No authoring markers or too many cages')
    return dict(version=1, model=model, springs=springs, clips=clips, cages=cages)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('model')
    parser.add_argument('--rig', default='Driver')
    parser.add_argument('--body', default='body')
    parser.add_argument('--output', type=Path)
    parser.add_argument('--demo', action='store_true')
    parser.add_argument('--save-scene', type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    scene = bpy.context.scene
    body, rig = scene.objects[args.body], scene.objects[args.rig]
    asset = ROOT/'assets'/'sculpted'/f'{args.model}.rfs'
    info, vertices, skin, stamp = shipped_body(asset)
    if args.demo:
        if args.model != 'sawtooth':
            raise ValueError('Demo targets the Sawtooth bind mesh')
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        from sawtooth_demo import author
        author(scene, rig, body, info, vertices, skin)
    data = export(scene, rig, body, args.model, info, vertices)
    data["bodyHash"] = stamp
    content = json.dumps(data, separators=(',', ':'), allow_nan=False)
    output = args.output or asset.with_suffix('.physics.json')
    if output.resolve() in {asset.resolve(), Path(bpy.data.filepath).resolve()}:
        raise ValueError('Choose a separate JSON output path')
    if args.save_scene and args.save_scene.resolve() in {output.resolve(), asset.resolve()}:
        raise ValueError('Choose a separate Blender output path')
    output.write_text(content+'\n', encoding='utf8')
    if args.save_scene:
        if args.save_scene.resolve() == Path(bpy.data.filepath).resolve():
            raise ValueError('Choose a separate destination for the annotated copy')
        bpy.ops.wm.save_as_mainfile(filepath=str(args.save_scene.resolve()), compress=True, copy=True)
    print('Physics:', output, len(content), 'bytes')


if __name__ == '__main__':
    main()
