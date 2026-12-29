"""RF007C. Front axis 299 and profile axis 674; dimensions in wardrobe photo pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF007C/realism').resolve()
scale=.00196
def xyz(v):
    return (np.array(v)-[0,0,886])*[scale,-scale,-scale]
def pigment(name,hexcode,r=.52,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*((np.array(list(bytes.fromhex(hexcode)))/255+.055)/1.055)**2.4,1)
    for k,v in [('Base Color',m.diffuse_color),('Roughness',r),('Metallic',metal)]:b.inputs[k].default_value=v
    return m
part='body'
def mesh(n,v,f,m):
    data=bpy.data.meshes.new(n);data.from_pydata(xyz(v).reshape(-1,3).tolist(),[],f)
    data.materials.append(m);data.polygons.foreach_set('use_smooth',np.ones(len(f),bool));data.update()
    o=bpy.data.objects.new(n,data);scene.collection.objects.link(o);o['part']=part
    return o
def grid(n,v,m,close=True):
    h,k=v.shape[:2]
    f=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(h-1) for j in range(k if close else k-1)]
    if close:f.extend([tuple(range(k)),tuple(range((h-1)*k,h*k))[::-1]])
    return mesh(n,v,f,m)
def oval(n,c,size,m,k=22):
    a=np.arange(k)*2*pi/k;t=np.linspace(.01,pi-.01,14)[:,None]
    return grid(n,c+size*np.stack([sin(a)*sin(t),cos(a)*sin(t),0*a-cos(t)],-1),m)
def unit(a):return a/np.maximum(1e-9,np.linalg.norm(a,axis=-1,keepdims=True))
def tube(n,p,r,m,k=9):
    p=np.array(p,float);d=unit(np.gradient(p,axis=0));u=np.eye(3)[np.argmin(abs(d[0]))];v=[]
    for q in d:
        u=unit(u-(q@u)*q);v.append(u)
    a=np.arange(k)*2*pi/k
    return grid(n,p[:,None,:]+np.broadcast_to(r,(len(p),))[:,None,None]*(np.array(v)[:,None,:]*cos(a)[None,:,None]+np.cross(d,v)[:,None,:]*sin(a)[None,:,None]),m)
def panel(n,p,m,depth=1):
    p=np.array(p)
    o=mesh(n,np.vstack([p,p-[0,depth,0]]),[tuple(range(len(p))),tuple(reversed(range(len(p),2*len(p))))]+[(i,i+len(p),(i+1)%len(p)+len(p),(i+1)%len(p)) for i in range(len(p))],m)
    b=o.modifiers.new('Rounded','BEVEL');b.width=.003;b.segments=3
def g(x,w):return np.exp(-(x/w)**2)
def volume(n,table,m,s=1,folds=(),gap=0,power=1,H=70,W=56,slope=0):
    a=np.linspace(gap,2*pi-gap,W,endpoint=bool(gap))[None,:]
    points=np.array(table)
    z=np.linspace(points[0,0],points[-1,0],H)[:,None]
    x,y,w,d=[np.interp(z,points[:,0],row) for row in points.T[1:]]
    r=0*a+0*z
    if folds:
        r+=1.1*sin(a*9+.049*z)+.88*cos(a*12-.035*z)
    for line,turn,amt,spread in folds:
        cross=z-line+turn*sin(a)*s+3*cos(3*a+z*.04)
        r+=amt*(g(cross,spread)-.8*g(cross-spread,spread*.76))*(.87+.2*sin(4*a+line))
    def pw(v):return np.sign(v)*abs(v)**power
    v=np.stack([x*s+(w+r)*pw(sin(a)),y+(d+r)*pw(cos(a)),z+s*slope*sin(a)],-1)
    o=grid(n,v,m,not gap)
    if gap:
        o.modifiers.new('Double fabric','SOLIDIFY').thickness=.005
    return v
import json
block=json.loads((out.parent/'pattern/garden.json').read_text())
def stations(key):
    sect=block['sections'][key];panels=block['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,loop) in enumerate(sect['profile']):
        edges=[panels[n]['vertices'][-2-i] for n in sect['pieces']]
        width=sum(u for u,v in edges)/(.196*loop)
        rows.append((sect['hem']-edges[0][1]/.196,x,y,width,ratio*width))
    return rows
rng=np.random.default_rng(61)
def close(n,p,m,r=1):
    tube(n,np.concatenate([p,p[:1]]),r,m,7)
denim=pigment('Denim','1E2537',.79)
light=pigment('Stone wash','343B4A',.78)
stitch=pigment('Thread','B48854',.64)
brass=pigment('Rivet','BD8B4A',.32,.73)
linen=pigment('Honey linen','C87B22',.68)
fold=pigment('Cuff facing','A75C1D')
turn=pigment('Rolled denim','958E89',.78)
kid=pigment('Kid glove','D5BB84')
green=pigment('Leaves','4E5729')
suede=pigment('Brown suede','955931')
leather=pigment('Heel','704024')
rubber=pigment('Treads','28211D')
lace=pigment('Ochre lace','DEA657')
skin=pigment('Peach','E99E77')
rose=pigment('Rose','C57754')
hair=pigment('Ash blonde','AE7138')
low=pigment('Lowlight','70401B')
high=pigment('Flax','E2AA60')
straw=pigment('Raffia','DBA365')
band=pigment('Ribbon','263322')
pupil=pigment('Hazel','2B2717')
white=pigment('Eye light','FFF9EA')
for m in [denim,light,linen,turn,kid,suede,straw,hair,skin]:
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=87;noise.inputs['Detail'].default_value=6
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    f=.82 if m==skin else .59
    for stop,t,c in zip(ramp.color_ramp.elements,[.29,.7],[f,2-f]):
        stop.position=t;stop.color=(*(np.array(m.diffuse_color[:3])*c),1)
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.42;bump.inputs['Distance'].default_value=.00092
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
def sewn(n,p,m,d=4):
    panel(n,p,m,d);close('Felled edge',p,stitch,.77)
def stud(p):oval('Stud',p,(3.42,2.03,3.42),brass,11)
shirt=volume('Henley',stations('jacket'),linen,folds=[(215,21,1.9,7),(253,-17,2.3,8),(288,23,2.3,8),(313,-15,3.3,7),(331,17,3,6)],power=.89,H=105)
volume('Collarbone',[(126,0,-11,24,27),(155,0,-10,24,30),(178,0,-3,26,41),(192,0,-2,29,53),(205,0,3,14,57),(221,0,6,2,59)],skin)
volume('Hips',[(342,0,-2,68,69),(372,0,0,73,71),(398,0,-1,84,71),(422,0,-2,90,67),(451,0,-4,91,59),(469,0,-4,68,42),(478,0,-4,25,22)],denim,power=.87)
waist=volume('Belt',[(344,0,-1,70,70),(354,0,0,73,73),(369,0,0,75,74),(372,0,0,74,72)],light,power=.87,H=13)
for row in (1,11):close('Waist',waist[row],stitch)
tube('Fly',[(0,72,373),(0,72,410),(0,64,436),(0,53,451)],1.4,light)
tube('Fly seam',[(15,71,373),(15,72,409),(13,67,432),(9,64,439),(0,63,442)],.9,stitch)
# Form the tapered bib on the cloth surface.
for s in (1,-1):
    a,t=np.meshgrid(np.linspace(-1,1,61),np.linspace(0,1,49))
    x=(55+9*t-6*sin(pi*t))*a;z=231+116*t if s==1 else 234+113*t-39*abs(a)*(1-t)
    y=np.interp(z,[182,216,231,255,280,306,333,347],[39,66,77,84,84,83,76,70] if s==1 else [65,83,82,81,77,78,79,76])
    v=np.stack([x,s*(y-(13+14*t)*a*a),z],-1)
    grid('Bib',v,denim,False).modifiers.new('Denim thickness','SOLIDIFY').thickness=.01
    for row in [0,6,-1]:tube('Bib seam',v[row],.83,stitch)
    for col in [0,-1]:tube('Bib binding',v[:,col],1.85,light)
    p=[(s*x,d,z) for x,d,z in [(19,35,169),(35,44,182),(41,58,201),(32,58,195),(25,62,203)]]
    panel('Point collar',p,linen,6);close('Collar stitch',p,fold,.8)
    p=np.array([(s*x,d,z) for x,d,z in [(46,65,238),(51,57,210),(59,37,190),(60,4,174),(57,-49,180),(45,-80,198),(-12,-86,250)]])
    for k in range(-6,7,3):tube('Strap',p+[k,0,0],2.96,denim)
    for k in [-6,6]:tube('Strap edge',p+[k,2,0],.74,stitch)
    close('Slide',[(s*x,d,z) for x,d,z in [(36,71,218),(55,66,218),(54,70,230),(36,75,230)]],brass,1.51)
    stud((s*45,72,238));stud((s*38,78,264))
    tube('Loop',[(s*35,65,344),(s*37,71,360),(s*39,67,378)],4.1,denim)
    stud((s*60,50,355));stud((s*71,44,384))
    tube('Slash pocket',[(s*x,d,z) for x,d,z in [(42,65,374),(52,64,394),(63,57,405),(74,50,413),(86,31,419)]],1.15,stitch)
    sewn('Back pocket',[(s*x,d,z) for x,d,z in [(22,-78,395),(74,-67,396),(76,-71,448),(60,-77,461),(29,-79,454)]],light,-25)
sewn('Patch',[(-41,87,262),(41,87,262),(39,85,321),(30,86,328),(-30,86,328),(-39,85,321)],denim,15)
for x in [-19,19]:tube('Pen channel',[(x,89,263),(x,89,290),(x,87,328)],1,stitch)
sewn('Pocket lip',[(-41,90,259),(41,90,259),(41,90,268),(-41,90,268)],light,16)
for s in [-1,1]:
    part='arm'
    sleeve=volume('Shirtsleeve',stations('arm'),linen,s,[(226,20,2,12),(262,-14,1.9,9),(289,21,3,9),(304,-14,3.2,8),(317,10,4,6)],slope=-6,H=97)
    cuff=volume('Roll',[(318,104,-5,25,34),(322,106,-4,29,37),(330,108,-3,27,36),(341,111,-1,30,37),(352,113,1,26,31),(356,114,1,23,28)],linen,s,[(326,-4,2,4),(340,6,2,4)],slope=-9,H=30)
    for j in [3,14,27]:close('Turn',cuff[j],fold,.85)
    volume('Arm',[(333,110,0,17,21),(354,114,4,19,22),(371,121,7,19,21),(390,128,10,17,20),(419,139,16,13,15),(442,145,20,13,15)],skin,s,slope=-6)
    part='hands'
    v=volume('Hand',[(420,141,16,18,21),(425,142,17,18,22),(445,148,20,15,20),(453,150,22,16,21),(474,154,26,20,26),(488,155,29,19,26),(497,155,29,13,24)],kid,s,H=45,slope=-3)
    for j in [1,14]:close('Bound wrist',v[j],green,1.51)
    for x,d,z in [(145,42,473),(157,51,470),(147,46,457)]:
        for q in [-1,1]:
            tube('Leaf',[(x*s,d,z),((x+5*q)*s,d+1,z-4),((x+7*q)*s,d,z-9)],[.65,3.18,.38],green)
        tube('Stem',[(x*s,d,z+6),(x*s,d+1,z-7)],.76,green)
    for i,(name,l) in enumerate(zip(['index','middle','ring','little'],[36,41,38,30])):
        t=np.linspace(0,1,19)
        p=np.c_[s*(150+4*i+5*sin(pi*t)-11*t*t),47-12*i+5*t,486+t*l]
        tube(name,p,6.61-1.11*t+sin(t*4*pi)*.31,kid)
        oval(name,p[-1],(5.42,5.4,5.3),kid,11)
    tube('thumb',[(s*140,27,455),(s*132,37,472),(s*131,44,489),(s*132,46,500)],[8,7.5,6.6,5.8],kid)
    oval('thumb',(132*s,46,500),(5.8,5.8,6),kid,11)
    part='leg'
    leg=volume('Dungarees',stations('legs'),denim,s,[(415,22,1.8,9),(446,-21,2.3,8),(472,14,1.7,11),(560,-20,2,16),(618,31,3,11),(640,-22,2.7,10),(664,17,4,10),(695,-23,4,12),(729,9,4,9),(750,-12,4,8)],power=.92,H=162)
    tube('Inseam',leg[:,14 if s>0 else 42],.95,stitch)
    for z,b,d in [(503,606,0),(505,533,4)]:
        p=[(s*x,y+d,t) for x,y,t in [(70,57,z),(71,57,b-4),(79,53,b),(108,20,b-2),(108,20,z)]]
        sewn('Utility',p,light if d else denim,65 if d==0 else 6)
    stud((s*81,54,523))
    v=volume('Selvedge',[(757,70,-14,33,39),(760,70,-14,42,47),(781,70,-14,38,42),(787,70,-14,34,40)],turn,s,slope=2,H=17)
    for j in [1,15]:close('Edge',v[j],light,.85)
    part='boots'
    volume('Ankle',[(776,70,-13,24,29),(793,71,-12,25,34),(809,72,-11,24,34)],leather,s)
    volume('Boot',[(793,71,-12,22,35),(815,73,-10,23,39),(830,76,-8,24,44),(844,80,6,25,59),(851,82,13,27,68),(861,83,14,29,72),(868,83,14,29,73)],suede,s,power=.82)
    v=volume('Outsole',[(865,83,14,30,74),(871,83,14,31,75),(883,83,14,30,74)],rubber,s,power=.79,H=8)
    close('Welt',v[1],leather,2.1)
    for i in range(8):oval('Grip',(83*s,-47+18*i,882),(29,7,4),rubber,11)
    for i in range(7):
        z=793+i*8;d=20+3*i+.54*i*i
        for j in [-1,1]:
            oval('Hook',(s*(71+i+j*16),d,z),(2,2,2),brass,9)
            tube('Lace',[(s*(71+i+j*16),d,z),(s*(72+i),d+8,z+4),(s*(73+i-j*16),d+5,z+8)],1.18,lace)

part='head'
a=np.arange(216)*pi/108
z=np.linspace(34,147.3,146)[:,None]
profile=np.array([[34,8,-41,18],[46,30,-57,34],[59,36,-63,41],[73,38,-62,43],[91,37,-60,43],[103,37,-55,46],[112,35,-44,47],[123,31,-28,48],[137,24,-9,50],[143,17,9,49],[146,13,17,44],[147.3,10,15,34]])
w,b,f=[sum(np.interp(z+i,profile[:,0],col) for i in [-1,0,1])/3 for col in profile.T[1:]]
x=w*sin(a);u=abs(x)
y=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    5.6*g(u-21,12)*g(z-101,10)-2.9*g(u-15,9)*g(z-92,4)+2.6*g(u-16,9)*g(z-82,5)
    +5*g(x,5)*g(z-95,11)+9.6*g(x,5.5)*g(z-103,4.5)+4*g(u-6,3.5)*g(z-107,3.4)
    +4.5*g(u-4,10)*g(z-119+.005*u*u,2.7)+4.4*g(x,11)*g(z-124+.008*u*u,2.6)-1.3*g(z-121+.006*u*u,1.1)*g(x,16)
    -1.35*g(u-10-.54*(z-107),1.38)*g(z-114,9)-2.35*g(u-20,2.4)*g(z-118,4)
    +3.31*g(x,15)*g(z-137,6)-1.9*g(z-130,2.2)*g(x,12))
h=z-9*g(z-145,15)*(1-cos(a))
o=grid('Garden jaw',np.stack([x,y,h],-1),skin)

img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size
buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pixels=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(298+x)*iw/1734;yy=h*ih/907
i=xx.astype(int);j=yy.astype(int)
rgb=sum(pixels[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for k in [0,1] for r in [0,1])
amount=np.clip((cos(a)-.18)*1.85,0,.96)*np.clip((149-h)/12,0,1)
col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
col[:,:,:3]+=amount[:,:,None]*(np.maximum(rgb,0)**2.2*.91-col[:,:,:3])
col[:,:,:3]*=rng.normal(1,.052,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',col.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
clr=m.node_tree.nodes.new('ShaderNodeVertexColor');clr.layer_name='Complexion'
m.node_tree.links.new(clr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for s in [-1,1]:
    oval('Ear',(s*35,-4,111),(6.2,9,10),skin)
    oval('Concha',(s*38,2,110),(3,3,6),rose)
    t=np.linspace(-1,1,21)
    tube('Lash',np.c_[s*(16+7*t),39.8-3*t-2*t*t,89.2+1.65*t*t-.68*t],.12+.32*(1-t*t),low)
    oval('iris',(s*16,39.3,90.3),(2.59,1.1,1.91),pupil)
    oval('Catchlight',(s*16-.92,40.43,89.8),(.54,.2,.35),white,9)
    oval('Nostril',(s*5.9,51,107.5),(1.71,.83,.62),low,9)
    for k in range(67):
        xx=s*rng.uniform(6,29);zz=rng.uniform(97,111)
        q=int(np.clip(np.arcsin(xx/36)*108/pi,-65,65));d=y[int((zz-34)/115*145),q]
        oval('Freckle',(xx,d,zz),(.37,.28,.31),rose,6)
oval('Roots',(0,-20,74),(42,46,50),low)
oval('Nape',(0,-37,110),(43,31,42),hair)
# Loop and plait the two side sections in and out of the shoulder straps.
for s in [-1,1]:
    for k in range(23):
        t=np.linspace(0,1,22)
        p=np.c_[s*(8+34*sin(t*1.91)+k*.28+3.1*sin(6*t+k*.1)),38-k*2.8-19*t,47+(94+k*.85)*t]
        tube('Temple sweep',p,3.3-2*t,[hair,low,hair,high][k%4])
    t=np.linspace(0,1,115)
    for j in range(3):
        phase=t*19+j*2*pi/3
        cx=40+12*t+6*t*t
        d=np.interp(t,[0,.13,.3,.47,.64,.87,1],[-24,1,28,56,72,81,83])
        p=np.c_[s*(cx+7*sin(phase)),d+5*sin(phase*2),124+109*t-2*cos(phase*2)]
        r=6.9-2.78*t
        tube('Plait',p,r,[hair,high,hair][j],10)
        for k in range(10):
            a=k*pi/5+.32*sin(t*22+k)
            tube('Wisp',p+np.c_[r*sin(a),r*cos(a),.51*sin(a)],.42,[low,hair,high][k%3],5)
    oval('Tie',(58*s,83,232),(6.62,7,4),leather)
    for k in range(22):
        t=np.linspace(0,1,23)
        a=2*pi*k/22
        p=np.c_[s*(58+4*sin(t*4)+(3+6*sin(pi*t))*sin(a)),84+t*5+cos(a)*(3+6*sin(pi*t)),234+t*rng.uniform(37,56)]
        tube('Ends',p,2.31*(1-t**3)+.11,[high,hair,low,hair][k%4],6)
# A woven dome pitched back to let the sun reach her face.
# Fit cranial vault and scalp to the inside of the angled hat.
for ob in scene.objects:
    if ob.name.split('.')[0] not in ('Garden jaw','Roots','Temple sweep','Nape'):continue
    data=np.empty(3*len(ob.data.vertices),'f')
    ob.data.vertices.foreach_get('co',data)
    q=data.reshape(-1,3)/[scale,-scale,-scale]+[0,0,886]
    a,b,c=q.T
    u=.81*(b+8)-.59*(c-98);v=-.59*(b+8)-.81*(c-98)
    r=np.hypot(a,u)
    shrink=np.minimum(1,(43+np.maximum(-v,0)*.9)/np.maximum(r,.01))
    a*=shrink;u*=shrink
    v=np.minimum(v,44)
    b[:]=.81*u-.59*v-8;c[:]=98-.59*u-.81*v
    ob.data.vertices.foreach_set('co',xyz(q).astype('f').ravel());ob.data.update()
def strawhat(t,r,h):
    return np.stack([r*sin(t),-8+.81*r*cos(t)-.59*h+0*t,98-.59*r*cos(t)-.81*h+0*t],-1)
a=np.arange(137)*2*pi/137
t=np.linspace(0,1,32)[:,None]
brim=strawhat(a,38+64*t,-11*t*t+1.4*sin(3*a)*t)
grid('Brim',np.concatenate([brim,brim[:,:1]],axis=1),straw,False).modifiers.new('Braid depth','SOLIDIFY').thickness=.004
for i,p in enumerate(brim):
    close('Braid ridge',p,high if i%4 else hair,.68 if i<31 else 1.74)
h=np.linspace(0,60,47)[:,None]
dome=strawhat(a,np.interp(h,[0,30,43,53,59,60],[53,49,47,42,34,2]),h)
grid('Crown',dome,straw)
for p in dome[15:]:close('Coil',p,high,.66)
ribbon=strawhat(a,54-h[:15]*.098,h[:15])
grid('Grosgrain',np.concatenate([ribbon,ribbon[:,:1]],axis=1),band,False)
for p in ribbon[::14]:close('Piping',p,band,1.2)

scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.30,.29,1)
def aim(o,z):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for p,e in [((-2,-3,3.5),220),((3,-3,1.5),125),((2,1,3),190)]:
    bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=2;aim(o,1)
bpy.ops.object.camera_add(location=(0,-5,1));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.view_settings.look='AgX - Medium High Contrast'
for n,x,z,w,h,f in [('front',0,.844,600,1024,1.815),('portrait',.61,1.504,700,800,.521),('side',5,.844,600,1024,1.815),('back',0,.844,600,1024,1.815)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF007C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
