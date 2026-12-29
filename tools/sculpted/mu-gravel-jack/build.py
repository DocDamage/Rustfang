"""Build and light Gravel Jack's original Blender 5.3 sculpt."""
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

mesh.SOLE=870
mesh.SCALE=1.90/859
from mesh import material
import portrait
import wardrobe
from rig import add_armature


def scale_object(scene):
    addon_path=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec=spec_from_file_location('real_scale',addon_path)
    addon=module_from_spec(spec)
    spec.loader.exec_module(addon)
    ruler=bpy.data.objects.new('Gravel Jack | Real Scale check',None)
    bpy.context.collection.objects.link(ruler)
    points=[p[2] for obj in scene.objects if 'part' in obj for p in obj.bound_box]
    low,high=min(points),max(points)
    context=SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(
        target_distance=1.90,distance_unit='M')),active_object=None,selected_objects=[ruler])
    call=SimpleNamespace(first_point=Vector((0,0,low)),second_point=Vector((0,0,high)),
                         report=lambda _level,message: print(message,flush=True))
    assert addon.VIEW3D_OT_real_scale.scale_objects(call,context)
    assert abs((high-low)*ruler.matrix_world.to_scale().z-1.90)<.0001
    assert abs(high-low-1.90)<.006,(low,high)
    bpy.data.objects.remove(ruler,do_unlink=True)
    scene['Real Scale']=f'{high-low:.4f} m measured against 1.90 m'


def aim(obj,z):
    obj.rotation_euler=(Vector((0,0,z))-obj.location).to_track_quat('-Z','Y').to_euler()


bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
folder=Path('art/pedestrians/MU-GRAVEL-JACK').resolve()
out=folder/'realism'
out.mkdir(exist_ok=True)
skin=material('Skin | ruddy sun-worn complexion','b37354',.63,coat=.028)
shader=skin.node_tree.nodes.get('Principled BSDF').inputs
shader['Subsurface Weight'].default_value=.072
shader['Subsurface Radius'].default_value=(.86,.47,.29)
shader['Subsurface Scale'].default_value=.008
portrait.build(skin,out)
wardrobe.build(folder/'pattern/gravel-jack.json',folder/'concept/live-action.png',skin)
scale_object(scene)
rig=add_armature(bpy)
rig['Wardrobe']='GarmentCode open racing shirt, short sleeves, rib knit, cargo denim and leather work boots'
rig['Weight audit']='Handy Weight Edit normalized weights and no more than four influences'

scene.world=bpy.data.worlds.new('Gravel Jack studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.28,.244,.207,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.62
for position,power,size,color in [
    ((-2.9,-3.8,3.62),451,3.50,(1,.936,.852)),
    ((2.55,-3.34,2.75),300,2.75,(.91,.94,1)),
    ((1.13,2.72,3.64),482,2.60,(1,.939,.862)),
    ((-2.72,1.05,2.29),144,2.45,(.89,.94,1)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    lamp=bpy.context.object
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,color
    aim(lamp,1.22)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003))
floor=bpy.context.object
floor.name='Warm studio floor'
floor.data.materials.append(material('Studio | warm plaster','92796b',.88))
bpy.ops.object.camera_add(location=(0,-6,.923))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=2.00
aim(camera,.923)

scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=int(os.environ.get('GRAVEL_RENDER_THREADS','6'))
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.resolution_x,scene.render.resolution_y=(600,980)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.32
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-GRAVEL-JACK.blend'),compress=True)
stills=os.environ.get('GRAVEL_STILLS','portrait,front,side,reverse,back').split(',')
for name,x,y in [('portrait',0,-6),('front',0,-6),('side',6,0),('reverse',-6,0),('back',0,6)]:
    if name not in stills:
        continue
    if name=='portrait':
        camera.data.ortho_scale=.50
        z=1.69
        scene.render.resolution_x,scene.render.resolution_y=(760,940)
        scene.cycles.samples=20
    else:
        camera.data.ortho_scale=2.00
        z=.923
        scene.render.resolution_x,scene.render.resolution_y=(600,980)
        scene.cycles.samples=12
    camera.location=(x,y,z)
    aim(camera,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
