"""Blender sculpt of June from her front, profiles and back plates."""
import json
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from rig import ANKLES, FINGERS, FLOOR, JOINTS, PALMS, SCALE, influence, xyz

ROOT = Path('art/pedestrians/MU-BRIAR-JUNE').resolve()
OUT = ROOT / 'realism'
OUT.mkdir(parents=True, exist_ok=True)
fit = json.loads((ROOT / 'pattern/uniform.json').read_text())['fit']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
AROUND = np.pi * 2


def linear(color):
    return np.maximum(0, (np.asarray(color) + .055) / 1.055) ** 2.4


def material(name, color, rough, metal=0, finish=0, coat=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*linear(np.frombuffer(bytes.fromhex(color), 'u1') / 255), 1)
    surface = m.node_tree.nodes.get('Principled BSDF').inputs
    surface['Base Color'].default_value = m.diffuse_color
    surface['Roughness'].default_value = rough
    surface['Metallic'].default_value = metal
    surface['Coat Weight'].default_value = coat
    surface['Coat Roughness'].default_value = .22
    m['finish'] = finish
    return m


def mesh(name, group, points, faces, m, palette=None, smooth=True):
    q = np.asarray(points).reshape(-1, 3)
    v = np.c_[q[:, 0], -q[:, 1], FLOOR - q[:, 2]] * SCALE
    data = bpy.data.meshes.new(name)
    data.from_pydata(v.tolist(), [], faces)
    data.validate()
    data.update()
    b = bmesh.new()
    b.from_mesh(data)
    bmesh.ops.recalc_face_normals(b, faces=list(b.faces))
    b.to_mesh(data)
    b.free()
    for mat in ([m] if isinstance(m, bpy.types.Material) else m):
        data.materials.append(mat)
    for i, p in enumerate(data.polygons):
        p.use_smooth = smooth
        if palette is not None:
            p.material_index = palette[i]
    obj = bpy.data.objects.new(name, data)
    obj['part'] = group
    scene.collection.objects.link(obj)
    return obj


def grid(name, group, points, m, wrap=False, cap=False, indices=None):
    rows, cols, _ = points.shape
    faces = [(i*cols+j, i*cols+(j+1)%cols, (i+1)*cols+(j+1)%cols, (i+1)*cols+j)
             for i in range(rows-1) for j in range(cols if wrap else cols-1)]
    if cap:
        faces.extend([tuple(reversed(range(cols))), tuple(range((rows-1)*cols, rows*cols))])
    return mesh(name, group, points, faces, m, indices)


def smooth_profile(rows, at):
    values = np.asarray(rows, dtype=float)
    y = values[:, 0]
    profile = values[:, 1:]
    speed = np.gradient(profile, y, axis=0)
    k = np.clip(np.searchsorted(y, at) - 1, 0, len(y) - 2)
    interval = (y[k + 1] - y[k])[:, None]
    t = ((at - y[k])[:, None] / interval)
    out = (1 - t)**2 * ((1 + 2*t)*profile[k] + t*interval*speed[k])
    return (out + t*t*((3 - 2*t)*profile[k+1] + (t - 1)*interval*speed[k+1])).T[..., None]


def ring(rows, rings, sides, sign=1, folds=0, section=1, opening=None):
    y = np.linspace(rows[0][0], rows[-1][0], rings)
    x, d, w, length = smooth_profile(rows, y)
    yy = y[:, None]
    a = np.linspace(0, AROUND, sides, endpoint=opening is not None)[None, :]
    if opening is not None:
        slit = np.interp(y, [p[0] for p in opening], [p[1] for p in opening])[:, None]
        a = slit + a * (1 - slit / np.pi)
    c, s = np.cos(a), np.sin(a)
    delta = folds * (.41*np.sin(5*a + .13*yy) + .35*np.sin(3*a - .095*yy) + .21*np.sin(9*a + .09*yy))
    return np.stack([sign*(x + (w + delta)*np.sign(s)*np.abs(s)**section),
                     d + (length + delta)*np.sign(c)*np.abs(c)**section,
                     yy + .38*delta + 0*c], axis=-1)


def piece(name, group, rows, m, rings=30, sides=48, sign=1, folds=0, section=1, opening=None):
    p = ring(rows, rings, sides, sign, folds, section, opening)
    return grid(name, group, p, m, opening is None, opening is None), p


def stitch(name, group, path, radius, m, sides=7):
    path = np.asarray(path, float)
    tangent = np.gradient(path, axis=0)
    tangent /= np.maximum(np.linalg.norm(tangent, axis=1)[:, None], 1e-7)
    a = np.eye(3)[np.argmin(np.abs(tangent[0]))]
    frames = []
    for t in tangent:
        a -= t * (a @ t)
        a /= max(1e-7, np.linalg.norm(a))
        frames.append(a.copy())
    along = np.asarray(frames)
    angle = np.linspace(0, AROUND, sides, endpoint=False)[None, :, None]
    shape = path[:, None, :] + np.broadcast_to(radius, (len(path),))[:, None, None] * (
        along[:, None, :]*np.cos(angle) + np.cross(tangent, along)[:, None, :]*np.sin(angle))
    return grid(name, group, shape, m, True, True)


