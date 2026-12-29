"""RF006C. Front axis 269 and profile axis 677; dimensions in wardrobe photo pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF006C/realism').resolve()
scale=.00196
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
block=json.loads((out.parent/'pattern/road.json').read_text())
def stations(key):
    sect=block['sections'][key];panels=block['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,loop) in enumerate(sect['profile']):
        edges=[panels[n]['vertices'][-2-i] for n in sect['pieces']]
        width=sum(u for u,v in edges)/(.196*loop)
        rows.append((sect['hem']-edges[0][1]/.196,x,y,width,ratio*width))
    if key=='legs':
        rows=[(z,x*e,y,w*e,d*e) for z,x,y,w,d in rows for e in [.815+.185*np.clip((z-447)/38,0,1)]]
    return rows
canary=pigment('Hi vis twill','DEEB18',.71)
acid=pigment('Lemon pocket','DCEA21',.76)
hem=pigment('Olive seam','969223',.72)
tape=pigment('Silver tape','BEBABD',.4,.21)
lining=pigment('Safety lining','FD8311')
navy=pigment('Midnight fleece','1E243B',.82)
pants=pigment('Navy ripstop','21253C',.78)
pocket=pigment('Cargo flap','2B3048',.72)
black=pigment('Edge','11121D')
brass=pigment('Brass','BE9144',.35,.7)
gold=pigment('Polished hoops','EDB043',.24,.79)
steel=pigment('Fastener','98867E',.37,.73)
tread=pigment('Tread','241F20',.66)
hide=pigment('Wheat nubuck','BE782C',.7)
seam=pigment('Dark leather','885021',.66)
lace=pigment('Sun laces','F0B330',.59)
skin=pigment('Mahogany','8B5033',.51)
nail=pigment('Nail','B27155')
ear=pigment('Ear shadows','5F301E')
hair=pigment('Pepper','241D1B',.67)
pepper=pigment('Salt','615652',.69)
silver=pigment('Silver hair','8C8179',.7)
pupil=pigment('Espresso','21120E',.25)
helmet=pigment('Shell','F1EBDE',.3)
rng=np.random.default_rng(61)
def close(n,p,m,r=1):
    tube(n,np.concatenate([p,p[:1]]),r,m,7)
for m in [canary,acid,pants,pocket,navy,hide,hair,pepper,skin]:
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=56;noise.inputs['Detail'].default_value=5
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    f=.33 if m in (hair,pepper) else .85
    for stop,t,c in zip(ramp.color_ramp.elements,[.32,.66],[f,2-f]):
        stop.position=t;stop.color=(*(np.array(m.diffuse_color[:3])*c),1)
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.44;bump.inputs['Distance'].default_value=.001
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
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
# Curve below a broad open collar; the shirt holds the centre silhouette.
volume('Fleece',[(156,0,0,35,41),(180,0,0,52,58),(221,0,0,87,79),(268,0,5,90,96),(312,0,2,93,91),(366,0,1,101,94),(385,0,-4,104,90)],navy,power=.88)
panel('Open neckline',[(-32,72,173),(-2,92,224),(32,72,173),(29,52,155),(-29,52,155)],skin,9)
for s in [-1,1]:
    panel('Fleece collar',[(s*x,y,z) for x,y,z in [(33,40,152),(45,59,175),(46,75,212),(32,74,198),(5,89,224)]],navy,8)
    tube('Zip',[(33*s,67,180),(18*s,79,202),(1*s,90,226)],1.85,black)
tube('Quarter zip',[(0,92,226),(0,99,248)],2.24,black)
tube('Tab',[(0,98,229),(4,103,240),(0,103,246),(-2,100,232)],1.1,steel)
# Working shell and shoulder retroreflectors.
shell=volume('Traffic shell',stations('jacket'),canary,folds=[(220,17,1.9,14),(248,-20,2.1,12),(290,11,2,11),(339,-26,4,9),(353,16,2.8,9),(401,-9,2,15),(430,15,3,7)],gap=.136,power=.86,H=169,W=155)
widen=np.clip((240-shell[:,:,2])/68,0,1)**1.44
shell[:,:,0]+=np.sign(shell[:,:,0])*widen*30*g(abs(shell[:,:,0])-10,33)
obj=bpy.data.objects['Traffic shell'];obj.data.vertices.foreach_set('co',xyz(shell).astype('f').ravel());obj.data.update()
strip(shell,300,24)
strip(shell,366,23)
tube('Bound hem',shell[-1],1.71,hem)
for s in [-1,1]:
    j=0 if s==1 else -1
    tube('Sealed zip',shell[:,j],1.9,black)
    tube('Zip tape',shell[:,j]+[s*4,1.2,0],1.1,hem)
    for a,b in [(11,17),(58,64)]:
        band=shell[11:81,a:b+1].copy() if s==1 else shell[11:81,-b-1:-a].copy()
        band[:,:,:2]+=2.24*unit(band[:,:,:2])
        grid('Vertical reflector',band,tape,False)
    p=[(s*x,y,z) for x,y,z in [(26,66,159),(49,59,175),(77,68,197),(36,86,219)]]
    panel('Tangerine facing',p,lining,14);close('Collar seam',p,hem,1.54)
    p=[(s*x,y,z) for x,y,z in [(30,77,185),(82,55,206),(48,86,224),(21,104,260)]]
    panel('Lapel',p,canary,9);tube('Piping',p[1:],1.37,hem)
    # Personal effects pocket with tape stitched across the bellows.
    for lo,hi,d,m in [(338,427,0,acid),(366,390,3,tape),(339,367,7,canary)]:
        p=[(s*x,y+d,z) for x,y,z in [(55,112,lo),(57,122,hi),(117,81,hi),(101,84,lo)]]
        panel('Shell pocket',p,m,22 if d==0 else 5)
        if d!=3:close('Pocket seam',p,hem,1.29)
    for x,d in [(65,123),(101,99)]:oval('Snap',(s*x,d,359),(4,2.1,4),steel,11)
    oval('Bottom snap',(s*29,105,437),(3.71,2.6,3.71),steel,11)
volume('Duty belt',[(364,0,0,104,98),(376,0,0,107,101),(391,0,0,109,101)],black,power=.9,H=11)
close('Waist buckle',[(-10,104,370),(11,104,370),(11,104,389),(-10,104,389)],brass,1.71)
volume('Seat',[(387,0,-2,98,93),(417,0,-6,107,88),(447,0,-8,117,81),(470,0,-12,102,67),(488,0,-12,65,39)],pants,power=.94)
for s in [-1,1]:
    part='arm'
    arm=volume('Jacket sleeve',stations('arm'),canary,s,[(241,14,2,10),(280,-11,2.6,10),(314,19,5,8),(330,-14,4.2,9),(356,23,4.1,7),(379,-8,4.2,9),(399,12,5.2,7)],slope=-8,H=151)
    strip(arm,274,21,lead=-6*s,closed=True)
    strip(arm,328,20,lead=-5*s,closed=True)
    cuff=volume('Elastic cuff',[(400,163,21,22,31),(415,165,22,23,32),(428,166,22,20,26)],canary,s,H=14,slope=-7)
    for j in range(0,56,2):tube('Gather',cuff[:,j],1.18,acid,6)
    volume('Wrist',[(411,165,20,17,22),(434,166,21,17,23),(449,166,21,17,23)],skin,s,H=17)
    part='hands'
    volume('Hand',[(430,166,21,16,22),(445,167,23,19,24),(465,169,25,22,30),(478,171,26,20,30),(487,172,26,15,27)],skin,s,H=29)
    for i,(n,l) in enumerate(zip(['index','middle','ring','little'],[40,46,43,34])):
        t=np.linspace(0,1,21)
        p=np.c_[s*(171+i*3+5*sin(pi*t)-13*t*t),47-i*14.4+4*t*t,476+l*t]
        tube(n,p,7.55-1.9*t-.93*t*t+.4*sin(4*pi*t),skin,12)
        oval(n,p[-1],(4.7,4.4,4.7),skin,11)
        oval(n,p[-3]+[s*3.6,1,3],(1.81,3.9,4.3),nail,11)
    tube('thumb',[(s*154,31,450),(s*151,41,463),(s*149,46,480),(s*149,47,495)],[10.4,9.3,7.4,5.7],skin,13)
    oval('thumb',(s*149,47,495),(5.7,5.9,6.3),skin)
    part='leg'
    leg=volume('Cargo trousers',stations('legs'),pants,s,[(461,-6,2.4,11),(482,13,2.7,10),(551,-23,3,13),(591,23,3,10),(625,-28,4.4,12),(665,34,3.8,14),(698,-22,4,12),(728,8,5.1,9),(747,-13,5,9),(764,9,5.4,6)],power=.89,H=205)
    tube('Trouser seam',leg[:,14 if s>0 else 42],1.2,black)
    v=volume('Ankle rib',[(767,97,0,41,50),(782,98,0,37,46),(793,98,0,35,42)],navy,s,H=13)
    for j in range(0,56,3):tube('Elastic',v[:,j],1.45,black,5)
    # Slanted box pocket on the outside leg, with a central expansion pleat.
    for z,b,d,m in [(486,590,0,pants),(487,517,5,pocket)]:
        p=[(s*x,y+d,t) for x,y,t in [(91,90,z),(93,94,b),(136,34,b),(132,39,z)]]
        panel('Cargo box',p,m,82 if d==0 else 6)
        close('Twin needle',p,black,1.45)
    tube('Bellows',[(s*116,62,516),(s*118,67,555),(s*118,65,590)],2.91,pocket)
    part='boots'
    volume('Padded collar',[(766,99,2,32,39),(783,99,2,34,43),(800,99,2,31,42)],seam,s,H=17)
    volume('Nubuck upper',[(775,98,0,28,37),(804,99,2,29,43),(825,101,6,30,51),(840,102,13,31,70),(847,104,19,33,79),(862,105,19,34,83),(868,105,19,34,83)],hide,s,power=.76)
    volume('Sole',[(865,105,20,34,83),(871,105,20,35,84),(882,105,20,34,83)],tread,s,H=7,power=.71)
    for j in range(7):oval('Lug',(105*s,-46+22*j,879),(35,8,5),tread,10)
    for i in range(6):
        z=794+i*9;y=42+4*i
        for j in [-1,1]:
            oval('Eyelet',(s*(98+j*18),y-1,z),(3,2,3),seam,10)
            tube('Cross lace',[(s*(98+j*18),y,z),(s*101,y+7,z+4),(s*(103-j*18),y+4,z+8)],1.41,lace,6)
    tube('Heel welt',[(s*(104+x),81-x*x*.013,841+.023*x*x) for x in range(-31,32,2)],1.3,seam)
part='head'
volume('Neck',[(128,0,-3,31,39),(151,0,-4,30,36),(175,0,1,36,40),(195,0,7,40,49)],skin,H=43)
# The jaw rests high against an ample neck. Measured front and profile planes.
a=np.arange(222)*pi/111
z=np.linspace(48,169,148)[:,None]
profile=np.array([[48,7,-31,14],[58,26,-47,27],[71,36,-54,35],[87,40,-57,43],[100,41,-54,44],[111,42,-53,47],[120,42,-48,48],[130,40,-36,49],[142,36,-22,51],[150,32,-12,51],[160,24,2,41],[169,12,8,26]])
w,b,f=[sum(np.interp(z+i,profile[:,0],col) for i in [-1,0,1])/3 for col in profile.T[1:]]
x=w*sin(a);u=abs(x)
y=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    5*g(u-23,13)*g(z-109,8)-3*g(u-16,10)*g(z-99,4)+2.9*g(u-16,10)*g(z-91,5)
    +5*g(x,6)*g(z-104,9)+7.7*g(x,6.5)*g(z-111,4.5)+5.2*g(u-7,4.2)*g(z-113,3.8)
    +2.94*g(u-4,10)*g(z-126,3)+4*g(x,11)*g(z-132,3.7)-1.14*g(x,12)*g(z-129,1.2)
    -1.76*g(u-10-.68*(z-114),1.54)*g(z-124,11)-1.78*g(u-21,2.9)*g(z-129,5)
    +3.7*g(x,17)*g(z-144,6)-1.8*g(z-154+.012*u*u,1.88)
    -.51*g(z-105-.013*(u-16)**2,1)*g(u-19,9)-.45*g(z-82+.011*u*u,1.08)*g(x,15))
h=z-8*g(z-157,16)*(1-cos(a))
o=grid('Road jaw',np.stack([x,y,h],-1),skin)
img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size
buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pixels=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(270+x)*iw/1734;yy=h*ih/907
i=xx.astype(int);j=yy.astype(int)
rgb=sum(pixels[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for k in [0,1] for r in [0,1])
amount=np.clip((cos(a)-.18)*1.85,0,.96)*np.clip((169-h)/12,0,1)
col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
col[:,:,:3]+=amount[:,:,None]*(np.maximum(rgb,0)**2.2*1.26-col[:,:,:3])
col[:,:,:3]*=rng.normal(1,.052,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',col.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
clr=m.node_tree.nodes.new('ShaderNodeVertexColor');clr.layer_name='Complexion'
m.node_tree.links.new(clr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for s in [-1,1]:
    oval('Ear',(s*40,0,118),(7,10,13),skin)
    oval('Ear recess',(s*42,7,118),(3.5,5,7),ear)
    oval('Hoop catch',(s*41,9,130),(2,2,2.25),gold)
    t=np.linspace(0,2*pi,37)
    tube('Hoop',np.c_[s*(42+6.33*sin(t)),8+6.2*sin(t),143-11.5*cos(t)],1.51,gold)
    t=np.linspace(-1,1,25)
    tube('Brow',np.c_[s*(17.8+9.5*t),43.4-4.6*t-2.3*t*t,90+1.84*t*t-.5*t],.11+.94*(1-t*t),hair)
    tube('Lid',np.c_[s*(17.6+7*t),39.2-3.14*t-1.96*t*t,98.2+1.55*t*t-.53*t],.12+.36*(1-t*t),hair)
    oval('iris',(s*17.6,39.2,99.45),(2.6,.72,1.78),pupil)
    oval('Catchlight',(s*17.6-.86,40,98.71),(.41,.16,.32),helmet,9)
    oval('Nostril',(s*6.4,52.2,113.3),(1.89,.8,.77),ear,12)
# Individual salt-and-pepper locs fanning down round the helmet suspension.
oval('Roots',(0,-22,112),(44,36,40),hair)
oval('Gathered hair',(0,-43,149),(50,42,39),hair)
for k in range(89):
    t=np.linspace(0,1,20)
    az=1.17+(k+.5)*3.92/89
    ring=k%3
    radius=36+(23+ring*6)*t**.97+3*sin(8*t+az*12)
    length=58+40*max(0,-cos(az))+rng.uniform(-16,14)-ring*4
    p=np.c_[radius*sin(az)+2.8*sin(7*t+k),-10+radius*cos(az)-23*t+3.4*cos(6*t+k),89+length*t+25*max(0,-cos(az))*(1-t)**2]
    r=rng.uniform(4.6,7.4)*(1+.07*np.sin(t*24+k))*(1-.7*t**18)
    tube('Loc',p,r,[hair,pepper,pepper,hair][k%4],9)
    u=unit(np.gradient(p,axis=0));v=unit(np.cross(u,[1,0,0]));f=np.cross(u,v)
    for l in range(6):
        phi=l*1.047+sin(t*12+k)*.24+.6*t
        curve=p+r[:,None]*(v*cos(phi[:,None])+f*sin(phi[:,None]))
        tube('Silver whisker',curve,.21+.2*sin(pi*t),silver if (k+l)%3 else hair,4)
# Domed white shell. A downward rear brim and narrow longitudinal ribs.
a=np.arange(102)*2*pi/102
t=np.linspace(.005,1,45)[:,None]
r=sin(1.46*t)
cap=np.stack([55*r*sin(a),-10+66*r*cos(a),27+63*(1-cos(1.54*t))-19*r*cos(a)],-1)
grid('Hard hat',cap,helmet)
for k in [0,4,98,51,47,55]:
    tube('Raised ribs',cap[:,k],3.8 if k in (0,51) else 1.85,helmet,11)
t=np.linspace(0,1,10)[:,None]
brim=np.stack([(50+11*t)*sin(a),-10+(62+12*t+13*t*cos(a))*cos(a),87-18*cos(a)+t*(4-8*cos(a))],-1)
brim=np.concatenate([brim,brim[:,:1]],1)
grid('Swept brim',brim,helmet,False).modifiers.new('Thickness','SOLIDIFY').thickness=.006
tube('Brim lip',brim[-1],1.63,helmet)
for k in range(8):
    a=np.linspace(k*pi/4-.275,k*pi/4+.275,19)[None,:]
    t=np.linspace(.798,.948,7)[:,None]
    r=sin(t*1.46)
    grid('Helmet stripe',np.stack([(55*r+1.55)*sin(a),-10+(66*r+1.55)*cos(a),27+63*(1-cos(1.54*t))-19*r*cos(a)],-1),canary,False)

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
for n,x,z,w,h,f in [('front',0,.844,600,1024,1.815),('portrait',.61,1.492,700,800,.521),('side',5,.844,600,1024,1.815),('back',0,.844,600,1024,1.815)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF006C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
