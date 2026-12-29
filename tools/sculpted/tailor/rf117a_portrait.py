"""RF117A only. Open the review-01 Blender scene and run this in Blender 5.3."""
import bpy, sys, math
from pathlib import Path
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'patrol'))
from kit import tube,finish
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
sc=bpy.context.scene
pi=np.pi
def coords(ob):
    v=ob.data.vertices
    p=np.empty(3*len(v),'f');v.foreach_get('co',p)
    return p.reshape(-1,3)*[1000,-1000,1000]
def put(ob,p):
    ob.data.vertices.foreach_set('co',(p*[.001,-.001,.001]).astype('f').ravel())
    ob.data.update()
def colors(ob):
    c=ob.data.color_attributes['Col'].data
    a=np.empty(len(c)*4,'f');c.foreach_get('color',a)
    return a.reshape(-1,4)
def tint(ob,c):
    ob.data.color_attributes['Col'].data.foreach_set('color',c.astype('f').ravel())
def fade(x,a,b):
    v=np.clip((x-a)/(b-a),0,1)
    return v*v*(3-2*v)
def g(t,w):return np.exp(-(t/w)**2)
def mark(ob,hang,n):
    ob['hang']=hang; ob['tris']=n; ob['detail']=1.4
def cord(label,paths,col,gloss=.35,hang='head',tris=500,sides=10,flat=1,ridge=0):
    ob=tube(label,paths,np.array(col),gloss,0,sides,flat,ridge)
    mark(ob,hang,tris)
    return ob
def remove(key):
    bpy.data.objects.remove(bpy.data.objects[key],do_unlink=True)

# Shape the cheek planes, tip, philtrum and lips on this portrait.
for ob in list(sc.objects):
    if ob['hang']!='head':continue
    k=ob.name
    p=coords(ob);x,f,z=p.T;a=abs(x);side=np.sign(x)
    if k=='Head' or k.startswith(('Eye','Lids','Brows')):
        front=fade(f,15,65)
        eye=g(z-1641,18)*g(a-33,27)*front
        cheek=g(a-51,26)*g(z-1607,23)*front
        jaw=g(z-1563,32)*fade(a,24,55)*front
        chin=g(z-1542,20)*front
        lip=g(z-1574,14)*g(a,29)*front
        x += side*(2.4*cheek-4.5*jaw-1.2*chin*fade(a,0,28)+3.1*eye+2.2*lip*fade(a,1,15))
        f += 4.4*cheek + 3*lip + 3*chin - 3.4*g(a,14)*g(z-1611,10)*front
        z += 1.4*cheek - 1.3*chin + (z-1574)*.24*lip + eye*((a-31)*.105-(z-1641)*.11)
        if k=='Head':
            c=colors(ob)
            c[:,:3]*=np.array([1.10,.965,.89])
            c[:,:3]*=1-np.outer(g(a-38,21)*g(z-1650,6)*front,[.5,.64,.48])
            c[:,:3]+=np.outer(cheek,[.071,-.009,.004])
            c[:,:3]+=np.outer(g(z-1575,9)*g(x,23)*front,[.073,-.006,.003])
            tint(ob,c)
        if k.startswith('Brows'):
            z+=np.interp(a,[12,20,32,43,58],[0,1.4,3,0,0])
            f+=.75
        if k.startswith('Eye'):
            c=colors(ob);c[:,:3]*=.72;tint(ob,c)
    if k in ('Hair','Hair locks'):
        c=colors(ob);c[:,:3]*=.46;tint(ob,c)
    put(ob,p)

# Dark, swept upper lash lines following the actual lids.
for s in (-1,1):
    q=np.linspace(0,1,60)
    xx=np.interp(q,[0,.16,.4,.65,.81,1],[20,26,35,44,50,58])
    zz=np.interp(q,[0,.16,.4,.65,.81,1],[1639,1644,1647,1647,1646.6,1651])
    ff=np.interp(q,[0,.16,.4,.65,.81,1],[87,88,89,88,85,80])
    cord('Winged liner',[(np.c_[xx*s,ff,zz],.25+1.85*np.sin(pi*q)**.76)],(.004,.001,.003),.18)
