"""Build and render Rush's original real-time sculpt in Blender 5.3."""

from pathlib import Path
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mesh import material
from rig import add_armature
import portrait
import wardrobe

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
folder = Path('art/pedestrians/MU-CURB-RUSH').resolve()
out = folder/'realism'
out.mkdir(exist_ok=True)
skin = material('Rush | warm copper complexion', '9f643e', .69, coat=.012)
skin.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value = .35
portrait.build(skin)
wardrobe.build(folder/'pattern/stagewear.json', skin)
add_armature(bpy)

world = bpy.data.worlds.new('Warm grey studio')
world.use_nodes = True
scene.world = world
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.29, .266, .247, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .65


def aim(obj, height):
    obj.rotation_euler = (Vector((0, 0, height))-obj.location).to_track_quat('-Z', 'Y').to_euler()


for position, power, size, colour in [
    ((-2.03, -3.25, 3.23), 290, 2.65, (1, .91, .82)),
    ((2.8, -2.1, 2.27), 142, 2, (.79, .88, 1)),
    ((1.5, 1.6, 3.04), 240, 1.8, (1, .933, .84)),
]:
    bpy.ops.object.light_add(type='AREA', location=position)
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.size, lamp.data.color = power, size, colour
    aim(lamp, 1.07)

bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.002))
floor = bpy.context.object
floor.name = 'Studio floor'
floor.data.materials.append(material('Studio | warm stone', '77716e', .92))
bpy.ops.object.camera_add(location=(0, -5.9, .927))
camera = scene.camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1.96
aim(camera, .927)
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 8
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.resolution_x = 540
scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-CURB-RUSH.blend'), compress=True)
if not os.environ.get('RUSH_SKIP_STILLS'):
    for name, x, y in [('front', 0, -5.9), ('side', 5.9, 0), ('reverse', -5.9, 0),
                       ('back', 0, 5.9), ('portrait', 0, -5.9)]:
        z = .927
        if name == 'portrait':
            scene.render.resolution_x, scene.render.resolution_y = 720, 800
            scene.cycles.samples = 20
            camera.data.ortho_scale = .377
            z = 1.673
        camera.location = (x, y, z)
        aim(camera, z)
        scene.render.filepath = str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
