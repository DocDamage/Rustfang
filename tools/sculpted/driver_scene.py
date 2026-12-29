"""Unpack a finished RFS1 driver as a posed, editable Blender 5.3 asset."""
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import bpy
import numpy as np
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from driver_review import read_driver, REVIEW


def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def skeleton(bones):
    rig = bpy.data.objects.new('Driver', bpy.data.armatures.new('Driver'))
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    rig.data.display_type = 'STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    for name, parent, pivot in bones:
        bone = rig.data.edit_bones.new(name)
        bone.head = xyz(pivot)
        # In the runtime, a joint has a pivot but no displayed tail.
        tips = [xyz(p) for _, key, p in bones if key == name and (xyz(p)-bone.head).length > .005]
        bone.tail = tips[0] if tips else bone.head+Vector((0, 0, .05))
    for name, parent, _ in bones:
        if parent:
            rig.data.edit_bones[name].parent = rig.data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig


# Outward rotations relative to the parent, in radians. Leave bind pivots intact.
SHEET_ARMS = {
    'whistlestop': (.31, -.07, -.24),
    'whistlestop-alt': (.31, -.04, -.19),
    'whistlestop-ii': (.87, -.35, -.46),
    'whistlestop-ii-alt': (.38, -.09, -.26),
}


def bind_driver(key, info, data):
    rig = skeleton(info['bones'])
    rig['driver'] = key
    for label in ('headSource', 'bodySource'):
        rig[label] = info.get(label, 'Hand sculpt')
    for part, (skin, moves) in data.items():
        obj = bpy.data.objects[part]
        obj.parent = rig
        obj.modifiers.new('Driver', 'ARMATURE').object = rig
        for i, (name, _, _) in enumerate(info['bones']):
            vi, slot = np.where((skin[:, :4] == i) & (skin[:, 4:] > 0))
            if not len(vi):
                continue
            group = obj.vertex_groups.new(name=name)
            weight = skin[vi, 4+slot]
            for level in np.unique(weight):
                group.add(vi[weight == level].tolist(), float(level)/255, 'REPLACE')
        if moves:
            basis = obj.shape_key_add(name='Basis')
            points = np.empty((len(skin), 3), 'f4')
            basis.data.foreach_get('co', points.ravel())
            for name, rows in moves.items():
                shape = obj.shape_key_add(name=name, from_mix=False)
                shape.value = 0.0
                edited = points.copy()
                edited[rows[:, 0].astype('u2')] += rows[:, [1, 3, 2]]*[.0001, -.0001, .0001]
                shape.data.foreach_set('co', edited.ravel())
                if name == 'Look':
                    shape.slider_min = -1
    if key in SHEET_ARMS:
        for side, sign in enumerate((-1, 1)):
            for joint, angle in zip(('arm', 'hand', 'wrist'), SHEET_ARMS[key]):
                bone = rig.pose.bones[joint+str(side)]
                axis = bone.bone.matrix_local.to_3x3().inverted() @ Vector((0, -1, 0))
                bone.rotation_mode = 'AXIS_ANGLE'
                bone.rotation_axis_angle = (angle*sign, *axis)
                if joint == 'arm' and key == 'whistlestop-ii':
                    # Seat the raised sleeve inside the narrow torso.
                    bone.location = bone.bone.matrix_local.to_3x3().inverted() @ Vector((-.052*sign, 0, .014))
                if joint == 'wrist':
                    # Turn the knuckles toward the viewer without opening the weapon grip.
                    from mathutils import Quaternion
                    rotation = Quaternion(axis, angle*sign)
                    twist = bone.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, 1))
                    bone.rotation_mode = 'QUATERNION'
                    bone.rotation_quaternion = rotation @ Quaternion(twist, -sign*1.15)
    bpy.context.view_layer.update()


def unpack(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    data = {}
    with TemporaryDirectory(dir=REVIEW) as tmp:
        info = read_driver(HERE.parents[1]/'assets/sculpted'/f'{key}.rfs', Path(tmp), data)
        for image in bpy.data.images:
            if image.source == 'FILE' and image.users:
                image.pack()
                image.filepath_raw = '//'+image.name
    bind_driver(key, info, data)
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active
            view.region_3d.view_location = (0, 0, info['box'][1][1]/2)
            view.region_3d.view_distance = 3.4
            view.region_3d.view_rotation = Vector((-.25, 1, -.08)).to_track_quat('-Z', 'Y')
            view.shading.color_type = 'TEXTURE'
            view.overlay.show_floor = False
    target = REVIEW/'blend'/f'{key}.blend'
    target.parent.mkdir(exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(target), compress=True, relative_remap=False)
    print('Editable', key, flush=True)


if __name__ == '__main__':
    for key in sys.argv[sys.argv.index('--')+1:]:
        unpack(key)
