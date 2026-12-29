"""Blender 5.3 isolated add-on checks. Run in background against review copies only."""
import bpy
import json
import os
from pathlib import Path
import sys
from types import SimpleNamespace

here = Path(__file__).resolve().parent/'review'
extensions = Path(os.environ['APPDATA'])/'Blender Foundation'/'Blender'/'5.3'/'extensions'/'user_default'
# The add-on creates a translation cache on import. Keep it off the installed copy.
import shutil
import tempfile
cache = tempfile.TemporaryDirectory()
shutil.copytree(extensions/'handy_weight_edit',Path(cache.name)/'handy_weight_edit',ignore=shutil.ignore_patterns('__pycache__'))
sys.path[:0]=[cache.name,str(extensions)]
import handy_weight_edit as handy
from onion_skinning_3d import operators, functions


def load(path):
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    bpy.ops.object.select_all(action='DESELECT')


def check(path):
    load(path)
    rig = bpy.data.objects['Driver']
    results = {}
    for part in ['body','face']:
        obj = bpy.data.objects[part]
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        # Exclude paint masks and cage pins from the game palette checks.
        for group in list(obj.vertex_groups):
            if group.name not in rig.data.bones:
                obj.vertex_groups.remove(group)
        ctx = SimpleNamespace(active_object=obj,scene=SimpleNamespace(handy_weight_edit_props=SimpleNamespace(max_vg_count=4)))
        result = [len(obj.data.vertices)]
        for op in checks:
            assert op.execute(None,ctx)=={'FINISHED'}
            bpy.ops.object.mode_set(mode='OBJECT')
            result.append(sum(v.select for v in obj.data.vertices))
        results[part] = result
        obj.select_set(False)
    print('Skin',path.stem,results,flush=True)
    return results


def onion(path):
    load(path)
    scene = bpy.context.scene
    scene.frame_set(16)
    selected = [o for o in scene.objects if o.get('bone') in ('head','handL','handR','foreArmL','foreArmR','chest')]
    for ob in selected:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = selected[0]
    assert bpy.ops.wm.onionskin_link_selected()=={'FINISHED'}
    sources = functions.find_3dos_objects_collection(scene)
    assert all(ob.name in sources.objects for ob in selected)
    output = here/'onion'/path.name
    output.parent.mkdir(exist_ok=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True,relative_remap=False,copy=True)
    print('Onion',path.stem,len(selected),flush=True)


checks = [next(cls for cls in vars(handy).values() if getattr(cls,'bl_idname',None)==name+'.operator')
          for name in ('check_vertex_weight_sum','check_exceeded_weight_group')]
bpy.utils.register_class(operators.ONION_OT_link_selected)
for path in sorted((here/'transformations').glob('*.blend')):
    onion(path)
bpy.utils.unregister_class(operators.ONION_OT_link_selected)
if '--panels' not in sys.argv:
    results = {path.stem:check(path) for path in sorted((here/'articulated').glob('*.blend'))}
    (here/'detail').mkdir(exist_ok=True)
    (here/'detail'/'weights.json').write_text(json.dumps(results,indent=2))
    if not results or any(sum(stats[1:]) for model in results.values() for stats in model.values()):
        raise ValueError('Inspect review/detail/weights.json for missing or invalid weights')
