"""Build the individually fitted Static sculpt from the supplied four-view plate."""
import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0,str(Path(__file__).parent))
from mesh import AROUND, armature, ellipsoid, grid, material, paint, piece, pigment, ring, smooth_profile, stitch
from portrait import make_portrait, reference_sampler
from rig import FINGERS, hand_points, ramp
from studio import studio
from wardrobe import jeans, boots, wrap, moto

ROOT = Path('art/pedestrians/MU-RITES-STATIC').resolve()
OUT = ROOT/'realism'
OUT.mkdir(parents=True,exist_ok=True)
draft = json.loads((ROOT/'pattern/uniform.json').read_text())
fit = draft['fit']
assert len(draft['pattern']['panels']) == 17 and draft['pattern']['stitches']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
sample = reference_sampler(ROOT/'concept/live-action.png')


def cloth(name, color, roughness, finish=112, coat=0, grain=215):
    result = material(name,color,roughness,finish=finish,coat=coat)
    tree = result.node_tree
    shader = tree.nodes.get('Principled BSDF')
    noise = tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = grain
    noise.inputs['Roughness'].default_value = .74
    vector = tree.nodes.new('ShaderNodeTexCoord')
    tree.links.new(vector.outputs['Object'],noise.inputs['Vector'])
    bump = tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .19
    bump.inputs['Distance'].default_value = .0016
    tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
    tree.links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return result


materials = {
    'skin': material('Static warm olive skin','b48365',.53,finish=191,coat=.07),
    'nail': material('Blackened plum nails','34252a',.55,finish=164,coat=.10),
    'brass': material('Tarnished stamped brass','a6793f',.39,.78,coat=.10),
    'edge': material('Buffed brass rims','c29c59',.34,.67,coat=.09),
    'darkmetal': material('Patinated recessed hardware','51422e',.54,.72),
    'hide': cloth('Aged ivory leather','bfa582',.62,112,.12),
    'lining': cloth('Cut leather lining and seams','75624b',.79),
    'linen': material('Beige waxed saddle thread','c7aa83',.71),
    'ink': cloth('Back panel eye ink','292521',.71,108),
    'denim': cloth('Stonewashed near-black denim','3f3936',.82,105,0,285),
    'twill': cloth('Denim seams and welt','685449',.79),
    'belt': cloth('Aged black bridle leather','332924',.71,112,.09),
    'boot': cloth('Black full grain boot leather','352d28',.61,116,.10),
    'sole': cloth('Scuffed matte lug rubber','302923',.80),
    'plaid': cloth('Chartreuse and charcoal tartan','76712a',.84,111,0,325),
    'shred': material('Bare torn denim weft','aa8e72',.84),
}
skin, nail = materials['skin'],materials['nail']
skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value = .062


def trace(name, group, positions, color, radius=.76):
    stitch(name,group,positions,radius,color,8)


def buckle(group, center, width, height, angle=0):
    center = np.asarray(center)
    x,z = np.sin(angle),np.cos(angle)
    u, v = np.array([z,0,x]), np.array([-x,0,z])
    edge = np.array([[-1,-.73],[-.73,-1],[.73,-1],[1,-.73],[1,.73],[.73,1],[-.73,1],[-1,.73],[-1,-.73]])
    rail = center+(width*.5*edge[:,0,None])*u+(height*.5*edge[:,1,None])*v
    trace('Cast buckle frame',group,rail,materials['brass'],1.65)
    trace('Buckle burnished wire edge',group,rail+[0,1.04,0],materials['edge'],.57)
    trace('Buckle inner bridge',group,[center-v*height*.44,center+v*height*.44],materials['darkmetal'],.82)
    trace('Buckle tongue',group,[center-u*width*.38+[0,1.1,0],center+u*width*.37+[0,1.52,0]],materials['brass'],.90)


