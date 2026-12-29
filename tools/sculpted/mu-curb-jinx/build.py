"""Build the editable Jinx sculpt and its five studio views in Blender 5.3."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0,str(Path(__file__).parent))
from mesh import AROUND, armature, ellipsoid, grid, material, paint, piece, pigment, ring, stitch
from portrait import face, groom, path_at, reference_sampler
from rig import FINGERS, hand_points, ramp
from studio import studio
from wardrobe import band, belt_and_chain, buckle, cargo, folded_jersey, shoes

ROOT = Path('art/pedestrians/MU-CURB-JINX').resolve()
OUT = ROOT/'realism'
OUT.mkdir(exist_ok=True, parents=True)
draft = json.loads((ROOT/'pattern/uniform.json').read_text())
assert len(draft['pattern']['panels']) == 19 and draft['pattern']['stitches']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
scene['Sculpt input'] = 'Jinx four-view live-action turnaround with independent sculpt landmarks and panel sections'
sample = reference_sampler(ROOT/'concept/live-action.png')


def cloth(name, color, roughness, grain, coat=0):
    fabric = material(name,color,roughness,coat=coat)
    tree = fabric.node_tree
    texture = tree.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value = grain
    texture.inputs['Roughness'].default_value = .70
    source = tree.nodes.new('ShaderNodeTexCoord')
    tree.links.new(source.outputs['Object'],texture.inputs['Vector'])
    bump = tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .22
    bump.inputs['Distance'].default_value = .0011
    tree.links.new(texture.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs['Normal'],tree.nodes.get('Principled BSDF').inputs['Normal'])
    return fabric


m = {
    'skin': material('Golden olive complexion','c59570',.54,finish=191,coat=.045),
    'nail': material('Natural pink fingernail','bc8c77',.46,finish=174,coat=.14),
    'gold': cloth('Road yellow jersey technical knit','d7a20f',.75,275),
    'black': cloth('Charcoal rib and black belt leather','2c272a',.72,197,.06),
    'denim': cloth('Stone-washed charcoal cargo twill','383437',.87,311),
    'pad': cloth('Burnished molded elbow plastic','3b3535',.51,230,.09),
    'thread': cloth('Weathered grey top stitching','84776a',.75,176),
    'rubber': cloth('Natural ivory skate rubber and laces','c9c0ad',.85,278),
    'silver': material('Burnished brushed steel','bcb5ad',.36,.79,coat=.08),
    'stud': material('Faded nickel hardware','98897b',.45,.67),
    'dark': material('Oxidized pull and eyelet metal','4c4546',.54,.71),
}
m['skin'].node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value = .062


def body():
    torso = [(125,0,-4,15.8,19),(138,0,-7,18.9,20.8),(149,0,-8,22.1,23),
             (158,0,-9,31,26),(169,0,-11,57,31),(180,0,-11,69,35),
             (197,0,-10,67,41),(215,0,-8,63,47),(240,0,-7,57,39),
             (267,0,-11,50,34),(283,0,-12,46,32),(298,0,-12,46,31),
             (314,0,-14,50,34),(334,0,-13,55,35),(354,0,-14,61,40)]
    points = ring(torso,107,112)
    x,d,y = np.moveaxis(points,-1,0)
    hidden = ramp(y,156,181)*ramp(y,269,246)
    points[...,0] *= 1-.12*hidden
    points[...,1] = -10+(d+10)*(1-.22*hidden)
    front = ramp(d,-1,21)
    spine = ramp(d,-16,-38)
    points[...,1] += front*(2.2*np.exp(-((abs(x)-12)/9)**2-((y-284)/18)**2)
                           +3*np.exp(-((abs(x)-25)/18)**2-((y-167)/5)**2)
                           -3.5*np.exp(-(x/4)**2-((y-310)/4.3)**2))
    points[...,1] += spine*(1.25*np.exp(-(x/4.5)**2-((y-297)/39)**2))
    ob = grid('Sculpted midriff and collarbones','torso',points,m['skin'],True,True)
    noise = (1+.028*np.sin(.39*x+.92*d+.65*y))[...,None]
    well = (front*.73*np.exp(-(x/2.55)**2-((y-310.3)/2.7)**2))[...,None]
    paint(ob,pigment(m['skin'])*noise*(1-well)+well*[.120,.056,.035],'skin')
    for sign in (-1,1):
        palm = [(382,110,3,8.0,9.9),(399,111,4,8.13,8.9),
                (412,112,5,9.3,9.3),(423,113,6,11.4,9.4),(437,114,5,9.1,7.8),(444,112,7,5.1,4.4)]
        piece('Sculpted wrist and palm','arm',palm,m['skin'],33,37,sign)
        for j,digit in enumerate(FINGERS):
            path = path_at(hand_points(sign,digit),23)
            t = np.linspace(0,1,len(path))
            width = np.interp(t,[0,.22,.39,.65,.87,1],[3.49,3.08,2.88,2.81,2.34,.49])*(1-.04*j)
            stitch('Articulated '+digit,digit,path,width,m['skin'],11)
            ellipsoid('Short natural nail',digit,path[-5]+[sign*1.35,.85,.5],(1.38,.84,1.91),m['nail'],13)


def choker():
    ob, points = piece('Black leather buckle choker','choker',
                       [(142,0,-7,20.3,23.4),(147,0,-7,21.9,24),(153,0,-8,22.9,25.0)],m['black'],21,82)
    for row in (3,17):
        band('Choker finished edge','choker',points[row],.70,m['dark'])
    buckle('choker',(0,17.8,148),11.2,8.2,m)
    buckle('jersey',(0,25.8,160.2),10.6,8.4,m)


body()
folded_jersey(draft['fit'],m)
cargo(draft['fit'],m)
belt_and_chain(draft['fit'],m)
shoes(m)
choker()
profile = face(m['skin'],m['silver'],sample)
groom(profile,m['black'])
rig = armature()
rig['Wardrobe'] = 'GarmentCode raglan jersey, oversized cargo denim, cobalt inserts and bellows pockets'
rig['Nominal height in meters'] = 1.78
rig['Reference'] = 'Four individual views from concept/live-action.png'
studio(scene,OUT)
