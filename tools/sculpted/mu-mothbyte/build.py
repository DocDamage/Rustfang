"""Assemble the editable Blender 5.3 sculpt and make the studio turnarounds."""
import importlib.util
import json
import os
from pathlib import Path
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector

source=Path(__file__).resolve().parent
# The generic centimetre mesh operations do not carry character geometry.
sys.path[:0]=[str(source),str(source.parent/'mu-iron-cairn')]
import anatomy
import groom
import pigment
from rig import bind
import wardrobe


def collection(name,operation):
    previous=set(bpy.context.scene.objects)
    operation()
    group=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)
    for obj in sorted(set(bpy.context.scene.objects)-previous,key=lambda obj:obj.name):
        for old in list(obj.users_collection):
            old.objects.unlink(obj)
        group.objects.link(obj)


def height(scene,arm):
    addon_file=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec=importlib.util.spec_from_file_location('real_scale',addon_file)
    addon=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(addon)
    bpy.context.view_layer.update()
    elevations=[(obj.matrix_world@Vector(point)).z for obj in scene.objects if 'part' in obj for point in obj.bound_box]
    floor,crown=min(elevations),max(elevations)
    method=SimpleNamespace(first_point=Vector((0,0,floor)),second_point=Vector((0,0,crown)),
                           report=lambda _level,message: print(message,flush=True))
    context=SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(target_distance=1.775,distance_unit='M')),
                            active_object=arm,selected_objects=[arm])
    assert addon.VIEW3D_OT_real_scale.scale_objects(method,context)
    measured=(crown-floor)*arm.matrix_world.to_scale().z
    assert abs(measured-1.775)<1e-5
    arm['Real Scale floor to crown (m)']=round(measured,5)
    print(f'Real Scale: {measured:.4f} m',flush=True)


def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()


def studio(scene,out):
    world=bpy.data.worlds.new('Neutral studio sweep')
    world.use_nodes=True
    node=world.node_tree.nodes['Background']
    node.inputs['Color'].default_value=(.36,.33,.31,1)
    node.inputs['Strength'].default_value=.44
    scene.world=world
    for name,where,power,size,tone in [
        ('Front key',(-2.2,-2.97,3.14),280,1.93,(1,.934,.87)),
        ('Large bounce',(2.21,-2.49,2.14),117,2.51,(.95,.97,1)),
        ('Cool foil edge',(1.43,2.51,2.5),241,2.21,(1,.927,.86)),
        ('Back softbox',(-2.45,2.64,1.73),175,2.13,(.94,.95,1)),
    ]:
        light=bpy.data.lights.new(name,'AREA')
        light.energy,light.size,light.color=power,size,tone
        obj=bpy.data.objects.new(name,light)
        obj.location=where
        scene.collection.objects.link(obj)
        aim(obj,(0,0,1.15))
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.0007))
    plane=bpy.context.object
    plane.name='Warm gray cyclorama'
    matte=bpy.data.materials.new(plane.name)
    matte.diffuse_color=(.245,.213,.195,1)
    plane.data.materials.append(matte)
    bpy.ops.object.camera_add(location=(0,-5.4,.9))
    camera=bpy.context.object
    scene.camera=camera
    camera.data.type='ORTHO'
    camera.data.ortho_scale=1.94
    aim(camera,(0,0,.9))
    scene.render.engine='CYCLES'
    scene.cycles.samples=15
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=6
    scene.render.resolution_x,scene.render.resolution_y=524,1024
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=-.18
    scene.render.filepath=str(out/'front.png')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-MOTHBYTE.blend'),compress=True)
    sequence=[('front',0,-5.35),('portrait',0,-5.40),('side',5.35,0),
              ('reverse',-5.35,0),('back',0,5.35),('three-quarter',3.0,-4.47)]
    if os.environ.get('MOTH_PREVIEW'):
        sequence=sequence[:2]
    for name,x,y in sequence:
        z=1.608 if name=='portrait' else .90
        camera.data.ortho_scale=.38 if name=='portrait' else 1.94
        scene.render.resolution_x,scene.render.resolution_y=(704,781) if name=='portrait' else (524,1024)
        scene.cycles.samples=23 if name=='portrait' else 15
        camera.location=(x,y,z)
        aim(camera,(0,0,z))
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
folder=Path('art/pedestrians/MU-MOTHBYTE').resolve()
for name in ('realism','game'):
    (folder/name).mkdir(exist_ok=True)
fit=json.loads((folder/'pattern/wardrobe.json').read_text(encoding='utf-8'))['fit']
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
scene['Reference']='Mothbyte | solo illustrated turnaround and concept/live-action.png'
scene['Wardrobe']='GarmentCode drafts for the baffled jacket, layered skirt, dance tights, and legwarmers.'
materials=pigment.atlas(folder/'game')
collection('01 | Mothbyte anatomical sculpt',lambda:anatomy.body(materials))
collection('02 | Facial planes, lids and jaw',lambda:anatomy.face(materials))
collection('03 | Center part, double buns and mint wisps',lambda:groom.build(materials))
collection('04 | Baffled foil, layered skirt and independent traction shoes',lambda:wardrobe.build(fit,materials))
objects=[obj for obj in scene.objects if obj.get('part')=='hair']
high=max(v.co.z for obj in objects for v in obj.data.vertices)
for obj in objects:
    for v in obj.data.vertices:
        if v.co.z>1.722:
            v.co.z=1.722+(v.co.z-1.722)*(1.775-1.722)/(high-1.722)
arm=bind()
height(scene,arm)
studio(scene,folder/'realism')

