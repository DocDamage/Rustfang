"""Build the editable Lux sculpture and five calibrated studio photographs."""
import json
from pathlib import Path
import sys

import bpy

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[2]
sys.path.insert(0,str(SOURCE))

from face import sculpt
from geometry import aim, material
from rig import create_armature, fingers
from wardrobe import sew

OUT = ROOT/'art/pedestrians/MU-PRISM-LUX'
STUDIO = OUT/'realism'
STUDIO.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
skin = sculpt(OUT/'concept/live-action.png')
sew(json.loads((OUT/'pattern/uniform.json').read_text())['cuts'],skin)
fingers(skin)
bpy.context.view_layer.update()
create_armature()

world = bpy.data.worlds.new('Cool neutral cyclorama')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.31,.33,.38,1)
world.node_tree.nodes['Background'].inputs[1].default_value = .52
scene.world = world
for name,xyz,power,size,color in [
    ('Warm softbox',(-2.1,-3.5,3.1),260,2.25,(1,.93,.88)),
    ('Blue fill',(2.9,-2.0,2.2),155,2.35,(.76,.86,1)),
    ('White strip rim',(1.2,1.7,3.0),230,1.68,(.96,.98,1)),
    ('Rear left fill',(-1.9,1.1,1.9),165,2.2,(1,.91,.93)),
]:
    bpy.ops.object.light_add(type='AREA',location=xyz)
    light = bpy.context.object
    light.name = name
    light.data.energy = power
    light.data.size = size
    light.data.color = color
    aim(light,(0,0,1.06))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.004))
bpy.context.object.name = 'Studio floor'
bpy.context.object.data.materials.append(material('Neutral floor','777680',.8))
bpy.ops.object.camera_add(location=(0,-5,.865))
camera = bpy.context.object
scene.camera = camera
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1.92
aim(camera,(0,0,.865))
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.render.resolution_percentage = 100
scene.render.resolution_x = 570
scene.render.resolution_y = 1050
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
scene.render.filepath = '//front.png'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(STUDIO/'MU-PRISM-LUX.blend'))

views = [('front',0,-5),('portrait',.49,-5),('side',5,0),('reverse',-5,0),('back',0,5)]
for name,x,y in views:
    portrait = name == 'portrait'
    height = 1.533 if portrait else .865
    camera.data.ortho_scale = .468 if portrait else 1.92
    camera.location = (x,y,height)
    aim(camera,(0,0,height))
    scene.render.resolution_x = 740 if portrait else 570
    scene.render.resolution_y = 820 if portrait else 1050
    scene.render.filepath = str(STUDIO/(name+'.png'))
    bpy.ops.render.render(write_still=True)
