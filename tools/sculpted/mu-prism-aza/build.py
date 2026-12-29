"""Sculpt Aza from her live-action production turnaround in Blender."""

import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mesh import material
import portrait
import wardrobe

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
folder = Path('art/pedestrians/MU-PRISM-AZA').resolve()
out = folder/'realism'
out.mkdir(exist_ok=True)

skin = material('Aza | ochre brown skin', 'a4613c', .57, coat=.055)
silver = material('Aza | polished silver', 'd4cad1', .28, .74, .18)
pearl = material('Aza | pearl edge binding', 'e3d8df', .42, .22)
sole = material('Aza | charcoal stage rubber', '302931', .76)
portrait.build(folder/'concept/live-action.png', skin, silver)
wardrobe.build(folder/'pattern/uniform.json', skin, silver, pearl, sole)

skin_pieces = [obj for obj in scene.objects if obj.name.startswith(('Neck and shoulders', 'Deltoid and arm'))]
bpy.ops.object.select_all(action='DESELECT')
for obj in skin_pieces:
    obj.select_set(True)
bpy.context.view_layer.objects.active = skin_pieces[0]
bpy.ops.object.join()
anatomy = bpy.context.object
anatomy.name = 'Shoulder and arm sculpt'
anatomy.data.remesh_voxel_size = .0035
bpy.ops.object.voxel_remesh()
polish = anatomy.modifiers.new('Soft deltoid transitions', 'SMOOTH')
polish.factor, polish.iterations = .65, 6
bpy.ops.object.modifier_apply(modifier=polish.name)
anatomy['part'] = 'anatomy'
anatomy.data.materials.clear()
anatomy.data.materials.append(skin)
for poly in anatomy.data.polygons:
    poly.use_smooth = True

world = bpy.data.worlds.new('Warm gray cyclorama')
world.use_nodes = True
scene.world = world
world.node_tree.nodes.get('Background').inputs['Color'].default_value = (.31, .285, .27, 1)
world.node_tree.nodes.get('Background').inputs['Strength'].default_value = .59


def aim(obj, z):
    obj.rotation_euler = (Vector((0, 0, z))-obj.location).to_track_quat('-Z', 'Y').to_euler()


for position, power, size, color in [
    ((-2.55, -3.6, 3.75), 310, 3, (1.0, .88, .78)),
    ((2.85, -1.95, 2.65), 157, 2.4, (.76, .85, 1)),
    ((1, 1.65, 2.9), 245, 1.9, (1, .93, .83)),
]:
    bpy.ops.object.light_add(type='AREA', location=position)
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.size, lamp.data.color = power, size, color
    aim(lamp, 1.06)

bpy.ops.object.camera_add(location=(0, -5, .936))
camera = scene.camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1.975
aim(camera, .936)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.render.resolution_x = 540
scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-PRISM-AZA.blend'))
if not os.environ.get('AZA_SKIP_STILLS'):
    for name, x, y in [('front', 0, -5), ('side', 5, 0), ('reverse', -5, 0), ('back', 0, 5),
                       ('portrait', .93, -5)]:
        z = .936
        if name == 'portrait':
            scene.render.resolution_x, scene.render.resolution_y = 720, 800
            scene.cycles.samples = 16
            camera.data.ortho_scale = .435
            z = 1.678
        camera.location = (x, y, z)
        aim(camera, z)
        scene.render.filepath = str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
