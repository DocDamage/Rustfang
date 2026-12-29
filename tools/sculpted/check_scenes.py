"""Reopen editable driver scenes in Blender 5.3 and check their packed textures and poses."""
from pathlib import Path
import sys
import bpy
import numpy as np

FOLDER = Path(__file__).resolve().parent/'review/blend'


def check(id):
    bpy.ops.wm.open_mainfile(filepath=str(FOLDER/f'{id}.blend'), use_scripts=False)
    rig = bpy.data.objects['Driver']
    assert rig['driver'] == id and rig.type == 'ARMATURE'
    maps = [img for img in bpy.data.images if img.source == 'FILE' and img.users]
    assert len(maps) == 2 and all(img.packed_file and min(img.size) >= 1024 for img in maps)
    face = bpy.data.objects['face']
    keys = face.data.shape_keys.key_blocks
    assert set(keys.keys()) == {'Basis', 'Blink', 'Look', 'Focus', 'Surprise', 'Shout'}
    assert all(k.value == 0 for k in list(keys)[1:]), 'expected neutral expression'
    keys['Blink'].value = .7
    bone = rig.pose.bones['chest']
    bone.rotation_mode = 'XYZ'
    bone.rotation_euler.x = .15
    graph = bpy.context.evaluated_depsgraph_get()
    for obj in (face, bpy.data.objects['body']):
        assert obj.parent == rig and obj.modifiers['Driver'].object == rig
        posed = obj.evaluated_get(graph).data
        p = np.empty(len(posed.vertices)*3, 'f4')
        q = np.empty_like(p)
        posed.vertices.foreach_get('co', p)
        obj.data.vertices.foreach_get('co', q)
        assert np.isfinite(p).all() and np.max(abs(p-q)) > .001
    print('Verified', id, flush=True)


if __name__ == '__main__':
    for name in sys.argv[sys.argv.index('--')+1:]:
        check(name)
