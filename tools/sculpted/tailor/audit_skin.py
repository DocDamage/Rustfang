"""Check shipped pedestrian weights using Blender and the installed Handy Weight Edit operators.

Run Blender 5.3 with -b --factory-startup -P audit_skin.py -- PATH_TO_handy_weight_edit.
No extensions or preferences are registered, saved, or modified.
"""
from pathlib import Path
from types import SimpleNamespace
import gzip
import importlib
import json
import struct
import sys
import shutil
import tempfile

import bpy
import numpy as np


def check(path, addon):
    raw = gzip.decompress(path.read_bytes())
    start = 8 + struct.unpack_from('<I', raw, 4)[0]
    info = json.loads(raw[8:start])
    part, = info['parts']
    count = part['vertices']
    packed = np.frombuffer(raw, '<u2', count*3, start).reshape(count, 3)
    low, high = np.asarray(info['box'])
    pos = packed*(high-low)/65535+low
    at = start + 14*count + 2*(count % 2)
    skin = np.frombuffer(raw, 'u1', count*8, at).reshape(count, 8)
    geo = bpy.data.meshes.new(path.stem)
    geo.vertices.add(count)
    geo.vertices.foreach_set('co', pos.astype('f').ravel())
    obj = bpy.data.objects.new(path.stem, geo)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for bone in np.unique(skin[:,:4]):
        weights = np.sum((skin[:,:4] == bone)*skin[:,4:], axis=1)
        group = obj.vertex_groups.new(name=str(bone))
        for w in np.unique(weights):
            if w:
                group.add(np.flatnonzero(weights == w).tolist(), float(w)/255, 'REPLACE')
    ctx = SimpleNamespace(active_object=obj,
        scene=SimpleNamespace(handy_weight_edit_props=SimpleNamespace(max_vg_count=4)))
    for op in (addon.Check_Vertex_Weight_Sum_Operator, addon.Check_Exceeded_Weight_Groups_Operator):
        # Only call these non-destructive selection checks. The add-on UI needs a 3D viewport.
        result = op.execute(None, ctx)
        assert result == {'FINISHED'} and geo.total_vert_sel == 0, (path.stem, op.bl_idname, geo.total_vert_sel)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.meshes.remove(geo)
    print(path.stem, count, 'vertices passed', flush=True)
    return count


if __name__ == '__main__':
    folder = Path(sys.argv[sys.argv.index('--')+1]).resolve()
    # The extension refreshes a translation cache on import, so run a private copy.
    temp = tempfile.TemporaryDirectory(dir=Path(__file__).resolve().parents[1]/'review')
    shutil.copytree(folder, Path(temp.name)/folder.name)
    sys.path.insert(0, temp.name)
    addon = importlib.import_module(folder.name)
    bpy.ops.object.select_all(action='DESELECT')
    files = [Path(arg) for arg in sys.argv[sys.argv.index('--')+2:]]
    if not files:
        files = sorted((Path(__file__).resolve().parents[3]/'assets'/'sculpted').glob('rf[0-9][0-9][0-9]?.rfs'))
    assert files
    print('Handy Weight Edit:', len(files), 'models,', sum(check(p, addon) for p in files), 'vertices')
