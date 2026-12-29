"""RF009B, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF009B/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,884])*[.00214,-.00214,-.00214]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,884])*[.00214,-.00214,-.00214])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00214
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00214;mod.segments=3;mod.harden_normals=True;return o




import json


draft=json.loads(Path('art/pedestrians/RF009B/pattern/climber.json').read_text())
def cloth(label,s,paint,folds):
    unit=draft['units']
    cut=draft['blocks'][label];paired=label in ['Sleeve','Trouser']
    labels=cut['pieces'][:2] if s==1 else cut['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][k]['vertices'])[1:-1][::-1] for k in labels]
    length=(front[:,0]+back[:,0])/unit/(2 if paired else 1)
    cx,cd,aspect,L,angle=np.array(cut['fields']).T
    rows=np.c_[cut['hem']-front[:,1]/unit,cx,cd,length/L,aspect*length/L,angle]

    y=np.linspace(rows[0,0],rows[-1,0],96)
    bands={'Sleeve':[260,285],'Trouser':[677,703],'Jacket':[264,281,286,305]}.get(label,[])
    y=np.unique(np.r_[y,bands])
    x,d,w,f,gap=interp(rows,y)[:,:,None];a=np.linspace(0,1,81)[None,:]
    t=y[:,None]
    a=a*2*pi if paired else gap+(pi-gap)*a
    k=cut['power']
    wiggle=.75*np.sin(11*a+.035*t)+.39*np.cos(19*a-.063*t)
    for mid,amp,angle,breadth in folds:
        delta=(t-mid+angle*np.sin(a)+4*np.sin(.034*t+3*a))/breadth
        wiggle+=amp*(np.exp(-(delta-1.22)**2)*.72-np.exp(-delta*delta))
    u=(w+wiggle)*sp(np.sin(a),k);v=d+(f+wiggle)*sp(np.cos(a),k)
    z=t+.55*wiggle

    if label=='Sleeve':z-=u*.4
    if label=='Trouser':z+=3*np.sin(a)
    p=np.stack([s*(x+u),v,z],-1)
    if paired:p=p[:,:-1]
    o=net(label,p,paint,paired)
    o.data.materials.append(tape)
    for i,h in enumerate(y[:-1]):
        for j in range(80):
            if label=='Jacket':highlight=281<=h<305 if j<40 else 264<=h<286
            else:highlight=bands and bands[0]<=h<bands[1]
            if highlight:o.data.polygons[i*80+j].material_index=1
    if paired:tube('Felled',p[:,20],.86,edging)
    if label=='Jacket':
        tube('Zip',p[:,0],2,metal)
        tube('Placket',p[:,2],1.5,edging)
        o.modifiers.new('Canvas','SOLIDIFY').thickness=.003
    return p
ink=mat('Arc rated','292939',.84);edging=mat('Seam','181926');pocket=mat('Twill','343445',.86)
tape=mat('Reflective','BEBCBD',.35,.28)
tan=mat('Leather','A37348',.73);bone=mat('Piping','D2AC7C',.67);warm=mat('Hood','9A8273',.84)
metal=mat('Aged bronze','B38A57',.35,.72);copper=mat('Oxide','5F3D26',.62)
boot=mat('Buffalo','674532',.76);nub=mat('Oil tan','503527',.61);sole=mat('Lug','251D1B',.83)
black=mat('Rubber','17151B',.69);radio=mat('Receiver','393537',.42);lcd=mat('Display','9C986C',.27)
yellow=mat('Shell','F6BA0C',.35);glove=mat('Gauntlet','DE9E0D',.72);welt=mat('Welt','98620A')
skin=mat('Chestnut','663725',.57);coils=mat('Pepper','453F40',.76);gray=mat('Salt','988D86',.75)
for m in (ink,pocket,boot,glove,tan,warm,coils):
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=222;tex.inputs['Detail'].default_value=3.5
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00071;b.inputs['Strength'].default_value=.54
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
def ring(x,d,y,w,h,r,m,rot=0):
    t=np.linspace(0,2*pi,37)
    u=w*sp(np.cos(t),.4)
    tube('Buckle',np.stack([x+u*cos(rot),d+u*sin(rot),y+h*sp(np.sin(t),.4)],-1),r,m,10)
def strap(pts,width):
    a=np.array(pts,float);u=np.gradient(a,axis=0)
    b=np.stack([np.hypot(u[:,1],u[:,2]),-u[:,0]*u[:,1]/np.hypot(u[:,1],u[:,2]),-u[:,0]*u[:,2]/np.hypot(u[:,1],u[:,2])],-1)
    b/=np.linalg.norm(b,axis=1)[:,None]
    p=a[:,None]+width/2*b[:,None]*np.linspace(-1,1,8)[None,:,None]
    ob=net('Webbing',p,tan,False);ob.modifiers.new('Backer','SOLIDIFY').thickness=.007
    for path in [p[:,0],p[:,-1]]:tube('Burnish',path,1.32,copper)
for s in [-1,1]:
    part='uniform'
    cloth('Jacket',s,ink,[(245,2,14,8),(310,3,-8,6),(330,5,8,8),(348,3,-11,4)])
    cloth('Pelvis',s,ink,[(438,3,-19,8)])
    box('Breast',(52*s,70,244),(47,7,51),ink,5,.29*s)
    box('Flap',(52*s,73,226),(49,9,17),pocket,3,.29*s)
    ball('Stud',(37*s,82,227),(2,1,2),metal,12)
    strap([(74*s,86,381),(70*s,88,337),(63*s,89,306),(59*s,87,278),(58*s,85,230),(65*s,70,196),(69*s,50,170),(70*s,23,157),(72*s,-4,153),(70*s,-34,158),(68*s,-57,175),(58*s,-74,203),(46*s,-81,229),(29*s,-85,256),(5*s,-88,289)],22)
    box("Anchor",(51*s,-79,218),(19,9,22),copper,3)
    ring(59*s,86,221,14,11,2.7,metal)
    ring(60*s,86,258,12,7,2,metal)
    ring(69*s,90,338,13,9,2,metal)
    ring(50*s,-81,218,14,10,2.4,metal)
    ring(72*s,89,380,13,11,2.6,metal)
    ring(104*s,0,376,15,16,3,metal,pi/2)
    t=np.linspace(0,1,44)
    q=np.array([(s*x,d,h) for x,d,h in [(71,91,384),(74,89,413),(84,80,438),(96,67,451),(113,52,454),(122,37,450),(123,20,437),(117,11,407),(107,9,387)]])
    line=interp(np.c_[np.linspace(0,1,len(q)),q],t).T
    tube('Safety hook',line,5.9,metal,12)
    tube('Gate',line[-11:-3],6.31,radio,12)
    part='arm'
    cloth('Sleeve',s,ink,[(242,2,11,6),(302,4,-7,7),(319,5,-13,7),(344,5,17,7),(365,5,-9,6),(384,5,12,7),(403,5,-3,5)])
    loft('Cuff',[(396,169*s,11,28,30),(409,172*s,13,28,32),(420,173*s,16,22,24)],edging)
    loft('Glove cuff',[(409,172*s,15,25,28),(412,172*s,15,27,30),(427,174*s,20,25,28),(437,173*s,24,23,25),(445,172*s,27,21,23)],glove,.95,1.34)
    part='hands'
    loft('Palm',[(434,172*s,24,20,22),(443,172*s,28,24,26),(458,171*s,32,26,29),(473,172*s,34,25,29),(481,173*s,34,19,25)],glove,.95,.8)
    tube('Palm',[(s*193,19,443),(s*193,32,442),(s*186,47,440),(s*171,53,437),(s*154,44,437)],1.23,welt)
    for k,(name,d,L) in enumerate(zip(['index','middle','ring','little'],[54,41,28,15],[42,47,43,36])):
        pts=np.array([(s*(163+6*k+10*t-31*t*t),d-4*t,473+L*t) for t in np.linspace(0,1,17)])
        tube(name,pts,np.interp(np.arange(17),[0,5,8,14,15,16],[9.7,8.1,7.5,7,6,3]),glove,14)
        tube(name,pts[1:-1]+[3*s,6.5,0],.81,welt)
    tube('thumb',[(158*s,44,453),(150*s,52,464),(145*s,57,478),(142*s,57,486),(142*s,57,490)],[14,10,9,7,3],glove,14)
    part='legs'
    cloth('Trouser',s,ink,[(505,3,18,8),(568,3,-9,8),(617,5,26,7),(637,5,-16,9),(665,4,7,7),(716,4,18,7),(734,6,-9,5),(746,5,7,5)])
    a=np.linspace(0,2*pi,72)
    x=55+59*sp(np.sin(a),.88)
    h=490-.52*x
    b=np.stack([np.stack([s*x,76*sp(np.cos(a),.91),h+k],-1) for k in [-12,12]])
    ob=net('Thigh strap',b,tan,False);ob.modifiers.new('Double stitch','SOLIDIFY').thickness=.006
    for path in b:tube('Piping',path,1.44,copper)
    ring(39*s,76,470,12,13,1.74,metal)
    for x in (56,66,76):ball('Punch',(x*s,77-(x-56)*.18,490-.52*x),(1.8,1,1.8),sole,10)
    box('Cargo',(109*s,10,546),(28,79,106),ink,7,.36*s)
    box('Flap',(112*s,12,506),(31,82,29),pocket,5,.36*s)
    for h in [518,593]:tube('Welt',[(s*132,-22,h),(s*125,0,h),(s*106,46,h)],1.21,edging)
    tube('Gusset',[(s*122,12,521),(s*124,11,559),(s*122,12,590)],2.2,pocket)
    box('Cargo welt',(118*s,22,552),(16,49,81),pocket,4,.35*s)
    part='boots'
    x=90*s
    loft('Upper',[(749,x,0,29,35),(767,x,0,31,35),(805,x,0,28,35),(819,x,6,31,42),(839,x+4*s,23,34,61),(854,x+9*s,35,35,76),(868,x+9*s,35,36,77)],boot,.9,1.1)
    loft('Collar',[(752,x,0,31,37),(758,x,0,33,39),(763,x,0,31,36)],nub)
    for k in [-1,1]:
        tube('Guard',[(x+28*k,9,758),(x+28*k,7,802),(x+31*k,7,829),(x+30*k+5*s,-4,852)],3.5,nub)
    loft('Toe',[(835,x+12*s,71,16,21),(841,x+14*s,76,29,31),(850,x+14*s,78,32,36),(867,x+14*s,78,34,37)],boot,.9)
    loft('Welt',[(856,x+9*s,36,36,78),(860,x+9*s,36,37,79),(865,x+9*s,36,37,79)],copper,.78)
    loft('Sole',[(862,x+9*s,36,38,80),(868,x+9*s,36,38,80),(877,x+9*s,36,36,77)],sole,.72)
    for j in range(10):box('Tread',(x+9*s,-34+j*15.6,878),(59 if j in [0,9] else 67,10,8),sole,2)
    ball('Tongue',(x,34,789),(19,7,38),nub,18)
    for j in range(8):
        h=764+j*9.3;d=np.interp(h,[764,800,819,829],[37,39,52,73]);c=x+s*j*.8
        for i in [-1,1]:
            ball('Eyelet',(c+i*17,d-4,h),(3.4,3,3.4),metal,10)
            tube('Lace',[(c+i*17,d-2,h),(c,d+6,h+4),(c-i*17,d+2,h+7)],1.23,tan)
part='uniform'
loft('Belt',[(349,0,2,99,85),(351,0,2,100,86),(380,0,2,100,86),(382,0,2,98,84)],tan,.87)
ring(0,92,366,18,17,3.15,metal)
tube('Prong',[(-16,94,366),(1,95,366)],2,metal)
for s in [-1,1]:
    for x in (28,42,54):
        for h in [361,371]:ball('Eyelet',(s*x,90-.004*x*x,h),(2.4,2.3,2.4),sole,12)
    ring(s*93,34,365,11,18,2,metal,pi*.45)
box('Spine',(0,-83,327),(26,11,82),tan,3)
ring(0,-91,294,15,16,3.2,metal)
ring(0,-91,338,16,6,2.2,metal)
box('Radio clip',(60,86,233),(23,17,41),black,4)
box('Walkie',(60,99,233),(34,21,55),black,5)
box('Faceplate',(60,110,231),(29,4,47),radio,2)
box('Readout',(60,113,216),(21,3,7),lcd,1)
for j in range(6):box('Speaker',(60,114,233+j*3),(21,2,1.7),black,.6)
for j in range(3):ball('Keys',(52+8*j,114,225),(2,2,2),metal,10)
tube('Aerial',[(71,103,211),(71,103,199),(74,103,176)],[4,3,2],black)
tube('Pot',[(51,100,210),(51,100,200)],5,black,14)
a=np.linspace(.3,2*pi-.3,88)
for j in range(3):
    p=np.stack([(48+4*j)*np.sin(a),-10+(68+4*j)*np.cos(a),134+9*j+31*np.maximum(0,np.cos(a))**4+14*j*np.maximum(0,-np.cos(a))**2+5*np.sin(3*a+2*j)],-1)
    tube('Hood',p,9+3*j+2*np.cos(4*a+j)-4*np.maximum(0,np.cos(a))**4,warm,16)
part='head'
loft('Neck',[(105,0,-8,30,31),(132,0,-5,32,39),(157,0,-3,36,43),(179,0,-1,43,55),(194,0,0,46,58)],skin)
Y=np.linspace(31,145,242)
w,c,h=interp([(31,9,-5,12),(43,28,-4,36),(55,36,-2,42),(68,39,-2,45),(82,39,-2,46),(94,40,0,46),(105,38,1,44),(118,34,1,43),(132,27,9,37),(142,16,19,24),(145,6,25,11)],Y)[:,:,None]
a=np.linspace(-pi,pi,308)[None,:]
x=w*np.sin(a);y=Y[:,None]+0*x;d=c+h*np.cos(a);u=abs(x)
def g(x0,y0,r,b):return np.exp(-((u-x0)/r)**2-((y-y0)/b)**2)*np.maximum(0,np.cos(a))**.4
d+=5*g(16,72,15,6)-4*g(15,81,11,6)+6*g(20,92,13,9)+6*g(0,105,20,8)+5*g(0,125,14,7)
d+=6*g(0,85,6.4,14)+9.3*g(0,94,10,6)+6*g(9,95,5,3.7)-1.4*g(0,101,2,4)
lip=y-109-.008*u**2
m=np.exp(-(u/15)**6)*np.maximum(0,np.cos(a))
d+=m*(1.8*np.exp(-((lip+1.7)/1.68)**2)+2.9*np.exp(-((lip-2.33)/2.1)**2))
o=net('Portrait',np.stack([x,d,y],-1),skin)
def point(a,b,lift=.25):
    j=int(np.clip(round((b-31)*241/114),0,241))
    return (a,np.interp(a,x[j,78:231],d[j,78:231])+lift,b)
rgb=np.zeros((*y.shape,4));rgb[:]=skin.diffuse_color[:]
rgb[:,:,:3]*=1-.36*g(16,81,12,7)[:,:,None]+g(20,95,14,7)[:,:,None]*[.15,-.08,-.08]
rgb[:,:,:3]+=(m*np.exp(-(lip/4)**4))[:,:,None]*[.034,.004,.006]
rng=np.random.default_rng(190)
rgb[:,:,:3]*=rng.normal(1,.055,(*y.shape,1))
o.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT').data.foreach_set('color',np.clip(rgb,0,1).astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
n=m.node_tree;a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='Complexion';n.links.new(a.outputs[0],n.nodes.get('Principled BSDF').inputs['Base Color'])
white=mat('Ivory','DACCBF');iris=mat('Walnut','38201A');lash=mat('Soot','180F0C');shade=mat('Umbra','3A1B13')
for s in [-1,1]:
    ball('Ear',(38*s,0,98),(8,8,13),skin)
    ball('Concha',(41*s,6,97),(4,4,8),shade)
    tube('Rim',[(s*(40+5*cos(t)),6,98+10*sin(t)) for t in np.linspace(-2,2,15)],1.73,skin)
    ball('Nostril',point(s*7,96,.04),(2.65,.87,1.04),lash)
    a=np.linspace(-1,1,33)
    def eye(i,j):return point(s*(16+9*i),80.9+.28*i-(1-i*i)*(.27+2.43*j),.58+1.8*(1-i*i)*(1-j*j))
    net('Sclera',np.array([[eye(i,j) for i in a] for j in np.linspace(-1,1,13)]),white,False)
    cx,b,cy=eye(0,0)
    for paint,R,k in [(iris,3.56,.25),(lash,2.18,.89)]:
        net('Iris',np.array([[point(cx+q*cos(t),cy+.683*q*sin(t),2.47+k-.121*q*q) for t in np.linspace(0,2*pi,24)] for q in np.linspace(.001,R,7)]),paint,False)
    ball('Catchlight',(cx-.65,b+1.15,cy-1),(.57,.38,.53),white,12)
    for sign in [-1,1]:
        pts=[eye(i,sign) for i in a];tube('Lid',pts,.92,skin)
        if sign==1:tube('Lashes',[(x,b+.89,y+.22) for x,b,y in pts],.51,lash)
        tube('Lid crease',[point(x,y-sign*2.72,.32) for x,b,y in pts],.22,shade)
    tube('Brow',[point(s*(16+11*i),71+2*i*i-.6*i,1.11) for i in a],np.interp(a,[-1,-.63,.26,1],[1.54,2.39,2.2,.25]),lash,10)
    for j in range(12):
        xx=7+j*1.41
        tube('Tick',[point(s*xx,73,.72),point(s*(xx+1.58),70,1.1),point(s*(xx+2.62),69,1)],.28,coils,5)
    tube('Mouth',[point(s*i,109+.008*i*i,.35) for i in np.linspace(0,16,24)],.62,shade)
    tube('Moustache',[point(s*i,102+.017*i*i,2.36) for i in np.linspace(1,20,25)],np.linspace(3.4,2.9,25),coils,12)
    for j in range(45):
        xx=rng.uniform(1,19)
        tube('Silver',[point(s*(xx+.42*i),100+.017*xx**2+i,5.54+.45*sin(i)) for i in range(6)],.27,gray if j%3==0 else lash,5)
for j in [62,65]:tube('Crease',[point(i,j+cos(i*.18),.3) for i in np.linspace(-16,16,31)],.17,shade)
# salt-and-pepper chin curtain, cut high on sideburns and low under lower lip
t=np.linspace(0,1,63)[:,None]
a=np.linspace(-1.74,1.74,140)
h=116-28*(np.abs(a)/1.74)**1.4+3*np.cos(7*a)
y=h+(146-17*(np.abs(a)/1.74)**2-h)*t
r=1-.18*t**2-.37*t**9
noise=rng.normal(0,.52,y.shape)
p=np.stack([(41*r+noise)*np.sin(a),(53+6*np.sin(t*pi)-14*t**6+noise)*np.cos(a),y+noise*.53],-1)
o=net('Beard',p,coils,False);o.modifiers.new('Undercoat','SOLIDIFY').thickness=.009
o.data.materials.append(gray)
for poly in o.data.polygons:
    if rng.random()<.45+.33*poly.index/len(o.data.polygons):poly.material_index=1
# hero-only curls
for j,paint in enumerate([coils,gray,shade]):
    paths=[];faces=[]
    for i in range(800 if j<2 else 250):
        k=rng.integers(0,138);v=p[rng.integers(0,61),k];phase=rng.uniform(0,2*pi)
        n=np.array([sin(a[k]),cos(a[k]),0]);b=np.array([cos(a[k]),-sin(a[k]),0])
        ix=len(paths)
        for u in np.linspace(0,5,6):
            pos=v+n*(1.15+.81*sin(phase+u))+b*cos(phase+u)+[0,0,.84*u]
            paths.extend([pos+b*.32,pos+n*.54,pos-b*.32])
        faces.extend((q+l,q+(l+1)%3,q+3+(l+1)%3,q+3+l) for q in range(ix,ix+15,3) for l in range(3))
    mesh('Stubble',paths,faces,paint)
loft('Hair',[(54,0,-15,27,23),(69,0,-15,35,29),(83,0,-19,39,30),(101,0,-26,37,24),(120,0,-30,29,16)],coils,1,1.5)
# shell and raised mouldings
a=np.arange(112)[None,:]*2*pi/112;t=np.linspace(.025,pi*.5,36)[:,None]
p=np.stack([45*np.sin(t)*np.sin(a),-4+55*np.sin(t)*np.cos(a),75-55*np.cos(t)-17*np.cos(a)*np.sin(t)],-1)
net('Hardhat',p,yellow)
for x in [-16,0,16]:
    a=np.linspace(-pi/2,pi/2,42)
    q=np.linspace(-1,1,9)[:,None]
    xx=x+(7 if x==0 else 2.4)*q
    r=np.sqrt(1-(xx/45)**2)+.058*(1-q**4)
    net('Crest',np.stack([xx+0*a,-4+55*r*np.sin(a),75-55*r*np.cos(a)-17*r*np.sin(a)],-1),yellow,False)
a=np.linspace(-pi,pi,101)
q=np.linspace(0,1,9)[:,None]
p=np.stack([(44+7*q)*np.sin(a),-4+(54+8*q+13*q*np.maximum(0,np.cos(a))**3)*np.cos(a),74-17*np.cos(a)+1.7*q],-1)
o=net('Brim',p,yellow,False);o.modifiers.new('Polymer','SOLIDIFY').thickness=.005
tube('Rim',p[-1],1.5,yellow)
for s in [-1,1]:
    for a in [.81,1.38,2.02,2.51]:box('Slot',(45*s*sin(a),-4+54*cos(a),69-17*cos(a)),(12,5,9),yellow,1.6,s*a)
exec(Path('tools/sculpted/rf009b/render.py').read_text())
