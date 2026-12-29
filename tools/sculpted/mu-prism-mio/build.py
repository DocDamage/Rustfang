"""Blender sculpt of Mio from her front and two profile plates."""
import json
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from rig import ANKLES, FINGERS, FLOOR, JOINTS, PALMS, SCALE, influence, xyz

ROOT = Path('art/pedestrians/MU-PRISM-MIO').resolve()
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


skin = material('Warm stage complexion', 'ce917d', .51, finish=190, coat=.17)
skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value = .10
nail = material('Petal manicure', 'd5949b', .34, coat=.35)
shade = material('Warm crease', 'a56e58', .64)
kohl = material('Aubergine eyeliner', '2c1827', .58)
sclera = material('Warm ivory sclera', 'c9b3b4', .26, finish=254, coat=.17)
hair = material('Raspberry dyed hair', 'a51b50', .49, finish=126, coat=.13)
hair.node_tree.nodes.get('Principled BSDF').inputs['Anisotropic'].default_value = .33
fibre = material('Raspberry flyaway', 'a52154', .53, finish=126)
cobalt = material('Cobalt stretch satin', '294aa5', .37, metal=.05, coat=.18)
silver = material('OPAL 03 / pearlescent lamé', 'ccc0d9', .31, metal=.44, coat=.31)
silver_edge = material('Lamé seam piping', 'ded8e6', .42, metal=.26, coat=.26)
silver_shadow = material('Satin facing', 'a49aaf', .48, metal=.17)
chrome = material('Rhodium hardware', 'ded7df', .23, metal=.73, coat=.31)
web = material('Dark pink belt backing', '7e1945', .64)
spandex = material('Dance shorts', '211c37', .67)
pink = material('Cerise knife pleats', 'd42c71', .46, metal=.06, coat=.18)
under = material('Cerise pleat returns', '8f1849', .52, metal=.05)
heel = material('Hot-pink lacquer', 'da1769', .33, metal=.12, coat=.35)
rubber = material('Merlot tread', '541530', .72)
gems = [material(f'Pink crystal facet {i + 1}', c, .21, metal=.33, coat=.48)
        for i, c in enumerate(('f98fbe', 'ee478e', 'cf1e64', '9e1752', 'ffa5d7', 'b93a8f'))]
opal = [material(f'Opal shard facet {i + 1}', c, .26, metal=.38, coat=.37)
        for i, c in enumerate(('f1f0ff', 'd3d1fb', 'a7b4c8', 'e9bfd8'))]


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
        slit = np.interp(y, [105, 119, 145, 184, 228], opening)[:, None]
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


def pearlescence(ob, surf, role):
    x, d, h = np.moveaxis(surf, -1, 0)
    phase = .071*x + .095*d + .085*h + .6*np.sin(.067*h - .105*x)
    rainbow = .057 * np.stack([np.sin(phase), np.sin(phase+2.5), np.sin(phase+4.2)], -1)
    fabric = (.025*np.sin(.89*d + h*1.38) + .024*rng.normal(size=h.shape))[..., None]
    paint(ob, pigment(silver) + rainbow + fabric, role)


# Head, including the profile projection of the bridge, cheeks, mouth and chin.
HEAD = [(21, 0, -8, 8, 14), (28, 0, -8, 20, 29), (39, 0, -6, 26, 36), (49, 0, -6, 27, 36),
        (58, 0, -4, 26, 35), (68, 0, -3, 27, 36), (77, 0, 1, 25, 36), (84, 0, 3, 22, 34),
        (92, 0, 7, 16, 31), (99, 0, 14, 10, 24), (102, 0, 20, 2, 13)]
yy = np.linspace(21, 102, 146)
a = np.linspace(0, AROUND, 240, endpoint=False)[None, :]
_, depth, width, length = smooth_profile(HEAD, yy)
X = width * np.sin(a)
Y = yy[:, None] + 0*a
D = depth + length*np.cos(a)


def sculpt(x, y, w, h):
    return np.exp(-((np.abs(X)-x)/w)**2 - ((Y-y)/h)**2)


