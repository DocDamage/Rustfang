"""Assemble Ruby's independent Blender 5.3 sculpt and render the review angles."""

from pathlib import Path
import os
import runpy
import sys

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
import anatomy
import hair
from mesh import material, micro_relief
import portrait


FOLDER=Path('art/pedestrians/MU-VENOM-RUBY').resolve()
OUT=FOLDER/'realism'
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
skin=material('Ruby | warm olive complexion','bb805f',.62,coat=.016,finish=190)
micro_relief(skin,990,.000105,.32)
shader=skin.node_tree.nodes.get('Principled BSDF').inputs
shader['Subsurface Weight'].default_value=.075
shader['Subsurface Radius'].default_value=(1,.47,.27)
shader['Subsurface Scale'].default_value=.012
portrait.build(skin,FOLDER/'concept/face-reference.png')
hair.build()
anatomy.build(skin)
portrait_only=os.environ.get('RUBY_PORTRAIT_ONLY')
if not portrait_only:
    from rig import add_armature
    import wardrobe
    wardrobe.build(FOLDER/'pattern/stagewear.json',skin)
    add_armature(bpy)
    runpy.run_path(str(Path(__file__).with_name('check_scale.py')))

world=bpy.data.worlds.new('Warm studio backdrop')
world.use_nodes=True
scene.world=world
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.27,.246,.226,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.74


def aim(obj,height):
    obj.rotation_euler=(Vector((0,0,height))-obj.location).to_track_quat('-Z','Y').to_euler()


for name,position,power,size,color in [
    ('Large key',(-2.03,-3.23,3.22),295,2.60,(1,.93,.86)),
    ('Neutral fill',(2.56,-2.38,2.22),135,2.2,(.90,.94,1)),
    ('Warm hair edge',(1.46,1.60,2.98),235,1.8,(1,.93,.88)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    lamp=bpy.context.object
    lamp.name=name
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,color
    aim(lamp,1.06)

bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.0015))
floor=bpy.context.object
floor.name='Matte taupe cyclorama'
floor.data.materials.append(material('Studio | neutral taupe','7d7068',.95))
bpy.ops.object.camera_add(location=(0,-5.6,.96))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=2.075
aim(camera,.92)
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=7
scene.cycles.samples=10
scene.cycles.use_denoising=True
scene.render.resolution_x=485
scene.render.resolution_y=1012
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version=0
if not portrait_only:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'MU-VENOM-RUBY.blend'),compress=True)

if not os.environ.get('RUBY_SKIP_STILLS'):
    for name,x,y,z in [
        ('portrait',.43,-5.6,1.655),('front',0,-5.6,.92),('back',0,5.6,.92),
        ('side',5.6,0,.92),('reverse',-5.6,0,.92),('three-quarter',2.7,-5.0,.92),
    ]:
        if portrait_only and name!='portrait':
            break
        if name=='portrait':
            scene.render.resolution_x,scene.render.resolution_y=620,688
            scene.cycles.samples=18
            camera.data.ortho_scale=.458
        else:
            scene.render.resolution_x,scene.render.resolution_y=485,1012
            scene.cycles.samples=10
            camera.data.ortho_scale=2.075
        camera.location=(x,y,z)
        aim(camera,z)
        scene.render.filepath=str(OUT/(name+'.png'))
        bpy.ops.render.render(write_still=True)
