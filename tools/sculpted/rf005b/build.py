"""RF005B. Measure from centre x264, floor y884 and lateral origin x672."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF005B/realism').resolve()
scale=.001987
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
block=json.loads((out.parent/'pattern/uniform.json').read_text())
def stations(key):
    sect=block['sections'][key];panels=block['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,loop) in enumerate(sect['profile']):
        edges=[panels[n]['vertices'][-2-i] for n in sect['pieces']]
        width=sum(u for u,v in edges)/(.1987*loop)
        rows.append((sect['hem']-edges[0][1]/.1987,x,y,width,ratio*width))
    return rows
olive=pigment('Heavy duck','615B3D',.77)
canvas=pigment('Bib pocket','6A6442',.78)
edge=pigment('Twill edge','3F3923',.76)
thread=pigment('Thread','AB925D',.75)
shirt=pigment('Gingham','9C8C77',.8)
cuff=pigment('Rolled flannel','C0AA8F',.78)
belt=pigment('Worn belt','443E2A',.68)
cap=pigment('Olive cap','49442D',.74)
gold=pigment('Brass','D9AC5C',.3,.78)
safety=pigment('Chartreuse','F4DD18',.5)
stripe=pigment('Reflector','C6BAA0',.32,.45)
skin=pigment('Rosy cheeks','CD8C69',.53)
crease=pigment('Warm creases','914A32',.61)
nail=pigment('Nail plate','DF9F84',.39)
boot=pigment('Oiled work leather','583822',.6)
toe=pigment('Toe cap','765437',.71)
sole=pigment('Lugged sole','241D1A',.71)
lace=pigment('Laces','C09050',.63)
iris=pigment('Dark hazel','392218',.27)
glint=pigment('Glint','FFF5DA',.16)
honey=pigment('Honey blonde','AF6A2A',.48)
flax=pigment('Wheat','CE8B3E',.46)
umber=pigment('Hair roots','81451C',.6)
brow=pigment('Eyebrows','66391E',.61)
rng=np.random.default_rng(501)
def trim(name,p,m,r=.93):
    tube(name,np.concatenate([p,p[:1]]),r,m,7)
for m in (olive,canvas,cap,cuff,shirt,boot,toe):
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=57;noise.inputs['Detail'].default_value=6
    cmb=nt.nodes.new('ShaderNodeValToRGB')
    for stop,x,k in zip(cmb.color_ramp.elements,[.31,.64],[.75,1.16]):
        stop.position=x;stop.color=(*(np.array(m.diffuse_color[:3])*k),1)
    nt.links.new(noise.outputs['Fac'],cmb.inputs['Fac']);nt.links.new(cmb.outputs['Color'],sh.inputs['Base Color'])
    b=nt.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.001;b.inputs['Strength'].default_value=.38
    nt.links.new(noise.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs[0],sh.inputs['Normal'])
nt=shirt.node_tree
att=nt.nodes.new('ShaderNodeVertexColor');att.layer_name='Plaid'
nt.links.new(att.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
def plaid(name,perimeter,skew):
    ob=bpy.data.objects[name]
    data=ob.data
    p=np.empty(len(data.vertices)*3,'f');data.vertices.foreach_get('co',p)
    p=p.reshape(-1,3)/scale
    h=884-p[:,2]
    a=np.arange(len(h))%perimeter
    u=(a/perimeter*(36 if part=='body' else 16)+.002*h)*pi
    v=(h/14+skew*.005*p[:,0])*pi
    # Alternating pale and black yarns cross at right angles.
    shade=(np.tanh(sin(u)*22)+np.tanh(sin(v)*22)+2)/4
    rgba=np.ones((len(h),4))
    for k,c in enumerate([.72,.61,.45]):
        rgba[:,k]=.029+np.maximum(.0,shade)**2.28*c
    attr=data.color_attributes.new(name='Plaid',type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',rgba.astype('f').ravel())
def reflector(v,start,heights,open=False):
    z=v[:,:,2].mean(1)
    h=start
    for m,width in zip([safety,stripe,safety],heights):
        q=np.linspace(h,h+width,7);h+=width
        i=np.searchsorted(z,q).clip(1,len(z)-1)
        strip=v[i-1]+(v[i]-v[i-1])*((q-z[i-1])/(z[i]-z[i-1]))[:,None,None]
        strip[:,:,:2]+=1.85*unit(strip[:,:,:2]-strip[:,:,:2].mean(1,keepdims=True))
        if not open:strip=np.concatenate([strip,strip[:,:1]],1)
        grid('Visibility tape',strip,m,False)
# Cotton work shirt and placket. The overalls are independent panels.
body=volume('Check shirt',stations('shirt'),shirt,folds=[(188,13,1.62,8),(225,-23,2,9),(278,12,3,10),(303,18,2.4,9),(324,-21,3,10)],power=.90,H=149,W=240)
plaid('Check shirt',240,.13)
k=np.linspace(0,1,26)[:,None];a=np.linspace(-1,1,27)
grid('Neckline',np.stack([28*a*(1-.92*k),25+66*k+9*sin(pi*k)-8*a*a,136+69*k+0*a],-1),skin,False)
for s in [-1,1]:
    p=[(s*x,y,z) for x,y,z in [(27,36,143),(44,54,158),(36,70,185),(27,68,174),(4,91,208)]]
    panel('Collar',p,cuff,4);tube('Collar stitch',p,.83,edge)
    tube('Button stand',[(s*30,43,158),(s*14,78,191),(s*3,94,212)],2.1,cuff)
# Contoured bib and its back panel. Taper each rounded side onto the belt.
t=np.linspace(0,1,78)[:,None];a=np.linspace(-1,1,64)
for f in [1,-1]:
    w=50+25*t+12*t**3
    y=np.interp(t,[0,.15,.34,.52,.76,1],[102,114,118,113,99,96] if f==1 else [109,106,104,102,103,106])
    v=np.stack([w*a,f*(y-(13+23*t)*a*a+1.8*cos(11*a+t*2)),216+122*t+0*a],-1)
    grid('Ducked bib',v,olive,False).modifiers.new('Heavy canvas','SOLIDIFY').thickness=.009
    if f<0:
        q=v.copy();q[:,:,1]-=8
        for k,width,m in [(0,8,safety),(8,11,stripe),(19,8,safety)]:
            grid('Rear reflective',q[55+round(k*.60):56+round((k+width)*.60)],m,False)
    else:reflector(v,307,[9,10,8],True)
    for p in [v[:,0],v[:,-1],v[0]]:tube('Bib binding',p,1.7,edge)
    for s in [-1,1]:
        z=np.array([213,187,171,162,161,174,194,218])
        y=np.array([98,88,51,15,-31,-69,-93,-106])
        x=np.array([47,53,57,58,58,56,51,47])
        strap=np.stack([s*x,y,z],-1)
        if f==1:
            p=np.stack([strap+[s*i,0,0] for i in [-11,11]],axis=1)
            grid('Suspender',p,olive,False).modifiers.new('Folded strap','SOLIDIFY').thickness=.009
            for r in [-1,1]:tube('Webbing selvedge',strap+[r*9,0,-1],.98,thread)
            clip=np.array([(s*36,95,204),(s*60,95,204),(s*59,100,218),(s*36,100,218)])
            trim('Brass clip',clip,gold,1.6)
            oval('Bib button',(s*48,102,221),(5,2.5,5),gold)
p=[(-46,111,236),(-43,105,300),(-36,105,306),(36,105,306),(43,105,300),(46,111,236)]
panel('Zip pocket',p,canvas,12)
trim('Zip welt',p,edge,1.72)
# Raised front eases over the bust.
a=np.linspace(-1,1,34);t=np.linspace(0,1,22)[:,None]
v=np.stack([(45-t*3)*a,123-12*a*a-8*t+3*sin(5*t),237+68*t+0*a],-1)
grid('Pocket face',v,canvas,False)
tube('Zipper',v[4]+[0,2,0],2.6,belt)
tube('Teeth',v[4]+[0,4,0],.91,gold)
tube('Pull',[(-35,121,250),(-37,123,266),(-33,123,266),(-34,123,252)],1.4,gold)
volume('Hip yoke',[(340,0,0,87,83),(358,0,0,95,87),(402,0,-2,114,89),(435,0,-10,110,85),(456,0,-10,90,35)],olive,power=.84)
volume('Waistband',[(333,0,0,96,100),(342,0,0,99,103),(357,0,0,100,104),(362,0,0,99,104)],belt,power=.62,H=17)
trim('Waist buckle',[(-10,108,340),(11,108,340),(11,108,358),(-10,108,358)],gold,2)
tube('Fly seam',[(0,99,361),(0,98,383),(0,95,407),(0,91,422),(0,86,435)],1.33,edge)
for s in [-1,1]:
    part='body'
    panel('Belt loop',[(s*x,y,z) for x,y,z in [(48,100,334),(55,99,334),(59,101,363),(51,103,363)]],canvas,6)
    part='arm'
    n='Roll sleeve '+str(s)
    v=volume(n,stations('sleeve'),shirt,s,[(214,13,1.2,9),(259,17,2.4,8),(284,-16,2,7)],H=98,W=120,slope=-6)
    plaid(n,120,s*.015)
    v=volume('Rolled cuff',[(283,127,0,39,49),(287,128,0,42,50),(301,131,1,42,49),(311,132,1,40,48),(317,132,1,37,44)],cuff,s,slope=-16,H=21)
    trim('Cuff turnover',v[14],belt,1)
    volume('Forearm',[(296,130,0,27,35),(319,136,3,31,36),(338,142,5,30,33),(369,155,10,24,26),(402,169,15,17,21),(429,175,17,14,18)],skin,s)
    part='hands'
    volume('Hand',[(408,171,16,14,18),(423,175,18,15,18),(439,176,18,17,22),(458,179,18,19,28),(468,179,18,16,27),(473,179,18,11,24)],skin,s,H=28)
    for k,(name,length) in enumerate(zip(['index','middle','ring','little'],[38,43,39,30])):
        t=np.linspace(0,1,17)
        p=np.c_[s*(178+2*k+3*sin(t*pi)-16*t*t),38-12.7*k+t*5,464+t*length]
        tube(name,p,6.86-2*t-1.2*t*t,skin,10);oval(name,p[-1],(4.2,4.5,4.1),skin,10)
        oval(name,p[-2]+[s*2.3,1,1],(2,3.2,3.9),nail,10)
    tube('thumb',[(164*s,26,443),(158*s,37,455),(156*s,40,469),(155*s,40,484)],[10,8,7,5],skin)
    oval('thumb',(s*155,40,484),(5,6,6),skin)
    part='leg'
    q=volume('Utility leg',stations('trouser'),olive,s,[(414,7,1,11),(431,18,1.6,8),(448,-18,1.6,8),(468,8,1.8,12),(561,-33,3,10),(590,22,4,11),(619,-25,5,12),(648,-30,4,14),(680,20,4,10),(756,12,6,8),(772,-10,5,8),(783,12,6,7)],power=.86,H=216,W=72,slope=4)
    reflector(q,701,[12,13,12])
    tube('Outer seam',q[:,18 if s==1 else 54],1.22,edge)
    pocket=[q[i,(s*j)%72] for i,j in zip(range(13,38,3),range(3,12))]
    tube('Slash pocket',pocket,1.9,edge)
    # Pocket bellows wrap around each outside thigh.
    for height,depth,m in [(102,0,canvas),(29,6,olive)]:
        way=[(s*(119+u*27),64-u*28+depth,473+z*height+3*u) for u,z in [(-1,0),(-1,.94),(-.8,1),(.81,1),(1,.9),(1,0)]]
        panel('Cargo pocket',way,m,66 if height>50 else 9);trim('Gusset welt',way,edge,1.36)
    oval('Pocket stud',(s*109,85,497),(4,3,4),gold)
    rear=[(s*(68+u*38),-126+7*u*u,380+j*72) for u,j in [(-1,0),(-.93,.86),(0,1),(.93,.86),(1,0)]]
    panel('Rear patch',rear,olive,-34);trim('Rear stitch',rear,thread,1.14)
    part='boots'
    volume('Work boot',[(766,100,0,31,43),(797,102,2,32,44),(821,104,7,33,49),(832,107,16,34,63),(840,109,21,35,75),(854,110,23,36,80),(867,110,23,36,81)],boot,s,power=.76)
    volume('Goodyear welt',[(863,110,23,37,82),(871,110,23,38,83),(881,110,23,38,83)],sole,s,power=.71,H=8)
    for k in range(7):oval('Lug',(s*110,-46+23*k,879),(38,9,5),sole,10)
    for k in range(5):
        z=796+k*9;d=45+4*k
        for j in [-1,1]:
            oval('Hook',(s*(101+j*19),d-1,z),(3.3,2.2,3.6),gold,10)
            tube('Bootlace',[(s*(101+19*j),d,z),(s*103,d+6,z+4),(s*(106-19*j),d+4,z+8)],1.67,lace,7)
    tube('Toe welt',[(s*(110+u),77-u*u*.012,838+u*u*.019) for u in range(-33,34,2)],1.41,toe)
part='head'
volume('Neck',[(102,0,-10,31,36),(129,0,-7,29,32),(149,0,-5,31,36),(167,0,0,44,49)],skin,H=41)
a=np.arange(222)*2*pi/222
z=np.linspace(35,140,148)[:,None]
rows=np.array([[35,9,-31,7],[49,32,-54,18],[62,36,-56,25],[76,38,-55,27],[88,42,-50,32],[96,42,-48,33],[105,39,-39,34],[117,34,-22,35],[125,29,-9,34],[132,21,4,26],[140,8,8,14]])
w,b,f=[sum(np.interp(z+i,rows[:,0],row) for i in [-1,0,1])/3 for row in rows.T[1:]]
x=w*sin(a);u=abs(x)
d=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    4*g(u-18,13)*g(z-67,4)-2.7*g(u-17,10)*g(z-75,4)
    +7*g(u-24,14)*g(z-88,10)+6*g(x,5.2)*g(z-81,9)+7.1*g(x,5.8)*g(z-87,4)
    +3.5*g(u-6,3.9)*g(z-89,3)+3.5*g(x,13)*g(z-100,2.7)+3.8*g(x,11)*g(z-105,2.8)
    -1.35*g(x,11)*g(z-102,1)-2.5*g(u-18,2.1)*g(z-101,4)-1.6*g(u-10-.66*(z-90),2.2)*g(z-97,8)
    +4*g(x,19)*g(z-115,6)-2*g(z-125+.009*u*u,1.9))
h=z-5*g(z-132,17)*(1-cos(a))
o=grid('Sanitation jaw',np.stack([x,d,h],-1),skin)
photo=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=photo.size;buf=np.empty(iw*ih*4,'f')
photo.pixels.foreach_get(buf);pix=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(262+x)*iw/1733;yy=h*ih/908
i=xx.astype(int);j=yy.astype(int)
tone=sum(pix[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for r in [0,1] for k in [0,1])
amt=np.clip((cos(a)-.21)*1.74,0,.97)*np.clip((136-h)/8,0,1)
rgba=np.ones((*h.shape,4))*np.array(skin.diffuse_color)
rgba[:,:,:3]+=amt[:,:,None]*(np.maximum(tone,0)**2.2*1.14-rgba[:,:,:3])
rgba[:,:,:3]*=rng.normal(1,.039,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',rgba.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
vc=m.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Complexion'
m.node_tree.links.new(vc.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
oval('Collected hair',(0,-34,94),(39,31,32),umber)
for s in [-1,1]:
    oval('Ear',(38*s,-2,91),(6,9,12),skin)
    oval('Concha',(40*s,4,90),(3.6,5.2,7),crease)
    t=np.linspace(-1,1,23)
    tube('Lashes',np.c_[s*(17+7*t),23.22-3.74*t-1.75*t*t,73-.55*t+1.8*t*t],.1+.35*(1-t*t),brow,6)
    tube('Brow',np.c_[s*(17.3+9.7*t),27.54-4*t-2*t*t,65-.7*t+1.5*t*t],.2+1.05*(1-t*t),brow)
    oval('iris',(17*s,23.9,74.91),(2.41,.79,1.92),iris,14)
    oval('Catchlight',(17*s-.6,24.72,74.27),(.39,.26,.36),glint,9)
    t=np.linspace(0,1,29)
    for j in range(25):
        tube('Brush back',np.c_[s*(35+7*sin(pi*t)+.12*j-26*t**3),12-77*t,61+.93*j+32*t+4*sin(t*5+j*.26)],1.9+.89*sin(pi*t),[honey,umber,flax][j%3],6)
    for j in range(7):
        phi=13*t+j*.52
        tube('Wisps',np.c_[s*(38+11*t+10*t*sin(phi)),13+9*cos(phi)+j,71+52*t+2*j],1.11*(1.1-t),[honey,umber,flax][j%3],5)
# Three braided locks travel around the left shoulder and onto the bib.
anchors=np.array([(7,-59,104),(24,-66,113),(40,-56,124),(48,-35,132),(54,-6,138),(58,26,144),(61,65,159),(66,89,181),(66,108,207),(65,111,229)])
u=np.linspace(0,1,116)
p=np.stack([np.interp(u,np.linspace(0,1,len(anchors)),v) for v in anchors.T],-1)
direction=unit(np.gradient(p,axis=0))
right=unit(np.cross(direction,[0,1,-1]))
normal=unit(np.cross(direction,right))
for j in range(3):
    phase=u*12*pi+j*2*pi/3
    twist=cos(phase)[:,None]*right+.56*sin(phase*2)[:,None]*normal
    path=p+twist*(9-3.7*u)[:,None]
    rad=9.7-4.6*u
    tube('Plait',path,rad,[honey,flax,honey][j],11)
    for k in range(8):
        theta=phase*.39+k*.785
        tube('Woven strand',path+rad[:,None]*(cos(theta)[:,None]*right+sin(theta)[:,None]*normal),rad*.11,[umber,honey,flax][k%3],5)
oval('Elastic',(65,111,229),(11,10,5),sole)
for k in range(19):
    t=np.linspace(0,1,18)
    tube('Braid ends',np.c_[65+5*sin(t*6+k)+4*t,111+6*cos(k+t*3),229+t*rng.uniform(31,54)],3.37*(1.04-t),[honey,umber,flax][k%3],6)
# Six gore ball cap and pitched visor.
t=np.linspace(0,1,33)[:,None]
a=np.arange(90)*2*pi/90
r=np.sin(t*pi*.49)**.96
hat=np.stack([46*r*sin(a),-13+66*r*cos(a),18+56*(1-cos(t*pi*.5))-15*r*cos(a)],-1)
grid('Six panel cap',hat,cap)
for k in range(0,90,15):
    tube('Piped seam',hat[:,k],1.27,edge)
    tube('Double needle',hat[:,k]+[.78,.31,0],.34,thread,6)
oval('Cap button',(0,-13,18),(4.8,5,2.6),edge)
trim('Headband',hat[-1],cap,2.2)
a=np.linspace(-1.37,1.37,45)
v=np.stack([(46+1*t)*sin(a),-13+60*cos(a)+t*38*cos(a)**.64,73-14*cos(a)+t*(3-22*cos(a))],-1)
grid('Sun visor',v,cap,False).modifiers.new('Visor card','SOLIDIFY').thickness=.006
tube('Taped visor',v[-1],1.8,edge)
tube('Top stitching',v[-4]+[0,0,-.3],.48,thread,6)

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
for n,x,z,w,h,f in [('front',0,.863,600,1024,1.852),('portrait',.56,1.47,700,800,.567),('side',5,.863,600,1024,1.852),('back',0,.863,600,1024,1.852)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF005B.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
