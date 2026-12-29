"""RF008B, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF008B/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,870])*[.00202,-.00202,-.00202]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,870])*[.00202,-.00202,-.00202])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00202
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00202;mod.segments=3;mod.harden_normals=True;return o




import json


draft=json.loads(Path('art/pedestrians/RF008B/pattern/cleaner.json').read_text())
def cloth(label,s,paint,folds):
    unit=draft['units']
    cut=draft['blocks'][label];paired=label in ['Sleeve','Trouser']
    labels=cut['pieces'][:2] if s==1 else cut['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][k]['vertices'])[1:-1][::-1] for k in labels]
    length=(front[:,0]+back[:,0])/unit/(2 if paired else 1)
    cx,cd,aspect,L,angle=np.array(cut['fields']).T
    rows=np.c_[cut['hem']-front[:,1]/unit,cx,cd,length/L,aspect*length/L,angle]

    y=np.linspace(rows[0,0],rows[-1,0],96)
    if label=='Vest':y=np.unique(np.r_[y,306,330,355,378])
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

    if label=='Sleeve':z+=np.maximum(0,(234-t)/33)*7;z-=.36*u
    if label=='Vest':z-=np.maximum(0,(234-t)/58)*6;z+=np.maximum(0,(t-375)/63)*4*np.cos(3*a)
    if paired:a=a[:,:-1];u=u[:,:-1];v=v[:,:-1];z=z[:,:-1]
    o=net(label,np.stack([s*(x+u),v,z],-1),paint,paired)
    if not paired:o.modifiers.new("Linen","SOLIDIFY").thickness=.002
    p=np.stack([s*(x+u),v,z],-1)
    if label=='Vest':
        o.data.materials.append(tape)
        for i,h in enumerate(y[:-1]):
            for j in range(80):
                if 306<=h<330 or (355<=h<378 and j>40):o.data.polygons[80*i+j].material_index=1
        for path in [p[:,0],p[-1],p[0]]:tube('Binding',path,2,trim)
        for back in [False,True]:
            strip=[]
            for i,h in enumerate(y):
                if h>306:break
                a0=(.815+.17*(306-h)/128)
                theta=np.linspace(a0-.144,a0+.144,8)
                if back:theta=pi-theta
                strip.append(np.array([np.interp(theta,a[i],q) for q in p[i].T]).T+np.stack([s*np.sin(theta),np.cos(theta),theta*0],-1)*1.7)
            ob=net('Reflector',np.array(strip),tape,False);ob.modifiers.new('Film','SOLIDIFY').thickness=.0018
        for lo,hi,depth,m in [(350,427,4,lime),(379,398,6,tape),(352,377,9,lime)]:
            patch=[]
            for h in np.linspace(lo,hi,22):
                row=np.array([np.interp(h,y,q) for q in p[:,:40,1].T])
                xx=np.linspace(28,82,21)
                xp=np.array([np.interp(h,y,q) for q in s*p[:,:40,0].T])
                patch.append(np.stack([s*xx,np.interp(xx,xp,row)+depth,xx*0+h],-1))
            b=np.array(patch)
            ob=net('Hip patch',b,m,False);ob.modifiers.new('Flap','SOLIDIFY').thickness=.004
            if m==lime:
                for line in [b[:,0],b[:,-1],b[0],b[-1]]:tube('Welt',line,.93,welt)
            if depth==9:
                for j in [2,18]:ball('Snap',b[-7,j]+[0,1,0],(3.5,2.5,3.5),metal,12)
    if label=='Trouser':tube('Side seam',p[:,20],.87,piping)
    if label=='Fleece':tube('Zip',p[:,0],1.6,trim)
lime=mat('Safety','F1ED08',.62);welt=mat('Binding yellow','BBAC16',.75);tape=mat('Retroreflector','B6B3AF',.49,.22)
trim=mat('Piping','271F21',.69);plum=mat('Mulberry','662536',.88);rib=mat('Wine','541B2D',.8)
metal=mat('Hardware','746563',.38,.55);gold=mat('Hollow hoops','EDB450',.29,.7)
pants=mat('Carbon','3A3338',.79);piping=mat('Twill','272328',.79)
leather=mat('Nubuck','70605A',.72);pink=mat('Berry','BD576F',.67);sole=mat('Foam','C4A687',.82);shoe=mat('Trail mesh','8C4552',.81)
glove=mat('Chamois','B49773',.85);skin=mat('Honey','AC6641',.54)
hair=mat('Black coffee','1B1517',.54);strand=mat('Soft black','34292A',.47)
for m in (plum,lime,pants,leather,glove,pink):
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=305;tex.inputs['Detail'].default_value=3
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00055;b.inputs['Strength'].default_value=.38
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
for s in [-1,1]:
    part='legs'
    cloth('Trouser',s,pants,[(496,3,-15,6),(598,3,9,9),(637,5,21,8),(666,3,-11,6),(738,4,13,8),(759,5,-13,7),(776,6,5,6),(789,4,-12,5)])
    box('Cargo',(100*s,5,551),(25,78,105),pants,9,.38*s)
    box('Flap',(103*s,7,513),(29,82,30),pants,5,.38*s)
    tube('Pocket fold',[(s*x,d,h) for x,d,h in [(111,24,529),(111,24,553),(111,24,593)]],1.3,piping)
    tube('Topstitch',[(s*x,d,h) for x,d,h in [(102,48,528),(111,26,528),(122,-1,528),(128,-22,528)]],1.5,piping)
    box('Rear patch',(53*s,-78,469),(67,8,53),pants,4)
    tube('Patch seam',[(s*x,-83,h) for x,h in [(23,448),(23,487),(51,493),(84,487),(84,448)]],1,piping)
    part='boots'
    x=78*s
    loft('Trail',[(776,x,0,28,31),(800,x,3,33,43),(822,x+6*s,17,36,59),(831,x+10*s,34,38,77),(849,x+12*s,39,39,82)],shoe,.88)
    loft('Toe cap',[(822,x+17*s,78,14,14),(826,x+18*s,85,29,29),(833,x+19*s,87,33,35),(848,x+19*s,87,36,36)],leather,.85)
    loft('Midsole',[(840,x+12*s,39,39,82),(847,x+12*s,39,42,84),(855,x+12*s,39,42,84),(860,x+12*s,39,41,82)],sole,.81)
    loft('Rubber',[(855,x+12*s,39,41,84),(862,x+12*s,39,42,83),(866,x+12*s,39,40,82)],trim,.81)
    for k in range(9):box('Lug',(x+12*s,-31+k*17,866),(59 if k in [0,8] else 72,10,6),trim,2)
    for i in (-1,1):
        for k in range(2):tube('Quarter',[(x+34*i+3*s,10+k*22,805),(x+37*i+s*6,4+k*22,823),(x+38*i+s*11,-2+k*22,842)],5,leather)
    for k in range(5):
        h=796+k*6;d=44+k*10
        for sign in (-1,1):
            tube('Lace',[(x+5*s+sign*17,d-4,h),(x+9*s,d+5,h-3),(x+13*s-sign*17,d+2,h+5)],1.48,sole)
            ball('Grommet',(x+5*s+sign*17,d-5,h),(3.2,3.2,3.2),metal,10)
    part='uniform'
    cloth('Fleece',s,plum,[(331,2.5,16,6),(366,3,-11,7)])
    cloth('Vest',s,lime,[(292,2,13,8),(340,3,8,7),(426,2.5,10,5)])
    part='arm'
    cloth('Sleeve',s,plum,[(271,3,12,9),(291,5,-10,8),(311,5,11,5),(325,6,-8,5),(337,6,6,5),(351,5,-5,5),(365,5,5,5)])
    loft('Rib',[(367,s*129,11,26,29),(378,s*132,13,29,30),(391,s*135,15,24,27)],rib,1,.9)
    loft('Arm',[(371,s*130,10,19,23),(390,s*135,14,20,22),(412,s*146,20,17,18),(436,s*158,25,14,16),(448,s*161,26,13,15)],skin)
    loft('Cuff',[(427,s*155,25,17,19),(432,s*156,26,19,20),(444,s*160,27,18,19),(448,s*161,28,16,17)],trim)
    box('Tab',(161*s,46,437),(23,5,13),leather,2)
    part='hands'
    loft('Palm',[(442,159*s,27,15,16),(452,161*s,29,18,20),(471,164*s,34,21,25),(488,167*s,36,21,26),(496,168*s,35,17,23)],glove,.92,.8)
    ball('Palm',(154*s,32,479),(16,22,25),pants)
    box('Palm',(166*s,59,466),(20,4,15),glove,1)
    for k,(name,d,L) in enumerate(zip(['index','middle','ring','little'],[56,43,30,17],[40,44,42,34])):
        pts=np.array([(s*(163+5*k+11*t-22*t*t),d-4*t,489+L*t) for t in np.linspace(0,1,18)])
        rad=np.interp(np.arange(18),[0,6,10,14,16,17],[7.5,6.6,6.7,6.3,5,2])
        tube(name,pts,rad,trim,12)
        tube(name,pts[:11]+[3*s,1,0],rad[:11]*.77,glove,10)
    tube('thumb',[(s*x,d,h) for x,d,h in [(151,43,465),(146,50,478),(144,52,492),(143,51,501),(143,51,505)]],[11,9,7.8,7,4],trim,14)
    tube('thumb',[(149*s,48,464),(145*s,55,478),(144*s,57,489)],[8,5,4],glove,12)
part='uniform'
for h,d in [(219,61),(296,83)]:
    box('Slider',(0,d,h),(7,5,11),metal,1)
    tube('Pull',[(3*cos(t),d+2,h+5+6*sin(t)) for t in np.linspace(0,2*pi,18)],.96,metal)
a=np.linspace(.37,2*pi-.37,72)
p=np.stack([np.stack([(45-5*t)*np.sin(a),-6+(49-5*t)*np.cos(a),157+26*t+13*np.cos(a)],-1) for t in np.linspace(0,1,9)])
o=net('Stand collar',p,plum,False);o.modifiers.new('Double fleece','SOLIDIFY').thickness=.007
tube('Collar edge',p[0],2.4,rib)
part='head'
loft('Neck',[(118,0,-7,23,21),(146,0,-6,24,29),(167,0,-6,25,32),(185,0,-3,30,43),(202,0,0,37,52),(216,0,0,37,57)],skin)
Y=np.linspace(48,155,242)
theta=np.linspace(-pi,pi,308)[None,:]
width,center,r=interp([(48,7,-8,10),(57,26,-6,32),(73,37,-4,42),(91,40,-2,46),(106,40,0,46),(118,39,2,44),(129,35,3,42),(142,28,9,34),(150,18,18,25),(155,6,31,8)],Y)[:,:,None]
x=width*np.sin(theta);y=Y[:,None]+0*x;d=center+r*np.cos(theta)
u=abs(x);front=np.maximum(0,np.cos(theta))**.46
def g(a,b,h,k):return front*np.exp(-((u-a)/h)**2-((y-b)/k)**2)
d+=4*g(16,90,13,5)-4.6*g(16,99,11,6)+7.6*g(22,113,13,10)+3*g(13,118,9,10)+5*g(0,129,17,9)+3*g(0,149,10,6)
d+=7*g(0,105,5,14)+8*g(0,114,8,7)+5.5*g(7,115,5,4)-2*g(19,127,2,4)
fold=front*np.exp(-((u-11-.74*(y-115)+.02*(y-115)**2)/1.4)**2-((y-124)/9)**2)
d-=1.3*fold
smile=y-130+.012*u**2
mouth=np.exp(-(u/16)**6)*front
d+=mouth*(1.9*np.exp(-((smile+2)/1.75)**2)+2.6*np.exp(-((smile-2)/2.3)**2))
o=net('Portrait',np.stack([x,d,y],-1),skin)
def point(a,b,lift=.35):
    j=int(round((b-48)*241/107))
    return (a,np.interp(a,x[j,78:231],d[j,78:231])+lift,b)
rgb=np.zeros((*y.shape,4));rgb[:]=skin.diffuse_color[:]
rgb[:,:,:3]*=1+g(23,115,9,9)[:,:,None]*[.23,-.15,-.19]-.32*g(15,99,14,8)[:,:,None]-.22*fold[:,:,None]
rgb[:,:,:3]+=(mouth*np.exp(-(smile/4)**4))[:,:,None]*[.033,-.096,-.041]
rng=np.random.default_rng(82)
rgb[:,:,:3]*=rng.normal(1,.043,(*y.shape,1))
o.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT').data.foreach_set('color',np.clip(rgb,0,1).astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
n=m.node_tree;a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='Complexion';n.links.new(a.outputs[0],n.nodes.get('Principled BSDF').inputs['Base Color'])
brown=mat('Iris','492314');ink=mat('Kohl','190E0A');ivory=mat('Ivory','E7D3B9');crease=mat('Smile lines','854D33');lip=mat('Vermilion','A94F41')
for s in (-1,1):
    ball('Ear',(39*s,-1,121),(8,9,13),skin)
    ball('Concha',(41*s,6,120),(4,4,8),crease)
    tube('Outer ear',[(s*(40+5*cos(t)),7,121+10*sin(t)) for t in np.linspace(-2,2,20)],1.8,skin)
    tube('Hoop',[(s*(40+4*cos(t)),5+3*cos(t),140+7*sin(t)) for t in np.linspace(0,2*pi,23)],.89,gold,10)
    ball('Stud',(s*40,7,133),(1.55,2,2),gold,12)
    ball('Nostril',point(6*s,116,.16),(2.24,1,1.13),crease,14)
    t=np.linspace(-1,1,37)
    def eye(i,j):
        return point(s*(16+9*i),99.8-.89*i-(1-i*i)*(2.54*j+.48),.62+1.84*(1-i*i)*(1-j*j))
    net('Sclera',np.array([[eye(i,j) for i in t] for j in np.linspace(-1,1,15)]),ivory,False)
    a,b,c=eye(0,0)
    for m,r,z in [(brown,3.05,.2),(ink,2.03,.87)]:
        grid=np.array([[point(a+q*cos(v),c+.85*q*sin(v),2.56+z-.10*q*q) for v in np.linspace(0,2*pi,26)] for q in np.linspace(.001,r,7)])
        net('Iris',grid,m,False)
    ball('Catchlight',(a-.61,b+1.51,c-.88),(.58,.4,.49),ivory,12)
    for j in [-1,1]:
        pts=[eye(i,j) for i in t]
        tube('Eyelid',pts,.81,skin)
        if j>0:tube('Lashes',[(a,b+.82,c+.22) for a,b,c in pts],.53,ink)
        tube('Lid crease',[point(a,c-j*2.25,.36) for a,b,c in pts],.17,crease,5)
    for k in range(3):tube('Smile crease',[point(s*(25+i),101+(k-1)*i*.54,.12) for i in np.linspace(0,4,8)],.085,crease,5)
    tube('Brow',[point(s*(17+11*i),88+1.2*i+3*i*i,.5) for i in t],np.interp(t,[-1,-.6,.25,1],[.84,1.59,1.32,.14]),hair)
    tube('Cheek',[point(s*(11+.74*j-.02*j*j),115+j,.12) for j in np.linspace(4,14,16)],.105,crease,6)
    tube('Lip line',[point(s*j,130-.012*j**2,.55) for j in np.linspace(0,18,27)],.43,crease)
    for j in range(3):
        x0=s*(1.5+j*3)
        ball('Teeth',point(x0,129.98-.012*x0*x0,.89),(1.81,.6,.73-j*.18),ivory,12)
# hair swept back towards nape
t=np.linspace(0,1,51)[:,None];a=np.linspace(-pi,pi,141)[None,:]
u=-1.54+t*(1.05+1.47/(1+np.exp(7*(np.cos(a)-.36))))
p=np.stack([46*np.cos(u)*np.sin(a+.15*np.cos(2*u)+.05*np.cos(6*a+u)),-4+56*np.cos(u)*np.cos(a+.15*np.cos(2*u)+.05*np.cos(6*a+u)),99+58*np.sin(u)],-1)
net('Hair',p,hair,False)
for i in range(0,141,2):
    line=p[::-1,i]
    line=line[:50]
    tube('Twist',line,np.linspace(1.04,.29,len(line)),strand if i%6==0 else hair,8)
ball('Bun',(0,-65,118),(29,27,28),hair,36)
for j in range(34):
    a=2*pi*j/34
    t=np.linspace(.03,2.95,28)
    p=np.stack([28*np.sin(t)*np.sin(a+t*.35),-64+26*np.cos(t),118+27*np.sin(t)*np.cos(a+t*.35)],-1)
    tube('Twist',p,2.84,strand if j%5==0 else hair,8)
    tube('Strand',p+[1,-2,1],.46,strand,5)
a=np.linspace(-pi,pi,111)
t=np.linspace(0,1,13)[:,None]
h=91-29*np.cos(a)+16*t
r=np.sqrt(1-((h-99)/57)**2)
p=np.stack([50*r*np.sin(a),-5+60*r*np.cos(a),h],-1)
band=net('Headband',p,pink,False);band.modifiers.new('Binding','SOLIDIFY').thickness=.004
for line in [p[0],p[-1]]:tube('Binding',line,1.3,shoe)
a=np.linspace(-1.42,1.42,90)
f=np.maximum(0,np.cos(a*1.103))
p=np.stack([(45+9*t)*np.sin(a),-6+51*np.cos(a)+46*t*f**.71,102-27*np.cos(a)-12*t*f+2*t*np.cos(3*a)],-1)
bill=net('Visor',p,pink,False);bill.modifiers.new('Bill','SOLIDIFY').thickness=.004
tube('Rolled edge',p[-1],1.44,shoe)
exec(Path('tools/sculpted/rf008b/render.py').read_text())
