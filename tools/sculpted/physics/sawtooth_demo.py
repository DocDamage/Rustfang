"""Author the example in a disposable copy of the original driver scene."""
from itertools import permutations, product
import json

import bpy
from mathutils import Quaternion
import numpy as np


def author(scene, rig, body, info, vertices, skin):
    springs = {
        'hair0': (245., 19., .34), 'lock0': (185., 16., .41),
        'tip0': (145., 14., .49), 'bangs': (320., 23., .20),
    }
    for name, (stiffness, damping, angle) in springs.items():
        pose = rig.pose.bones[name]
        pose['rf_spring'] = True
        pose['rf_stiffness'] = stiffness
        pose['rf_damping'] = damping
        pose['rf_angle'] = angle
        pose['rf_gravity'] = 2.3 if name != 'bangs' else 1.1
        pose['rf_inertia'] = .72 if name != 'bangs' else .36
        pose['rf_radius'] = .012
        pose['rf_mass'] = 1.

    # A brief head-turn follow-through. Offset each link's peak to carry
    # momentum to the tip. Sample Blender's interpolated pose in export.py.
    if rig.animation_data and rig.animation_data.action:
        raise ValueError('Use the original unanimated review scene for --demo')
    scene.render.fps, scene.render.fps_base = 30, 1.
    scene.frame_start, scene.frame_end = 1, 31
    scene['rf_clips'] = json.dumps([dict(name='intro', start=1, end=31, bones=list(springs))])
    for name, delay, amplitude in [('hair0', 0, .10), ('lock0', 2, .14),
                                    ('tip0', 4, .16), ('bangs', 1, -.055)]:
        pose = rig.pose.bones[name]
        pose.rotation_mode = 'QUATERNION'
        for frame, value in [(1, 0.), (6+delay, 1.), (13+delay, -.52),
                             (20+delay, .18), (26+delay, -.03), (31, 0.)]:
            pose.rotation_quaternion = Quaternion((.15, .0, 1.), amplitude * value)
            pose.keyframe_insert('rotation_quaternion', frame=frame, group=name)
    scene.frame_set(1)

    # One two-layer cage on the front of the jacket. Keep the rear layer
    # fixed to the chest, and ease displacement to zero near arms and neck.
    xs, ys, zs = [-.16, 0., .16], [1.44, 1.58, 1.72], [.00, .145]
    xyz = list(product(xs, ys, zs))
    cells = []
    for i, j in product(range(2), repeat=2):
        for order in permutations([6, 2, 1]):
            a = i*6+j*2
            cell = [a, a+order[0], a+order[0]+order[1], a+9]
            if np.linalg.det(np.diff(np.array(xyz)[cell], axis=0)) < 0:
                cell[1], cell[2] = cell[2], cell[1]
            cells.append(cell)
    mesh = bpy.data.meshes.new('Jacket cage')
    edges = sorted({(i, j) for cell in cells for i in cell for j in cell if i < j})
    mesh.from_pydata([(x,-z,y) for x,y,z in xyz], edges, [])
    cage = bpy.data.objects.new('Jacket cage', mesh)
    scene.collection.objects.link(cage)
    cage.display_type = 'WIRE'
    cage.hide_render = True
    cage['rf_bone'] = 'chest'
    cage['rf_group'] = 'Jacket influence'
    cage['rf_tetrahedra'] = json.dumps(cells)
    cage['rf_pins'] = 'Pins'
    cage['rf_stiffness'] = 820.
    cage['rf_damping'] = 24.
    cage['rf_inertia'] = .14
    cage['rf_volume'] = .92
    cage['rf_gravity'] = .09
    cage['rf_radius'] = .009
    cage['rf_mass'] = 1.
    cage.vertex_groups.new(name='Pins').add(list(range(0,len(xyz),2)), 1., 'REPLACE')
    # The editable mask uses the shipped skin, including duplicated UV seams.
    chest = [bone[0] for bone in info['bones']].index('chest')
    weight = ((skin[:, :4] == chest)*skin[:, 4:]).sum(axis=1)/255
    x, y, z = vertices.T
    def smooth(t):
        t = np.clip(t, 0., 1.)
        return t*t*(3.-2.*t)
    weight *= .56*smooth((.15-abs(x))/.05)*smooth((.135-abs(y-1.58))/.065)*smooth((z-.01)/.07)
    mask = body.vertex_groups.new(name=cage['rf_group'])
    for index in np.flatnonzero(weight > .0001):
        mask.add([int(index)], float(weight[index]), 'REPLACE')
