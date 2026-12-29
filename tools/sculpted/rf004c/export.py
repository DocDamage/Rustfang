"""Bake the traffic agent into the crowd's RFS1 layout with her own pivots."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/RF004C/game');out.mkdir(exist_ok=True,parents=True)
rest=dict(joints=[[0,.961,0],[0,1.186,0],[0,1.481,0],[.151,1.397,0],[.212,1.144,0],[-.151,1.397,0],[-.212,1.144,0],[.089,.961,0],[.117,.566,.011],[-.089,.961,0],[-.117,.566,.011]],
          hands=[[.266,.835,.034],[-.266,.835,.034]],feet=[[.163,.106,0],[-.163,.106,0]],footBones=[43,44],wide=.162,deep=.151,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,length) in enumerate(zip(['index','middle','ring','little','thumb'],[36,42,39,30,38])):
        pts=[[side*(130+3*k+3*np.sin(t*np.pi)-14*t*t),411-t*length,35-12.3*k+5*t*t] for t in (0,.45,.76,1)]
        if k==4:pts=[[side*x,885-z,d] for x,z,d in [(120,452,25),(116,463,31),(112,477,33),(111,489,34)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=(np.array(pts)*.00203).tolist()))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':split(1,2,ramp(h,1.19,1.53) if name.startswith(('Cascade','Fine strands','Pony core')) else ramp(h,1.485,1.558))
    elif part=='boots':split(43+i,leg+1,ramp(h,.115,.184))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='hand':split(arm+1,hand['palm'],ramp(h,.94,.891))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif part=='leg':
        split(leg,leg+1,ramp(h,.655,.487))
        t=ramp(h,.837,1.0);a*=1-t[:,None];a[:,0]=t
    elif part=='arm':
        split(arm,arm+1,ramp(h,1.224,1.066))
        t=ramp(h,1.337,1.45)*ramp(abs(x),.205,.129);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.096,1.209))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
objs=[o for o in bpy.context.scene.objects if 'part' in o and not o.name.startswith('Fine strands')]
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
    if ob.name.startswith('Fine strands'):continue
    if 'Agent jaw' in ob.name:swatch(ob,222,148,20,187,True)
    if ob.type=='CURVE':ob.data.bevel_resolution=0;ob.data.resolution_u=2
    if ob.type=='MESH' and len(ob.data.polygons)>250:
        n=len(ob.data.polygons)
        mod=ob.modifiers.new('Runtime reduction','DECIMATE')
        mod.ratio=min(.75,(105 if 'Cascade' in ob.name else 8500 if 'jaw' in ob.name else 2000 if ob['part']=='boots' else 490)/n)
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
        elif mat.name in ('Signal orange','Shirt navy','Pressed wool','Calfskin','Pearl kid'):
            col=16+96*['Signal orange','Shirt navy','Pressed wool','Calfskin','Pearl kid'].index(mat.name)
            pattern=np.random.default_rng(col).uniform(-.024,.024,(164,92,1))
            base=atlas[int(finish[0,1]*512),int(finish[0,0]*512)]
            atlas[344:508,col:col+92]=np.clip(base+pattern,0,1)
            finish[:,0]=(col+46+P[ids,0]*92)/512
            finish[:,1]=(347+P[ids,1]*87)/512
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
info=dict(id='rf004c',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'rf004c.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))





Path('assets/sculpted/rf004c.rfs').write_bytes((out/'rf004c.rfs').read_bytes())
