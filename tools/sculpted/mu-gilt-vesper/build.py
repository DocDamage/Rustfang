"""MU-GILT-VESPER. Front axis 222 and profile axis 614 (left-facing); dimensions in wardrobe photo pixels."""
import bpy,numpy as np,sys,math
from pathlib import Path
from mathutils import Vector
from math import pi
sin,cos=np.sin,np.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/MU-GILT-VESPER/realism').resolve()
scale=.00212
def xyz(v):
    return (np.array(v)-[0,0,888])*[scale,-scale,-scale]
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
    if n in ('High rise','Flare','Upper body'):
        def ease(row):
            t=points[:,0];i=np.clip(np.searchsorted(t,z)-1,0,len(t)-2)
            h=t[i+1]-t[i];u=(z-t[i])/h;g=np.gradient(row,t)
            return (1-u)**2*(row[i]*(1+2*u)+g[i]*h*u)+u**2*(row[i+1]*(3-2*u)+g[i+1]*h*(u-1))
        x,y,w,d=map(ease,points.T[1:])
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
block=json.loads((out.parent/'pattern/vesper.json').read_text())
def stations(key):
    sect=block['sections'][key];panels=block['pattern']['panels']
    rows=[]
    for i,(x,y,ratio,loop) in enumerate(sect['profile']):
        edges=[panels[n]['vertices'][-2-i] for n in sect['pieces']]
        width=sum(u for u,v in edges)/(.212*loop)
        rows.append((sect['hem']-edges[0][1]/.212,x,y,width,ratio*width))
    return rows
rng=np.random.default_rng(61)
def close(n,p,m,r=1):
    tube(n,np.concatenate([p,p[:1]]),r,m,7)
skin=pigment('Bronze','A05233',.45)
crease=pigment('Crease','6E3121')
lip=pigment('Oxblood gloss','701327',.28)
liner=pigment('Kohl','160F11')
white=pigment('Spark','FFFDFA')
brown=pigment('Iris','321714',.26)
silk=pigment('Bordeaux satin','75152B',.35,.14)
shade=pigment('Wine facing','490D19',.42)
sclera=pigment('Warm white','A88272',.4)
jet=pigment('Onyx','251A1D',.4)
welt=pigment('Black piping','140D10')
cream=pigment('Champagne','F1D9B9',.62)
stitch=pigment('Topstitch','BE9974')
gold=pigment('Gold','E8A738',.25,.81)
pale=pigment('Bright gold','FFCF63',.27,.62)
braid=pigment('Bullion','D99A2D',.39,.58)
boot=pigment('Patent','631328',.23,.14)
hair=pigment('Dark curl','1B1012',.78)
umber=pigment('Cocoa','2E1B1B',.76)
chestnut=pigment('Chestnut','47332D',.55)
for m in [silk,cream,jet,hair,umber,skin,braid]:
    nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=102;noise.inputs['Detail'].default_value=6
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    f=.84 if m in (skin,cream,silk) else .64
    for stop,t,c in zip(ramp.color_ramp.elements,[.32,.67],[f,2-f]):
        stop.position=t;stop.color=(*(np.array(m.diffuse_color[:3])*c),1)
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.26;bump.inputs['Distance'].default_value=.00063
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],bs.inputs['Normal'])
    if m in [silk,cream,jet]:bs.inputs['Sheen Weight'].default_value=.13
def update(o,v):
    o.data.vertices.foreach_set('co',xyz(v).astype('f').ravel());o.data.update()
def loop(n,p,r,m,k=8):
    tube(n,np.concatenate([p,p[:1]]),r,m,k)
def ring(n,x,y,z,w,d,r,m):
    a=np.arange(48)*pi/24
    loop(n,np.c_[x+w*cos(a),y+d*sin(a),z+0*a],r,m,10)