D += np.maximum(np.cos(a), 0)**2 * (
    5.2*sculpt(0, 65, 4.5, 12) + 7.3*sculpt(0, 76, 4.0, 4.4) + 3.8*sculpt(4.7, 78, 3.0, 3)
    - 3.95*sculpt(12.5, 58.3, 7.7, 3.8) + 2.4*sculpt(15.5, 51.5, 9.1, 4.2)
    + 4.3*sculpt(18.4, 70.2, 7.1, 8.5) - 2.35*sculpt(17.4, 83.7, 8, 7.9)
    + 1.35*sculpt(0, 83.2, 3.4, 4.1) + 1.9*sculpt(0, 86.8, 8.8, 2.2)
    + 1.7*sculpt(0, 90.1, 7.2, 2.0) - 1.05*sculpt(0, 92.5, 6.1, 1.4)
    + 1.8*sculpt(0, 96.2, 9.1, 3.7))
head = grid('Portrait / jaw, face and scalp', 'face', np.stack([X, D, Y], -1), skin, True, True)
image = bpy.data.images.load(str(ROOT / 'concept/live-action.png'))
iw, ih = image.size
pixel = np.empty(iw*ih*4, 'f')
image.pixels.foreach_get(pixel)
pixel = pixel.reshape(ih, iw, 4)[::-1, :, :3]


def sample(x, y):
    xi, yi = x.astype(int), y.astype(int)
    u, v = x-xi, y-yi
    rgb = sum(pixel[yi+j, xi+i] * ((u if i else 1-u)*(v if j else 1-v))[..., None]
              for i in (0, 1) for j in (0, 1))
    return linear(rgb)


def transition(v, start, end):
    return np.clip((v-start)/(end-start), 0, 1)


plate = sample(273.9 + X, Y)
mask = transition(np.cos(a), .48, .90) * transition(Y, 48.2, 53) * transition(Y, 102, 97)
mask *= transition(plate[..., 1], .09, .21) * transition(np.abs(X), 28, 24)
# Eye geometry replaces the pupils from the plate. The pigment retains the makeup and lip shape.
features = ((np.abs(X) < 11.5) & (Y > 82.6) & (Y < 92))
mask = np.where(features, transition(np.cos(a), .55, .91), np.clip(mask, 0, 1))
eye_gap = np.exp(-((np.abs(X)-12.6)/7.24)**6-((Y-58.4)/2.9)**6)
mask *= 1-.92*eye_gap
base = pigment(skin) * (1 + .02*rng.normal(size=Y.shape)[..., None])
paint(head, base*(1-mask[..., None]) + plate*mask[..., None], 'portrait')


