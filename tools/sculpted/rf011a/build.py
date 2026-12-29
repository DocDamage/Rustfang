"""Build RF011A's original sculpt, workwear and PPE in Blender 5.3."""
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

mesh.SOLE=880
mesh.SCALE=1.704/856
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
    ruler=bpy.data.objects.new('RF011A | Real Scale ruler',None)
    bpy.context.collection.objects.link(ruler)
    context=SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(
        target_distance=1.704,distance_unit='M')),active_object=None,selected_objects=[ruler])
    call=SimpleNamespace(first_point=Vector((0,0,low)),second_point=Vector((0,0,high)),
                         report=lambda _level,message:print(message,flush=True))
    assert addon.VIEW3D_OT_real_scale.scale_objects(call,context)
    assert abs((high-low)*ruler.matrix_world.to_scale().z-1.704)<.0001
    assert abs(high-low-1.704)<.007,(low,high)
    bpy.data.objects.remove(ruler,do_unlink=True)
    scene['Real Scale']=f'{high-low:.4f} m measured against 1.704 m in protective equipment'


def aim(obj,z):
    obj.rotation_euler=(Vector((0,0,z))-obj.location).to_track_quat('-Z','Y').to_euler()


bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
folder=Path('art/pedestrians/RF011A').resolve()
out=folder/'realism'
out.mkdir(exist_ok=True)
skin=material('Skin | mature tawny olive complexion','ac7256',.66,coat=.034)
shader=skin.node_tree.nodes['Principled BSDF'].inputs
shader['Subsurface Weight'].default_value=.075
shader['Subsurface Radius'].default_value=(.85,.46,.29)
shader['Subsurface Scale'].default_value=.007
portrait.build(folder/'concept',skin)
torso=wardrobe.build(folder/'pattern/rf011a.json')
equipment.build(torso)
real_scale(scene)
rig=add_armature(bpy)
rig['Wardrobe']='GarmentCode orange coverall with collapsible hood, elbow/shin/back reflectors, reinforced knees and cargo pockets'
rig['Equipment']='Separate helmet, lamp, hoop earrings, nylon harness, blackened hardware and attached personal gas meter'
rig['Weight audit']='45 Tailor joints including separate feet, normalized four-influence Handy Weight Edit layout'

scene.world=bpy.data.worlds.new('RF011A turnaround studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.29,.262,.227,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.72
for position,power,size,color in [
    ((-2.75,-3.65,3.44),490,3.5,(1,.94,.86)),((2.23,-3.31,2.7),314,2.63,(.91,.95,1)),
    ((1.22,2.87,3.13),516,3.15,(1,.931,.851)),((-2.11,1.62,2.31),155,2.29,(.93,.96,1)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    lamp=bpy.context.object
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,color
    aim(lamp,1.13)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003))
floor=bpy.context.object
floor.name='Warm studio cyclorama floor'
floor.data.materials.append(material('Studio | warm gray plaster','918178',.92))
bpy.ops.object.camera_add(location=(0,-6,.852))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=1.83
aim(camera,.852)
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=int(os.environ.get('RF011A_RENDER_THREADS','5'))
scene.cycles.samples=14
scene.cycles.use_denoising=True
scene.render.resolution_x,scene.render.resolution_y=(620,980)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.26
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF011A.blend'),compress=True)
stills=os.environ.get('RF011A_STILLS','portrait,front,side,reverse,back').split(',')
for name,x,y in [('portrait',0,-6),('front',0,-6),('side',6,0),('reverse',-6,0),('back',0,6)]:
    if name not in stills:
        continue
    if name=='portrait':
        camera.data.ortho_scale=.388
        z=1.523
        scene.render.resolution_x,scene.render.resolution_y=(788,940)
        scene.cycles.samples=22
    else:
        camera.data.ortho_scale=1.83
        z=.852
        scene.render.resolution_x,scene.render.resolution_y=(620,980)
        scene.cycles.samples=16
    camera.location=(x,y,z)
    aim(camera,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
