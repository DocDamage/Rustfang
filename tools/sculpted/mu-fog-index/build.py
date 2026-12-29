"""Build the metric Fog Index sculpt and render the studio turnaround."""

import os
from pathlib import Path
import runpy
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hair
import portrait
from mesh import material, micro_relief


folder = Path('art/pedestrians/MU-FOG-INDEX').resolve()
out = folder/'realism'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
skin = material('Fog | warm light skin', 'c48867', .61, coat=.026, finish=190)
micro_relief(skin, 1140, .00014, .27)
principled = skin.node_tree.nodes.get('Principled BSDF').inputs
principled['Subsurface Weight'].default_value = .052
principled['Subsurface Radius'].default_value = (1, .44, .29)
principled['Subsurface Scale'].default_value = .009
portrait.build(skin, folder/'concept/face-reference.png')
hair.build()

portrait_only = os.environ.get('FOG_PORTRAIT_ONLY')
if not portrait_only:
    import anatomy
    import wardrobe
    from rig import add_armature
    anatomy.build(skin)
    wardrobe.build(folder/'pattern/stagewear.json')
    add_armature(bpy)
    runpy.run_path(str(Path(__file__).with_name('check_scale.py')))

world = bpy.data.worlds.new('Fog Index | studio environment')
world.use_nodes = True
scene.world = world
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.23,.208,.184,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .71


def aim(obj, height):
    obj.rotation_euler = (Vector((0,0,height))-obj.location).to_track_quat('-Z','Y').to_euler()


for name, location, power, size, target, color in [
    ('Warm large softbox', (-2.05,-3.2,3.28), 245, 2.45, 1.18, (1,.93,.87)),
    ('Fill softbox', (2.45,-2.60,2.11), 127, 2.0, 1.12, (.90,.95,1)),
    ('Silver hair rim', (1.36,1.88,2.92), 245, 1.7, 1.48, (1,.95,.91)),
    ('Full coat strip', (-1.82,1.44,1.94), 102, 2.9, 1.09, (.96,.95,1)),
]:
    bpy.ops.object.light_add(type='AREA', location=location)
    lamp = bpy.context.object
    lamp.name = name
    lamp.data.energy, lamp.data.size, lamp.data.color = power, size, color
    aim(lamp, target)

bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002))
bpy.context.object.name = 'Matte warm grey cyclorama'
bpy.context.object.data.materials.append(material('Studio | warm matte grey','84786e',.9))
bpy.ops.object.camera_add(location=(0,-5.3,.945))
camera = scene.camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 2.10
aim(camera, .945)
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 7
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 472, 980
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
if not portrait_only:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-FOG-INDEX.blend'),compress=True)

if not os.environ.get('FOG_SKIP_STILLS'):
    views = [('portrait', .47, -5.3, 1.713)]
    if not portrait_only:
        views += [('front',0,-5.3,.945),('back',0,5.3,.945),('side',5.3,0,.945),
                  ('reverse',-5.3,0,.945),('three-quarter',2.78,-4.55,.945),('rear-quarter',2.92,4.4,.945)]
    for name, x, y, z in views:
        if name == 'portrait':
            scene.render.resolution_x, scene.render.resolution_y = 650, 690
            scene.cycles.samples = 19
            camera.data.ortho_scale = .415
        else:
            scene.render.resolution_x, scene.render.resolution_y = 472, 980
            scene.cycles.samples = 12
            camera.data.ortho_scale = 2.10
        camera.location = (x,y,z)
        aim(camera, z)
        scene.render.filepath = str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
