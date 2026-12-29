"""Bake Aza's mesh, surface atlas and 45-joint Tailor rig into RFS1."""
import sys
from pathlib import Path
import bpy
import numpy as np
import json
import struct
import gzip
import OpenImageIO as oiio

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mesh import SCALE, SOLE
from wardrobe import fingers

out = Path('art/pedestrians/MU-PRISM-AZA/game')
out.mkdir(exist_ok=True, parents=True)


def pt(x, d, y):
    return (np.array([x, SOLE-y, d])*SCALE).tolist()


rest = dict(
    joints=[pt(*q) for q in [(0, -9, 418), (0, -3, 299), (0, -5, 146),
                             (89, -4, 198), (121, 1, 318), (-89, -4, 198), (-121, 1, 318),
                             (48, -9, 418), (66, 6, 567), (-48, -9, 418), (-66, 6, 567)]],
    hands=[pt(s*151, 10, 430) for s in (1, -1)],
    feet=[pt(s*101, -8, 812) for s in (1, -1)],
    footBones=[43, 44], wide=.198, deep=.204, coat=False,
)
hands = [
    dict(
        palm=11+16*i, fore=4+2*i,
        digits=[dict(index=12+16*i+3*k, name=name, points=[pt(*q) for q in path])
                for k, (name, path) in enumerate(zip(('index', 'middle', 'ring', 'little', 'thumb'),
                                                     fingers(side)))],
    )
    for i, side in enumerate((1, -1))
]


def ramp(x, a, b):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def weights(part, name, q):
    x, h, _ = q.T
    y = SOLE-h/SCALE
    i = int(x.mean() < 0)
    arm, leg = 3+2*i, 7+2*i
    a = np.zeros((len(x), 45))

    def split(j, k, t):
        a[:, j], a[:, k] = 1-t, t

    if part == 'head':
        a[:, 2] = 1
    elif part == 'mane':
        split(1, 2, ramp(y, 265, 102))
        hip = .66*ramp(y, 267, 429)
        a *= 1-hip[:, None]
        a[:, 0] = hip
    elif part == 'body':
        split(1, 2, ramp(y, 178, 131))
    elif part in ('arm', 'anatomy'):
        across = abs(x)/SCALE
        # Keep the clavicle and the plunge inset on the torso. Below the
        # armhole the blend finishes across the inner edge of the deltoid.
        start = np.interp(y, [173, 190, 209, 225, 241], [55, 54, 58, 64, 67])
        end = np.interp(y, [173, 190, 209, 225, 241, 257], [89, 92, 92, 85, 76, 70])
        arm_weight = ramp(across, start, end)
        if part == 'arm':
            arm_weight[:] = 1
        fore = ramp(y, 297, 331)
        a[:, 1] = 1-arm_weight
        for side in range(2):
            mask = (x >= 0) if side == 0 else (x < 0)
            a[:, 3+2*side] = arm_weight*(1-fore)*mask
            a[:, 4+2*side] = arm_weight*fore*mask
        neck = (1-arm_weight)*ramp(y, 175, 127)
        a[:, 1] -= neck
        a[:, 2] += neck
    elif part == 'boots':
        split(43+i, leg+1, ramp(y, 821, 782))
    elif part == 'hands':
        hand = hands[i]
        key = name.split('.')[0].split(' ')[0].lower()
        if key == 'palm':
            split(arm+1, hand['palm'], ramp(y, 423, 447))
        else:
            digit = next(d for d in hand['digits'] if d['name'] == key)
            a[:, hand['palm']] = 1
            for n, p in enumerate(digit['points'][:3]):
                t = ramp(h, p[1]+.009, p[1]-.009)
                a *= 1-t[:, None]
                a[:, digit['index']+n] = t
    elif part == 'legs':
        split(leg, leg+1, ramp(y, 534, 604))
        hip = ramp(y, 451, 389)
        a *= 1-hip[:, None]
        a[:, 0] = hip
    else:
        split(1, 0, ramp(y, 274, 347))
    ids = np.argsort(-a, axis=1)[:, :4]
    packed = np.rint(np.take_along_axis(a, ids, axis=1)*255).astype(int)
    packed[:, 0] += 255-packed.sum(1)
    return np.c_[ids, packed].astype('u1')