# Preserve the scalp but replace the repeated coils with individually placed rolls.
remove('Victory rolls and set curls')
dark=np.array([.008,.004,.009])
def roll(name,center,axis,up,r,turns,width,phase,depth):
    axis=np.array(axis,dtype=float);axis/=np.linalg.norm(axis)
    v=np.array(up,dtype=float);v-=axis*(v@axis);v/=np.linalg.norm(v)
    w=np.cross(axis,v)
    t=np.linspace(0,1,112)
    a=phase+2*pi*turns*t
    rad=r*(1-.87*t**1.52)
    u=np.cos(a)[:,None]*v+np.sin(a)[:,None]*w
    path=center+rad[:,None]*u+((t-.45)*depth)[:,None]*axis
    thick=width*(.85+.15*np.sin(pi*t))*fade(t,-.02,.14)**.5*fade(t,1.02,.80)**.45+.4
    paths=[(path,thick)]
    for j in (-.75,-.34,.08,.51,.84):
        offset=(axis*j+u*math.sqrt(1-j*j))
        paths.append((path+offset*thick[:,None]*.96,thick*.088))
    cord(name,paths,dark,.46,tris=1350,sides=12,ridge=.026)
# The forelock winds in profile. The smaller rolls frame the temples.
strands=[]
t=np.linspace(0,1,90)
for i in range(15):
    v=(i-7)/7
    angle=-1.28+5.35*t
    r=32-12*t-6*v*v
    path=np.c_[39*v+4+12*np.sin(t*pi)-12*t,60+r*np.cos(angle)-15*v*v,1753+r*np.sin(angle)+8*v-23*v*v]
    strands.append((path,(9.8-2*v*v)*(.62+.38*np.sin(pi*t))))
cord('Swept pompadour',strands,dark,.47,tris=2800,sides=12,ridge=.05)
remove('Silk rose')
# Folded ribbon petals flare outward from the tight spiral at the centre.
def surface(label,v,faces,color,hang,gloss=.34):
    me=bpy.data.meshes.new(label)
    me.from_pydata((np.array(v)*[.001,-.001,.001]).tolist(),[],faces)
    ob=bpy.data.objects.new(label,me);sc.collection.objects.link(ob)
    finish(ob,np.array(v),np.array(color),gloss,0)
    mark(ob,hang,550)
u=np.array([.63,-.776,0])
n=np.array([.776,.63,0])
for ring,count in enumerate([3,5,7]):
    for j in range(count):
        t,h=np.meshgrid(np.linspace(-1,1,27),np.linspace(0,1,12))
        a=2*pi*(j+.33*ring)/count+t*4.18/count+.45*h
        r=(5+10*ring)*(1+.18*np.cos(t*pi))+h*(5+6*ring)
        depth=12+24*h-5*ring-7*t*t+4*np.sin(1.45*pi*h)
        v=[100,52,1708]+u*(r*np.cos(a))[...,None]+n*depth[...,None]+[0,0,1]*(r*np.sin(a))[...,None]
        faces=[(i,i+1,i+28,i+27) for i in range(297) if i%27!=26]
        surface('Rose petal',v.reshape(-1,3),faces,[.46+.05*ring,.005,.018],'head')
roll('Temple sweep',(-72,42,1698),(-.55,.82,.1),(0,0,1),30,1.38,14,.82,35)
roll('Rose foundation',(75,28,1698),(.95,.35,.1),(0,0,1),31,1.3,16,1.4,35)
for j,(s,f,z,r,angle) in enumerate([
(-94,-47,1630,37,1.8),(-107,-76,1576,39,.1),(-92,-68,1515,38,3.7),
(93,-51,1634,35,2.6),(107,-73,1578,37,.65),(87,-59,1517,42,4.2),
(-68,-103,1646,40,2.3),(11,-119,1641,41,.4),(72,-99,1640,38,1.1),
(-87,-112,1585,37,2.9),(-23,-134,1588,38,4.7),(47,-130,1579,46,2.1),
(-59,-105,1531,39,.7),(8,-111,1521,38,2.9),(67,-107,1538,34,1.7)]):
    roll('Pin curl %02d'%j,(s,f,z),(s/96,(f+82)/54 if f>-90 else -1,.14*np.sin(j)),(0,0,1),r,1.32+.18*np.sin(j),r*.53,angle,38)

