"""Bake the water worker into the crowd's RFS1 layout with his own pivots."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/RF010C/game');out.mkdir(exist_ok=True,parents=True)
rest=dict(joints=[[0,.927,0],[0,1.211,0],[0,1.58,-.009],[.176,1.463,-.01],[.245,1.229,-.01],[-.176,1.463,-.01],[-.245,1.229,-.01],[.1,.927,0],[.128,.656,-.004],[-.1,.927,0],[-.128,.656,-.004]],
          hands=[[.305,.946,.052],[-.305,.946,.052]],feet=[[.171,.168,-.054],[-.171,.168,-.054]],footBones=[43,44],wide=.199,deep=.163,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,length) in enumerate(zip(['index','middle','ring','little','thumb'],[44,49,45,37,46])):
        pts=[[side*(139+4.4*k+6*np.sin(t*np.pi)-16*t*t),403-t*length,50-12.5*k-5*t] for t in (0,.45,.76,1)]
        if k==4:pts=[[side*x,889-z,d] for x,z,d in [(132,462,31),(127,479,41),(125,494,46),(125,508,44)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=(np.array(pts)*.00216).tolist()))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':split(1,2,ramp(h,1.528,1.633))
    elif part=='boots':split(43+i,leg+1,ramp(h,.13,.24))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key in ('hand','rolled lip','glove seam'):split(arm+1,hand['palm'],ramp(h,.976,.915))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif part=='leg':
        split(leg,leg+1,ramp(h,.75,.56))
        t=ramp(h,.806,1.01);a*=1-t[:,None];a[:,0]=t
    elif part=='arm':
        split(arm,arm+1,ramp(h,1.305,1.151))
        t=ramp(h,1.355,1.496)*ramp(abs(x),.233,.13);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.061,1.268))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
objs=[o for o in bpy.context.scene.objects if 'part' in o ]
atlas=np.full((512,512,3),.45,'f');normal=np.ones_like(atlas);normal[:,:,:2]=.5
rgba=np.empty(33*33*4,'f')
bpy.data.images['Check'].pixels.foreach_get(rgba)
tile=np.clip(1.055*rgba.reshape(33,33,4)[:,:,:3]**(1/2.4)-.055,0,1)
atlas[76:340,270:501]=np.tile(tile,(8,7,1))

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
    if 'Mains jaw' in ob.name:swatch(ob,226,149,20,187,True)
    if ob.type=='CURVE':ob.data.bevel_resolution=0;ob.data.resolution_u=2
    if ob.type=='MESH' and len(ob.data.polygons)>250:
        n=len(ob.data.polygons)
        mod=ob.modifiers.new('Runtime reduction','DECIMATE')
        mod.ratio=min(.75,(3000 if 'Waders' in ob.name else 8500 if 'jaw' in ob.name else 2000 if ob['part']=='boots' else 490)/n)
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
        elif mat.name=='Flannel':
            uv=read(m.uv_layers.active.data,'uv','f',2)
            vi=read(m.loops,'vertex_index','i',1).ravel()
            coords=np.zeros((len(P),2))
            coords[vi]=uv
            coords=coords[ids]
            pix=coords*33
            pix-=33*np.floor((pix.min(axis=0)-4)/33)
            assert pix[:,0].max()<231 and pix[:,1].max()<264,(ob.name,pix.max(axis=0))
            finish[:,:2]=(pix+[270,76])/512
        elif any(k in ob.name for k in ('iris','sclera','Catchlight')):
            finish[:,5]=254/255
        elif mat.name in ('Coated waders','Orange glove','Black rubber','Helmet','Belt'):
            col=16+96*['Coated waders','Orange glove','Black rubber','Helmet','Belt'].index(mat.name)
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
info=dict(id='rf010c',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'rf010c.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))





Path('assets/sculpted/rf010c.rfs').write_bytes((out/'rf010c.rfs').read_bytes())

