"""RF003C. Full-length design plate: axis x298, floor row 873, profile x700."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF003C/realism').resolve()
scale=.0022
def xyz(v):
    return (np.array(v)-[0,0,873])*[scale,-scale,-scale]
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
blue=pigment('EMS nylon','1E396B',.68)
navy=pigment('Doubled fabric','192F5C',.71)
sky=pigment('Thread','3B5880',.79)
edge=pigment('Binding','121C30',.78)
shirt=pigment('Cotton','292732',.86)
pant=pigment('Ripstop','48444D',.73)
pouch=pigment('Bellows','413E47',.72)
reflect=pigment('Reflective','CCC9C6',.36,.21)
white=pigment('Enamel','E1E4EF')
scarlet=pigment('Badge border','B62230')
cobalt=pigment('Star','2352A0')
nitrile=pigment('Nitrile','326BCC',.48)
black=pigment('Moulded rubber','171519',.57)
speaker=pigment('Speaker','37343A',.55)
steel=pigment('Steel','AA9A89',.3,.69)
brass=pigment('Brass','E4BD7A',.32,.63)
boot=pigment('Leather','302A2B',.44)
skin=pigment('Warm dark brown','794631',.55)
ear=pigment('Warm recess','46221A',.59)
beard=pigment('Cropped beard','1E1314',.69)
hair=pigment('Stubble','2A1D1B',.74)
brown=pigment('Brown eyes','29140E',.28)
lip=pigment('Lip','854331',.47)
for m in (blue,navy,pant,pouch,boot,nitrile,skin):
    tree=m.node_tree;sh=tree.nodes.get('Principled BSDF')
    noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Detail'].default_value=6;noise.inputs['Scale'].default_value=53
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for pt,x,c in zip(ramp.color_ramp.elements,[.32,.64],[.66,1.22]):
        pt.position=x;pt.color=(*(np.array(m.diffuse_color[:3])*c),1)
    tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.0007
    tree.links.new(noise.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])
def band(v,at,h,tilt=0):
    a=np.linspace(0,2*pi,v.shape[1])
    z=v[:,:,2].mean(axis=1)
    p=at+np.linspace(0,h,13)[:,None]+tilt*sin(a)-4*cos(2*a)
    i=np.searchsorted(z,p).clip(1,len(z)-1);j=np.arange(len(a))
    b=v[i-1,j]+(v[i,j]-v[i-1,j])*((p-z[i-1])/(z[i]-z[i-1]))[:,:,None]
    b[:,:,:2]+=1.93*unit(b[:,:,:2]-b[:,:,:2].mean(1,keepdims=True))
    b=np.concatenate([b,b[:,:1]],axis=1)
    grid('Reflective tape',b,reflect,False)
    for r in [0,-1]:tube('Tape piping',b[r],.79,steel)
def pocket(s,x,d,z,w,h,drop,metal,m):
    for depth,height,fab in [(d,h,m),(d+5,h*.32,m)]:
        pts=[(s*(x+w*u),depth-drop*u,z+height*v+4*u) for u,v in [(-1,0),(-1,.91),(-.84,1),(.85,1),(1,.89),(1,0)]]
        panel('Gusset',pts,fab,16 if depth==d else 5)
        tube('Pocket edge',pts+[pts[0]],1.42,edge if fab==navy else boot)
        tube('Top stitch',[(x,y+1.1,z-1.7) for x,y,z in pts[1:-1]],.46,sky if fab==navy else pant)
    for i in [-1,1]:oval('Stud',(s*(x+w*.57*i),d+7-drop*.57*i,z+h*.25+2*i),(3.5,1.65,3.5),metal,12)
# Broad taper at the armpits, volume at the waistband, elasticated inset.
body=volume('Paramedic shell',[(141,0,-7,50,56),(152,0,-4,71,66),(173,0,0,115,77),(195,0,0,119,85),(232,0,0,109,93),(265,0,0,101,94),(302,0,0,99,92),(342,0,3,106,95),(381,0,4,113,96),(395,0,3,115,94),(405,0,3,111,92),(416,0,3,109,89)],blue,folds=[(203,12,2,13),(234,-24,2,8),(281,22,2,10),(324,-40,3.3,14),(347,20,3.1,12),(376,-19,2.5,8),(395,7,3.2,8)],power=.78,H=150,W=94)
band(body,244,24)
waist=volume('Elastic hem',[(401,0,2,111,94),(411,0,2,114,94),(421,0,2,112,92)],navy,power=.76,H=7)
tube('Hem seam',waist[-1],2,edge)
for j in [15,47,79]:tube('Panel seam',body[:,j],1.15,edge)
tube('Rear yoke',body[33,24:71],1.3,edge)
tube('Rear stitch',body[34,24:71],.62,sky)
neck=volume('Cotton neck',[(149,0,0,37,45),(156,0,0,48,62),(173,0,2,51,64)],shirt)
t=np.linspace(0,1,23)[:,None]
a=np.linspace(-1,1,36)
tee=np.stack([a*(38-35*t),69+33*t+6*sin(pi*t)-8*a*a,149+72*t+6*cos(a*pi/2)*(1-t)],-1)
grid('Undershirt',tee,shirt,False)
tube('Neck binding',tee[0],2.7,edge)
collar=volume('Turned collar',[(117,0,-9,49,52),(124,0,-6,55,57),(141,0,-2,65,63),(155,0,-3,53,62),(173,0,0,58,68)],navy,folds=[(129,4,1.5,7)],gap=.84,H=28)
tube('Collar piping',collar[0],2,blue)
t=np.linspace(0,1,53)
for s in [1,-1]:
    tube('Folded collar',collar[:,0 if s>0 else -1],2,blue)
    p=np.array([(s*41,60,141),(s*51,76,170),(s*25,94,194),(s*4,104,222),(s*20,92,179)])
    panel('Storm facing',p,blue,9)
    tube('Facing stitch',p,1,sky)
    tube('Zip teeth',[(s*39,70,151),(s*26,86,176),(s*9,99,208),(s*3,103,228)],2.1,black)
panel('Zip guard',[(-11,100,212),(-11,105,413),(20,105,413),(19,100,206)],navy,13)
for x in [-9,18]:tube('Flat fell',[(x,101,212),(x,106,410)],1,sky)
for z in range(235,418,31):oval('Poppers',(0,104+(z-213)*.024,z),(2.6,1.6,2.6),steel,10)
tube('Zipper pull',[(0,103,211),(0,104,222),(4,104,226),(6,104,213),(0,103,211)],1,steel)
pocket(1,70,99,301,31,86,14,steel,navy)
pocket(-1,68,99,303,33,87,15,steel,navy)
# Gold service pin and shoulder radio, curled cord.
panel('Name tape',[(-88,67,196),(-86,72,214),(-34,90,210),(-35,88,190)],navy,6)
panel('Brass bar',[(-82,75,199),(-81,78,206),(-39,91,202),(-39,90,195)],brass,3)
panel('Mic tab',[(42,85,188),(42,88,207),(88,73,211),(88,69,192)],navy,8)
def radio(x,z,y=0):return [75+.93*x-.27*z,85-.25*x+.31*z+y,166+.26*x+.96*z]
for w,h,y,m in [(18,23,1,black),(15,19,4,speaker)]:
    corners=[radio(i*w,j*h,y) for i,j in [(-1,-.72),(-.77,-1),(.71,-1),(1,-.7),(1,.83),(.65,1),(-.74,1),(-1,.78)]]
    panel('Remote mic',corners,m,20)
for k in range(-12,14,4):tube('Grille',[radio(-11,k,5),radio(11,k,5)],1.19,black,6)
tube('Strain relief',[radio(0,19,1),radio(0,37,1)],5.74,black)
t=np.linspace(0,1,279)
tube('Cord socket',[radio(0,34,1),(64,103,200),(63,107,205)],4.1,black)
tube('Coil',np.c_[63+42*t**4+3.3*sin(181*t),107-24*(t**7)+3.3*cos(181*t),201+123*(1-(1-t)**1.41)],2.1,black,7)
def patch(s):
    # Curved reflective insignia, two concentric rings and six-point star.
    def curve(x,y,d):
        theta=1.0-x/42
        level=218+y+.10*x
        axial=np.interp(level,[179,192,214,240,269],[105,112,122,130,137])
        rx=np.interp(level,[179,192,214,240,269],[8,20,28,29,32])
        lateral=axial+(rx+d+.5)*sin(theta)
        return np.stack([s*lateral,(51+d+.5)*cos(theta)-3,level],-1)
    a=np.linspace(0,2*pi,47)[None,:]
    for radius,d,m in [(26,9,scarlet),(23,10.4,white)]:
        r=np.linspace(.05,radius,8)[:,None]
        v=curve(r*sin(a),r*cos(a),d)
        grid('EMS roundel',v,m,False)
    for k in range(3):
        u,v=np.meshgrid(np.linspace(-4.5,4.5,6),np.linspace(-18,18,12))
        b=pi*k/3
        grid('Star of Life',curve(u*cos(b)-v*sin(b),u*sin(b)+v*cos(b),11+k*.12),cobalt,False)
    u=np.linspace(-12,12,26)
    tube('Staff',curve(0*u,u,12),.68,white)
    tube('Serpent',curve(2*sin(u*.62),u,12),.59,white)
for s in [1,-1]:
    part='arm'
    v=volume('Windbreaker sleeve',[(174,105,0,8,25),(186,112,-2,20,38),(208,122,-3,28,51),(234,130,-4,29,50),(263,137,-3,32,50),(290,146,0,31,43),(316,148,5,33,46),(347,154,8,32,47),(375,159,11,31,41),(390,160,13,31,37),(398,161,14,25,32)],blue,s,[(254,17,2.2,12),(294,-9,3.7,10),(307,13,4,8),(324,-19,5.4,10),(338,12,5,9),(355,17,4.5,8),(373,-18,5.2,8),(386,10,3.7,7)],H=129,slope=-6)
    band(v,265,24,-3*s);patch(s)
    cuff=volume('Knit cuff',[(389,161,14,24,29),(402,163,16,23,29),(413,164,17,21,25)],edge,s,H=15,slope=-5)
    for j in range(0,56,2):tube('Rib',cuff[:,j],.72,shirt,5)
    volume('Wrist',[(399,163,17,20,24),(418,165,18,16,19),(428,165,19,15,17)],skin,s,H=16)
    part='hands'
    palm=volume('Hand',[(418,165,17,18,24),(424,165,17,19,24),(436,165,19,20,26),(453,163,20,22,31),(463,164,21,20,32),(470,165,21,14,29),(474,165,21,9,22)],nitrile,s,[(425,2,1.4,2.6),(435,-4,1.1,3)],H=39)
    tube('Hand',palm[1],1.52,nitrile,7)
    for k,(name,l) in enumerate(zip(['index','middle','ring','little'],[37,43,42,34])):
        t=np.linspace(0,1,19)
        p=np.stack([s*(162+4*k+2*sin(t*pi)-14*t*t),43-14.5*k+6*t*t,461+l*t],-1)
        tube(name,p,(7.6-2*t)*np.sqrt(np.clip((1.04-t)*6,0,1)),nitrile,12)
        oval(name,p[-2],(4.9,5,5),nitrile,12)
    tube('thumb',[(147*s,26,443),(144*s,35,451),(143*s,40,466),(140*s,42,477),(139*s,42,481)],[9,9,8,7,3],nitrile,15)
    part='leg'
    q=volume('Cargo pants',[(399,50,1,56,71),(434,54,-3,57,81),(465,55,-6,57,84),(511,58,-5,54,77),(554,63,0,52,67),(591,68,7,48,57),(616,69,9,44,52),(645,72,3,43,50),(681,77,-5,46,52),(727,82,-8,44,46),(759,85,-6,48,47),(777,86,-2,38,41),(785,87,0,32,40)],pant,s,[(476,-31,2,12),(551,44,3,11),(584,-24,3.5,10),(609,14,4,8),(652,27,3,12),(688,-20,2,8),(743,-11,5,7),(764,16,6,9)],H=185,power=.86)
    band(q,705,25,-2*s)
    tube('Seam',q[:,14 if s==1 else 42],1.12,pouch)
    pocket(s,103,56,463,19,109,22,steel,pouch)
    part='boots'
    volume('Boot shaft',[(752,86,1,30,37),(777,88,2,33,39),(807,91,5,33,43),(820,93,10,35,51),(833,96,18,36,69),(843,97,20,38,79),(857,98,20,39,81)],boot,s,power=.73)
    volume('Boot sole',[(855,98,20,40,82),(865,98,20,40,83),(872,98,20,40,83)],black,s,H=7,power=.64)
    for i in range(7):oval('Lug',(98*s,-45+22*i,870),(40,8,4),black,10)
    for i in range(5):
        z=785+9*i;d=44+i*4.5
        for j in [-1,1]:
            oval('Eyelet',(s*(91+19*j),d-2,z),(2.7,2,2.7),steel,10)
            tube('Lace',[(s*(91+19*j),d,z),(s*91,d+6,z+5),(s*(91-18*j),d+2,z+8)],1.36,black,6)
    tube('Toe cap stitch',[(s*(97+u),69-u*u*.009,832+u*u*.021) for u in range(-32,34,2)],1.28,black)
part='head'
volume('Heavy neck',[(89,0,-6,25,32),(115,0,-3,33,40),(137,0,-1,34,41),(147,0,0,35,43),(161,0,1,39,48)],skin,H=51)
# Interpolate the frontal forehead outline and occiput against the profile.
landmarks=np.array([[31,2,-6,10],[32,8,-13,16],[36,17,-23,25],[43,25,-33,32],
    [52,32,-39,37],[61,35,-44,40],[68,35.6,-47,39],[78,36.4,-48,41],[86,36,-46,42],
    [94,35,-42,45],[103,34,-33,46],[111,33,-16,47],[118,29,2,48],[123,21,13,47],
    [126,13,25,45],[128,3,34,39]])
def surface(a,z):
    w,b,f=[sum(np.interp(z+i,landmarks[:,0],v) for i in [-1.2,0,1.2])/3 for v in landmarks.T[1:]]
    x=w*sin(a)
    u=abs(x);side=cos(a)
    depth=(f+b)/2+(f-b)/2*side
    depth+=np.clip(side*1.9,0,1)*(
        3.8*g(u-16,11)*g(z-60,3.7)+2.8*g(x,6)*g(z-62,5)-4.4*g(u-15,10)*g(z-67,4)
        +4*g(u-21,10)*g(z-76,6)-2*g(u-25,10)*g(z-87,7)
        +6*g(x,4.5)*g(z-73,10)+7*g(x,5.3)*g(z-78,4)+5*g(u-6,3.5)*g(z-79,3.1)
        -1.45*g(u-10-.5*(z-81),1.36)*g(z-87,8)+3*g(x,14)*g(z-91,7)
        +3.7*g(x,9)*g(z-92,2.1)+3.9*g(x,10)*g(z-96.5,2.4)-1.5*g(x,10)*g(z-94,1.2)
        +2.8*g(x,16)*g(z-111,7)-.35*g(z-50+.007*x*x+.18*sin(x*.65),.73)*g(x,18)
        -.42*g(z-54+.006*x*x+.25*sin(x*.52),.62)*g(x,18)-.72*g(u-2.8,1)*g(z-58,4))
    h=z-6.9*(1-side)*g(z-120,17)
    return np.stack([x,depth,h],-1)
a=np.arange(232)[None,:]*2*pi/232
z=np.linspace(31,128,150)[:,None]
v=surface(a,z)
x,y,h=v.transpose(2,0,1)
o=grid('Medic jaw',v,skin)
img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size;buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pix=buf.reshape(ih,iw,4)[::-1,:,:3]
def sample(x,y):
    x=x*iw/1728;y=y*ih/910
    i=x.astype(int);j=y.astype(int)
    return sum(pix[j+dy,i+dx]*((1-abs(x-i-dx))*(1-abs(y-j-dy)))[:,:,None] for dx in [0,1] for dy in [0,1])
front=sample(298+x,h)
profile=sample(702+y,h+9-.16*(h-31))
base=np.ones((*h.shape,4))*np.array(skin.diffuse_color)
wf=np.clip((cos(a)-.23)*1.95,0,.93)*np.clip((h-31)/6,0,1)*np.clip((128-h)/6,0,1)
ws=(1-wf)*np.clip((abs(sin(a))-.37)*2,0,.7)*np.clip((h-38)/7,0,1)*(1-g(y+6,15)*g(h-90,18))
base[:,:,:3]*=(1-wf-ws)[:,:,None]
base[:,:,:3]+=1.17*(wf[:,:,None]*np.maximum(front,0)**2.2+ws[:,:,None]*np.maximum(profile,0)**2.2)
base[:,:,:3]*=np.random.default_rng(3).normal(1,.057,(*h.shape,1))
cc=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
cc.data.foreach_set('color',base.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
attr=m.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Complexion'
m.node_tree.links.new(attr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs[0])
for s in (-1,1):
    oval('Ear',(s*36,-1,90),(6,9,12.5),skin)
    oval('Tragus',(s*39,4,89),(2.9,4,7),ear)
    t=np.linspace(-1,3.74,21)
    tube('Ear rim',np.c_[s*(37+5*cos(t)),5+1.9*sin(t),90-11*sin(t)],.45+.93*sin(np.linspace(0,pi,21)),skin)
    t=np.linspace(-1,1,27)
    tube('Brow',np.c_[s*(15+10*t),39.6-5*t-2.3*t*t,59.6-.9*t+2*t*t],.22+1.72*(1-t*t),beard)
    tube('Upper lid',np.c_[s*(15+6.4*t),35-3.6*t-1.2*t*t,65.6+.27*t+1.44*t*t],.11+.37*(1-t*t),hair)
    oval('iris',(s*15,34.6,66.4),(2.58,.72,1.92),brown)
    oval('Catchlight',(s*15-.73,35.86,65.87),(.46,.19,.36),white,12)
    oval('Nostril',(s*5.4,46.3,80.12),(1.93,1.3,.83),beard)
    t=np.linspace(0,1,16)
    for j in range(11):
        tube('Moustache',np.c_[s*(.03+15*t+.31*sin(j)),49.5-9*t*t+1.6*sin(.31*j),84.5+11*t**2+.42*j+.26*sin(6*t+j)],.38+.48*sin(pi*t),hair if j%3 else beard,5)
# Short curls on the chin, along the jawline and up to the ear.
rng=np.random.default_rng(33)
def beard_field(t,a):
    u=abs(a)
    line=np.interp(u,[0,.18,.36,.57,.94,1.4],[101,105,103,96,91,80])
    q=surface(a,line+t*(126-line))
    q[:,:,:2]+=(.71+1.86*sin(t*pi))[:,:,None]*np.stack([sin(a),cos(a)],-1)
    return q
ta,aa=np.meshgrid(np.linspace(0,1,29),np.linspace(-1.36,1.36,109),indexing='ij')
grid('Beard foundation',beard_field(ta,aa),beard,False)
for m in (beard,hair):
    n=1460
    t=rng.uniform(0,1,(1,n));a=rng.uniform(-1.36,1.36,(1,n))
    p=beard_field(t,a)[0];curl=np.linspace(0,1,5)[:,None]
    theta=rng.uniform(0,2*pi,(1,n))+curl*4.8
    points=p+np.stack([.5*sin(theta)+1.2*sin(a),.42*cos(theta)+1.31*cos(a),curl*2.3-1+0*a],-1)
    strips=np.stack([points+np.stack([s*.4*cos(a),-s*.4*sin(a),0*a],-1) for s in [-1,1]],axis=2)
    mesh('Trimmed whiskers',strips.transpose(1,0,2,3).reshape(-1,3),[(i,i+1,i+3,i+2) for i in range(0,n*10,2) if i%10!=8],m)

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
for n,x,z,w,h,f in [('front',0,.925,600,1024,1.985),('portrait',.77,1.688,680,720,.451),('side',5,.925,600,1024,1.985),('back',0,.925,600,1024,1.985)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF003C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
