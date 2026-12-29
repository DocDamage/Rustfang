"""Bake the patrol officer into the crowd's RFS1 layout with his own pivots."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/RF001B/game');out.mkdir(exist_ok=True,parents=True)
rest=dict(joints=[[0,.94,0],[0,1.16,0],[0,1.54,0],[.19,1.485,0],[.292,1.205,0],[-.19,1.485,0],[-.292,1.205,0],[.115,.94,0],[.158,.525,.015],[-.115,.94,0],[-.158,.525,.015]],
          hands=[[.367,.823,.045],[-.367,.823,.045]],feet=[[.20,.115,0],[-.20,.115,0]],footBones=[43,44],wide=.241,deep=.17,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,y,length) in enumerate(zip(['index','middle','ring','little','thumb'],[-36,-13,10,31,-55],[83,91,85,67,70])):
        pts=[[side*(369+8*t-27*t*t),835-t*length,40-y-y*.1*t] for t in (0,.45,.76,1)]
        if k==4:pts=[[side*x,z,d] for x,z,d in [(350,880,70),(338,852,91),(328,830,97),(330,807,97)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=(np.array(pts)*.001).tolist()))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':split(1,2,ramp(h,1.5,1.59))
    elif part=='boots':split(43+i,leg+1,ramp(h,.13,.24))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='hand':split(arm+1,hand['palm'],ramp(h,.952,.90))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif name.startswith(('Cargo','Bellows','Pocket flap')) or (name.startswith(('Folded seam','Double needle')) and h.mean()<.9):
        split(leg,leg+1,ramp(h,.59,.46))
        t=ramp(h,.866,.96);a*=1-t[:,None];a[:,0]=t
    elif name.startswith(('Bomber sleeve','Knit cuff')) or (abs(x.mean())>.265 and h.mean()>1.17):
        split(arm,arm+1,ramp(h,1.27,1.13))
        t=ramp(h,1.4,1.53)*ramp(abs(x),.29,.165);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.086,1.235))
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
    if 'brushed silver' in ob.name:
        # Keep whole tapered locks instead of collapsing the disconnected tips.
        data=ob.data
        pts=np.empty(len(data.vertices)*3,'f')
        data.vertices.foreach_get('co',pts)
        locks=pts.reshape(-1,7,4,3)[::[3,4,7,7][int(ob.name[-1])]]
        center=locks.mean(axis=2)
        # Follow the original seven curved stations with a tangent ribbon.
        radial=(center-[0,.01,1.735])*[1,1,.6]
        cross=np.cross(np.gradient(center,axis=1),radial)
        radius=np.linalg.norm(locks[:,:,0]-center,axis=2)
        width=cross/np.maximum(1e-10,np.linalg.norm(cross,axis=2)[:,:,None])*radius[:,:,None]*1.35
        v=np.stack([center-width,center+width],axis=2).reshape(-1,3)
        faces=[(i,i+1,i+3,i+2) for i in range(0,len(v),2) if i%14!=12]
        data.clear_geometry();data.from_pydata(v.tolist(),[],faces);data.update()
        continue
    if ob.type=='CURVE':ob.data.bevel_resolution=0;ob.data.resolution_u=2
    if ob.type=='MESH' and len(ob.data.polygons)>250:
        n=len(ob.data.polygons)
        mod=ob.modifiers.new('Runtime reduction','DECIMATE')
        mod.ratio=min(.75,(8400 if 'jaw' in ob.name else 2000 if ob['part']=='boots' else 490)/n)
    for mod in ob.modifiers:
        if mod.type=='SUBSURF':mod.levels=0
        if mod.type=='BEVEL':mod.segments=1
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
            atlas[row:row+14,16:496]=np.minimum(1,(base*.95+.16)*tone[None,:,None]*np.linspace(.52,1.22,14)[:,None,None])
            finish[:,0]=(16.5+(ids//14)%478+1.3*(ids%2))/512
            finish[:,1]=(row+1.5+1.8*(ids%14//2))/512
            finish[:,5]=126/255
        elif 'throat' in ob.name:
            finish[:,5]=(128+np.rint(60-33*ramp(P[ids,1],1.48,1.59)))/255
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
info=dict(id='rf001b',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'rf001b.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))





