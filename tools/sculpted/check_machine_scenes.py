"""Verify saved machine displays against their RFM files and the game's placement.

blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/check_machine_scenes.py -- all
Or supply a list of keys after -- to check only those scenes.
"""
from pathlib import Path
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from machine_scene import ASSETS, BASIS, OUT, decode


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check(key):
    pose, parts, pictures, relief = decode(key)
    bpy.ops.wm.open_mainfile(filepath=str(OUT / f'{key}.blend'), use_scripts=False)
    scene = bpy.context.scene
    require(scene.camera and scene.camera.data.type == 'ORTHO', 'missing display camera')
    maps = [image for image in bpy.data.images if image.source == 'FILE']
    require(len(maps) == len(pictures), 'map count differs from RFM')
    for i, picture in enumerate(pictures):
        label = ('paint', 'relief')[i] if relief else f'sheet-{i}'
        image = bpy.data.images[f'{key}-{label}.webp']
        require(image.packed_file and image.packed_file.data == picture, f'{label} not packed intact')
        require(image.size[0] and image.size[1], f'{label} unreadable')
    count = len(pose['labels'])
    linked = {}
    total = 0
    extents = {}
    for mode in ('Vehicle', 'Robot'):
        objects = bpy.data.collections[mode].objects
        require(len(objects) == count+1 and objects[mode]['machine'] == key, f'{mode} group incomplete')
        corners = []
        for item, values in zip(pose['labels'], pose[mode.lower()], strict=True):
            name = item['name']
            obj = objects[mode+' / '+name]
            mesh = obj.data
            require(obj.parent == objects[mode] and obj['bone'] == item['bone'], f'{name} lost its joint')
            expected = BASIS @ Matrix(np.array(values).reshape(4, 4).T) @ BASIS.transposed()
            require(np.allclose(obj.matrix_local, expected, atol=2e-5), f'{mode} / {name} pose mismatch')
            if obj.hide_render:
                require(max(expected.to_scale()) < .001, f'{mode} / {name} unexpectedly hidden')
            else:
                corners.extend(obj.matrix_world @ Vector(c) for c in obj.bound_box)
            if mode == 'Robot':
                require(mesh == linked[name], f'{name} geometry not linked across modes')
                continue
            linked[name] = mesh
            shapes = parts[item['index']]
            expected_faces = sum(len(tri) for _, _, _, tri, *_ in shapes)
            require(len(mesh.polygons) == expected_faces, f'{name} triangle count differs')
            total += expected_faces
            points = np.empty((len(mesh.vertices), 3), 'f4')
            mesh.vertices.foreach_get('co', points.ravel())
            target = np.concatenate([s[2] for s in shapes])[:, [0, 2, 1]]
            target[:, 1] *= -1
            if item['side'] < 0:
                target[:, 0] *= -1
            require(np.allclose(points, target, atol=1e-6), f'{name} vertex mismatch')
            require(mesh.materials and all(m and m.use_nodes for m in mesh.materials), f'{name} missing material')
            require('Openness' in mesh.attributes and 'Piece' in mesh.attributes, f'{name} missing attributes')
            if any(s[4] is not None and np.any(s[4][:, 2] != 65535) for s in shapes):
                require(mesh.uv_layers.get('Paint') is not None, f'{name} missing paint UVs')
        bounds = np.array(corners)
        require(np.isfinite(bounds).all() and abs(bounds[:, 2].min()) < 1e-4, f'{mode} not grounded')
        extents[mode] = bounds[:, 0].min(), bounds[:, 0].max()
    require(extents['Vehicle'][1] < extents['Robot'][0], 'poses overlap')
    print(f'PASS {key}: {count} linked parts per pose, {total} triangles, {len(maps)} packed maps', flush=True)


if __name__ == '__main__':
    keys = sys.argv[sys.argv.index('--')+1:]
    if keys == ['all']:
        keys = sorted(path.stem for path in ASSETS.glob('*.rfm'))
    if not keys:
        raise ValueError('No machines selected')
    failed = []
    for key in keys:
        try:
            check(key)
        except Exception as error:
            failed.append(key)
            print(f'FAILED {key}: {error}', flush=True)
    print(f'Checked {len(keys)} machine scenes, {len(failed)} failed', flush=True)
    if failed:
        raise RuntimeError(', '.join(failed))
