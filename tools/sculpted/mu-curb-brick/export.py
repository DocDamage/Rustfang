"""Bake Brick's sculpt, surface atlases and 45-joint rig into RFS1."""
import sys
from pathlib import Path
import bpy
import numpy as np
import json
import struct
import gzip
import OpenImageIO as oiio

sys.path.insert(0, str(Path(__file__).resolve().parent))
out = Path('art/pedestrians/MU-CURB-BRICK/game')
out.mkdir(exist_ok=True, parents=True)


from rig import rest, hands, weights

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
    profile = ob.get('surfaceProfile')
    strength = {'denim': .029, 'knit': .018, 'hair': .022, 'skin': .014}.get(profile, .013)
    grain = np.random.default_rng(x+y).normal(0, strength, (h,w,2))
    if profile:
        row, column = np.mgrid[:h, :w]
        grain[..., 0] += strength*np.sin(2.72*column+.46*row)
        grain[..., 1] += strength*np.cos(2.45*row-.6*column)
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

strand_spacing = {'Beard whisker': 2, 'Moustache whisker': 2, 'Forearm hair': 5}
rim_only_cloth = {'Front overall bib', 'Rear overall bib', 'Rolled denim cuff', 'Wrist cuff leather',
                  'Copper beard foundation', 'Checked cotton shop towel'}
for ob in bpy.context.scene.objects:
    if 'part' not in ob:continue
    name, _, number = ob.name.partition('.')
    if int(number or 0) % strand_spacing.get(name, 1):
        continue
    if 'swatch' in ob:swatch(ob,*ob['swatch'],wrap=ob.get('wrapSwatch', True))
    objs.append(ob)
    n=len(ob.data.polygons)
    if n > 48:
        target = {'Portrait': 8750, 'Mustard racerback': 3600, 'Overall hip yoke': 2050,
                  'Pleated overall leg': 4400, 'Tattooed arm': 3700, 'Rolled denim cuff': 540,
                  'Neck and trapezius': 1320, 'Copper beard foundation': 1650, 'Shoulder and chest core': 1700,
                  'Beard whisker': 24, 'Brow hair': 24, 'Palm': 580,
                  'Steel-toe boot upper': 980, 'Rubber lug outsole': 430,
                  'Front overall bib': 2100, 'Rear overall bib': 2350,
                  'Checked cotton shop towel': 2450, 'Chest patch pocket': 760,
                  'Bellows cargo pocket': 430, 'Copper moustache': 230,
                  'Goggle rubber housing': 245, 'Amber lens': 225,
                  'Denim suspenders': 315, 'Wrist cuff leather': 360,
                  'Topstitch seam': 148, 'Lockstitch embroidery': 290,
                  'Index': 265, 'Middle': 265, 'Ring': 265, 'Little': 250, 'Thumb': 255,
                  'Tool pouch body': 340, 'Tool pouch flap': 280}.get(name, 100)
        if n > target:
            mod = ob.modifiers.new('Runtime LOD','DECIMATE')
            mod.ratio = target/n
    for mod in ob.modifiers:
        if mod.type=='BEVEL':mod.segments=2
        if mod.type=='SOLIDIFY' and name in rim_only_cloth:
            # Cloth needs thickness where cut edges show. The interior backing
            # repeats the entire visible surface without changing the silhouette.
            mod.use_rim_only = True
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
        if ob.name.startswith(('Sclera','Iris','Pupil','Catchlight')):
            finish[:,5]=254/255
        elif ob.name.startswith(('Copper beard', 'Copper moustache', 'Brow', 'Beard',
                                'Forearm hair', 'Moustache')):
            finish[:,5]=126/255
        elif mat.name.startswith('Brick | skin'):
            finish[:,5]=190/255
        if 'paintV' in m.attributes:
            finish[:,1]=read(m.attributes['paintV'].data,'value','f',1)[ids,0]
            if circular:
                # Duplicate only the seam corners and address the wrap padding for those triangles.
                u=np.minimum(tex_u[ids]+(packed%2)*swatch_w,swatch_w+4.5)
                finish[:,0]=(swatch_x+u)/1024
            else:
                finish[:,0]=read(m.attributes['paintU'].data,'value','f',1)[ids,0]
            if ob.name=='Portrait':finish[:,5]=190/255
        if ob.get('surfaceProfile') in ('denim', 'knit'):
            assert np.all(finish[:, 5] == 0), f'Portrait finish applied to workwear: {ob.name}'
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
info=dict(id='mu-curb-brick',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
archive=gzip.compress(b''.join(payload),mtime=0)
(out/'mu-curb-brick.rfs').write_bytes(archive)
Path('assets/sculpted/mu-curb-brick.rfs').write_bytes(archive)





