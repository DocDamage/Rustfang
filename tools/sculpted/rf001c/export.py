"""RF001C crowd export. Skin landmarks measured on the officer in build.py."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/RF001C/game');out.mkdir(exist_ok=True,parents=True)
rest=dict(joints=[[0,.865,0],[0,1.08,0],[0,1.448,0],[.191,1.345,0],[.303,1.105,0],[-.191,1.345,0],[-.303,1.105,0],[.109,.865,0],[.161,.475,.017],[-.109,.865,0],[-.161,.475,.017]],
          hands=[[.405,.738,.04],[-.405,.738,.04]],feet=[[.218,.09,0],[-.218,.09,0]],footBones=[43,44],wide=.269,deep=.195,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,y,length) in enumerate(zip(['index','middle','ring','little','thumb'],[72,50,29,10,79],[75,85,79,68,72])):
        pts=[[side*(402+k*6+17*t-41*t*t),741-t*length,y+5*t] for t in (0,.45,.76,1)]
        if k==4:pts=[[side*x,z,d] for x,z,d in [(394,785,67),(380,761,84),(372,736,90),(375,718,91)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=(np.array(pts)*.001).tolist()))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':split(1,2,ramp(h,1.42,1.485))
    elif part=='boots':split(43+i,leg+1,ramp(h,.092,.19))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='palm':split(arm+1,hand['palm'],ramp(h,.835,.785))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif name.startswith(('Cargo','Bellows','Pocket flap')) or (name.startswith(('Folded seam','Double needle')) and h.mean()<.9):
        split(leg,leg+1,ramp(h,.541,.411))
        t=ramp(h,.784,.917);a*=1-t[:,None];a[:,0]=t
    elif name.startswith(('Sleeve','Cuff')) or (abs(x.mean())>.265 and h.mean()>1.17):
        split(arm,arm+1,ramp(h,1.171,1.037))
        t=ramp(h,1.29,1.398)*ramp(abs(x),.29,.165);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.026,1.175))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
objs=[o for o in bpy.context.scene.objects if 'part' in o]
atlas=np.full((512,512,3),.45,'f');normal=np.ones_like(atlas);normal[:,:,:2]=.5
lid=0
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
for ob in objs:
    if 'jaw, nose' in ob.name:swatch(ob,308,242,20,187,True)
    if 'sculpted lid' in ob.name:
        swatch(ob,45,12,372,190+lid*32)
        lid+=1
    if ob.name.startswith('Pile') and int(ob.name.split('.')[-1] if '.' in ob.name else '0')%4:
        continue
    if ob.name.startswith('Silver lock') and int(ob.name.split('.')[-1] if '.' in ob.name else '0')%4:
        continue
    if ob.type=='MESH' and len(ob.data.polygons)>45:
        n=len(ob.data.polygons)
        mod=ob.modifiers.new('Runtime reduction','DECIMATE')
        high=ob.name.split('.')[0]
        limit=3500 if high=='Portrait' else 55 if high in ('Silver lock','Pile','Shearling','Bob') else 710
        mod.ratio=min(.47,limit/n)
    for mod in ob.modifiers:
        if mod.type=='BEVEL':mod.segments=1
dg=bpy.context.evaluated_depsgraph_get()
palette={};pieces=[];tris=[];count=0
for ob in objs:
    if ob.name.startswith(('Silver lock','Pile')) and not ob.modifiers:continue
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
            atlas[y-16:y+16,x-16:x+16]=np.clip(1.055*c**(1/2.4)-.055,0,1)
            palette[mat.name]=[x/512,y/512,sh['Metallic'].default_value,1-sh['Roughness'].default_value,0,0]
        ids,inv=np.unique(tri[idx==mi].flatten(),return_inverse=True)
        finish=np.tile(palette[mat.name],(len(ids),1))
        if 'paintU' in m.attributes:
            for j,key in enumerate(('paintU','paintV')):
                finish[:,j]=read(m.attributes[key].data,'value','f',1)[ids,0]
            finish[:,5]=190/255
        elif any(k in ob.name for k in ('iris','sclera','Catchlight')):
            finish[:,5]=254/255
        elif 'brushed silver' in ob.name:
            row=450+int(ob.name[-1])*14
            # Root shadow and per-lock variance in the graying crest.
            base=atlas[int(finish[0,1]*512),int(finish[0,0]*512)]
            tone=np.random.default_rng(row).uniform(.75,1.12,480)
            atlas[row:row+14,16:496]=np.minimum(1,base*tone[None,:,None]*np.linspace(.46,1.13,14)[:,None,None])
            finish[:,0]=(16.5+(ids//12)%480)/512
            finish[:,1]=(row+1.5+5*(ids%12//4))/512
            finish[:,5]=126/255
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
    img.set_pixels(img.roi,arr)
    img.specmod().attribute('compression','webp:98')
    file=out/(label+'.webp');assert img.write(str(file));images.append(file.read_bytes())
info=dict(id='rf001c',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'rf001c.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))




Path('assets/sculpted/rf001c.rfs').write_bytes((out/'rf001c.rfs').read_bytes())
