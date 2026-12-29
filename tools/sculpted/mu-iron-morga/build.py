"""Build and light Morga's original sculpt in Blender 5.3."""

import importlib.util
import os
from pathlib import Path
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
from mesh import material
import portrait
from rig import add_armature
import wardrobe


def check_scale(scene):
    path = Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec = importlib.util.spec_from_file_location('real_scale',path)
    addon = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(addon)
    ruler = bpy.data.objects.new('Morga Real Scale reference',None)
    bpy.context.collection.objects.link(ruler)
    low = min(p[2] for o in scene.objects if 'part' in o for p in o.bound_box)
    high = max(p[2] for o in scene.objects if 'part' in o for p in o.bound_box)
    call = SimpleNamespace(first_point=Vector((0,0,low)),second_point=Vector((0,0,high)),
                           report=lambda _level,message:print(message))
    context = SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(target_distance=1.88,
                              distance_unit='M')),active_object=None,selected_objects=[ruler])
    assert addon.VIEW3D_OT_real_scale.scale_objects(call,context)
    assert abs((high-low)*ruler.matrix_world.to_scale().z-1.88)<.0001
    assert abs(high-low-1.88)<.012,(high,low)
    bpy.data.objects.remove(ruler,do_unlink=True)
    scene['Real Scale']=f'{high-low:.4f} m sculpt, checked against 1.88 m'


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
folder = Path('art/pedestrians/MU-IRON-MORGA').resolve()
out = folder/'realism'
out.mkdir(exist_ok=True)

skin = material('Skin | porcelain rose complexion','bd8e77',.62,coat=.013)
skin_shader = skin.node_tree.nodes.get('Principled BSDF').inputs
skin_shader['Specular IOR Level'].default_value = .37
skin_shader['Subsurface Weight'].default_value = .067
skin_shader['Subsurface Radius'].default_value = (.81,.37,.23)
skin_shader['Subsurface Scale'].default_value = .011
bronze = material('Armor | pale patinated bronze','a78e79',.41,.72)
garnet = material('Stone | translucent oxblood garnet','721c27',.37,.17,.22)
portrait.build(skin,bronze,garnet)
wardrobe.build(folder/'pattern/cathedral-coat.json',skin,bronze,garnet)
check_scale(scene)
rig = add_armature(bpy)
rig['Wardrobe']='GarmentCode fitted bodice, six skirt gores, gathered sleeves and leather pants'
rig['Weight audit']='Handy Weight Edit four-influence and normalized weight review'

world = bpy.data.worlds.new('Warm gray studio')
world.use_nodes = True
scene.world = world
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.27,.241,.218,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .55


def aim(obj,height):
    obj.rotation_euler = (Vector((0,0,height))-obj.location).to_track_quat('-Z','Y').to_euler()


for position,power,size,color in [
    ((-2.33,-3.31,3.02),390,2.75,(1,.919,.832)),
    ((2.85,-2.71,2.05),210,2.3,(.825,.897,1)),
    ((.81,2.46,3.36),415,2.6,(1,.913,.888)),
    ((-.5,2.95,1.5),105,2.4,(.96,.85,.75)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    obj = bpy.context.object
    obj.data.energy,obj.data.size,obj.data.color=power,size,color
    aim(obj,1.04)

bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002))
floor = bpy.context.object
floor.name = 'Studio floor'
floor.data.materials.append(material('Studio | limestone backdrop','857768',.91))
bpy.ops.object.camera_add(location=(0,-6,.951))
camera = scene.camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1.989
aim(camera,.951)
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 8
scene.cycles.samples = 18
scene.cycles.use_denoising = True
scene.render.resolution_x = 620
scene.render.resolution_y = 1050
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-IRON-MORGA.blend'),compress=True)
if not os.environ.get('MORGA_SKIP_STILLS'):
    for name,x,y in [('front',0,-6),('side',6,0),('reverse',-6,0),('back',0,6),('portrait',-.55,-6)]:
        z = .951
        if name == 'portrait':
            scene.render.resolution_x,scene.render.resolution_y = 800,950
            scene.cycles.samples = 28
            camera.data.ortho_scale = .433
            z = 1.68
        camera.location = (x,y,z)
        aim(camera,z)
        scene.render.filepath = str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