def color_skin(x,d,y):
    return pigment(skin)*(.97+.029*np.cos(.77*x+.18*y+.29*d)+.020*np.sin(.44*d+.61*x-.08*y))[...,None]


def sleeve_ink(a,y,side):
    """Linework for the shoulder sun, leaves, and ornamental forearm filigree."""
    ink = np.zeros(np.broadcast_shapes(a.shape,y.shape))

    def line(distance,width=.73):
        return ramp(abs(distance),width+.69,width*.44)

    def arc(center):
        return (a-center+np.pi)%AROUND-np.pi

    def rosette(at,theta,r,n,extended=False):
        x = 17*arc(theta)
        yy = y-at
        phase = np.arctan2(yy,x)
        dist = np.hypot(x,yy)
        flower = r*(.78+.23*np.cos(phase*n+side*.3))
        mark = np.maximum(line(dist-flower,1.38),line(dist-r*.42,.79))
        mark = np.maximum(mark,line(dist-r*.60,.84))
        if extended:
            mark = np.maximum(mark,line(dist-r*.48,.64))
            spoke = line(np.sin(n*phase*.5)*dist,.83)*ramp(dist,r*.65,r*.87)*ramp(dist,r*1.26,r*1.00)
            mark = np.maximum(mark,spoke)
        return mark

    for at,theta,r,n in [(212,1.48,17.1,10),(252,1.10 if side>0 else .55,13.7,6),
                         (285,2.51,12.5,5),(319,1.53,11,8),(354,.40,14.25,6),(381,2.05,10.2,7),
                         (222,4.83,11,6),(278,4.04,14.7,8),(360,4.78,11.3,5)]:
        ink = np.maximum(ink,rosette(at,theta,r,n,at in (212,319)))

    for j,at in enumerate(np.arange(184,389,26.5)):
        theta = j*1.48+.90+side*.56
        x = arc(theta)*17
        yy = y-at
        sway = .23*x*x*np.sign(np.sin(j*.72))
        leaf = line(abs(yy-sway)-(5.7-1.21*abs(x)),.83)*ramp(abs(x),5.5,4.1)
        spine = line(yy-1.25*sway,.83)*ramp(abs(x),8,4.4)
        ink = np.maximum(ink,np.maximum(leaf,spine))
        stem_y = yy-9.2*np.sin(x*.133)
        flourish = line(stem_y,.99)*ramp(abs(x),17,10.2)
        curl = line(np.hypot(x-8.3,yy-8.4)-3.7,.60)*ramp(x,2.1,7)
        ink = np.maximum(ink,np.maximum(flourish,curl))
    # Two large roses sit on the visible front of each sleeve and interrupt the finer filigree.
    for at,theta in [(224,.11 if side<0 else .28),(338,.42 if side<0 else .05)]:
        x = 15.2*arc(theta)
        yy = (y-at)*.90
        phase = np.arctan2(yy,x)
        distance = np.hypot(x,yy)
        disk = ramp(distance,16.9,14.5)
        spiral = np.mod(distance+phase*2.36,6.7)-3.35
        petals = line(spiral,1.13)*ramp(distance,13.4,9.8)
        silhouette = 12.8+2.16*np.cos(phase*5)+.77*np.sin(phase*3)
        petals = np.maximum(petals,line(distance-silhouette,1.12))
        rose = np.maximum(petals,ramp(distance,2.2,.9))
        ink = ink*(1-disk*.98)+rose*disk
        stem = x-(y-at)*(.19*side)-5.7*np.sin((y-at)*.073)
        trail = ramp(y,at+9,at+17)*ramp(y,at+57,at+46)
        thorns = line(stem,1.21)
        spike = np.mod(y-at,12.9)-6.45
        thorns = np.maximum(thorns,line(spike+1.56*stem,.82)*ramp(abs(stem),4.6,2.8))
        ink = np.maximum(ink,thorns*trail)
    return ink*ramp(y,174,188)*ramp(y,401,393)


