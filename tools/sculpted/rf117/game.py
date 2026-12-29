"""Run with Blender -b --factory-startup .../realism/RF117A.blend -P .../game.py"""
import bpy,sys,json,gzip,struct,math
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
out=Path('art/pedestrians/RF117A/game').resolve()
out.mkdir(exist_ok=True,parents=True)
size=1536
sheet=np.full((size,size,3),.13,'f')
rel=np.full_like(sheet,.5);rel[:,:,2]=1
P=[];N=[];F=[];UV=[];T=[];parts=[];palette={}
rng=np.random.default_rng(117)
def srgb(c):
    return np.clip(1.055*np.maximum(c,0)**(1/2.4)-.055,0,1)
def patch(x,y,c,bump=None):
    h,w=c.shape[:2]
    sheet[y-5:y+h+5,x-5:x+w+5]=np.pad(c,((5,5),(5,5),(0,0)),mode='edge')
    if bump is not None:rel[y:y+h,x:x+w]=bump
def plain(m):
    if m.name not in palette:
        k=len(palette);x=12+k%60*24;y=1380+k//60*24
        sheet[y-11:y+12,x-11:x+12]=srgb(np.array(m.diffuse_color[:3]))
        palette[m.name]=np.array([x+.5,y+.5])/size
    return palette[m.name]
def choose(n,k,loop=False):
    return np.rint(np.linspace(0,n if loop else n-1,min(n,k)+int(loop))).astype(int)
def read(m,attr):
    a=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get(attr,a)
    return a.reshape(-1,3)
