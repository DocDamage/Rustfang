"""Bake Mio's mesh, two atlases and 45-joint rig to Rustfang's RFS1 format."""
import gzip
import json
import struct
import sys
from pathlib import Path

import bpy
import numpy as np
import OpenImageIO as oiio

sys.path.insert(0, str(Path(__file__).parent))
from rig import FLOOR, HANDS, REST, SCALE, influence, ramp

ID = 'mu-prism-mio'
OUT = Path('art/pedestrians/MU-PRISM-MIO/game')
OUT.mkdir(exist_ok=True, parents=True)
ATLAS_SIZE = 1024
atlas = np.full((ATLAS_SIZE, ATLAS_SIZE, 3), .44, dtype='f')
normal = np.full_like(atlas, .5)
normal[:, :, 2] = 1
swatches = {}
next_x, next_y, height_on_row = 10, 400, 0


def srgb(values):
    return np.clip(1.055*np.maximum(0, values)**(1/2.4)-.055, 0, 1)


def read(collection, prop, dtype, width):
    data = np.empty(len(collection)*width, dtype)
    collection.foreach_get(prop, data)
    return data.reshape(-1, width)


def put_texture(ob):
    global next_x, next_y, height_on_row
    w, h = ob['paint']
    if next_x+w+10 >= ATLAS_SIZE:
        next_y += height_on_row+12
        next_x, height_on_row = 10, 0
    x, y = next_x, next_y
    next_x += w+12
    height_on_row = max(height_on_row, h)
    assert y+h+5 < ATLAS_SIZE
    data = ob.data
    rgb = read(data.color_attributes['Pigment'].data, 'color', 'f', 4).reshape(h, w, 4)[:, :, :3]
    circular = ob['paint_type'] != 'eye' and not ob.name.startswith('Bolero')
    if circular:
        rgb = np.roll(rgb, w//2, axis=1)
    color = srgb(rgb)
    padding = 'wrap' if circular else 'edge'
    atlas[y-5:y+h+5, x-5:x+w+5] = np.pad(np.pad(color, ((0,0),(5,5),(0,0)), mode=padding),
                                           ((5,5),(0,0),(0,0)), mode='edge')
    noise = np.random.default_rng(x+503*y).normal(0, 1, (h,w,2))
    strength = {'portrait':.010,'eye':.002,'hair':.019,'lamé':.024,'skin':.014}[ob['paint_type']]
    normal[y-5:y+h+5, x-5:x+w+5, :2] = .5 + strength*np.pad(
        np.pad(noise, ((0,0),(5,5),(0,0)), mode=padding), ((5,5),(0,0),(0,0)), mode='edge')
    pos = np.arange(h*w)
    v = (y+pos//w+.5)/ATLAS_SIZE
    if circular:
        theta = 2*np.pi*((pos+w//2)%w+.5)/w
        axes = [('sculptCos', np.cos(theta)), ('sculptSin', np.sin(theta))]
    else:
        axes = [('sculptU', (x+pos%w+.5)/ATLAS_SIZE)]
    for label, uv in [*axes, ('sculptV', v)]:
        layer = data.attributes.new(label, 'FLOAT', 'POINT')
        layer.data.foreach_set('value', uv.astype('f'))
    swatches[ob.name] = (x, w)


objects = [ob for ob in bpy.context.scene.objects if 'part' in ob]
for ob in objects:
    if 'paint' in ob:
        put_texture(ob)
    name = ob.name.split('.')[0]
    target = {'Portrait / jaw, face and scalp': 9400, 'Stranded bob and straight fringe': 5300,
              'Bolero / silver body panels': 2800, 'Silver sleeve / articulated folds': 2600,
              'Knee boot / cut silver shaft': 2100, 'Cornea and exposed sclera': 2100,
              'Cerise skirt / knife folds and returns': 3600, 'Anatomical thigh and knee': 1850,
              'Fitted cobalt bodice': 1750}.get(name, 330)
    polygons = len(ob.data.polygons)
    if polygons*2 > target:
        ob.modifiers.new('Runtime mesh reduction', 'DECIMATE').ratio = target/(2*polygons)


palette = {}


def material_swatch(mat):
    if mat.name in palette:
        return palette[mat.name]
    k = len(palette)
    row, col = divmod(k, 20)
    x, y = 5+col*48, 5+row*48
    assert y+48 < 388
    surface = mat.node_tree.nodes.get('Principled BSDF').inputs
    color = srgb(np.array(surface['Base Color'].default_value[:3]))
    softness = .008 if mat['finish'] >= 190 else .022
    noise = np.random.default_rng(k+401).normal(0, softness, (48, 48, 1))
    atlas[y:y+48, x:x+48] = np.clip(color+noise, 0, 1)
    normal[y:y+48, x:x+48, :2] += noise
    palette[mat.name] = (x, y, surface['Metallic'].default_value, 1-surface['Roughness'].default_value, mat['finish'])
    return palette[mat.name]


chunks, tris = [], []
count = 0
dg = bpy.context.evaluated_depsgraph_get()
for ob in objects:
    eval_ob = ob.evaluated_get(dg)
    data = eval_ob.to_mesh(preserve_all_data_layers=True, depsgraph=dg)
    data.transform(eval_ob.matrix_world)
    data.update()
    data.calc_loop_triangles()
    if not data.loop_triangles:
        eval_ob.to_mesh_clear()
        continue
    tri = read(data.loop_triangles, 'vertices', 'i', 3)
    groups = read(data.loop_triangles, 'material_index', 'i', 1).ravel()
    P = read(data.vertices, 'co', 'f', 3)[:, [0,2,1]]*[1,1,-1]
    N = read(data.vertices, 'normal', 'f', 3)[:, [0,2,1]]*[1,1,-1]
    w = influence(ob['part'], ob.name, P)
    joints = np.argsort(-w, axis=1)[:, :4]
    w = np.rint(np.take_along_axis(w, joints, axis=1)*255).astype(int)
    w[:, 0] += 255-w.sum(axis=1)
    circular = 'sculptSin' in data.attributes
    textured = 'sculptV' in data.attributes
    if circular:
        left, columns = swatches[ob.name]
        s, c = (read(data.attributes[key].data, 'value', 'f', 1)[:, 0] for key in ('sculptSin','sculptCos'))
        u = np.mod(np.arctan2(s, c)/(2*np.pi), 1)*columns
    for material_index in np.unique(groups):
        mat = data.materials[material_index]
        tx, ty, metal, gloss, code = material_swatch(mat)
        selected = tri[groups == material_index]
        # Preserve the normals on the individually cut jeweled stones.
        faceted = any(token in ob.name for token in ('multifacet', 'opal petal', 'pointed shoulder'))
        if faceted:
            index = selected.ravel()
            remap = np.arange(len(index))
            locations = P[selected]
            normals = np.cross(locations[:, 1]-locations[:, 0], locations[:, 2]-locations[:, 0])
            norms = np.linalg.norm(normals, axis=1)[:, None]
            norm = np.repeat(normals/np.maximum(norms, 1e-10), 3, axis=0)
        elif circular:
            corners = u[selected]
            crosses = np.ptp(corners, axis=1) > .5*columns
            padding = crosses[:, None] & (corners < .5*columns)
            packed, remap = np.unique((2*selected+padding).ravel(), return_inverse=True)
            index = packed//2
            norm = N[index]
        else:
            index, remap = np.unique(selected.ravel(), return_inverse=True)
            norm = N[index]
        p = P[index]
        params = np.tile([(tx+24)/ATLAS_SIZE, (ty+24)/ATLAS_SIZE, metal, gloss, 0, code/255], (len(index),1))
        if textured:
            params[:, 1] = read(data.attributes['sculptV'].data, 'value','f',1)[index,0]
            if circular:
                params[:, 0] = (left + np.minimum(u[index]+(packed%2)*columns, columns+4.5))/ATLAS_SIZE
            else:
                params[:, 0] = read(data.attributes['sculptU'].data,'value','f',1)[index,0]
        else:
            params[:, :2] += np.c_[p[:, 0]*.045, (p[:, 1]-np.median(p[:, 1]))*.030]
            params[:, 0] = np.clip(params[:, 0], (tx+2)/ATLAS_SIZE, (tx+46)/ATLAS_SIZE)
            params[:, 1] = np.clip(params[:, 1], (ty+2)/ATLAS_SIZE, (ty+46)/ATLAS_SIZE)
        if ob['part'] == 'skirt':
            screen_y = FLOOR-p[:, 1]/SCALE
            center = 1-ramp(np.abs(p[:, 0])/SCALE, 12, 65)
            params[:, 4] = (.14+.34*center)*ramp(screen_y, 273, 358)
            params[:, 5] = .5+np.clip(p[:, 2]/.17, -1, 1)*.5
        chunks.append(np.c_[p, norm, joints[index], w[index], params])
        tris.append(remap.reshape(-1,3)+count)
        count += len(index)
    eval_ob.to_mesh_clear()

V, T = np.vstack(chunks), np.vstack(tris)
P = V[:, :3]
lo, hi = P.min(0)-.0001, P.max(0)+.0001
assert np.isfinite(V).all()
assert set(V[:,6:10][V[:,10:14] > 0]) == set(range(45))
assert (V[:,10:14].sum(axis=1) == 255).all()
print(f'{ID}: {count:,} vertices, {len(T):,} triangles, {len(palette)} finishes and 45 weighted joints', flush=True)
images = []
for tag, pixels in [('color',atlas), ('relief',normal)]:
    img = oiio.ImageBuf(oiio.ImageSpec(ATLAS_SIZE, ATLAS_SIZE, 3, 'uint8'))
    assert img.set_pixels(img.roi, pixels), img.geterror()
    img.specmod().attribute('compression', 'webp:98')
    filename = OUT / (tag+'.webp')
    assert img.write(str(filename)), img.geterror()
    images.append(filename.read_bytes())

info = dict(id=ID, portraitSurface=1, tailor=True, rest=REST, fingers=HANDS, box=[lo.tolist(),hi.tolist()],
            parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])], images=list(map(len,images)))
header = json.dumps(info, separators=(',',':')).encode()
header += b' '*(-len(header)%4)
components = [b'RFS1', struct.pack('<I',len(header)), header,
              np.rint((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(), bytes(2*(count%2)),
              np.rint(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),
              np.rint(V[:,14:16]*65535).astype('<u2').tobytes(), V[:,6:14].astype('u1').tobytes(),
              np.rint(V[:,16:]*255).astype('u1').tobytes(), T.astype('<u4').tobytes(), *images]
archive = gzip.compress(b''.join(components), mtime=0)
(OUT/(ID+'.rfs')).write_bytes(archive)
(Path('assets/sculpted')/(ID+'.rfs')).write_bytes(archive)
