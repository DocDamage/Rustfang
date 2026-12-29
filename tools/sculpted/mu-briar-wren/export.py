"""Bake Wren's editable sculpt, finish atlas, and 45-joint skin into RFS1."""
from pathlib import Path
import gzip
import json
import struct
import sys

import bpy
import numpy as np
import OpenImageIO as oiio

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[2]
sys.path.insert(0,str(SOURCE))
from rig import HANDS, REST, weights

GAME = ROOT/'art/pedestrians/MU-BRIAR-WREN/game'
GAME.mkdir(exist_ok=True)
RES = 1024
PAD = 5
FACE_X, FACE_Y = 16,16
base = np.full((RES,RES,3),.50,'f')
relief = np.full((RES,RES,3),.50,'f')
relief[:,:,2] = .98
materials = {}
pieces,triangles = [],[]
vertex_count = 0


def read(collection,name,dtype,width):
    values = np.empty(len(collection)*width,dtype)
    collection.foreach_get(name,values)
    return values.reshape(-1,width)


def srgb(linear):
    return np.clip(np.where(linear < .0031308,12.92*linear,1.055*np.maximum(0,linear)**(1/2.4)-.055),0,1)


def prepare_face(obj):
    bw,bh = obj['paint_dimensions']
    color = read(obj.data.color_attributes['Wren complexion'].data,'color','f',4)[:,:3]
    raster = srgb(color.reshape(bh,bw,3))
    padded = np.pad(raster,((0,0),(PAD,PAD),(0,0)),mode='wrap')
    padded = np.pad(padded,((PAD,PAD),(0,0),(0,0)),mode='edge')
    base[FACE_Y-PAD:FACE_Y+bh+PAD,FACE_X-PAD:FACE_X+bw+PAD] = padded
    rng = np.random.default_rng(6134)
    relief[FACE_Y:FACE_Y+bh,FACE_X:FACE_X+bw,:2] += rng.normal(0,.011,(bh,bw,2))
    row = np.arange(bw*bh)
    angle = (row%bw+.5)/bw*2*np.pi
    for key,v in [('phase sin',np.sin(angle)),('phase cos',np.cos(angle)),
                  ('face v',(FACE_Y+row//bw+.5)/RES)]:
        attribute = obj.data.attributes.new(key,'FLOAT','POINT')
        attribute.data.foreach_set('value',v.astype('f'))


def write_swatch(mat):
    index = len(materials)
    cell = 76
    x = 6 + index%13*cell
    y = 188 + index//13*cell
    if y+cell > RES:
        raise ValueError('Wren material atlas is full')
    shader = mat.node_tree.nodes['Principled BSDF'].inputs
    c = srgb(np.array(shader['Base Color'].default_value[:3]))
    grain = mat.get('grain',0)
    rng = np.random.default_rng(43+index)
    z = np.linspace(0,2*np.pi,cell)
    u,v = np.meshgrid(z,z)
    if 'denim' in mat.name.lower():
        woven = .42*np.sin(19*u-27*v)+.28*np.cos(26*u)*np.sin(20*v)
    elif 'suede' in mat.name.lower():
        woven = .32*np.sin(31*u+27*v)*np.sin(33*v-18*u)
    elif 'turquoise' in mat.name.lower():
        woven = .16*np.cos(6*u-7*v)+.11*np.sin(15*u+14*v)
        veins = np.exp(-((np.cos(u*2.1-v*2)+.4*np.sin(v*4))/.105)**2)
        c = c[None,None,:]*(1-.29*veins[...,None])
    else:
        woven = (np.cos(22*u)*np.sin(19*v)+.54*np.sin(24*u+21*v))*.48
    mottle = rng.normal(0,1,(cell,cell))
    value = (woven*.39+mottle*.32)*grain
    base[y:y+cell,x:x+cell,:] = np.clip(c*(1+value[...,None]*3),0,1)
    relief[y:y+cell,x:x+cell,:2] = .50+grain*np.stack([woven*.56+mottle*.26,
                                                        np.sin(u*18)*.3+mottle*.32],-1)
    finish = mat.get('finish',0)
    materials[mat.name] = (x,y,shader['Metallic'].default_value,1-shader['Roughness'].default_value,
                           0,finish/255 if finish>=64 else 0)
    return materials[mat.name]


objects = [ob for ob in bpy.context.scene.objects if 'rig' in ob]
targets = {
    'Wren facial sculpt': 14600,
    'Neck and clavicles': 1800,
    'Center-parted hair cap': 1800,
    'Crown swept lock': 120,
    'Temple face-framing wave': 115,
    'Interlaced braid lock': 760,
    'Braid root and core': 390,
    'Long braid filaments': 87,
    'Continuous flared denim': 7900,
    'Suede sleeve': 3100,
    'Cropped open suede jacket': 5600,
    'Linen button shirt': 2900,
    'Scalloped embroidered suede yoke': 1530,
    'Yoke individual suede fringe': 75,
    'Outside sleeve suede fringe': 74,
    'Rose raised petal border': 78,
    'Gold leaf vein': 52,
    'Buckle scalloped engraving': 50,
    'Hand lasted western boot': 1100,
}
runtime_objects = []
for obj in objects:
    label = obj.name.split('.')[0]
    # Preserve the sculpted locks and use every fourth fine strand in real time.
    if label in ('Crown fly strand','Long braid filaments'):
        serial = obj.name.partition('.')[2]
        if serial and int(serial)%4:
            continue
    runtime_objects.append((obj,label))
for obj,label in runtime_objects:
    if 'paint_dimensions' in obj:
        prepare_face(obj)
    obj.data.calc_loop_triangles()
    estimate = len(obj.data.loop_triangles)
    if any(mod.type=='SOLIDIFY' for mod in obj.modifiers):
        estimate *= 2
    target = targets.get(label,155)
    if estimate>target:
        reduce = obj.modifiers.new('In-game mesh budget','DECIMATE')
        reduce.ratio = target/estimate
    for mod in obj.modifiers:
        if mod.type=='BEVEL':
            mod.segments = 2
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
for obj,_ in runtime_objects:
    evaluated = obj.evaluated_get(deps)
    data = evaluated.to_mesh()
    data.transform(evaluated.matrix_world)
    data.update()
    data.calc_loop_triangles()
    if not data.loop_triangles:
        evaluated.to_mesh_clear()
        continue
    p = read(data.vertices,'co','f',3)[:,[0,2,1]]*[1,1,-1]
    n = read(data.vertices,'normal','f',3)[:,[0,2,1]]*[1,1,-1]
    faces = read(data.loop_triangles,'vertices','i',3)
    slots = read(data.loop_triangles,'material_index','i',1).ravel()
    skin = weights(obj['rig'],p)
    face_atlas = 'face v' in data.attributes
    if face_atlas:
        s,c = (read(data.attributes[key].data,'value','f',1).ravel() for key in ('phase sin','phase cos'))
        bw = obj['paint_dimensions'][0]
        tile = np.mod(np.arctan2(s,c)/(2*np.pi),1)*bw
    for slot in np.unique(slots):
        mat = data.materials[slot]
        x,y,*finish = materials.get(mat.name) or write_swatch(mat)
        selected = faces[slots==slot]
        if face_atlas:
            u = tile[selected]
            crossing = np.ptp(u,axis=1)>.5*bw
            low = crossing[:,None] & (u<.5*bw)
            packed,inverse = np.unique((2*selected+low).ravel(),return_inverse=True)
            ids = packed//2
            u = (FACE_X+np.minimum(tile[ids]+(packed%2)*bw,bw+PAD-.5))/RES
            v = read(data.attributes['face v'].data,'value','f',1).ravel()[ids]
        else:
            ids,inverse = np.unique(selected.ravel(),return_inverse=True)
            points = p[ids]
            # Planar UVs span a region of the swatch proportional to each object's physical size.
            u = (x+38+np.clip((points[:,0]+.42*points[:,2])*75,-31,31))/RES
            v = (y+38+np.clip((points[:,1]-.865)*36,-31,31))/RES
        surface = np.tile(finish,(len(ids),1))
        pieces.append(np.c_[p[ids],n[ids],skin[ids],u,v,surface])
        triangles.append(inverse.reshape(-1,3)+vertex_count)
        vertex_count += len(ids)
    evaluated.to_mesh_clear()

verts = np.concatenate(pieces)
tris = np.concatenate(triangles)
position = verts[:,:3]
low,high = position.min(0)-.0001,position.max(0)+.0001
assert np.isfinite(verts).all()
assert set(verts[:,6:10][verts[:,10:14]>0])==set(range(45))
assert (verts[:,10:14].sum(1)==255).all()
images = []
for label,data in [('color',base),('relief',relief)]:
    image = oiio.ImageBuf(oiio.ImageSpec(RES, RES, 3, 'uint8'))
    assert image.set_pixels(image.roi,data),image.geterror()
    image.specmod().attribute('compression','webp:98')
    path = GAME/(label+'.webp')
    assert image.write(str(path)),image.geterror()
    images.append(path.read_bytes())
info = dict(id='mu-briar-wren',portraitSurface=1,tailor=True,rest=REST,fingers=HANDS,
            box=[low.tolist(),high.tolist()],
            parts=[dict(name='body',vertices=vertex_count,indices=tris.size,morphs=[])],
            images=list(map(len,images)))
header = json.dumps(info,separators=(',',':')).encode()
header += b' '*(-len(header)%4)
archive = gzip.compress(b''.join([
    b'RFS1',struct.pack('<I',len(header)),header,
    np.rint((position-low)/(high-low)*65535).astype('<u2').tobytes(),
    bytes(2*(vertex_count%2)),
    np.rint(np.c_[verts[:,3:6],np.zeros(vertex_count)]*127).astype('i1').tobytes(),
    np.rint(verts[:,14:16]*65535).astype('<u2').tobytes(),
    verts[:,6:14].astype('u1').tobytes(),
    np.rint(verts[:,16:]*255).astype('u1').tobytes(),
    tris.astype('<u4').tobytes(),*images
]),mtime=0)
for out in [GAME,ROOT/'assets/sculpted']:
    (out/'mu-briar-wren.rfs').write_bytes(archive)
print('Wren:',vertex_count,'vertices,',len(tris),'triangles,',len(materials),'materials, 45 joints',flush=True)