def xyz(q):return q[:,[0,2,1]]*[1,1,-1]
def unit(q):return q/np.maximum(1e-8,np.linalg.norm(q,axis=1)[:,None])
def add(obj):
    name=obj.name;key=name.split('.')[0]
    col=obj.users_collection[0].name
    if not col.startswith('117A'):return
    m=obj.data;mat=m.materials[0];kind=col.split()[-1]
    lash=key=='Tapered upper lash'
    if lash and int(name.split('.')[-1] if '.' in name else '0')%3:return
    if any(w in name for w in ['loose fibres','fine hairs','Comb highlights','Brow strand','Lower lashes',' nail','Rolled lip','rolled lip','Strap topstitch','Binding','Belt edge','Bound hem','Cuff stitching','Burnished edge','Tear rim']):return
    if 'crossing lock' in name and (not name.endswith('.001') or int(name.split()[1])>18):return
    count=len(m.vertices);w=max(m.polygons[0].vertices)-1
    if w<3 or count%w:
        print('non-grid',name,count,w);return
    h=count//w
    loop=any(0 in poly.vertices[:] and w-1 in poly.vertices[:] for poly in m.polygons[max(0,w-2):w+1])
    cap=loop and len(m.polygons)>(h-1)*w
    rows,cols=10,6
    tex=None
    if kind=='Dress':
        if 'circle skirt' in key:rows,cols,tex=12,140,(8,8)
        elif key=='Darted bodice': rows,cols,tex=27,58,(8,450)
        elif 'Throat' in key:rows,cols=18,40
        elif key=='Gathered sleeve':rows,cols,tex=23,20,(520,450)
        elif key=='Turned cuff':rows,cols,tex=6,22,(520,690)
        elif key=='Folded lapel':rows,cols=5,24
        elif key=='Waist belt':rows,cols=3,40
        elif key in ['Centre seam','Neckline','Lapel piping','Buckle']:rows,cols=(58 if key=='Neckline' else 24),4
        elif w==10:rows,cols=21,4
        elif w==32:rows,cols=5,7
        else:rows,cols=3,20
    if kind=='Portrait':
        if key.startswith('Facial'):rows,cols,tex=59,74,(8,762)
        elif 'Corneal dome' in key:rows,cols,tex=9,23,(730 if name.endswith('.001') else 855,460)
        elif lash:rows,cols=4,3
        elif key=='Lash roots':rows,cols=22,5
        elif w==32:rows,cols=(7,8) if 'Ear' in key else (4,5)
        else:rows,cols=16,4
    if kind=='Hands':
        if key.startswith('Forearm'):rows,cols=23,15
        elif w==24:rows,cols=10,7
        else:rows,cols=19,5
    if kind=='Bag':
        if 'Shoulder strap' in key:rows,cols=46,10
        elif w>=32: rows,cols=7,16
        else:rows,cols=20,4
    if kind=='Shoes':
        if key.startswith('Calf'):rows,cols=27,16
        elif key.startswith('Patent'):rows,cols=21,15
        elif 'outsole' in key.lower():rows,cols=16,8
        elif w==52:rows,cols=10,10
        else:rows,cols=12,4
    if kind in ('Hair','Forelock'):
        if 'Rose' in name:rows,cols=4,6
        elif key=='Swept crown':rows,cols=15,36
        elif key in ('Temple return','Right brush out','Left loose S','Right undercurl','Left undercurl'):rows,cols=33,14
        elif key=='Victory roll':rows,cols=40,32
        elif 'crossing lock' in name:rows,cols=10,5
        elif 'Marcel' in key:rows,cols=22,11
        else:rows,cols=26,14
    ix=choose(w,cols,loop);iy=choose(h,rows)
    if key.startswith('Facial'):
        ix=np.unique(np.r_[np.arange(0,111,4),np.arange(112,531,27),np.arange(532,641,4)])
        iy=np.unique(np.r_[0,18,40,64,95,120,143,np.arange(155,220,6),np.arange(220,291,4),np.arange(292,341,2),np.arange(341,376,6),386,398,408,414,418])
    if 'circle skirt' in key:iy=np.unique(np.r_[iy,[7,17,410]])
    ind=iy[:,None]*w+(ix%w)[None,:]
    points=read(m,'co')[ind.ravel()]
    normals=read(m,'normal')[ind.ravel()]
    if key.startswith('Swept crown'):
        normals=unit(normals*.56+np.array([0,-.44,0]))
    if key.startswith('Marcel'):
        pts=points.reshape(len(iy),len(ix),3)
        pts+=.14*(pts-pts.mean(axis=1,keepdims=True))
    if key.startswith('Corneal'):
        normals=unit(normals*.65+np.array([0,-.35,0]))
    if key.startswith(('Corneal','Lash roots')) or lash:points[:,1]-=.00054
    if lash:
        shape=points.reshape(len(iy),len(ix),3)
        shape+=.26*(shape-shape.mean(1,keepdims=True))
    if key=='Victory roll':
        shape=points.reshape(len(iy),len(ix),3)
        shape+=.065*(shape-shape.mean(1,keepdims=True))
    if key in ('Left turned ends','Left cheek wave','Right brushed out wave','Right lower tuck'):
        points[:,1]-=.011
    b,a=ind.shape
    u=np.broadcast_to(ix[None,:],ind.shape).ravel()
    v=np.broadcast_to(iy[:,None],ind.shape).ravel()
    if tex:
        colour=np.empty(count*4,'f');m.color_attributes['Pigment'].data.foreach_get('color',colour)
        pix=colour.reshape(h,w,4)[:,:,:3]
        if kind=='Dress':
            t=np.clip((pix[:,:,:1]-.43)/.13,0,1)
            pix=((1-t)*[165,18,32]+t*[255,230,198])/255
        else:pix=srgb(pix)
        if loop:pix=np.concatenate([pix,pix[:,:1]],axis=1)
        grain=rng.normal(0,.006,pix.shape[:2])
        pix=np.clip(pix+grain[:,:,None],0,1)
        normal=np.stack([.5+grain,.5+np.roll(grain,1,0),1-abs(grain)],-1)
        if 'Corneal' in key:
            normal[:,:,:2]=.5
            pix*=1.23
        if key.startswith('Facial'):
            pix,normal=skin_detail(pix)
        patch(*tex,pix,normal)
        uv=(np.stack([u,v],1)+tex+.5)/size
    elif kind in ('Hair','Forelock') and 'Rose' not in name:
        roll=key in ('Victory roll','Left turned ends','Left cheek wave','Right brushed out wave','Right lower tuck','Temple foundation')
        uv=np.stack([u/w,v/h],1)
        if roll:uv=uv[:,::-1]
        if key=='Victory roll':
            uv[:,0]+=.071*np.sin(uv[:,1]*2*math.pi+uv[:,0]*5)*np.sin(uv[:,0]*math.pi)
        uv=(uv*[390,332]+[794,806])/size
    elif mat.name.startswith('Warm brown skin'):
        uv=(np.stack([u/w,v/h],1)*[325,503]+[1197,618])/size
    else:uv=np.tile(plain(mat),(len(points),1))
    grid=np.arange(a*b).reshape(b,a)
    i=grid[:-1,:-1].ravel()
    tris=np.vstack([np.c_[i,i+1,i+a+1],np.c_[i,i+a+1,i+a]])
    if cap:
        for row in [grid[0,::-1],grid[-1]]:
            tris=np.vstack([tris,[[row[0],row[j],row[j+1]] for j in range(1,a-2)]])
    # Preserve authored smooth normals and winding. Skin and garment fronts face -Y.
    if key.startswith(('Darted','Gathered circle','Throat','Gathered sleeve','Turned cuff','Corneal','Folded lapel')):
        if 'Corneal' in key or 'Folded' in key:flip=normals[:,1].mean()>0
        else:
            q=points.reshape(b,a,3)
            flip=((q-q.mean(1,keepdims=True))[:,:,:2]*normals.reshape(b,a,3)[:,:,:2]).sum()<0
        if flip:normals=-normals
    x,y,z=points[tris].transpose(1,0,2);cross=np.cross(y-x,z-x)
    if (cross*normals[tris].mean(1)).sum()<0:tris=tris[:,::-1]
    tris=tris[np.linalg.norm(cross,axis=1)>2e-10]
    start=parts[-1][-1] if parts else 0
    parts.append((col,name,start,start+len(points)))
    P.append(points);N.append(normals);UV.append(uv);T.append(tris+start)
    sh=mat.node_tree.nodes.get('Principled BSDF')
    gloss=1-sh.inputs['Roughness'].default_value
    if kind in ('Hair','Forelock'):gloss=.25
    if kind=='Portrait' and 'Corneal' in name:gloss=.08
    if kind=='Portrait' and 'Facial' in name:gloss=.28
    F.append(np.tile([sh.inputs['Metallic'].default_value,gloss],(len(points),1)))
