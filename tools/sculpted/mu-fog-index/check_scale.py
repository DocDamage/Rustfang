"""Audit the Fog Index production height with Blender's installed Real Scale extension."""
import importlib.util
import json
import os
from pathlib import Path
from types import SimpleNamespace

import bpy
from mathutils import Vector

manifest = Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
spec = importlib.util.spec_from_file_location('real_scale',manifest)
addon = importlib.util.module_from_spec(spec)
spec.loader.exec_module(addon)

source = Path(__file__).resolve().parents[1]
target = json.loads((source/'musicians.json').read_text())['mu-fog-index']['height']
corners = [(obj.matrix_world@Vector(p)).z for obj in bpy.context.scene.objects
           if obj.type == 'MESH' and 'part' in obj for p in obj.bound_box]
floor, crown = min(corners), max(corners)

# Check the entered endpoints through Real Scale's transform on an in-memory ruler.
ruler = bpy.data.objects.new('Fog Index height calibration',None)
bpy.context.collection.objects.link(ruler)
tool = SimpleNamespace(first_point=Vector((0,0,floor)),second_point=Vector((0,0,crown)),
                       report=lambda _level,message:print(message))
ctx = SimpleNamespace(
    scene=SimpleNamespace(scale_reference=SimpleNamespace(target_distance=target,distance_unit='M')),
    active_object=None,
    selected_objects=[ruler],
)
assert addon.VIEW3D_OT_real_scale.scale_objects(tool,ctx)
assert abs(ruler.matrix_world.to_scale().z*(crown-floor)-target)<.00001
bpy.data.objects.remove(ruler,do_unlink=True)
print(f'Fog Index measures {crown-floor:.4f} m from sole to crown; Real Scale reference {target:.2f} m.')
assert abs(crown-floor-target)<.005