# Bust and sweetheart opening. Keep the folded edging on the same surface.
for ob in list(sc.objects):
    k=ob.name
    if not k.startswith(('Dress','Chest','Ivory piping','Folded lapel','Coat belt','Coat buckle','Buckle inset','Leather shoulder')):continue
    p=coords(ob);x,f,z=p.T;a=abs(x)
    front=fade(f,12,85)
    if k!='Dress sleeves':
        z+=front*g(z-1325,79)*(-11*g(x,32)+13*g(a-77,42))
        f+=front*(12*g(a-63,49)*g(z-1310,66)-7*g(x,17)*g(z-1340,54))
        x*=1+.058*g(z-1256,78)-.032*g(z-1052,47)
        if k=='Chest':
            c=colors(ob)
            shadow=g(x,6+abs(z-1340)*.12)*g(z-1325,50)*front
            c[:,:3]*=1-.41*shadow[:,None]
            c[:,:3]+=np.outer(g(a-34,30)*g(z-1342,26)*front,[.052,.021,.009])
            tint(ob,c)
    if k=='Dress':
        # Round the high hip and let the gathered skirt fall from it.
        x*=1+.055*g(z-916,72)-.047*g(z-724,119)
        f-=fade(-f,0,95)*(22*g(z-883,93)+9*g(z-966,85))
        z+=fade(z,515,390)*(5*np.sin(19*np.arctan2(x,f))+3*np.cos(9*np.arctan2(x,f)))
    put(ob,p)

for sign in (-1,1):
    remove('Folded lapel '+str(sign))
    ob=bpy.data.objects['Ivory piping '+str(sign)]
    p=coords(ob)
    path=p.reshape(-1,8,3).mean(1)
    t=np.linspace(0,1,len(path))
    path[:,1]+=8
    path[:,2]+=3
    path[:,0]+=sign*t**2*5
    q=path.copy()
    q[:,0]+=sign*37*np.sin(t*pi*.81)
    q[:,1]+=17*np.sin(t*pi)
    q[:,2]-=35*np.sin(t*pi*.95)
    points=np.vstack([path,q])
    faces=[(i,i+1,i+82,i+81) for i in range(80)]
    surface('Satin facing',points,faces,[.37,.008,.015],'chest')
    remove(ob.name)
    cord('Cream piping',[(path,3.2)],(.94,.77,.56),.3,'chest',380)
    cord('Lapel seam',[(q,2.1)],(.17,.002,.009),.3,'chest',360)
a=np.linspace(0,2*pi,100)
cord('Gilt buckle',[(np.c_[22*np.sign(np.sin(a))*abs(np.sin(a))**.34,113+0*a,1051+24*np.sign(np.cos(a))*abs(np.cos(a))**.34],4.2)],(.93,.5,.082),.65,'torso',360)
# Separate contours for the tibia, Achilles tendon, ankle bones and shoe counter.
skin=colors(bpy.data.objects['Legs'])[:,:3].mean(0)
remove('Legs');remove('Ankle straps')
rows=np.array([
# height, lateral position, forward position, lateral radius, depth
[86,183,-28,17,20],[102,182,-25,23,26],[118,181,-23,24,28],
[132,181,-22,22,26],[151,180,-21,20.4,24],[168,178,-20,19.8,23.6],
[185,176,-18,21,25],[211,171,-15,24,29],[253,164,-12,32,39],
[296,157,-10,41,47],[340,151,-7,48,54],[371,146,-4,49,55],
[401,141,-1,48,53],[455,136,1,46,51],[490,133,4,44,50]])
for s in [-1,1]:
    z=np.linspace(86,490,146)
    X,Y,W,D=[np.interp(z,rows[:,0],v) for v in rows.T[1:]]
    for v in [X,Y,W,D]:
        for i in range(8): v[1:-1]=(v[:-2]+2*v[1:-1]+v[2:])*.25
    n=64
    ang=np.arange(n)[None,:]*2*pi/n
    outer=np.sin(ang);front=np.cos(ang);h=z[:,None]
    bone=g(h-121+outer*6,8)*outer**8
    calf=g(h-328+outer*16,59)
    x=s*(X[:,None]+outer*(W[:,None]+2.6*bone+3*calf*fade(-outer,.15,.96)))
    f=Y[:,None]+front*(D[:,None]+3.2*calf*fade(-front,.35,.96))+2.4*front**9*g(h-240,90)
    p=np.stack([x,f,np.broadcast_to(h,x.shape)],-1).reshape(-1,3)
    faces=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(z)-1) for j in range(n)]
    faces.extend([tuple(range(n))[::-1],tuple(range((len(z)-1)*n,len(z)*n))])
    mesh=bpy.data.meshes.new('Calf');mesh.from_pydata((p*[.001,-.001,.001]).tolist(),[],faces)
    obj=bpy.data.objects.new('Calf',mesh);sc.collection.objects.link(obj)
    finish(obj,p,skin,.31,0);mark(obj,'legs',1450)
    a=np.linspace(0,2*pi,81)
    strap=np.c_[s*(179+22*np.sin(a)),-20+26*np.cos(a),162+2*np.sin(a)]
    cord('Ankle strap',[(strap,6.5)],(.36,.005,.012),.52,'shin',420)
    for lift in (-5,5):
        cord('Welt',[(strap+[0,0,lift],1.4)],(.15,.003,.008),.42,'shin',180)
    cord('Strap clasp',[(np.array([[s*201,-15,155],[s*201,-12,169],[s*201,-23,169],[s*201,-24,155],[s*201,-15,155]]),2.2)],(.84,.43,.045),.7,'shin',110)
