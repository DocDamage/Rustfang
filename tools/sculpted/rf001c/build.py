"""RF001C, sculpt coordinates in millimetres, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF001C/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata((np.array(p).reshape(-1,3)*[.001,-.001,.001]).tolist(),[],f)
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
    net(n,p,m)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=np.array(p)*[.001,-.001,.001])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.001
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.001;mod.segments=3;mod.harden_normals=True
nav=mat('Midnight twill','25253D',.84);seam=mat('Facing','17162A',.76);trouser=mat('Wool','313149',.8)
rib=mat('Rib knit','242338',.86);hide=mat('Black leather','221F23',.38);patent=mat('Patent','19181B',.23)
metal=mat('Nickel','B7A898',.36,.74);gold=mat('Brass','FFC149',.29,.68);blue=mat('Enamel','274774',.35)
fur=mat('Shearling','201C23',.94);rubber=mat('Tread','141416',.72)
def badge(p,r,a=0):
    for j,(size,m) in enumerate([(1,seam),(.95,gold),(.82,blue),(.71,gold),(.58,blue),(.38,gold)]):
        poly=[np.array(p)+[r*size*u*cos(a)+sin(a)*j,-r*size*u*sin(a)+cos(a)*j,r*size*v] for u,v in [(0,1),(.87,.69),(.79,.02),(.55,-.56),(0,-1.1),(-.55,-.56),(-.79,.02),(-.87,.69)]]
        o=mesh('Crest',poly,[tuple(range(7))],m);o.modifiers.new('Cast','SOLIDIFY').thickness=.001
    ball('Seal',np.array(p)+[sin(a)*6,cos(a)*6,0],[5,5,7],metal,12)
loft('Tailored coat',[(985,0,0,166,126),(1035,0,2,173,133),(1060,0,4,192,145),(1095,0,3,177,140),(1150,0,11,181,151),(1215,0,19,202,172),(1264,0,19,211,172),(1323,0,12,207,144),(1362,0,0,210,121),(1390,0,-2,158,104),(1405,0,0,95,79)],nav,.89,4)
loft('Underlayer',[(1320,0,10,117,134),(1377,0,6,98,106),(1405,0,3,83,87),(1445,0,0,75,77),(1466,0,0,75,76)],rib,.96,1)
loft('Hip',[(777,0,0,128,98),(822,0,-9,211,144),(870,0,-11,232,163),(929,0,-9,221,155),(987,0,0,174,131)],trouser,.89,3)
loft('Garrison belt',[(937,0,0,205,153),(943,0,0,209,158),(1014,0,0,202,149),(1024,0,0,197,146)],hide,.84)
box('Buckle',(0,162,980),(68,17,73),metal,6)
box('Buckle cut',(0,172,980),(51,6,57),hide,4)
box('Buckle pin',(-14,178,980),(27,8,6),metal,2)
rng=np.random.default_rng(89)
for a in [-2.63,-2.01,-1.41,-.95,-.56,.61,1.04,1.46,2.02,2.63]:
    angle=math.atan2(.16*sin(a),.206*cos(a))
    def pt(f,z):return (211*sin(a)+f*sin(angle),158*cos(a)+f*cos(angle),z)
    h=193 if a==-1.41 else 123
    box('Pouch',pt(20,1030-h/2),(70,55,h),hide,11,angle)
    box('Flap',pt(46,1003),(68,14,56),patent,6,angle)
    ball('Stud',pt(55,989),(7,7,7),gold,12)
for s in [-1,1]:
    def paired(n,rows,m,k=1,w=0):
        return loft(n,[(z,s*x,d,r,f) for z,x,d,r,f in rows],m,k,w)
    p=paired('Cargo',[(169,213,0,70,83),(195,215,0,95,102),(224,217,-2,108,112),(248,211,-5,97,102),(288,199,-8,98,111),(376,181,-4,103,112),(427,168,6,95,106),(474,161,17,99,108),(525,154,12,95,110),(606,146,4,111,121),(709,132,-1,119,131),(790,120,-3,122,137),(881,106,-10,124,154),(938,101,-6,111,141)],trouser,.93,9)
    tube('Cargo seam',p[:,0 if s==1 else 22],1.7,seam)
    box('Cargo pocket',(244*s,11,676),(53,166,205),nav,15,.21*s)
    box('Cargo flat',(251*s,13,750),(58,176,58),rib,8,.21*s)
    p=paired('Sleeve',[(850,387,32,51,52),(889,374,27,69,68),(919,364,21,77,78),(960,347,13,69,72),(1024,322,5,78,80),(1068,309,0,74,75),(1105,303,-4,81,84),(1140,287,-5,72,77),(1200,268,0,79,86),(1285,238,0,76,90),(1344,212,0,68,76),(1370,198,0,33,44)],nav,.93,7)
    tube('Sleeve seam',p[:,4 if s==1 else 18],1.7,seam)
    paired('Cuff',[(809,396,38,44,46),(821,395,37,47,49),(866,384,32,53,55),(875,381,30,52,56)],rib,.95,1)
    badge((308*s,71,1265),48,.96*s)
    tube('Shoulder tab',[(s*106,35,1393),(s*196,37,1372),(s*231,31,1351)],9,seam)
    tube('Back yoke',[(0,-130,1290),(s*119,-112,1283),(s*197,-76,1263)],2,seam)
    tube('Opening',[(0,191,1244),(s*41,166,1300),(s*73,126,1368),(s*91,99,1395)],5,seam)
    tube('Pocket seam',[(s*54,184,1238),(s*106,166,1240),(s*168,126,1243)],1.8,seam)
    for j in range(36):
        t=j/35
        x,d,z=s*(78+97*t),97-112*t,1379-22*t+19*sin(t*pi)
        ball('Shearling',(x,d,z),(31,32,34),fur,12)
        for l in range(4):
            u=rng.uniform(0,2*pi)
            ball('Pile',(x+14*s,d+28*cos(u),z+29*sin(u)),(13,12,11),fur,8)
tube('Zip',[(0,151,1026),(0,154,1067),(0,150,1101),(0,169,1153),(0,196,1216),(0,195,1245)],3,metal)
box('Runner',(0,198,1213),(11,6,31),gold,2)
box('Service bar',(-112,177,1272),(98,9,24),gold,2,-.41)
for i in range(3):box('Medal',(99,177,1283-13*i),(53,7,8),[gold,metal,hide][i],1,.43)
box('Mic',(168,136,1360),(74,55,84),hide,13,.45)
for i in range(6):box('Mic grille',(182,163,1380-i*8),(51,5,3),rubber,1,.45)
tube('Spiral lead',[(164+8*cos(2*pi*t*24)-29*sin(pi*t),146+8*sin(2*pi*t*24)-14*t+35*sin(pi*t),1323-297*t) for t in np.linspace(0,1,340)],3.4,hide)
skin=mat('Caramel','B87650',.54);lip=mat('Rosewood','883431',.46);dark=mat('Warm crease','452427')
nail=mat('Satin','D3967A',.38)
for s in [-1,1]:
    part='boots'
    def boot(n,rows,m):
        p=[]
        for z,d,r,f in rows:
            a=np.arange(48)*2*pi/48
            x=r*sp(np.cos(a),.8);y=d+f*sp(np.sin(a),.81)
            p.append(np.stack([(218+x+.19*y)*s,y-.19*x,z+0*x],1))
        net(n,np.array(p),m)
    boot('Sole',[(7,58,78,142),(16,58,81,144),(36,58,81,144),(41,58,78,142)],rubber)
    boot('Toe box',[(35,58,78,141),(55,58,78,140),(74,54,75,133),(85,43,73,125),(99,21,69,99),(127,3,66,78),(157,0,68,77),(192,0,74,84),(206,0,72,81)],hide)
    boot('Collar',[(151,0,68,78),(166,0,74,82),(190,0,76,85)],patent)
    for i,(y,z) in enumerate([(120,99),(105,111),(89,126),(85,141),(84,156)]):
        for j in [-1,1]:
            ball('Eyelet',((218+j*34+.19*y)*s,y-j*6,z),(6,6,6),metal,10)
            tube('Lace',[((218+j*34+.19*y)*s,y-j*6,z),((218+.19*y)*s,y+9,z+5),((218-j*34+.19*y)*s,y+j*6-6,z+11)],3,rubber)
    part='hands'
    paired('Palm',[(719,405,36,19,35),(736,407,39,26,45),(771,405,39,32,48),(806,397,39,37,44),(829,394,36,39,43)],skin)
    for i,(name,d,length) in enumerate(zip(['index','middle','ring','little','thumb'],[72,50,29,10,79],[75,85,79,68,72])):
        pts=[[s*(402+i*6+17*t-41*t*t),d+5*t,741-length*t] for t in np.linspace(0,1,7)]
        if i==4:pts=[[s*x,y,z] for x,y,z in [(394,67,785),(386,78,774),(380,84,761),(375,88,749),(372,90,736),(372,91,724),(375,91,718)]]
        tube(name,pts,[14,13,11.6,11,10,9,4],skin,14)
        ball(name,np.array(pts[-2])+[s*7,0,0],(2,5,8),nail,12)
part='head'
cream=mat('Silver','E3D9D0',.49);grey=mat('Pewter','A59994',.56);white=mat('Pearl','F2E8DD',.47)
iris=mat('Walnut','704632',.28);ink=mat('Eyeliner','231917');fold=mat('Lid crease','9A6453')
skin.diffuse_color=(.69,.36,.236,1);skin.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=skin.diffuse_color
loft('Neck',[(1385,0,-10,69,70),(1440,0,-11,57,62),(1518,0,-13,69,69)],skin)
profile=[(1462,4,76,33),(1466,29,70,45),(1477,53,43,80),(1497,69,17,94),(1521,76,5,101),(1550,81,0,100),(1580,82,-4,96),(1606,81,-7,102),(1637,81,-9,101),(1674,64,-12,79),(1704,5,-12,8)]
def depth(x,z):
    x,z=np.broadcast_arrays(x,z)
    r,c,f=interp(profile,z.ravel()).reshape(3,*z.shape)
    y=c+f*np.sqrt(np.maximum(0,1-(x/r)**2))
    X=np.abs(x)
    def g(a,b,w,h):return np.exp(-((X-a)/w)**2-((z-b)/h)**2)
    return y+10*g(44,1543,25,24)-7*g(36,1572,20,11)+5*g(35,1590,23,8)+16*g(0,1566,10,31)+22*g(0,1547,12,11)+13*g(13,1540,9,7)+5*g(0,1518,28,13)-3*g(0,1496,19,6)-3*g(19+(1537-z)*.43,1523,3,18)-1.5*g(39,1561,14,2)
z=np.linspace(1462,1704,152)
r,c,f=interp(profile,z)[:,:,None];a=np.arange(160)[None,:]*2*pi/160
X=r*np.cos(a);Z=z[:,None]+0*X
net('Portrait',np.stack([X,np.where(np.sin(a)>0,depth(X,Z),c+f*np.sin(a)),Z],-1),skin)
for s in [-1,1]:
    ball('Ear',(77*s,0,1526),(13,15,29),skin)
    ball('Stud',(83*s,12,1504),(5,6,6),gold)
    u=np.linspace(-1,1,39)
    x=s*(34+17*u);mid=1573-1.2*u
    top=mid+5.4*(1-u*u);low=mid-3.6*(1-u*u)
    def line(x,z,d):return np.stack([x,depth(x,z)+d,z],-1)
    p=np.array([line(x,low+(top-low)*t,1.1+3.4*(1-u*u)*4*t*(1-t)) for t in np.linspace(0,1,9)])
    net('Sclera',p,white,False)
    eye=depth(34,1573)+4.6
    ball('Iris',(32.5*s,eye,1573),(5,1.7,5.3),iris)
    ball('Pupil',(32.5*s,eye+1.8,1573),(2.8,.7,3.3),ink)
    ball('Catchlight',(32.5*s-1.5,eye+2.45,1575),(.88,.6,.84),white,10)
    tube('Eyelid',line(x,top+1.5,1),2.6-1.45*u*u,skin)
    tube('Waterline',line(x,low-1,.3),1.3,skin)
    tube('Lashes',line(x,top,2.6),1.2-.7*u*u,ink)
    tube('Crease',line(x,top+5,.2),.52,fold)
    x=s*(36+22*u)
    tube('Brow',line(x,1590+4*(1-u*u)-2*u,1),2.9-1.3*u-1.2*u*u,dark)
    ball('Nostril',(s*10.5,depth(10.5,1539),1539),(4,1.8,2.5),dark)
    x=s*(19+12*(u+1)*.65)
    tube('Smile fold',line(x,1536-14*(u+1),.05),.18,fold)
u=np.linspace(-1,1,49);x=29*u;z=1514-4*u*u
for d in [-1,1]:
    p=[]
    for t in np.linspace(0,1,10):
        h=z+d*t*(1-u*u)*(6+1.8*np.cos(u*8-3))
        p.append(line(x,h,.25+(1-u*u)*(2+3*np.sin(t*pi))))
    net('Lips',np.array(p),lip,False)
tube('Lip line',line(x,z,.5+2.3*(1-u*u)),.78,dark)
# The tucked bob fans out from the temples to the nape.
for i,a in enumerate(np.linspace(-.66,pi+.66,42)):
    t=np.linspace(0,1,15)
    q=a+.05*sin(a*6)*t
    R=85+43*np.sin(t*2.29)-61*t**7
    x=R*np.cos(q);y=-16-(R+11)*np.sin(q);z=1637-178*t-13*np.sin(t*pi)+6*np.sin(a*9)
    tube('Bob',np.stack([x,y,z],-1),14+5*t,grey,10)
    for k in range(6):
        b=q+.017*(k-2)
        rr=R+16+rng.uniform(0,3)
        tube('Silver lock',np.stack([rr*np.cos(b),-16-(rr+11)*np.sin(b),z+rng.uniform(-3,3)],-1),1+2.2*np.sin(t*pi),[cream,grey,cream,white][k%4],5)
loft('Hatband',[(1598,0,-11,100,119),(1615,0,-9,103,124),(1650,0,-7,110,125)],patent)
loft('Patrol cap',[(1629,0,-7,107,119),(1644,0,-10,127,143),(1662,0,-10,132,147),(1703,0,9,94,106),(1720,0,16,57,68),(1729,0,18,12,14)],nav,.96,1)
u=np.linspace(-1,1,70)
p=np.array([np.stack([99*u,32+(82+65*t)*np.sqrt(1-u*u),1590+(31-8*t)*(1-u*u)],-1) for t in np.linspace(0,1,10)])
o=net('Visor',p,patent,False);o.modifiers.new('Visor edge','SOLIDIFY').thickness=.005
tube('Visor piping',p[-1],2,hide)
badge((0,143,1667),30)
for s in [-1,1]:ball('Peak pin',(93*s,49,1610),(7,7,7),gold)
from mathutils import Vector,Matrix
for obj in scene.objects:
    if obj['part']=='head' and obj.name.split('.')[0] not in ['Hatband','Visor','Visor piping','Peak pin','Crest','Seal','Patrol cap','Neck','Bob','Silver lock']:
        pivot=Vector((0,0,1.55))
        obj.data.transform(Matrix.Translation(pivot)@Matrix.Rotation(-.126,4,'X')@Matrix.Translation(-pivot))
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.87,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.87));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.84;aim(cam,.87)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF001C.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.42
    z=1.56 if name=='portrait' else .87
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)



