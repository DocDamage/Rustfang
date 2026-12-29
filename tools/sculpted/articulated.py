"""Build separate Blender review scenes with game finger and corrective skinning."""
from collections import defaultdict
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector, Quaternion

HERE = Path(__file__).resolve().parent
REVIEW = HERE/'review'


def xyz(v):
    return Vector((v[0], -v[2], v[1]))


def build(path):
    data = json.loads(path.read_text(encoding='utf8'))
    key = data['key']
    source = HERE/'physics'/f'{key}.blend'
    if not source.exists():
        source = REVIEW/'blend'/f'{key}.blend'
    bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
    rig, body = bpy.data.objects['Driver'], bpy.data.objects['body']
    if len(body.data.vertices) != data['count'] or rig.get('driver') != key:
        raise ValueError('Wrong source '+key)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    edit = rig.data.edit_bones
    for name, parent, pivot in data['bones']:
        bone = edit.new(name)
        bone.parent = edit[parent]
        bone.head = xyz(pivot)
        end = next((xyz(p) for _, par, p in data['bones'] if par == name), None)
        if end is None or (end-bone.head).length < .0001:
            delta = bone.head - bone.parent.head
            end = bone.head + (delta.normalized()*.015 if delta.length > .001 else Vector((0,0,-.035)))
        bone.tail = end
    bpy.ops.object.mode_set(mode='OBJECT')
    # Replace just the game bone contributions. Preserve painted masks and pin groups.
    changed = [v for v, _ in data['weights']]
    groups = {}
    for i, name in enumerate(data['joints']):
        group = body.vertex_groups.get(name)
        if group:
            group.remove(changed)
        groups[i] = group or body.vertex_groups.new(name=name)
    buckets = defaultdict(list)
    for v, row in data['weights']:
        if sum(w for i,w in row) != 255:
            raise ValueError('Bad weight '+key)
        for i,w in row:
            buckets[i,w].append(v)
    for (i,w), verts in buckets.items():
        groups[i].add(verts, w/255, 'REPLACE')
    if data['vertices']:
        if not body.data.shape_keys:
            body.shape_key_add(name='Basis')
        fitted = body.shape_key_add(name='Handle fit', from_mix=False)
        for v, x,y,z in data['vertices']:
            fitted.data[v].co = xyz((x,y,z))
        fitted.value = 1
    # Bone local Y follows the displayed Blender bone. Convert game Z to local axes.
    for hand in (0,1):
        prop = 'Grasp '+str(hand)
        rig[prop] = 1.
        rig.id_properties_ui(prop).update(min=0.,max=1.,description='Open at zero, hold handle at one')
        for name, quat in data['open']:
            if not name.startswith('digit'+str(hand)+'_'):
                continue
            pb = rig.pose.bones[name]
            axis = pb.bone.matrix_local.to_3x3().inverted() @ xyz((0,0,1))
            angle = Quaternion((quat[3], *quat[:3])).angle * (-1 if quat[2]<0 else 1)
            pb.rotation_mode = 'AXIS_ANGLE'
            pb.rotation_axis_angle = (0,*axis)
            driver = pb.driver_add('rotation_axis_angle',0).driver
            var = driver.variables.new()
            var.name = 'grip'
            var.targets[0].id = rig
            var.targets[0].data_path = '["'+prop+'"]'
            driver.expression = f'{angle:.9f}*(1-grip)'
    bpy.context.view_layer.update()
    dest = REVIEW/'articulated'/f'{key}.blend'
    dest.parent.mkdir(exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True,relative_remap=False)
    print('Rigged', key, len(data['bones']), len(data['weights']), flush=True)


if __name__ == '__main__':
    keys = sys.argv[sys.argv.index('--')+1:]
    folder = REVIEW/'rig-data'
    for path in ([folder/(key+'.json') for key in keys] if keys else sorted(folder.glob('*.json'))):
        build(path)
