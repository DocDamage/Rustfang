"""Bake Kit's sculpt and concept-space rig into the crowd's RFS1 format."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/MU-AXLE-KIT/game');out.mkdir(exist_ok=True,parents=True)
def pt(x,d,y):return (np.array([x,861-y,d])*.0021).tolist()
rest=dict(joints=[pt(*v) for v in [(0,-4,411),(0,-2,300),(0,-4,146),(88,-3,195),(103,4,313),(-88,-3,195),(-103,4,313),(41,-5,411),(65,4,552),(-41,-5,411),(-65,4,552)]],
          hands=[pt(s*119,22,431) for s in (1,-1)],feet=[pt(s*94,4,803) for s in (1,-1)],footBones=[43,44],wide=.193,deep=.252,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,d,l) in enumerate(zip(['index','middle','ring','little'],[41,30,19,9],[32,38,36,29])):
        pts=[pt(side*(113+3*k+4*np.sin(t*3)-12*t*t),d-4*t,463+l*t) for t in (0,4/9,7/9,1)]
        digits.append(dict(index=12+16*i+3*k,name=name,points=pts))
    thumb=[pt(side*x,d,y) for x,d,y in [(111,34,441),(103,41,453),(101,43,467),(102,44,476)]]
    digits.append(dict(index=24+16*i,name='thumb',points=thumb))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':a[:,2]=1
    elif part=='mane':split(1,2,ramp(h,1.305,1.511))
    elif part=='body':
        split(0,1,ramp(h,1.02,1.19))
        t=ramp(h,1.423,1.543);a*=1-t[:,None];a[:,2]=t
    elif part=='boots':split(43+i,leg+1,ramp(h,.086,.157))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='palm':split(arm+1,hand['palm'],ramp(h,.94,.865))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif part=='legs':
        split(leg,leg+1,ramp(h,.747,.562))
        t=ramp(h,.838,1.01);a*=1-t[:,None];a[:,0]=t
    elif part=='arm':
        split(arm,arm+1,ramp(h,1.193,1.115))
        t=ramp(h,1.302,1.42)*ramp(abs(x),.24,.181);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.019,1.185))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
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
    strength={'Portrait':.012,'Hide':.029,'Flames':.027,'Denim':.036,'Tank':.021}.get(ob.name.split('.')[0],.015)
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
    if ob.name.startswith('Strand'):continue
    if 'swatch' in ob:swatch(ob,*ob['swatch'],wrap=ob.name.split('.')[0] not in ('Hide','Sclera'))
    objs.append(ob)
    n=len(ob.data.polygons)
    if n>48 and ob.name.split('.')[0] not in ('Midriff','Forearm'):
        target={'Portrait':10400,'Hide':5100,'Denim':4400,'Flames':2600,'Tank':1750,
                'Lapel':440,'Roots':1100,'Lock':100,'Streak':28,
                'Palm':470,'Engineer':1400,'Tread':650,'Turnback':440}.get(ob.name.split('.')[0],200)
        mod=ob.modifiers.new('Runtime LOD','DECIMATE')
        mod.ratio=min(.55,target/n)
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
        elif ob['part'] in ('head','mane') and ob.name.startswith(('Lock','Streak','Roots','Brow')):finish[:,5]=126/255
        elif mat.name.startswith('Freckles'):finish[:,5]=190/255
        if 'paintV' in m.attributes:
            finish[:,1]=read(m.attributes['paintV'].data,'value','f',1)[ids,0]
            if circular:
                # Duplicate only the seam corners and address the wrap padding for those triangles.
                u=np.minimum(tex_u[ids]+(packed%2)*swatch_w,swatch_w+4.5)
                finish[:,0]=(swatch_x+u)/1024
            else:
                finish[:,0]=read(m.attributes['paintU'].data,'value','f',1)[ids,0]
            if ob.name=='Portrait':finish[:,5]=190/255
        textured=('Tangerine','Cafe racer','Tread','Pewter')
        if mat.name in textured and 'paintV' not in m.attributes:
            col=615+99*textured.index(mat.name)
            rng=np.random.default_rng(col)
            grain=rng.normal(0,.026,(192,96,1))
            base=atlas[int(finish[0,1]*1024),int(finish[0,0]*1024)]
            atlas[764:956,col:col+96]=np.clip(base+grain,0,1)
            normal[764:956,col:col+96,:2]=.5+grain
            finish[:,0]=(col+48+P[ids,0]*96)/1024
            finish[:,1]=(767+P[ids,1]*100)/1024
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
info=dict(id='mu-axle-kit',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
archive=gzip.compress(b''.join(payload),mtime=0)
(out/'mu-axle-kit.rfs').write_bytes(archive)
Path('assets/sculpted/mu-axle-kit.rfs').write_bytes(archive)




