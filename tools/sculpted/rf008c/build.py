"""RF008C. Front axis 260 and profile axis 673; dimensions in wardrobe photo pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF008C/realism').resolve()
scale=.00207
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
block=json.loads((out.parent/'pattern/slicker.json').read_text())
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
sun=pigment('Rain PVC','F3A700',.43)
yolk=pigment('Storm welt','C78705',.49)
tape=pigment('Silver stripe','A49D9E',.36,.26)
steel=pigment('Gunmetal','645D54',.3,.72)
fleece=pigment('Hoodie','19181D',.8)
cord=pigment('Cotton cord','373437')
pants=pigment('Army twill','49422E',.74)
edge=pigment('Rough seam','665B38')
flap=pigment('Washed canvas','514831',.79)
boots=pigment('Wellingtons','474832',.47)
mud=pigment('Old mud','665237',.67)
sole=pigment('Sole','2B2922',.58)
skin=pigment('Sunburn','CE8564')
crease=pigment('Crease','9D5340')
tip=pigment('Nail','D89276')
knit=pigment('Rib wool','322F28',.79)
rib=pigment('Marl','484338',.78)
hair=pigment('Dark waves','24201F',.58)
salt=pigment('Graphite','46403F',.69)
silver=pigment('White whiskers','857B76',.69)
eye=pigment('Chestnut','332015',.23)
white=pigment('Eye light','FEF4E7')
for m in [sun,tape,fleece,pants,flap,boots,mud,skin,knit,rib,hair,salt]:
    nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=101 if m==sun else 60;noise.inputs['Detail'].default_value=6
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    f=.81 if m in (sun,skin) else .59
    for stop,t,c in zip(ramp.color_ramp.elements,[.28,.68],[f,2-f]):
        stop.position=t;stop.color=(*(np.array(m.diffuse_color[:3])*c),1)
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.29;bump.inputs['Distance'].default_value=.0017
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],bs.inputs['Normal'])
def patch(n,p,m,d=6,w=yolk):
    panel(n,p,m,d)
    close('Welt',p,w,1.1)
def snap(p):
    oval('Snap',p,(4.04,2.9,4.24),steel,12)
volume('Neck',[(112,0,-11,41,49),(149,0,-8,43,49),(179,0,0,47,49),(197,0,9,4,52)],skin)
volume('Hoodie',[(166,0,-9,60,52),(187,0,-3,70,58),(213,0,0,82,73),(253,0,2,82,89),(292,0,4,96,105)],fleece,power=.88)
volume('Black cowl',[(130,0,-62,49,34),(138,0,-67,70,39),(147,0,-69,78,42),(163,0,-66,77,47),(187,0,-67,80,43),(201,0,-74,57,24)],fleece,folds=[(148,7,3,4),(169,-6,4,6)])
# Sagging waterproof hood behind shoulder blades
hood=volume('Yellow hood',[(161,0,-67,71,37),(168,0,-71,90,51),(180,0,-78,91,47),(199,0,-94,88,33),(214,0,-100,82,34),(234,0,-109,66,23),(247,0,-110,41,16),(251,0,-112,18,7)],sun,folds=[(177,14,4,6),(198,-17,3,8),(221,17,3,8)],H=63)
close('Hood opening',hood[5],yolk)
for j in [23,33]:tube('Hood seam',hood[:,j],1.11,yolk)
part='coat'
shell=volume('Slicker',stations('jacket'),sun,folds=[(206,14,2,8),(239,-12,1.7,12),(287,21,2,10),(334,-18,2,9),(359,21,3,9),(386,-32,3,11),(452,19,1.8,14),(488,25,2.2,8),(510,-9,2,6)],gap=.015,power=.90,H=170,W=155)
# Open the neck and overlap the placket below the zip.
u=np.linspace(0,1,155)[None,:]
v=shell[:,:,2]
shell[:,:,0]+=np.sign(.5-u)*np.clip((271-v)*.78,0,68)*np.exp(-np.minimum(u,1-u)*9)
obj=bpy.data.objects['Slicker'];obj.data.vertices.foreach_set('co',xyz(shell).astype('f').ravel());obj.data.update()
strip(shell,306,24)
strip(shell,435,27,.165,.835)
tube('Hem',shell[-1],2,yolk)
tube('Hem stitching',shell[-8],1.01,yolk)
for s in [-1,1]:
    for a,b in [(15,23),(55,63)]:
        q=shell[13:74,a:b].copy() if s==1 else shell[13:74,-b:-a].copy()
        q[:,:,:2]+=2.3*unit(q[:,:,:2])
        grid('Brace',q,tape,False)
        for j in [0,-1]:tube('Binding',q[:,j],.83,steel)
    tube('Zip',shell[:69,0 if s==1 else -1],2.19,fleece)
    tube('Hoodie edge',[(s*x,d,z) for x,d,z in [(64,-42,141),(70,-6,152),(54,37,169),(20,63,190),(0,69,201)]],[14,13,10,8,4],fleece,16)
    p=[(s*x,d,z) for x,d,z in [(77,-22,151),(95,26,178),(92,57,189),(32,94,224),(7,108,259),(40,72,190)]]
    patch('Storm collar',p,sun,12)
    snap((s*84,65,188))
    tube('Drawstring',[(s*x,d,z) for x,d,z in [(52,85,212),(54,101,231),(54,105,259),(55,107,277)]],1.94,yolk)
    oval('Toggle',(s*54,106,260),(4,4,5),steel,12)
    tube('Hood cord',[(s*22,67,188),(s*16,78,210),(s*9,90,242)],1.85,cord)
    # Large box pockets wrinkled by weight.
    p=[(s*x,d,z) for x,d,z in [(45,138,377),(51,147,483),(112,101,491),(120,86,485),(110,90,386)]]
    patch('Smock pocket',p,sun,27)
    tube('Gusset',[(s*47,138,405),(s*48,143,469),(s*51,147,482)],2.85,yolk)
    p=[(s*x,d,z) for x,d,z in [(45,142,375),(110,101,386),(123,92,419),(56,147,413)]]
    patch('Storm flap',p,sun,11)
    snap((s*62,144,403));snap((s*110,107,408))
# The fastening is curved over the stomach.
z=np.arange(267,520,3)
p=np.interp(z,[267,304,340,390,433,518],[116,127,135,141,142,142])
vv=np.stack([np.linspace(-11,22,8)[None,:]+0*z[:,None],p[:,None]+0*np.arange(8),z[:,None]+0*np.arange(8)],-1)
grid('Fly',vv,sun,False).modifiers.new('Flap thickness','SOLIDIFY').thickness=-.013
for j in [0,7]:tube('Fly welt',vv[:,j],1.38,yolk)
for j in [1,47,78]:snap((0,p[j]+7,z[j]))
part='body'
volume('Seat',[(429,0,2,97,93),(493,0,-5,112,94),(538,0,-4,106,80),(560,0,-4,81,53),(577,0,-2,36,29)],pants,power=.92)
for s in [-1,1]:
    part='arm'
    v=volume('Shell sleeve',stations('arm'),sun,s,[(230,11,2,10),(265,-10,2,13),(293,16,2,8),(342,-16,4.4,8),(366,24,6,9),(385,-18,5.3,8),(397,16,5.1,8),(410,-7,5,8),(422,6,4.2,5)],H=133,slope=-7)
    strip(v,309,24,lead=-6*s,closed=True)
    v=volume('Cuff',[(425,174,16,25,32),(437,173,19,24,29),(448,172,20,23,27)],sun,s,H=14,slope=-5)
    for j in range(0,56,2):tube('Shirr',v[:,j],1.59,yolk,6)
    volume('Wrist',[(433,173,20,19,23),(450,172,21,21,23),(467,171,22,21,25)],skin,s,H=15)
    part='hands'
    volume('Hand',[(442,172,21,18,22),(456,172,23,22,25),(470,172,25,25,30),(482,173,25,23,30),(494,174,24,19,28)],skin,s,H=26)
    for i,(name,l) in enumerate(zip(['index','middle','ring','little'],[37,44,41,34])):
        t=np.linspace(0,1,20)
        p=np.c_[s*(169+4*i+6*sin(t*pi)-15*t*t),48-i*15-7*t,482+t*l]
        tube(name,p,7.8-2.23*t+.33*sin(t*5*pi),skin,12)
        oval(name,p[-1],(5.5,5.5,5.7),skin,12)
        oval(name,p[-4]+[s*4,1,4],(2.3,4,5),tip,11)
        for j in [6,12]:
            tube(name,[p[j]+[s*6,dy,.07*dy*dy] for dy in range(-4,5)],.45,crease,5)
    tube('thumb',[(s*157,32,454),(s*149,43,469),(s*145,47,487),(s*145,46,499)],[11,9,7.8,6.91],skin,14)
    oval('thumb',(s*145,46,499),(6.9,6.87,7),skin)
    oval('thumb',(s*145,52,496),(4.9,2,5.3),tip,11)
    part='leg'
    leg=volume('Trousers',stations('legs'),pants,s,[(494,-23,2,11),(549,16,2.3,12),(589,-29,3,12),(619,22,3,12),(640,-25,4.4,11),(664,23,5,9),(687,-12,4.5,7),(707,9,4,6)],power=.87,H=133)
    tube('Outseam',leg[:,14 if s>0 else 42],1.15,edge)
    for h,b,d in [(528,635,0),(529,558,6)]:
        p=[(s*x,y+d,z) for x,y,z in [(85,88,h),(81,87,b-4),(94,79,b),(131,29,b-3),(129,30,h)]]
        patch('Cargo pouch',p,flap if d else pants,85 if d==0 else 8,edge)
    snap((s*95,84,550))
    tube('Pocket pleat',[(s*108,61,557),(s*108,61,600),(s*108,59,630)],2.54,edge)
    part='boots'
    v=volume('Galosh',[(716,72,-16,41,51),(723,72,-16,41,50),(753,73,-16,38,47),(781,74,-15,33,41),(810,76,-13,28,37),(825,77,-10,27,43),(835,82,0,28,54),(845,88,12,29,71),(851,92,18,32,78),(864,94,18,34,81),(871,94,18,34,80)],boots,s,power=.82,H=62)
    for j in [0,3]:close('Boot rim',v[j],boots,2.11)
    tube('Instep',[(s*(78+x),25-.012*x*x,782+.04*x*x) for x in range(-27,28,2)],1.12,mud)
    tube('Heel welt',[(s*(81+x),-45+.009*x*x,832+.025*x*x) for x in range(-25,26,2)],1.31,mud)
    v=volume('Rubber sole',[(864,94,19,34,80),(870,94,19,35,82),(880,94,19,35,81)],sole,s,power=.74,H=9)
    for j in [0,2]:close('Muddy edge',v[j],mud,1.81)
    for j in range(8):oval('Lug',(94*s,-49+j*20,879),(35,8,5),sole,12)

part='head'
a=np.arange(232)*pi/116
z=np.linspace(42,163,152)[:,None]
profile=np.array([[42,8,-24,2],[47,26,-39,20],[60,42,-63,28],[75,45,-64,32],[86,46,-62,36],[100,48,-60,43],[110,49,-55,47],[120,47,-49,52],[132,45,-41,58],[145,39,-32,57],[156,33,-15,49],[163,22,4,36]])
w,b,f=[sum(np.interp(z+i,profile[:,0],col) for i in [-1,0,1])/3 for col in profile.T[1:]]
x=w*sin(a);u=abs(x)
y=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    6.8*g(u-26,12)*g(z-91,8.2)-2.5*g(u-18,11)*g(z-78,4)+2.4*g(u-16,10)*g(z-69,4)
    +6.4*g(x,7.3)*g(z-82,12)+12*g(x,8)*g(z-91,5)+6.7*g(u-9,4.4)*g(z-94,4)
    +5*g(x,14)*g(z-108,5)+4.3*g(x,14)*g(z-116,3)-1.91*g(x,14)*g(z-112,1.4)
    -2.4*g(u-14-.73*(z-94),1.74)*g(z-101,10)
    -1.26*g(z-84-.009*(u-17)**2,1.1)*g(u-21,11)
    -.92*g(z-61+.009*x*x,.91)*g(x,27))
y+=np.maximum(0,-cos(a))*np.clip((86-z)/34,0,1)*26
h=z-5*g(z-149,17)*(1-cos(a))
o=grid('Sweep jaw',np.stack([x,y,h],-1),skin)
img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size
buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pixels=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(267+x)*iw/1734;yy=h*ih/907
i=xx.astype(int);j=yy.astype(int)
rgb=sum(pixels[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for k in [0,1] for r in [0,1])
amount=np.clip((cos(a)-.18)*1.85,0,.96)*np.clip((163-h)/12,0,1)
col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
col[:,:,:3]+=amount[:,:,None]*(np.maximum(rgb,0)**2.2*.99-col[:,:,:3])
col[:,:,:3]*=rng.normal(1,.052,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',col.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
clr=m.node_tree.nodes.new('ShaderNodeVertexColor');clr.layer_name='Complexion'
m.node_tree.links.new(clr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for s in [-1,1]:
    oval('Ear',(s*46,-22,114),(9,12,15),skin)
    oval('Ear bowl',(s*48,-19,113),(6,7,9),crease)
    t=np.linspace(-1,1,28)
    tube('Brow',np.c_[s*(19+11*t),33-5*t-3*t*t,64+3.6*t*t+.6*t],.31+1.52*(1-t*t),hair)
    oval('iris',(s*17,29,77.62),(2.42,1.35,1.94),eye)
    oval('Catchlight',(s*17-.7,30.3,76.97),(.45,.29,.36),white,9)
    oval('Nostril',(s*8.2,48.2,95),(2.76,1.31,1.29),hair,12)
# Swept facial hair, short by the sideburns and long under the jaw.
a=np.linspace(-2.14,2.14,106)[None,:]
t=np.linspace(0,1,40)[:,None]
top=116-23*(1-np.cos(a))+5*g(a,.31)
r=1-.49*t**5
xx=51*r*sin(a)
yy=4+18*t+(48+19*sin(t*pi))*r*cos(a)
zz=top+t*(168-top-10*(1-cos(a)))
beard=np.stack([xx,yy,zz],-1)
grid('Beard',beard,hair,False).modifiers.new('Density','SOLIDIFY').thickness=.021
oval('Under chin',(0,21,140),(47,44,26),hair)
for k in range(586):
    j=rng.integers(4,102);i=rng.integers(0,28)
    p=beard[i:i+14,j].copy()
    q=np.linspace(0,1,len(p))
    p[:,0]+=1.97*sin(6*q+k)+4*q*np.sign(52-j)
    p[:,1]+=1.61*cos(7*q+k)+2.08
    p[:,2]+=rng.uniform(-3,3)+.83*sin(17*q)
    m=rng.choice([hair,salt,silver],p=[.39,.43,.18])
    tube('Beard curl',p,1.42-1.21*q,m,6)
    for l in range(2):
        tube('Filament',p+np.c_[1.31*cos(q*8+l*3),1.66+sin(q*8+l*3),q],.32-.22*q,silver if (k+l)%4 else salt,4)
for s in [-1,1]:
    t=np.linspace(0,1,31)
    for k in range(39):
        p=np.c_[s*(1.2+34*t-6*t**9),53-19*t**2+3.4*sin(k*1.22)+1.7*sin(k*7+6*t),101+6*sin(pi*t)-4*t**6+3.4*cos(k*1.22)+1.3*sin(k*3+5*t)]
        tube('Moustache',p,1.61-1.48*t,[salt,hair,hair,hair][k%4],6)
# Fold-over knit, pitched back.
a=np.arange(92)*2*pi/92
z=np.linspace(30,110,62)[:,None]
r=np.interp(z,[30,33,39,46,57,68,74,78,85,102,110],[6,21,34,43,49,52,52,55,56,56,54])
def cap(z,r,a):
    return np.stack([r*sin(a),-14+1.10*r*cos(a),z-21*(z-30)/80-.47*r*cos(a)-.24*r*np.maximum(0,cos(a))],-1)
v=cap(z,r,a)
grid('Toque',v,knit)
for j in range(0,92):
    tube('Knit',v[32:,j],1.45 if j%2 else 1.82,rib if j%2 else knit,6)
    if j%2==0:tube('Crown ribs',v[:35,j],1.61*(r[:35,0]/52),rib,5)
close('Fold',v[33],knit,2)
close('Rib edge',v[-1],knit,2)
oval('Nape',(0,-46,122),(41,21,22),hair)
oval('Top knot',(0,-14,30),(7,7,3),knit,12)

scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.30,.29,1)
def aim(o,z):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for p,e in [((-2,-3,3.5),170),((3,-3,1.5),94),((2,1,3),190)]:
    bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=2;aim(o,1)
bpy.ops.object.camera_add(location=(0,-5,1));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.view_settings.look='AgX - Medium High Contrast'
for n,x,z,w,h,f in [('front',0,.89,600,1024,1.924),('portrait',.61,1.599,700,800,.55),('side',5,.89,600,1024,1.924),('back',0,.89,600,1024,1.924)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF008C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