# Pectoral contour, high collarbones, exposed abdomen
v=volume('Upper body',[(98,0,-4,22,23),(121,0,-5,20,25),(142,0,-4,20,25),(160,0,-4,23,28),(174,0,-2,36,36),(187,0,-3,66,45),(198,0,0,67,46),(211,0,1,65,53),(226,0,5,63,55),(245,0,6,58,51),(260,0,2,51,49),(275,0,-2,47,46),(293,0,-5,45,45),(310,0,-7,44,44),(325,0,-7,44,41),(339,0,-7,49,45)],skin,H=137,W=114)
x,y,z=v.transpose(2,0,1)
y+=np.clip((y-1)/24,0,1)*(20*g(abs(x)-25,21)*g(z-226,22)+5*g(abs(x)-31,23)*g(z-209,16)-1.6*g(z-188+.28*abs(x),1.9)-1.8*g(x,3)*g(z-301,4))
update(bpy.data.objects['Upper body'],v)
# Opaque sweetheart bustier cups and longline foundation
a=np.arange(128)*pi/64
t=np.linspace(0,1,49)[:,None]
x=64*sin(a)
z0=218+21*g(x,16)+2*g(x,7)+9*(abs(x)/64)**3
z= z0+t*(263-z0)
x=(65-11*t**2)*sin(a)
y=(5-3*t)+(62-11*t*t)*cos(a)+np.maximum(0,cos(a))*(22*g(abs(x)-27,25)*g(z-229,28)+6*g(x,32))
v=np.stack([x,y,z],-1)
grid('Sweetheart',v,jet,False)
loop('Satin edge',v[0],1.51,welt)
loop('Underwire',v[-1],1.55,welt)
for j in [0,10,118]:tube('Cup seam',v[:,j],.77,welt,6)
v=volume('Longline',[(244,0,6,54,53),(261,0,2,53,53),(274,0,-1,51,51),(286,0,-3,49,49)],silk,folds=[(269,7,1.25,5)],H=38)
for row in [20,36]:loop('Bordure',v[row],1.55,welt)
for j in [0,6,50]:tube('Bone',v[:,j],1.18,welt)
# Open bolero. Remap the aperture of the front panels along the edge of the cups.
v=volume('Bolero',stations('jacket'),silk,folds=[(191,21,1.42,7),(214,-24,2.7,9),(242,29,2.31,10),(282,21,2.1,7)],power=.93,H=132,W=119,gap=.49)
for j in range(19):
    for k,s in [(j,1),(-j-1,-1)]:
        z=v[:,k,2]
        aperture=np.interp(z,[152,164,184,201,220,243,263,282,307],[25,26,31,45,59,60,55,53,54])
        depth=np.interp(z,[152,164,184,201,220,243,263,282,307],[18,26,44,63,76,78,61,40,-8])
        v[:,k,0]+=(aperture*s-v[:,0 if s>0 else -1,0])*(1-j/19)**2 if j==0 else 0
        if j:
            orig=np.interp(z,[row[0] for row in stations('jacket')],[row[3] for row in stations('jacket')])*.494
            v[:,k,0]+=s*(aperture-orig)*(1-j/19)**2
        v[:,k,1]=v[:,k,1]*(1-(1-j/19)**1.5)+depth*(1-j/19)**1.5
update(bpy.data.objects['Bolero'],v)
for j in [0,-1]:
    tube('Braid',v[:,j],2.4,braid)
    tube('Edge',v[:,j]+[2 if j==0 else -2,1.3,0],.83,pale)
tube('Gold hem',v[-2],1.87,gold)
# Sample embroidery on the jacket or sleeve so it follows the relief.
def sample(rows,xx,zz,rear=False):
    line=rows[:,:,2].mean(1)
    out=[]
    for x,z in zip(xx,zz):
        i=np.searchsorted(line,z).clip(1,len(line)-1)
        p=rows[i-1]+(rows[i]-rows[i-1])*((z-line[i-1])/(line[i]-line[i-1]))
        if rear:p=p[31:89]
        else:p=np.vstack([p[-16:],p[:17]])
        p=p[p[:,0].argsort()]
        out.append([x,np.interp(x,p[:,0],p[:,1])+(-2 if rear else 2),z])
    return np.array(out)
def emblem(rows,path,w=1.53,rear=True,m=pale):
    q=np.array(path,float)
    p=np.vstack([np.linspace(a,b,max(3,int(np.linalg.norm(b-a)/2)),endpoint=False) for a,b in zip(q,q[1:])]+[q[-1:]])
    tube('Embroidery',sample(rows,p[:,0],p[:,1],rear),w,m,7)
