"""Model and light the standalone RF001A patrol officer in Blender 5.3."""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector


source=Path(__file__).resolve().parent
sys.path.insert(0,str(source))
sys.path.append(str(source.parent/'mu-sugar-kip'))
import mesh

mesh.SOLE=865
mesh.SCALE=1.717/839
from mesh import material
import portrait
from rig import add_armature


def check_height(scene,portrait_only):
    extension=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec=spec_from_file_location('real_scale',extension)
    addon=module_from_spec(spec)
    spec.loader.exec_module(addon)
    points=[pt[2] for obj in scene.objects if 'part' in obj for pt in obj.bound_box]
    low=0 if portrait_only else min(points)
    high=max(points)
    ruler=bpy.data.objects.new('RF001A | Real Scale reference',None)
    bpy.context.collection.objects.link(ruler)
    context=SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(
        target_distance=1.717,distance_unit='M')),active_object=None,selected_objects=[ruler])
    call=SimpleNamespace(first_point=Vector((0,0,low)),second_point=Vector((0,0,high)),
                         report=lambda _level,message: print(message,flush=True))
    assert addon.VIEW3D_OT_real_scale.scale_objects(call,context)
    assert abs((high-low)*ruler.matrix_world.to_scale().z-1.717)<.0001
    assert abs(high-low-1.717)<.006,(low,high)
    bpy.data.objects.remove(ruler,do_unlink=True)
    scene['Real Scale']=f'{high-low:.4f} m measured against 1.717 m'


def aim(obj,z):
    obj.rotation_euler=(Vector((0,0,z))-obj.location).to_track_quat('-Z','Y').to_euler()


bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
folder=Path('art/pedestrians/RF001A').resolve()
out=folder/'realism'
out.mkdir(exist_ok=True)
only='--portrait-only' in sys.argv
skin=material('Skin | natural medium brown complexion','ad724f',.63,coat=.026)
shader=skin.node_tree.nodes.get('Principled BSDF').inputs
shader['Subsurface Weight'].default_value=.069
shader['Subsurface Radius'].default_value=(.87,.49,.30)
shader['Subsurface Scale'].default_value=.008
portrait.build(skin,out/'portrait-source.png')
if not only:
    import uniform
    uniform.build(folder/'pattern/rf001a.json',folder/'concept/live-action.png',skin)
check_height(scene,only)
rig=add_armature(bpy)
rig['Wardrobe']='GarmentCode short-sleeve uniform, protective carrier, cargo trousers and lace-up duty boot panels'
rig['Weight audit']='Handy Weight Edit normalized weights and no more than four influences'

scene.world=bpy.data.worlds.new('RF001A neutral studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.28,.245,.216,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.66
for position,power,size,color in [
    ((-2.9,-3.8,3.62),438,3.95,(1,.948,.89)),
    ((2.55,-3.34,2.75),315,3.05,(.94,.96,1)),
    ((1.13,2.72,3.64),470,2.60,(1,.938,.856)),
    ((-2.72,1.05,2.29),142,2.42,(.89,.94,1)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    lamp=bpy.context.object
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,color
    aim(lamp,1.22)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003))
floor=bpy.context.object
floor.name='Warm neutral studio floor'
floor.data.materials.append(material('Studio | warm plaster','92796b',.88))
bpy.ops.object.camera_add(location=(0,-6,.858))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=1.85
aim(camera,.858)

scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=int(os.environ.get('RF001A_RENDER_THREADS','6'))
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.resolution_x,scene.render.resolution_y=(622,980)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.26
bpy.context.preferences.filepaths.save_version=0
if not only:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF001A.blend'),compress=True)
stills=['portrait'] if only else os.environ.get('RF001A_STILLS','portrait,front,side,reverse,back').split(',')
for name,x,y in [('portrait',0,-6),('front',0,-6),('side',6,0),('reverse',-6,0),('back',0,6)]:
    if name not in stills:
        continue
    if name=='portrait':
        camera.data.ortho_scale=.333 if only else .449
        z=1.575 if only else 1.537
        scene.render.resolution_x,scene.render.resolution_y=(760,920)
        scene.cycles.samples=18
    else:
        camera.data.ortho_scale=1.85
        z=.858
        scene.render.resolution_x,scene.render.resolution_y=(622,980)
        scene.cycles.samples=12
    camera.location=(x,y,z)
    aim(camera,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