def ellipsoid(name, group, center, radius, m, sides=20):
    u = np.linspace(-1.568, 1.568, sides//2+1)[:, None]
    a = np.linspace(0, AROUND, sides, endpoint=False)[None, :]
    p = np.stack([np.cos(u)*np.sin(a), np.cos(u)*np.cos(a), np.sin(u)+0*a], -1)
    return grid(name, group, np.asarray(center) + p*np.asarray(radius), m, True, True)


def panel(name, group, profile, depth, m):
    q = np.asarray(profile)
    p = np.vstack([q, q + [0, depth, 0]])
    n = len(q)
    faces = [tuple(range(n)), tuple(reversed(range(n, 2*n)))]
    faces.extend((j, (j+1)%n, (j+1)%n+n, j+n) for j in range(n))
    ob = mesh(name, group, p, faces, m, smooth=False)
    bevel = ob.modifiers.new('Pressed edge', 'BEVEL')
    bevel.width = min(abs(depth)*.22, .7) * SCALE
    bevel.segments = 2
    return ob


rng = np.random.default_rng(48013)


def paint(ob, rgb, map_type='surface'):
    shape = rgb.shape[:2]
    ob['paint'] = [shape[1], shape[0]]
    ob['paint_type'] = map_type
    prop = ob.data.color_attributes.new(name='Pigment', type='FLOAT_COLOR', domain='POINT')
    prop.data.foreach_set('color', np.c_[np.clip(rgb.reshape(-1, 3), 0, 1), np.ones(np.prod(shape))].astype('f').ravel())
    original = ob.data.materials[0]
    copy = original.copy()
    vc = copy.node_tree.nodes.new('ShaderNodeVertexColor')
    vc.layer_name = 'Pigment'
    copy.node_tree.links.new(vc.outputs[0], copy.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    ob.data.materials[0] = copy


def pigment(mat):
    return np.array(mat.diffuse_color[:3])


def armature():
    def link(name, head, tip, parent):
        bone = data.edit_bones.new(name)
        bone.head = xyz(*head)
        bone.tail = xyz(*tip)
        if parent is not None:
            bone.parent = data.edit_bones[names[parent]]
        names.append(name)

    candidates = [o for o in scene.objects if 'part' in o]
    data = bpy.data.armatures.new('June Â· 45 bind joints')
    ob = bpy.data.objects.new('June performance rig', data)
    ob.show_in_front = True
    scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    names = []
    link('pelvis', JOINTS[0], JOINTS[1], None)
    link('spine', JOINTS[1], JOINTS[2], 0)
    link('head', JOINTS[2], (0, -11, 53), 1)
    for i, side in enumerate(('L', 'R')):
        j = 3 + 2*i
        link('upper_arm.'+side, JOINTS[j], JOINTS[j+1], 1)
        link('forearm.'+side, JOINTS[j+1], PALMS[i], j)
    for i, side in enumerate(('L', 'R')):
        j = 7 + 2*i
        link('thigh.'+side, JOINTS[j], JOINTS[j+1], 0)
        link('shin.'+side, JOINTS[j+1], ANKLES[i], j)
    for i, side in enumerate(('L', 'R')):
        s = 1 - 2*i
        palm = 11 + 16*i
        link('palm.'+side, PALMS[i], (s*119, 7, 454), 4+2*i)
        for digit, points in FINGERS.items():
            p = [(s*x, d, y) for x, d, y in points]
            for j in range(3):
                link(f'{digit}.{j+1}.{side}', p[j], p[j+1], palm if j == 0 else len(names)-1)
    for i, side in enumerate(('L', 'R')):
        link('foot.'+side, ANKLES[i], ((1-2*i)*91, 48, 847), 8+2*i)
    bpy.ops.object.mode_set(mode='OBJECT')
    assert len(names) == 45
    for mesh_ob in candidates:
        p = np.empty(len(mesh_ob.data.vertices)*3, dtype='f')
        mesh_ob.data.vertices.foreach_get('co', p)
        w = influence(mesh_ob['part'], mesh_ob.name, p.reshape(-1, 3)[:, [0,2,1]]*[1,1,-1])
        for col in np.flatnonzero(w.max(axis=0)):
            group = mesh_ob.vertex_groups.new(name=names[col])
            for weight in np.unique(w[:, col]):
                if weight:
                    group.add(np.flatnonzero(w[:, col] == weight).tolist(), float(weight), 'REPLACE')
        deform = mesh_ob.modifiers.new('Performance deformation', 'ARMATURE')
        deform.object = ob
    ob.select_set(False)
    return ob



skin = material('Sun-warmed complexion', 'c99377', .53, finish=191, coat=.13)
skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value = .10
crease = material('Warm crease', '82483b', .65)
nail = material('Natural nail', 'd5a895', .38, coat=.27)
kohl = material('Brown lash and brow', '492719', .65)
sclera = material('Warm sclera', 'c8b5a8', .35, finish=246, coat=.17)
hair = material('Chestnut copper hair', '652712', .62, finish=127, coat=.07)
hair.node_tree.nodes.get('Principled BSDF').inputs['Anisotropic'].default_value = .40
hair_colors = [material('Copper lock '+str(i), c, .59, finish=127, coat=.04)
               for i,c in enumerate(('572213','68301a','74331b','894224','9c532c','a85b36'))]
green = material('Black forest green cotton twill', '25332d', .83)
yoke_green = material('Forest dyed embroidered yoke', '293a33', .79)
cuff = material('Weathered olive cuffs', '8c8368', .85)
ivory = material('Sand rayon fringe', 'c6ad84', .74)
fibre = [material('Fringe fiber '+str(i),c,.78) for i,c in enumerate(('ab916a','b9a380','d1bd96','dec8a4'))]
straw = material('Wheat hat / aged suede', 'c4aa88', .83)
edge = material('Wheat hat / stitched brim', 'af8d62', .86)
band = material('Hatband / dark saddle leather', '543325', .75)
denim = material('Raw indigo denim', '272937', .90)
denim_facing = material('Indigo cut pocket', '2d3140', .86)
ochre = material('Ochre topstitch', '9b7044', .80)
gold = material('Antique brass', 'b2874d', .40, metal=.77, coat=.18)
gold_shadow = material('Oxidized brass recess', '75502d', .50, metal=.62)
gold_lip = material('Polished brass edge', 'dbb982', .36, metal=.72)
belt = material('Burnished saddle belt', '764322', .70)
belt_stamp = material('Tooled saddle belt relief', 'a1663d', .74)
boot = material('Honey buckskin', 'a36a3b', .69, coat=.08)
sole = material('Dark stacked outsole', '422a1e', .76)
heel = material('Stacked walnut heel', '654128', .78)
petals = [material('Desert rose silk / '+str(i), c, .67, finish=115) for i,c in enumerate(
          ('752c1d','a93c22','c95831','df7944','e89b59'))]
leaves = [material('Golden leaf silk / '+str(i), c, .72, finish=115) for i,c in enumerate(
          ('755730','a17736','c89346','d5a75f'))]

image = bpy.data.images.load(str(ROOT/'concept/live-action.png'))
iw, ih = image.size
pixels = np.empty(iw*ih*4, 'f')
image.pixels.foreach_get(pixels)
pixels = pixels.reshape(ih, iw, 4)[::-1, :, :3]


def blend_map(v, start, end):
    return np.clip((v-start)/(end-start), 0, 1)


def sample_plate(x, y):
    x = np.clip(x, 0, iw - 2)
    y = np.clip(y, 0, ih - 2)
    xi, yi = x.astype(int), y.astype(int)
    u, v = x-xi, y-yi
    value = sum(pixels[yi+j,xi+i]*((u if i else 1-u)*(v if j else 1-v))[...,None]
                for i in (0,1) for j in (0,1))
    return linear(value)


def dyed(obj, mat, points, kind):
    x, d, y = np.moveaxis(points, -1, 0)
    if kind == 'denim':
        fact = .90 + .055*np.sin(.51*x + .1*d) + .061*np.sin(.23*y + .9*d)
        fact += .104*np.cos(1.9*x+.42*y+.60*d)+.087*rng.normal(size=x.shape)
        fact += .18*np.exp(-((y-460)/56)**2)*blend_map(d,0,32)
    elif kind == 'leather':
        fact = 1+.20*np.sin(.084*y+.1*d)+.13*np.sin(.6*d-.03*x)+.10*rng.normal(size=x.shape)
    elif kind == 'twill':
        fact = .88+.12*np.sin(.76*x+.43*y)*np.cos(.49*d)+.15*rng.normal(size=x.shape)
    else:
        fact = 1 + .035*np.sin(.41*x+.16*y)+.030*rng.normal(size=x.shape)
    paint(obj, pigment(mat)*np.maximum(fact,.48)[...,None], kind)


shape = [(28,0,-8,2,3),(32,0,-8,18,18),(42,0,-8,31,35),(54,0,-8,34,39),
         (64,0,-8,31.8,40),(74,0,-8,32.5,39),(84,0,-8,32.1,38),
         (94,0,-9,28.2,36),(103,0,-9,23.6,36),(110,0,-7,19.8,33),
         (114,0,-5,15.2,27),(117,0,-1,7.8,19),(118.5,0,0,1,6)]
yy = np.linspace(28, 118.5, 122)
theta = np.linspace(0, AROUND, 210, endpoint=False)[None,:]
_, depth, width, profile = smooth_profile(shape,yy)
X = width*np.sin(theta)
Y = yy[:,None]+0*theta
D = depth+profile*np.cos(theta)


def gauss(x,y,w,h):
    return np.exp(-((np.abs(X)-x)/w)**2-((Y-y)/h)**2)


D += np.maximum(np.cos(theta),0)**2 * (
    3.9*gauss(18,78,11,11) - 3.5*gauss(15.0,66.0,8.4,5.9)
    + 2.5*gauss(13,58.5,10,4) + 10.2*gauss(0,78.4,4.3,16.3)
    + 4.8*gauss(0,84,4.8,3.4) + 3.2*gauss(4.4,85.3,2.2,2.3)
    + 3.0*gauss(0,94.6,10.1,4.6) + 3.8*gauss(0,106.5,11.1,4.0)
    - 2.0*gauss(21,92,5,6) - 1.23*gauss(0,102,8.6,2.4))
head = grid('Portrait / jaw, face and scalp','face',np.stack([X,D,Y],-1),skin,True,True)
reference = sample_plate(270.5+X,Y)
front = blend_map(np.cos(theta), .41, .83)
mask = front * blend_map(Y,50.5,55) * blend_map(Y,118,114)
mask *= blend_map(np.abs(X),33,27) * blend_map(reference[...,1],.09,.23)
mask *= 1-.98*np.exp(-((np.abs(X)-14.3)/8.4)**6-((Y-66.3)/2.85)**6)
base = pigment(skin) * (1+.04*np.sin(.7*X+.43*Y)[...,None]+.025*rng.normal(size=Y.shape)[...,None])
paint(head,base*(1-mask[...,None])+reference*mask[...,None],'portrait')


def face_at(x,y):
    y = min(yy[-1],max(yy[0],y))
    row = np.searchsorted(yy,y).clip(1,len(yy)-1)
    front_side = slice(0,X.shape[1]//4) if x >= 0 else slice(-X.shape[1]//4,None)
    upper = np.interp(x,X[row-1,front_side],D[row-1,front_side])
    lower = np.interp(x,X[row,front_side],D[row,front_side])
    weight = (y-yy[row-1])/(yy[row]-yy[row-1])
    return upper+weight*(lower-upper)


for s in (-1,1):
    ellipsoid('Ear cartilage','face',(s*29.6,-3,84),(5.0,8.0,11.9),skin)
    ellipsoid('Ear concha','face',(s*32.1,-.8,84),(1.8,4.2,5.6),crease,14)
    ellipsoid('Ear wire stud','face',(s*31.6,1.8,94),(1.7,1.6,1.8),gold,12)
    a = np.linspace(0,AROUND,48)
    stitch('Antique-gold oval earring','face',np.c_[s*(32.4+3.7*np.sin(a)),3.6+1.2*np.sin(a),
           105.3-11.3*np.cos(a)],.79,gold_lip,8)
    u = np.linspace(0,1,85)
    xx = s*(6.35+16.65*u)
    upper = 68.0 - 3.20*np.sin(np.pi*u)**.74 - .93*u
    lower = 68.0 + 2.28*np.sin(np.pi*u)**.84 - .93*u
    f = np.linspace(0,1,27)[:,None]
    opening = upper+f*(lower-upper)
    depth = np.asarray([[face_at(x,y) for x,y in zip(xx,line)] for line in opening])
    depth += .40+1.5*np.sin(np.pi*f)*np.sin(np.pi*u)
    eye = grid('Cornea and exposed sclera','face',np.stack([np.broadcast_to(xx,depth.shape),depth,opening],-1),sclera)
    dx, dy = xx-s*14.5, opening-66.9
    r = np.hypot(dx,dy)
    a = np.arctan2(dy,dx)
    iris = (1+.20*np.sin(a*31+r*10)+.13*np.cos(a*48-r*8))[...,None]*np.array([.13,.10,.052])
    rim = blend_map(r,2.4,2.88)[...,None]
    iris = iris*(1-rim)+rim*[.033,.028,.019]
    spot = blend_map(r,2.94,2.68)[...,None]
    pupil = blend_map(r,1.33,1.03)[...,None]
    rgb = pigment(sclera)*(1-spot) + (iris*(1-pupil)+pupil*[.007,.005,.004])*spot
    rgb *= ((.46+.43*np.sin(np.pi*f*.70)**.65)*(.53+.45*np.sin(np.pi*u)**.5))[...,None]
    rgb += .63*np.exp(-((dx+.62)/.28)**2-((dy+.51)/.33)**2)[...,None]
    paint(eye,rgb,'eye')
    stitch('Fleshy upper lid','face',np.c_[xx,depth[0]-.15,upper-.37],.26+.38*np.sin(np.pi*u),skin)
    stitch('Individual lash edge','face',np.c_[xx,depth[0]+.12,upper+.05],.10+.24*np.sin(np.pi*u),kohl)
    stitch('Lower tear margin','face',np.c_[xx,depth[-1]+.02,lower+.10],.12+.31*np.sin(np.pi*u),skin)
    bx = s*np.linspace(7.7,23.7,25)
    by = 59.1 - 2.36*np.sin(np.pi*np.linspace(0,1,25)) + .45*np.linspace(0,1,25)
    stitch('Natural copper eyebrow','face',np.c_[bx,[face_at(x,y)+.13 for x,y in zip(bx,by)],by],
           .17+.56*np.sin(np.pi*np.linspace(0,1,25))**.6,kohl,7)
    ellipsoid('Nostril recess','face',(s*4.2,face_at(s*4.2,85.9)+.13,85.9),(1.35,.40,.48),crease,14)

lip_x = np.linspace(-11.2,11.2,55)
lip_u = lip_x/11.2
lip_y = 94.9 + .73*(1-lip_u**2)
lip_top = lip_y - (2.15+1.23*np.exp(-((np.abs(lip_x)-3.1)/2)**2))*np.maximum(0,1-lip_u**2)
lip_low = lip_y + 2.7*np.maximum(0,1-lip_u**2)**1.26
lip_lut = np.linspace(0,1,22)[:,None]
lip_b = lip_top+lip_lut*(lip_low-lip_top)
lip_depth = np.asarray([[face_at(x,y) for x,y in zip(lip_x,line)] for line in lip_b])
lip_depth += .06 + .78*np.sin(np.pi*lip_lut)*np.maximum(0,1-lip_u**2)
lip_mesh = grid('Muted rose upper and lower lips','face',
                np.stack([np.broadcast_to(lip_x,lip_b.shape),lip_depth,lip_b],-1),skin)
lip_color = sample_plate(270.5+np.broadcast_to(lip_x,lip_b.shape),lip_b-.7)
lip_mask = np.sin(np.pi*lip_lut)**.57 * np.maximum(0,1-lip_u**2)**.28
lip_color = .77*lip_color+.23*linear(np.array([.68,.38,.30]))
paint(lip_mesh,pigment(skin)*(1-lip_mask[...,None])+lip_color*lip_mask[...,None],'eye')
stitch('Subtle closed lip seam','face',np.c_[lip_x,[face_at(x,y)+.14 for x,y in zip(lip_x,lip_y)],lip_y],
       .08+.18*(1-lip_u**2),crease)

# The heavy waves are built as directional scalp and nape masses, with separate tapering curls.
u = np.linspace(0,1,110)[:,None]
a = np.linspace(0,AROUND,214,endpoint=False)[None,:]
c, s = np.cos(a), np.sin(a)
rear = .5-.5*c
front_gap = blend_map(c,.31,.84)
hem = 208+58*rear-158*front_gap + 7*np.sin(a*11) + 3.8*np.sin(a*21)
hy = 36+u*(hem-36)
side_width = np.interp(hy,[36,55,75,110,140,170,205,265,291],[21,34,42,53,62,75,83,61,40])
hair_depth = np.interp(hy,[36,63,105,155,205,270,291],[25,42,49,52,55,49,30])
rock = 3.0*np.sin(7*a+.12*hy)+2.9*np.sin(11*a-.073*hy)
ridges = .65*np.sin(67*a+.18*hy+.9*np.sin(.07*hy+8*a)) + .37*np.cos(107*a-.19*hy)
hx = (side_width+rock+ridges)*s
hd = -15+(hair_depth+rock+ridges)*c - 5*u**2
hair_points = np.stack([hx,hd,hy],-1)
ob = grid('Copper wavy hair foundation','hair',hair_points,hair,True)
spark = .80+.15*np.sin(67*a+.18*hy+.9*np.sin(.07*hy+8*a))+.13*np.cos(107*a-.19*hy)
warm = np.maximum(0,np.sin(11*a-.073*hy))*.036
paint(ob,pigment(hair)*spark[...,None]+warm[...,None]*[1,.43,.18],'hair')
for side in (-1,1):
    for j in range(19):
        t = np.linspace(0,1,68)
        start = .62+.104*j
        stop = min(np.pi, start+.3+.4*rng.random())
        long = 135+120*np.sin(.33+1.61*j/18)+rng.uniform(-9,18)
        y = 46 + (long-46)*t
        th = side*(start+(stop-start)*t)+.069*np.sin(10*t+j*.7)
        radius = np.interp(y,[36,55,75,110,140,170,205,265,291],[25,36,47,56,65,77,87,63,43])
        dist = np.interp(y,[36,63,105,155,205,270,291],[26,45,52,57,58,53,34])
        wave = np.sin(17*t+1.42*j)
        x = np.sin(th)*(radius+(3+2*t)*wave)
        d = -17+np.cos(th)*(dist+3.5*wave)+2.5*np.cos(20*t+j)
        path = np.c_[x,d,y]
        if j < 7:
            path[:,0] += side*7*np.sin(np.pi*t)**2
            path[:,1] += 16*np.sin(np.pi*t)**2
        strand = .18+2.95*np.sin(np.pi*t)**1.05
        stitch('Sculpted copper wave','hair',path,strand,hair_colors[j%len(hair_colors)],9)
        for offset in (-.66,.1,.64):
            fine = path.copy()
            fine[:,0] += side*strand*(.45+offset*.76)
            fine[:,1] += strand*(.77-offset*.42)
            stitch('Copper strand highlight','hair',fine,.08+.30*np.sin(np.pi*t)**.85,
                   hair_colors[(j+2)%len(hair_colors)],5)

# The brim rolls up at the sides and dips over the eyes. The crown has the centre dent and two pinches.
a = np.linspace(0,AROUND,164,endpoint=False)[None,:]
t = np.linspace(0,1,37)[:,None]
x = (37+38*t)*np.sin(a)
d = -10+(39+29*t)*np.cos(a)
y = 48-t**1.5*(22*np.sin(a)**4-3.3*np.cos(a)**3)+.8*np.sin(3*a)*t
brim = np.stack([x,d,y],-1)
ob = grid('Upturned hat brim','face',brim,straw,True)
dyed(ob,straw,brim,'leather')
under = grid('Brim turned underside','face',(brim+[0,0,2.2])[::-1],edge,True)
stitch('Raised stitched hat welt','face',np.vstack([brim[-1],brim[-1,0]]),1.42,straw,8)
stitch('Pressed suede brim channel','face',np.vstack([brim[-4],brim[-4,0]])+[0,0,-.12],.37,edge,6)
a = np.linspace(0,AROUND,111,endpoint=False)[None,:]
t = np.linspace(0,1,42)[:,None]
x = (37.9*(1-.32*t)*np.maximum(0,1-t**10)**.52+.25)*np.sin(a)
d = -9.6+((39-11*t)*np.maximum(0,1-t**10)**.52+.26)*np.cos(a)
y = 49 - 37*t + 8*t**5*np.exp(-(x/8.4)**2) - 3.3*t**3*np.cos(a)
crown = np.stack([x,d,y],-1)
ob = grid('Geometric suede crown','face',crown,straw,True,True)
dyed(ob,straw,crown,'leather')
a = np.linspace(0,AROUND,161)
for line in (0,1):
    stitch('Pressed leather hatband piping','face',np.c_[37.7*np.sin(a),-9.6+39*np.cos(a),47.1-line*7.2+0*a],.8,belt_stamp)
piece('Worn leather hatband','face',[(40,0,-9.6,36.4,37.7),(42,0,-9.6,37.1,38.9),
      (47.6,0,-9.6,38.2,40.0)],band,7,130)
for a in np.linspace(-np.pi,np.pi,20,endpoint=False):
    theta = a+np.array([-.059,0,.059,0,-.059])
    stitch('Tooled hatband diamond','face',np.c_[38.7*np.sin(theta),-9.6+40.4*np.cos(theta),
           44+np.array([0,-2.4,0,2.4,0])],.42,gold)

# The stitches are laid onto a local fabric chart. Depth comes from the fitted panel.
def thread_curve(label, group, x, y, surface, radius, mat, lift=.17):
    x, y = np.asarray(x), np.asarray(y)
    if hasattr(surface, 'clip'):
        x = surface.clip(x,y)
    d = np.array([surface(a,b) for a,b in zip(x,y)])
    path = np.c_[x,d+lift,y]
    if hasattr(surface, 'points'):
        path = surface.points(path)
    return stitch(label,group,path,radius,mat,6)


def rose(group, x, y, size, surface, facing=1):
    angle = np.linspace(.1,4*np.pi,38)
    radius = np.linspace(.04,.49,len(angle))*size
    thread_curve('Rose spiral / bullion stitch',group,x+radius*np.sin(angle),
                 y+.85*radius*np.cos(angle),surface,size*.073,petals[3],.42*facing)
    for j in range(8):
        at = j*AROUND/8+.27
        a = at+np.linspace(-.5,.57,13)
        r = size*(.53+.26*np.sin(np.linspace(0,np.pi,13)))
        thread_curve('Rose petals / shaded satin stitch',group,x+r*np.sin(a),y+.87*r*np.cos(a),
                     surface,size*.12,petals[j%2+1],.38*facing)
        thread_curve('Rose petal edge / silk highlight',group,x+(r+.10*size)*np.sin(a),
                     y+.87*(r+.10*size)*np.cos(a),surface,size*.044,petals[3+j%2],.45*facing)


def vine(group, x, y, size, surface, sign=1, facing=1):
    t = np.linspace(0,1,33)
    stem_x = x+sign*.40*size*np.sin(t*4.6)
    yy = y-size*t
    thread_curve('Couching / curved gilt stem',group,stem_x,yy,surface,max(.36,size*.018),leaves[2],.25*facing)
    for j in (4,8,12,16,20,24,28):
        side = sign*(-1 if (j//4)%2 else 1)
        loc = np.linspace(0,1,10)
        length = (1-j/48)*size*.26
        sx = stem_x[j]+side*length*loc
        sy = yy[j]-length*(.78*loc+.25*loc**2)
        for k in (-1,0,1):
            spread = np.sin(np.pi*loc)*k*length*.15
            thread_curve('Gold leaf / split stitches',group,sx+side*spread,sy+spread,surface,
                         (.21+size*.015)*(.4+.6*np.sin(np.pi*loc)),leaves[k+2],.28*facing)


def chart(points, side, front=True, clip=False):
    # Collapse the faceted cross-section to front or back control data.
    order = np.argsort(points[:,0,2])
    rings = points[order]
    height = rings[:,0,2]

    def edges(y):
        row = np.searchsorted(height,y).clip(1,len(height)-1)
        curves = []
        for j in (row-1,row):
            line = rings[j]
            center = np.mean(line[:,1])
            q = line[line[:,1] >= center] if front else line[line[:,1] < center]
            curves.append(q[np.argsort(q[:,0])])
        mix = np.clip((y-height[row-1])/max(.01,height[row]-height[row-1]),0,1)
        return curves, mix

    def surface(x,y):
        curves, mix = edges(y)
        depths = [np.interp(x,q[:,0],q[:,1]) for q in curves]
        return depths[0]+mix*(depths[1]-depths[0])

    def clamp(xs, ys):
        clamped = np.zeros_like(xs, dtype=float)
        for i,(x,y) in enumerate(zip(xs,ys)):
            curves, mix = edges(y)
            lo = curves[0][0,0]*(1-mix)+curves[1][0,0]*mix+1.9
            hi = curves[0][-1,0]*(1-mix)+curves[1][-1,0]*mix-1.9
            clamped[i] = np.clip(x,lo,hi)
        return clamped

    if clip:
        surface.clip = clamp
    return surface


rose('face',0,33.8,11.8,lambda x,y: np.interp(y,[23,32,42,46],[23,27.8,30.7,31]))
for side in (-1,1):
    vine('face',side*10,43.7,12.3,lambda x,y: np.interp(y,[23,32,42,46],[23,27.8,30.7,31])-.012*x*x,side)

neck_rows = [(104,0,-10,16.7,22),(115,0,-10,17.2,24.4),(126,0,-11,19.2,23.8),(139,0,-12,21.4,24.4),
             (160,0,-9,25.2,30),(179,0,-6,34.8,36),(205,0,-2,45,43),
             (231,0,-7,49,47),(248,0,-7,49,44)]
neck_ob, neck_p = piece('Neck, clavicle and chest','torso',neck_rows,skin,55,100)
dyed(neck_ob,skin,neck_p,'skin')
slit = [(139,1.51),(156,.77),(179,.48),(201,.31),(220,.19),(246,.042),(327,.031)]
shirt_ob, shirt = piece('Western shirt / sewn shell','torso',fit['Shirt'],green,83,100,
                        folds=1.65,section=.94,opening=slit)
dyed(shirt_ob,green,shirt,'twill')
for j in (0,-1):
    stitch('Cream edge on open front','torso',shirt[:,j]+[0,1.15,0],.67,ivory)

chest = chart(shirt,1)
back = chart(shirt,1,False)
for y in (253,281,305):
    d = chest(0,y)
    ellipsoid('Pearl snap / brass rim','torso',(0,d+1,y),(3.0,1.6,3),gold,16)
    ellipsoid('Pearl snap face','torso',(0,d+2.25,y),(2.15,.65,2.15),ivory,14)
stitch('Raised placket','torso',np.array([(1.4,chest(3,y)+1.3,y) for y in np.linspace(245,326,35)]),1.58,yoke_green)
neck_surface = chart(neck_p,1)
neck_x = np.linspace(-15.4,15.4,47)
neck_y = 154+33*(1-np.abs(neck_x/15.4))**1.12
thread_curve('Short pendant chain','torso',neck_x,neck_y,neck_surface,.55,gold_lip,.85)
pendant_y = 187.4
pendant_d = neck_surface(0,pendant_y)+.9
ellipsoid('Round sun pendant','torso',(0,pendant_d,pendant_y),(4.1,1.25,5.5),gold,17)
ellipsoid('Sun pendant gold centre','torso',(0,pendant_d+1.15,pendant_y),(2.6,.6,3.5),gold_lip,16)


def yoke_panel(side, front):
    surface, face = (chest,1) if front else (back,-1)
    x = side*np.linspace(27 if front else 1,79,38)
    xx = np.abs(x)
    seam_y = np.interp(xx, [1,16,28,46,62,79], [259,246,230,223,210,219] if front else [256,248,234,219,209,221])
    top_y = np.interp(xx,[1,29,53,76,79],[148,153,164,175,186])
    y = top_y+np.linspace(0,1,24)[:,None]*(seam_y-top_y)
    X = np.broadcast_to(x,y.shape)
    d = np.array([[surface(a,b) for a,b in zip(x,row)] for row in y])+face*.9
    q = np.stack([X,d,y],-1)
    grid('Pointed front yoke' if front else 'Western back yoke','torso',q if side==face else q[::-1],yoke_green)
    thread_curve('Cream yoke embroidery piping','torso',x,seam_y,surface,.93,ivory,face*1.6)
    for j, (xx, y0) in enumerate(zip(x,seam_y)):
        depth = surface(xx,y0)
        t = np.linspace(0,1,10)
        length = 37+11*abs(np.sin(j*.12))+.18*j+rng.uniform(-2.4,2.4)
        path = np.c_[xx+side*t*.90*np.sin(j*.84),depth+face*(1.3+t*1.44),
                     y0+length*t+.83*np.sin(j*.6)*t**2]
        stitch('Rayon fringe hanging from yoke','torso',path,.57-.18*t,fibre[j%4],6)
    center_x = side*(52 if front else 54)
    rose('torso',center_x,192.8,12.2,surface,face)
    vine('torso',side*32,224,25.5,surface,side,face)
    vine('torso',side*69,214.5,24,surface,-side,face)


for side in (-1,1):
    yoke_panel(side,True)
    yoke_panel(side,False)
    # Pressed, turned collar with a linen tail and fine edge stitch.
    collar = np.array([(side*18,neck_surface(side*18,146)+.6,146),
                       (side*26,neck_surface(side*26,152)+1.6,152),
                       (side*48,chest(side*48,166)+3,166),
                       (side*32,chest(side*32,179)+2,179),
                       (side*24,chest(side*24,166)+2.5,166)])
    panel('Pressed point collar','torso',collar,-1.7,yoke_green)
    stitch('Collar edge topstitch','torso',np.vstack([collar,collar[0]])+[0,.7,0],.52,ivory)
    ob, sleeve = piece('Rolled sleeve / sewn panel','sleeve',fit['Sleeve'],green,58,78,
                       sign=side,folds=2.2,section=.89)
    dyed(ob,green,sleeve,'twill')
    ob, cuff_mesh = piece('Olive rolled cuff','sleeve',fit['Cuff'],cuff,19,46,sign=side,folds=2.0,section=.88)
    for j in (4,13):
        stitch('Rolled cuff / raised fold','sleeve',np.vstack([cuff_mesh[j],cuff_mesh[j,0]]),1.02,cuff)
    # The shoulder yoke spans the sleeve cap. Tassels trace the outside
    # taper so they read from the reference's profile as well as head on.
    theta = np.linspace(0,np.pi,39)
    top = 177+10*np.sin(theta)**2
    lower = 218+32*np.sin(theta)**1.2

    def over_sleeve(theta, heights, relief):
        col = int(round(theta/AROUND*sleeve.shape[1]))%sleeve.shape[1]
        q = sleeve[:,col]
        x = np.interp(heights,q[:,2],q[:,0])+side*np.sin(theta)*relief
        d = np.interp(heights,q[:,2],q[:,1])+np.cos(theta)*relief
        return np.c_[x,d,heights]

    insert = np.stack([over_sleeve(a,np.linspace(y0,y1,18),.93)
                       for a,y0,y1 in zip(theta,top,lower)],axis=1)
    grid('Sleeve cap embroidered yoke','sleeve',insert if side==1 else insert[::-1],yoke_green)
    stitch('Overarm shaped cream yoke cord','sleeve',insert[-1],.80,ivory)
    for j,(a,y) in enumerate(zip(theta,lower)):
        t = np.linspace(0,1,13)
        heights = y + (51+11*np.sin(5*a)+rng.uniform(-3,4))*t
        path = over_sleeve(a,heights,1.2+1.75*t)
        path[:,0] += side*.59*np.sin(j*.63+6*t)*t
        stitch('Sleeve yoke fringe ends','sleeve',path,.56-.21*t,fibre[j%4],6)
    side_chart = chart(sleeve[:,:39,[1,0,2]]*[1,side,1],side,clip=True)
    side_chart.points = lambda q: q[:,[1,0,2]]*[side,1,1]
    rose('sleeve',-7.5,213,12.4,side_chart)
    vine('sleeve',-20.4,229,24,side_chart)
    vine('sleeve',7,238,21.6,side_chart,-1)

    forearm = [(340,111,-3,21,19.5),(357,112,-2,19.1,18.1),(381,114,1,16.6,16.4),
               (406,115,5,13.6,13.1),(424,115.5,8,11.5,11.5),(439,115.8,9.8,13.2,11.3),
               (448,117.4,9.4,12.9,10.9),(457,118.2,9.5,10.0,9.2)]
    ob, points = piece('Forearm to palm','palm',forearm,skin,43,57,sign=side,folds=.39,section=.90)
    dyed(ob,skin,points,'skin')
    for j in range(3):
        ang = np.linspace(0,AROUND,55)
        center = [side*115,5.2,410+4.3*j]
        path = np.array(center)+np.c_[side*14.4*np.sin(ang),(14.0-.32*j)*np.cos(ang),.99*np.sin(ang+j)]
        stitch('Stacked hand-formed brass bangle','palm',path,1.01,gold_lip if j==1 else gold)
    for name, digit in FINGERS.items():
        coordinates = np.asarray(digit,float)*[side,1,1]
        at = np.linspace(0,3,24)
        centers = np.array([np.interp(at,np.arange(4),axis) for axis in coordinates.T]).T
        centers[0] += [0,0,-1.8]
        for k in range(1,len(centers)-1):
            centers[k] = .68*centers[k]+.16*(centers[k-1]+centers[k+1])
        r = np.interp(at,[0,.45,1,1.25,2,2.67,3],[4.3,4.0,3.9,3.5,3.3,2.75,.85])
        r *= 1.13 if name=='thumb' else .80 if name=='little' else .95
        stitch('Anatomic digit / '+name,name,centers,r,skin,13)
        tip = centers[-4]+[0,-r[-4]*.81,.8]
        ellipsoid('Natural nail plate',name,tip,(.71*r[-5],.56,2.3),nail,13)

waist = ring(fit['Waist'][:4],49,176,folds=.0,section=.83)
waist[:,:,2] += 37*blend_map(waist[:,:,2],366,390)**2*np.abs(np.cos(np.linspace(0,AROUND,176,endpoint=False)))**3
waist_ob = grid('High-rise seat and waistband','hips',waist,denim,True)
dyed(waist_ob,denim,waist,'denim')
seat = chart(waist,1)
back_seat = chart(waist,1,False)
piece('Tooled saddle leather belt','hips',[(316,0,-7,68,43),(323,0,-7,69,44),(337,0,-8,70.5,46),
      (346,0,-9,72,46.3)],belt,15,117,folds=.44,section=.82)
bw = ring([(317,0,-7,68.2,43.2),(344,0,-9,72.2,46.5)],6,118,section=.82)
for y in (1,-2):
    stitch('Burnished belt edge','hips',np.vstack([bw[y],bw[y,0]]),1.13,belt_stamp)
for a in np.linspace(0,AROUND,40,endpoint=False):
    t = np.linspace(0,AROUND,15)
    at = a+.065*np.sin(t)
    stitch('Tooled leather braid','hips',np.c_[71.7*np.sin(at),-7.9+46.0*np.cos(at),
           330+5.0*np.cos(t)],.56,belt_stamp,5)
ellipsoid('Cast oval brass buckle back','hips',(0,40.2,332),(25,4.3,18.5),gold_shadow,35)
ellipsoid('Repoussé brass buckle','hips',(0,44.4,332),(22.8,2.7,16.1),gold,38)
a = np.linspace(0,AROUND,84)
for i in (0,1):
    stitch('Braided buckle rim','hips',np.c_[(22-2.15*i)*np.sin(a),46.3-i*.35+0*a,
           332+(15.8-2*i)*np.cos(a)],.91 if i==0 else .62,gold_lip)
for j in range(12):
    a = np.linspace(AROUND*j/12,AROUND*(j+.66)/12,11)
    r = 9+7*np.sin(np.linspace(0,np.pi,len(a)))
    stitch('Embossed buckle scroll','hips',np.c_[r*np.sin(a),46.7+0*a,332+.71*r*np.cos(a)],.67,gold_lip)
ellipsoid('Buckle sun medallion','hips',(0,47.1,332),(5.2,.9,4.1),gold_lip,17)

for side in (-1,1):
    for x in (30,65):
        d = seat(side*x,345)+1.8
        profile = [(side*x-3,d,319),(side*x+3,d,319),(side*x+3,d+1.4,351),(side*x-3,d+1.4,351)]
        panel('Denim belt loop','hips',profile,-2.8,denim_facing)
        stitch('Ochre belt loop bar tack','hips',[profile[-2],profile[-1]],.53,ochre)
    # Each leg begins on half of the waist bottom edge, then closes at the crotch.
    pants = ring(fit['Flare'],92,89,sign=side,folds=2.33,section=.91)
    n = pants.shape[1]
    theta = np.linspace(0,AROUND,n,endpoint=False)
    arc = np.linspace(0,np.pi,n//2+1)
    right_half = waist[-1,:89:2]
    half_curve = right_half.copy()*[side,1,1]
    inner = np.maximum(-np.sin(theta),0)
    top = np.stack([np.zeros(n),-13+56*np.cos(theta),427+11*inner],-1)
    top[:len(arc)] = half_curve
    for j in range(17):
        q = j/16
        taper = 1-(1-q)**1.7
        pants[j] = top*(1-taper)+pants[j]*taper
    pants_ob = grid('Indigo flared legs','jeans',pants,denim,True,False)
    dyed(pants_ob,denim,pants,'denim')
    jeans = chart(pants,side,clip=True)
    far = chart(pants,side,False,clip=True)
    for an in (.25*np.pi,.29*np.pi):
        column = int(an/AROUND*n)
        line = pants[:,column].copy()
        line[:,0] += side*.8
        line[:,1] += .85
        stitch('ochre double side topstitch','jeans',line,.50,ochre,5)
    for j in (-1,-3):
        path = np.vstack([pants[j],pants[j,0]])
        center = path.mean(0)
        path += (path-center)*.013
        stitch('Folded and stitched flare hem','jeans',path,.77 if j==-1 else .55,ochre,7)
    # Jeans decoration uses the visible outer quarter of each flared panel.
    rose('jeans',side*115,730,15.4,jeans)
    vine('jeans',side*132,811,76,jeans,-side)
    vine('jeans',side*115,735,61,jeans,side)
    vine('jeans',side*103,681,57,jeans,side)
    rose('jeans',side*105,669,6.1,jeans)
    vine('jeans',side*118,713,51,far,-side,-1)
    vine('jeans',side*132,812,71,far,-side,-1)
    rose('jeans',side*120,738,13.8,far,-1)

    curve = np.linspace(0,1,40)
    fx = side*(49+36*curve)
    fy = 343+29*np.sin(curve*np.pi*.58)
    thread_curve('Front saddle pocket welt','hips',fx,fy,seat,1.34,denim_facing,.8)
    thread_curve('Pocket gold topstitch','hips',fx,fy+2.2,seat,.55,ochre,1.35)
    ellipsoid('Pocket brass rivet','hips',(side*49,seat(side*49,343)+1.9,343),(2.0,1.1,2),gold,12)
    shape = np.array([(side*25,358),(side*68,353),(side*76,399),(side*51,414),(side*33,404)])
    top = np.linspace(shape[0],shape[1],29)
    base = np.stack([np.interp(np.linspace(0,1,29),[0,.48,1],axis) for axis in shape[[4,3,2]].T],-1)
    outline = top+np.linspace(0,1,27)[:,None,None]*(base-top)

    def projected_pocket(x,y):
        if y <= 386:
            return back_seat(x,y)
        return back_seat(x,386)+blend_map(y,386,418)*(far(x,y)-back_seat(x,386))

    depth = np.vectorize(projected_pocket)(outline[:,:,0],outline[:,:,1])-1.15
    pocket = np.stack([outline[:,:,0],depth,outline[:,:,1]],-1)
    grid('Indigo shield pocket','jeans',pocket,denim_facing)
    rim = np.concatenate([pocket[0], pocket[1:,-1], pocket[-1,-2::-1], pocket[-2::-1,0]])
    stitch('Five-sided double pocket topstitch','jeans',rim+[0,-.65,0],.61,ochre)
    px = side*np.array([29,41,52,63,70])
    py = np.array([367,372,382,371,365])
    thread_curve('Wing stitch on back pocket','jeans',px,py,projected_pocket,.67,ochre,-2.02)

    upper = fit['Boot upper'][:-1] + [(833,90,7,21,35),(842,91,16,25,41),
                                    (850,91,24,26,40),(854,91,26,26,39)]
    boot_ob, boot_mesh = piece('Buckskin boot upper','boot',upper,boot,62,80,sign=side,folds=1.28,section=.67)
    dyed(boot_ob,boot,boot_mesh,'leather')
    piece('Layered western outsole','boot',[(851,91,24,26.5,40),(855,91,25,28,40.5),
          (858,91,25,27.7,39.9),(859,91,25,26.4,39)],sole,11,56,sign=side,section=.61)
    piece('Stacked slanted Cuban heel','boot',[(835,90,-17,19,18),(843,90,-17,19.6,17.3),
          (852,90,-16,17.3,15.8),(861,90,-16,17.8,16)],heel,15,46,sign=side,section=.43)
    heel_grain = ring([(843,90,-17,19.7,17.6),(859,90,-16,18.0,16.3)],6,45,sign=side,section=.43)
    for path in heel_grain[1:5:2]:
        stitch('Cuban heel layer seam','boot',np.vstack([path,path[0]]),.53,sole)
    for col in (4,15,-4,-15):
        stitch('Curved gold stitch on toe and shaft','boot',boot_mesh[-37:,col]+[0,.67,-.11],.68,ochre)
    for j in (-6,-3):
        stitch('Hand-lasted toe welt seam','boot',boot_mesh[j,:38]+[0,1.1,.8],.45,belt_stamp)

for obj in scene.objects:
    if obj.get('part') != 'face' or not (obj.name.startswith(('Portrait','Cornea','Upper','Lower','Natural copper',
       'Fleshy','Individual lash','Nostril','Ear','Subtle','Muted rose','Antique-gold'))):
        continue
    for vertex in obj.data.vertices:
        vertex.co.x *= 1.055
        h = FLOOR-vertex.co.z/SCALE
        vertex.co.z -= SCALE*4.35*blend_map(h,73,118)

armature()
collections = {'face':'Portrait and millinery','hair':'Copper waves','torso':'Western shirt and yoke',
               'sleeve':'Rolled sleeves and tassels','palm':'Sculpted forearms and hands',
               'hips':'Tooled leather and high-rise jeans','jeans':'Embroidered flared denim','boot':'Buckskin boots'}
for ob in list(scene.objects):
    if 'part' not in ob:
        continue
    label = collections.get(ob['part'],'Sculpted forearms and hands')
    collection = bpy.data.collections.get(label)
    if collection is None:
        collection = bpy.data.collections.new(label)
        scene.collection.children.link(collection)
    collection.objects.link(ob)
    scene.collection.objects.unlink(ob)
image.pack()
scene['turnaround'] = image.name
scene['pattern'] = 'pattern/uniform.json'
exec((Path(__file__).parent/'studio.py').read_text(encoding='utf-8'))
