"""Author Cairn's Blender 5.3 source, pack its surfaces, and render studio views."""

import importlib.util
import json
import os
from pathlib import Path
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
import anatomy
import pigment
import portrait
from rig import rig
import wardrobe


def collection(name, operation):
    before = set(bpy.context.scene.objects)
    operation()
    group = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)
    for obj in sorted(set(bpy.context.scene.objects)-before,key=lambda obj:obj.name):
        for previous in list(obj.users_collection):
            previous.objects.unlink(obj)
        group.objects.link(obj)


def measure(scene, armature):
    root = Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec = importlib.util.spec_from_file_location('real_scale',root)
    addon = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(addon)
    bpy.context.view_layer.update()
    elevations = [(obj.matrix_world@Vector(point)).z for obj in scene.objects if 'part' in obj for point in obj.bound_box]
    floor,crown = min(elevations),max(elevations)
    ruler = bpy.data.objects.new('Cairn height calibration',None)
    scene.collection.objects.link(ruler)
    method = SimpleNamespace(first_point=Vector((0,0,floor)), second_point=Vector((0,0,crown)),
                             report=lambda _level,message: print(message,flush=True))
    context = SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(target_distance=1.96,distance_unit='M')),
                              active_object=None,selected_objects=[ruler])
    assert addon.VIEW3D_OT_real_scale.scale_objects(method,context)
    assert abs((crown-floor)*ruler.matrix_world.to_scale().z-1.96)<1e-5
    assert abs(crown-floor-1.96)<.003, (floor,crown)
    bpy.data.objects.remove(ruler,do_unlink=True)
    armature['Real Scale crown-to-floor (m)'] = round(crown-floor,5)
    print(f'Real Scale: {crown-floor:.4f} m',flush=True)


def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()


def studio(scene,out):
    world=bpy.data.worlds.new('Neutral warm sweep')
    world.use_nodes=True
    world.node_tree.nodes['Background'].inputs['Color'].default_value=(.36,.319,.286,1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value=.66
    scene.world=world
    for name,loc,power,size,hue in [
        ('Key softbox',(-2.5,-3.3,3.77),325,2.85,(1,.918,.852)),
        ('Bounce fill',(2.6,-2.6,2.39),195,2.46,(.897,.94,1)),
        ('Rim softbox',(1.5,2.3,3.34),301,2.15,(1,.921,.819)),
        ('Back ribbon',(-2.3,2.5,1.73),131,2.27,(.86,.93,1)),
    ]:
        data=bpy.data.lights.new(name,'AREA')
        data.energy,data.size,data.color=power,size,hue
        ob=bpy.data.objects.new(name,data)
        scene.collection.objects.link(ob)
        ob.location=loc
        aim(ob,(0,0,1.14))
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.001))
    floor=bpy.context.object
    floor.name='Warm gray studio sweep'
    matte=bpy.data.materials.new(floor.name)
    matte.diffuse_color=(.232,.209,.197,1)
    floor.data.materials.append(matte)
    bpy.ops.object.camera_add(location=(0,-5.9,.977))
    camera=bpy.context.object
    scene.camera=camera
    camera.data.type='ORTHO'
    camera.data.ortho_scale=2.083
    aim(camera,(0,0,.977))
    scene.render.engine='CYCLES'
    scene.cycles.samples=14
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=5
    scene.render.resolution_x=524
    scene.render.resolution_y=1024
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath=str(out/'front.png')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-IRON-CAIRN.blend'),compress=True)
    if os.environ.get('CAIRN_SKIP_STILLS'):
        return
    for name,x,y in [('front',0,-5.9),('side',5.9,0),('reverse',-5.9,0),('back',0,5.9),
                      ('three-quarter',3.01,-5.14),('portrait',1.44,-5.9)]:
        z=.977
        if name=='portrait':
            z=1.715
            camera.data.ortho_scale=.605
            scene.render.resolution_x,scene.render.resolution_y=747,816
            scene.cycles.samples=22
        camera.location=(x,y,z)
        aim(camera,(0,0,z))
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
folder=Path('art/pedestrians/MU-IRON-CAIRN').resolve()
for name in ('realism','game'):
    (folder/name).mkdir(exist_ok=True)
draft=json.loads((folder/'pattern/wardrobe.json').read_text(encoding='utf-8'))
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
scene['Reference']='Cairn, Iron Vesper. Four-view live-action turnaround, concept/live-action.png.'
scene['Wardrobe']='GarmentCode cut plans. Box-pleat and underlap kilts, trousers, chain backing, leather falls and wraps.'
materials=pigment.atlas(folder/'game')
collection('01 · Individual anatomy',lambda: anatomy.build(materials))
collection('02 · Shaven scalp and portrait',lambda: portrait.skull(materials))
collection('03 · Groom, plaits and chased bands',lambda: portrait.beard(materials))
collection('04 · Fitted metal and GarmentCode wardrobe',lambda: wardrobe.build(draft['fit'],materials))
for obj in scene.objects:
    if obj.get('part')=='head':
        for vertex in obj.data.vertices:
            vertex.co.x *= 1.074
armature=rig()
measure(scene,armature)
studio(scene,folder/'realism')