for s in [-1,1]:
    emblem(v,[(0,219),(s*19,281),(0,279)],1.74)
    for i in range(3):emblem(v,[(0,241+14*i),(s*(8+i*4),249+i*13)],1.14)
    for i in range(5):
        w=50-i*6;h=222+i*7
        emblem(v,[(s*10,h),(s*(w-5),h-9+i),(s*w,h-14+i),(s*(w-8),h-6+i),(s*14,h+3)],1.68,True,braid)
    emblem(v,[(s*29,190),(s*15,201),(s*20,201),(s*12,208)],1.22)
a=np.linspace(0,2*pi,31)
emblem(v,list(zip(8*cos(a),217+8*sin(a))),1.36)
emblem(v,[(0,180),(0,199)],1.07)
emblem(v,[(0,219),(0,280)],1.13)
# Neckline, choker and graduated curb chain.
v=volume('Choker',[(153,0,-3,24,28),(156,0,-3,25,29),(167,0,-3,27,32),(169,0,-3,26,31)],gold,H=10)
for j in [1,8]:loop('Choker lip',v[j],1.11,pale)
for j in range(2):
    a=np.linspace(-1.72,1.72,33)
    p=np.c_[(29+j*5)*sin(a),(52+j*7)*cos(a),165+(18+j*15)*cos(a)**2]
    tube('Curb',p,1.9,gold)
    for q in p:oval('Link',q,(2.62,2.4,2.68),pale,9)