def body():
    profile = [(117,0,-4,14,19),(128,0,-6,17,23),(139,0,-9,18.5,22.5),
               (151,0,-10,22.5,24),(158,0,-12,32,27),(167,0,-12,55,33),
               (178,0,-12,73,39),(194,0,-11,74,43),(220,0,-10,67,48),
               (248,0,-10,62,43),(277,0,-11,58,38),(297,0,-11,52,33),
               (318,0,-11,52,34),(343,0,-12,59,38),(373,0,-13,67,43)]
    p = ring(profile,110,126)
    x,d,y = np.moveaxis(p,-1,0)
    front = ramp(d,4,21)
    p[...,1] += front*(3.1*np.exp(-((abs(x)-31)/19)**2-((y-(161+.14*abs(x)))/5.1)**2)
                       -1.8*np.exp(-(x/8)**2-((y-163)/7.3)**2)
                       +1.9*np.exp(-((abs(x)-10)/6)**2-((y-139)/14)**2)
                       -2.5*np.exp(-(x/4.1)**2-((y-316)/5.2)**2))
    ob = grid('Sculpted neck, collarbones and midriff','torso',p,skin,True,True)
    color = color_skin(x,d,y)
    nook = .69*np.exp(-(x/2.3)**2-((y-317.5)/2.6)**2)*front
    paint(ob,color*(1-nook[...,None])+nook[...,None]*np.array([.081,.041,.029]),'skin')
    for side in (-1,1):
        end = 3*(side<0)
        arm = [(164,74,-13,5,8),(175,77,-13,16,21),(192,80,-11,18.4,24.4),
               (218,82,-11,17.1,22),(246,85,-8,15.3,20.2),(274,88,-5,14,18.6),
               (297,94,-4,13.2,16),(318,97,-1,14.9,15.5),(342,100,0,14,15),
               (369,103,2,11.3,11.8),(395,104,4,9.6,10.4),(414,105,4,10,10.2),
               (427,107,4,12.3,10.2),(441,109,5,12.3,9.8),(451,109,5,10.3,8.6),
               (458,109,5,4.5,4)]
        rows = [(y,x+end,d,w,r) for y,x,d,w,r in arm]
        hand,p = piece('Tattooed arm and palm','arm',rows,skin,123,112,sign=side)
        x,d,y = np.moveaxis(p,-1,0)
        a = np.linspace(0,AROUND,p.shape[1],endpoint=False)[None,:]
        base = color_skin(x,d,y)
        front_x = np.interp(y,[164,192,218,275,297,318,369,395,418],
                           [164,156,155,150,146,141,137,134,132] if side<0 else
                           [319,320,323,329,333,338,345,348,348])
        front_color = sample(front_x+side*13*np.sin(a),y)
        profile_x = np.interp(y,[164,192,219,274,297,319,369,395,420],
                             [668,672,666,664,660,655,645,637,632] if side>0 else
                             [1076,1083,1075,1083,1090,1095,1107,1117,1123])
        profile_color = sample(profile_x+side*14*np.cos(a),y)
        back_x = np.interp(y,[164,192,218,275,297,318,369,395,418],
                          [1611,1618,1614,1620,1625,1633,1639,1644,1644] if side<0 else
                          [1449,1440,1443,1437,1430,1427,1419,1412,1410])
        back_color = sample(back_x-side*11*np.sin(a),y)
        front_view = ramp(np.cos(a),-.39,.32)
        map_uv = (front_view[...,None]*front_color+(1-front_view[...,None])*back_color)
        side_mask = ramp(np.sin(a),.34,.91)
        map_uv = map_uv*(1-side_mask[...,None])+profile_color*side_mask[...,None]
        tattoo = ramp(y,169,186)*ramp(y,406,391)
        photo_ink = .38*ramp(map_uv[...,0],.40,.115)*tattoo
        photo_ink *= ramp(map_uv[...,0]-map_uv[...,2],.021,.084)
        ink = np.maximum(photo_ink,sleeve_ink(a,y,side)*.97)
        shadow = np.array([.031,.022,.016])
        multiplier = .95+.083*np.cos(a*7+y*.11)
        paint(hand,base*(1-ink[...,None])+ink[...,None]*shadow*multiplier[...,None],'skin')
        for j,digit in enumerate(FINGERS):
            t = np.linspace(0,1,26)
            points = smooth_profile(np.c_[np.linspace(0,1,4),hand_points(side,digit)],t)[:,:,0].T
            width = np.interp(t,[0,.17,.36,.59,.8,.93,1],[4.01,3.75,3.10,3.24,2.69,2.13,.72])*(1-.04*j)
            stitch('Articulated '+digit,digit,points,width,skin,12)
            ellipsoid('Punk nail '+digit,digit,points[-4]+[side*1.9,.82,.17],(1.34,1.07,2.18),nail,15)
        for at,thickness in [(395,8.1),(406,6.5),(416,5.8)]:
            cuff,p = piece('Layered black wrist cuff','arm',
                           [(at-thickness,104+end,4,12.1,12.1),(at,105+end,4,14,14),
                            (at+thickness,105+end,4,12.4,12.9)],materials['belt'],14,63,sign=side)
            for border in (p[1],p[-2]):
                trace('Wristband rolled edge','arm',np.vstack([border,border[:1]]),materials['boot'],.82)
            for a0 in np.linspace(-1.35,1.35,4):
                ellipsoid('Cuff rivet','arm',(side*(105+end+13.7*np.sin(a0)),4+13.6*np.cos(a0),at),
                          (1.40,1.23,1.44),materials['brass'],11)
        buckle('arm',(side*(108+end),18.3,405),11,8,side*.22)