def face_at(x, y):
    row = np.searchsorted(yy, y).clip(1, len(yy) - 1)
    branch = slice(0, X.shape[1]//4) if x >= 0 else slice(-X.shape[1]//4, None)
    upper = np.interp(x, X[row-1, branch], D[row-1, branch])
    lower = np.interp(x, X[row, branch], D[row, branch])
    weight = (y-yy[row-1])/(yy[row]-yy[row-1])
    return upper+(lower-upper)*weight


for s in (-1, 1):
    ellipsoid('Ear helix', 'face', (s*26.4, -2, 67.4), (4.1, 7.5, 10.2), skin)
    ellipsoid('Ear concha', 'face', (s*28.8, 2, 68.1), (1.8, 3.3, 5.0), shade, 14)
    ellipsoid('Earring backing', 'face', (s*29.2, .1, 77.2), (1.9, 1.7, 2.0), chrome, 12)
    u = np.linspace(0, 1, 80)
    xx = s*(6.3+13.15*u)
    upper = 60.4 - 3.15*np.sin(np.pi*u)**.86 - 1.59*u
    lower = 60.4 + 1.06*np.sin(np.pi*u)**.76 - 1.59*u
    f = np.linspace(0, 1, 28)[:, None]
    opening = upper + f*(lower-upper)
    depth = np.asarray([[face_at(x, h) for x,h in zip(xx, line)] for line in opening])
    depth += .40 + 1.32*np.sin(np.pi*f)*np.sin(np.pi*u)
    ob = grid('Cornea and exposed sclera', 'face', np.stack([np.broadcast_to(xx, depth.shape),depth,opening], -1), sclera)
    # The iris belongs to the curved cornea and is clipped by the aperture above.
    dx, dy = xx-s*12.85, opening-58.25
    radius = np.hypot(dx*.99,dy)
    angle = np.arctan2(dy, dx)
    iris_color = (1 + .16*np.sin(angle*29+radius*11) + .14*np.cos(angle*51-radius*8))[...,None] * np.array([.099,.043,.035])
    rim = transition(radius, 2.22, 2.72)[...,None]
    iris_color = iris_color*(1-rim) + rim*[.025,.012,.012]
    iris_amount = transition(radius, 2.88, 2.57)[...,None]
    pupil = transition(radius, 1.34, 1.14)[...,None]
    eye = pigment(sclera)*(1-iris_amount)+(iris_color*(1-pupil)+pupil*[.008,.004,.006])*iris_amount
    illumination = (.56 + .44*np.sin(np.pi*f*.72)**.55)*(.57 + .43*np.sin(np.pi*u)**.45)
    eye *= illumination[..., None]
    eye += .66*np.exp(-((dx+.54)/.27)**2-((dy+.54)/.31)**2)[...,None]
    paint(ob, eye, 'eye')
    stitch('Upper eyelid skin', 'face', np.c_[xx, depth[0]-.17, upper-.46], .21+.29*np.sin(np.pi*u)**.74, skin, 7)
    stitch('Upper lash line', 'face', np.c_[xx, depth[0]+.16, upper-.03], .12+.28*np.sin(np.pi*u)**.74, kohl, 7)
    stitch('Lower lid rim', 'face', np.c_[xx, depth[-1]+.02, lower+.05], .12+.25*np.sin(np.pi*u)**.81, skin, 7)
    ellipsoid('Nostril shadow', 'face', (s*4.05, face_at(s*4.05, 77.6)+.15, 77.6), (1.17,.25,.38), shade, 12)

# Crown and bob. The hem follows the jaw at the front and rises slightly over her left ear.
u = np.linspace(0, 1, 66)[:, None]
a = np.linspace(0, AROUND, 200, endpoint=False)[None, :]
c, s = np.cos(a), np.sin(a)
f = transition(np.arccos(c), .54, .92)
fringe = 1-f*f*(3-2*f)
hem = 104.4 - 55 * fringe - 8.4*np.maximum(0, -c)**2 + .7*np.sin(3*a)
Y = 13 + u*(hem-13)
rows = [(13, 0, -2, 2.0, 3.1), (13.8, 0, -2.4, 8.8, 10.5), (16.2, 0, -3, 16.5, 21),
        (21.7, 0, -4, 24, 29), (34, 0, -5, 35, 39),
        (51, 0, -5, 40, 42), (72, 0, -7, 44, 42), (91, 0, -9, 45, 39), (105, 0, -6, 40.5, 32)]
_, hd, hw, hl = smooth_profile(rows, Y.ravel()).reshape(4, *Y.shape)
flow = 113*a + .48*np.sin(8*a+u*8) + .51*np.sin(u*3 + a*3)
groove = (.19*np.sin(flow) + .29*np.sin(51*a - u*2.2) + .4*np.sin(27*a + .38*u)) * u**.35
X = (hw+groove) * s + 1.6*u*u*np.sin(2*a)
D = hd + (hl+groove)*c + 3.8*fringe*u
Y += u**5*(.38*np.sin(52*a + .1) + .24*np.cos(flow + .7))
bob = grid('Stranded bob and straight fringe', 'face', np.stack([X, D, Y], -1), hair, True)
sat = .69 + .13*np.sin(flow) + .08*np.cos(51*a - u*2.2) + .08*np.cos(27*a + .38*u)
sat *= .78 + .28*np.sin(np.pi*u)**.7
trim = np.asarray([.1, .016, .044]) * np.clip(np.cos(11*a + u*3), 0, 1)[..., None]
paint(bob, pigment(hair)*sat[..., None] + trim, 'hair')
for y, angle in [(22, -.48), (34, -.61), (38, .71), (70, -1.19), (73, 1.12), (79, 2.11), (83, -2.7)]:
    column = int(angle % AROUND / AROUND * X.shape[1])
    first = np.argmin(abs(Y[:, column]-y))
    last = min(len(u)-1, first+19)
    path = np.c_[X[first:last, column], D[first:last, column], Y[first:last, column]]
    t = np.linspace(0, 1, len(path))
    path[:, 0] += np.sin(angle)*(.32 + 1.2*t*t)
    path[:, 1] += np.cos(angle)*(.32 + 1.2*t*t)
    stitch('Loose individual hair', 'face', path, .14*(1-.85*t), fibre, 5)


def facet(name, group, coords, center, m, sign=1):
    p = np.vstack([coords, center])
    count = len(coords)
    faces = [(i, (i+1)%count, count) for i in range(count)] + [tuple(range(count))]
    return mesh(name, group, p, faces, m, [(i*3+i//4) % len(m) for i in range(len(faces))], False)


# Mio's asymmetrical hair pin, a spray of five beveled crystal petals.
for angle, length, width in [(-.38, 19, 3.0), (.2, 24, 3.25), (.79, 20, 3.6), (1.37, 16, 3.8), (1.96, 11, 3.4)]:
    pivot = np.array([29.4, 27.0, 62.5])
    direction = np.array([np.sin(angle), -.30*np.sin(angle), -np.cos(angle)])
    across = np.array([-direction[2], 0, direction[0]])
    center = pivot + direction*length*.54
    corners = [pivot, center+across*width, pivot+length*direction, center-across*width]
    facet('Hair clip opal petal', 'face', corners, center+[0, 2.1, 0], opal)
ellipsoid('Hair clip clasp', 'face', (29.4, 29.3, 62.5), (3, 1.8, 4), chrome, 16)

# Midriff, raised collar, briar-cut bolero and wrinkled lamé sleeves.
piece('Torso and neck', 'torso', [(88, 0, -4, 17, 16), (105, 0, -4, 19, 19), (122, 0, -3, 23, 23),
       (149, 0, -1, 46, 30), (174, 0, 2, 46, 37), (208, 0, 0, 39, 25), (221, 0, 0, 40, 25),
       (248, 0, -.5, 47, 29), (270, 0, -2, 52, 34), (302, 0, -2, 61, 40)], skin, 52, 64)
ellipsoid('Navel crease', 'torso', (0, 27.9, 238), (1.25, .73, 2.0), shade, 14)
b, p = piece('Fitted cobalt bodice', 'torso', fit['Bodice'], cobalt, 35, 72, folds=1.05)
binding = p[-1, ::2]
stitch('Cobalt underband piping', 'torso', np.vstack([binding, binding[0]]), .95, cobalt)
piece('Blue choker', 'torso', [(103, 0, -2, 20.4, 19.1), (107, 0, -2, 20.6, 19.9),
      (121, 0, -2, 22.8, 21.1), (126, 0, -2, 23.5, 22.4)], cobalt, 13, 56)
bolero, p = piece('Bolero / silver body panels', 'bolero', fit['Bolero'], silver, 40, 88,
                  folds=1.7, opening=[.42, .53, .53, .44, .39])
pearlescence(bolero, p, 'lamé')
shell = bolero.modifiers.new('Lining thickness', 'SOLIDIFY')
shell.thickness = .0024
for side in [0, -1]:
    stitch('Open front welt', 'bolero', p[:, side], 1.2, silver_edge)
stitch('Bolero turned bottom edge', 'bolero', p[-1], 1.55, silver_edge)
stitch('Bolero back seam', 'bolero', p[:, p.shape[1]//2] + [0, -.72, 0], .63, silver_edge)

for s in (-1, 1):
    # Pressed lapel has a separate facing and an edge wide enough to catch light.
    bridge = [(s*31, 30, 115), (s*58, 28, 129), (s*55, 36, 149), (s*26, 33, 153)]
    panel('Shaped lapel underlay', 'bolero', bridge, -4.5, silver)
    profile = [(s*20, 20, 107), (s*45, 31, 132), (s*31, 40, 137), (s*47, 44, 146),
               (s*44, 37, 175), (s*25, 31, 219), (s*19.5, 25, 225), (s*23, 33, 159)]
    panel('Angular lapel facing', 'bolero', profile, -2.55, silver_edge)
    stitch('Lapel perimeter', 'bolero', [*profile, profile[0]], .77, silver_shadow)
    top = [(s*39, 30, 131), (s*101, 13, 126), (s*79, 20, 158), (s*58, 26, 164)]
    back = [(s*39, -31, 131), (s*101, 13, 126), (s*79, -18, 158), (s*58, -26, 164)]
    shoulder = mesh('Signature pointed shoulder', 'bolero', top+back,
                    [(0, 1, 3), (1, 2, 3), (4, 5, 7), (5, 6, 7), (0, 4, 5, 1), (2, 6, 7, 3), (1, 5, 6, 2), (3, 7, 4, 0)],
                    [silver, silver_edge], [0, 0, 0, 0, 1, 1, 1, 1], False)
    rounding = shoulder.modifiers.new('Tailored shoulder edge', 'BEVEL')
    rounding.width = .00135
    rounding.segments = 2
    stitch('Shoulder piping', 'bolero', [top[0], top[1], top[2], top[3]], 1.38, silver_edge)
    upper, p = piece('Silver sleeve / articulated folds', 'sleeve', fit['Sleeve'], silver,
                     52, 64, sign=s, folds=3.5)
    pearlescence(upper, p, 'lamé')
    stitch('Sleeve underarm seam', 'sleeve', p[:, 24] + [s*.30, -1, 0], .61, silver_edge)
    cuff, p = piece('Turned wide cuff', 'sleeve', fit['Cuff'], silver, 22, 56, sign=s, folds=.46, section=.89)
    pearlescence(cuff, p, 'lamé')
    for row in (2, -3):
        brim = p[row, ::2]
        stitch('Cuff binding', 'sleeve', np.vstack([brim, brim[0]]), 1.2, silver_edge)


def heart(name, group, x, d, y, size, side):
    points = np.array([(0, -.33), (-.32, -.65), (-.66, -.63), (-.86, -.38), (-.82, -.08),
                       (-.48, .27), (0, .70), (.49, .27), (.83, -.08), (.86, -.38), (.67, -.63), (.33, -.65)])
    make = lambda f, dep: np.c_[x+size*f*points[:, 0], np.full(len(points), d+side*dep), y+size*f*points[:, 1]]
    bezel = make(1.04, 0)
    stitch(name+' rhodium setting', group, np.vstack([bezel, bezel[0]]), .077*size, chrome, 6)
    rim = make(.98, 1.0)
    mid = make(.63, .20*size)
    top = np.array([x, d + side*size*.30, y-.05*size])
    vertices = np.vstack([rim, mid, top])
    n = len(rim)
    faces = [(i, (i+1)%n, n+i) for i in range(n)] + [(n+i, (i+1)%n, n+(i+1)%n) for i in range(n)]
    faces += [(n+i, n+(i+1)%n, 2*n) for i in range(n)]
    facet_ids = [(j*5 + j//4) % len(gems) for j in range(len(faces))]
    mesh(name+' multifacet crystal', group, vertices, faces, gems, facet_ids, False)


heart('Throat pin', 'torso', 0, 34.1, 137.2, 10.25, 1)
heart('Left lapel emblem', 'bolero', 47.3, 40.3, 153, 15.75, 1)
heart('Back emblem', 'bolero', 0, -45, 170, 37.5, -1)

# One connected, sixteen-pleat skirt. The knife returns fold inward behind each bright face.
rows = np.asarray(fit['Skirt pleat'])
z = np.linspace(rows[0, 0], rows[-1, 0], 40)
x, d, w, depth = smooth_profile(rows, z)
repeat = np.array([0, .14, .24, .34, .52, .73, .92])
angle = (np.arange(16)[:, None] + repeat).reshape(-1)[None, :] * AROUND/16
knife = np.tile([-.025, -.128, -.102, .016, .04, .042, .036], 16)[None, :]
fullness = transition(z[:, None], 259, 342)**.66
shape = 1 + fullness*knife + .008*np.sin(3*angle + .022*z[:, None])
skirt = np.stack([(w*shape)*np.sin(angle), d+depth*shape*np.cos(angle),
                  z[:, None]+(9.2*np.abs(np.cos(angle))**5-9.1*fullness)*fullness + 0*angle], -1)
palette = [int(j % len(repeat) < 3) for j in range(skirt.shape[1])] * (skirt.shape[0]-1)
kilt = grid('Cerise skirt / knife folds and returns', 'skirt', skirt, [pink, under], True, indices=palette)
lined = kilt.modifiers.new('Skirt lining', 'SOLIDIFY')
lined.thickness = .0016
lined.material_offset = 1
hem = skirt[-1]
stitch('Stitched skirt hem', 'skirt', np.vstack([hem, hem[0]]), .71, under, 5)
piece('Waistband leather backing', 'skirt', fit['Waistband'], web, 19, 76)
for a in np.linspace(0, AROUND, 14, endpoint=False):
    if np.cos(a) > .98:
        continue
    x, d = 51*np.sin(a), 34*np.cos(a)
    across = np.array([np.cos(a), -.68*np.sin(a), 0])*7.8
    p = np.array([x, d, 256])
    panel('Segmented silver belt keeper', 'skirt', [p-across-[0,0,8], p+across-[0,0,8],
          p+across+[0,0,8], p-across+[0,0,8]], -3.6*np.sign(d), chrome)
heart('Belt clasp', 'skirt', 0, 36, 257.5, 13, 1)

# Upper legs are shaped around the front patella and the lateral calf profile.
for s in (-1, 1):
    piece('Fitted modesty short leg', 'thigh', [(275, 24, -1, 23, 20), (303, 33, -1, 28, 25),
          (334, 39, 0, 30, 31), (351, 42, 0, 32, 34), (357, 43, -1, 31, 34)], spandex, 25, 46, sign=s)
    rows = [(342, 42, -1, 30, 32), (362, 43, -1, 31, 34), (387, 45, 0, 29, 32),
            (419, 49, 3, 26, 28), (445, 55, 5, 22, 24), (469, 59, 4, 21, 22),
            (488, 63, 3, 19.7, 20.9), (505, 63, 0, 20.2, 19.6), (521, 64, -1, 21, 21)]
    p = ring(rows, 43, 64, s)
    x, d, h = np.moveaxis(p, -1, 0)
    front = np.maximum(0, np.cos(np.linspace(0, AROUND, x.shape[1], endpoint=False)))
    p[..., 1] += front**5 * (3.6*np.exp(-((h-465)/13)**2) - 2*np.exp(-((h-482)/7)**2))
    leg = grid('Anatomical thigh and knee', 'thigh', p, skin, True, True)
    tan = .98 + .085*np.cos(np.linspace(0, AROUND, x.shape[1], endpoint=False))[None, :]
    color = pigment(skin) * (tan + .018*rng.normal(size=h.shape))[..., None]
    color *= 1 + (.042*np.cos(x*.19 + h*.10) + .039*np.exp(-((h-466)/11)**2))[..., None]
    paint(leg, color, 'skin')
    piece('Wrist and palm / metacarpal form', 'palm', [(310, 112, 1, 8.3, 9), (320, 112, 1, 8.2, 9.2),
          (332, 113, 1, 10.4, 10.8), (341, 114, 1.4, 10.2, 10.5), (347, 115, 2.5, 7.1, 9.3)],
          skin, 24, 32, sign=s)
    for name, points in FINGERS.items():
        start, end = points[0][-1], points[-1][-1]
        q = np.linspace(start, end, 21)
        x, d = (np.interp(q, [p[2] for p in points], [p[j] for p in points]) for j in (0, 1))
        if name == 'thumb':
            r0, r1 = 4.3, 2.8
        else:
            r0, r1 = (3.8, 2.45) if name != 'little' else (3.2, 2.1)
        u = np.linspace(0, 1, len(q))
        r = (r0+(r1-r0)*u + .26*np.sin(u*13)) * (1-.77*transition(u, .90, 1)**2)
        sketch = np.c_[s*x, d, q]
        stitch(name+' / phalanges', name, sketch, r, skin, 11)
        axes = (min(1.18, r1*.55), r1*.65, 2.9)
        ellipsoid(name+' nail', name, (s*(x[-3]+r1*.72), d[-3]+.25, q[-3]-.45), axes, nail, 12)

    upper = fit['Boot shaft'][:-2] + [(638, 77, -6, 12.8, 15.5), (650, 78.5, 1.5, 13.6, 20),
             (663, 79.4, 5.8, 15.2, 25), (674, 81, 14, 15.7, 34), (683, 82.5, 24, 16.8, 30),
             (691, 83, 31, 18.2, 25), (696, 83, 33, 18.3, 24)]
    tube, p = piece('Knee boot / cut silver shaft', 'boot', upper, silver,
                    67, 62, sign=s, folds=1.32, section=.88)
    pearlescence(tube, p, 'lamé')
    stitch('Boot front raised seam', 'boot', p[:, 0]+[0, .23, 0], .74, silver_edge)
    stitch('Boot back closure welt', 'boot', p[:, 28]+[0, -.55, 0], .71, silver_edge)
    lip_edge = p[0, ::2]
    stitch('Bound boot opening', 'boot', np.vstack([lip_edge, lip_edge[0]]), 1.62, silver_edge)
    piece('Lacquer toe and outsole', 'boot', [(690, 83, 35, 17, 22), (695, 83, 34.8, 18.6, 25.8),
          (699, 83, 34.8, 18.8, 25.6), (702, 83, 34.8, 17.7, 24.8)], heel, 12, 44, sign=s, section=.76)
    piece('Sculpted pink block heel', 'boot', [(640, 77, -15.4, 10.8, 10.8), (649, 77.3, -14.7, 12.6, 12.5),
          (670, 77.8, -15, 10.6, 10.4), (697, 78, -15.2, 9.6, 10.2), (702, 78, -15.2, 10.2, 10.3)],
          heel, 24, 36, sign=s, section=.37)
    piece('Heel grip pad', 'boot', [(700, 78, -15.2, 10.5, 10.3), (702, 78, -15.2, 9.9, 9.9)],
          rubber, 4, 28, sign=s, section=.39)
    for y in (507, 529):
        shaft = np.interp(y, [496, 529], [63, 64])
        piece('Silver buckle strap', 'boot', [(y-4, shaft, -1, 23.7, 24.8), (y+5, shaft, -1, 23.7, 24.8)],
              silver_edge, 7, 48, sign=s)
        frame = np.asarray([(s*(shaft+18.7), 16.5, y-6), (s*(shaft+25.1), 8, y-6),
                            (s*(shaft+25.1), 8, y+6), (s*(shaft+18.7), 16.5, y+6)])
        stitch('Rhodium boot buckle', 'boot', np.vstack([frame, frame[0]]), 1.32, chrome)
        stitch('Boot buckle tang', 'boot', [frame[0]+[0,.4,6], frame[1]+[0,.4,6]], .87, silver_shadow)


def armature():
    def link(name, head, tip, parent):
        bone = data.edit_bones.new(name)
        bone.head = xyz(*head)
        bone.tail = xyz(*tip)
        if parent is not None:
            bone.parent = data.edit_bones[names[parent]]
        names.append(name)

    candidates = [o for o in scene.objects if 'part' in o]
    data = bpy.data.armatures.new('Mio · 45 bind joints')
    ob = bpy.data.objects.new('Mio performance rig', data)
    ob.show_in_front = True
    scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    names = []
    link('pelvis', JOINTS[0], JOINTS[1], None)
    link('spine', JOINTS[1], JOINTS[2], 0)
    link('head', JOINTS[2], (0, -3, 34), 1)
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
        link('palm.'+side, PALMS[i], (s*115, 5, 343), 4+2*i)
        for digit, points in FINGERS.items():
            p = [(s*x, d, y) for x, d, y in points]
            for j in range(3):
                link(f'{digit}.{j+1}.{side}', p[j], p[j+1], palm if j == 0 else len(names)-1)
    for i, side in enumerate(('L', 'R')):
        link('foot.'+side, ANKLES[i], ((1-2*i)*82, 46, 687), 8+2*i)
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


armature()
for ob in scene.objects:
    if 'part' not in ob:
        continue
    type_name = {'face':'Portrait and hair', 'torso':'Torso', 'bolero':'Tailored silver bolero',
                 'sleeve':'Tailored silver bolero', 'thigh':'Legs and dance shorts',
                 'palm':'Hands', 'boot':'Silver knee boots', 'skirt':'Pleated stage skirt'}.get(ob['part'], 'Hands')
    collection = bpy.data.collections.get(type_name)
    if collection is None:
        collection = bpy.data.collections.new(type_name)
        scene.collection.children.link(collection)
    collection.objects.link(ob)
    scene.collection.objects.unlink(ob)
image.pack()
scene['turnaround'] = image.name
scene['pattern'] = 'pattern/uniform.json'
exec((Path(__file__).parent/'studio.py').read_text())
