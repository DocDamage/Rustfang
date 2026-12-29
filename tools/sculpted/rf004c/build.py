"""RF004C. Photographic stations from the front and right-facing profile."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF004C/realism').resolve()
scale=.00203
def xyz(v):
    return (np.array(v)-[0,0,885])*[scale,-scale,-scale]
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
block=json.loads((out.parent/'pattern/traffic.json').read_text())
def stations(key):
    sect=block['sections'][key];panels=block['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,loop) in enumerate(sect['profile']):
        edges=[panels[n]['vertices'][-2-i] for n in sect['pieces']]
        width=sum(u for u,v in edges)/(.203*loop)
        rows.append((sect['hem']-edges[0][1]/.203,x,y,width,ratio*width))
    return rows
coat=pigment('Signal orange','FC7419',.64)
welt=pigment('Burnt edging','B4470D',.65)
shirt=pigment('Shirt navy','1E2439',.72)
tie=pigment('Tie','161B2D',.65)
pant=pigment('Pressed wool','25283D',.72)
glove=pigment('Pearl kid','EEE7E0',.51)
cream=pigment('Cap twill','F0E8E2',.69)
sole=pigment('Sole','181519',.75)
boot=pigment('Calfskin','231E22',.32)
lime=pigment('Acid yellow','FCE54A',.55)
silver=pigment('Silver','C3BEBA',.38,.37)
brass=pigment('Brass','F8BE56',.27,.78)
patch=pigment('Badge navy','24364B')
speaker=pigment('Radio grille','363236',.56)
skin=pigment('Complexion','CD8E6B')
ear=pigment('Concha','9B5138')
pupil=pigment('Dark pupil','1C1112',.29)
iris=pigment('Olive iris','4A5335',.32)
brow=pigment('Chestnut','512B20',.68)
copper=pigment('Burnished copper','9E4119',.53)
auburn=pigment('Dark copper','63270F',.57)
gold=pigment('Ginger','A44720',.48)
rng=np.random.default_rng(47)
for m in (coat,shirt,pant,cream,glove):
    tree=m.node_tree;sh=tree.nodes.get('Principled BSDF')
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=128;noise.inputs['Detail'].default_value=4
    bump=tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.26;bump.inputs['Distance'].default_value=.00049
    tree.links.new(noise.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])
def trim(n,p,m,w=1):
    tube(n,np.concatenate([p,p[:1]]),w,m)
# Photo-fitted high visibility vest. Each opening widens from the slider
# towards its shoulder, so every tape band follows the panels in depth.
table=np.array(stations('vest'))
def vest(z,u,offset=0):
    x,y,w,d=[np.interp(z,table[:,0],r) for r in table.T[1:]]
    opening=.04+.82*np.clip((241-z)/81,0,1)**1.32+.037*g(z-398,6)
    a=opening+(2*pi-opening*2)*u
    def pw(a):return np.sign(a)*abs(a)**.91
    folds=1.1*sin(11*a+.028*z)+2.5*g(z-328+14*sin(a),8)-1.94*g(z-334+13*sin(a),4)+1.52*g(z-276-18*cos(3*a),6)
    r=offset+folds+10*np.clip((z-362)/23,0,1)+5*g(z-196,29)
    return np.stack([(w+r)*pw(sin(a)),y+(d+r)*pw(cos(a)),z+0*a],-1)
z=np.linspace(160,398,136)[:,None]
u=np.linspace(0,1,128)
v=vest(z,u)
grid('Traffic shell',v,coat,False).modifiers.new('Facing','SOLIDIFY').thickness=.004
for e in [v[-1],v[:,0],v[:,-1]]:tube('Binding',e,1.6,welt)
for h in [283,340]:
    for k,dep,m in [(0,8,lime),(8,15,silver),(23,7,lime)]:
        grid('Reflex stripe',vest(np.linspace(h+k,h+k+dep,15)[:,None],u,1.61),m,False)
for idx,s in enumerate([1,-1]):
    for back in [False,True]:
        z=np.linspace(174,295 if back else 283,68)[:,None]
        for start,end,m in [(0,5,lime),(5,18,silver),(18,23,lime)]:
            x=np.interp(z,[174,222,283,295],[46,50,42,42])+(np.linspace(start,end,10)-11.5)
            a=np.arcsin(np.clip((x/np.interp(z,table[:,0],table[:,3]))**(1/.91),0,.997))
            if back:a=pi-a
            if s<0:a=2*pi-a
            op=.04+.82*np.clip((241-z)/81,0,1)**1.32
            grid('Shoulder stripe',vest(z,np.clip((a-op)/(2*pi-2*op),0,1),1.68),m,False)
    p=[(s*x,y,z) for x,y,z in [(24,80,327),(29,97,386),(78,69,386),(73,58,327)]]
    panel('Expansion pouch',p,coat,20);trim('Pocket welt',p,welt,1.2)
    for k,h,m in [(0,25,coat),(9,12,silver)]:
        q=[(s*x,y,330+k+j*h) for x,y,j in [(26,85,0),(28,94,1),(80,70,1),(77,63,0)]]
        panel('Pocket flap',q,m,5)
    for x in (34,70):oval('Rivet',(s*x,111-x*.52,346),(3.1,1.5,3.1),silver,12)
volume('Collar band',[(144,0,1,23,30),(150,0,2,28,33),(166,0,1,35,41)],shirt,H=15)
volume('Shirt',[(150,0,1,23,30),(168,0,0,34,42),(192,0,0,51,46),(235,0,4,55,53),(283,0,0,59,60),(376,0,0,72,62)],shirt)
panel('Tie blade',[(-6,54,182),(-16,64,225),(0,78,249),(15,63,225),(6,54,182)],tie,6)
oval('Tie knot',(0,52,176),(10,9,11),tie)
for s in [1,-1]:
    panel('Collar point',[(s*x,y,z) for x,y,z in [(20,31,143),(34,48,164),(24,59,189),(4,58,167)]],shirt,7)
tube('Zip',[(0,81,242),(0,79,268),(0,71,294),(0,71,319),(0,76,361),(0,78,396)],4.2,sole)
tube('Slider',[(-2,85,244),(-1,86,255),(2,86,253),(2,86,244)],1,silver)
# Hand mic and cable.
def mic(u,z,h):return [49+u+.11*z,57+h-.29*u+.6*z,186+z]
for w,l,h,m in [(14,21,0,sole),(11,17,4,speaker)]:
    p=[mic(i*w,j*l,h) for i,j in [(-1,-.81),(-.76,-1),(.73,-1),(1,-.78),(1,.78),(.66,1),(-.64,1),(-1,.75)]]
    panel('Mic',p,m,19)
for h in range(-13,14,4):tube('Grille',[mic(-9,h,5),mic(9,h,5)],1.19,sole,6)
t=np.linspace(0,1,226)
tube('Flex',np.c_[51+11*t+2*sin(164*t),66+8*sin(t*pi)-18*t**3+2*cos(164*t),202+125*t],1.8,sole,6)
for s in [1,-1]:
    part='arm'
    v=volume('Sleeve',stations('sleeve'),shirt,s,[(296,12,2,9),(317,-9,3,8),(333,12,3.3,7),(366,17,2,10),(385,-9,3,8)],H=109,slope=-4)
    volume('Button cuff',[(391,122,9,16,23),(415,128,10,15,22),(423,129,10,14,21)],tie,s,slope=-3,H=14)
    oval('Cuff button',(128*s,32,410),(2.5,1.5,2.5),brass)
    for w,h,m in [(1,0,brass),(.89,2,patch),(.52,3.5,brass),(.42,5,shirt)]:
        p=[(s*(107+u*w*4+h*.76+t*4),16-u*16*w+h,221+20*w*t) for u,t in [(-1,-.77),(-.1,-1),(1,-.81),(.79,.3),(.03,1),(-.7,.52)]]
        panel('Service shield',p,m,5)
    volume('Skin at cuff',[(413,128,10,13,19),(436,129,12,12,17)],skin,s,H=7)
    part='hands'
    gloveBody=volume('Hand',[(423,129,11,14,20),(430,130,11,15,20),(443,131,14,14,18),(458,131,14,17,23),(469,131,15,17,26),(479,131,16,15,26),(483,131,16,9,22)],glove,s,[(437,4,1.3,2.6)],H=31)
    trim('Hand',gloveBody[1],glove,1.41)
    for j,(name,length) in enumerate(zip(['index','middle','ring','little'],[36,42,39,30])):
        t=np.linspace(0,1,14)
        p=np.c_[s*(130+3*j+3*sin(t*pi)-14*t*t),35-12.3*j+5*t*t,474+length*t]
        tube(name,p,6.39-2*t*t,glove,11);oval(name,p[-1],(4.4,4.5,4.1),glove,10)
    tube('thumb',[(s*120,25,452),(s*116,31,463),(s*112,33,477),(s*111,34,489)],[9.4,7.2,6.3,4.7],glove)
    oval('thumb',(111*s,34,489),(5,4.8,5.8),glove,10)
    part='leg'
    q=volume('Pressed slacks',stations('trouser'),pant,s,[(448,6,2.5,9),(588,20,2,14),(612,-16,2.6,10),(777,14,1.8,7),(796,-13,3.3,10),(813,9,2.5,9)],power=.88,H=171)
    for j in [0,28]:tube('Press line',q[:,j],.84,tie,5)
    trim('Blind hem',q[-1],pant,1.09)
    part='boots'
    volume('Polished oxford',[(798,79,-1,22,31),(831,81,1,24,35),(843,86,16,28,57),(851,89,21,29,64),(862,91,21,30,68),(874,92,21,30,69)],boot,s,power=.78,H=39)
    volume('Rubber',[(869,92,21,31,70),(877,92,21,31,71),(883,92,21,30,69)],sole,s,power=.68,H=8)
    for k in range(5):oval('Tread',(s*92,-32+k*26,881),(31,12,4),sole,10)
    for k in range(3):
        for i in [-1,1]:
            tube('Shoelace',[(s*(82+15*i),53+k*7,834+k*6),(s*84,61+k*7,837+k*6),(s*(86-15*i),60+k*7,840+k*6)],1.36,sole)
part='head'
volume('Neck',[(107,0,-3,23,26),(127,0,2,21,25),(145,0,2,22,25),(158,0,0,28,32),(169,0,0,33,36)],skin,H=43)
# Face, high cheek plane, pointed nose and jaw, projected from her own study.
a=np.arange(222)*2*pi/222
z=np.linspace(41,130,148)[:,None]
rows=np.array([[41,8,-22,8],[50,25,-42,23],[61,31,-46,32],[72,33,-46,37],[81,34,-45,38],[89,34,-43,39],[96,33,-38,39],[106,31,-24,42],[115,28,-11,44],[121,24,7,45],[126,17,19,44],[130,7,32,41]])
w,b,f=[sum(np.interp(z+i,rows[:,0],v) for i in [-1,0,1])/3 for v in rows.T[1:]]
x=w*sin(a);u=abs(x)
d=(f+b)/2+(f-b)/2*cos(a)+np.clip(2*cos(a),0,1)*(
    2.8*g(u-15,12)*g(z-75,3)-2.45*g(u-15,8)*g(z-82,3.2)
    +5*g(u-19,12)*g(z-90,6)+5.3*g(x,4.5)*g(z-89,10)+8*g(x,4.6)*g(z-95,3.8)
    +5.3*g(u-5.1,2.9)*g(z-96.4,2.45)+3*g(u-3,7)*g(z-108,2.2)
    +3.8*g(x,8)*g(z-112,2.42)-.9*g(x,10)*g(z-110,.78)
    +2.4*g(x,12)*g(z-122,4)-.81*g(u-14,2)*g(z-104,6))
h=z-6*g(z-124,14)*(1-cos(a))-3.3*g(z-130,2.5)
o=grid('Agent jaw',np.stack([x,d,h],-1),skin)
photo=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=photo.size
c=np.empty(iw*ih*4,'f');photo.pixels.foreach_get(c)
pix=c.reshape(ih,iw,4)[::-1,:,:3]
xx=(293+x)*iw/1735;yy=h*ih/906
i=xx.astype(int);j=yy.astype(int)
tone=sum(pix[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for r in [0,1] for k in [0,1])
amount=np.clip((cos(a)-.19)*1.88,0,.94)*np.clip((130-h)/4,0,1)
rgba=np.ones((*h.shape,4))*np.array(skin.diffuse_color)
rgba[:,:,:3]+=amount[:,:,None]*(np.maximum(tone,0)**2.2*1.31-rgba[:,:,:3])
rgba[:,:,:3]*=rng.normal(1,.04,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',rgba.astype('f').ravel())
face=skin.copy();o.data.materials[0]=face
vc=face.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Complexion'
face.node_tree.links.new(vc.outputs[0],face.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
oval('Hair base',(0,-17,84),(38,32,29),auburn)
for s in [-1,1]:
    oval('Ear',(35*s,-2,101),(5,8,12),skin)
    oval('Ear rim',(36*s,3,100),(2.9,4.5,6.3),ear)
    oval('Stud',(36*s,7,110),(2.3,2.1,2.3),silver,12)
    t=np.linspace(-1,1,23)
    tube('Eyebrow',np.c_[s*(15.5+8.7*t),37-4.9*t-2.6*t*t,76-1.32*t+1.3*t*t],.11+1.21*(1-t*t),brow,7)
    tube('Lashes',np.c_[s*(15.3+6.6*t),34.4-3.24*t-1.97*t*t,80.9-.82*t+1.76*t*t],.13+.41*(1-t*t),pupil,6)
    oval('iris',(s*15.3,34.1,82.2),(2.5,.86,1.97),iris)
    oval('iris pupil',(s*15.3,34.7,82.1),(1.16,.44,1.32),pupil)
    oval('Catchlight',(s*15.3-.57,35.22,81.72),(.41,.17,.36),glove,9)
    oval('Nostril',(s*4.3,44.5,97.1),(1.36,.72,.7),ear,11)
    t=np.linspace(0,1,34)
    for k in range(4):
        tube('Loose tendril',np.c_[s*(32+11*t+4*t*sin(14*t+k*.39)),8+5*sin(10*t)+k,73+74*t+k],.14+2.1*(1-t),[copper,auburn,gold,auburn][k],6)
    for k in range(10):
        tube('Combed roots',np.c_[s*(31+4*sin(t*pi)-15*t**3+k*.14),4-45*t,82+25*t+k*1.02+6*sin(pi*t)],2.3-.83*t,[auburn,copper,auburn][k%3],6)
# Tied ponytail. Curl axes fan out from a narrow tie, with separate filaments
# winding along each long lock. The longest cascades descend to the waist.
oval('Tie',(0,-48,118),(21,14,15),brow)
oval('Pony core',(0,-63,189),(31,28,67),auburn)
for k in range(86):
    t=np.linspace(0,1,51)
    a=k*2.39996
    turns=rng.uniform(15,24);phase=a+.36*rng.normal()
    radius=14+17*sin(t*pi)**.5
    amp=(.27+sin(t*pi)**.6)*rng.uniform(4.6,9.5)
    x=radius*cos(a)+amp*sin(turns*t+phase)+4*sin(9*t)
    y=-43-27*np.sin(t*1.94)+radius*.83*sin(a)+amp*cos(turns*t+phase)
    z=112+(rng.uniform(145,203)+15*cos(a))*t+amp*sin(9*t+phase)
    path=np.stack([x,y,z],-1)
    width=(.08+np.maximum(0,sin(pi*t**.58))**.53)*rng.uniform(2.9,5.9)
    tube('Cascade',path,width,[auburn,copper,copper,gold,auburn][k%5],10)
    for j in range(5):
        phi=turns*t*.28+2*pi*j/5+.32*sin(17*t+j)
        tube('Fine strands',path+width[:,None]*np.c_[cos(phi),sin(phi),.13*sin(4*phi)],width*.108,[gold,auburn,copper,auburn,gold][j],4)
# Service cap: angled crown, stitched patent visor and brass insignia.
a=np.arange(90)*2*pi/90
t=np.linspace(0,1,32)[:,None]
w=np.interp(t,[0,.35,.65,.86,1],[42,53,52,44,3])
v=np.stack([w*sin(a),(w+5)*cos(a)-5,85-20*t-(16+16*t)*cos(a)-13*t*t+0*a],-1)
v[:,:,2]=79-48*t-(17+6*t)*(w/53)*cos(a)-3*sin(pi*t)
grid('Peak crown',v,cream)
trim('Piping',v[24],glove,.81)
for j in [9,36,54,81]:tube('Panel stitching',v[:,j],.78,glove)
w=43.4+3.1*t
v=np.stack([w*sin(a),(w+5)*cos(a)-4,92-27*t-19*cos(a)],-1)
grid('Cap band',v,sole)
trim('Braided piping',v[5],boot,1.45)
a=np.linspace(-1.42,1.42,52)
v=np.stack([(41+1.5*t)*sin(a),42*cos(a)+t*24*cos(a)**.62,75-9*cos(a)+5*t-3*sin(t*pi)+0*a],-1)
grid('Visor',v,boot,False).modifiers.new('Leather','SOLIDIFY').thickness=.004
tube('Peak welt',v[-1],1.33,sole)
for s in [-1,1]:oval('Band button',(s*41,4,79),(2,3.8,3.8),brass)
for r,y,m in [(13,56,sole),(11.7,58,brass),(8.7,60,patch),(6.2,62,brass)]:
    p=[(r*i,y,35+r*j) for i,j in [(0,-1),(.97,-.64),(.75,.45),(0,1.14),(-.75,.45),(-.97,-.64)]]
    panel('Cap shield',p,m,16);trim('Badge relief',p,m,.7)
a=np.arange(11)*pi/5
tube('Star',np.c_[(3+cos(5*a))*sin(a),63+0*a,35+(3+cos(5*a))*cos(a)],.68,silver)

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
for n,x,z,w,h,f in [('front',0,.895,600,1024,1.89),('portrait',.55,1.536,700,800,.534),('side',5,.895,600,1024,1.89),('back',0,.895,600,1024,1.89)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF004C.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
