"""Build RF012B's individually sculpted gas fitter and utility workwear in Blender 5.3."""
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
mesh.SCALE=1.742/851
from mesh import material
import portrait
import wardrobe
import equipment
from rig import add_armature


def real_scale(scene):
    path=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec=spec_from_file_location('real_scale',path)
    addon=module_from_spec(spec)
    spec.loader.exec_module(addon)
    bpy.context.view_layer.update()
    z=[p[2] for obj in scene.objects if 'part' in obj for p in obj.bound_box]
    low,high=min(z),max(z)
    ruler=bpy.data.objects.new('RF012B | Real Scale ruler',None)
    bpy.context.collection.objects.link(ruler)
    context=SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(
        target_distance=1.742,distance_unit='M')),active_object=None,selected_objects=[ruler])
    call=SimpleNamespace(first_point=Vector((0,0,low)),second_point=Vector((0,0,high)),
                         report=lambda _level,message:print(message,flush=True))
    assert addon.VIEW3D_OT_real_scale.scale_objects(call,context)
    assert abs((high-low)*ruler.matrix_world.to_scale().z-1.742)<.0001
    assert abs(high-low-1.742)<.007,(low,high)
    bpy.data.objects.remove(ruler,do_unlink=True)
    scene['Real Scale']=f'{high-low:.4f} m measured against 1.742 m in protective equipment'


def aim(obj,z):
    obj.rotation_euler=(Vector((0,0,z))-obj.location).to_track_quat('-Z','Y').to_euler()


bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
folder=Path('art/pedestrians/RF012B').resolve()
out=folder/'realism'
out.mkdir(exist_ok=True)
skin=material('Skin | warm beige complexion','b98566',.63,coat=.028)
shader=skin.node_tree.nodes['Principled BSDF'].inputs
shader['Subsurface Weight'].default_value=.075
shader['Subsurface Radius'].default_value=(.85,.46,.29)
shader['Subsurface Scale'].default_value=.007
portrait.build(folder/'concept',skin)
shirt,waist=wardrobe.build(folder/'pattern/rf012b.json',skin)
equipment.build(shirt,waist)
real_scale(scene)
rig=add_armature(bpy)
rig['Wardrobe']='GarmentCode rolled gray shirt, indigo utility trousers, and panelled brown leather work boots'
rig['Equipment']='Separate red hard hat, rounded spectacles, brown tool belt and pouches, chest tools and yellow meter'
rig['Weight audit']='45 Tailor joints including separate feet, normalized four-influence Handy Weight Edit layout'

scene.world=bpy.data.worlds.new('RF012B turnaround studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.29,.262,.227,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.72
for position,power,size,color in [
    ((-2.90,-3.76,3.53),471,3.5,(1,.95,.89)),((2.18,-3.29,2.74),322,2.75,(.92,.96,1)),
    ((1.44,2.74,3.18),505,3.11,(1,.936,.875)),((-2.24,1.65,2.36),143,2.37,(.94,.96,1)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    lamp=bpy.context.object
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,color
    aim(lamp,1.13)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003))
floor=bpy.context.object
floor.name='Warm studio cyclorama floor'
floor.data.materials.append(material('Studio | warm gray plaster','918178',.92))
bpy.ops.object.camera_add(location=(0,-6,.872))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=1.884
aim(camera,.872)
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=int(os.environ.get('RF012B_RENDER_THREADS','8'))
scene.cycles.samples=14
scene.cycles.use_denoising=True
scene.render.resolution_x,scene.render.resolution_y=(620,980)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.26
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF012B.blend'),compress=True)
stills=os.environ.get('RF012B_STILLS','portrait,front,side,reverse,back').split(',')
for name,x,y in [('portrait',0,-6),('front',0,-6),('side',6,0),('reverse',-6,0),('back',0,6)]:
    if name not in stills:
        continue
    if name=='portrait':
        camera.data.ortho_scale=.375
        z=1.557
        scene.render.resolution_x,scene.render.resolution_y=(788,940)
        scene.cycles.samples=22
    else:
        camera.data.ortho_scale=1.884
        z=.872
        scene.render.resolution_x,scene.render.resolution_y=(620,980)
        scene.cycles.samples=16
    camera.location=(x,y,z)
    aim(camera,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
