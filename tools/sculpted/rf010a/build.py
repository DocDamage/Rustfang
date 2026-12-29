"""RF010A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF010A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,863])*[.00209,-.00209,-.00209]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,863])*[.00209,-.00209,-.00209])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00209
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00209;mod.segments=3;mod.harden_normals=True;return o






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
skin=mat('Chestnut','bb7b56',.58);red=mat('Nostril','763e29');black=mat('Coils','161316',.52)
hair=mat('Whiskers','261b19',.51);ash=mat('Highlights','584035',.55)
blue=mat('Cobalt','234fa4',.4);ridge=mat('Polymer','3463ba',.39)
shirt=mat('Oxford','899dc6',.71);hem=mat('Welt','67799d');pearl=mat('Shell','d8cfc1',.41)
wader=mat('Waders','383639',.56);tape=mat('Binding','252427',.53)
web=mat('Elastic','242223',.76);nickel=mat('Fastener','aaa394',.33,.73)
orange=mat('Nitrile','eb6416',.49);pumpkin=mat('Cuff','ff8020',.44)
gum=mat('Rubber','28262a',.44);sole=mat('Lug','1a191a');line=mat('Sealing','534e48')
rng=np.random.default_rng(101)
loft('Neck',[(111,0,-10,39,40),(130,0,-8,42,46),(150,0,-8,41,47),(177,0,0,51,54),(205,0,0,61,58)],skin,.92)
# Asymmetric soft tissue on a broad face, pushed-forward chin and deep orbit.
z=np.linspace(35,155,228);a=np.arange(412)[None,:]*2*pi/412
_,d,w,r=interp([(35,0,-10,26,41),(54,0,-9,42,56),(74,0,-6,44,57),(87,0,-5,44,57),(103,0,-3,47,60),(119,0,1,46,61),(131,0,9,43,58),(145,0,16,35,39),(155,0,21,16,23)],z)[:,:,None]
X=w*sp(np.sin(a),.906);Z=z[:,None]+0*a;D=d+r*sp(np.cos(a),.9)
def g(x,y,u,v):return np.exp(-((abs(X)-x)/u)**2-((Z-y)/v)**2)
D+=np.maximum(0,np.cos(a))*(4.2*g(0,83,5,12)+9.8*g(0,90,8,5)+3.6*g(9,93,4,3)+3.3*g(19,70,15,4)-4*g(17,80,10,5)+4.1*g(28,96,14,11)+3*g(0,105,20,9)+2*g(0,111,13,3)-2.5*g(0,118,11,3)+4.5*g(0,129,18,7)-2*g(18,107,4,9)-2*g(0,139,21,3))
head=net('Portrait',np.stack([X,D,Z],-1),skin)
weight=np.clip((np.cos(a)-.36)*3,0,1)*np.clip((Z-52)/11,0,1)*np.clip((155-Z)/13,0,1)
paint(head,blend(pigment(skin),sample(260.4+X*.985+.04*(Z-79),Z+.023*X),weight),12,119)
def surf(x,z):
    i=np.argmin(abs(Z[:,0]-z));j=np.argmin(abs(X[i,:103]-abs(x)))
    return D[i,j]
eye=mat('Espresso','251c16',.18)
for s in [-1,1]:
    ball('Ear',(s*46,-6,111),(9,12,14),skin)
    ball('Concha',(s*52,-1,111),(2.7,7,8),red)
    a=np.linspace(-1.1,4.1,24)
    tube('Helix',np.c_[s*(51+np.sin(a)),10*np.cos(a)-4,110-11*np.sin(a)],1.85,skin)
    y=79.8-.3*s
    ball('Iris',(s*17,surf(17,y)-.72,y),(2.8,1.46,2.6),eye)
    ball('Catchlight',(s*17-.7,surf(17,y)+.78,y-.6),(.51,.36,.45),pearl,10)
    t=np.linspace(0,1,38);xx=6+25*t;zz=71-4.2*np.sin(t*pi)+2*t
    tube('Brow',np.c_[s*xx,[surf(x,z)+.2 for x,z in zip(xx,zz)],zz],.32+1.9*np.sin(pi*t)**.56,hair)
    # Handlebar sweeps down over the lip, rolls back up just short of the cheek.
    t=np.linspace(0,1,53)
    xx,zz,extra,th=interp([(0,1,100,1,1.5),(.17,7,101,3,5.7),(.46,17,107,5,5.3),(.68,27,112,5,3.6),(.83,32,111,5,2.5),(.95,34,106,4,1.2),(1,32,103,5,.25)],t)
    q=np.c_[s*xx,np.array([surf(x,z) for x,z in zip(xx,zz)])+extra,zz]
    tube('Moustache',q,th,black,14)
    for k in range(19):
        phi=t*2+k*2*pi/19
        tube('Whisker' if k%4==0 else 'Strand',q+np.c_[s*th*.24*np.cos(phi),th*np.cos(phi),th*np.sin(phi)],.15+.32*(1-t),ash if k%6==0 else hair,5)
loft('Nape',[(54,0,-18,37,39),(81,0,-29,48,39),(118,0,-39,42,30),(145,0,-41,28,19)],black)
for j,a in enumerate(np.linspace(1.14,2*pi-1.14,69)):
    t=np.linspace(0,1,42);phi=2*j+15*t+rng.random()*t*6
    h=40-37*cos(a)+rng.uniform(-8,11)
    angle=a+.07*np.sin(6*t+j)
    rad=44+5*np.cos(phi)+3*np.sin(6*t+j)
    q=np.c_[rad*np.sin(angle),-14+1.27*rad*np.cos(angle),91-29*cos(a)+t*(h-15+21*cos(a))+4*np.sin(phi)]
    tube('Curl',q,4.3-3.7*t**5,black if j%4 else hair,8)
    tube('Strand',q+np.c_[3*np.cos(phi),3*np.sin(phi),1.9*np.cos(2*phi)],.4,hair,5)
a=np.arange(128)[None,:]*pi/64;t=np.linspace(.01,pi/2,58)[:,None]
p=np.stack([55*np.sin(a)*np.sin(t),-10+70*np.cos(a)*np.sin(t),21+(63-30*np.cos(a))*(1-np.cos(t))-9*np.maximum(0,-np.cos(a))*np.sin(2*t)],-1)
o=net('Helmet',p,blue)
def wear(shape,m):
    yy,xx=np.indices(shape)
    fleck=rng.normal(0,.039,shape)+.037*np.sin(xx*.21+yy*.23)+.027*np.cos(yy*.48-xx*.078)
    return pigment(m)*(1+fleck[...,None])+np.maximum(0,rng.random(shape)-.986)[...,None]*5
paint(o,wear(p.shape[:2],blue),863,128)
crest=np.vstack([p[::-1,np.arange(-4,5)],p[1:,np.arange(68,59,-1)]])
crest[:,:,2]-=4
o=net('Spine',crest,ridge,False);o.modifiers.new('Spine depth','SOLIDIFY').thickness=.007
for i in (0,-1):tube('Rail',crest[:,i],1.6,ridge)
t=np.linspace(0,1,14)[:,None]
rim=p[-1:]+np.stack([7*np.sin(a)*t,(8+17*np.maximum(0,np.cos(a))**4)*np.cos(a)*t,(3-8*np.cos(a))*t],-1)
o=net('Brim',np.concatenate([rim,rim[:,:1]],1),blue,False);o.modifiers.new('Brim depth','SOLIDIFY').thickness=.006
tube('Rim',rim[-1],1.7,ridge)
for i in range(8,128,16):box('Lug',p[-3,i],(12,6,9),ridge,2,2*pi*i/128)


draft=json.loads((out.parent/'pattern/uniform.json').read_text())
def wrap(name,s=1):
    cut=draft['cuts'][name];pieces=cut['names']
    if name in ('Roll','Wader'):pieces=pieces[:2] if s<0 else pieces[2:]
    rows=[]
    for i,(x,d,ratio,k) in enumerate(cut['profile']):
        verts=[draft['pattern']['panels'][n]['vertices'][-2-i] for n in pieces]
        w=sum(q[0] for q in verts)/(.209*k)
        rows.append([cut['hem']-verts[0][1]/.209,s*x,d,w,w*ratio])
    n,h,tx,ty={'Shirt':(384,187,12,365),'Bib':(538,246,12,568),'Roll':(206,140,435 if s<0 else 651,119),'Wader':(216,267,565 if s<0 else 795,371)}[name]
    z=np.linspace(rows[0][0],cut['hem'],h)
    x,d,w,r=interp(rows,z)[:,:,None];a=np.arange(n)[None,:]*2*pi/n
    c=sp(np.cos(a),cut['power']);u=sp(np.sin(a),cut['power']);z=z[:,None]
    f=.88*np.sin(10*a+.031*z)+.73*np.sin(7*a-.029*z)+.76*np.sin(4*c+.12*z+2*u)
    if name=='Wader':
        f+=np.clip((z-488)/126,0,1)*(4.5*np.sin(.14*z+3*c+1.7*np.cos(4*a+s))+1.96*np.sin(.215*z+4*u+s))
    elif name=='Bib':f+=2*np.sin(6*c+.081*z+4*u)+1.43*np.cos(8*u+z*.058)
    elif name=='Roll':f+=1.7*np.sin(.112*z+6*u+3*c)
    X=x+(w+f)*u;D=d+(r+f)*c;Z=z+.29*f+0*c
    if name=='Roll':Z-=s*12*u
    if name=='Bib':
        # Scoop down beneath the arms and return to the same height across the back bib.
        Z+=np.clip((352-z)/96,0,1)*np.clip((abs(u)-.75)*4,0,1)*67
        Z-=np.clip((z-446)/49,0,1)*abs(u)*25
    p=np.stack([X,D,Z],-1)
    m=shirt if name in ('Shirt','Roll') else wader
    o=net(name,p,m)
    photo=blend(sample(258+X,Z),sample(1523-X,Z),.5-c*3)
    grain=photo.mean(-1);grain-=sum(np.roll(grain,i,axis=0) for i in range(-5,6))/11
    paint(o,wear(Z.shape,m)*(1+np.clip(2*grain,-.22,.27))[...,None],tx,ty)
    if name=='Bib':
        # Drop the planar cap to keep the top of the bib hollow.
        b=bmesh.new();b.from_mesh(o.data)
        bmesh.ops.delete(b,geom=[face for face in b.faces if len(face.verts)>6],context='FACES_ONLY')
        b.to_mesh(o.data);b.free()
        tube('Bib welt',p[0],2.4,tape)
        tube('Fly',p[:,0]+[0,1,0],1.75,tape)
        tube('Rear join',p[:,n//2]-[0,1,0],1.45,tape)
        for row in [106,131]:tube('Rear waistband',p[row,n//4:3*n//4],1.7,tape)
    if name=='Wader':
        tube('Outside seam',p[:,n//4 if s>0 else 3*n//4],1.6,line)
    return p
part='uniform'
blouse=wrap('Shirt');bib=wrap('Bib')
tube('Placket',blouse[42:117,0]+[0,2,0],2,hem)
for y in [218,247]:ball('Button',blouse[y-146,0]+[0,3,0],(2.5,2,2.5),pearl,12)
loft('Opening',[(144,0,6,35,37),(162,0,23,31,34),(174,0,42,23,26),(193,0,61,12,14),(207,0,76,2,5)],skin)
pocket=np.concatenate([bib[35:118,-39:],bib[35:118,:40]],1)
pocket[:,:,1]+=4
net('Bib pocket',pocket,wader,False)
tube('Pocket piping',np.vstack([pocket[:,0],pocket[-1,1:],pocket[-2::-1,-1]]),1.45,line)
tube('Pocket facing',pocket[1],3.45,tape)
tube('Division',pocket[:,39],1.34,tape)
for s in (-1,1):
    part='uniform'
    grid=np.array([[[s*4,83,204],[s*37,43,145],[s*35,-35,145]],[[s*33,74,171],[s*44,37,148],[s*50,-38,151]],[[s*61,66,188],[s*55,35,167],[s*58,-55,163]]])
    obj=net('Fold-down collar',grid,shirt,False);obj.modifiers.new('Collar','SOLIDIFY').thickness=.005
    tube('Topstitch',grid[-1],1,hem)
    box('Flap',(s*63,65,229),(58,8,12),shirt,4,s*.37)
    path=[(54,91,274),(59,90,241),(62,81,210),(65,55,181),(67,15,160),(67,-35,159),(64,-78,180),(62,-98,219),(59,-99,259),(55,-105,278)]
    q=interp([[i,s*x,d,z] for i,(x,d,z) in enumerate(path)],np.linspace(0,9,75)).T
    obj=net('Braces',q[:,None]+np.array([[-11,0,0],[11,0,0]]),web,False)
    obj.modifiers.new('Tape depth','SOLIDIFY').thickness=.009
    for dx in [-11,11]:tube('Selvedge',q+[dx,0,0],1.5,tape)
    for x,d,z in [(62,86,208),(61,93,228),(62,-102,210)]:
        tube('Slider',[(s*x+u,d,z+v) for u,v in [(-14,-7),(14,-7),(14,7),(-14,7),(-14,-7)]],2,nickel)
    for d in [94,-111]:
        box('Tab',(s*54,d,267),(22,7,24),tape,2)
        for dx in [-8,8]:tube('X stitch',[(s*54+dx,d*1.04,258),(s*54-dx,d*1.04,277)],.74,line,5)
    part='arm';roll=wrap('Roll',s)
    cuff=roll[-38:].copy()
    cuff[:,:,0]+=6*np.sin(np.arange(206)*2*pi/206)
    cuff[:,:,1]+=6*np.cos(np.arange(206)*2*pi/206)
    cuff[:,:,2]+=4
    net('Turnback',cuff,shirt)
    tube('Roll edge',cuff[-1],2,hem)
    loft('Forearm',[(282,s*141,-13,29,36),(310,s*149,-12,32,38),(336,s*156,-6,31,36),(364,s*166,7,32,35),(388,s*172,21,28,30),(413,s*177,34,21,26),(433,s*177,43,18,23)],skin,.95,.65)
    for j in range(110):
        a=rng.uniform(0,pi*2);z=rng.uniform(338,404);t=np.linspace(0,1,4)
        q=np.c_[s*(157+.3*(z-338))+cos(a)*(32-max(z-361,0)*.21)+s*t*2,-6+(z-336)*.53+sin(a)*(37-max(0,z-358)*.245)+t*3,z+t*7]
        tube('Strand',q,.24,ash,4)
    loft('Gauntlet',[(401,s*177,32,26,30),(411,s*178,35,27,31),(427,s*180,39,23,27),(435,s*181,44,26,29),(449,s*181,48,21,27)],orange,.84,1.2)
    loft('Rim binding',[(400,s*177,32,27,32),(404,s*177,33,29,33),(407,s*177,34,27,32)],pumpkin)
    part='hands'
    loft('Palm',[(431,s*179,43,21,24),(446,s*180,47,24,31),(466,s*182,49,26,34),(481,s*182,51,23,33),(488,s*183,52,17,26)],orange,.85,.49)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,19)
        q=np.c_[s*(174+k*6+7*np.sin(t*3)-20*t*t),76-16*k-8*t,477+[45,52,49,40][k]*t]
        tube(n,q,8.8-2.8*t**4,orange,10)
        ball(n,q[6],(8.7,8.2,8),orange,12)
    tube('thumb',[(s*x,d,z) for x,d,z in [(169,65,449),(159,72,466),(153,74,483),(149,72,497)]],[13,11,9,6.7],orange,11)
    part='legs';wrap('Wader',s)
    part='boots'
    loft('Shaft',[(676,s*94,-22,43,50),(694,s*94,-22,44,49),(729,s*96,-22,39,46),(761,s*98,-21,34,40),(787,s*99,-19,31,38),(819,s*100,-13,34,47),(841,s*101,-11,32,47)],gum,.91,.5)
    loft('Top band',[(681,s*94,-22,47,53),(686,s*94,-22,48,54),(694,s*94,-22,47,53),(698,s*94,-22,44,51)],sole,.86)
    for name,m,rows in [('Instep',gum,[(782,-6,28,28),(803,5,31,44),(816,19,35,67),(830,22,36,74),(847,21,36,75)]),('Outsole',sole,[(840,17,37,80),(847,17,38,82),(858,17,37,80)])]:
        loft(name,[(z,s*(102+d*.22),d,w,r) for z,d,w,r in rows],m,.71)
    for k in range(9):
        d=-54+17*k
        box('Tread',(s*(106+d*.09),d,857),(70,11,11),sole,2,-s*.14)
    a=np.linspace(0,pi,30)
    tube('Toecap',np.c_[s*116+27*np.cos(a),63+3*np.sin(a),840-22*np.sin(a)],1.3,line)
    tube('Backstay',[(s*94,-72,692),(s*97,-65,744),(s*99,-57,795),(s*101,-59,839)],2.4,sole)
exec((src/'studio.py').read_text())

