"""Build Wren's editable character in Blender 5.3 and shoot the rest turnaround."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[2]
sys.path.insert(0,str(SOURCE))
from face import sculpt
from geometry import aim, material
from groom import sculpt_hair
from rig import create_armature, fingers, ramp
from wardrobe import sew

OUT = ROOT/'art/pedestrians/MU-BRIAR-WREN'
STUDIO = OUT/'realism'
STUDIO.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene['Character'] = 'Briar County · Wren'
scene['Cut and fit source'] = '../pattern/uniform.json'
scene['Turnaround reference'] = '../concept/live-action.png'

def collect(label, action):
    stage = bpy.data.collections.new(label)
    scene.collection.children.link(stage)
    before = set(scene.objects)
    result = action()
    for object in set(scene.objects)-before:
        for parent in list(object.users_collection):
            parent.objects.unlink(object)
        stage.objects.link(object)
    return result

skin = collect('01 | Anatomical sculpt',sculpt)
collect('02 | Bespoke parted crown and braids',sculpt_hair)
for object in scene.objects:
    if object.get('rig') != 'head':
        continue
    vertex = np.empty(len(object.data.vertices)*3,'f')
    object.data.vertices.foreach_get('co',vertex)
    z = vertex[2::3]
    z -= .016*ramp(z,1.643,1.547)
    object.data.vertices.foreach_set('co',vertex)
    object.data.update()
cuts = json.loads((OUT/'pattern/uniform.json').read_text())['cuts']
collect('03 | Wren GarmentCode wardrobe fit',lambda:sew(cuts,skin))
collect('04 | Sculpted hands',lambda:fingers(skin))
bpy.context.view_layer.update()
collect('05 | Pedestrian 45-joint deform rig',create_armature)

world = bpy.data.worlds.new('Neutral grey cyclorama')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.39,.35,.32,1)
world.node_tree.nodes['Background'].inputs[1].default_value = .43
scene.world = world
for name,xyz,power,size,color in [
    ('Warm key',(-2.3,-3.1,3.2),245,2.4,(1,.94,.86)),
    ('Neutral fill',(2.3,-2.5,2.15),126,2.35,(.87,.91,1)),
    ('Window rim',(1.4,1.9,2.95),190,1.84,(1,.95,.87)),
    ('Rear softbox',(-2,1.1,2.1),108,2,(1,.92,.86)),
]:
    bpy.ops.object.light_add(type='AREA',location=xyz)
    light = bpy.context.object
    light.name = name
    light.data.energy = power
    light.data.size = size
    light.data.color = color
    aim(light,(0,0,1.09))
bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.002))
bpy.context.object.name = 'Stage gray cyclorama'
bpy.context.object.data.materials.append(material('Stage gray','85807b',.91))
bpy.ops.object.camera_add(location=(0,-5,.87))
camera = bpy.context.object
scene.camera = camera
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1.89
aim(camera,(0,0,.87))
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.render.resolution_percentage = 100
scene.render.resolution_x = 550
scene.render.resolution_y = 1000
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
scene.render.filepath = '//front.png'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(STUDIO/'MU-BRIAR-WREN.blend'))

views = [('front',0,-5),('portrait',.52,-5),('side',5,0),('reverse',-5,0),('back',0,5)]
for name,x,y in views:
    portrait = name == 'portrait'
    height = 1.552 if portrait else .87
    camera.data.ortho_scale = .424 if portrait else 1.89
    camera.location = (x,y,height)
    aim(camera,(0,0,height))
    scene.render.resolution_x = 720 if portrait else 550
    scene.render.resolution_y = 820 if portrait else 1000
    scene.render.filepath = str(STUDIO/(name+'.png'))
    bpy.ops.render.render(write_still=True)
