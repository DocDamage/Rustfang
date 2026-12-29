"""RF006B municipal road crew. Joint positions in metres from the costume reference."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/RF006B/game');out.mkdir(exist_ok=True,parents=True)
def pt(x,d,y):return np.array([x,880-y,d])*.00216
rest=dict(joints=[[0,.919,0],[0,1.125,0],[0,1.552,0],[.228,1.437,0],[.322,1.197,.011],[-.228,1.437,0],[-.322,1.197,.011],[.123,.919,0],[.159,.537,.008],[-.123,.919,0],[-.159,.537,.008]],
          hands=[[.376,.825,.052],[-.376,.825,.052]],feet=[[.194,.111,0],[-.194,.111,0]],footBones=[43,44],wide=.282,deep=.254,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[43,31,19,8,44],[37,43,41,32,31])):
        pts=[pt(side*(169+4*k+7*t-21*t**3),d-4*t,498+l*t) for t in (0,.45,.76,1)]
        if k==4:pts=[pt(side*x,d,y) for x,d,y in [(162,32,475),(155,40,487),(149,45,502),(146,46,511)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=np.array(pts).tolist()))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':split(1,2,ramp(h,1.534,1.581))
    elif part=='boots':split(43+i,leg+1,ramp(h,.10,.18))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='palm':split(arm+1,hand['palm'],ramp(h,.94,.878))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif part=='legs':
        split(leg,leg+1,ramp(h,.62,.461))
        t=ramp(h,.788,.9);a*=1-t[:,None];a[:,0]=t
    elif part=='arm':
        split(arm,arm+1,ramp(h,1.267,1.125))
        t=ramp(h,1.344,1.47)*ramp(abs(x),.341,.177);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.02,1.207))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
objs=[]
atlas=np.full((512,512,3),.45,'f');normal=np.ones_like(atlas);normal[:,:,:2]=.5
def swatch(ob,w,h,x,y,wrap=False):
    # Transfer the high-resolution pigment grid before the decimator
    # interpolates UVs. Place the cylindrical seam behind the ears.
    data=ob.data
    rgba=np.empty(w*h*4,'f')
    data.color_attributes['Complexion'].data.foreach_get('color',rgba)
    rgb=rgba.reshape(h,w,4)[:,:,:3]
    if wrap:rgb=np.roll(rgb,w//2,axis=1)
    rgb=np.clip(1.055*np.maximum(0,rgb)**(1/2.4)-.055,0,1)
    atlas[y-5:y+h+5,x-5:x+w+5]=np.pad(rgb,((5,5),(5,5),(0,0)),mode='edge')
    if wrap:
        grain=np.random.default_rng(47).normal(0,.014,(h,w,2))
        normal[y:y+h,x:x+w,:2]+=grain
    ids=np.arange(w*h)
    u=(ids+(w//2 if wrap else 0))%w
    for key,values in [('paintU',x+u+.5),('paintV',y+ids//w+.5)]:
        attr=data.attributes.new(key,'FLOAT','POINT')
        attr.data.foreach_set('value',(values/512).astype('f'))

for ob in bpy.context.scene.objects:
    if 'part' not in ob:continue
    if ob.name.startswith('Strand'):continue
    if ob.name=='Portrait':swatch(ob,308,242,20,187,False)
    objs.append(ob)
    if ob.name.startswith('Coils'):
        # Thin whole beard curls and preserve four cross sections of each selected coil.
        d=ob.data
        v=np.empty(len(d.vertices)*3,'f')
        d.vertices.foreach_get('co',v)
        curls=v.reshape(-1,7,4,3)[::11][:,[0,2,4,6]]
        center=curls.mean(axis=2,keepdims=True)
        v=(center+1.46*(curls-center)).reshape(-1,3)
        f=[(i+j,i+(j+1)%4,i+4+(j+1)%4,i+4+j) for i in range(0,len(v),4) if i%16!=12 for j in range(4)]
        d.clear_geometry();d.from_pydata(v.tolist(),[],f);d.update()
        continue
    n=len(ob.data.polygons)
    # Preserve panel edges and integrated reflective tape boundaries.
    if n>48:
        target={'Portrait':7000,'Trouser':1700,'Blouson':2140,'Sleeve':1450,'Shell':1500,'Whisker':22,'Tee':600}.get(ob.name.split('.')[0],350)
        mod=ob.modifiers.new('Runtime LOD','DECIMATE')
        mod.ratio=min(.55,target/n)
        if len(ob.data.materials)>1:
            faces=[set() for material in ob.data.materials]
            for face in ob.data.polygons:
                faces[face.material_index].update(face.vertices)
            border=set().union(*(a & b for i,a in enumerate(faces) for b in faces[i+1:]))
            group=ob.vertex_groups.new(name='Interior')
            group.add(list(set().union(*faces)-border),1.0,'REPLACE')
            mod.vertex_group=group.name
            mod.vertex_group_factor=100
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
    for mi in np.unique(idx):
        mat=m.materials[mi]
        if mat.name not in palette:
            k=len(palette);x=16+k%16*32;y=16+k//16*32
            sh=mat.node_tree.nodes.get('Principled BSDF').inputs
            c=np.array(sh['Base Color'].default_value[:3])
            if mat.name=='001B | Sclera':c*=.68
            atlas[y-16:y+16,x-16:x+16]=np.clip(1.055*c**(1/2.4)-.055,0,1)
            palette[mat.name]=[x/512,y/512,sh['Metallic'].default_value,1-sh['Roughness'].default_value,0,0]
        ids,inv=np.unique(tri[idx==mi].flatten(),return_inverse=True)
        finish=np.tile(palette[mat.name],(len(ids),1))
        if ob.name.startswith(('Iris','Sclera','Catchlight')):finish[:,5]=254/255
        elif ob.name.startswith(('Neck','Portrait','Arm')):finish[:,5]=178/255
        elif ob.name.startswith(('Coils','Beard','Whisker','Fade')):finish[:,5]=126/255
        if 'paintU' in m.attributes:
            for j,key in enumerate(('paintU','paintV')):
                finish[:,j]=read(m.attributes[key].data,'value','f',1)[ids,0]
            finish[:,5]=190/255
        pieces.append(np.c_[P[ids],N[ids],skin[ids],finish])
        tris.append(inv.reshape(-1,3)+count);count+=len(ids)

    ev.to_mesh_clear()
V=np.concatenate(pieces);T=np.concatenate(tris);P=V[:,:3]
lo=P.min(0)-.0001;hi=P.max(0)+.0001
print('Rig',count,len(T),len(palette),lo,hi,flush=True)
assert np.isfinite(V).all() and set(V[:,6:10][V[:,10:14]>0])==set(range(45))
images=[]
for label,arr in [('color',atlas),('relief',normal)]:
    img=oiio.ImageBuf(oiio.ImageSpec(512,512,3,'uint8'))
    assert img.set_pixels(img.roi,arr),img.geterror()
    img.specmod().attribute('compression','webp:98')
    file=out/(label+'.webp');assert img.write(str(file));images.append(file.read_bytes())
info=dict(id='rf006b',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'rf006b.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))






Path('assets/sculpted/rf006b.rfs').write_bytes((out/'rf006b.rfs').read_bytes())





