"""RF005D, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF005D/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,862])*[.002,-.002,-.002]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,862])*[.002,-.002,-.002])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.002
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.002;mod.segments=3;mod.harden_normals=True;return o




import json
outfit=json.loads((out.parent/'pattern/uniform.json').read_text())
canvas=mat('Oiled olive','454930',.83)
sage=mat('Lichen','53543B',.72)
trim=mat('Fold','24261C')
band=mat('Hi vis','EEDE12')
tape=mat('Microprism','C7C3A8',.4,.32)
jersey=mat('Melange','36343B',.93)
metal=mat('Bronze','B59B66',.34,.6)
glove=mat('Nitrile','285138',.38)
wellie=mat('Moss rubber','414229',.39)
black=mat('Lugs','191912')
skin=mat('Sienna','B5724A')
grey=mat('Silver','A19083')
brown=mat('Salt and pepper','453A37')
salt=mat('Highlights','C6B6A2')
rng=np.random.default_rng(52)
for m in (canvas,sage,wellie,glove,jersey):
    tree=m.node_tree
    n=tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=51;n.inputs['Detail'].default_value=8
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for pt,t,c in zip(ramp.color_ramp.elements,[.31,.53],[(.12,.087,.05) if m!=jersey else (.062,.057,.062),m.diffuse_color[:3]]):
        pt.position=t;pt.color=(*c,1)
    sh=tree.nodes.get('Principled BSDF')
    tree.links.new(n.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    b=tree.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.0016
    tree.links.new(n.outputs[0],b.inputs['Height']);tree.links.new(b.outputs[0],sh.inputs['Normal'])
def cut(key,s,folds,bands):
    partdata=outfit['cuts'][key]
    pieces=partdata['names']
    wrap=key!='Coat'
    if key in ('Cargo','Sleeve'):pieces=pieces[2:] if s>0 else pieces[:2]
    stations=[]
    for i,(x,d,aspect,length) in enumerate(partdata['profile']):
        cutline=[outfit['pattern']['panels'][p]['vertices'][-2-i] for p in pieces]
        width=sum(q[0] for q in cutline)/(.2*length)
        stations.append((partdata['hem']-5*cutline[0][1],x*s,d,width,width*aspect))
    z=np.linspace(stations[0][0],stations[-1][0],106)
    x,d,w,r=interp(stations,z)[:,:,None]
    z=z[:,None];k=72 if wrap else 116
    slot=0 if wrap else .142+.54*np.clip((256-z)/78,0,1)**1.6
    a=slot+np.linspace(0,1,k,endpoint=wrap)[None,:]*(2*pi-2*slot)
    u=np.sin(a);c=np.cos(a);e=partdata['power']
    wrinkles=.92*np.sin(13*a+z*.026)+.8*np.cos(8*a-z*.035)
    for high,tilt,strength,b in folds:
        h=z-high+s*tilt*u+3*np.sin(4*a+high)
        wrinkles+=strength*(np.exp(-(h/b)**2)-.83*np.exp(-((h+b)/b)**2))*(.72+.28*np.sin(3*a-high))
    cross=-12*s*u*np.clip((z-215)/35,0,1) if key=='Sleeve' else 3*np.sin(3*a+.013*z)
    P=np.stack([x+(w+wrinkles)*sp(u,e),d+(r+wrinkles)*sp(c,e),z+cross],-1)
    o=net(key,P,jersey if key=='Liner' else canvas,wrap)
    if bands:
        o.data.materials.append(band);o.data.materials.append(tape)
        for f in o.data.polygons:
            i=f.index//(k if wrap else k-1)
            for center,width in bands:
                gap=abs(z[i,0]-center)
                if gap<width:f.material_index=2 if gap<width*.41 else 1
    if not wrap:
        o.modifiers.new('Canvas lining','SOLIDIFY').thickness=.007
        for j in (0,-1):tube('Placket',P[:,j],2.3,trim)
        tube('Binding',P[-1],2.4,trim)
    return P
def flap(n,c,w,h,s,angle,m):
    x,d,y=c
    outline=np.array([(s*(x+j*w),d-j*angle,y+v*h) for j,v in [(-1,0),(1,0),(1,.85),(.3,1),(-1,.88)]])
    ob=mesh(n,outline,[(0,1,2,3,4)],m)
    ob.modifiers.new('Thickness','SOLIDIFY').thickness=.012
    tube('Stitch',np.vstack([outline,outline[0]]),1.35,trim)
    ball('Popper',(s*x,d+3,y+h*.76),(2.9,2.5,3),metal,12)
cut('Coat',1,[(248,13,2,8),(321,-12,3,10),(395,13,2,13),(451,-8,2,7)],[(297,18),(435,15)])
inside=cut('Liner',1,[],[])
tube('Zip',inside[:,0],2.3,black)
tube('Zip pull',[(0,84,232),(0,88,245)],2.1,metal)
loft('Hips',[(405,0,2,86,76),(451,0,2,98,78),(482,0,3,99,83),(509,0,3,44,36)],canvas,.8)
loft('Folded hood',[(139,0,-29,32,32),(157,0,-30,61,52),(184,0,-41,74,52),(201,0,-63,51,36),(219,0,-86,12,16)],jersey,.9,2)
for s in (-1,1):
    part='uniform'
    t=np.linspace(0,1,31)
    p=interp([(0,0,-75,152),(.25,53,-46,151),(.57,62,19,165),(.8,36,58,185),(1,5,79,220)],t).T
    p[:,0]*=s
    tube('Hood rim',p,12-7*t,jersey,15)
    tube('Cord',[(s*29,67,184),(s*22,89,225),(s*24,92,254)],1.6,black)
    for x,d,y,w,h,angle in [(66,86,252,23,26,14),(74,101,378,31,44,20)]:
        box('Pouch',(s*x,d-4,y),(w*2,23,h*2),sage,6,s*.52)
        flap('Lid',(x,d+15,y-h),w,h*.71,s,angle,canvas)
    for z,d in [(269,103),(352,115),(411,121),(461,118)]:
        ball('Stud',(24*s,d,z),(2.4,1.8,2.6),metal,10)
    part='arm'
    cut('Sleeve',s,[(248,13,3,6),(311,16,5,9),(332,-19,6,10),(347,14,5,7),(402,-6,3,6)],[(279,17),(382,18)])
    loft('Wrist welt',[(401,154*s,16,25,34),(416,157*s,18,24,30),(431,158*s,20,19,26)],trim,.88,1)
    part='hands'
    loft('Palm',[(419,s*158,20,22,28),(432,s*159,22,21,26),(461,s*162,30,23,29),(478,s*161,32,21,27)],glove,.9,1)
    for k,n in enumerate(('index','middle','ring','little','thumb')):
        t=np.linspace(0,1,18)
        p=np.stack([s*(155+5*k+4*np.sin(t*pi)-15*t*t),53-13*k+4*t,466+t*[39,45,42,34,26][k]],-1)
        if k==4:p=interp([(0,s*152,44,449),(.51,s*141,52,465),(1,s*140,53,483)],t).T
        tube(n,p,8.2-2.3*t,glove)
        ball(n,p[-1],(6,6,6),glove,12)
    part='legs'
    cut('Cargo',s,[(510,21,3,9),(588,-30,4,8),(615,28,6,10),(640,26,6,8),(657,-14,5,8),(702,11,3,8)],[(691,19)])
    box('Cargo pouch',(s*98,59,547),(53,37,112),sage,9,s*.61)
    flap('Bellows',(98,85,490),25,34,s,21,canvas)
    part='boots'
    loft('Wellington',[(701,78*s,-8,37,47),(723,79*s,-8,38,46),(778,84*s,-5,30,40),(804,86*s,5,29,47),(826,91*s,22,35,71),(845,94*s,25,38,74)],wellie,.85)
    loft('Sole',[(842,94*s,25,39,75),(850,94*s,25,40,76),(859,94*s,25,39,75)],black,.69)
    for i in range(10):
        box('Cleat',(94*s,-39+14*i,858),(60 if i in (0,9) else 74,9,8),black,2)
    tube('Boot seam',[(s*114,-6,720),(s*113,-5,765),(s*113,2,799),(s*124,20,840)],1.4,trim)
part='head'
loft('Neck',[(111,0,-13,33,25),(146,0,3,26,32),(173,0,6,30,38),(197,0,11,40,38)],skin)
# Head cross sections from the chin, cheeks and forehead of the two profiles.
w,h=360,206
y=np.linspace(38,154,h)
radius,nose,nape=interp([(38,14,13,-23),(53,34,31,-42),(69,42,44,-50),(87,43,45,-51),(104,45,48,-47),(119,42,50,-38),(134,36,51,-26),(143,27,46,-13),(154,14,27,0)],y)[:,:,None]
a=np.arange(w)[None,:]*2*pi/w
co=np.cos(a)
x=radius*np.sin(a);z=y[:,None]+x*0
u=abs(x)
def m(cx,cy,w,h):return np.exp(-((u-cx)/w)**2-((z-cy)/h)**2)
p=(nose+nape)/2+(nose-nape)/2*sp(co,.75)
carve=3.2*m(17,72,12,4)-3.5*m(17,84,11,5)+4.2*m(22,98,13,10)
carve+=6*m(0,85,5,16)+11*m(0,95,7.2,6)+5*m(7,98,4,3)-2.5*m(6,99,2,1.2)
line=113-.009*u*u
carve+=3*m(0,line-2,17,2.4)+3*m(0,line+3,14,2.4)-1.5*m(0,line,20,1.1)
carve+=4.4*m(1,131,15,8)-2*m(20,111,3,3)-1.1*m(11+.66*(z-98),108,1.5,13)
carve-=.9*m(18,90+.015*(u-18)**2,10,1)+.7*m(32,84-.27*(u-26),6,.8)
p+=carve*np.maximum(0,co)
face=skin.copy()
obj=net('Portrait',np.stack([x,p,z],-1),face)
# The subject looks to her left in the front photo. Compensate for the angle.
image=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
nx,ny=image.size
arr=np.empty(nx*ny*4,'f');image.pixels.foreach_get(arr)
arr=arr.reshape(ny,nx,4)[::-1,:,:3]
px=305.4-1.017*u+.09*(p-46)+.02*x
pz=z+.008*x
i,j=px.astype(int),pz.astype(int)
dx=(px-i)[:,:,None];dz=(pz-j)[:,:,None]
color=(1-dz)*((1-dx)*arr[j,i]+dx*arr[j,i+1])+dz*((1-dx)*arr[j+1,i]+dx*arr[j+1,i+1])
mask=(np.clip((co-.32)*5,0,1)*np.clip((z-47)/10,0,1)*np.clip((148-z)/11,0,1))[:,:,None]
rgb=mask*(.75*((color+.055)/1.055)**2.4+.002)+(1-mask)*np.array(skin.diffuse_color[:3])
attr=obj.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',np.c_[rgb.reshape(-1,3),np.ones(x.size)].astype('f').ravel())
vc=face.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Complexion'
face.node_tree.links.new(vc.outputs['Color'],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
bpy.data.images.remove(image)
for s in (-1,1):
    # A shallow arc follows the lower lids of the smiling eyes.
    t=np.linspace(-1,1,29)[None,:]
    v=np.linspace(0,1,12)[:,None]
    ex=s*(16.7+7.65*t)+0*v
    ey=84.6+.9*t+1.05*t*t+3.15*(v-.48)*(1-t*t)
    ii=np.rint((ey-38)*(h-1)/116).astype(int)
    jj=np.rint(np.arcsin(ex/radius[ii,0])*w/(2*pi)).astype(int)%w
    ed=p[ii,jj]+.39+.83*np.sin(pi*v)*(1-t**2)
    lens=np.stack([ex,ed,ey],-1)
    cornea=net('Sclera',lens,mat('Warm sclera','A28369',.47),False)
    cornea.data.materials.append(mat('Amber','492E1A',.22))
    cornea.data.materials.append(black)
    for f in cornea.data.polygons:
        r,k=divmod(f.index,28)
        dist=abs(ex[r,k]+s*.25-s*16.7)
        f.material_index=2 if dist<1.72 else 1 if dist<3.24 else 0
    tube('Lid line',lens[0],.53,brown,6)
    ball('Catchlight',lens[4,14-s]+[0,.25,0],(.42,.29,.35),salt,8)
    ball('Pinna',(s*41,-1,111),(7,11,14),skin)
    t=np.linspace(0,2*pi,38)
    tube('Fine gold',np.stack([s*(41+6*np.cos(t)),4+6*np.cos(t),137+10*np.sin(t)],-1),1.2,metal)
    ball('Stud',(s*41,4,126),(2.3,2.3,3.2),metal)
loft('Scalp',[(40,0,-4,8,12),(45,0,-6,22,26),(56,0,-10,35,40),(78,0,-22,46,50),(107,0,-34,41,39),(136,0,-39,23,23)],brown)
for s in (-1,1):
    for k in range(23):
        t=np.linspace(0,1,42)
        j=k/22
        strand=interp([(0,-1,34-85*j,53-18*np.sin(j*pi)),(.25,26+7*j,33-81*j,60-16*np.sin(pi*j)),(.57,44+4*np.sin(j*pi),10-65*j,94-26*j),(.84,34,-56,118-35*j),(1,11,-71,103)],t).T
        strand[:,0]*=s
        strand+=rng.normal(0,.58,3)+.72*np.cos(13*t[:,None]+k)
        tube('Wave',strand,3.05-1.23*t,grey if k%4 else brown)
        for j in range(3):
            tube('Strand',strand+np.array([s*(2.2+j*.31),1,-1.4]),.36,salt if j%2 else brown,5)
for j in range(53):
    t=np.linspace(0,1,34)
    x0=(j-26)*1.21
    arc=interp([(0,x0,42-abs(x0)*.28,51+abs(x0)*.32),(.25,x0+2,19,36+.017*x0*x0),(.51,x0+2,-25,36+.017*x0*x0),(.8,x0,-66,64),(1,x0*.6,-72,104)],t).T
    arc+=rng.normal(0,.46,3)+.54*np.sin(t[:,None]*12+.7*j)
    tube('Wave',arc,1.82,grey if j%4 else brown)
    tube('Strand',arc+[.5,.3,-2.2],.39,salt,5)
ball('Chignon',(0,-73,108),(31,25,29),brown)
for j in range(22):
    t=np.linspace(0,2*pi,48)
    a=j*pi/11+t*.59
    r=20+10*np.sin(t)
    lock=np.stack([r*np.cos(a),-75+20*np.cos(t),106+r*np.sin(a)],-1)
    tube('Wave',lock,3.5,grey if j%3 else brown)
    tube('Strand',lock+[0,-3,1],.57,salt,5)
exec((Path(__file__).parent/'studio.py').read_text())