def skin_detail(base):
    h,w=base.shape[:2]
    def field(step):
        r=rng.normal(0,1,(h//step+2,w//step+2))
        y,x=np.mgrid[0:h,0:w]/step
        a,b=y.astype(int),x.astype(int)
        t,s=y-a,x-b
        t=t*t*(3-2*t);s=s*s*(3-2*s)
        return (1-t)*((1-s)*r[a,b]+s*r[a,b+1])+t*((1-s)*r[a+1,b]+s*r[a+1,b+1])
    pores=field(2)
    warm=field(13)
    fine=field(1)
    variation=.013*pores+.012*fine+.008*field(5)
    pigment=base*(1+variation[:,:,None]+warm[:,:,None]*[.007,.012,.015])
    y,x=np.gradient(pores*.019+.009*fine)
    return np.clip(pigment,0,1),np.stack([.5+x,.5+y,.97-.036*abs(pores)],2)
source=sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH')
for o in list(bpy.context.scene.objects):
    if o.type=='MESH':add(o)
patch(1192,613,*skin_detail(np.broadcast_to(np.array([189,119,82])/255,(513,336,3))))
# Comb direction is the vertical atlas axis, including around the forelock.
v,u=np.mgrid[0:345,0:403]
phase=u+7*np.sin(.016*v+.025*u)+1.45*np.sin(.043*v+.078*u)
strand=np.interp(phase,np.arange(-12,419),rng.normal(size=431))
grain=.52*strand+.35*np.sin(.58*phase)+.33*np.cos(.145*phase+.018*v)+.12*rng.normal(size=u.shape)
tone=np.clip(([41,29,25]+grain[:,:,None]*17)/255,0,1)
patch(788,800,tone,np.stack([.5+.055*grain,.5+.012*grain,.88+.07*grain],-1))
P,N,UV,T,F=map(np.concatenate,(P,N,UV,T,F))
# Bake short-range contact occlusion in bind space. Pack it with the material ID
# in the otherwise unused hem channel of non-skirt vertices.
from mathutils.bvhtree import BVHTree
from mathutils import Vector
tree=BVHTree.FromPolygons(P.tolist(),T.tolist(),all_triangles=True)
tag=np.zeros(len(P),'u1')
for group,name,i,j in parts:
    kind=group.split()[-1]
    if kind in ('Hair','Forelock') and 'Rose' not in name:tag[i:j]=1
    if name.startswith(('Facial','Throat','Ear','Rolled helix','Calf','Forearm')) or kind=='Hands' and name.split()[0] in ('Middle','Index','Ring','Thumb','Little'):tag[i:j]=2
    if name.startswith('Corneal dome'):tag[i:j]=3
ao=np.ones(len(P))
sphere=unit(rng.normal(size=(18,3)))
for i in np.flatnonzero((tag==1)|(tag==2)):
    pt=Vector(P[i]+.0011*N[i])
    rays=unit(sphere+N[i]*1.025)
    reach=.034 if tag[i]==1 else .026
    hit=[tree.ray_cast(pt,Vector(d),reach)[3] for d in rays]
    ao[i]=sum(1 if x is None else (x/reach)**.55 for x in hit)/len(rays)
# Broad soft shadow underneath the hairline and rolled fringe.
hair=BVHTree.FromPolygons(P.tolist(),T[tag[T[:,0]]==1].tolist(),all_triangles=True)
sky=unit(sphere*.45+[0,-.56,1])
for _,name,i,j in parts:
    if not name.startswith('Facial'):continue
    for k in range(i,j):
        hits=[hair.ray_cast(Vector(P[k]),Vector(d),.077)[3] for d in sky]
        ao[k]*=1-.91*sum(1-x/.077 for x in hits if x is not None)/len(sky)
for _ in range(2):
    near=np.roll(T,1,axis=1)
    ao=.55*ao+.45*np.bincount(T.ravel(),ao[near].ravel(),minlength=len(P))/np.maximum(1,np.bincount(T.ravel(),minlength=len(P)))
surface=np.where(tag>0,(64*tag+np.rint(ao*62))/255,0)
print('GAME',len(P),len(T),len(parts),flush=True)
assert np.isfinite(P).all() and UV.max()<1
np.savez(out/'reduced.npz',P=P,N=N,UV=UV,T=T,F=F,parts=json.dumps(parts),source=source,surface=surface)
import OpenImageIO as oiio
for label,arr in [('color',sheet),('relief',rel)]:
    img=oiio.ImageBuf(oiio.ImageSpec(size,size,3,'uint8'))
    img.set_pixels(img.roi,np.ascontiguousarray(arr,dtype='f'))
    img.specmod().attribute('compression','webp:96')
    assert img.write(str(out/(label+'.webp'))),img.geterror()






