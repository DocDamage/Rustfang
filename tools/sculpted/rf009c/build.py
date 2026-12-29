"""RF009C. Front axis 296 and profile axis 675; dimensions in wardrobe photo pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF009C/realism').resolve()
scale=.00195
def xyz(v):
    return (np.array(v)-[0,0,890])*[scale,-scale,-scale]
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
block=json.loads((out.parent/'pattern/line.json').read_text())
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
def strip(v,z0,h,start=0,end=1,lead=0,closed=False):
    rows,cols=v.shape[:2]
    U,V=np.meshgrid(np.linspace(start,end,76),np.linspace(0,1,13))
    angles=U*(cols if closed else cols-1)
    j=angles.astype(int).clip(0,cols-1);k=(j+1)%cols
    z=v[:,:,2].mean(1)
    level=z0+h*V+lead*sin(2*pi*U)
    i=np.searchsorted(z,level).clip(1,len(z)-1)
    def section(a):
        return v[i-1,a]+(v[i,a]-v[i-1,a])*((level-z[i-1])/(z[i]-z[i-1]))[:,:,None]
    panel=section(j)+(section(k)-section(j))*(angles-j)[:,:,None]
    mid=v[:,:,:2].mean(1)[i]
    panel[:,:,:2]+=1.8*unit(panel[:,:,:2]-mid)
    grid('Reflector',panel,tape,False)
    tube('Tape stitch',panel[0],.64,steel,6)
    tube('Tape stitch',panel[-1],.64,steel,6)
canvas=pigment('Canvas','BE8852',.72)
shade=pigment('Button flap','AC7542',.75)
thread=pigment('Top stitch','835427')
tee=pigment('Shirt','59525A')
tape=pigment('Retroreflective','BDB4B7',.51,.25)
steel=pigment('Brushed steel','B28F69',.33,.74)
brass=pigment('Forged brass','D89B42',.31,.74)
web=pigment('Fall arrest','211F26',.77)
binding=pigment('Binding','3B363B',.74)
thigh=pigment('Saddle webbing','644839',.66)
stitch=pigment('Saddle seam','AC8558')
navy=pigment('Cargo','28273B',.77)
patch=pigment('Pocket panel','333046',.82)
glove=pigment('Buckskin','DB950B',.59)
grain=pigment('Fold','B37109')
boot=pigment('Boot','543B2F',.58)
heel=pigment('Heel','382922')
rubber=pigment('Cleat','211F1F')
hat=pigment('Blue hardhat','164082',.29)
ridge=pigment('Raised comb','193662',.34)
skin=pigment('Sun tan','CA8159')
ear=pigment('Concha','97523E')
dark=pigment('Ash','3B3434',.61)
gray=pigment('Gray','615859',.61)
silver=pigment('Gray tips','A29993',.62)
eye=pigment('Iris','2C1811',.24)
white=pigment('Light','F4EFEA')
for m in [canvas,glove,web,thigh,navy,patch,boot,skin,gray,hat]:
    nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=77;noise.inputs['Detail'].default_value=5
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    f=.84 if m in (hat,skin) else .65
    for stop,t,c in zip(ramp.color_ramp.elements,[.31,.71],[f,2-f]):
        stop.position=t;stop.color=(*(np.array(m.diffuse_color[:3])*c),1)
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.0012
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],bs.inputs['Normal'])
def sewn(name,p,m,trim,d=7):
    panel(name,p,m,d)
    close('Stitch line',p,trim,.93)
def frame(x,y,z,w,h,s=1,r=2.22,m=steel):
    p=[(x+s*u,y,z+v) for u,v in [(-w+2,-h),(w-2,-h),(w,-h+2),(w,h-2),(w-2,h),(-w+2,h),(-w,h-2),(-w,-h+2)]]
    close('Buckle',p,m,r)
def harness(line,width,axis=(1,0,0),m=web):
    p=np.asarray(line,float)
    n=unit(np.gradient(p,axis=0));b=unit(np.cross(n,axis));u=np.cross(b,n)
    q=p[:,None,:]+u[:,None,:]*np.linspace(-width/2,width/2,7)[None,:,None]
    grid('Webbing',q,m,False).modifiers.new('Thickness','SOLIDIFY').thickness=.009
    for j in [0,-1]:tube('Binding',q[:,j],1.51,binding,7)
volume('Twill shirt',stations('jacket'),canvas,folds=[(213,23,1.8,10),(247,-18,2,11),(302,19,2,10),(316,-22,2,9),(337,21,3,9),(352,-11,3.1,8),(408,15,2,8)],power=.89,H=139)
volume('Neck',[(128,0,-13,28,33),(153,0,-8,29,36),(171,0,0,32,48),(188,0,4,30,57),(205,0,9,15,64),(218,0,11,3,66)],skin)
for s in [-1,1]:
    sewn('Point collar',[(s*x,y,z) for x,y,z in [(31,28,157),(49,37,174),(67,53,199),(34,64,193),(5,81,222)]],canvas,thread,12)
    sewn('Utility pocket',[(s*x,y,z) for x,y,z in [(25,92,247),(64,69,246),(66,70,309),(31,93,302)]],canvas,thread,13)
    sewn('Flap',[(s*x,y,z) for x,y,z in [(25,95,244),(62,76,245),(62,76,267),(24,94,266)]],shade,thread)
for x in [-9,9]:
    tube('Placket',[(x,y,z) for y,z in [(77,220),(92,252),(95,274),(93,300),(86,344),(76,398),(87,431)]],1,thread)
for y,z in [(79,231),(95,270),(90,319),(83,420)]:oval('Button',(0,y,z),(3.21,2.4,3.2),steel,11)
volume('Seat',[(402,0,-6,86,75),(433,0,-6,97,79),(472,0,-6,99,76),(495,0,-6,95,68),(517,0,-8,62,42)],navy,power=.94)
belt=volume('Pad',[(356,0,-3,87,86),(364,0,-3,94,93),(391,0,-4,96,95),(399,0,-4,93,89)],web,power=.88,H=15)
for i in [2,12]:close('Rim',belt[i],binding,1.7)
frame(0,96,379,17.4,17.81,r=2.93)
harness([(-73,67,258),(-45,92,255),(0,101,254),(45,92,255),(73,67,258)],18,(0,0,1))
frame(0,108,254,7.44,10.3)
t=np.linspace(0,2*pi,37)
oval('Spacer',(0,-92,279),(21,9,21),binding)
tube('Dorsal ring',np.c_[18*cos(t),-99+t*0,279+18*sin(t)],3.91,brass,10)
for s in [-1,1]:
    harness([(s*x,d,z) for x,d,z in [(77,56,372),(74,60,336),(70,72,302),(66,82,266),(61,78,229),(59,53,196),(56,15,179),(53,-35,173),(45,-71,193),(20,-88,244),(0,-95,279),(-32,-84,315),(-64,-70,357)]],21)
    frame(65*s,89,250,12.44,17.6,s)
    frame(75*s,67,377,10.32,17.8,s)
    frame(73*s,73,398,11.71,9,s,2.44,brass)
    tube('Lanyard',[(s*x,d,z) for x,d,z in [(72,73,396),(57,89,402),(60,98,422),(68,101,445),(81,93,466),(99,78,478),(117,44,476),(122,15,468),(120,-8,441),(113,-17,421),(96,-15,409)]],4.38,stitch,12)
    tube('Latch',[(s*x,d,z) for x,d,z in [(96,-15,409),(95,-15,396),(105,-12,393),(112,-10,421),(106,-11,424),(96,-15,409)]],3,brass)
    part='arm'
    v=volume('Arm twill',[(z,x,y,w,d) if i else (199,86,-6,8,20) for i,(z,x,y,w,d) in enumerate(stations('arm'))],canvas,s,[(235,11,1.6,8),(258,-12,2,7),(306,-17,3,7),(326,17,4,9),(345,-19,4,9),(360,14,4,8),(373,-15,5,7),(388,12,4.3,8),(402,-8,3.4,6)],slope=-6,H=131)
    strip(v,275,23,lead=-4*s,closed=True)
    v=volume('Lapped cuff',[(392,149,20,24,29),(419,154,22,21,24),(433,155,22,18,23)],canvas,s,slope=-6,H=19)
    for i in [1,16]:close('Cuff seam',v[i],thread)
    part='hands'
    v=volume('Hand',[(417,153,20,26,30),(424,154,20,25,31),(450,158,24,18,25),(461,160,24,20,27),(481,162,25,23,29),(497,161,26,18,26)],glove,s,[(449,5,2,5),(458,-4,1.41,5)],H=29,slope=-5)
    close('Gauntlet edge',v[0],web,1.93)
    tube('Side welt',v[:,14 if s==1 else 42],1.14,grain)
    for i,(name,l) in enumerate(zip(['index','middle','ring','little'],[42,48,45,36])):
        t=np.linspace(0,1,23)
        p=np.c_[s*(155+4*i+4*sin(t*pi)-13*t*t),48-14.24*i-5*t,485+l*t]
        tube(name,p,7.64-t*1.51+.26*sin(t*7*pi),glove,11)
        tube(name,p+[s*6,1,0],.65,grain,6)
        oval(name,p[-1],(6,6,6),glove,12)
    tube('thumb',[(s*146,33,458),(s*138,43,477),(s*135,46,492),(s*133,44,502)],[10.4,9.1,8,7],glove,13)
    oval('thumb',(s*133,44,502),(7,7,7),glove,12)
    part='leg'
    leg=volume('Cargo',stations('legs'),navy,s,[(447,20,1.81,9),(461,-21,2,8),(483,16,2.3,9),(539,-22,2.4,9),(579,26,2.61,13),(615,-22,3,11),(649,25,3.6,11),(673,-22,3.8,10),(695,9,3,11),(741,-11,3.5,9),(766,14,4,7)],power=.91,H=161)
    strip(leg,708,25,closed=True)
    tube('Outseam',leg[:,14 if s>0 else 42],1.1,binding)
    # Inclined saddle around each leg. Inside edge dips under the seat.
    a=np.arange(68)*2*pi/68
    z=np.linspace(471,494,6)[:,None]-36*s*cos(a)
    q=np.stack([s*51+58*cos(a)+0*z,-5+81*sin(a)+0*z,z],-1)
    grid('Leg strap',q,thigh,False).modifiers.new('Weight','SOLIDIFY').thickness=.006
    for i in [0,-1]:close('Strap thread',q[i],stitch,1.22)
    oval('Slide mount',(s*80,67,441),(13,8,16),web)
    harness([(s*x,d,z) for x,d,z in [(74,67,398),(79,76,419),(88,72,439),(96,56,462)]],24)
    frame(81*s,74,441,10,12,s,2.29)
    for z,b,d in [(502,603,0),(503,534,6)]:
        sewn('Cargo pocket',[(s*x,d+y,h) for x,y,h in [(83,70,z),(119,24,z+4),(121,21,b),(86,68,b-3)]],patch if d else navy,binding,72 if not d else 7)
    part='boots'
    volume('Throat',[(770,84,-16,32,39),(782,84,-15,34,41),(800,85,-14,29,36)],heel,s,H=17)
    v=volume('Boot',[(778,84,-16,29,35),(805,85,-14,26,36),(829,87,-9,27,43),(844,91,2,28,58),(854,95,8,29,72),(863,98,10,31,78),(878,98,10,31,79)],boot,s,power=.81)
    v=volume('Sole',[(873,98,10,32,78),(878,98,10,33,80),(888,98,10,32,78)],rubber,s,H=9,power=.81)
    close('Welt',v[1],heel,1.91)
    for j in range(7):oval('Cleat',(98*s,-56+21*j,886),(31,8,4),rubber,10)
    for i in range(8):
        z=787+8*i;d=19+1.79*i+.39*i*i
        for j in [-1,1]:
            oval('Eyelet',(s*(84+i+j*17),d,z),(2.3,2,2.3),brass,10)
            tube('Lace',[(s*(84+i+j*17),d,z),(s*(85+i),d+8,z+4),(s*(86+i-j*17),d+6,z+8)],1.23,stitch,6)
    part='body'

part='head'
a=np.arange(228)*pi/114
z=np.linspace(42,155,154)[:,None]
profile=np.array([[42,15,-26,5],[53,33,-42,21],[67,39,-54,29],[81,41,-57,34],[92,42,-55,38],[103,44,-52,42],[114,44,-46,47],[124,40,-39,51],[136,35,-20,57],[144,29,-5,55],[151,21,8,48],[155,10,17,32]])
w,b,f=[sum(np.interp(z+i,profile[:,0],col) for i in [-1,0,1])/3 for col in profile.T[1:]]
x=w*sin(a);u=abs(x)
y=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    6.4*g(u-23,13)*g(z-102,9)-3*g(u-18,10)*g(z-90,4)+3.7*g(u-16,11)*g(z-81,4)
    +5.1*g(x,5.3)*g(z-94,11)+9.3*g(x,7)*g(z-101,4.7)+5.76*g(u-7.8,4.5)*g(z-104,3.5)
    +4*g(u-4,11)*g(z-117-.007*u*u,2.8)+4.1*g(x,12)*g(z-123,3.4)-1.34*g(z-120-.004*u*u,1.32)*g(x,18)
    -1.8*g(u-12-.55*(z-105),1.54)*g(z-113,9)-1.42*g(u-21,2)*g(z-122,5)
    +4.5*g(x,15)*g(z-137,6)-1.86*g(z-129,1.81)*g(x,14)
    -.84*g(z-96-.007*(u-18)**2,1.1)*g(u-19,11)-.77*g(z-100-.009*(u-17)**2,1)*g(u-19,9))
h=z-6*g(z-149,18)*(1-cos(a))
o=grid('Worker jaw',np.stack([x,y,h],-1),skin)
img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size
buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pixels=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(294+x)*iw/1734;yy=h*ih/907
i=xx.astype(int);j=yy.astype(int)
rgb=sum(pixels[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for k in [0,1] for r in [0,1])
amount=np.clip((cos(a)-.18)*1.85,0,.96)*np.clip((155-h)/12,0,1)
col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
col[:,:,:3]+=amount[:,:,None]*(np.maximum(rgb,0)**2.2*.96-col[:,:,:3])
col[:,:,:3]*=rng.normal(1,.052,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',col.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
clr=m.node_tree.nodes.new('ShaderNodeVertexColor');clr.layer_name='Complexion'
m.node_tree.links.new(clr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for s in [-1,1]:
    oval('Ear',(s*42,-13,120),(9,13,15),skin)
    oval('Ear bowl',(s*46,-9,119),(5,8,8),ear)
    t=np.linspace(0,2*pi,28)
    tube('Earring',np.c_[s*(42+3.5*sin(t)),-5+5.5*sin(t),139-7.1*cos(t)],1.36,brass)
    t=np.linspace(-1,1,24)
    tube('Brow',np.c_[s*(18+10*t),35.1-5*t-2*t*t,79+3*t*t+.3*t],.28+1.19*(1-t*t),dark)
    oval('iris',(s*18,33,89.76),(2.65,1.2,1.91),eye)
    oval('Catchlight',(s*18-.84,34.26,89),(.48,.26,.38),white,9)
    oval('Nostril',(s*7.6,48,104.6),(2.3,1.3,.97),ear)
oval('Under curls',(0,-35,119),(45,35,39),gray)
# Cropped silver hair with a side part.
for k in range(86):
    a=1.1+4.08*k/85
    t=np.linspace(0,1,26)
    phase=9*t+k
    r=39+13*sin(t*pi*.89)+3*sin(phase)+k%3
    z=86-18*cos(a)+t*rng.uniform(33,57)
    p=np.c_[r*sin(a)+4*cos(phase)*cos(a),-7+r*cos(a)-4*cos(phase)*sin(a),z+3*sin(phase)]
    w=6.2-4*t**6
    tube('Wave',p,w,[dark,gray,gray][k%3],8)
    for j in range(3):
        q=a+.47*sin(t*7+k)+j*.66-.71
        tube('Gray strand',p+np.c_[w*sin(q),w*cos(q),t*0],.27+.19*sin(pi*t),silver if j else dark,5)
for s in [-1,1]:
    for i in range(16):
        t=np.linspace(0,1,25)
        p=np.c_[9+s*(t*(45-9*s)+3*sin(t*5+i*.2)),34-19*t*t+i*.44,53+t*(28+6*s*-1)+i*.41+1.84*sin(t*8+i*.24)]
        tube('Fringe',p,2.3-1.96*t,[dark,gray,silver,gray][i%4],7)
# Sloped safety helmet and projecting peak.
a=np.arange(106)*pi/53
def helmet(t,a):
    r=np.sin(t*1.53)
    return np.stack([55*r*sin(a),-10+67*r*cos(a),32+57*(1-cos(t*1.55))-27*r*cos(a)],-1)
t=np.linspace(0,1,49)[:,None]
dome=helmet(t,a)
grid('Cobalt',dome,hat)
for j in (0,5,101,48,53,58):tube('Comb',dome[:,j],2.51 if j in (0,53) else 1.71,ridge,9)
t=np.linspace(0,1,8)[:,None]
p=np.stack([(51+10*t)*sin(a),-10+(63+10*t+12*t*cos(a))*cos(a),87.7-27*cos(a)+t*(4-9*cos(a))],-1)
grid('Visor',np.concatenate([p,p[:,:1]],axis=1),hat,False).modifiers.new('Brim','SOLIDIFY').thickness=.005
close('Lip',p[-1],ridge,1.86)
for i in range(8):
    a=np.linspace(i*pi/4-.209,i*pi/4+.209,15)[None,:]
    t=np.linspace(.808,.946,7)[:,None]
    p=helmet(t,a);p[:,:,:2]+=1.35*unit(p[:,:,:2])
    grid('Patch',p,tape,False)

scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.30,.29,1)
def aim(o,z):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for p,e in [((-2,-3,3.5),176),((3,-3,1.5),110),((2,1,3),190)]:
    bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=2;aim(o,1)
bpy.ops.object.camera_add(location=(0,-5,1));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.view_settings.look='AgX - Medium High Contrast'
for n,x,z,w,h,f in [('front',0,.844,600,1024,1.839),('portrait',.61,1.505,700,800,.521),('side',5,.844,600,1024,1.839),('back',0,.844,600,1024,1.839)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF009C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
