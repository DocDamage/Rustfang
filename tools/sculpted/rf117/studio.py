"""RF117A. Fresh meshes in landmark coordinates of the approved photograph."""
import math, bpy, bmesh, numpy as np
from math import pi
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
ref=bpy.data.images.load(str(Path('art/pedestrians/RF117A/concept/live-action.png').resolve()))
ref.pack()
assert tuple(ref.size)==(1728,910)
def rgb(h):
    a=np.array(list(bytes.fromhex(h.lstrip('#'))))/255.
    return np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92)
def material(name,hexcolor,rough=.45,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    sh=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*rgb(hexcolor),1)
    for k,v in [('Base Color',m.diffuse_color),('Roughness',rough),('Metallic',metal)]:
        sh.inputs[k].default_value=v
    return m
skin=material('Warm brown skin','B9734E',.53)
gold=material('Polished gold','EDB65B',.23,.88)
def group(name):
    global gallery
    gallery=bpy.data.collections.new(name);scene.collection.children.link(gallery)
group('Portrait')
def mesh(name,verts,faces,mat):
    v=np.asarray(verts,dtype=float).reshape(-1,3)
    assert np.isfinite(v).all(),name
    a=bpy.data.meshes.new(name)
    a.from_pydata(((v-[0,0,898])*[.002,-.002,-.002]).tolist(),[],list(faces))
    a.validate()
    bm=bmesh.new();bm.from_mesh(a);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(a);bm.free()
    a.polygons.foreach_set('use_smooth',np.ones(len(a.polygons),dtype=bool))
    a.materials.append(mat);a.update()
    ob=bpy.data.objects.new(name,a);gallery.objects.link(ob)
    return ob
def rings(name,p,mat,cap=True):
    m,n,_=p.shape
    f=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(m-1) for j in range(n)]
    if cap:f.extend([tuple(range(n)),tuple(range((m-1)*n,m*n))[::-1]])
    return mesh(name,p,f,mat)
def ball(name,center,radii,mat):
    a=np.arange(32)[None,:]*pi/16; b=np.linspace(-1.56,1.56,21)[:,None];c=np.cos(b)
    return rings(name,center+np.stack([c*np.sin(a),c*np.cos(a),np.sin(b)+0*a],-1)*radii,mat)
def tube(name,points,radius,mat,sides=10):
    p=np.asarray(points,float);t=np.gradient(p,axis=0);t/=np.maximum(1e-9,np.linalg.norm(t,axis=1)[:,None])
    v=np.eye(3)[np.argmin(abs(t[0]))];u=[]
    for q in t:
        v=v-q*(q@v);v=v/max(np.linalg.norm(v),1e-9);u.append(v)
    a=np.arange(sides)*2*pi/sides
    r=np.broadcast_to(np.squeeze(radius),(len(p),))
    return rings(name,p[:,None,:]+r[:,None,None]*(np.cos(a)[None,:,None]*np.array(u)[:,None,:]+np.sin(a)[None,:,None]*np.cross(t,u)[:,None,:]),mat)
def interp(tab,y):
    tab=np.array(tab,float)
    v=tab[:,1:];k=tab[:,0]
    d=np.gradient(v,k,axis=0)
    idx=np.clip(np.searchsorted(k,y)-1,0,len(k)-2)
    h=k[idx+1]-k[idx];u=np.clip((y-k[idx])/h,0,1)[...,None]
    return ((1-u)**2*((1+2*u)*v[idx]+u*h[...,None]*d[idx])+u*u*((3-2*u)*v[idx+1]+(u-1)*h[...,None]*d[idx+1])).T
def path(p,num=60):
    return interp(np.c_[np.arange(len(p)),p],np.linspace(0,len(p)-1,num)).T
def field(ob,colors):
    layer=ob.data.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
    a=np.asarray(colors).reshape(-1,3)
    layer.data.foreach_set('color',np.c_[a,np.ones(len(a))].astype('f').ravel())
    tree=ob.data.materials[0].node_tree
    node=tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Pigment'
    tree.links.new(node.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
def g(q,s):return np.exp(-(q/s)**2)
def smooth(q,l,h):
    k=np.clip((q-l)/(h-l),0,1);return k*k*(3-2*k)

