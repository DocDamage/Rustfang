"""Build Dove's editable Blender 5.3 source and render the studio views."""

import importlib.util
import json
import os
from pathlib import Path
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector

source=Path(__file__).resolve().parent
# Common centimetre-space surface and atlas topology helpers.
sys.path[:0]=[str(source),str(source.parent/'mu-iron-cairn')]
import anatomy
import pigment
import portrait
from rig import bind
import wardrobe


def collection(name,operation):
    objects=set(bpy.context.scene.objects)
    operation()
    group=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)
    for obj in sorted(set(bpy.context.scene.objects)-objects,key=lambda obj:obj.name):
        for previous in list(obj.users_collection):
            previous.objects.unlink(obj)
        group.objects.link(obj)


def measure(scene,arm):
    file=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec=importlib.util.spec_from_file_location('real_scale',file)
    addon=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(addon)
    bpy.context.view_layer.update()
    elevations=[(obj.matrix_world@Vector(point)).z for obj in scene.objects if 'part' in obj for point in obj.bound_box]
    floor,crown=min(elevations),max(elevations)
    ruler=bpy.data.objects.new('Dove | height ruler',None)
    scene.collection.objects.link(ruler)
    method=SimpleNamespace(first_point=Vector((0,0,floor)),second_point=Vector((0,0,crown)),
                           report=lambda _level,message: print(message,flush=True))
    context=SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(target_distance=1.86,distance_unit='M')),
                            active_object=None,selected_objects=[ruler])
    assert addon.VIEW3D_OT_real_scale.scale_objects(method,context)
    assert abs((crown-floor)*ruler.matrix_world.to_scale().z-1.86)<1e-5
    assert abs(crown-floor-1.86)<.007,(floor,crown)
    bpy.data.objects.remove(ruler,do_unlink=True)
    arm['Real Scale floor to crown (m)']=round(crown-floor,5)
    print(f'Real Scale: {crown-floor:.4f} m',flush=True)


def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()


def studio(scene,out):
    world=bpy.data.worlds.new('Warm taupe studio')
    world.use_nodes=True
    world.node_tree.nodes['Background'].inputs['Color'].default_value=(.36,.323,.283,1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value=.42
    scene.world=world
    for name,loc,power,size,hue in [
        ('Key softbox',(-2.35,-2.84,3.5),271,1.85,(1,.925,.865)),
        ('Bounce fill',(2.2,-2.6,2.34),69,2.3,(.96,.97,1)),
        ('Curl rim',(1.24,2.61,3.0),200,2.26,(1,.89,.78)),
        ('Rear bounce',(-2.5,2.71,1.64),157,1.94,(.92,.94,1)),
    ]:
        data=bpy.data.lights.new(name,'AREA')
        data.energy,data.size,data.color=power,size,hue
        light=bpy.data.objects.new(name,data)
        scene.collection.objects.link(light)
        light.location=loc
        aim(light,(0,0,1.17))
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.001))
    floor=bpy.context.object
    floor.name='Warm taupe sweep'
    matte=bpy.data.materials.new(floor.name)
    matte.diffuse_color=(.229,.191,.163,1)
    floor.data.materials.append(matte)
    bpy.ops.object.camera_add(location=(0,-5.4,.929))
    camera=bpy.context.object
    scene.camera=camera
    camera.data.type='ORTHO'
    camera.data.ortho_scale=2.012
    aim(camera,(0,0,.929))
    scene.render.engine='CYCLES'
    scene.cycles.samples=13
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=6
    scene.render.resolution_x=524
    scene.render.resolution_y=1024
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath=str(out/'front.png')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-VENOM-DOVE.blend'),compress=True)
    if os.environ.get('DOVE_SKIP_STILLS'):
        return
    views=[('front',0,-5.4),('portrait',.67,-5.4),('side',5.4,0),
           ('reverse',-5.4,0),('back',0,5.4),('three-quarter',3.0,-4.55)]
    if os.environ.get('DOVE_PREVIEW'):
        views=views[:2]
    for name,x,y in views:
        z=.929
        camera.data.ortho_scale=2.012
        scene.render.resolution_x,scene.render.resolution_y=524,1024
        scene.cycles.samples=13
        if name=='portrait':
            z=1.657
            camera.data.ortho_scale=.56
            scene.render.resolution_x,scene.render.resolution_y=704,781
            scene.cycles.samples=19
        camera.location=(x,y,z)
        aim(camera,(0,0,z))
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
folder=Path('art/pedestrians/MU-VENOM-DOVE').resolve()
for name in ('realism','game'):
    (folder/name).mkdir(exist_ok=True)
fit=json.loads((folder/'pattern/wardrobe.json').read_text(encoding='utf-8'))['fit']
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
scene['Reference']='Dove, Velvet Venom. Four-view live-action concept under concept/live-action.png.'
scene['Wardrobe']='GarmentCode cuts for a plunge halter, fitted split flares, ruched boots and bias-wrap headband.'
materials=pigment.atlas(folder/'game')
collection('01 · Dove anatomical sculpt',lambda:anatomy.build(materials))
collection('02 · Facial planes, wet eyes and cartilage',lambda:portrait.skull(materials))
collection('03 · Layered honey-blonde curl groom and leopard wrap',lambda:(portrait.curls(materials),portrait.band(materials)))
collection('04 · Fitted leopard stagewear and gold hardware',lambda:wardrobe.build(fit,materials))
hair=[obj for obj in scene.objects if obj.get('part')=='hair']
top=max(v.co.z for obj in hair for v in obj.data.vertices)
for obj in hair:
    for v in obj.data.vertices:
        if v.co.z>1.81:
            v.co.z=1.81+(v.co.z-1.81)*(1.86022-1.81)/(top-1.81)
armature=bind()
measure(scene,armature)
studio(scene,folder/'realism')