oval('Medallion',(0,64,199),(7.6,3.7,7.3),gold)
# Bell bottoms, angled stripe, high rise waistband
v=volume('High rise',[(315,0,-7,43,43),(328,0,-6,47,45),(347,0,-6,61,56),(373,0,-8,75,65),(393,0,-7,78,58),(404,0,-7,71,48),(417,0,-6,42,32),(424,0,-6,13,16)],cream,power=.9,H=92)
tube('Fly',v[:80,0],.75,stitch)
volume('Belt',[(311,0,-6,49,47),(321,0,-6,51,49),(330,0,-6,54,52)],jet,H=15)
close('Buckle',[(-12,47,311),(13,47,311),(13,47,335),(-12,47,335)],gold,2.45)
tube('Prong',[(-12,48,323),(2,49,323)],1.45,pale)
for s in [-1,1]:
    tube('Keeper',[(s*32,32,312),(s*35,35,331)],2.11,gold)
    part='arm'
    sleeve=volume('Bishop',stations('arm'),silk,s,[(222,18,3,18),(257,-19,2,14),(299,28,3.8,11),(328,-21,5.2,11),(346,26,6,13),(369,-12,4.32,8),(379,15,3.41,6)],H=134,W=64)
    x,y,z=sleeve.transpose(2,0,1)
    a=np.arange(64)*pi/32
    r=(2.5+4.3*g(z-370,30))*sin(8*a+z*.024)
    x+=r*sin(a);y+=r*cos(a)
    update(bpy.data.objects['Bishop' if s<0 else 'Bishop.001'],sleeve)
    for path in [[(91,213),(112,246),(108,241),(120,256),(84,304),(93,274),(88,274),(91,213)],[(89,271),(104,247),(109,253),(89,271)],[(83,248),(93,264),(87,269),(83,248)],[(120,259),(122,275),(94,293)]]:
        emblem(sleeve,[(s*x,z) for x,z in path],2.24,False,braid)
    volume('Cuff',[(371,107,13,20,25),(379,107,14,18,22),(389,107,15,16,20)],shade,s,H=16)
    volume('Arm',[(374,107,14,14,18),(393,107,16,13,17),(414,108,16,11,13),(446,108,18,11,13)],skin,s,H=29)
    for j in range(3):
        ring('Cuff bracelet',108*s,17,412+j*10,13.6,16.6,3.44,gold)
        ring('Highlight',108*s,17,409+j*10,14,16.8,1.16,pale)
    part='hands'
    volume('Hand',[(428,108,17,10,12),(443,108,18,12,14),(460,108,20,15,20),(472,108,20,14,20),(479,109,20,11,18)],skin,s,H=27)
    for i,(name,l) in enumerate(zip(['index','middle','ring','little'],[32,38,36,29])):
        t=np.linspace(0,1,18)
        p=np.c_[s*(105+3*i+4*sin(pi*t)-13*t*t),35-i*10-4*t,467+l*t]
        tube(name,p,5.32-1.45*t+.25*sin(5*pi*t),skin,11)
        oval(name,p[-1],(3.65,3.7,3.92),skin,10)
        oval(name,p[-1]+[s*2.53,1,1],(1.66,2.87,5.31),lip,10)
        if i==2:ring(name,*p[6],5.35,5.31,1.73,gold)
    tube('thumb',[(s*99,25,451),(s*94,32,465),(s*93,35,481)],[7,5.83,4.1],skin,11)
    oval('thumb',(93*s,35,482),(4.2,4.22,5.1),lip,12)
    part='leg'
    v=volume('Flare',stations('legs'),cream,s,[(400,11,1.3,5),(415,-9,1.46,6),(523,14,1.3,7),(541,-11,1.52,7),(555,8,1.14,5)],H=177,W=100)
    a=np.arange(100)*pi/50
    x,y,z=v.transpose(2,0,1)
    r=np.clip((z-565)/227,0,1)**1.4
    x+=r*sin(a)*4.7*cos(6*a+.5);y+=r*cos(a)*4.7*cos(6*a+.5)
    z-=r*9*s*sin(a)
    update(bpy.data.objects['Flare' if s<0 else 'Flare.001'],v)
    loop('Hem',v[-3],.76,stitch)
    # Gold band travelling from the outer hip across the front of each cuff.
    level=v[:,:,2].mean(1)
    j=np.interp(level,[346,405,498,563,650,795],[11,13,15,14,12,9])
    for sign in [1,-1]:
        ids=s*sign*(j[:,None]+np.linspace(-1.8,1.8,9))
        m=np.floor(ids).astype(int)
        q=v[np.arange(len(level))[:,None],m%100]*(1-(ids-m)[:,:,None])+v[np.arange(len(level))[:,None],(m+1)%100]*(ids-m)[:,:,None]
        q[:,:,1]+=sign*2
        if sign<0:continue
        grid('Lamé stripe',q,braid,False)
        for col in [0,-1]:tube('Gilt seam',q[:,col],.86,pale,6)
    tube('Knife crease',v[45:,0],.43,stitch)
    part='boots'
    volume('Boot',[(746,85,-17,24,27),(787,88,-15,24,31),(805,91,-12,23,31),(824,93,-4,23,37),(833,95,19,23,45),(841,97,37,24,37),(854,98,42,24,34)],boot,s,power=.77)
    v=volume('Heel',[(782,90,-36,20,22),(800,91,-37,19,21),(877,93,-38,16,18),(887,93,-38,17,19)],gold,s,power=.63,H=18)
    loop('Heel pad',v[-1],1.29,welt)
    v=volume('Platform',[(851,98,40,25,35),(857,98,42,25,34),(886,98,43,25,33)],gold,s,power=.7,H=12)
    loop('Sole',v[-1],1.57,welt)
    tube('Waist of boot',[(s*91,-46,790),(s*91,-21,802),(s*95,-4,822),(s*97,8,850),(s*98,40,853)],5.21,gold)

part='head'
a=np.arange(254)*pi/127
z=np.linspace(46,128,149)[:,None]
profile=np.array([[46,10,-16,9],[51,23,-25,22],[61,30,-34,31],[70,32,-37,35],[79,32,-36,37],[86,33,-34,39],[92,32,-31,41],[97,30,-27,42],[104,27,-20,43],[111,23,-12,44],[118,19,-4,48],[124,13,8,44],[127,12,14,31]])
w,b,f=[sum(np.interp(z+i,profile[:,0],col) for i in [-1,0,1])/3 for col in profile.T[1:]]
x=w*sin(a);u=abs(x)
y=(f+b)/2+(f-b)/2*cos(a)+np.clip(cos(a)*2,0,1)*(
    5.6*g(u-19,9)*g(z-87,7)-2.9*g(u-15,9)*g(z-80,4)+2.44*g(u-15,11)*g(z-72,5)
    +4.7*g(x,4)*g(z-83,9)+9.46*g(x,5.6)*g(z-90,4)+5.4*g(u-6,3.3)*g(z-92,3.21)
    +5*g(u-3.36,7.7)*g(z-101.5-.018*u*u,2.8)+6.4*g(x,8.3)*g(z-106,3.14)-1.63*g(z-104,1.41)*g(x,10)
    -1.42*g(u-14,2.3)*g(z-104,5)+3.8*g(x,12)*g(z-118,5.3)-1.31*g(z-111,1.97)*g(x,11)-1.9*g(u-20,5)*g(z-99,9))
