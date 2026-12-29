"""Build and light Raven's fitted character in Blender 5.3."""
import importlib.util
import os
from pathlib import Path
import sys
from types import SimpleNamespace

import bpy
from mathutils import Vector

source = Path(__file__).resolve().parent
sys.path.insert(0, str(source))
sys.path.append(str(source.parent/'mu-sugar-kip'))
import mesh

mesh.SOLE = 864
mesh.SCALE = 1.86/856
from mesh import material
from rig import add_armature
import portrait
import wardrobe


def check_scale(scene):
    plugin = Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/real_scale/__init__.py'
    spec = importlib.util.spec_from_file_location('real_scale', plugin)
    addon = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(addon)
    ruler = bpy.data.objects.new('Raven Real Scale reference', None)
    bpy.context.collection.objects.link(ruler)
    low = min(p[2] for obj in scene.objects if 'part' in obj for p in obj.bound_box)
    high = max(p[2] for obj in scene.objects if 'part' in obj for p in obj.bound_box)
    ruler['unit'] = 'meters'
    scale_context = SimpleNamespace(scene=SimpleNamespace(scale_reference=SimpleNamespace(
        target_distance=1.86, distance_unit='M')), active_object=None, selected_objects=[ruler])
    call = SimpleNamespace(first_point=Vector((0, 0, low)), second_point=Vector((0, 0, high)),
                           report=lambda _level, message: print(message, flush=True))
    assert addon.VIEW3D_OT_real_scale.scale_objects(call, scale_context)
    assert abs((high-low)*ruler.matrix_world.to_scale().z-1.86)<.0001
    assert abs(high-low-1.86)<.017, (high,low)
    bpy.data.objects.remove(ruler, do_unlink=True)
    scene['Real Scale'] = f'{high-low:.4f} m, checked against 1.86 m'


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
folder = Path('art/pedestrians/MU-VENOM-RAVEN').resolve()
out = folder/'realism'
out.mkdir(exist_ok=True)
skin = material('Skin | warm olive copper', 'ad795d', .59, coat=.021)
shader = skin.node_tree.nodes.get('Principled BSDF').inputs
shader['Specular IOR Level'].default_value = .33
shader['Subsurface Weight'].default_value = .084
shader['Subsurface Radius'].default_value = (.90,.41,.25)
shader['Subsurface Scale'].default_value = .009
gold = material('Metal | worn warm gold', 'd7a964', .38, .81, .06)
portrait.build(skin, gold, folder/'concept')
wardrobe.build(folder/'pattern/raven.json', skin, gold)
check_scale(scene)
rig = add_armature(bpy)
rig['Wardrobe'] = 'GarmentCode notched lapel jacket, lamé bustier, embossed slim trousers and western boot shaft'
rig['Weight audit'] = 'Handy Weight Edit four-influence and normalized weight review'

scene.world = bpy.data.worlds.new('Warm gray studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.31,.271,.245,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .53


def aim(obj, height):
    obj.rotation_euler = (Vector((0,0,height))-obj.location).to_track_quat('-Z','Y').to_euler()


for position,power,size,color in [
    ((-2.95,-3.55,3.9),435,3.2,(1,.917,.844)),
    ((2.9,-3.15,2.21),290,2.6,(.86,.923,1)),
    ((1.15,2.45,3.7),505,2.42,(1,.914,.892)),
    ((-2.4,1.58,1.84),118,2.7,(.92,.84,.92)),
]:
    bpy.ops.object.light_add(type='AREA', location=position)
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.size, lamp.data.color = power, size, color
    aim(lamp, 1.16)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-.002))
floor=bpy.context.object
floor.name='Warm gray sweep'
floor.data.materials.append(material('Studio | clay', '8b7b73', .88))
bpy.ops.object.camera_add(location=(0,-6,.935))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=1.978
aim(camera,.935)

scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=6
scene.cycles.samples=16
scene.cycles.use_denoising=True
scene.render.resolution_x,scene.render.resolution_y = (620,1000)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-VENOM-RAVEN.blend'),compress=True)
if not os.environ.get('RAVEN_SKIP_STILLS'):
    for name,x,y in [('portrait',-.21,-6),('front',0,-6),('side',6,0),('reverse',-6,0),('back',0,6)]:
        if name=='portrait':
            camera.data.ortho_scale=.46
            z=1.673
            scene.render.resolution_x,scene.render.resolution_y=(780,930)
            scene.cycles.samples=24
        else:
            camera.data.ortho_scale=1.978
            z=.935
            scene.render.resolution_x,scene.render.resolution_y=(620,1000)
            scene.cycles.samples=16
        camera.location=(x,y,z)
        aim(camera,z)
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)

