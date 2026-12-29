"""RF002B. Front optical centre 267, foot plane 884, profile depth from 682."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF002B/realism').resolve()
scale=.00206
def xyz(v):
    return (np.array(v)-[0,0,884])*[scale,-scale,-scale]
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
canvas=pigment('Smoke canvas','464144',.81)
panelmat=pigment('Pocket bellows','51494A',.76)
binding=pigment('Stitched edging','211E23',.73)
soot=pigment('Charcoal pads','242126',.69)
gold=pigment('Hook brass','F4BF43',.28,.75)
steel=pigment('Seal','A5A3A2',.32,.67)
yellow=pigment('Fluorescent','F7E10E',.5)
silver=pigment('Reflective','C1BFC1',.27,.42)
jersey=pigment('Navy jersey','202235',.88)
hide=pigment('Fire glove','CB8420',.62)
boot=pigment('Boot','322E30',.59)
red=pigment('Engine scarlet','CE1C15',.26,.21)
skin=pigment('Brown complexion','975437')
dark=pigment('Umber','532B20')
lip=pigment('Lips','823F39',.37)
hair=pigment('Natural black','211617',.66)
hair2=pigment('Warm highlights','352422',.58)
white=pigment('Eye','CAB7A1',.25)
pupil=pigment('Iris','241513',.24)
rng=np.random.default_rng(204)
for m in (canvas,panelmat,hide,boot,soot):
    tree=m.node_tree
    sh=tree.nodes.get('Principled BSDF')
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=42;noise.inputs['Detail'].default_value=7
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for pt,x,c in zip(ramp.color_ramp.elements,[.262,.456],[np.array([.137,.095,.066]) if m in (canvas,panelmat) else np.array(m.diffuse_color[:3])*1.55,np.array(m.diffuse_color[:3])*.81]):
        pt.position=x;pt.color=(*c,1)
    tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.001
    tree.links.new(noise.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])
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
def tape(v,at,slant=0,open=False):
    z=v[:,:,2].mean(1)
    for offset,h,m in [(0,12,yellow),(12,15,silver),(27,12,yellow)]:
        targets=at+offset+np.linspace(0,h,8)[:,None]+slant*np.sin(np.linspace(0,2*pi,v.shape[1]))
        i=np.searchsorted(z,targets).clip(1,len(z)-1);j=np.arange(v.shape[1])
        vv=v[i-1,j]+(v[i,j]-v[i-1,j])*((targets-z[i-1])/(z[i]-z[i-1]))[:,:,None]
        vv[:,:,:2]+=2.16*unit(vv[:,:,:2]-vv[:,:,:2].mean(1,keepdims=True))
        if not open:vv=np.concatenate((vv,vv[:,:1]),1)
        grid('Scotchlite',vv,m,False)
def pocket(s,x,y,z,w,h,tilt):
    def outline(l,b,d):
        return [(s*(x+a*l),y+d-a*tilt,z+c*b+a*3) for a,c in [(-1,0),(-1,.91),(-.86,1),(.85,1),(1,.91),(1,0)]]
    a=outline(w,h,0);panel('Gusset',a,panelmat,15);tube('Welt',a,1,binding)
    b=outline(w+1.5,22,4);panel('Storm flap',b,canvas,5);tube('Bound edge',b,1.25,binding)
    oval('Fastener',(s*x,y+5,z+14),(3.4,1.6,3.4),steel,12)
volume('Crew neck',[(188,0,0,41,39),(209,0,0,80,56),(285,0,8,87,66),(390,0,2,80,62)],jersey)
volume('Web belt',[(373,0,0,87,68),(398,0,0,91,67)],binding)
tube('Square buckle',[(-10,70,378),(15,70,378),(15,70,398),(-10,70,398),(-10,70,378)],2,gold)
import json
draft=json.loads((out.parent/'pattern/turnout.json').read_text())
def fit(key):
    # Wrap cut lengths around the front/profile section at each station.
    info=draft['sections'][key]
    panels=draft['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,unit_length) in enumerate(info['profile']):
        cut=[panels[name]['vertices'][-2-i] for name in info['pieces']]
        width=sum(a for a,b in cut)/unit_length/(100*scale)
        rows.append((info['hem']-cut[0][1]/(100*scale),x,y,width,width*ratio))
    return rows
v=volume('Turnout coat',fit('coat'),canvas,folds=[(241,18,2,9),(306,-15,2,8),(347,20,4,8),(357,-17,3,7),(385,-24,3,10),(417,21,2,9)],gap=.14,power=.84,H=152,W=98)
tape(v,282,open=True);tape(v,430,open=True)
tube('Bound hem',v[-1],2,binding)
for j in [0,-1,8,-9,23,-24,49]:
    tube('Doubled seam',v[:,j],1.35,binding)
c=volume('Standing collar',[(167,0,-20,52,48),(185,0,-7,67,64),(210,0,-6,48,53),(234,0,-5,43,51)],panelmat,gap=.67)
tube('Collar edge',c[0],1.85,binding)
for s in [-1,1]:
    part='body'
    panel('Lapel',[(s*x,y,z) for x,y,z in [(54,41,184),(62,57,217),(39,76,222),(21,89,255),(27,71,213)]],canvas,6)
    pocket(s,69,83,358,25,62,14)
    if s>0:pocket(s,62,83,247,20,38,12)
    else:
        t=np.linspace(0,pi,22)
        tube('Rescue D-ring',np.c_[-60+14*cos(t),97-9*cos(t),256+16*sin(t)],2.4,gold)
        tube('Keeper',[(-74,106,256),(-46,88,256)],3,soot)
    part='arm'
    sleeve=volume('Articulated arm',fit('arm'),canvas,s,[(259,17,3,12),(336,22,5,10),(357,-13,5,8),(369,9,4,8),(382,-22,4,7),(427,6,3,7),(445,-8,3,5)],H=139,slope=-9)
    tape(sleeve,288,-7*s);tape(sleeve,391,-6*s)
    for j in [0,28]:
        tube('Arm seam',sleeve[:,j],1,binding)
    tube('Sleeve guard',sleeve[-1],3,binding)
    oval('Cuff',(s*166,12,453),(32,35,18),soot)
    part='hands'
    palm=volume('Hand',[(448,166,13,18,21),(468,167,14,22,24),(482,170,15,23,30),(502,173,17,20,35),(514,173,17,16,32),(519,174,19,10,25)],hide,s)
    tube('Hand',palm[19],2,boot)
    panel('Hand',[(s*x,y,z) for x,y,z in [(168,42,474),(186,33,475),(190,39,492),(174,51,490)]],boot,6)
    for k,(name,l) in enumerate(zip(['index','middle','ring','little'],[38,44,41,34])):
        t=np.linspace(0,1,14)
        p=np.stack([s*(171+4*k+3*sin(t*pi)-16*t*t),42-15*k+7*t*t,508+l*t],-1)
        tube(name,p,8-1.7*t,hide,11);oval(name,p[-1],(6.2,6.4,6),boot,12)
        tube(name,p+[s*6,2,0],1,boot,6)
    tube('thumb',[(s*158,26,480),(s*151,38,493),(s*149,43,504),(s*143,43,517)],[12,11,9,7],hide)
    oval('thumb',(s*143,43,517),(8,9,10),boot)
    part='leg'
    trouser=volume('Overtrousers',[(395,46,0,45,68),(439,52,0,56,77),(478,57,-2,62,80),(516,62,-3,58,75),(571,68,-4,55,67),(611,71,5,48,60),(660,76,8,50,59),(698,80,2,51,54),(730,84,-4,49,52),(782,89,-2,48,53),(819,92,-1,45,51)],canvas,s,[(554,36,3,9),(584,-21,3,10),(607,12,4,8),(666,18,3,8),(693,-12,5,10),(709,17,4,9),(789,-14,4,8),(806,10,5,7)],H=165)
    tape(trouser,735,-3*s)
    tube('Scuff hem',trouser[-1],2,binding)
    pocket(s,111,40,491,17,98,18)
    a=np.linspace(-1,1,24);t=np.linspace(-1,1,28)[:,None]
    q=np.stack([s*(75+34*a*(1-.19*t**6)+5*t),78-14*a*a-6*t*t+1.5*sin(6*t+3*a),653+49*t*(1-.11*a**6)],-1)
    grid('Kevlar knee',q,soot,False).modifiers.new('Pad','SOLIDIFY').thickness=.03
    tube('Pad seam',np.vstack([q[0],q[1:,-1],q[-1,-2::-1],q[-2::-1,0]]),1.8,binding)
    part='boots'
    volume('Vibram',[(862,97,23,39,81),(878,97,23,40,82),(884,97,23,39,81)],binding,s,power=.63,H=5)
    volume('Boot upper',[(795,92,0,36,46),(821,93,4,36,56),(837,95,17,37,66),(845,97,24,38,76),(861,97,24,39,80),(866,97,23,40,81)],boot,s,power=.72)
    for z in [821,829,837]:
        tube('Lacing',[(s*77,z-761,z),(s*95,z-757,z-3),(s*114,z-761,z+3)],2,binding)
    for j in range(6):oval('Tread',(s*97,-34+j*21,880),(39,8,4),soot,12)
part='head'
volume('Neck',[(136,0,-3,27,28),(173,0,2,28,28),(194,0,2,33,32),(218,0,2,44,40)],skin)
a=np.arange(178)*2*pi/178
z=np.linspace(57,168,146)[:,None]
w=np.interp(z,[57,74,96,113,127,142,154,162,168],[7,31,37,38,37,35,31,24,10])
front=np.interp(z,[57,74,96,113,127,142,154,162,168],[15,39,47,46,50,50,49,48,34])
rear=np.interp(z,[57,74,96,113,127,142,154,162,168],[-13,-45,-50,-49,-44,-35,-12,15,32])
x=w*sin(a);u=abs(x)
y=(front+rear)/2+(front-rear)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    5.1*g(u-20,14)*g(z-118,10)-3.4*g(u-16,10)*g(z-110,4)+3.5*g(u-16,12)*g(z-101,4)
    +7.1*g(x,4.7)*g(z-116,11)+7.7*g(x,6.1)*g(z-125,4)+4.9*g(u-6,3.5)*g(z-126,3)
    +4.1*g(x,12)*g(z-137,3)+4.5*g(x,11)*g(z-142,3)-1.3*g(x,12)*g(z-139,1)
    +2.6*g(x,13)*g(z-155,6)-1.4*g(u-16,2)*g(z-134,7))
h=z-9*g(z-161,14)*(1-cos(a))-4*g(z-168,6)*(1-cos(a))**2-6*g(z-168,2.1)
o=grid('RF002B jaw',np.stack([x,y,h],-1),skin)
im=bpy.data.images.load(str((out.parent/'concept/live-action.png').resolve()))
imw,imh=im.size
buf=np.empty(imw*imh*4,'f');im.pixels.foreach_get(buf)
pix=buf.reshape(imh,imw,4)[::-1,:,:3]
xx=(269+x)*imw/1728;yy=h*imh/910
i=xx.astype(int);j=yy.astype(int)
tone=sum(pix[j+b,i+c]*((1-abs(xx-i-c))*(1-abs(yy-j-b)))[:,:,None] for b in [0,1] for c in [0,1])
rgba=np.ones((*h.shape,4))*np.array(skin.diffuse_color)
wt=np.clip((cos(a)-.27)*2.4,0,1)*np.clip((168-h)/8,0,1)
wt*=1-.58*g(h-99,4)*g(u-16,10)
rgba[:,:,:3]+=wt[:,:,None]*(np.maximum(tone,0)**2.2*1.28-rgba[:,:,:3])
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',rgba.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
col=m.node_tree.nodes.new('ShaderNodeVertexColor');col.layer_name='Complexion'
m.node_tree.links.new(col.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs[0])
oval('Pinned hair',(0,-18,104),(45,42,47),hair)
oval('Low puff',(0,-61,150),(46,38,36),hair)
for s in [-1,1]:
    oval('Ear',(s*37,5,135),(6,8,13),skin)
    oval('Gold stud',(s*39,10,146),(2.3,2.5,3),gold)
    oval('Temple',(s*36,9,107),(6,13,18),hair)
    t=np.linspace(-1,1,24)
    tube('Brow',np.c_[s*(16+9*t),45.8-5.4*t-2.8*t*t,97-1.7*t+2.5*t*t],.23+1.36*(1-t*t),hair)
    tube('Lashes',np.c_[s*(16+7*t),43-3.2*t-2.1*t*t,108.5-1.1*t+2.1*t*t],.16+.59*(1-t*t),hair)
    oval('iris',(s*16,42.6,110),(2.57,.98,2.1),pupil)
    oval('Catchlight',(s*16-.87,43.59,109.44),(.47,.24,.42),white,10)
    oval('Nostril',(s*5.2,55,126.9),(1.71,.66,.85),dark)
# Interlocked curls around the gathered puff and behind both ears.
for layer,m in enumerate([hair,hair2]):
    bits=[];faces=[]
    for j in range(245):
        phi=rng.uniform(0,2*pi);e=rng.uniform(-.97,.97)
        axis=np.array([sin(phi)*np.sqrt(1-e*e),cos(phi)*np.sqrt(1-e*e),e])
        center=np.array([0,-58,148])+axis*[46,41,36]
        if j<64:center=np.array([(-1)**j*40,-23,124])+axis*[12,19,24]
        right=unit(np.cross(axis,[0,0,1]));up=np.cross(axis,right)
        t=np.linspace(0,1,21)[:,None]
        a=pi*rng.uniform(2.6,4.7)*t+rng.uniform(0,6)
        radial=cos(a)*right+sin(a)*up
        path=center+radial*rng.uniform(3,7)*(1-.57*t)+axis*(8*t-3)
        r=(1.6 if layer else 3.2)*(.2+sin(pi*t)**.6)
        b=np.arange(5)*2*pi/5
        v=path[:,None,:]+r[:,:,None]*(cos(b)[None,:,None]*radial[:,None,:]+sin(b)[None,:,None]*axis)
        bits.append(v.reshape(-1,3))
        faces.extend([(i+k,i+5+k,i+5+(k+1)%5,i+(k+1)%5) for i in range(105*j,105*j+100,5) for k in range(5)])
    mesh('Coils '+str(layer),np.vstack(bits),faces,m)
# Ridged helmet and elliptical brim swept down to the nape.
a=np.arange(100)[None,:]*2*pi/100
t=np.linspace(0,1,42)[:,None]
def dome(t,a,offset=0):
    radius=sin(t*1.52)
    return np.stack([(57*radius+offset)*sin(a),-4+(68*radius+offset)*cos(a),25+78*(1-cos(t*1.52))-22*radius*cos(a)],-1)
v=dome(t,a)
grid('Fire shell',v,red)
for k in range(0,100,10):tube('Crown strut',v[:12 if k==0 else 42,k],1.86,binding)
for k in range(10):
    grid('Helmet decal',dome(np.linspace(.726,.864,7)[:,None],np.linspace(k+.15,k+.85,10)[None,:]*pi/5,1),yellow,False)
grid('Helmet webbing',dome(np.linspace(.895,1,7)[:,None],a,1.7),soot)
t=np.linspace(0,1,14)[:,None]
v=np.stack([(53+18*t)*sin(a),-4+(64+17*t)*cos(a),99-22*cos(a)+t*(5-6*cos(a))],-1)
v=np.concatenate((v,v[:,:1]),1)
grid('Safety brim',v,red,False).modifiers.new('Rim','SOLIDIFY').thickness=.007
tube('Bead',v[-1],2.26,binding)
for width,offset,m in [(25,0,binding),(22,2,red),(17,4,steel),(13,6,boot),(10,8,silver)]:
    p=[(width*x,offset+46+22*z,26+offset*1.5+43*z-offset*2.3*z) for x,z in [(0,0),(-1,.23),(-.8,1),(.8,1),(1,.23)]]
    panel('Leather front',p,m,12 if m==binding else 4)
    tube('Badge edge',p+[p[0]],1.2,m)
tube('Badge arch',[(x,62+3*sin(x*.15),50-8*cos(x*.15)) for x in range(-8,9)],1.25,steel)
oval('Helmet finial',(0,39,24),(4,5,4),steel)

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
for n,x,z,w,h,f in [('front',0,.89,600,1024,1.91),('portrait',.54,1.54,680,720,.55),('side',5,.89,600,1024,1.91),('back',0,.89,600,1024,1.91)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF002B.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
