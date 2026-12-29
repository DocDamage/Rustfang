"""MU-AXLE-KIT, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/MU-AXLE-KIT/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,861])*[.0021,-.0021,-.0021]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,861])*[.0021,-.0021,-.0021])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.0021
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.0021;mod.segments=3;mod.harden_normals=True;return o






import json
src=Path(__file__).parent
rand=np.random.default_rng(8001)
im=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
W,H=im.size;pixels=np.empty(W*H*4,'f');im.pixels.foreach_get(pixels)
img=pixels.reshape(H,W,4)[::-1,:,:3]
def sample(x,z):
    ix=x.astype(int);iz=z.astype(int)
    rgb=sum(img[iz+j,ix+i]*((1-abs(x-ix-i))*(1-abs(z-iz-j)))[...,None] for i in range(2) for j in range(2))
    return ((rgb+.055)/1.055)**2.4
def paint(ob,rgb,u,v):
    h,w=rgb.shape[:2];ob['swatch']=[w,h,u,v]
    attr=ob.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT')
    attr.data.foreach_set('color',np.c_[np.clip(rgb.reshape(-1,3),0,1),np.ones(h*w)].astype('f').ravel())
    for i,base in enumerate(ob.data.materials):
        m=base.copy();ob.data.materials[i]=m
        node=m.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
        m.node_tree.links.new(node.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def pigment(m):return np.array(m.diffuse_color[:3])
def blend(a,b,w):return a+(b-a)*np.clip(w,0,1)[...,None]



rng=np.random.default_rng(1234)
skin=mat('Freckles','cf8f6e',.5);umber=mat('Dimple','82492e');lips=mat('Terracotta','934637')
hair=mat('Burnt copper','9a441c',.52);low=mat('Auburn','713818',.62);sun=mat('Ginger','bc6230',.49)
root_tone=mat('Copper roots','603016',.66)
black=mat('Kohl','201817');eye=mat('Hazel','422b19',.19);white=mat('Ivory','ebd7c3')
sclera=mat('Warm sclera','b8a899',.42)
hide=mat('Cafe racer','292626',.63);seam=mat('Overlock','63544b',.74);denim=mat('Washed','443f3b',.86)
metal=mat('Pewter','c3b6a2',.29,.8);brass=mat('Copper','b88a51',.36,.69)
fire=mat('Tangerine','ba4b14',.62);sole=mat('Tread','221d1a',.88);bone=mat('Bone','c6ac89')
part='head'
z=np.linspace(33,144,211);a=np.arange(372)[None,:]*pi/186
_,d,w,r=interp([(33,0,-7,10,22),(51,0,-5,33,41),(69,0,-4,37,46),(87,0,-3,35,45),(99,0,0,36,45),(110,0,1,32,44),(124,0,5,28,42),(135,0,15,20,33),(141,0,27,13,22),(144,0,36,4,9)],z)[:,:,None]
X=w*sp(np.sin(a),.89);Z=z[:,None]+a*0;D=d+r*sp(np.cos(a),.92)
def g(x,z,w,r):return np.exp(-((abs(X)-x)/w)**2-((Z-z)/r)**2)
D+=np.maximum(0,np.cos(a))*(4*g(0,94,4,11)+9*g(0,104,6,5)+3.4*g(6,105,3,3)-4*g(16,89,9,5)+2*g(16,79,14,4)+3.7*g(23,99,9,9)-2*g(22,116,6,8)+2.8*g(0,119,12,3)+3.2*g(0,124,11,3)-2*g(0,129,9,3)+1.3*g(0,137,10,5)-1.3*g(16,119,3,3))
head=net('Portrait',np.stack([X,D,Z],-1),skin)
mix=np.clip((np.cos(a)-.25)*3.5,0,1)*np.clip((Z-52)/9,0,1)*np.clip((144-Z)/5,0,1)
complexion=sample(254+X,Z)
forehead=np.clip((85-Z)/14,0,1)*np.clip((-X-6)/16,0,1)
complexion=blend(complexion,sample(254+abs(X),Z),forehead*.95)
shadow=np.clip((.2-complexion.mean(axis=-1))/.2,0,1)
complexion=blend(complexion,pigment(skin),.19*shadow)
paint(head,blend(pigment(skin),complexion,mix),16,118)
def face(x,z):
    y=np.argmin(abs(Z[:,0]-z))
    return D[y,np.argmin(abs(X[y,:93]-abs(x)))]
for s in [-1,1]:
    ball('Ear',(s*34,-3,103),(6,8,11),skin)
    t=np.linspace(0,pi*2,35)
    tube('Hoop',np.c_[s*(34+4*np.sin(t)),2+3*np.sin(t),115+6*np.cos(t)],1.04,metal)
    t=np.linspace(0,1,26)
    inner=7.5+19.2*t
    upper=90.4-3.46*np.sin(pi*t)-3.7*t**4
    lower=90.4+.92*np.sin(pi*t)-3.7*t**4
    lid=np.linspace(0,1,9)[:,None]
    yy=upper+(lower-upper)*lid
    xx=np.broadcast_to(inner,yy.shape)
    dd=np.array([[face(x,y) for x,y in zip(inner,row)] for row in yy])
    dd+=.29+1.22*np.sin(pi*t)*np.sin(pi*lid)
    sclera_mesh=net('Sclera',np.stack([s*xx,dd,yy],-1),sclera,False)
    eyelid_shadow=(.59+.41*np.sin(lid*pi*.8)**.61)*(.7+.3*np.sin(pi*t)**.7)
    paint(sclera_mesh,pigment(sclera)*eyelid_shadow[...,None],615 if s<0 else 655,492)
    iris_depth=face(16.5,89)+1.3
    ball('Iris',(s*16.5,iris_depth,89),(2.89,1.04,2.14),eye)
    ball('Pupil',(s*16.5,iris_depth+.87,89),(1.07,.29,1.13),black,14)
    ball('Catchlight',(s*16.5-.55,iris_depth+1.12,88.42),(.38,.19,.35),white,12)
    for name,x,y,th in [('Liner',inner,upper,.63),('Brow',5+23*t,82-4.5*np.sin(pi*t)-t,.79)]:
        tube(name,np.c_[s*x,[face(i,j)+.32 for i,j in zip(x,y)],y],th*(.12+np.sin(pi*t)**.6),black,7)
azimuth=np.linspace(0,2*pi,72,endpoint=False)[None,:]
fall=np.linspace(.02,1,37)[:,None]
end=86-24*np.cos(azimuth)+48*np.maximum(-np.cos(azimuth),0)+6*np.sin(azimuth)+4*np.sin(azimuth*3)
scalp_z=24+fall*(end-24)
_,sd,sw,sr=interp([(24,0,-8,4,7),(33,0,-11,24,30),(45,0,-12,38,43),
                   (62,0,-12,44,46),(82,0,-16,45,48),(110,0,-22,41,46),
                   (161,0,-31,35,38)],scalp_z.ravel()).reshape(4,*scalp_z.shape)
net('Roots',np.stack([(-5+4*fall)+sw*np.sin(azimuth),sd+sr*np.cos(azimuth),scalp_z],axis=-1),root_tone)
# Flattened tapered locks with a changing section and separate flyaways.
def lock(q,width,k):
    t=np.linspace(0,1,len(q))
    u=np.gradient(q,axis=0);u/=np.linalg.norm(u,axis=1)[:,None]
    axis=np.cross(u,[0,1,0]);axis/=np.maximum(1e-5,np.linalg.norm(axis,axis=1))[:,None]
    b=np.cross(axis,u)
    r=width*(.45+.64*np.sin(pi*t**.72))*(1-.98*t**3)
    a=np.arange(12)*pi/6
    p=q[:,None,:]+r[:,None,None]*(axis[:,None,:]*np.cos(a)[None,:,None]+.51*b[:,None,:]*np.sin(a)[None,:,None])
    net('Lock',p,[low,hair,hair,hair,sun,hair,hair][k%7])
    for j in [0,2,3,5,8,10]:
        tube('Streak' if j==3 else 'Strand',p[:,j]+axis*(.26*np.sin(7*t+j))[:,None],
             (.18 if j!=3 else .35)*(1-.9*t*t),low if j%2==0 else sun,5)
part='mane'
t=np.linspace(0,1,43)
for k,a in enumerate(np.linspace(.94,2*pi-.94,62)):
    side=1 if a<pi else -1
    length=rng.uniform(82,135)-68*cos(a)+side*8
    phase=rng.random()*5
    width=34+25*np.sin(pi*t*.72)+6*np.sin(6*t+phase)
    q=np.c_[width*sin(a)+side*10*t**5+4*np.sin(7*t+phase)*t,
            -9+width*cos(a)-18*t-25*t**3+4*np.cos(6*t+phase),
            40+length*t-rng.uniform(7,17)*t**8]
    lock(q,rng.uniform(4,9),k)

def sweep(guide,width,k):
    rows=[(i/(len(guide)-1),*point) for i,point in enumerate(guide)]
    lock(interp(rows,t).T,width,k)

part='mane'
for k,a in enumerate(np.linspace(1.6,4.72,27)):
    side=sin(a)
    rear=cos(a)
    sweep([(6*side-4,-15+9*rear,24+rng.uniform(-3,5)),
           (23*side,-12+29*rear,31+rng.uniform(-4,7)),
           (37*side,-17+41*rear,52+rng.uniform(-6,8)),
           (46*side,-22+46*rear,84+rng.uniform(-9,11)),
           (53*side+3,-26+55*rear,127+rng.uniform(-15,24))],rng.uniform(3.1,5.8),k)

part='head'
for s,count in [(-1,17),(1,14)]:
    for k in range(count):
        layer=k/(count-1)
        root=33+37*layer+rng.uniform(-5,5)
        end=root+23+29*layer+rng.uniform(-10,12)+(10 if s<0 else -3)
        spread=72+rng.uniform(-10,13)-11*layer
        flick=rng.uniform(-16,8)
        d=34-29*layer+rng.uniform(-10,7)
        sweep([(s*(5+22*layer),d-14,root),
               (s*(30+9*layer),d+8,root-10+rng.uniform(-7,4)),
               (s*(47+8*layer),d+2,root+12+17*layer),
               (s*(spread-9),d-15,end-flick),
               (s*spread,d-27,end)],rng.uniform(3.6,7.5),k)

# The deep left sweep sits in front of the temple. Short copper kicks break the crown on the right.
for k in range(15):
    offset=k-7
    sweep([(16+offset*.72,12+offset,54+offset*.8),
           (11+offset*.57,29+offset*.6,27+offset*.84),
           (-15+offset*.62,45+offset*.8,27+offset*.73),
           (-34+offset*.39,48+offset*.6,51+offset*.45),
           (-53-offset*.94,28+offset*.82,83+offset*2.1)],rng.uniform(3.4,6.1),k)
for k in range(7):
    sweep([(-4+2*k,-12+2*k,35+k),(8+2*k,1+3*k,19+k),
           (31+3*k,6+2*k,32+k),(50+3*k,-12+k,38+k),(59+3*k,-22+k,27+3*k)],
          rng.uniform(3,5),k)
for k in range(13):
    s=-1 if k<8 else 1
    layer=k%8
    sweep([(-5+1.6*k,-10-k*.6,24+layer*.5),
           (s*(15+1.4*layer),-18+1.1*k,22+layer*.6),
           (s*(36+layer),-31+1.5*k,36+layer*1.2),
           (s*(58+1.2*layer),-33+2.1*k,48+layer*2),
           (s*(68+layer),-38+1.9*k,42+layer*2.3)],rng.uniform(2.0,4.0),k)
for k,x in enumerate(np.linspace(-34,32,23)):
    fall_tip=58+.14*abs(x)+rng.uniform(-4,4)
    sweep([(-3+.24*x,13+.06*x,31+rng.uniform(-2,3)),
           (.53*x,27-.17*abs(x),38+rng.uniform(-3,3)),
           (.83*x,40-.2*abs(x),46+rng.uniform(-3,4)),
           (x,45-.47*abs(x),fall_tip)],rng.uniform(1.7,3.45),k)

draft=json.loads((out.parent/'pattern/uniform.json').read_text())
def profile(name,s=1):
    cut=draft['cuts'][name];pieces=cut['names']
    if name in ('Flames','Denim'):pieces=pieces[:2] if s<0 else pieces[2:]
    rows=[]
    for i,(x,d,ratio,k) in enumerate(cut['profile']):
        verts=[draft['pattern']['panels'][n]['vertices'][-2-i] for n in pieces]
        w=sum(q[0] for q in verts)/(.21*k)
        rows.append([cut['hem']-verts[0][1]/.21,s*x,d,w,w*ratio])
    return cut,rows

def wrap(name,s=1):
    cut,rows=profile(name,s)
    n,h,tx,ty,m={'Hide':(504,224,12,351,hide),'Denim':(280,350,12 if s<0 else 306,592,denim),
                 'Flames':(220,200,540 if s<0 else 776,120,hide),'Tank':(184,100,540,350,white)}[name]
    start=340 if name=='Denim' else rows[0][0]
    z=np.linspace(start,cut['hem'],h)[:,None]
    a=np.arange(n)[None,:]*2*pi/n
    if name=='Hide':
        opening=.52+.1*np.exp(-((z-202)/28)**2)-.06*np.exp(-((z-267)/30)**2)
        a=opening+np.linspace(0,1,n)[None,:]*(2*pi-2*opening)
        z=z+11*np.maximum(0,np.cos(a))**2*np.exp(-((z-start)/24)**2)
    if name=='Tank':
        z=z+38*np.maximum(0,np.cos(a))**2*np.clip((238-z)/(238-start),0,1)
    x,d,w,r=interp(rows,np.maximum(z.ravel(),rows[0][0])).reshape(4,*z.shape)
    c=sp(np.cos(a),cut['power']);u=sp(np.sin(a),cut['power'])
    f=.64*np.sin(9*a+.03*z)+.58*np.sin(6*a-.052*z)+.6*np.sin(4*c+.12*z+2*u)
    if name=='Denim':
        f+=np.clip((z-494)/120,0,1)*np.clip((685-z)/26,0,1)*(2.7*np.sin(.14*z+3*c+2*np.cos(4*a+s))+1.6*np.sin(.22*z+4*u+s))
    if name=='Tank':f+=1.36*np.sin(.31*z+3*c+2*u)
    if name=='Flames':f+=2.4*np.sin(.19*z+3*c+1.8*u)
    X=x+(w+f)*u;D=d+(r+f)*c;Z=z+0*c+f*.28
    rgb=pigment(m)*(1+.09*f[...,None])
    if name=='Hide':
        rgb=blend(rgb,pigment(bone),(Z>284)&(c<-.18)&(Z<306)&((np.floor(X/12)+np.floor(Z/11))%2==0))
        # The crossed pistons wrap around the back panel as printed artwork.
        for side in (-1,1):
            dx=X-side*35;dy=Z-208
            across=dx*.72+side*dy*.69
            down=-side*dx*.69+dy*.72
            piston=((abs(across)<15)&(abs(down)<10))|((abs(across)<3.8)&(down>5)&(down<77))|((abs(across)<7)&(abs(down-76)<6))
            recess=((abs(across)<6)&(abs(down)<3.1))|((abs(across)<2.5)&(abs(down-76)<2.5))
            rgb=blend(rgb,pigment(bone),piston&~recess&(c<-.18))
        for side in (-1,1):
            edge=0 if side==1 else -1
            hem=np.c_[X[:,edge],D[:,edge]+1.1,Z[:,edge]]
            tube('Zip',hem[74::4],1.05,metal)
            values=np.linspace(163,248,45)
            width=np.interp(values,[163,177,189,197,208,227,248],[2,27,20,9,39,24,2])
            row=np.clip(np.searchsorted(z[:,0],values),0,h-1)
            cols=(np.linspace(0,1,16)[None,:]*width[:,None]).astype('i')
            ix=cols if side>0 else -1-cols
            dr=1.5+1.2*np.sin(np.linspace(0,pi,16))[None,:]*np.sin(np.linspace(0,pi,45))[:,None]
            lapel=np.stack([X[row[:,None],ix],D[row[:,None],ix]+dr,Z[row[:,None],ix]],axis=-1)
            net('Lapel',lapel,hide,False)
            tube('Lapel seam',lapel[::2,-1]+[0,.34,0],.6,seam,6)
            for pt in lapel[[9,17,25],-4]:ball('Snap',pt+[0,1.4,0],(2,1.8,2),metal,10)
    if name=='Flames':
        wave=5*a+.85*np.sin(.098*z+2*a)
        flame=z-274+30*np.cos(wave)+6*np.sin(3*wave)
        rgb=blend(rgb,pigment(fire),flame>0)
        rgb=blend(rgb,pigment(sun),(flame>12)&(flame<19))
        rgb=blend(rgb,pigment(fire),Z>305)
    if name=='Denim':
        _,yoke=profile('Yoke')
        _,yd,yw,yr=interp(yoke,np.clip(z[:,0],yoke[0][0],yoke[-1][0]))[:,:,None]
        rise=np.clip((451-z)/36,0,1)
        rise=rise**2*(3-2*rise)
        X=(1-rise)*X+rise*s*(yw+f)*np.maximum(s*u,0)
        D=(1-rise)*D+rise*(yd+(yr+f)*c)
        Z=z+f*.28*(1-rise)
        rgb=blend(rgb,pigment(bone),(s*u>.956)&(Z>425)&((np.floor(D/11)+np.floor(Z/11))%2==0))
        fly=abs(X-(11-9*np.clip((Z-389)/26,0,1)**2))
        pocket=abs(Z-(367+29*np.exp(-(abs(X)/38)**2)))
        pocket_offset=abs(X)-46+.13*(Z-401)
        pocket_outline=18-8*np.clip((Z-415)/13,0,1)
        pocket_top=abs(Z-(386-.17*pocket_offset))<.7
        pocket_bottom=abs(Z-(430-.7*abs(pocket_offset)))<.7
        pocket_side=(abs(abs(pocket_offset)-pocket_outline)<.7)&(Z>386-.17*pocket_offset)&(Z<430-.7*abs(pocket_offset))
        rear_pocket=(pocket_top&(abs(pocket_offset)<18))|(pocket_bottom&(abs(pocket_offset)<15))|pocket_side
        thread=(c>0)&((fly<.83)&(Z>357)&(Z<414)|(pocket<.72)&(abs(X)>36)&(abs(X)<77)&(Z<401))
        thread|=(c<0)&rear_pocket&(s*u>.22)
        rgb=blend(rgb,pigment(seam),thread)
        for y,rx,rz in [(548+s*3,24,22)]+([(464,15,6)] if s==1 else []):
            tear=((X-x)/rx)**2+((Z-y)/rz)**2+.08*np.sin(1.3*X)+.06*np.sin(.8*Z)
            rgb=blend(rgb,pigment(bone),(tear<1.27)&(c>0))
            rgb=blend(rgb,pigment(skin)*(.74+.2*np.cos((Z-y)/rz*2))[...,None],(tear<1)&(c>0))
            for j in range(-3,4):
                row=np.argmin(abs(z[:,0]-y-j*rz*.25))
                ix=np.flatnonzero((tear[row]<1.5)&(c[0]>0))
                ix=ix[np.argsort(X[row,ix])]
                tube('Weft',np.c_[X[row,ix],D[row,ix]+1,Z[row,ix]+np.sin(np.linspace(0,pi,len(ix)))*(2+j*.5)],.55,bone,5)
        weave=.035*np.sin(Z*7.1+D*8.5)+.045*np.sin(X*5.4-Z*7.4)
        rgb*=1.+(weave+.055*rng.standard_normal(X.shape))[...,None]
    elif name=='Tank':
        rgb*=1.+(.044*np.sin(Z*8.9)+.028*np.cos(X*11.4))[...,None]
        neckline=np.c_[X[0],D[0]+.5,Z[0]]
        tube('Tank binding',np.vstack([neckline,neckline[0]])[::2],1.25,white,7)
    else:
        scuff=np.maximum(0,.065*np.cos(.53*Z+1.72*X)*np.sin(.95*D)+.042*rng.standard_normal(X.shape))
        rgb+=scuff[...,None]*pigment(seam)
    ob=net(name,np.stack([X,D,Z],-1),m,name!='Hide')
    paint(ob,np.maximum(rgb,0),tx,ty)
part='body'
loft('Midriff',[(113,0,-1,21,29),(141,0,-4,23,28),(158,0,-2,25,30),
                (184,0,-1,49,44),(222,0,3,61,61),(274,0,0,53,48),(301,0,0,52,44),(349,0,-1,63,50)],skin)
part='uniform'
ball('Navel',(0,46,325),(2,1.5,4),umber)
for name in ['Tank','Hide']:wrap(name)
for z in (194,202,212):
    tube('Chain',[(i,68-.012*i*i,z-.017*i*i) for i in range(-44,45,2)],1.3,brass if z==202 else black)
ball('Medal',(0,70,212),(6,3,7),metal)
for s in [-1,1]:
    for i in range(6):ball('Rivet',(s*(48+8*i),18,172+i*2),(3,3,3),metal,12)
loft('Belt',[(335,0,0,66,54),(356,0,-1,71,56)],hide,.85)
box('Buckle',(0,58,346),(30,7,23),metal,3)
box('Inset',(0,62,346),(21,4,14),sole,2)
for s in [-1,1]:
    part='uniform'
    u=np.linspace(0,1,23 if s<0 else 17)
    chain=np.c_[s*(32+54*u),54-40*u**2,355+(102 if s<0 else 70)*u-17*u**4]
    direction=np.gradient(chain,axis=0)
    direction/=np.linalg.norm(direction,axis=1)[:,None]
    turn=np.linspace(0,2*pi,15)[:,None]
    for i,(p,tangent) in enumerate(zip(chain,direction)):
        across=np.cross(tangent,[0,1,0])
        across/=np.linalg.norm(across)
        across=across*.72+np.cross(tangent,across)*(.7 if i%2 else -.7)
        loop=p+3.55*np.cos(turn)*tangent+2.5*np.sin(turn)*across
        tube('Link',loop,.83,metal,6)
    part='legs';wrap('Denim',s)
    part='arm';wrap('Flames',s)
    loft('Forearm',[(311,s*103,4,20,22),(335,s*107,7,21,23),(366,s*111,13,17,19),(414,s*118,21,13,16),(446,s*119,25,13,16)],skin)
    for y in (309,324):
        loft('Turnback',[(y-8,s*104,3,25,32),(y,s*104,3,29,35),(y+9,s*104,3,24,31)],fire,.9,1.6)
    for y in (407,422):
        loft('Wristband',[(y-7,s*118,21,17,20),(y+6,s*118,21,17,20)],sole)
        for i in range(10):
            a=i*pi/5
            ball('Spike',(s*118+17*sin(a),21+20*cos(a),y),(2.6,2.6,2.6),metal,10)
    part='hands'
    loft('Palm',[(425,s*119,22,12,15),(450,s*118,25,15,21),(466,s*117,25,13,21),(474,s*116,25,10,17)],skin)
    for k,(n,d,l) in enumerate(zip(['index','middle','ring','little'],[41,30,19,9],[32,38,36,29])):
        tube(n,[(s*(113+3*k+4*sin(t*3)-12*t*t),d-4*t,463+l*t) for t in np.linspace(0,1,10)],np.linspace(6,4,10),skin,10)
    tube('thumb',[(s*x,d,y) for x,d,y in [(111,34,441),(103,41,453),(101,43,467),(102,44,476)]],[9,8,6,4],skin,10)
    part='boots'
    loft('Engineer',[(676,s*94,-5,35,40),(703,s*94,-5,34,39),(753,s*94,-6,24,33),(795,s*94,2,26,40),(818,s*98,20,30,64),(834,s*101,26,33,72),(846,s*101,26,34,72)],fire,.76,1.1)
    loft('Boot welt',[(675,s*94,-5,37,41),(679,s*94,-5,38,42),(685,s*94,-5,35,40)],fire,.78)
    loft('Tread',[(839,s*101,26,34,73),(848,s*101,26,36,75),(860,s*101,26,35,73)],sole,.73)
    for y,w,r,d in [(700,36,41,-4),(752,27,35,-5),(790,29,42,1)]:
        loft('Strap',[(y-6,s*94,d,w,r),(y+7,s*94,d,w,r)],hide,.78)
        box('Buckle',(s*101,d+r,y),(24,7,18),metal,2)
        box('Tongue',(s*101,d+r+4,y),(14,5,10),sole,1)
exec((src/'studio.py').read_text())

