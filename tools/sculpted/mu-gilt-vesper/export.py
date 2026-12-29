"""Bake the vocalist into the crowd's RFS1 layout with her own pivots."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/MU-GILT-VESPER/game');out.mkdir(exist_ok=True,parents=True)
fit=bpy.context.scene['fitting']
lift=bpy.context.scene['lift']
def world(p):
    return (np.array(p)*.00212*fit+[0,lift,0]).tolist()
rest=dict(joints=world([[0,501,-5],[0,578,-4],[0,750,-4],[73,694,-3],[100,600,1],[-73,694,-3],[-100,600,1],[41,501,-7],[55,338,7],[-41,501,-7],[-55,338,7]]),
          hands=world([[108,457,17],[-108,457,17]]),feet=world([[89,94,-15],[-89,94,-15]]),footBones=[43,44],wide=.19,deep=.154,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,(name,length) in enumerate(zip(['index','middle','ring','little','thumb'],[32,38,36,29,30])):
        pts=[[side*(105+3*k+4*np.sin(t*np.pi)-13*t*t),421-t*length,35-10*k-4*t] for t in (0,.45,.76,1)]
        if k==4:pts=[[side*x,888-z,d] for x,z,d in [(99,451,25),(94,465,32),(93,475,34),(93,481,35)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=world(pts)))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part=='head':
        if name.startswith(('Lock','Cascade','Pony volume')):split(1,2,ramp(h,1.302,1.58))
        else:split(1,2,ramp(h,1.414,1.57))
    elif part=='boots':split(43+i,leg+1,ramp(h,.164,.253))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='hand':split(arm+1,hand['palm'],ramp(h,1.001,.93))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif part=='leg':
        split(leg,leg+1,ramp(h,.818,.608))
        t=ramp(h,.929,1.11);a*=1-t[:,None];a[:,0]=t
    elif part=='arm':
        split(arm,arm+1,ramp(h,1.35,1.19))
        t=ramp(h,1.373,1.525)*ramp(abs(x),.195,.142);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.132,1.311))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
objs=[o for o in bpy.context.scene.objects if 'part' in o and not o.name.startswith('Flyaway')]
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
    if 'Vesper jaw' in ob.name:swatch(ob,254,149,20,187,True)
    if ob.type=='CURVE':ob.data.bevel_resolution=0;ob.data.resolution_u=2
    if ob.type=='MESH' and len(ob.data.polygons)>250:
        n=len(ob.data.polygons)
        mod=ob.modifiers.new('Runtime reduction','DECIMATE')
        mod.ratio=min(.75,(3000 if 'Bolero' in ob.name else 8500 if 'jaw' in ob.name else 2000 if ob['part']=='boots' else 2200 if ob.name.startswith(('Bishop','Flare','Upper body')) else 115 if ob.name.startswith("Lock") else 490)/n)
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
        elif mat.name in ('Bordeaux satin','Onyx','Champagne','Bullion','Patent'):
            col=16+96*['Bordeaux satin','Onyx','Champagne','Bullion','Patent'].index(mat.name)
            pattern=np.random.default_rng(col).uniform(-.024,.024,(164,92,1))
            base=atlas[int(finish[0,1]*512),int(finish[0,0]*512)]
            atlas[344:508,col:col+92]=np.clip(base+pattern,0,1)
            finish[:,0]=(col+46+P[ids,0]*92)/512
            finish[:,1]=(347+P[ids,1]*87)/512
        pieces.append(np.c_[P[ids],N[ids],skin[ids],finish])
        tris.append(inv.reshape(-1,3)+count);count+=len(ids)

    ev.to_mesh_clear()
V=np.concatenate(pieces);T=np.concatenate(tris);P=V[:,:3]
# Removing individual flyaways changes the height at the crest of the ponytail.
factor=1.86/np.ptp(P[:,1])
P*=factor
for name in ('joints','hands','feet'):rest[name]=(np.asarray(rest[name])*factor).tolist()
for hand in hands:
    for digit in hand['digits']:digit['points']=(np.asarray(digit['points'])*factor).tolist()
lo=P.min(0)-.0001;hi=P.max(0)+.0001
print('Rig',count,len(T),len(palette),lo,hi,flush=True)
assert np.isfinite(V).all() and set(V[:,6:10][V[:,10:14]>0])==set(range(45))
images=[]
for label,arr in [('color',atlas),('relief',normal)]:
    img=oiio.ImageBuf(oiio.ImageSpec(512,512,3,'uint8'))
    assert img.set_pixels(img.roi,arr),img.geterror()
    img.specmod().attribute('compression','webp:98')
    file=out/(label+'.webp');assert img.write(str(file));images.append(file.read_bytes())
info=dict(id='mu-gilt-vesper',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'mu-gilt-vesper.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))





Path('assets/sculpted/mu-gilt-vesper.rfs').write_bytes((out/'mu-gilt-vesper.rfs').read_bytes())
