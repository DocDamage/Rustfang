"""Bake the firefighter into the crowd's RFS1 layout with his own pivots."""
import bpy, numpy as np, json, struct, gzip, OpenImageIO as oiio
from pathlib import Path
out=Path('art/pedestrians/RF002D/game');out.mkdir(exist_ok=True,parents=True)
def pt(x,d,z):return [x*.0021,(873-z)*.0021,d*.0021]
rest=dict(joints=[pt(0,0,430),pt(0,0,362),pt(0,0,157),pt(87,0,235),pt(122,2,339),pt(-87,0,235),pt(-122,2,339),pt(52,0,430),pt(79,6,639),pt(-52,0,430),pt(-79,6,639)],
          hands=[pt(164,32,516),pt(-164,32,516)],feet=[pt(104,0,811),pt(-104,0,811)],footBones=[43,44],wide=.26,deep=.19,coat=False)
hands=[]
for i,side in enumerate((1,-1)):
    digits=[]
    for k,name in enumerate(['index','middle','ring','little','thumb']):
        pts=[pt(side*(159+3*k+9*t-20*t*t),49-11*k+2*t,479+(44-3*k)*t) for t in (0,.45,.76,1)]
        if k==4:pts=[pt(side*x,d,h) for x,d,h in [(151,44,464),(145,53,481),(143,55,490),(143,56,497)]]
        digits.append(dict(index=12+16*i+3*k,name=name,points=pts))
    hands.append(dict(palm=11+16*i,fore=4+2*i,digits=digits))
def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def weights(part,name,q):
    x,h,z=q.T;i=int(x.mean()<0);arm=3+2*i;leg=7+2*i
    a=np.zeros((len(x),45))
    def split(j,k,t):a[:,j]=1-t;a[:,k]=t
    if part in ('head','hair'):a[:,2]=1
    elif part in ('braid','neck'):split(1,2,ramp(h,1.40,1.535))
    elif part=='boots':split(43+i,leg+1,ramp(h,.125,.178))
    elif part=='hands':
        hand=hands[i];key=name.split('.')[0].lower()
        if key=='hand':split(arm+1,hand['palm'],ramp(h,.914,.865))
        else:
            digit=next((d for d in hand['digits'] if d['name']==key),None)
            if digit is None:digit=min(hand['digits'],key=lambda d:abs(d['points'][-1][2]-z.mean()))
            j=digit['index'];p=digit['points']
            a[:,hand['palm']]=1
            for n in range(3):
                t=ramp(h,p[n][1]+.009,p[n][1]-.009)
                a*=1-t[:,None];a[:,j+n]=t
    elif part=='legs':
        split(leg,leg+1,ramp(h,.543,.425))
        t=ramp(h,.843,.961);a*=1-t[:,None];a[:,0]=t
    elif part=='arms':
        split(arm,arm+1,ramp(h,1.18,1.055))
        t=ramp(h,1.25,1.392)*ramp(abs(x),.253,.136);a*=1-t[:,None];a[:,1]=t
    else:split(0,1,ramp(h,1.00,1.166))
    ids=np.argsort(-a,axis=1)[:,:4]
    w=np.rint(np.take_along_axis(a,ids,axis=1)*255).astype(int)
    w[:,0]+=255-w.sum(1)
    return np.c_[ids,w].astype('u1')
objs=[o for o in bpy.context.scene.objects if 'part' in o]
atlas=np.full((512,512,3),.45,'f');normal=np.ones_like(atlas);normal[:,:,:2]=.5
for ob in objs:
    if ob.type=='MESH' and len(ob.data.polygons)>100:
        n=len(ob.data.polygons)
        mod=ob.modifiers.new('Runtime reduction','DECIMATE')
        budget=145
        if 'jaw' in ob.name: budget=6000
        elif ob.name.startswith('Freckle'): budget=14
        elif ob.name.startswith(('Temple','Braid ends')): budget=73
        elif ob.name.startswith(('Shell panel','Sleeve','Trousers','Enamel','Boot')):budget=680
        mod.ratio=min(.65,budget/n)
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
        cloth=['Fire resistant canvas','Safety orange','Reflective tape','Bound edge','Soot','Freckled skin']
        if mat.name in cloth:
            row=84+cloth.index(mat.name)*61
            base=atlas[int(finish[0,1]*512),int(finish[0,0]*512)]
            grain=np.random.default_rng(row).normal(0,.056,(60,480,1))
            var=np.linspace(.72,1.2,480) if mat.name!='Freckled skin' else np.linspace(.92,1.08,480)
            atlas[row:row+60,16:496]=np.clip(base*(var[None,:,None]+grain),0,1)
            x,y,z=P[ids].T
            f=.5+.19*np.sin(116*x+17*y)+.15*np.cos(47*y-37*z)+.12*np.cos(133*z-44*y)
            finish[:,0]=(19+474*f)/512
            finish[:,1]=(row+30+24*np.sin(74*y+12*x))/512
            if mat.name=='Freckled skin':finish[:,5]=190/255
        if ob.name.startswith(('Iris','Eye white','Catchlight')):
            finish[:,5]=254/255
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
info=dict(id='rf002d',portraitSurface=1,tailor=True,rest=rest,fingers=hands,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=count,indices=T.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(info,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
payload=[b'RFS1',struct.pack('<I',len(header)),header,np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(count%2)),np.round(np.c_[V[:,3:6],np.zeros(count)]*127).astype('i1').tobytes(),np.round(V[:,14:16]*65535).astype('<u2').tobytes(),V[:,6:14].astype('u1').tobytes(),np.round(V[:,16:]*255).astype('u1').tobytes(),T.astype('<u4').tobytes(),*images]
(out/'rf002d.rfs').write_bytes(gzip.compress(b''.join(payload),mtime=0))




Path('assets/sculpted/rf002d.rfs').write_bytes((out/'rf002d.rfs').read_bytes())
