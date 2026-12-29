"""RF002A turnout coat and leather helmet, measured in the officer's design pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF002A/realism').resolve()
scale=.00455
def xyz(v):
    return (np.array(v)-[0,0,439])*[scale,-scale,-scale]
def pigment(name,hexcode,r=.52,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*((np.array(list(bytes.fromhex(hexcode)))/255+.055)/1.055)**2.4,1)
    for k,v in [('Base Color',m.diffuse_color),('Roughness',r),('Metallic',metal)]:b.inputs[k].default_value=v
    return m
coat=pigment('Aramid','AC733C',.8)
light=pigment('Canvas','C28B52',.78)
dark=pigment('Binding','5D3928',.8)
black=pigment('Rubber','211E21',.71)
leather=pigment('Leather','392F2F',.47)
helmet=pigment('Enamel','211F26',.29,.19)
cloth=pigment('Undershirt','242133',.8)
lime=pigment('Lime','F5DD21',.43)
tape=pigment('Reflector','D0CAC1',.33,.39)
gold=pigment('Brass','D9A450',.3,.71)
red=pigment('Crimson','8D2219',.52)
skin=pigment('Warm skin','C98761')
rust=pigment('Ginger','94431D',.67)
aub=pigment('Auburn','642E1B',.66)
ginger=pigment('Copper','C06A2B',.67)
lip=pigment('Lips','954E3B')
eye=pigment('Eyes','D0BBAB',.3)
iris=pigment('Iris','513C29',.24)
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
def shell(n,table,m,wrinkle=0,gap=0,power=1,rows=48,cols=48):
    a=np.linspace(gap,2*pi-gap,cols,endpoint=bool(gap))[None,:]
    mat=np.array(table)
    z=np.linspace(mat[0,0],mat[-1,0],rows)[:,None]
    x,y,w,d=[np.interp(z,mat[:,0],p) for p in mat.T[1:]]
    b=1+wrinkle*(.030*sin(z*.44+sin(a*3)*2)+.033*sin(8*a+z*.1)+.017*sin(13*a-.08*z)+.019*cos(.22*z+3*a))
    def sp(a):return np.sign(a)*abs(a)**power
    v=np.stack([x+w*b*sp(sin(a)),y+d*b*sp(cos(a)),z+0*a],-1)
    ob=grid(n,v,m,not gap)
    if gap:
        mod=ob.modifiers.new('Canvas thickness','SOLIDIFY');mod.thickness=.007
    return v
def trim(v,a,b):
    for mat,lo,hi in [(lime,a,a+5),(tape,a+5,b-5),(lime,b-5,b)]:
        z=v[:,0,2];z1=np.linspace(lo,hi,5)
        p=np.searchsorted(z,z1).clip(1,len(z)-1)
        strip=v[p-1]+(v[p]-v[p-1])*((z1-z[p-1])/(z[p]-z[p-1]))[:,None,None]
        mid=strip[:,:,:2].mean(1,keepdims=True)
        strip[:,:,:2]+=1.55*unit(strip[:,:,:2]-mid)
        grid('Safety band',np.concatenate([strip,strip[:,:1]],1) if part!='body' else strip,mat,False)
def jacket():
    shell('Cotton T',[(98,0,0,22,20),(118,0,0,52,31),(161,0,0,53,36),(232,0,0,47,34)],cloth)
    shell('Duty belt',[(207,0,0,49,36),(210,0,0,50,37),(223,0,0,51,37)],leather)
    t=np.linspace(0,2*pi,32)
    tube('Buckle',np.c_[8*cos(t),38+0*t,216+5*sin(t)],1.4,gold)
    v=shell('Turnout',[(97,0,-6,28,25),(109,0,-4,59,36),(121,0,-3,68,42),(144,0,0,65,45),(167,0,0,60,44),(201,0,0,60,43),(224,0,0,66,46),(263,0,0,70,48)],light,.67,.093,.76,132,76)
    trim(v,161,186);trim(v,235,257)
    tube('Hem',v[-1],1.4,dark)
    collar=shell('Stand collar',[(82,0,-6,29,29),(90,0,-5,39,35),(107,0,-4,31,30)],coat,.24,.56,.97,20)
    tube('Collar binding',collar[0],1.2,dark)
    for s in [-1,1]:
        tube('Placket',v[:,0 if s>0 else -1],1.15,dark)
        panel('Storm lapel',[(s*x,y+9,z) for x,y,z in [(27,22,94),(41,25,114),(22,44,131),(9,46,159),(10,42,127)]],coat,2)
        for z,x,w,h,y in [(137,39,12,18,42),(201,43,16,26,41)]:
            def rect(hh,dd):return [(s*(x+i*w),y+dd-6*i,z+j*hh+i*2) for i,j in [(-1,0),(-1,1),(1,1),(1,0)]]
            panel('Gusset pocket',rect(h,0),coat,5)
            flap=rect(h*.48,2);panel('Flap',flap,light,2)
            tube('Stitch',flap,.66,dark)
            oval('Press stud',(s*x,y+3,z+h*.32),(1.6,.9,1.6),gold)
        for z in [165,196,223,249]:
            oval('Snap',(s*15,45 if z<220 else 48,z),(1.7,1.2,1.7),gold)
        global part
        part='arm'
        a=shell('Sleeve',[(111,s*54,-4,9,22),(123,s*61,-4,19,31),(160,s*73,0,24,29),(181,s*81,0,23,25),(192,s*84,2,27,27),(210,s*92,5,23,28),(238,s*97,8,21,22),(245,s*97,8,18,20)],coat,.69,rows=90)
        trim(a,150,173);trim(a,212,234)
        tube('Cuff piping',a[-1],1.8,leather)
        oval('Wrist seal',(s*97,8,241),(17,19,10),black)
        part='body'
def legs(s):
    global part
    part='leg'
    v=shell('Bunker trouser',[(222,s*26,0,29,33),(252,s*31,0,36,38),(290,s*38,1,34,37),(320,s*42,1,30,32),(347,s*47,5,31,33),(365,s*50,3,28,31),(381,s*54,0,30,31),(410,s*57,0,29,31),(415,s*57,0,25,27)],coat,.76,rows=124)
    trim(v,378,401)
    tube('Scuff guard',v[-1],1.9,leather)
    # Follow the knee's bending rows so each section deforms with the trouser.
    pad=v[(v[:,0,2]>=322)&(v[:,0,2]<=369)][:,np.arange(-6,7)].copy()
    pad[:,:,1]+=3.25
    pad[:,:,2]+=np.linspace(1,-1,len(pad))[:,None]*np.linspace(-1,1,13)**4*5
    guard=grid('Knee leather',pad,leather,False)
    guard.modifiers.new('Leather thickness','SOLIDIFY').thickness=.004
    panel('Thigh pocket',[(s*x,y,z) for x,y,z in [(53,38,272),(76,18,273),(75,21,315),(53,40,313)]],light,16)
    panel('Thigh flap',[(s*x,y,z) for x,y,z in [(51,39,271),(76,22,273),(79,24,288),(52,42,286)]],coat,3)
    part='boots'
    for n,z,w,y,d,m in [('Welt',433,23,13,40,black),('Rubber outsole',437,24,13,41,black)]:
        shell(n,[(z-4,s*62,y,w,d),(z+2,s*62,y,w,d)],m,power=.69,rows=3)
    shell('Pull-on boots',[(391,s*57,0,17,21),(413,s*59,3,21,26),(418,s*60,9,22,35),(423,s*62,13,23,39),(432,s*62,13,24,40)],leather,power=.81)
    tube('Toe cap welt',[(s*(62+x),40-abs(x)*.26,419+.022*x*x) for x in range(-22,23,2)],1.25,black)
def hands(s):
    global part
    part='hands'
    shell('Hand',[(241,97*s,8,11,12),(251,97*s,8,11,15),(261,99*s,9,11.6,18),(266,100*s,9,10.6,17),(269,100*s,9,8.6,16),(272,100*s,9,5,12),(273,100*s,9,2,7)],skin)
    for i,(n,length) in enumerate(zip(['index','middle','ring','little'],[24,29,26,20])):
        t=np.linspace(0,1,15);p=np.stack([s*(100+3*t-10*t*t+2.3*(i-1)),22-8.3*i+t*1.4,267+t*length],-1)
        tube(n,p,np.interp(t,[0,.24,.52,.88,1],[4.6,4.2,4,3.5,1.3]),skin,12)
        oval(n,p[-1]+[s,-.1,-1],(2.4,3,2.4),skin)
    tube('thumb',[(s*94,15,253),(s*89,21,259),(s*86,24,265),(s*84,24,273),(s*85,24,277)],[7,6,5,4,2],skin,14)
def head():
    global part
    part='head'
    shell('Neck',[(67,0,-1,16,17),(89,0,-1,17,17),(109,0,1,21,20)],skin)
    a=np.arange(166)*2*pi/166
    z=np.linspace(32,88,142)[:,None]
    w=np.interp(z,[32,40,50,60,70,77,82,86,88],[8,16,18,19,18,17,15,10,4])
    d=np.interp(z,[32,42,54,61,68,73,80,84,88],[11,20,21,21,22,21,23,22,18])
    x=w*sin(a);u=abs(x)
    def g(a,b):return np.exp(-(a/b)**2)
    y=(d-23)/2+(d+23)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
        2.2*g(z-54,2.3)*g(u-7,6)-1.9*g(z-58,2.4)*g(u-7,4.5)+1.7*g(u-10,5)*g(z-62,4)
        +4*g(x,2.7)*g(z-61,6)+5*g(x,3)*g(z-64,2.4)+2.6*g(u-3,1.7)*g(z-65,1.8)
        +1.3*g(x,7)*g(z-73,4)-.9*g(u-7-.53*(z-67),.7)*g(z-69,4)-1*g(z-77,1.3)*g(x,6))
    h=z-(1-cos(a))*2.6*g(z-87,10)
    face=grid('Firefighter jaw',np.stack([x,y,h],-1),skin)
    img=bpy.data.images.load(str(Path('art/pedestrians/RF002A/concept/live-action.png').resolve()))
    iw,ih=img.size;buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
    pix=buf.reshape(ih,iw,4)[::-1,:,:3]
    X=(284+2*x)*iw/1728;Y=np.interp(h,[32,50,58,65,73,88],[40,80,96,109,125,153])*ih/910
    i=X.astype(int);j=Y.astype(int)
    col=sum(pix[j+b,i+c]*((1-abs(X-i-c))*(1-abs(Y-j-b)))[:,:,None] for b in [0,1] for c in [0,1])
    wt=np.clip((cos(a)-.35)*2.2,0,1)*np.clip((88-h)/4,0,1)*(1-.85*g(h-58,2.6)*g(u-7.6,4))
    rgb=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
    rgb[:,:,:3]+=wt[:,:,None]*(np.maximum(0,col)**2.2*1.27-rgb[:,:,:3])
    attr=face.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',rgb.astype('f').ravel())
    m=skin.copy();face.data.materials[0]=m
    node=m.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
    m.node_tree.links.new(node.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs[0])
    shell('Helmet liner',[(42,0,-1,22,24),(46,0,-1,24,25),(50,0,-3,23,23),(53,0,-6,21,19)],black)
    for s in [-1,1]:
        oval('Ear',(19*s,0,66),(3.7,4.5,7.2),skin)
        oval('Ear recess',(20*s,3.2,66),(1.9,1.3,4.4),aub)
        oval('Sideburn',(s*16,6,58),(3,6,7),aub)
        t=np.linspace(-1,1,23)
        tube('Furrowed brow',np.c_[s*(7.7+4.7*t),21.1-2.6*t-1.1*t*t,54.5-.7*t+.58*t*t],.15+.85*(1-t*t),aub)
        for j in range(6):
            tube('Brow hair',np.c_[s*(7.7+4.7*t),21.8-2.6*t-1.1*t*t,54.7-.76*t+.64*t*t+.17*(j-3)*cos(t*1.5)+.1*sin(10*t+j)],.05+.05*(1-t*t),rust,5)
        # Raised eye surfaces taper into the eyelid edges.
        upper=58-.26*t-1.1*(1-t*t);lower=58-.26*t+.8*(1-t*t)
        v=np.linspace(0,1,8)[:,None]
        def lens(t,z):
            return 19.31-1.99*t-1.8*t*t-.34*(z-58)**2
        zz=upper+v*(lower-upper)
        grid('sclera',np.stack([s*(7.6+3.35*t)+0*v,lens(t,zz),zz],-1)[:,::s],eye,False)
        for size,m,lift in [(1.26,iris,.06),(.65,black,.12)]:
            h0=np.maximum(58-size*np.sqrt(1-t*t),np.interp(t*size/3.35,t,upper))
            h1=np.minimum(58+size*np.sqrt(1-t*t),np.interp(t*size/3.35,t,lower))
            zz=h0+v*(h1-h0)
            grid('iris',np.stack([s*(7.6+size*t)+0*v,lens(t*size/3.35,zz)+lift,zz],-1)[:,::s],m,False)
        oval('Catchlight',(s*7.6-.33,19.61+.21*s,57.72),(.15,.13,.15),tape,10)
        for edge,sign in [(upper,-1),(lower,1)]:
            zz=edge+sign*v*2.3
            dd=lens(t,edge)+v*(-1+1.65*(sign<0))+sin(pi*v)*.56*(1-t*t)
            grid('Lid',np.stack([s*(7.6+3.35*t)+0*v,dd,zz],-1)[:,::s*sign],skin,False)
            tube('Eyelid',np.c_[s*(7.6+3.35*t),lens(t,edge)+.08,edge],.05+.14*(1-t*t),leather if sign<0 else lip)
        oval('Nostril',(s*2.1,25.3,65.6),(.93,.58,.37),aub)
        for i in range(30):
            t=np.linspace(0,1,23)
            r=i/29
            tube('Handlebar',np.c_[s*(.02+17.8*t+.9*sin(t*pi)+.33*cos(i*3)*t),24.1-10*t*t+r*2.1+1.44*sin(pi*r)+.34*cos(i*9),68+5.6*r+6.8*sin(t*pi*.82)**2-4.3*t*t*t-4*r*t+.33*sin(i*.56+8*t)],(.23+.33*sin(pi*t))*(1-.84*t*t),[aub,rust,ginger,rust,ginger][i%5],6)
        for k in range(10):
            oval('Nape curl',(s*(12+5*sin(k)), -12-4*cos(k),66+k),(4,6,5),[aub,rust][k%2])
    tube('Lip seam',[(-6,22.6,74),(0,23.8,73.4),(6,22.6,74)],[.13,.47,.13],lip)
    # Arched brim flares down at the back, with stamped ribs above the visor.
    a=np.arange(84)*2*pi/84
    t=np.linspace(0,1,9)[:,None]
    v=np.stack([(21+19*t)*sin(a),(26+18*t)*cos(a)-4,55-8*cos(a)+t*(6-8*cos(a))],-1)
    grid('Brim',v,helmet,False).modifiers.new('Thickness','SOLIDIFY').thickness=.009
    tube('Brim edge',np.vstack([v[-1],v[-1,0]]),1.2,leather)
    v=shell('Helmet shell',[(22,0,-2,4,6),(25,0,-2,13,14),(30,0,-2,19,20),(39,0,-2,24,25),(46,0,-2,25,28),(48,0,-2,24,28)],helmet,rows=22)
    for k in range(0,48,6):
        tube('Helmet rib',v[:16,k],1.36,leather)
    for s in [-1,1]:
        tube('High visibility',[(s*17,9,30),(s*21,11,36),(s*23,10,44)],1.5,lime)
    shield=[(-12,23,26),(0,20,15),(12,23,26),(10,29,43),(-10,29,43)]
    panel('Fire shield',shield,red,3)
    tube('Escutcheon',shield+[shield[0]],1,gold)
    oval('Shield brass',(0,27,32),(8,2,8),gold)
    oval('Seal',(0,29,32),(6,.8,6),leather)
    tube('Company number',[(-3,30,30),(-1,30,28),(2,30,29),(2,30,31),(-3,30,36),(3,30,36)],.84,gold)
for m in [coat,light,leather,helmet]:
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF');noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=48;noise.inputs['Detail'].default_value=7
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    for stop,i,f in zip(ramp.color_ramp.elements,[.33,.57],[.58,1.12]):
        stop.position=i;stop.color=(*(np.array(m.diffuse_color[:3])*f),1)
    nt.links.new(noise.outputs['Fac'],ramp.inputs[0]);nt.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.002;bump.inputs['Strength'].default_value=.43
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
jacket()
for s in [1,-1]:legs(s);hands(s)
head()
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
for n,x,z,w,h,f in [('front',0,.98,600,1024,2.06),('portrait',.8,1.665,680,720,.61)]:
    cam.location=(x,-5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF002A.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
