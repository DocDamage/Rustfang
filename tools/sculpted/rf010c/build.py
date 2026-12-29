"""RF010C. Front axis 263 and profile axis 653; dimensions in wardrobe photo pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF010C/realism').resolve()
scale=.00216
def xyz(v):
    return (np.array(v)-[0,0,889])*[scale,-scale,-scale]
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
block=json.loads((out.parent/'pattern/waders.json').read_text())
def stations(key):
    sect=block['sections'][key];panels=block['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,loop) in enumerate(sect['profile']):
        edges=[panels[n]['vertices'][-2-i] for n in sect['pieces']]
        width=sum(u for u,v in edges)/(.216*loop)
        rows.append((sect['hem']-edges[0][1]/.216,x,y,width,ratio*width))
    if key=="legs":
        rows=[(z,x,y,w,d*min(1,.80+.2*max(z-433,0)/45)) for z,x,y,w,d in rows]
    return rows
rng=np.random.default_rng(61)
def close(n,p,m,r=1):
    tube(n,np.concatenate([p,p[:1]]),r,m,7)
plaid=pigment('Flannel','A13622',.8)
thread=pigment('Top stitch','6D4336')
canvas=pigment('Coated waders','504C38',.5)
edge=pigment('Rubber binding','333022')
web=pigment('Belt','29272A',.76)
brass=pigment('Tarnish','A4895A',.42,.66)
glove=pigment('Orange glove','E66509',.43)
shade=pigment('Latex welt','A53F03')
boot=pigment('Black rubber','1F1D22',.29)
sole=pigment('Heel','171718')
mud=pigment('Scuff','494138')
skin=pigment('Sepia','85492F')
ear=pigment('Ear bowl','532B1A')
hair=pigment('Kinky black','181210',.62)
tips=pigment('Espresso','2E201A',.68)
eye=pigment('Iris','21100A',.2)
white=pigment('Eye light','FFF6E8')
hat=pigment('Helmet','F3AD00',.33)
gold=pigment('Ribs','D4880B',.41)
for m in [canvas,web,glove,boot,skin,hair,tips,hat]:
    nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=59;noise.inputs['Detail'].default_value=5
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    f=.86 if m in (skin,hat,glove) else .73
    for stop,t,c in zip(ramp.color_ramp.elements,[.34,.71],[f,2-f]):
        stop.position=t;stop.color=(*(np.array(m.diffuse_color[:3])*c),1)
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.38;bump.inputs['Distance'].default_value=.00143
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],bs.inputs['Normal'])
# Thread order, with red bands around a thin overcheck and a navy field.
idx=np.array([0]*7+[1]*3+[2]*2+[3]*5+[2]*3+[0]*2+[1]*2+[3]*3+[1]*2+[0]*4)
dye=(np.array([[34,30,40],[177,114,85],[198,160,119],[158,41,26]])/255)**2.2
tile=.5*dye[idx,None,:]+.5*dye[idx[None,:]]
img=bpy.data.images.new('Check',width=33,height=33,alpha=True,float_buffer=True)
img.pixels.foreach_set(np.dstack([tile,np.ones((33,33))]).astype('f').ravel());img.pack()
nt=plaid.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=img
nt.links.new(tex.outputs[0],nt.nodes.get('Principled BSDF').inputs['Base Color'])
def check(o,wrap=False):
    v=np.array([q.co[:] for q in o.data.vertices])/[scale,-scale,-scale]+[0,0,889]
    x,d,z=v.T
    uv=np.c_[(x+.46*d)/33,z/33]
    if wrap:
        rows=v.reshape(-1,72,3)
        uv[:,0]=np.tile(np.arange(72),len(rows))*5/72
    data=o.data.uv_layers.new(name='Twill')
    ids=np.array([q.vertex_index for q in o.data.loops]);u=uv[ids]
    if wrap:
        for f in o.data.polygons:
            a=u[f.loop_start:f.loop_start+f.loop_total,0]
            if a.max()-a.min()>3:a[a<1]+=5
    data.data.foreach_set('uv',u.astype('f').ravel())
volume('Shirt',stations('jacket'),plaid,power=.91,folds=[(211,23,1.53,10),(244,-20,1.9,9),(287,-16,1.8,10)],H=87)
volume('Neck',[(95,0,-2,22,28),(115,0,1,24,26),(135,0,0,24,26),(157,0,6,26,33),(171,0,7,25,41),(192,0,9,16,54),(210,0,10,2,56)],skin,H=54)
wader=volume('Waders',stations('bib'),canvas,folds=[(308,16,1.8,11),(339,-34,3.2,14),(377,32,3.3,12),(412,-33,3.8,15),(452,23,3.1,13)],power=.86,H=111,W=96)
# Lower the side opening under the arms and keep the centre of the bib high.
a=np.arange(96)*pi/48
wader[:,:,2]+=np.clip((359-wader[:,:,2])/99,0,1)*(57*abs(sin(a))**6+6*(1-cos(a)))
o=bpy.data.objects['Waders'];o.data.vertices.foreach_set('co',xyz(wader).astype('f').ravel());o.data.update()
for j in [0,11]:close('Taped edge',wader[j],edge,1.61)
for j in [0,48]:tube('Weld',wader[:105,j],1.42,edge)
for s in (-1,1):
    p=[(s*x,y,z) for x,y,z in [(29,24,151),(43,49,174),(47,54,198),(25,57,182),(4,66,210)]]
    panel('Collar',p,plaid,6);close('Collar hem',p,thread,.89)
    tube('Button band',[(s*6,63,209),(s*6,65,230),(s*6,68,258)],1.08,thread)
    # Suspender over the shoulder, with an independent metal adjuster.
    p=np.array([(s*x,y,z) for x,y,z in [(49,68,266),(51,65,241),(53,60,211),(55,45,180),(54,6,169),(50,-37,174),(47,-61,194),(42,-65,230),(39,-64,277)]])
    b=p[:,None,:]+np.c_[np.linspace(-10,10,9),np.zeros((9,2))][None,:,:]
    grid('Suspender',b,web,False).modifiers.new('Canvas thickness','SOLIDIFY').thickness=.009
    for j in [0,-1]:tube('Binding',b[:,j],1.26,web)
    for z in [228,249]:
        close('Adjuster',[(s*x,d,z+t) for x,d,t in [(41,70,-5),(62,70,-5),(62,70,5),(41,70,5)]],brass,1.62)
    panel('Tab',[(s*x,d,z) for x,d,z in [(41,68,256),(56,65,256),(55,64,275),(41,69,275)]],canvas,11)
    oval('Rivet',(48*s,69,268),(2.4,2,2.4),brass,9)
    part='arm'
    v=volume('Sleeve',stations('arm'),plaid,s,[(228,-12,1.6,8),(267,11,1.8,10),(292,-17,2.4,7),(307,16,3,6),(321,-8,3.4,6)],slope=-6,H=87,W=72)
    v=volume('Turnback',[(307,111,-7,23,33),(317,113,-5,28,37),(326,115,-2,26,34),(341,117,0,28,36),(354,119,0,23,29)],plaid,s,[(321,6,3.1,4),(336,-6,2.2,6)],slope=-9,H=29,W=72)
    for j in [5,17,26]:close('Roll seam',v[j],thread)
    volume('Forearm',[(337,117,0,19,23),(359,121,3,19,22),(381,126,8,17,20),(405,131,14,14,17),(426,133,18,14,15)],skin,s,H=32)
    part='hands'
    v=volume('Hand',[(406,132,14,21,25),(413,133,15,21,25),(434,138,20,18,23),(451,141,24,15,20),(465,143,25,17,23),(486,145,30,20,26),(499,145,30,16,24)],glove,s,[(433,4,1.2,6),(449,-6,2.2,5),(459,8,1.6,5)],H=51,slope=-4)
    close('Rolled lip',v[0],glove,2.18)
    tube('Glove seam',v[:,14 if s==1 else 42],.82,shade)
    for i,(name,l) in enumerate(zip(['index','middle','ring','little'],[44,49,45,37])):
        t=np.linspace(0,1,21)
        p=np.c_[s*(139+4.4*i+6*sin(t*pi)-16*t*t),50-12.5*i-5*t,486+l*t]
        tube(name,p,7.11-1.78*t+.23*sin(t*7*pi),glove,12)
        oval(name,p[-1],(5.3,5.4,5.3),glove,10)
    tube('thumb',[(s*132,31,462),(s*127,41,479),(s*125,46,494),(s*125,44,508)],[9,8,6.8,5.87],glove,14)
    oval('thumb',(125*s,44,508),(5.9,5.9,5.9),glove,11)
    part='leg'
    v=volume('Wader legs',stations('legs'),canvas,s,[(463,25,3,12),(498,-35,2.6,12),(544,39,4,14),(571,-24,5.3,9),(595,23,5,12),(619,-30,5,11),(644,14,5.8,9),(667,-18,5.3,8),(689,19,4.7,7),(701,-11,3,5)],power=.89,H=155)
    tube('Side seal',v[:,14 if s>0 else 42],1.08,edge)
    part='boots'
    v=volume('Rubber boot',[(697,74,-28,41,49),(709,74,-28,39,46),(731,75,-28,33,42),(764,76,-27,30,38),(802,78,-25,25,35),(825,80,-20,24,38),(842,84,-11,26,49),(853,90,6,28,68),(860,94,12,29,75),(875,96,12,30,76)],boot,s,power=.86,H=69)
    for j in [0,2,4]:close('Rib',v[j],boot,1.54)
    tube('Reinforced heel',[(s*(80+x),-53+.01*x*x,822+.041*x*x) for x in range(-25,26,2)],1.3,mud)
    v=volume('Tread',[(868,96,12,30,76),(874,96,12,31,77),(884,96,12,31,76)],sole,s,power=.83,H=9)
    close('Welt',v[2],mud,1.72)
    for j in range(8):oval('Tooth',(s*96,-53+19*j,885),(30,7,4),sole,9)
    part='body'
for o in scene.objects:
    if o.data.materials[0]==plaid:check(o,o.name.startswith(('Sleeve','Turnback')))
for z in (221,249):oval('Button',(0,67,z),(2.58,2,2.58),brass,10)

part='head'
a=np.arange(226)*pi/113
z=np.linspace(34,125,149)[:,None]
profile=np.array([[34,8,-5,5],[45,21,-21,15],[53,27,-31,26],[65,32,-44,33],[72,33,-45,36],[80,34,-42,40],[88,33,-37,43],[97,30,-29,48],[105,28,-24,49],[114,25,-8,54],[120,19,8,48],[125,9,16,37]])
w,b,f=[sum(np.interp(z+i,profile[:,0],col) for i in [-1,0,1])/3 for col in profile.T[1:]]
x=w*sin(a);u=abs(x)
y=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    4.63*g(u-19,10)*g(z-79,8)-2.65*g(u-15,9)*g(z-70,4)+2.32*g(u-15,10)*g(z-62,4)
    +6.5*g(x,5.4)*g(z-74,9)+12.36*g(x,7.7)*g(z-80,4.28)+7.7*g(u-7.9,4.38)*g(z-82,4.5)
    +6.52*g(u-4.3,11)*g(z-93.5-.005*u*u,2.9)+6.4*g(x,11)*g(z-99,3.8)-1.57*g(z-96,1.1)*g(x,14)
    -1.42*g(u-12-.49*(z-83),1.66)*g(z-90,8)-1.73*g(u-17,2.24)*g(z-97,5)
    +4.9*g(x,14)*g(z-113,5.7)-2.46*g(z-105,1.75)*g(x,12)-2.3*g(u-21,6)*g(z-95,9))
h=z-7*g(z-118,13)*(1-cos(a))
o=grid('Mains jaw',np.stack([x,y,h],-1),skin)
img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size
buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pixels=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(272+x)*iw/1724;yy=h*ih/912
i=xx.astype(int);j=yy.astype(int)
rgb=sum(pixels[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for k in [0,1] for r in [0,1])
amount=np.clip((cos(a)-.18)*1.85,0,.96)*np.clip((125-h)/12,0,1)
col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
col[:,:,:3]+=amount[:,:,None]*(np.maximum(rgb,0)**2.2*1.11-col[:,:,:3])
col[:,:,:3]*=rng.normal(1,.052,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',col.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
clr=m.node_tree.nodes.new('ShaderNodeVertexColor');clr.layer_name='Complexion'
m.node_tree.links.new(clr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for s in [-1,1]:
    oval('Ear',(s*34,-7,97),(7,11,11),skin)
    oval('Concha',(s*37,-4,96),(4,8,7),ear)
    t=np.linspace(-1,1,25)
    tube('Brow',np.c_[s*(15.5+9*t),32.1-4.1*t-3*t*t,59.8+1.8*t*t-.5*t],.36+1.21*(1-t*t),hair)
    tube('Lid',np.c_[s*(14.4+6*t),32.3-3.45*t-1.3*t*t,68.9+1.84*t*t+.26*t],.08+.31*(1-t*t),hair)
    oval('iris',(s*14.5,32.28,69.4),(2.37,1.07,1.74),eye)
    oval('Spark',(s*14.5-.71,33.37,68.8),(.4,.21,.32),white,8)
    oval('Nostril',(s*8,48.8,83.1),(2.73,1.16,1.32),ear)
    for k in range(19):
        t=np.linspace(0,1,22)
        p=np.c_[s*(.41+17.4*t),51.7-11*t*t+1.2*sin(k),89+6.6*t*t+1.71*cos(k)+.46*sin(k+3*t)+.28*sin(t*9+k)]
        tube('Mustache',p,.76-.55*t,hair if k%5 else tips,5)
oval('Goatee',(0,46,117),(13.6,11.9,7.4),hair)
for k in range(173):
    a=k*pi*.764
    t=np.linspace(0,1,9)
    p=np.c_[14*sin(a)*(1-.55*t)+.67*sin(t*6+k),46+12*cos(a)+8*t+.77*sin(6*t+k),111+rng.uniform(-4,3)+t*rng.uniform(8,13)]
    tube('Chin wisp',p,1.09-t,[hair,hair,tips][k%3],5)
oval('Nape',(0,-34,98),(36,25,30),hair)
for k in range(226):
    a=1.29+(k+.5)*3.7/226
    t=np.linspace(0,1,16)
    phase=t*12+k
    z=74-27*cos(a)+rng.uniform(-3,8)+t*rng.uniform(12,28)
    r=32+8*t+4*sin(t*3)+rng.uniform(-4,3)
    p=np.c_[r*sin(a)+3.3*sin(phase),-8+r*cos(a)+3*cos(phase),z+2*sin(phase+1.2)]
    tube('Kink',p,3.15-1.87*t,tips if k%5==0 else hair,6)
a=np.arange(92)*pi/46
t=np.linspace(0,1,47)[:,None]
r=sin(t*1.48)
v=np.stack([47*r*sin(a),-8+57*r*cos(a),22+53*(1-cos(t*1.53))-28*r*cos(a)],-1)
grid('Industrial shell',v,hat)
for k in [0,3,89,43,46,49]:
    tube('Crown rib',v[:,k],3 if k in [0,46] else 1.6,gold,10)
t=np.linspace(0,1,7)[:,None]
v=np.stack([(43+7*t)*sin(a),-8+(53+12*t+11*t*cos(a))*cos(a),72-28*cos(a)+t*(3-10*cos(a))],-1)
grid('Peak',np.concatenate([v,v[:,:1]],1),hat,False).modifiers.new('Rim','SOLIDIFY').thickness=.006
close('Edge',v[-1],hat,1.78)

scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.30,.29,1)
def aim(o,z):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for p,e in [((-2,-3,3.5),185),((3,-3,1.5),105),((2,1,3),190)]:
    bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=2;aim(o,1)
bpy.ops.object.camera_add(location=(0,-5,1));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.view_settings.look='AgX - Medium High Contrast'
for n,x,z,w,h,f in [('front',0,.936,600,1024,1.992),('portrait',.61,1.704,700,800,.530),('side',5,.936,600,1024,1.992),('back',0,.936,600,1024,1.992)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF010C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