h=z-7*g(z-122,13)*(1-cos(a))
o=grid('Vesper jaw',np.stack([x,y,h],-1),skin)
img=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=img.size
buf=np.empty(iw*ih*4,'f');img.pixels.foreach_get(buf)
pixels=buf.reshape(ih,iw,4)[::-1,:,:3]
xx=(214+np.where((x<-8)&(h>74)&(h<96),abs(x),x))*iw/1734;yy=h*ih/907
i=xx.astype(int);j=yy.astype(int)
rgb=sum(pixels[j+r,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-r)))[:,:,None] for k in [0,1] for r in [0,1])
amount=np.clip((cos(a)-.18)*1.85,0,.96)*np.clip((128-h)/12,0,1)
col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
col[:,:,:3]+=amount[:,:,None]*(np.maximum(rgb,0)**2.2*1.01-col[:,:,:3])
col[:,:,:3]*=rng.normal(1,.052,(*x.shape,1))
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',col.astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
clr=m.node_tree.nodes.new('ShaderNodeVertexColor');clr.layer_name='Complexion'
m.node_tree.links.new(clr.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for s in [-1,1]:
    oval('Ear',(s*32,-2,100),(5.7,8,10),skin)
    oval('Recess',(s*34,1,99),(3,5,6),crease)
    t=np.linspace(-1,1,31)
    tube('Brow',np.c_[s*(14.4+9.1*t),34.45-4.7*t-2.83*t*t,70.6+2.74*t*t-.71*t],.1+1.04*(1-t*t),liner)
    def depth(xx,zz):
        idx=np.clip(np.round((zz-46)*148/82).astype(int),0,148)
        ids=np.arcsin(np.clip(xx/w[idx,0],-.99,.99))*127/pi
        j=np.floor(ids).astype(int)%254
        return y[idx,j]+(ids-np.floor(ids))*(y[idx,(j+1)%254]-y[idx,j])
    t=np.linspace(-1,1,36)
    X=s*(15+7.3*t);top=80.6-2.48*(1-t*t)-.83*t;bot=80.6+1.85*(1-t*t)-.83*t
    Y=depth(X,top)+1.37
    L=np.linspace(0,1,11)[:,None]
    D=Y+(depth(X,bot)+.92-Y)*L+.67*sin(pi*L)
    grid('Sclera',np.stack([X+0*L,D,top+(bot-top)*L],-1),sclera,False)
    tube('Winged lash',np.c_[X,Y+.58,top],.24+.54*(1-t*t),liner)
    tube('Eyeliner',np.c_[X,depth(X,bot)+1,bot],.13+.16*(1-t*t),liner)
    tube('Wing',[(X[-2],Y[-2]+1,top[-2]),(X[-1],Y[-1]+1,top[-1]),(s*26,Y[-1]-2,77.8)],[1,.74,.1],liner)
    d=float(D[5,18])+.73
    oval('iris',(s*15,d,80.1),(2.57,1.54,2.02),brown)
    oval('Catchlight',(s*15-.64,d+1.55,79.45),(.46,.22,.35),white,9)
    oval('Nostril',(s*6.06,45.91,93),(1.78,.72,.74),crease,11)
    oval('Stud',(s*33,4,110),(2.3,2,2.3),pale)
    a=np.linspace(0,2*pi,39)
    tube('Hollow hoop',np.c_[s*(33+6.4*sin(a)),5+8.37*sin(a),127-14.62*cos(a)],1.68,gold,10)
# Braided base, swoop, gold cuff
oval('Roots',(0,-13,76),(35,35,34),hair)
oval('Sides',(0,-8,70),(34,30,28),hair)
oval('Tied hair',(10,-23,77),(32,30,31),hair)
for s in [-1,1]:
    for j in range(7):
        t=np.linspace(0,1,32)
        a=(1.13-j*.143)+t*(2.1+.1*j)
        q=(1-j*.115)
        p=np.c_[s*(37*q**.44*sin(a)),(37*q**.45*cos(a))-10,91-6*j-8*sin(pi*t)-5*t]
        tube('Cornrow',p,2.35-.43*t,hair,8)
        for k in range(2):
            a=t*49+k*pi
            tube('Braid ridge',p+np.c_[s*2.3*cos(a),.5*sin(a),2.2*sin(a)],.72,umber,5)
tube('Hair cuff',[(19,-15,67),(29,-20,63),(41,-26,59)],[18,19,18],gold,26)
for p in [[20,-16,67],[40,-25,60]]:
    a=np.linspace(0,2*pi,38)
    tube('Bead',p+np.c_[7*sin(a)+5*cos(a),17*sin(a),17*cos(a)],1.47,pale)
# A long loose S curl by her right ear.
t=np.linspace(0,1,54)
for k in range(5):
    p=np.c_[-11-31*(1-np.exp(-t*5))+4*sin(25*t+k*.15),13+13*sin(t*2.3)+4*sin(21*t+k*.2),48+115*t]
    tube('Tendril',p,1.55-1.39*t,umber if k%2 else hair,5)
oval('Pony volume',(73,-72,89),(40,40,56),hair,33)
oval('Cascade',(91,-85,138),(33,40,41),hair,29)
for i in range(183):
    a=i*2.399963+1.03*sin(i*15.25)
    t=np.linspace(0,1,48)
    outer=i%4!=0
    radius=rng.uniform(42,60) if outer else rng.uniform(29,45)
    d=rng.uniform(0,1)
    start=22+20*d
    length=131+28*d+rng.uniform(-14,18)+20*max(0,sin(a))
    phase=t*(16+d*17)*(-1 if i%2 else 1)+i*2+sin(9*t+i)
    radius=radius*(.28+.79*sin(pi*t)**.64)
    p=np.c_[53+41*t+radius*sin(a+.32*sin(t*5+i))+10*sin(phase),-48-54*t+radius*cos(a+.31*sin(t*9+i))+11*cos(phase),start+length*t+4*sin(phase+a)]
    p[:,0]=np.maximum(p[:,0],32+20*t)
    r=(4.71+1.4*cos(phase))*(1-.91*t**8)
    tube('Lock',p,r,hair if i%3 else umber,8)
    u=unit(np.gradient(p,axis=0));v=unit(np.cross(u,[1,0,0]));binorm=np.cross(u,v)
    for j in range(4):
        theta=pi*j/2+.44*sin(phase*.72)+t*4
        q=p+(r+1.24+.85*sin(phase+j))[:,None]*(v*cos(theta[:,None])+binorm*sin(theta[:,None]))
        tube('Flyaway',q,.27+.27*sin(pi*t),[umber,chestnut,umber,hair][j],4)
# Fit the complete look including the ponytail to 1.86 m.
bpy.context.view_layer.update()
upper=max(max(c[2] for c in o.bound_box) for o in scene.objects)
lower=min(min(c[2] for c in o.bound_box) for o in scene.objects)
factor=1.86/(upper-lower)
for o in scene.objects:
    o.scale*=factor;o.location.z-=lower*factor
scene['fitting']=factor
scene['lift']=-lower*factor
print('HEIGHT',upper,lower,factor)

scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.30,.29,1)
def aim(o,z):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for p,e in [((-2,-3,3.5),161),((3,-3,1.5),95),((2,1,3),190)]:
    bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=2;aim(o,1)
bpy.ops.object.camera_add(location=(0,-5,1));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.view_settings.look='AgX - Medium High Contrast'
for n,x,z,w,h,f in [('front',0,.93,600,1024,1.996),('portrait',.61,1.634,700,800,.696),('side',5,.93,600,1024,1.996),('back',0,.93,600,1024,1.996)]:
    cam.location=(x,0 if n=='side' else 5 if n=='back' else -5,z);aim(cam,z);cam.data.ortho_scale=f
    if n=="portrait":cam.location.x+=.088
    scene.render.resolution_x=w;scene.render.resolution_y=h
    if n=='front':bpy.ops.wm.save_as_mainfile(filepath=str(out/'MU-GILT-VESPER.blend'))
    scene.render.filepath=str(out/(n+'.png'));bpy.ops.render.render(write_still=True)