for k in ('Feet','Heels'):
    ob=bpy.data.objects[k];p=coords(ob);x,f,z=p.T
    x[:]=np.sign(x)*(181+(abs(x)-181)*(1-.22*fade(z,68,113)))
    f[:]=-23+(f+23)*(1-.19*fade(z,70,116))
    put(ob,p)

# Reconcile the high waist, hairline and shoe pitch with the orthographic drawing.
for ob in list(sc.objects):
    k=ob.name
    p=coords(ob);x,f,z=p.T
    side=np.sign(x)
    if ob.get('hang')=='head':
        # Tip her chin up around the hinge below the ear.
        theta=.122*fade(z,1465,1550)
        v,w=f+10,z-1595
        f[:]=v*np.cos(theta)-w*np.sin(theta)-10
        z[:]=v*np.sin(theta)+w*np.cos(theta)+1595
        if k.startswith('Pin curl'):
            x[:]*=1+.095*fade(z,1650,1510)
            z[:]-=24*fade(z,1600,1530)
        if k=='Head':
            x[:]*=1+.066*g(z-1555,35)
        if k.startswith('Brows'):
            a=abs(x)
            z[:]=1665+5*np.sin(np.clip((a-14)/44,0,1)*pi)-4*fade(a,46,58)+(z-1666)*.68
            f[:]+=2
    elif k.startswith(('Dress','Coat','Buckle','Lapel','Satin','Cream','Gilt','Leather shoulder')):
        if k=='Dress sleeves':
            x[:]*=1-.092*g(z-1060,230)
            z[:]+=47*g(z-1050,175)
        else:
            z[:]+=np.interp(z,[0,390,520,795,970,1050,1150,1240,1310,1400,1460],[0,-22,3,56,77,87,63,37,18,9,0])
            f[:]+=fade(f,20,105)*(16*g(z-1290,60)-15*g(z-1180,48))
            x[:]*=1-.064*g(z-1125,57)
            if k=='Dress':
                # Curved princess seams and dark binding at the centre front.
                c=colors(ob)
                seam=g(x,3)*fade(z,1120,1170)*fade(f,55,80)
                c[:,:3]*=1-.70*seam[:,None]
                tint(ob,c)
    elif k=='Chest':
        z[:]+=18*g(z-1320,72)
        f[:]+=fade(f,65,100)*g(z-1350,54)*(16*g(abs(x)-34,28)-3*g(x,6))
        c=colors(ob)
        h=fade(f,78,110)*g(z-1359,37)
        c[:,:3]*=1-.44*(h*g(abs(x)-np.maximum(0,z-1353)**1.43*.13,4))[:,None]
        tint(ob,c)
    elif k.startswith(('Arms','Watch')):
        x[:]*=1-.08*g(z-1090,132)
        z[:]-=36*g(z-909,90)
    elif k.startswith(('Oxblood','Scalloped','Bound','Lock','Keyway','Turn key','Strap rings','Ivory inset')):
        z[:]+=52
        x[:]-=18
        f[:]-=22
    elif k.startswith(('Feet','Heels','Calf','Ankle strap','Strap clasp','Welt')):
        z[:]+=fade(z,0,78)*fade(f,100,-15)*fade(z,235,102)*51
        x[:]+=side*(abs(x)-180)*.22*fade(z,185,80)
        x[:]-=side*10*fade(z,390,174)
        if k=='Heels':
            f[:]+=fade(f,62,151)*20
            x[:]+=side*fade(f,67,155)*15
    put(ob,p)
