"""RF004A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF004A/realism').resolve()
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
draft=json.loads((out.parent/'pattern/uniform.json').read_text())
yellow=mat('Lemon mesh','E5DA12',.79)
silver=mat('Reflective piping','BEBAC2',.33,.38)
vis=mat('Peak','1C1720',.27)
navy=mat('Black piping','231E2A')
blue=mat('Cornflower serge','7586C2',.73)
edge=mat('Seam','414C80')
black=mat('Twill','332E39',.84)
panel=mat('Cargo pocket','3C3742')
gold=mat('Brass','EEAD37',.27,.78)
white=mat('Cotton','EEE7E2',.73)
leather=mat('Oxfords','2D2425',.4)
sole=mat('Rubber','171418')
skin=mat('Ochre','B67450')
hair=mat('Pewter','716867')
light=mat('Grey','B8ADAA')
dark=mat('Roots','393337')
rng=np.random.default_rng(41)
for m in (yellow,blue,black,white,skin,leather):
    tree=m.node_tree
    noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=282
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.31;bump.inputs['Distance'].default_value=.0008
    tree.links.new(noise.outputs[0],bump.inputs['Height'])
    tree.links.new(bump.outputs[0],tree.nodes.get('Principled BSDF').inputs['Normal'])
def bell(a,b):return np.exp(-(a/b)**2)
def sheet(n,pts,m,t=2):
    pts=np.array(pts)
    ob=mesh(n,pts,[list(range(len(pts)))],m)
    ob.modifiers.new('Cloth thickness','SOLIDIFY').thickness=.002*t
    b=ob.modifiers.new('Turned edge','BEVEL');b.width=.0015;b.segments=2
def garment(key,s):
    cut=draft['cuts'][key]
    pieces=cut['names']
    if key!='Vest':pieces=pieces[:2] if s<0 else pieces[2:]
    table=[]
    for i,(x,d,ratio,perim) in enumerate(cut['profile']):
        coords=[draft['pattern']['panels'][name]['vertices'][-2-i] for name in pieces]
        width=sum(v[0] for v in coords)*5/perim
        table.append([cut['hem']-5*coords[0][1],s*x,d,width,width*ratio])
    vest=key=='Vest'
    H,W=(110,121) if vest else (88,60)
    z=np.linspace(table[0][0],table[-1][0],H)
    x,d,w,r=interp(table,z)[:,:,None]
    z=z[:,None]
    gap=.036+.59*np.clip((251-z)/71,0,1) if vest else 0
    a=gap+(2*pi-2*gap)*np.linspace(0,1,W,endpoint=vest)[None,:]
    c=np.cos(a);u=np.sin(a);e=cut['power']
    ripple=.85*np.sin(11*a+.03*z)+.5*np.cos(8*a-.044*z)
    folds={'Vest':[(292,13,3,8),(337,-13,2,7),(390,8,2,6)],
           'Cargo':[(504,28,3,9),(585,-21,4,7),(608,10,4,8),(640,-18,4,8),(716,30,3,9),(745,-21,5,8),(772,12,5,7),(789,-10,3,5)],
           'Sleeve':[(270,16,2,8),(305,-19,4,7),(319,13,4,6),(338,8,5,7)]}
    for at,slope,amt,b in folds[key]:
        delta=z-at-s*slope*u+4*np.cos(3*a+at)
        ripple+=amt*(bell(delta,b)-.9*bell(delta+b,b))*(.75+.25*np.cos(a*3+at))
    if key=='Cargo':
        tuck=np.clip((438-z)/42,0,1)
        r-=25*tuck;w-=10*tuck
    X=x+(w+ripple)*sp(u,e)
    D=d+(r+ripple)*sp(c,e)
    if vest:D+=bell(z-267,38)*np.maximum(c,0)**3*(8*bell(abs(X)-41,24)-5*bell(X,18))
    Z=z+(-s*11*u*bell(z-370,47) if key=='Sleeve' else 0*u)
    P=np.stack([X,D,Z],-1)
    o=net(key,P,{'Vest':yellow,'Sleeve':blue,'Cargo':black}[key],not vest)
    if vest:
        o.data.materials.append(silver)
        for face in o.data.polygons:
            i,j=divmod(face.index,W-1)
            h=z[i,0];dist=min(j,W-2-j)
            if 305<h<330 or (h<305 and (11<=dist<16 or 45<=dist<50)) or (350<h<373 and dist>20):face.material_index=1
        o.modifiers.new('Lining','SOLIDIFY').thickness=.004
        for j in (0,-1):tube('Front piping',P[:,j],2.7,navy)
        tube('Vest hem',P[-1],2,navy)
    else:
        tube('Outseam',P[:,15*s],1.2,edge if key=='Sleeve' else navy)
    return P
loft('Shirt',[(150,0,0,29,26),(175,0,0,67,46),(210,0,0,95,74),(260,0,12,87,75),(302,0,13,80,74),(406,0,4,88,78)],blue,.92)
vest=garment('Vest',1)
for z in (205,227,246):ball('Pearl',(0,float(np.interp(z,[205,227,246],[72,88,99])),z),(2.6,2,2.6),silver)
loft('Hips',[(374,0,7,92,83),(404,0,7,100,79),(443,0,3,111,91),(469,0,4,89,76),(482,0,0,40,45)],black,.8)
for s in (-1,1):
    part='uniform'
    sheet('Collar',[(s*x,d,y) for x,d,y in [(2,68,200),(31,43,149),(46,51,167),(51,70,195),(27,65,177)]],blue,4)
    # Patch pockets curve around the measured belly, with turned corners.
    for name,z,h,extra in [('Pocket',339,58,9),('Storm flap',337,22,15)]:
        a=np.linspace(0,1,22)[None,:];v=np.linspace(0,1,18)[:,None]
        x=52+53*a+2*v
        q=np.stack([s*x,14+104*(1-(x/119)**2.25)**.46+extra+2*np.sin(v*pi),z+h*v+3*a-5*v**6*(2*a-1)**8],-1)
        ob=net(name,q,yellow,False);ob.modifiers.new('Bellows','SOLIDIFY').thickness=.012
        tube('Pocket binding',np.concatenate([q[:-1,0],q[-1],q[-2::-1,-1]]),1.55,navy)
    ball('Pocket stud',(s*79,111,357),(2.6,1.9,2.6),gold)
    part='arm'
    garment('Sleeve',s)
    loft('Rolled cuff',[(344,s*147,9,30,36),(351,s*149,9,35,40),(372,s*152,10,33,37),(379,s*153,10,26,34)],blue,.9,1.6)
    loft('Arm',[(359,149*s,9,23,28),(384,155*s,16,22,25),(424,166*s,29,16,19),(435,166*s,31,15,17)],skin)
    badge=np.array([(s*(119+q*.49+(z-220)*.44),39-q*.75,z) for q,z in [(-19,210),(0,202),(21,210),(16,232),(0,249),(-16,232),(-19,210)]])
    sheet('Shield',badge[:-1],edge);tube('Braid trim',badge,2,gold)
    ball('Shield centre',(s*123,42,222),(8,6,11),gold)
    part='hands'
    loft('Palm',[(416,s*165,27,19,21),(426,s*167,29,21,22),(438,s*167,33,17,19),(464,s*169,37,21,27),(479,s*170,40,18,25)],white,.84,1.1)
    for k,key in enumerate(['index','middle','ring','little','thumb']):
        t=np.linspace(0,1,18)
        f=np.stack([s*(163+5*k+6*np.sin(t*pi)-12*t**2),60-12*k+2*t,469+[39,44,41,33][min(3,k)]*t],-1)
        if k==4:f=interp([(0,161*s,49,445),(.38,151*s,55,462),(.75,148*s,55,478),(1,151*s,56,486)],t).T
        tube(key,f,7.3-2.1*t,white);ball(key,f[-1],(5.1,5.1,5),white,10)
    part='legs'
    garment('Cargo',s)
    box('Side pocket',(s*113,39,503),(30,41,88),panel,6,-s*.54)
    box('Pocket lid',(s*112,54,459),(31,19,31),black,4,-s*.54)
    part='boots'
    for n,y,h,m in [('Shoe',783,65,leather),('Tread',846,16,sole)]:
        rows=[(0,-2,30,38),(.39,12,32,57),(.74,29,37,74),(1,30,38,76)] if n=='Shoe' else [(0,30,39,77),(.65,30,39,78),(1,30,37,76)]
        loft(n,[(y+t*h,s*(95+9*t if n=='Shoe' else 104),d,w,r) for t,d,w,r in rows],m,.73)
    for j in range(4):
        tube('Laces',[(s*(95+16*k),72+7*j-4*k*k,811+4*j+3*k) for k in np.linspace(-1,1,8)],1.7,sole)
part='head'
loft('Neck',[(109,0,-9,31,29),(140,0,1,29,32),(158,0,8,30,39),(177,0,9,42,42),(197,0,7,18,36)],skin)
# High chin, rounded jowls, deep orbital folds and an upturned nose.
h,w=190,352
y=np.linspace(39,155,h)
width,front,back=interp([(39,22,25,-39),(63,41,42,-46),(85,43,44,-48),(101,44,46,-46),(118,41,47,-39),(132,35,50,-29),(141,27,48,-13),(150,17,32,2),(155,7,18,8)],y)[:,:,None]
a=np.arange(w)[None,:]*2*pi/w
z=y[:,None]+0*a
x=width*np.sin(a);u=abs(x);c=np.cos(a)
depth=(front+back)/2+(front-back)*sp(c,.76)/2
def g(cx,cy,sx,sy):return bell(u-cx,sx)*bell(z-cy,sy)
relief=5*g(19,78,14,5)-4*g(17,87,11,5)+4.1*g(24,100,13,9)
relief+=6*g(0,87,5,17)+12*g(0,98,7,5)+5*g(7,100,4,3)-3*g(6,102,2,1.5)
relief+=3.2*g(0,111+.009*u*u,16,2.8)+3*g(0,117,14,2.6)-1.8*g(0,114+.006*u*u,18,1)
relief+=4*g(0,132,16,8)-1.9*g(11+.68*(z-100),110,1.4,11)-1.4*g(19,93+.008*(u-16)**2,10,1)
depth+=np.maximum(0,c)**.5*relief
face=skin.copy();face.name='Complexion'
o=net('Portrait',np.stack([x,depth,z],-1),face)
ref=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
W,H=ref.size
pixels=np.empty(W*H*4,'f');ref.pixels.foreach_get(pixels)
pixels=pixels.reshape(H,W,4)[::-1,:,:3]
def sample(x,z):
    i=x.astype(int);j=z.astype(int)
    a=(x-i)[:,:,None];b=(z-j)[:,:,None]
    return (1-b)*((1-a)*pixels[j,i]+a*pixels[j,i+1])+b*((1-a)*pixels[j+1,i]+a*pixels[j+1,i+1])
paint=sample(x+279-.035*(106-z),z)
mix=(np.clip((c-.22)*4,0,1)*np.clip((z-57)/9,0,1)*np.clip((151-z)/10,0,1))[:,:,None]
rgb=(1-mix)*np.array(skin.diffuse_color[:3])+mix*(((paint+.055)/1.055)**2.4*.87+.002)
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',np.c_[rgb.reshape(-1,3),np.ones(x.size)].astype('f').ravel())
n=face.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Complexion'
face.node_tree.links.new(n.outputs['Color'],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
bpy.data.images.remove(ref)
for s in (-1,1):
    # Shape the visible cornea to the smile and lid tilt on each side.
    centre=16.9*s
    t=np.linspace(-1,1,31)[None,:]
    v=np.linspace(0,1,13)[:,None]
    xx=centre+s*7.25*t+0*v
    yy=87.7-.45*s+.95*t+(.5*t*t)+(v-.59)*3.65*(1-t*t)**.77
    def surface(xx,yy):
        row=np.rint((yy-39)*(h-1)/116).astype(int)
        col=np.rint(np.arcsin(xx/width[row,0])*w/(2*pi)).astype(int)%w
        return depth[row,col]
    dd=surface(xx,yy)+.27+.77*(1-t*t)*np.sin(v*pi)
    pts=np.stack([xx,dd,yy],-1)
    iris=mat('Hazel','4C2E20',.24)
    sclera=mat('Sclera','927360',.44)
    cornea=net('Sclera',pts,sclera,False)
    cornea.data.materials.append(iris);cornea.data.materials.append(sole)
    for f in cornea.data.polygons:
        i,j=divmod(f.index,30)
        radius=np.hypot(xx[i,j]+s*.24-centre,yy[i,j]-87.15+.45*s)
        f.material_index=2 if radius<1.93 else 1 if radius<3.39 else 0
    tube('Lash',pts[0],.49,dark,6)
    ball('Catchlight',pts[5,13 if s>0 else 17]+[0,.34,0],(.42,.25,.34),white,8)
    ball('Ear',(41*s,-1,115),(6,10,15),skin)
    t=np.linspace(0,2*pi,35)
    tube('Hoop',np.stack([41*s+7*np.cos(t),4+6*np.cos(t),143+12*np.sin(t)],-1),1.6,gold)
    ball('Post',(41*s,4,131),(3,3,4),gold)
    for j in range(10):
        t=np.linspace(0,1,22)
        path=np.stack([s*(35+9*np.sin(pi*t)-6*t+1.7*np.sin(t*8)+j*.48),31-73*t-j*.3,68+58*t+j*1.17],-1)
        tube('Wave',path,2.4,light if j%3 else dark)
        tube('Strand',path+[s*2,0,0],.41,hair,5)
loft('Scalp',[(43,0,-19,24,30),(74,0,-25,44,34),(109,0,-26,44,37),(147,0,-33,18,19)],hair)
# Three crossing locks follow the rear contour from the cap to the tie.
part='braid'
t=np.linspace(0,1,138)
for j in range(3):
    q=t*pi*6.4+j*2*pi/3
    p=np.stack([np.sin(q)*(21-12*t),np.interp(t,[0,.24,.51,.8,1],[-51,-66,-88,-99,-106])+np.sin(2*q)*(10-4*t),89+199*t],-1)
    r=14-8*t
    tube('Plait',p,r,hair,18)
    for k in range(14):
        a=k*pi/7+np.sin(t*24)*.17
        strand=p+np.stack([r*np.cos(a),r*np.sin(a),.22*np.cos(2*q+a)],-1)
        tube('Wave' if k%3==0 else 'Strand',strand,.9 if k%3==0 else .39,light if k%2 else dark,5)
ball('Tie',(0,-106,287),(16,13,6),navy)
for j in range(21):
    t=np.linspace(0,1,22)
    tube('Wave',np.stack([8*np.cos(j)*(1-t)+6*np.sin(5*t+j*.21),-109+8*np.sin(j)-4*np.sin(t*5),289+t*rng.uniform(53,69)],-1),3.4*(1-.93*t),[hair,dark,light][j%3])
part='head'
loft('Cap band',[(49,0,-1,48,53),(63,0,-4,51,55),(78,0,-7,50,51),(83,0,-11,48,44)],navy)
loft('Crown',[(28,0,8,12,21),(31,0,6,28,37),(43,0,2,45,56),(64,0,-1,59,61),(73,0,-4,58,57),(78,0,-8,52,49)],white,.89,1)
# Tilt the front of the crown clear of the eyes.
for vert in bpy.data.objects['Crown'].data.vertices:
    vert.co.z+=.029*np.clip((-vert.co.y+.013)/.1,0,1)
x=np.linspace(-1,1,55)[None,:];v=np.linspace(0,1,9)[:,None]
visor=np.stack([x*46+0*v,(51+23*v)*np.sqrt(1-.87*x*x),52+23*x*x+9*v],-1)
ob=net('Visor',visor,vis,False);ob.modifiers.new('Visor shell','SOLIDIFY').thickness=.006
tube('Peak edge',visor[-1],1.7,navy)
for vert in bpy.data.objects['Cap band'].data.vertices:
    vert.co.z+=.033*np.clip((-vert.co.y)/.09,0,1)
shield=[(-14,60,26),(0,60,21),(14,60,26),(11,63,43),(0,64,49),(-11,63,43),(-14,60,26)]
sheet('Crest',shield[:-1],navy);tube('Brass rim',shield,1.6,gold)
ball('Seal',(0,64,35),(8,2,10),gold)
for s in [-1,1]:
    ball('Pin',(43*s,29,70),(3,4,4),gold)
    # Stitching
    crown=bpy.data.objects['Crown'].data
    seam=[np.array(crown.vertices[i*44+(5 if s==1 else 17)].co)*[500,-500,-500]+[0,0,862] for i in range(2,29)]
    tube('Crown seam',seam,.68,silver)
exec((Path(__file__).parent/'studio.py').read_text())
