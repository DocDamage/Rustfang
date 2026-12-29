"""RF008A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF008A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,860])*[.00213,-.00213,-.00213]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,860])*[.00213,-.00213,-.00213])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00213
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00213;mod.segments=3;mod.harden_normals=True;return o






import json
src=Path(__file__).parent
rand=np.random.default_rng(8001)
skin=mat('Sienna','b3704b',.51)
umber=mat('Burnt','713d26');ash=mat('Black curls','1b1410',.48);light=mat('Chestnut','39251a',.47)
navy=mat('Charcoal','29252b');gold=mat('Brass','c09960',.39,.72)
cap=mat('Faded drill','514945');stone=mat('Crown','9c8971');red=mat('Brick','943a30');piping=mat('Edge','baa487')
cotton=mat('Lemon','f3dc20',.74);silver=mat('Glass beads','b6b1a9',.35,.27)
khaki=mat('Olive','504c37');stitch=mat('Thread','867758');fold=mat('Facing','39382b')
glove=mat('Gloves','332c29');suede=mat('Reinforcement','554840');sole=mat('Sole','241e1a')
boot=mat('Boots','815231');choc=mat('Oiled','50321e');lace=mat('Hemp','c99660')
sock=mat('Rib','e1d9ce')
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
loft('Neck',[(86,0,-6,27,32),(116,0,-7,29,34),(136,0,-6,28,32),(154,0,0,33,36),(180,0,0,52,47)],skin,.87)
# Raised chin. Horizontal cross sections from the cap band to the angle of the jaw.
z=np.linspace(22,121,214)
x,d,w,r=interp([(22,0,-10,16,26),(36,0,-8,35,47),(50,0,-6,39,54),(63,0,-4,38,53),(76,0,-2,39,55),(89,0,-1,37,55),(102,0,4,34,52),(110,0,12,30,43),(116,0,29,22,28),(121,0,43,6,8)],z)[:,:,None]
a=np.arange(392)[None,:]*2*pi/392
X=w*sp(np.sin(a),.9);Z=z[:,None]+0*a;D=d+r*sp(np.cos(a),.92)
def g(x,y,w,h):return np.exp(-((abs(X)-x)/w)**2-((Z-y)/h)**2)
D+=np.maximum(np.cos(a),0)*(7.2*g(0,75,7,6)+6*g(0,68,4,11)+4*g(7,77,4,3)+4*g(16,55,14,4)-3.7*g(16,64,10,5)+3*g(24,74,11,8)-2*g(26,90,10,9)+3*g(0,90,16,9)+2*g(0,94,12,2)-2*g(0,99,13,3)+1*g(0,108,14,7))
head=net('Portrait',np.stack([X,D,Z],-1),skin)
px=271.8-abs(X)*1.08+.02*(Z-65)
rgb=sample(px,Z+.027*X)
fade=np.clip((np.cos(a)-.49)*2.7,0,1)*np.clip((Z-36)/9,0,1)*np.clip((115-Z)/8,0,1)
paint(head,blend(pigment(skin),rgb,fade),12,120)
def front(x,z):
    row=np.argmin(abs(Z[:,0]-z));idx=np.argmin(abs(X[row,:98]-abs(x)))
    return D[row,idx]
iris=mat('Iris','2c1b14',.19)
for s in (-1,1):
    ball('Ear',(s*38,-4,88),(9,10,12),skin)
    ball('Concha',(s*44,-1,88),(3,7,8),umber)
    t=np.linspace(-1.1,3.9,32)
    tube('Helix',np.c_[s*(44+np.sin(t)),7*np.cos(t)-2,87-10*np.sin(t)],1.7,skin)
    xx=s*15.7;yy=64-s*.7
    ball('Iris',(xx,front(xx,yy),yy),(2.6,1.1,2.2),iris)
    ball('Catchlight',(xx-.65,front(xx,yy)+1.1,yy-.6),(.46,.26,.47),sock,10)
    t=np.linspace(0,1,20)
    def hairline(n,xx,zz,rad,m):
        tube(n,np.c_[s*xx,np.array([front(x,z) for x,z in zip(xx,zz)])+.5,zz],rad,m,7)
    hairline('Brow',4+25*t,54-2.4*np.sin(pi*t)+3*t,1.25*np.sin(t*pi)**.4+.12,ash)
    hairline('Moustache',.5+17*t,83+7*t**1.6,1.6-1.46*t**3,ash)
    for k in range(21):
        u=(k+t*3)/23
        hairline('Strand',.5+17*u,81+6*u**1.8+4*t,.24-.18*t,light if k%3 else ash)
loft('Nape',[(35,0,-16,34,39),(65,0,-24,42,36),(97,0,-36,40,28),(123,0,-40,24,20)],ash)
for k,a0 in enumerate(np.linspace(1.12,2*pi-1.12,52)):
    t=np.linspace(0,1,45);a=a0+.12*np.sin(t*pi*1.6+k);phase=t*(13+k%7)+1.6*k
    h=32+30*max(0,-cos(a0))+rand.uniform(-9,12)
    r=37+5*np.sin(phase)+4*np.sin(t*pi)
    q=np.c_[r*np.sin(a),-11+1.24*r*np.cos(a)+4*np.cos(phase),70+h*.83*t+4*np.sin(phase+.8)]
    tube('Curl',q,3.6-3*t**5,light if k%6==0 else ash,8)
    for j in range(2):tube('Strand',q+np.c_[3*np.sin(phase+j),3*np.cos(phase+j),2*np.sin(phase*2)],.33,light,5)
# Six-panel cap with sloping sweatband and a curved extended bill.
a=np.arange(120)[None,:]*pi/60;t=np.linspace(.01,pi/2,40)[:,None]
p=np.stack([48*np.sin(a)*np.sin(t),-10+65*np.cos(a)*np.sin(t),13+(57-23*np.cos(a))*(1-np.cos(t))-12*np.sin(2*t)*np.maximum(0,-np.cos(a))],-1)
o=net('Cap',p,cap);o.data.materials.append(stone)
for f in o.data.polygons:f.material_index=int(min(f.index%120,119-f.index%120)<20)
for i in range(0,120,20):tube('Felled seam',p[:,i],.82,piping)
tube('Band',p[-1],2,cap);ball('Button',(0,-10,13),(4,4,2),red)
x=np.linspace(-1,1,66)[None,:];t=np.linspace(0,1,17)[:,None]
p=np.stack([x*(41+4*t),16+31*(1-x*x)+t*(38-26*x*x),48+16*x*x-t*17],-1)
o=net('Visor',p,red,False);o.modifiers.new('Bill','SOLIDIFY').thickness=.006
tube('Bill rim',p[-1],1.65,red)
for i in [12,14]:tube('Bill thread',p[i]+[0,0,-.42],.3,piping,5)


draft=json.loads((out.parent/'pattern/uniform.json').read_text())
def garment(name,s=1):
    cut=draft['cuts'][name];pieces=cut['names']
    if name in ('Sleeve','Short'):pieces=pieces[:2] if s<0 else pieces[2:]
    rows=[]
    for i,(x,d,aspect,length) in enumerate(cut['profile']):
        coords=[draft['pattern']['panels'][k]['vertices'][-2-i] for k in pieces]
        w=sum(q[0] for q in coords)/(.213*length)
        rows.append([cut['hem']-coords[0][1]/.213,x*s,d,w,w*aspect])
    n,h,tx,ty={'Polo':(540,288,12,358),'Sleeve':(180,104,575,126 if s<0 else 245),'Seat':(360,86,12,662),'Short':(292,180,12 if s<0 else 320,767)}[name]
    z=np.linspace(rows[0][0],cut['hem'],h)
    x,d,w,r=interp(rows,z)[:,:,None]
    a=np.arange(n)[None,:]*2*pi/n;z=z[:,None];c=sp(np.cos(a),cut['power']);u=sp(np.sin(a),cut['power'])
    wrinkle=.91*np.sin(11*a+.044*z)+.74*np.cos(15*a-.036*z)+.83*np.sin(z*.127+c*4+s*u)
    if name=='Polo':
        wrinkle+=np.clip((z-294)/98,0,1)*(2.6*np.sin(z*.267+c*2+np.sin(5*a+z*.024))+1.44*np.cos(z*.52+u*4))
    if name=='Short':wrinkle+=1.5*np.sin(.073*z+7*a+s*2)+.86*np.cos(.14*z+3*c)
    if name=="Polo":r=r+np.clip((z-362)/37,0,1)*8;w=w+np.clip((z-362)/37,0,1)*5
    X=x+(w+wrinkle)*u;Z=z+.21*wrinkle+0*u;D=d+(r+wrinkle)*c
    if name=='Sleeve':Z+=np.clip((z-196)/72,0,1)*(6-11*s*u)
    if name=='Short':Z+=np.clip((z-510)/86,0,1)*(2-6*s*u)
    if name=='Seat':Z-=np.clip((z-450)/34,0,1)*18*abs(u)
    p=np.stack([X,D,Z],-1)
    polo=name in ('Polo','Sleeve');base=cotton if polo else khaki
    o=net(name,p,base)
    if name=='Polo':
        band=((abs(Z-298-8*u*u)<11.4)|(abs(Z-353-4*u*u)<11.6)|((Z<299)&(abs(abs(X)-51-5*np.cos((Z-145)/50))<10)))
    elif name=='Sleeve':band=(abs(z-248)<7)+np.zeros_like(c,dtype=bool)
    else:band=np.zeros_like(X,dtype=bool)
    if polo:
        o.data.materials.append(silver);o.data.materials.append(navy)
        idx=band[:-1].astype('i')
        if name=='Sleeve':idx[-7:]=2
        o.data.polygons.foreach_set('material_index',np.r_[idx.ravel(),[0,0]].astype('i'))
    color=blend(pigment(base),pigment(silver),band.astype(float))
    if name=='Sleeve':color[-8:]=pigment(navy)
    # Use local fabric detail without duplicating the photograph's large lighting gradients.
    photo=blend(sample(261+X,Z),sample(1507-X,Z),.5-c*3)
    detail=np.mean(photo,axis=-1)
    detail=detail-sum(np.roll(detail,j,axis=0) for j in range(-4,5))/9
    color=color*(1+np.clip(detail*1.7,-.24,.25)+rand.normal(0,.037,Z.shape))[...,None]
    paint(o,color,tx,ty)
    tube('Hem',p[-1],1.5,navy if name=='Sleeve' else base)
    if name=='Short':
        tube('Cuff seam',p[-14],1,fold)
        tube('Felled',p[:,n//4 if s>0 else 3*n//4],1.25,stitch)
    return p
part='uniform'
shirt=garment('Polo');seat=garment('Seat')
tube('Fly',seat[:,0]+[0,1,0],1.3,fold)
for s in [-1,1]:
    # Triangular fold-over collar and yellow tipping
    grid=np.array([[[s*3,65,168],[s*28,29,136],[s*23,-34,135],[0,-45,135]],[[s*19,67,152],[s*41,38,142],[s*29,-37,140],[0,-48,139]],[[s*46,68,174],[s*54,52,157],[s*38,-40,152],[0,-57,151]]])
    grid[:,0,1]+=3
    o=net('Collar',grid,navy,False);o.modifiers.new('Stand','SOLIDIFY').thickness=.006
    tube('Collar edge',grid[-1],1.12,cotton)
    box('Rear welt',(s*45,-65,449),(58,5,8),fold,2,-s*.34)
box('Placket',(0,61,192),(15,7,49),cotton,2)
for z in [180,198]:ball('Snap',(0,66,z),(2.5,2,2.5),navy)
patch=shirt[69:124,32:81]+[0,2,0]
net('Chest pocket',patch,cotton,False)
tube('Binding',np.vstack((patch[:,0],patch[-1,1:],patch[-2::-1,-1])),.93,stitch)
net('Reflector flap',patch[:19]+[0,2,0],silver,False)
ball('Press stud',patch[13,25]+[0,3,0],(2,1,2),gold)
for s in [-1,1]:
    part='legs'
    short=garment('Short',s)
    box('Gusset',(s*91,32,522),(34,69,94),khaki,6,s*.45)
    box('Cargo flap',(s*95,36,488),(35,71,31),fold,4,s*.45)
    ball('Cargo snap',(s*109,46,496),(3,3,3),gold)
    calf=loft('Calf',[(565,s*65,2,30,36),(599,s*68,1,26,31),(620,s*72,-4,25,29),(650,s*80,-13,30,36),(674,s*83,-16,29,35),(709,s*87,-17,21,26),(762,s*93,-18,17,21)],skin,.98,0,64)
    for k in range(230):
        a=rand.uniform(-pi,pi);z=rand.uniform(606,704)
        v=np.array(calf.data.vertices[min(39,round((z-565)/197*39))*64+int(a*10)%64].co)*[1,-1,-1]/.00213+[0,0,860]
        tube('Strand',[v,v+[cos(a),sin(a),3],v+[1,0,6]],.11,umber,4)
    for z0,z1,w,m in [(702,712,24,sock),(712,717,23,navy),(717,720,23,sock),(720,724,23,navy),(724,773,22,sock)]:
        loft('Sock',[(z0,s*(87+.1*(z0-702)),-17,w,w+4),(z1+.5,s*(87+.1*(z1-702)),-17,w-.5,w+3)],m)
    part='boots'
    # Develop the boot in transverse sections along the instep and upturned toe.
    t=np.linspace(-58,101,68);a=np.arange(40)[None,:]*2*pi/40
    width,top,bottom=interp([(-58,9,785,838),(-49,23,771,846),(-24,28,757,846),(5,28,770,846),(26,28,793,844),(51,32,810,843),(80,32,816,842),(97,22,822,844),(101,7,831,844)],t)[:,:,None]
    for n,m in [('Upper',boot),('Tread',sole),('Welt',choc)]:
        lo,hi=(top,bottom+3) if n=='Upper' else (bottom-7,bottom+12) if n=='Tread' else (bottom-10,bottom-5)
        p=np.stack([s*(93+t[:,None]*.16)+(width+2*(n=="Welt"))*sp(np.sin(a),.7),(t[:,None]-20)*{"Upper":1,"Tread":1.035,"Welt":1.045}[n]+20+0*a,(lo+hi)/2+(hi-lo)/2*sp(np.cos(a),.66)],-1)
        net(n,p,m)
        if n=='Upper':
            tube('Toe seam',p[56,10:31]+[0,0,-.68],1.1,choc)
        if n=='Welt':
            tube('Welt piping',p[:,10]+[.85,0,0],.84,lace)
            tube('Welt piping',p[:,30]-[.85,0,0],.84,lace)
    loft('Boot collar',[(750,s*91,-17,25,29),(754,s*91,-17,28,33),(770,s*91,-17,28,33),(781,s*91,-17,25,31)],choc,.83)
    for sign in (-1,1):
        rail=np.array([[s*(93+(18+j*8)*.16)+sign*16,18+j*8,772+j*8] for j in range(6)])
        tube('Lace facing',rail-[0,4,0],4.4,choc)
    loft("Tongue" ,[(750,s*94,9,16,5),(772,s*95,11,19,8),(792,s*98,29,19,9),(811,s*101,48,20,10),(818,s*103,56,20,9)],boot,.72)
    for j in range(6):
        d=18+j*8;z=772+j*8
        for sign in [-1,1]:
            x=s*(93+d*.16)+sign*16
            ball('Eyelet',(x,d,z),(3,2,3),gold,10)
            tube('Lace',[(x,d,z),(x-sign*15,d+6,z-1),(x-sign*31,d+8,z+8)],1.43,lace,6)


    part='arm';garment('Sleeve',s)
    loft('Forearm',[(234,s*103,0,22,27),(276,s*111,-1,21,25),(303,s*122,-3,19,22),(324,s*131,0,23,27),(351,s*140,6,22,24),(383,s*151,15,16,19),(417,s*159,24,12,16),(439,s*161,27,13,15)],skin,.96,0,58)
    tube('Tendon',[(s*137,19,320),(s*144,26,349),(s*150,29,375),(s*158,34,411)],1.08,skin)
    loft('Wrist band',[(406,s*158,21,16,18),(411,s*159,23,19,22),(430,s*162,27,18,23),(434,s*162,28,16,20)],glove,.73)
    part='hands'
    loft('Palm',[(424,s*161,26,14,19),(439,s*161,29,16,22),(457,s*161,31,19,26),(473,s*161,31,18,27),(481,s*161,31,13,21)],glove,.8)
    ball('Palm',(s*174,30,456),(7,21,17),suede)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,18)
        p=np.c_[s*(156+k*5+7*t-21*t*t),52-k*13-7*t,472+[40,48,44,35][k]*t]
        tube(n,p,7.3-2*t**3,glove,10)
        tube(n,p[4:10]+[s*4,1,0],3.6,suede,7)
    tube('thumb',[(s*x,d,z) for x,d,z in [(153,44,446),(144,53,458),(141,55,475),(138,52,488)]],[10,9,7,5.6],glove,10)
exec((src/'studio.py').read_text())