# Fit the hardware after the last fitting pass.
for ob in list(sc.objects):
    k=ob.name
    p=coords(ob);x,f,z=p.T
    if k=='Leather shoulder strap':
        end=fade(z,1205,1060)
        z[:]-=end*31
        x[:]-=end*18
        f[:]-=end*22
    elif k.startswith(('Ankle strap','Welt','Strap clasp')):
        z[:]=188+(z-187)*2.35
        x[:]=np.sign(x)*(170+(abs(x)-170)*1.11)
        f[:]=-20+(f+20)*1.08
    elif k.startswith('Calf'):
        x[:]=np.sign(x)*(170+(abs(x)-170)*(1+.13*g(z-193,39)))
    else:continue
    put(ob,p)
n=np.array([.776,.63,0])
# The inner rose cup and a rolled centre underneath the overlapping petals.
a=np.linspace(0,2*pi,48,endpoint=False)
t=np.linspace(-1.56,1.56,22)
r=29*np.cos(t)[:,None]
v=[100,52,1708]+(r*np.cos(a))[...,None]*u+(r*np.sin(a))[...,None]*[0,0,1]+(12+15*np.sin(t))[:,None,None]*n
faces=[(i*48+j,i*48+(j+1)%48,(i+1)*48+(j+1)%48,(i+1)*48+j) for i in range(21) for j in range(48)]
surface('Rose heart',v.reshape(-1,3),faces,[.32,.001,.007],'head')
t=np.linspace(0,1,70)
path=[100,52,1708]+((1-t)*17*np.cos(11*t))[:,None]*u+((1-t)*17*np.sin(11*t))[:,None]*[0,0,1]+(25+t*5)[:,None]*n
cord('Rose centre',[(path,3.7)],(.56,.006,.012),.26)
sc.view_settings.view_transform='Standard'
sc.render.engine='BLENDER_EEVEE'
sc.render.image_settings.file_format='PNG'
sc.render.resolution_percentage=100
world=bpy.data.worlds.new('Warm grey');sc.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.46,.42,.4,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.67
cam=bpy.data.objects.new('Portrait',bpy.data.cameras.new('Portrait'))
sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO'
def aim(obj,at):
    obj.rotation_euler=(Vector(at)-obj.location).to_track_quat('-Z','Y').to_euler()
for pos,strength,col in [((3,-5,5),2.65,(1,.92,.84)),((-4,-3,2),1.15,(.82,.89,1)),((-1,4,3),2.4,(1,.91,.8))]:
    lamp=bpy.data.objects.new('Softbox',bpy.data.lights.new('Softbox','SUN'))
    lamp.data.energy=strength;lamp.data.color=col;lamp.data.angle=.35
    sc.collection.objects.link(lamp);lamp.location=pos;aim(lamp,(0,0,0))
def frame(view,at,scale,w,h):
    cam.location=Vector(at)+Vector(view)*7
    aim(cam,at);cam.data.ortho_scale=scale
    sc.render.resolution_x=w;sc.render.resolution_y=h
frame((0,-1,0),(0,0,.9),1.88,800,1600)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF117A.blend'),compress=True)
def render(label):
    sc.render.filepath=str(out/(label+'.png'));bpy.ops.render.render(write_still=True)
for label,v in [('front',(0,-1,0)),('right',(1,0,0)),('left',(-1,0,0)),('back',(0,1,0))]:
    frame(v,(0,0,.9),1.88,800,1600)
    render(label)
    if label!='back':
        frame(v,(0,0,1.56),.51,700,700)
        render(label+'-detail')