def jewelry():
    choker,p = piece('Black leather choker','choker',[(140,0,-8,19.9,23.3),(145,0,-9,20.7,23.4),
                    (152,0,-10,22.6,24.1),(156,0,-10,25.1,24.5)],materials['belt'],19,91)
    for j in (1,-2):
        rail = p[j]*[1.008,1.020,1]
        trace('Antiqued choker edge','choker',np.vstack([rail,rail[:1]]),materials['darkmetal'],.56)
    q = np.linspace(0,AROUND,73)
    trace('Choker brass O-ring','choker',np.c_[4.8*np.sin(q),15.8+.42*np.sin(q),148.8+4.45*np.cos(q)],materials['edge'],.88)
    for s in (-1,1):
        for x in (9,15,20):
            ellipsoid('Choker eyelet','choker',(s*x,-9+23*np.sqrt(1-(x/23)**2),148.5),
                      (1.16,.64,1.15),materials['brass'],13)
    for length,width,metal in [(179,24,'darkmetal'),(198,26,'brass')]:
        t = np.linspace(-1,1,102)
        d = 37.6-23.7*abs(t)**1.62+.5*np.sin(125*t)
        y = length-(length-153)*abs(t)**1.31+.34*np.cos(129*t)
        trace('Pendant chain','vest',np.c_[t*width,d,y],materials[metal],.68)
    trace('Pendant setting','vest',[(0,38.0,195),(0,39,200),(0,40,203)],materials['edge'],.88)
    ellipsoid('Ivory shard pendant','vest',(0,40.6,205),(2.2,1.34,6.05),materials['hide'],14)


body()
jeans(fit,materials)
wrap(fit,materials,trace,buckle)
moto(fit,materials,trace)
boots(materials,trace,buckle)
jewelry()
make_portrait(sample,skin,materials['edge'])
rig = armature()
rig['Wardrobe'] = 'GarmentCode stitched moto vest, zip tank, split denim and bias-cut plaid wrap'
rig['Reference'] = 'Static front, left profile, right profile and back in concept/live-action.png'
rig['Nominal height in meters'] = 1.74
studio(scene,OUT)
