"""RF009A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF009A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,871])*[.00204,-.00204,-.00204]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,871])*[.00204,-.00204,-.00204])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00204
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00204;mod.segments=3;mod.harden_normals=True;return o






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

part='head'
skin=mat('Umber','ba7850',.55);lip=mat('Rose','733d38');dark=mat('Roots','181216',.51);hair=mat('Braid','241a1d',.44);shine=mat('Ribbons','39272a',.45)
glint=mat('Pearl','eee9e1');iris=mat('Iris','241611',.21)
shell=mat('Enamel','e8dcc7',.38);trim=mat('Pressed','c2ad92')
gold=mat('Hoops','f4b550',.26,.84);brass=mat('Nickel','cba877',.35,.7);rubber=mat('Sole','231e1d')
navy=mat('Nomex','38344e',.78);facing=mat('Cuff','28253a');seam=mat('Seam','514c61')
tape=mat('Tape','c2bbb8',.35,.24);yellow=mat('Insulation','ebb72b',.58);ochre=mat('Glove seam','be7919')
web=mat('Webbing','755036');edge=mat('Selvedge','b58756');liner=mat('Loop','51321e')
boot=mat('Leather','4c352c');thread=mat('Laces','c89047')
loft('Neck',[(97,0,-1,23,29),(120,0,-5,24,26),(138,0,-3,24,26),(157,0,0,31,32),(181,0,2,39,39)],skin)
# Chin, cheek and hairline, measured at the same heights in the two profiles.
z=np.linspace(28,123,202);a=np.arange(380)[None,:]*2*pi/380
x,d,w,r=interp([(28,0,-7,15,26),(43,0,-9,33,43),(61,0,-7,36,49),(76,0,-7,34,48),(85,0,-6,34,50),(97,0,-2,31,48),(109,0,6,27,42),(117,0,19,21,30),(123,0,35,5,12)],z)[:,:,None]
X=w*sp(np.sin(a),.91);Z=z[:,None]+0*a;D=d+r*sp(np.cos(a),.9)
def g(x,y,s,t):return np.exp(-((abs(X)-x)/s)**2-((Z-y)/t)**2)
D+=np.maximum(0,np.cos(a))*(8.9*g(0,84,5,5)+4*g(0,77,3.5,10)+3.8*g(6,86,3,3)-3.4*g(15,75,9,5)+2.3*g(15,65,11,4)+3*g(23,84,10,8)-1.4*g(22,99,9,9)+2.4*g(0,98,11,2.4)+2.7*g(0,102,10,2.4)-1.5*g(0,107,9,2.7)+1.2*g(0,115,13,5))
head=net('Portrait',np.stack([X,D,Z],-1),skin)
mix=np.clip((np.cos(a)-.32)*3.6,0,1)*np.clip((Z-45)/11,0,1)*np.clip((123-Z)/6,0,1)
paint(head,blend(pigment(skin),sample(279+X,Z),mix),14,122)
def front(x,z):return D[np.argmin(abs(Z[:,0]-z)),np.argmin(abs(X[np.argmin(abs(Z[:,0]-z)),:95]-abs(x)))]
for s in (-1,1):
    ball('Ear',(s*33,-2,96),(6,8,11),skin)
    ball('Concha',(s*38,-2,95),(1.8,5,7),lip)
    t=np.linspace(0,2*pi,42)
    tube('Hoop',np.c_[s*(34+6.1*np.cos(t)),4+2.4*np.cos(t),116+9.6*np.sin(t)],1,gold)
    ball('Stud',(s*34,4,106),(2,2,2),gold,14)
    x=s*15.5
    ball('Iris',(x,front(x,75)-.45,75),(2.65,1.32,2.38),iris)
    ball('Catchlight',(x-.6,front(x,75)+.91,74.25),(.47,.26,.45),glint,10)
    t=np.linspace(0,1,26)
    for n,xx,zz,th in [('Lash',8+15*t,75-2.5*np.sin(t*pi)-t,.48),('Brow',5+20*t,65-2.8*np.sin(t*pi)+.35*t,.99)]:
        tube(n,np.c_[s*xx,[front(x,y)+.15 for x,y in zip(xx,zz)],zz],th*(np.sin(t*pi)**.5+.09),dark)
    for j in range(8):
        t=np.linspace(0,1,36)
        tube('Sweep',np.c_[s*(12+j*2+(24-j*2)*np.sin(pi*t*.85)),36+.85*j-85*t,43+j+61*t+2*np.sin(j+t*6)],3.3,dark if j%2 else hair)
loft('Nape',[(44,0,-13,21,28),(71,0,-23,37,29),(99,0,-34,34,28),(125,0,-39,22,21),(144,0,-44,12,17)],dark)
# Pressed helmet with upturned front and lightning badge
a=np.arange(98)[None,:]*pi/49;t=np.linspace(.01,pi/2,44)[:,None]
p=np.stack([49*np.sin(a)*np.sin(t),-7+62*np.cos(a)*np.sin(t),11+(57-20*np.cos(a))*(1-np.cos(t))-9*np.sin(2*t)*np.maximum(0,-np.cos(a))],-1)
net('Shell',p,shell)
for j in [-3,3]:tube('Rib',np.vstack([p[::-1,j],p[1:,49-j]]),3.2,shell)
t=np.linspace(0,1,12)[:,None]
rim=p[-1:]+np.stack([t*8*np.sin(a),t*(8+17*np.maximum(0,np.cos(a))**4)*np.cos(a),4*t-5*t*np.cos(a)],-1)
o=net('Rim',np.concatenate([rim,rim[:,:1]],1),shell,False);o.modifiers.new('Rim depth','SOLIDIFY').thickness=.005
tube('Lip',rim[-1],1.8,trim)
for k in range(12):ball('Lug',p[-4,(8*k+4)%98],(2.7,2.5,4.4),shell,12)
bolt=[(1,19),(6,19),(1,27),(8,27),(-3,42),(0,31),(-6,31)]
pts=[(x,-5+62*math.sqrt(1-((48-z)/37)**2),z) for x,z in bolt]
mesh('Bolt',pts,[tuple(range(7))],yellow);tube('Outline',pts+[pts[0]],.73,liner,6)
part='plait'
for k in range(3):
    t=np.linspace(0,1,224);a=t*12*pi+k*2*pi/3
    r=12-7*t
    q=np.c_[r*np.sin(a),-54-43*np.sin(t*pi*.74)-16*t+r*.7*np.sin(2*a),103+235*t]
    tube('Braid',q,12.4-7.6*t,[hair,dark,hair][k],12)
    for j in range(8):
        phi=a+j*pi/4
        tube('Strand',q+(12.4-7.6*t)[:,None]*np.c_[np.sin(phi),np.cos(phi),.31*np.cos(phi)],.48,shine if j%3 else dark,5)
loft('Tie',[(332,0,-104,10,11),(340,0,-104,10,10)],rubber)
loft('Tassel',[(339,0,-104,7,8),(365,1,-105,12,11),(389,1,-104,3,3)],hair,.93,1)


# Cut widths are developed circumferences. Evaluate the same surface for straps and pocket edges.
pattern=json.loads((out.parent/'pattern/uniform.json').read_text())
def cut(name,s=1):
    data=pattern['cuts'][name];pieces=data['names']
    if name in ('Sleeve','Trouser'):pieces=pieces[:2] if s<0 else pieces[2:]
    rows=[]
    for i,(x,d,ratio,k) in enumerate(data['profile']):
        verts=[pattern['pattern']['panels'][n]['vertices'][-2-i] for n in pieces]
        w=sum(q[0] for q in verts)/(.204*k)
        rows.append([data['hem']-verts[0][1]/.204,s*x,d,w,w*ratio])
    n,h,tx,ty={'Jacket':(396,206,14,346),'Seat':(394,141,14,570),'Sleeve':(212,212,433 if s<0 else 665,126),'Trouser':(260,366,440 if s<0 else 717,360)}[name]
    z=np.linspace(rows[0][0],data['hem'],h)
    x,d,w,r=interp(rows,z)[:,:,None];a=np.arange(n)[None,:]*2*pi/n
    c=sp(np.cos(a),data['power']);u=sp(np.sin(a),data['power']);z=z[:,None]
    f=.69*np.sin(12*a+.019*z)+.61*np.sin(8*a-.034*z)+.7*np.sin(3*c+.14*z+2*u)
    if name=='Trouser':
        f+=np.clip((z-516)/80,0,1)*(1.9*np.sin(.148*z+5*c+1.4*np.cos(3*a+s))+1.36*np.sin(.208*z+6*u+s))
    if name=='Sleeve':
        f+=np.clip((z-232)/74,0,1)*(1.93*np.cos(.195*z+3*c+s)+1.24*np.sin(.278*z+4*u))
    if name=='Jacket':f+=1.58*np.sin(6*c+.17*z)*np.clip((z-245)/64,0,1)
    X=x+(w+f)*u;D=d+(r+f)*c;Z=z+.48*f
    if name=='Sleeve':Z-=7*s*u*np.clip((362-z)/42,0,1)
    if name=='Seat':Z-=15*np.clip((z-431)/45,0,1)*abs(u)
    if name=='Trouser':Z-=4*s*u
    p=np.stack([X,D,Z],-1)
    o=net(name,p,navy)
    band=(abs(z-263)<10.5 if name=='Sleeve' else abs(z-695)<11 if name=='Trouser' else np.zeros_like(z,bool))
    if np.any(band):
        o.data.materials.append(tape)
        o.data.polygons.foreach_set('material_index',np.r_[np.repeat(band[:-1],n),[0,0]].astype('i'))
    base=blend(pigment(navy),pigment(tape),band.astype(float))
    photo=blend(sample(280+X,Z),sample(1500-X,Z),.5-c*3)
    detail=photo.mean(-1);detail-=sum(np.roll(detail,j,axis=0) for j in range(-4,5))/9
    color=base*(1+np.clip(detail*2,-.21,.25)+rand.normal(0,.062,Z.shape))[...,None]
    paint(o,color,tx,ty)
    tube('Hem',p[-1],1.5,facing)
    if name=='Trouser':tube('Fell',p[:,n//4 if s>0 else 3*n//4],1.5,seam)
    return p
def strap(name,path,width=21):
    pts=np.asarray(path,float);n=len(path)
    q=interp([[i,*v] for i,v in enumerate(pts)],np.linspace(0,n-1,n*6)).T
    diff=np.gradient(q,axis=0)
    axis=np.c_[diff[:,2],np.zeros(len(q)),-diff[:,0]]
    if name=="Harness":axis=np.c_[np.ones(len(q)),np.zeros((len(q),2))]
    axis*=width*.5/np.maximum(.0001,np.linalg.norm(axis,axis=1))[:,None]
    obj=net(name,np.stack([q-axis,q,q+axis],1),web,False)
    obj.modifiers.new('Leather','SOLIDIFY').thickness=.008
    for sign in (-1,1):tube('Selvedge',q+axis*sign,1.26,edge)
def buckle(x,d,z,w,h,sign=1):
    p=[(x+i*w/2,d,z+j*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]]
    tube('Buckle',p,2.6,brass)
    tube('Clasp',[(x,d,z-h/2),(x,d+sign*2,z+h/2)],1.6,brass)
part='uniform'
jacket=cut('Jacket');cut('Seat')
tube('Placket',jacket[:,0]+[0,1,0],2.7,facing)
for z in [197,219,268,301]:ball('Stud',jacket[z-140,0]+[0,2,0],(2.3,1.4,2.3),brass,12)
loft('Neckline',[(130,0,-4,23,28),(143,0,3,23,37),(151,0,15,21,36),(163,0,26,16,31),(178,0,43,8,20),(190,0,57,1,9)],skin)
loft('Belt',[(328,0,-3,75,68),(334,0,-3,77,70),(353,0,-4,78,71),(358,0,-4,77,69)],web,.89)
for z in [330,356]:
    a=np.linspace(0,2*pi,90)
    tube('Belt edge',np.c_[78*sp(np.sin(a),.89),-3+71*sp(np.cos(a),.89),z+0*a],1.7,edge)
buckle(3,71,342,33,30)
strap('Chest strap',[(-51,74,240),(-27,87,240),(0,90,240),(27,87,240),(51,74,240)],18)
buckle(4,95,240,24,24)
for s in (-1,1):
    part='uniform'
    grid=np.array([[[s*8,64,179],[s*26,43,139],[s*27,-17,136]],[[s*27,68,166],[s*34,37,145],[s*36,-15,144]],[[s*48,58,181],[s*42,38,158],[s*42,-23,155]]])
    o=net('Collar',grid,facing,False);o.modifiers.new('Collar fold','SOLIDIFY').thickness=.006
    box('Pocket',(s*46,55,255),(49,12,65),navy,6,s*.4)
    box('Flap',(s*48,63,235),(47,9,16),facing,2,s*.4)
    strap('Harness',[(s*x,d,z) for x,d,z in [(57,52,345),(50,72,298),(47,78,266),(48,78,232),(50,65,201),(53,46,168),(54,15,155),(53,-20,154),(43,-60,165),(25,-73,196),(0,-86,233),(-23,-74,275),(-53,-53,342)]])
    for z,d,x in [(215,79,50),(316,72,55),(366,59,58)]:buckle(s*x,d,z,26,20)
    box('Belt keeper',(s*56,56,342),(21,8,38),web,1,s*.39)
    box('Rear utility',(s*46,-71,408),(53,11,65),navy,5,-s*.39)
    t=np.linspace(0,2*pi,36)
    tube('D ring',np.c_[s*(94+8*np.sin(t)),35+7*np.cos(t),411+19*np.cos(t)],2.8,brass)
    tube('Lanyard',[(s*75,26,340),(s*87,25,372),(s*93,41,394)],5,liner)
    part='legs';leg=cut('Trouser',s)
    strap('Hip strap',[(s*57,55,356),(s*64,64,391),(s*78,59,424),(s*98,25,458)])
    a=np.linspace(0,2*pi,94)
    for dz in [-11,0,11]:
        x=52+49*sp(np.sin(a),.86)
        q=np.c_[s*x,68*sp(np.cos(a),.86),497-.61*(x-4)+dz]
        if dz: tube('Thigh edge',q,1.9,edge)
        else:
            band=net('Thigh strap',np.stack([q-[0,0,11],q+[0,0,11]]),web,False)
            band.modifiers.new('Webbing','SOLIDIFY').thickness=.007
    buckle(s*58,70,464,25,24)
    box('Bellows',(s*93,16,526),(30,72,87),navy,7,s*.37)
    box('Lid',(s*99,19,492),(26,73,25),facing,5,s*.37)
    part='arm';cut('Sleeve',s)
    loft('Gauntlet',[(368,s*146,18,25,30),(378,s*147,19,25,29),(397,s*153,24,21,25),(416,s*158,27,16,21),(423,s*159,29,18,23),(436,s*161,32,14,19)],yellow,.84,1.32)
    loft('Rim binding',[(368,s*146,18,27,31),(374,s*147,19,27,31),(378,s*148,20,25,28)],ochre)
    part='hands'
    loft('Palm',[(420,s*158,28,14,20),(441,s*162,32,17,24),(459,s*165,35,16,25),(468,s*165,36,14,23)],yellow,.84,.64)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,18)
        q=np.c_[s*(160+4*k+4*t-14*t*t),53-12*k-5*t,460+[41,49,45,35][k]*t]
        tube(n,q,6.75-1.95*t**4,yellow,10)
        tube(n,q+[s*5.6,0,0],.64,ochre,5)
    tube('thumb',[(s*x,d,z) for x,d,z in [(152,44,432),(149,55,443),(144,59,462),(142,57,476)]],[9,9,7,5.6],yellow,10)


    part='boots'
    loft('Quarter',[(744,s*87,-10,25,27),(756,s*87,-10,28,31),(780,s*89,-10,23,29),(808,s*91,-8,23,32),(830,s*92,1,26,41),(852,s*92,5,27,42)],boot,.8,1.15)
    loft('Padded collar',[(749,s*87,-10,27,29),(755,s*87,-10,29,32),(764,s*88,-10,27,31)],liner,.82)
    for label,m,pairs in [('Vamp',boot,[(798,19,16,10),(817,25,26,29),(828,31,31,53),(848,30,32,56),(854,30,32,56)]),('Welt',edge,[(850,24,32,61),(855,24,33,63)]),('Lugs',rubber,[(854,24,33,63),(865,24,33,63),(871,24,32,62)])]:
        loft(label,[(y,s*(91+.14*d),d,w,r) for y,d,w,r in pairs],m,.69)
    loft('Boot tongue',[(750,s*88,14,18,6),(770,s*90,14,18,7),(790,s*92,24,17,10),(807,s*94,37,19,11),(827,s*95,51,21,15)],boot,.78)
    for side in [-1,1]:
        tube('Facing',[(s*(88+1.35*k)+side*16,16+3*k+.52*k*k,760+9*k) for k in range(7)],4,liner)
    for k in range(7):
        z=760+9*k;d=21+3*k+.52*k*k;x=s*(88+1.35*k)
        for j in [-1,1]:
            ball('Eyelet',(x+16*j,d,z),(3,2.6,3),brass,12)
            tube('Lacing',[(x+16*j,d,z),(x,d+9,z+5),(x-15*j,d+5+k,z+9)],1.44,thread,6)
    for d in range(-27,80,15):
        box('Tread',(s*95,d,865),(65,7,9),rubber,2)
exec((src/'studio.py').read_text())



