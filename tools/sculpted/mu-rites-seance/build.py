"""Build the original Séance sculpt and turnarounds in Blender 5.3."""

from pathlib import Path
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
from mesh import material
from rig import add_armature
import equipment
import headgear
import wardrobe


def materials():
    names = {
        'canvas': ('Faded black cotton duck','2b2a27',.88,0,0),
        'seam': ('Double-fold duck','312e29',.82,0,0),
        'stitch': ('Aged camel binder thread','897457',.85,0,0),
        'tape': ('Scuffed flax reflective tape','b9a88a',.67,.03,.03),
        'strap': ('Carbon leather on woven cotton','443b32',.78,0,.06),
        'black': ('Charcoal rubber and knit backing','232321',.8,0,0),
        'brass': ('Oxidized cartridge brass','876645',.46,.65,.08),
        'bronze': ('Oxidized bronze in recesses','614a35',.63,.44,0),
        'gold': ('Polished brass edges','aa875b',.38,.70,.15),
        'hair': ('Dark umber locs','2c231c',.78,0,0),
        'hairWarm': ('Sun-warmed loc fibers','382a20',.8,0,0),
        'skin': ('Burnt sienna skin','845035',.59,0,.02),
        'nail': ('Brown nails','a56f52',.49,0,.06),
        'crease': ('Finger folds','70422c',.73,0,0),
        'mask': ('Cast distressed leather respirator','38342b',.59,0,.06),
        'glass': ('Laminated phosphor-green glass','839f24',.24,0,.29),
        'olive': ('Olive enamel and gasket','566825',.5,.1,.1),
        'cord': ('Olive signal cable','78852d',.63,0,.15),
        'leather': ('Creased boot leather','302c27',.66,0,.078),
        'rubber': ('Molded charcoal tread','302e29',.79,0,.01),
    }
    m = {key: material(name, hex_colour, rough, metal, coat)
         for key,(name,hex_colour,rough,metal,coat) in names.items()}
    for key, scale, depth, strength in [('canvas',520,.00019,.37),('seam',430,.00017,.34),
                                         ('tape',640,.00024,.35),('leather',265,.00022,.34),
                                         ('mask',325,.00026,.33),('brass',490,.00009,.19),
                                         ('skin',450,.00012,.19),('rubber',440,.00015,.31)]:
        nodes = m[key].node_tree.nodes
        links = m[key].node_tree.links
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = scale
        noise.inputs['Detail'].default_value = 2.8
        tex = nodes.new('ShaderNodeTexCoord')
        links.new(tex.outputs['Object'], noise.inputs['Vector'])
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = strength
        bump.inputs['Distance'].default_value = depth
        links.new(noise.outputs['Fac'],bump.inputs['Height'])
        links.new(bump.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
    return m


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
folder = Path('art/pedestrians/MU-RITES-SEANCE').resolve()
out = folder/'realism'
out.mkdir(exist_ok=True)
m = materials()
wardrobe.build(folder/'pattern/coverall.json',m)
headgear.build(m)
equipment.build(m)
for obj in scene.objects:
    if obj.get('emissiveLens'):
        nodes = obj.active_material.node_tree.nodes
        links = obj.active_material.node_tree.links
        bsdf = nodes['Principled BSDF']
        links.new(next(node for node in nodes if node.type=='VERTEX_COLOR').outputs['Color'], bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = .86
add_armature(bpy)
scene['Wardrobe'] = 'GarmentCode coverall, hood and bellows pockets. See pattern/coverall.json'
scene['Turnaround'] = 'concept/live-action.png'

world = bpy.data.worlds.new('Neutral mushroom studio')
world.use_nodes = True
scene.world = world
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.30,.25,.22,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .51


def aim(obj, height):
    obj.rotation_euler = (Vector((0,0,height))-obj.location).to_track_quat('-Z','Y').to_euler()


for position,power,size,colour in [
    ((-2.05,-3.1,3.25),330,2.85,(1,.92,.84)),
    ((2.7,-2,2.8),170,2.6,(.91,.94,1)),
    ((1.8,2.55,3.18),390,2.55,(1,.95,.86)),
    ((-1.1,2.85,2.08),137,2.06,(1,.88,.76)),
]:
    bpy.ops.object.light_add(type='AREA',location=position)
    lamp=bpy.context.object
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,colour
    aim(lamp,1)

bpy.ops.mesh.primitive_plane_add(size=20,location=(0,0,-.0024))
floor=bpy.context.object
floor.name='Neutral seamless studio floor'
floor.data.materials.append(material('Warm limestone cyclorama','938779',.88))
bpy.ops.object.camera_add(location=(0,-5.9,.94))
camera=scene.camera=bpy.context.object
camera.data.type='ORTHO'
camera.data.ortho_scale=1.95
aim(camera,.94)
scene.render.engine='CYCLES'
scene.render.threads_mode='FIXED'
scene.render.threads=6
scene.cycles.samples=18
scene.cycles.use_denoising=True
scene.render.resolution_x=480
scene.render.resolution_y=980
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-RITES-SEANCE.blend'),compress=True)
if not os.environ.get('SEANCE_SKIP_STILLS'):
    if os.environ.get('SEANCE_DRAFT'):
        scene.render.resolution_percentage=56
        scene.cycles.samples=8
    for name,x,y in [('front',0,-5.9),('side',5.9,0),('reverse',-5.9,0),('back',0,5.9),
                     ('portrait',.8,-5.9)]:
        z=.925
        if name=='portrait':
            scene.render.resolution_x,scene.render.resolution_y=720,800
            camera.data.ortho_scale=.49
            z=1.584
        camera.location=(x,y,z)
        aim(camera,z)
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)

