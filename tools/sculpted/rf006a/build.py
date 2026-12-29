"""RF006A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF006A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,868])*[.002,-.002,-.002]).tolist(),[],f)
    d.validate();b=bmesh.new();b.from_mesh(d);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(d);b.free()
    d.polygons.foreach_set('use_smooth',np.ones(len(d.polygons),bool))
    o=bpy.data.objects.new(n,d);scene.collection.objects.link(o);d.materials.append(m);o['part']=part
    return o
def net(n,p,m,closed=True):
    h,w=p.shape[:2]
    f=[(i*w+j,i*w+(j+1)%w,(i+1)*w+(j+1)%w,(i+1)*w+j) for i in range(h-1) for j in range(w if closed else w-1)]
    if closed:f+=[tuple(range(w)),tuple(range((h-1)*w,h*w))]
    return mesh(n,p,f,m)
def interp(rows,t):
    rows=np.array(rows);z=rows[:,0];a=rows[:,1:];v=np.gradient(a,z,axis=0)
    j=np.clip(np.searchsorted(z,t)-1,0,len(z)-2);h=z[j+1]-z[j];u=((t-z[j])/h)[:,None]
    return ((1-u)**2*((1+2*u)*a[j]+u*h[:,None]*v[j])+u*u*((3-2*u)*a[j+1]+(u-1)*h[:,None]*v[j+1])).T
def sp(x,p):return np.sign(x)*abs(x)**p
def loft(n,rows,m,k=1,fold=0,res=44):
    z=np.linspace(rows[0][0],rows[-1][0],len(rows)*5)
    x,d,r,f=interp(rows,z)[:,:,None];z=z[:,None]
    a=np.arange(res)[None,:]*2*pi/res
    c=np.cos(a);s=np.sin(a)
    w=fold*(.43*np.cos(9*a+.009*z)+.32*np.sin(7*a+.02*z)+.58*np.cos(.066*z+4*c+np.sin(3*a+.012*z)))
    p=np.stack([x+(r+w)*sp(c,k),d+(f+w)*sp(s,k),z+w*.6+0*c],-1)
    return net(n,p,m)
    return p
def ball(n,p,r,m,l=20):
    a=np.arange(l)[None,:]*2*pi/l;u=np.linspace(-1.56,1.56,l//2+1)[:,None]
    net(n,p+np.stack([np.cos(u)*np.cos(a),np.cos(u)*np.sin(a),np.sin(u)+0*a],-1)*r,m)
def tube(n,points,r,m,l=8):
    p=np.asarray(points,float)
    q=np.gradient(p,axis=0);q/=np.linalg.norm(q,axis=1)[:,None]
    v=np.eye(3)[np.argmin(abs(q[0]))];ax=[]
    for u in q:
        v=v-u*(u@v);v=v/np.linalg.norm(v);ax.append(v)
    a=np.arange(l)[None,:,None]*2*pi/l
    net(n,p[:,None,:]+np.broadcast_to(r,(len(p),))[:,None,None]*(np.array(ax)[:,None]*np.cos(a)+np.cross(q,ax)[:,None]*np.sin(a)),m)
def box(n,p,sz,m,b=4,a=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,868])*[.002,-.002,-.002])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.002
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.002;mod.segments=3;mod.harden_normals=True;return o




import json
draft=json.loads((out.parent/'pattern/uniform.json').read_text())
def fall(x,r):return np.exp(-(x/r)**2)
orange=mat('Traffic mesh','EB6817',.72)
black=mat('Henley','232027',.88)
piping=mat('Edging','15141B',.66)
yellow=mat('Hi-vis','F8E54B')
silver=mat('Reflector','B9B5AB',.44,.23)
cotton=mat('Stone','827365',.79)
cargo=mat('Pocket','726358',.77)
thread=mat('Welt','4F4037',.85)
rubber=mat('Rubber','282328',.64)
pad=mat('Kneecap','3C3634',.54)
boot=mat('Nubuck','B97830',.79)
lace=mat('Laces','DEAC67',.78)
brass=mat('Brass','B28351',.28,.68)
skin=mat('Freckles','C0815B')
hair=mat('Copper','77371B',.49)
shade=mat('Umber','341A12',.51)
gleam=mat('Ginger','B05B24',.39)
hard=mat('Hard hat','F8690B',.29)
rng=np.random.default_rng(6001)
for m in (orange,black,cotton,rubber,cargo,boot,hard,skin):
    graph=m.node_tree
    noise=graph.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=243 if m==skin else 65
    noise.inputs['Detail'].default_value=6
    ramp=graph.nodes.new('ShaderNodeValToRGB')
    for el,value,factor in zip(ramp.color_ramp.elements,[.33,.56],[.65,1.06]):
        el.position=value;el.color=(*(np.array(m.diffuse_color[:3])*factor),1)
    graph.links.new(noise.outputs[0],ramp.inputs[0])
    sh=graph.nodes.get('Principled BSDF')
    if m!=skin:graph.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=graph.nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=.00044 if m in (hard,skin) else .0016
    graph.links.new(noise.outputs[0],bump.inputs['Height']);graph.links.new(bump.outputs[0],sh.inputs['Normal'])
def wrap(name,s,m,folds=()):
    cut=draft['cuts'][name]
    panels=cut['names']
    if name in ('Sleeve','Cargo'):panels=panels[:2] if s<0 else panels[2:]
    table=[]
    for i,(x,d,ratio,k) in enumerate(cut['profile']):
        pts=[draft['pattern']['panels'][j]['vertices'][-2-i] for j in panels]
        w=sum(p[0] for p in pts)*5/k
        table.append([cut['hem']-5*pts[0][1],x*s,d,w,w*ratio])
    vest=name=='Vest'
    z=np.linspace(table[0][0],table[-1][0],132 if name!='Sleeve' else 88)
    x,d,w,r=interp(table,z)[:,:,None]
    z=z[:,None];count=145 if vest else 72
    gap=.265+.34*np.clip((261-z)/94,0,1)**1.3 if vest else 0
    a=gap+np.linspace(0,1,count,endpoint=vest)[None,:]*(2*pi-2*gap)
    u,c=np.sin(a),np.cos(a)
    extra=.62*np.sin(a*13+.035*z)+.7*np.cos(7*a+.029*z)
    for row,turn,force,b in folds:
        delta=z-row+s*turn*u+3*np.sin(a*3+row)+1.7*np.cos(a*5+.017*z)
        extra+=force*(fall(delta,b)-.76*fall(delta+b,b*.83))*(.76+.24*np.sin(3*a+row))
    e=cut['power']
    X=x+(w+extra)*sp(u,e)
    D=d+(r+extra)*sp(c,e)
    if vest:D+=fall(z-241,34)*np.maximum(c,0)**4*(5*fall(abs(X)-39,23)-3*fall(X,11))
    if name=='Sleeve':Z=z-9*s*u*fall(z-330,43)
    else:Z=z+1.6*np.cos(a*4+z*.019)
    P=np.stack([X,D,Z],-1)
    ob=net(name,P,m,not vest)
    if vest:
        ob.data.materials.append(yellow);ob.data.materials.append(silver)
        for f in ob.data.polygons:
            i,j=divmod(f.index,count-1)
            h=z[i,0];jj=min(j,count-2-j)
            delta=abs(h-315) if jj<36 else abs(h-338)
            if delta<16:f.material_index=2 if delta<8 else 1
            elif h<310 and min(abs(jj-11),abs(jj-56))<=4:f.material_index=2 if min(abs(jj-11),abs(jj-56))<=2 else 1
        ob.modifiers.new('Mesh lining','SOLIDIFY').thickness=.004
        for j in (0,-1):tube('Vest binding',P[:,j],1.9,piping)
        tube('Hem',P[-1],2,piping)
    return P
wrap('Henley',1,black,[(264,11,2,7),(299,-10,2,9),(354,13,3,7),(372,-9,2,6)])
wrap('Vest',1,orange,[(264,14,2,9),(286,-14,3,7),(352,15,2,8),(390,11,2,6)])
loft('Waist',[(365,0,0,68,54),(399,0,1,82,67),(429,0,-4,92,65),(457,0,-6,76,48),(469,0,-7,40,30)],cotton,.8)
loft('Neck',[(108,0,-9,26,25),(134,0,-9,24,29),(153,0,-6,26,34),(171,0,0,35,52),(183,0,9,34,48),(191,0,38,16,21),(215,0,68,1,2)],skin)
tube('Placket',[(0,67,215),(0,78,240),(0,75,259),(0,64,281)],4.8,piping)
for y,d in [(223,75),(237,81),(251,81),(265,77)]:
    ball('Henley stud',(0,d,y),(2.6,1.5,2.6),brass,12)
def pouch(s,x,d,z,w,h,tilt,m):
    for flip in (0,1):
        a=np.linspace(-1,1,19)[None,:]
        v=np.linspace(0,1,15)[:,None]
        u=x+w*a+v*2
        q=np.stack([s*u,d+flip*6-tilt*a+3*np.sin(pi*v)-3*a*a,z+v*(24 if flip else h)-v**6*5*a**6+1.8*a],-1)
        ob=net('Envelope' if flip else 'Bellows',q,m,False)
        ob.modifiers.new('Pocket depth','SOLIDIFY').thickness=.009 if flip else .034
        tube('Turned seam',np.concatenate([q[:-1,0],q[-1],q[-2::-1,-1]]),1.2,thread)
    ball('Snap',(s*(x+1),d+10,z+19),(2.7,2,2.7),brass,10)
for s in (-1,1):
    part='uniform'
    pouch(s,66,72,336,23,66,20,orange)
    part='arm'
    wrap('Sleeve',s,black,[(243,10,2.1,6),(266,-10,3,6),(284,15,4,5),(292,8,3,5),(305,6,4,6),(315,-4,4,6),(326,6,3,5)])
    loft('Forearm',[(307,s*114,7,18,23),(332,s*119,12,22,26),(353,s*126,17,22,24),(385,s*139,23,16,19),(420,s*151,29,12,14),(441,s*153,34,13,15)],skin,.98)
    if s>0:
        loft('Watch strap',[(413,148,28,16,19),(427,152,31,16,19)],rubber,.79)
        ball('Watch',(152,47,420),(11,5,11),piping)
        ball('Crystal',(152,51,420),(8,2,8),silver)
        tube('Clock hand',[(147,54,416),(152,54,420),(152,54,425)],.8,piping)
    part='hands'
    loft('Palm',[(421,151*s,30,11,14),(446,154*s,33,16,21),(463,155*s,36,17,24),(475,156*s,38,14,21)],skin,.86)
    for index,key in enumerate(('index','middle','ring','little','thumb')):
        t=np.linspace(0,1,17)
        p=np.stack([s*(154+3*index+4*np.sin(t*pi)-14*t*t),54-11*index+3*t,468+[37,44,41,33,27][index]*t],-1)
        if index==4:p=interp([(0,s*147,42,448),(.4,s*137,52,461),(.76,s*135,54,476),(1,s*136,56,484)],t).T
        tube(key,p,6.3-1.8*t,skin,10);ball(key,p[-1],(4.5,4.5,4.5),skin,10)
    part='legs'
    q=wrap('Cargo',s,cotton,[(439,14,3,7),(462,-9,3,9),(539,16,3,8),(564,12,4,7),(588,-9,2,7),(671,-12,4,8),(693,22,6,10),(713,-21,5,9),(731,16,5,9),(746,-12,5,6),(755,6,4,5)])
    tube('Trouser seam',q[:,18*s],1.2,thread)
    pouch(s,96,54,447,17,98,21,cargo)
    for z0 in (594,630):
        ox=67+(z0-580)*.16
        loft('Knee strap',[(z0-7,s*ox,1,39,52),(z0+7,s*(ox+1),1,40,52)],rubber,.82)
        box('Strap adjuster',(s*(ox+38),5,z0),(7,19,19),piping,2)
    # Curved compression shell with raised rolled rim and four rivets.
    a=np.linspace(0,2*pi,53)[None,:];v=np.linspace(.01,1,22)[:,None]
    plate=np.stack([s*(71+34*v*sp(np.cos(a),.78)+5*v*np.sin(a)),68-17*v*v-4*v*np.cos(2*a),614+44*v*sp(np.sin(a),.73)],-1)
    o=net('Knee guard',np.concatenate([plate[:,:-1],plate[-1:,:-1]-[0,19,0]]),pad,True)
    o.data.polygons[-1].use_smooth=False
    tube('Rolled rim',plate[-1],4.2,rubber)
    for j in (7,19,33,45):ball('Rivet',plate[-4,j],(2.4,2,2.4),brass,10)
    part='boots'
    loft('Workboot',[(748,89*s,-6,29,35),(774,91*s,-4,27,37),(804,94*s,1,27,41),(820,96*s,13,30,53),(837,98*s,28,33,72),(853,99*s,28,35,75)],boot,.85,1.3)
    loft('Tread',[(849,99*s,28,36,76),(857,99*s,28,37,77),(865,99*s,28,37,77)],rubber,.69)
    for j in range(11):box('Lug',(s*99,-38+13*j,864),(58 if j in (0,10) else 71,10,8),piping,1.7)
    for j in range(6):
        y=771+j*9;d=35+j*2+max(j-3,0)*10
        for k in (-1,1):
            ball('Eyelet',(s*(92+14*k),d,y),(3.6,3,3.6),brass,10)
            tube('Lacing',[(s*(92+14*k),d,y),(s*92,d+6,y+4),(s*(92-14*k),d+3,y+8)],1.58,lace)
part='head'
w,h=364,208
rows=np.linspace(31,137,h)
rad,front,back=interp([(31,13,15,-25),(51,34,33,-45),(68,39,40,-46),(83,39,41,-46),(95,38,42,-43),(108,34,41,-30),(119,29,41,-15),(128,22,40,0),(134,13,36,12),(137,8,26,17)],rows)[:,:,None]
a=np.arange(w)[None,:]*2*pi/w
x=rad*np.sin(a);z=rows[:,None]+0*x
u=abs(x);c=np.cos(a)
def plane(cx,cy,sx,sy):return fall(u-cx,sx)*fall(z-cy,sy)
bones=4*plane(17,74,13,4)-3.6*plane(16,82,11,5)+4.5*plane(21,93,11,6)-1.6*plane(26,107,8,8)
bones+=6*plane(0,85,4.5,14)+10*plane(0,96,6,4.3)+5*plane(6,98,3.5,3)-2*plane(5,99,2,1.3)
bones+=2.8*plane(3,109,11,2.7)+3.4*plane(0,114,10,2.6)-1.5*plane(0,111+.008*u*u,13,.8)
bones+=4.4*plane(0,125,12,6)-1.1*plane(11+.58*(z-99),106,1.6,9)
D=(front+back)/2+sp(c,.77)*(front-back)/2+bones*np.maximum(0,c)
face=skin.copy()
ob=net('Portrait',np.stack([x,D,z],-1),face)
im=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
W,H=im.size
raw=np.empty(W*H*4,'f');im.pixels.foreach_get(raw)
arr=raw.reshape(H,W,4)[::-1,:,:3]
px=284.7+x+.029*(z-103)
i=px.astype(int);j=z.astype(int);fx=(px-i)[:,:,None];fy=(z-j)[:,:,None]
color=(1-fy)*((1-fx)*arr[j,i]+fx*arr[j,i+1])+fy*((1-fx)*arr[j+1,i]+fx*arr[j+1,i+1])
mask=(np.clip((c-.21)*5,0,1)*np.clip((z-57)/12,0,1)*np.clip((137-z)/6,0,1))[:,:,None]
rgb=mask*(.89*((color+.055)/1.055)**2.4+.008)+(1-mask)*np.array(skin.diffuse_color[:3])
attr=ob.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',np.c_[rgb.reshape(-1,3),np.ones(x.size)].astype('f').ravel())
vc=face.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Complexion'
face.node_tree.links.new(vc.outputs['Color'],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
bpy.data.images.remove(im)
sclera=mat('Ivory','BAA594',.32);iris=mat('Hazel','645435',.29);white=mat('Light','FEF9DF',.14)
for s in (-1,1):
    v=np.linspace(0,1,13)[:,None];t=np.linspace(-1,1,36)[None,:]
    X=(16.1+7.45*t)*s+0*v;Z=82.12-.18*s-.21*t+.61*t*t+4.69*(v-.53)*(1-t*t)**.74
    row=np.rint((Z-31)*(h-1)/106).astype(int)
    col=np.rint(np.arcsin(X/rad[row,0])*w/(2*pi)).astype(int)%w
    lens=np.stack([X,D[row,col]+.35+.94*(1-t*t)*np.sin(v*pi),Z],-1)
    eye=net('Sclera',lens,sclera,False)
    eye.data.materials.append(iris);eye.data.materials.append(piping)
    for f in eye.data.polygons:
        i,j=divmod(f.index,35)
        r=np.hypot(X[i,j]-15.7*s,Z[i,j]-81.8+.18*s)
        f.material_index=2 if r<1.57 or 3.18<r<3.54 else 1 if r<3.19 else 0
    tube('Lash',lens[0],.58,shade,6)
    ball('Catchlight',lens[4,17-3*s]+[0,.29,0],(.48,.35,.5),white,8)
    ball('Ear',(s*37,1,100),(5.7,9,13),skin)
    q=np.linspace(0,2*pi,31)
    tube('Helix',np.stack([s*(41+np.cos(q)),1+6*np.cos(q),99+10*np.sin(q)],-1),1.5,skin)
    for k in range(8):
        t=np.linspace(0,1,42)
        phase=k*1.08+t*(7+k)
        pts=np.stack([s*(31+9*np.sin(t*2)+4*np.sin(phase)+k*.5),29-43*t+3*np.cos(phase),55+t*(35+k*5)],-1)
        tube('Curl',pts,1.9-1.5*t,hair if k%2 else shade)
loft('Nape',[(36,0,-8,25,39),(67,0,-16,44,44),(94,0,-29,39,35),(126,0,-31,25,23)],shade)
# Interleaved long and short corkscrew locks, gathered under the rear brim.
part='tail'
for k in range(61):
    t=np.linspace(0,1,61)
    theta=k*2.4;R=(.4+.6*rng.random())*np.sin(2.6*t)**.76
    phase=theta+t*rng.uniform(12,24)
    q=np.stack([-86*np.sin(1.44*t)+40*R*cos(theta)+8*np.sin(phase),-51-30*np.sin(t*3)+28*R*sin(theta)+7*np.cos(phase),96+t*rng.uniform(83,132)+4*np.sin(phase*.7)],-1)
    radius=(2.5+2.3*rng.random())*(1-.93*t**4)
    tube('Curl',q,radius,[shade,hair,hair,gleam][k%4])
    for j in range(3):
        tube('Strand',q+radius[:,None]*np.stack([np.sin(j*2+phase),np.cos(j*2+phase),.22*np.sin(phase)],-1),.33*(1-.83*t),gleam if j else shade,5)
part='head'
loft('Safety shell',[(15,0,-1,11,19),(19,0,-1,22,32),(29,0,0,35,46),(45,0,0,44,56),(63,0,-1,48,60),(77,0,-2,49,60),(84,0,-3,48,58)],hard,.93,.2,86)
for vtx in bpy.data.objects['Safety shell'].data.vertices:
    vtx.co.z+=.052*max(0,-vtx.co.y/.118)*np.clip((.002*(868-25)-vtx.co.z)/.111,0,1)
t=np.linspace(0,2*pi,102)[None,:];q=np.linspace(0,1,12)[:,None]
peak=np.stack([(47+6*q)*np.sin(t),(57+8*q+19*q*np.maximum(0,np.cos(t))**5)*np.cos(t),79-24*np.maximum(0,np.cos(t))+2*q+np.sin(t)**2*3],-1)
hat=net('Brim',peak,hard,False);hat.modifiers.new('Rim','SOLIDIFY').thickness=.006
tube('Bead',peak[-1],1.56,hard)
for s in (-1,1):
    for k in (0,1):
        path=[(s*x,y,z) for x,y,z in ([(26,-50,68),(24,-36,33),(20,0,20),(20,35,23),(23,53,45),(24,54,54)] if k else [(10,-60,71),(10,-47,34),(8,-20,16),(8,9,15),(9,40,21),(10,56,43),(11,59,54)])]
        tube('Stiffener',interp([(j,*v) for j,v in enumerate(path)],np.linspace(0,len(path)-1,38)).T,2.4,hard)
box('Rear ratchet',(0,-65,83),(53,13,15),rubber)
ball('Wheel',(0,-73,83),(9,4,9),black)
exec((Path(__file__).parent/'studio.py').read_text())

