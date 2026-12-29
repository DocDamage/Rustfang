"""RF007A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF007A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,863])*[.00194,-.00194,-.00194]).tolist(),[],f)
    d.validate();b=bmesh.new();b.from_mesh(d);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(d);b.free()
    d.polygons.foreach_set('use_smooth',np.ones(len(d.polygons),bool))
    o=bpy.data.objects.new(n,d);scene.collection.objects.link(o);d.materials.append(m);o['part']=part
    return o
def net(n,p,m,closed=True):
    h,w=p.shape[:2]
    f=[(i*w+j,i*w+(j+1)%w,(i+1)*w+(j+1)%w,(i+1)*w+j) for i in range(h-1) for j in range(w if closed else w-1)]
    if closed:f+=[tuple(range(w)),tuple(range((h-1)*w,h*w))]
    return mesh(n,p,f,m)
def interp(rows,t):
    rows=np.array(rows);z=rows[:,0];a=rows[:,1:];v=np.gradient(a,z,axis=0)
    j=np.clip(np.searchsorted(z,t)-1,0,len(z)-2);h=z[j+1]-z[j];u=((t-z[j])/h)[:,None]
    return ((1-u)**2*((1+2*u)*a[j]+u*h[:,None]*v[j])+u*u*((3-2*u)*a[j+1]+(u-1)*h[:,None]*v[j+1])).T
def sp(x,p):return np.sign(x)*abs(x)**p
def loft(n,rows,m,k=1,fold=0,res=44):
    z=np.linspace(rows[0][0],rows[-1][0],len(rows)*5)
    x,d,r,f=interp(rows,z)[:,:,None];z=z[:,None]
    a=np.arange(res)[None,:]*2*pi/res
    c=np.cos(a);s=np.sin(a)
    w=fold*(.43*np.cos(9*a+.009*z)+.32*np.sin(7*a+.02*z)+.58*np.cos(.066*z+4*c+np.sin(3*a+.012*z)))
    p=np.stack([x+(r+w)*sp(c,k),d+(f+w)*sp(s,k),z+w*.6+0*c],-1)
    return net(n,p,m)
    return p
def ball(n,p,r,m,l=20):
    a=np.arange(l)[None,:]*2*pi/l;u=np.linspace(-1.56,1.56,l//2+1)[:,None]
    net(n,p+np.stack([np.cos(u)*np.cos(a),np.cos(u)*np.sin(a),np.sin(u)+0*a],-1)*r,m)
def tube(n,points,r,m,l=8):
    p=np.asarray(points,float)
    q=np.gradient(p,axis=0);q/=np.linalg.norm(q,axis=1)[:,None]
    v=np.eye(3)[np.argmin(abs(q[0]))];ax=[]
    for u in q:
        v=v-u*(u@v);v=v/np.linalg.norm(v);ax.append(v)
    a=np.arange(l)[None,:,None]*2*pi/l
    net(n,p[:,None,:]+np.broadcast_to(r,(len(p),))[:,None,None]*(np.array(ax)[:,None]*np.cos(a)+np.cross(q,ax)[:,None]*np.sin(a)),m)
def box(n,p,sz,m,b=4,a=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,863])*[.00194,-.00194,-.00194])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00194
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00194;mod.segments=3;mod.harden_normals=True;return o





import json
src=Path(__file__).parent
skin=mat('Weathered','cd8a5e')
part='head'
loft('Neck',[(123,0,0,36,39),(167,0,1,34,38),(196,0,0,48,42),(224,0,0,54,42)],skin)
for side in (-1,1):
    ball('Ear',(side*44,-2,124),(8,12,14),skin)
# Brow, zygoma, jowls and chin read against the right profile
z=np.linspace(42,167,208)
x,d,w,r=interp([(42,0,-7,4,12),(57,0,-5,38,48),(78,0,-4,47,56),(99,0,-3,46,53),(116,0,-2,46,55),(132,0,1,44,51),(146,0,4,38,46),(159,0,19,24,32),(167,0,29,6,11)],z)[:,:,None]
a=np.arange(364)[None,:]*2*pi/364
X=w*sp(np.sin(a),.89);Z=z[:,None]+0*a;D=d+r*sp(np.cos(a),.89)
def g(x,y,w,h):return np.exp(-((abs(X)-x)/w)**2-((Z-y)/h)**2)
D+=np.maximum(np.cos(a),0)*(10*g(0,115,7,6)+6*g(0,107,5,13)+4*g(8,118,4,4)+3*g(20,89,16,5)-4*g(20,101,11,6)+4*g(26,116,12,11)+3*g(0,135,15,5)+2*g(0,141,14,3)-1.9*g(19,136,4,6)+2*g(0,155,13,8)-g(0,146,12,2))
face=skin.copy()
head=net('Portrait',np.stack([X,D,Z],-1),face)
im=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
W,H=im.size
pix=np.empty(W*H*4,'f');im.pixels.foreach_get(pix)
img=pix.reshape(H,W,4)[::-1,:,:3]
px=273+X;ix=px.astype(int);iy=Z.astype(int)
rgb=sum(img[iy+j,ix+i]*((1-abs(px-ix-i))*(1-abs(Z-iy-j)))[...,None] for i in range(2) for j in range(2))
mix=(np.clip((np.cos(a)-.28)*3,0,1)*np.clip((Z-63)/11,0,1))[...,None]
rgb=((rgb+.055)/1.055)**2.4*mix+(1-mix)*np.array(skin.diffuse_color[:3])
attr=head.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT')
attr.data.foreach_set('color',np.c_[rgb.reshape(-1,3),np.ones(X.size)].astype('f').ravel())
node=face.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
face.node_tree.links.new(node.outputs[0],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
iris=mat('Umber','271610',.2);shine=mat('Moisture','ffe5c9',.19)
for side in (-1,1):
    row=np.argmin(abs(z-101));i=np.argmin(abs(X[row,:90]-19))
    ball('Iris',(side*19,D[row,i],101),(3,1.45,1.65),iris)
    ball('Catchlight',(side*19-.7,D[row,i]+1.43,100.6),(.44,.26,.44),shine,10)
exec((src/'hat.py').read_text())
part='uniform'
canvas=mat('Twill','69674c'); welt=mat('Binding','8e845f');shadow=mat('Hem','494432')
brass=mat('Bronze','b58950',.37,.78); leather=mat('Hide','62412d');steel=mat('Shears','7d7971',.27,.68)
check=[mat('Gingham'+str(i),h) for i,h in enumerate(['703f54','b0798b','eed5cc'])]
draft=json.loads((out.parent/'pattern/uniform.json').read_text())
def dress(name,s=1):
    cut=draft['cuts'][name];pieces=cut['names']
    if name in ('Leg','Sleeve'):pieces=pieces[:2] if s<0 else pieces[2:]
    table=[]
    for i,(x,d,aspect,length) in enumerate(cut['profile']):
        coords=[draft['pattern']['panels'][k]['vertices'][-2-i] for k in pieces]
        w=sum(q[0] for q in coords)/(.194*length)
        table.append([cut['hem']-coords[0][1]/.194,x*s,d,w,w*aspect])
    plaid=name in ('Check','Sleeve')
    n={'Check':80,'Sleeve':32}.get(name,84)
    z=np.linspace(table[0][0],cut['hem'],round((cut['hem']-table[0][0])/7)+1 if plaid else 90)
    x,d,w,r=interp(table,z)[:,:,None]
    a=np.arange(n)[None,:]*2*pi/n;z=z[:,None];c=sp(np.cos(a),cut['power']);u=sp(np.sin(a),cut['power'])
    fold=np.sin(9*a+.04*z)+.55*np.cos(13*a-.032*z)+np.sin(z*.14+c*4+s*u)
    if name=='Leg':fold+=np.clip((z-550)*.012,0,1)*(4*np.sin(z*.215+3*c+2*np.sin(a*3+.02*z))+1.8*np.cos(6*a+.31*z))
    h=z+fold*.69
    if name=='Bib':
        h=h-18*np.clip((z-455)/38,0,1)*(1-abs(c))**2
        h=h+np.clip((344-z)/108,0,1)*np.clip((abs(c)-.61)*3.1,0,1)*99+np.maximum(0,-u)*np.clip(329-z,0,95)
    p=np.stack([x+(w+fold)*c,d+(r+fold)*u,h],-1)
    if name=='Bib':p=np.concatenate([p,p[:,:1]],axis=1)
    ob=net(name,p,check[0] if plaid else canvas,name!='Bib')
    if plaid:
        for m in check[1:]:ob.data.materials.append(m)
        for face in ob.data.polygons:face.material_index=face.index%2+(face.index//n)%2
    if name=='Bib':
        tube('Bound edge',p[0],2,welt)
        tube('Center',p[:,n//4]+[0,1,0],1,welt)
        tube('Back seam',p[:,3*n//4]+[0,-1,0],1,welt)
    if name=='Leg':tube('Outseam',p[:,0 if s>0 else n//2],1.4,welt)
dress('Check');dress('Bib')


loft('Waist',[(358,0,3,102,101),(362,0,3,103,103),(377,0,3,107,104),(381,0,3,106,103)],leather,.87)
box('Bib pocket',(0,100,300),(96,12,70),canvas,7)
box('Pocket rim',(0,108,269),(98,4,10),welt,2)
tube('Pocket piping',[(-48,106,265),(-47,106,329),(-37,106,335),(38,106,335),(47,106,328),(48,106,265)],1.4,welt)
for s in (-1,1):
    part='uniform'
    ball('Rivet',(s*42,111,269),(2.4,2,2.4),brass)
    strap=np.array([(s*x,d,z) for x,d,z in [(49,82,249),(55,71,225),(60,50,198),(63,24,181),(64,-18,180),(58,-51,190),(32,-81,228),(0,-98,268),(-40,-90,310),(-72,-71,348)]])
    net('Brace',strap[:,None,:]+np.array([[-11,0,0],[11,0,0]]),canvas,False)
    for dx in [-10,10]:tube('Piping',strap+[dx,0,0],1.7,welt)
    box('Slide',(s*54,78,229),(25,7,12),brass,2)
    box('Webbing',(s*54,82,229),(21,3,7),shadow,1)
    box('Loop',(s*60,94,370),(9,9,31),canvas,2)
    net('Collar',np.array([[[s*27,28,167],[s*50,23,181]],[[s*20,51,199],[s*56,48,211]],[[s*5,68,222],[s*56,54,211]]]),check[1],False)
    box('Seat pocket',(s*53,-100,433),(64,12,73),canvas,6,-s*.22)
    part='legs';dress('Leg',s)
    box('Bellows',(s*103,46,535),(40,68,111),canvas,8,s*.6)
    box('Pocket lid',(s*110,54,498),(39,69,34),shadow,6,s*.6)
    ball('Press stud',(s*122,65,505),(3,4,4),brass)
    part='arm';dress('Sleeve',s)
    cuff=loft('Turnback',[(319,s*124,8,31,43),(326,s*128,8,36,46),(343,s*133,10,35,42),(350,s*134,11,29,35)],check[1],.91,1.3)
    cuff.data.materials.append(check[0]);cuff.data.materials.append(check[2])
    for poly in cuff.data.polygons:
        poly.material_index=(poly.index//2%2)+(poly.index//176%2)
part='uniform'
box('Holster',(-85,91,445),(55,36,84),leather,10,-.48)
box('Lipping',(-85,95,414),(58,38,15),shadow,4,-.48)
ball('Pivot',(-85,94,404),(14,8,14),steel)
red=mat('Grip','a02d1a')
for s in (-1,1):
    tube('Pruner',[(-85,94,407),(-85+s*9,94,391),(-84+s*13,94,361)],[4,5,4],steel)
    tube('Vinyl',[(-85+s*9,94,391),(-84+s*12,94,369),(-84+s*13,94,355)],[6,6,4],red)
for script in ['gloves','boots','studio']:exec((src/(script+'.py')).read_text())