objs=[]
atlas=np.full((1024,1024,3),.45,'f');normal=np.ones_like(atlas);normal[:,:,:2]=.5
def swatch(ob,w,h,x,y,wrap=False):
    # Transfer the high-resolution pigment grid before the decimator
    # interpolates UVs. Place the cylindrical seam behind the ears.
    data=ob.data
    rgba=np.empty(w*h*4,'f')
    data.color_attributes['Complexion'].data.foreach_get('color',rgba)
    rgb=rgba.reshape(h,w,4)[:,:,:3]
    if wrap:rgb=np.roll(rgb,w//2,axis=1)
    rgb=np.clip(1.055*np.maximum(0,rgb)**(1/2.4)-.055,0,1)
    rgb=np.pad(rgb,((0,0),(5,5),(0,0)),mode='wrap' if wrap else 'edge')
    atlas[y-5:y+h+5,x-5:x+w+5]=np.pad(rgb,((5,5),(0,0),(0,0)),mode='edge')
    strength={'Portrait':.011,'Halter satin':.019,'Flared leg':.020,'Iridescent cuff':.014}.get(ob.name.split('.')[0],.015)
    grain=np.random.default_rng(x+y).normal(0,strength,(h,w,2))
    normal[y:y+h,x:x+w,:2]+=grain
    ids=np.arange(w*h)
    v=(y+ids//w+.5)/1024
    if wrap:
        # The decimator interpolates a circular coordinate without dragging it through the atlas.
        phase=2*np.pi*(((ids+w//2)%w+.5)/w)
        axes=[('paintCos',np.cos(phase)),('paintSin',np.sin(phase))]
    else:
        axes=[('paintU',(x+ids%w+.5)/1024)]
    for key,values in [*axes,('paintV',v)]:
        attr=data.attributes.new(key,'FLOAT','POINT')
        attr.data.foreach_set('value',values.astype('f'))

for ob in bpy.context.scene.objects:
    if 'part' not in ob:continue
    if 'swatch' in ob:swatch(ob,*ob['swatch'],wrap=ob.get('wrapSwatch', True))
    objs.append(ob)
    n=len(ob.data.polygons)
    if n > 48:
        target = {'Portrait': 8500, 'Halter satin': 4600, 'Flared leg': 6200,
                  'Iridescent cuff': 1200, 'Shoulder and arm sculpt': 8200,
                  'Roots': 1100, 'Braid': 225, 'Braid core': 90, 'Cornrow': 90,
                  'Cornrow shadow': 60, 'Palm': 490, 'Ankle boot': 620,
                  'Thin boot sole': 210}.get(ob.name.split('.')[0], 180)
        if n > target:
            mod = ob.modifiers.new('Runtime LOD','DECIMATE')
            mod.ratio = target/n
    for mod in ob.modifiers:
        if mod.type=='BEVEL':mod.segments=2
dg=bpy.context.evaluated_depsgraph_get()
palette={};pieces=[];tris=[];count=0
for ob in objs:
    ev=ob.evaluated_get(dg);m=ev.to_mesh();m.transform(ev.matrix_world);m.update();m.calc_loop_triangles()
    if not m.loop_triangles:ev.to_mesh_clear();continue
    def read(coll,key,dtype,width):
        a=np.empty(len(coll)*width,dtype);coll.foreach_get(key,a);return a.reshape(-1,width)
    tri=read(m.loop_triangles,'vertices','i',3)
    idx=read(m.loop_triangles,'material_index','i',1).ravel()
    P=read(m.vertices,'co','f',3)[:,[0,2,1]]*[1,1,-1]
    N=read(m.vertices,'normal','f',3)[:,[0,2,1]]*[1,1,-1]
    skin=weights(ob['part'],ob.name,P)
    circular='paintSin' in m.attributes
    if circular:
        swatch_w,_,swatch_x,_=ob['swatch']
        s,c=(read(m.attributes[key].data,'value','f',1)[:,0] for key in ('paintSin','paintCos'))
        tex_u=np.mod(np.arctan2(s,c)/(2*np.pi),1)*swatch_w
    for mi in np.unique(idx):
        mat=m.materials[mi]
        if mat.name not in palette:
            k=len(palette);x=16+k%16*32;y=16+k//16*32
            sh=mat.node_tree.nodes.get('Principled BSDF').inputs
            c=np.array(sh['Base Color'].default_value[:3])

            atlas[y-16:y+16,x-16:x+16]=np.clip(1.055*c**(1/2.4)-.055,0,1)
            palette[mat.name]=[x/1024,y/1024,sh['Metallic'].default_value,1-sh['Roughness'].default_value,0,0]
        faces=tri[idx==mi]
        if circular:
            corners=tex_u[faces]
            crosses_seam=np.ptp(corners,axis=1)>.5*swatch_w
            padded=crosses_seam[:,None]&(corners<.5*swatch_w)
            packed,inv=np.unique((2*faces+padded).ravel(),return_inverse=True)
            ids=packed//2
        else:
            ids,inv=np.unique(faces.flatten(),return_inverse=True)
        finish=np.tile(palette[mat.name],(len(ids),1))
        if ob.name.startswith(('Sclera','Iris','Pupil','Catchlight')):finish[:,5]=254/255
        elif ob['part'] in ('head','mane') and ob.name.startswith(('Braid','Cornrow','Roots','Brow')):finish[:,5]=126/255
        elif mat.name.startswith('Aza | ochre brown skin'):finish[:,5]=190/255
        if 'paintV' in m.attributes:
            finish[:,1]=read(m.attributes['paintV'].data,'value','f',1)[ids,0]
            if circular:
                # Duplicate only the seam corners and address the wrap padding for those triangles.
                u=np.minimum(tex_u[ids]+(packed%2)*swatch_w,swatch_w+4.5)
                finish[:,0]=(swatch_x+u)/1024
            else:
                finish[:,0]=read(m.attributes['paintU'].data,'value','f',1)[ids,0]
            if ob.name=='Portrait':finish[:,5]=190/255
        pieces.append(np.c_[P[ids],N[ids],skin[ids],finish])
        tris.append(inv.reshape(-1,3)+count);count+=len(ids)

    ev.to_mesh_clear()
V=np.concatenate(pieces);T=np.concatenate(tris);P=V[:,:3]
lo=P.min(0)-.0001;hi=P.max(0)+.0001
print('Rig',count,len(T),len(palette),lo,hi,flush=True)
assert np.isfinite(V).all() and set(V[:,6:10][V[:,10:14]>0])==set(range(45))
images=[]
for label,arr in [('color',atlas),('relief',normal)]:
    img=oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
    assert img.set_pixels(img.roi,arr),img.geterror()
    img.specmod().attribute('compression','webp:98')
    file=out/(label+'.webp');assert img.write(str(file));images.append(file.read_bytes())
info=dict(id='mu-prism-aza',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
archive=gzip.compress(b''.join(payload),mtime=0)
(out/'mu-prism-aza.rfs').write_bytes(archive)
Path('assets/sculpted/mu-prism-aza.rfs').write_bytes(archive)




