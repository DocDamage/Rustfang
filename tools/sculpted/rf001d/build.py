"""RF001D officer • measurements in millimetres, positive depth toward camera."""
import bpy,bmesh,numpy as np,sys,math
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path('art/pedestrians/RF001D/realism').resolve();out.mkdir(parents=True,exist_ok=True)
sc=bpy.context.scene
def mat(name,h,r=.53,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    c=np.array(list(bytes.fromhex(h)))/255
    a.diffuse_color=(*np.where(c<.04,c/12.92,((c+.055)/1.055)**2.4),1)
    p=a.node_tree.nodes.get('Principled BSDF').inputs
    for k,v in [('Base Color',a.diffuse_color),('Roughness',r),('Metallic',m)]:p[k].default_value=v
    return a
skin=mat('Sunlit skin','AC643F',.5); shade=mat('Creases','663521');hair=mat('Black beard','21191A',.67)
navy=mat('Navy twill','262941',.74);blue=mat('Folded cloth','30344E',.68);edge=mat('Thread','181B2E')
black=mat('Duty belt','181619',.35); leather=mat('Leather','272429',.36);steel=mat('Gunmetal','5D5B64',.31,.7)
gold=mat('Brass','E6AE48',.28,.76);sun=mat('Raised relief','FFDB76',.31,.56)
part='shirt'
def xyz(p):return np.array(p)*[.001,-.001,.001]
def tag(o,n,m):
    o.name=n;o['part']=part;o.data.materials.append(m)
    return o
def mesh(n,p,f,m):
    a=bpy.data.meshes.new(n)
    a.from_pydata(xyz(np.array(p).reshape(-1,3)).tolist(),[],f)
    bm=bmesh.new();bm.from_mesh(a);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(a);bm.free()
    a.update();a.polygons.foreach_set('use_smooth',np.ones(len(a.polygons),bool))
    o=bpy.data.objects.new(n,a);sc.collection.objects.link(o);return tag(o,n,m)
def grid(n,p,m,wrap=True):
    h,w,_=p.shape
    f=[(i*w+j,(i+1)*w+j,(i+1)*w+(j+1)%w,i*w+(j+1)%w) for i in range(h-1) for j in range(w if wrap else w-1)]
    if wrap:f+=[tuple(range(w)),tuple(range((h-1)*w,h*w))]
    return mesh(n,p,f,m)
def box(n,c,r,m,b=2,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=2,location=xyz(c))
    o=tag(bpy.context.object,n,m)
    for v in o.data.vertices:v.co=Vector(np.array(v.co)*np.array(r)*.001)
    o.rotation_euler.z=angle
    mod=o.modifiers.new('Rolled edge','BEVEL');mod.width=b*.001;mod.segments=3
    return o
def ball(n,c,r,m):
    t=np.arange(24)[None,:]*2*pi/24
    u=np.linspace(-1.55,1.55,14)[:,None];v=np.cos(u)
    return grid(n,np.stack([v*np.sin(t),v*np.cos(t),np.sin(u)+0*t],-1)*r+c,m)
def tube(n,p,r,m):
    p=np.array(p,float)
    t=np.gradient(p,axis=0);t/=np.maximum(1e-8,np.linalg.norm(t,axis=1)[:,None])
    v=np.eye(3)[np.argmin(abs(t[0]))];u=[]
    for a in t:
        v=v-a*(v@a);v/=np.linalg.norm(v);u.append(v)
    ang=np.arange(8)*pi/4
    v=np.array(u)
    return grid(n,p[:,None,:]+np.broadcast_to(r,len(p))[:,None,None]*(v[:,None,:]*np.cos(ang)[None,:,None]+np.cross(t,v)[:,None,:]*np.sin(ang)[None,:,None]),m)
def interp(tab,z):
    a=np.array(tab,float);k=a[:,0];v=a[:,1:];d=np.gradient(v,k,axis=0)
    i=np.clip(np.searchsorted(k,z)-1,0,len(k)-2)
    h=(k[i+1]-k[i])[...,None];t=np.clip((z-k[i])[...,None]/h,0,1)
    return ((1-t)**2*((1+2*t)*v[i]+t*h*d[i])+t*t*((3-2*t)*v[i+1]+(t-1)*h*d[i+1])).T
def loft(n,tab,m,s=1,e=1,fold=0):
    z=np.linspace(tab[0][0],tab[-1][0],max(9,len(tab)*5))
    x,d,w,r=interp(tab,z)[:,:,None];z=z[:,None]
    a=np.arange(48)[None,:]*pi/24
    def sp(x):return np.sign(x)*abs(x)**e
    noise=fold*(np.cos(8*a+.01*z)*.38+np.sin(.087*z+2.6*np.sin(2*a))*.62)*np.sin(np.linspace(0,pi,len(z)))[:,None]
    return grid(n,np.stack([s*(x+(w+noise)*sp(np.sin(a))),d+(r+noise)*sp(np.cos(a)),z+0*a],-1),m)
def flap(n,pts,m):
    o=mesh(n,pts,[tuple(range(len(pts)))],m)
    mod=o.modifiers.new('Thickness','SOLIDIFY');mod.thickness=.003
    mod=o.modifiers.new('Piping','BEVEL');mod.width=.001;mod.segments=2
    return o
def g(q,w):return np.exp(-(q/w)**2)
def include(name):
    exec(Path(__file__).with_name(name+'.py').read_text(encoding='utf8'),globals())
include('face')
include('uniform')
include('limbs')
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True
bg=sc.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.56,.51,.47,1);bg.inputs[1].default_value=.71
sc.view_settings.view_transform='Standard'
sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.max_bounces=3;sc.cycles.use_denoising=True
for pos,en in [((-3,-5,5),2.1),((3,-2,3),1.0),((2,4,4),2.2)]:
    bpy.ops.object.light_add(type='SUN',location=pos)
    l=bpy.context.object;l.data.energy=en;l.data.angle=.42;l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=50)
bpy.context.object.data.materials.append(mat('Studio floor','AAA29B'))
bpy.ops.object.camera_add();cam=sc.camera=bpy.context.object
cam.data.type='ORTHO';sc.render.resolution_percentage=100
for label,w,h,z,extent in [('front',780,1440,.94,1.99),('portrait',820,820,1.665,.51)]:
    cam.location=(0,-3,z);cam.rotation_euler=(pi/2,0,0);cam.data.ortho_scale=extent
    sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.filepath=str(out/(label+'.png'))
    if label=='front':
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF001D.blend'),compress=True)
    bpy.ops.render.render(write_still=True)
