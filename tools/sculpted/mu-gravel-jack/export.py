"""Bake Gravel Jack's mesh, surface atlases and Tailor weights into RFS1."""
import sys
from pathlib import Path
import bpy
import numpy as np
import json
import struct
import gzip
import OpenImageIO as oiio

sys.path.insert(0, str(Path(__file__).resolve().parent))
out = Path('art/pedestrians/MU-GRAVEL-JACK/game')
out.mkdir(exist_ok=True, parents=True)


sys.path.append(str(Path(__file__).resolve().parents[1]/'mu-sugar-kip'))
import mesh
mesh.SOLE = 870
mesh.SCALE = 1.90/859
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
    is_skin = ob.data.materials[0].name.startswith('Skin |')
    strength = {'denim twill':.037, 'worn shirt twill':.029, 'canvas and nylon weave':.024, 'coarse beard':.019, 'inked skin pores':.012}.get(
        profile, .005 if is_skin else .011)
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

for ob in bpy.context.scene.objects:
    if 'part' not in ob or ob.get('studioOnly'):continue
    name = ob.name.split('.')[0]
    if 'swatch' in ob:swatch(ob,*ob['swatch'],wrap=ob.get('wrapSwatch', True))
    objs.append(ob)
    n=sum(len(face.vertices)-2 for face in ob.data.polygons)
    if n > 64:
        target = {
            'Gravel Jack | orbital, cheek and muzzle sculpt':28200,
            'Throat | mandible tendon, larynx and clavicles':5400,
            'Beard | shaped chin volume and wiry cheek blend':8800, 'Mullet | scalp to shoulder backing':6700,
            'Trucker | worn two-panel canvas and four-panel mesh crown':4800,
            'Trucker | curved cloth and laminated visor':2200,
            'Racing shirt | open button front and printed back':16600,
            'Pit shirt | striped dropped set-in short sleeve':4800,
            'Cotton undershirt | rib knit and rolled scoop':4400,
            'Arm | deltoid, brachioradialis and wrist flexors':5700,
            'Cargo denim | articulated leg and stacked folds':8800, 'Cargo denim | continuous seat and fly':2700,
            'Palm | musculature and knuckle pad':2200,
            'Work boot | toe box, leather vamp and ankle':3400, 'Work boot | oil-black lug sole':1800,
            'Sclera | limbus and forward brown gaze':1100, 'Mouth | smile aperture and aligning enamel':1300,
            'Left chest | checked flag applique':900,
        }.get(name)
        if target is None:
            if name.startswith(('Whiskers','Mullet fiber')):
                target = 2250
            elif name.startswith(('Mullet | tapered','Mullet | curled','Necklace |')):
                target = 145
            elif name.startswith(('Cotton | warp rib','Work boot | tread lug','Work boot | hook')):
                target = 84
            else:
                target = 235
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
        if ob.name.startswith(('Sclera','Iris','Pupil','Corneal catchlight')) and not ob.name.startswith('Iris umber striation'):
            finish[:,5]=254/255
        elif mat.name.startswith(('Hair |','Brow |')):
            finish[:,5]=126/255
        elif mat.name.startswith('Skin |'):
            finish[:,5]=190/255
        if 'paintV' in m.attributes:
            finish[:,1]=read(m.attributes['paintV'].data,'value','f',1)[ids,0]
            if circular:
                # Duplicate only the seam corners and address the wrap padding for those triangles.
                u=np.minimum(tex_u[ids]+(packed%2)*swatch_w,swatch_w+4.5)
                finish[:,0]=(swatch_x+u)/1024
            else:
                finish[:,0]=read(m.attributes['paintU'].data,'value','f',1)[ids,0]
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
info=dict(id='mu-gravel-jack',portraitSurface=1,portraitFill=True,matteHair=True,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
archive=gzip.compress(b''.join(payload),mtime=0)
(out/'mu-gravel-jack.rfs').write_bytes(archive)
Path('assets/sculpted/mu-gravel-jack.rfs').write_bytes(archive)






