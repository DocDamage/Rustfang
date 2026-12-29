"""RF005A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF005A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,889])*[.00202,-.00202,-.00202]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,889])*[.00202,-.00202,-.00202])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00202
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00202;mod.segments=3;mod.harden_normals=True;return o




import json

draft=json.loads(Path('art/pedestrians/RF005A/pattern/sanitation.json').read_text())
army=mat('Olive canvas','474A32',.82);work=mat('Twilled olive','393C2B',.89);trim=mat('Topstitch','25261B',.81)
knit=mat('Knit','333426',.76);cotton=mat('Anthracite fleece','353036',.83);rib=mat('Charcoal binding','262326',.86)
silver=mat('Reflector','C7C0B7',.33,.38);safety=mat('Hi viz','F6D121',.55);metal=mat('Antique brass','AF7942',.39,.62)
leather=mat('Split leather','A46A42',.71);welt=mat('Burnished','4A3429',.6);rubber=mat('Rubber','251F1B',.82)
glove=mat('Buffalo hide','D7921B',.66);glovetrim=mat('Glove seam','94500F',.79)
skin=mat('Chestnut','814124',.58);mouth=mat('Lips','814739',.5);dark=mat('Brow','211615',.56);fold=mat('Crease','492318')
white=mat('Salt','E8DACC',.67);ash=mat('Ash','ABA198',.82);pepper=mat('Pepper','655A56',.7)
for m,freq in [(army,41),(work,47),(leather,73),(knit,220),(glove,166),(cotton,144)]:
    n=m.node_tree
    p=n.nodes.new('ShaderNodeTexCoord')
    noise=n.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=freq;noise.inputs['Detail'].default_value=5
    n.links.new(p.outputs['Object'],noise.inputs['Vector'])
    ramp=n.nodes.new('ShaderNodeValToRGB')
    for el,f in zip(ramp.color_ramp.elements,[.52,1.74]):el.color=(*[i*f for i in m.diffuse_color[:3]],1)
    n.links.new(noise.outputs['Fac'],ramp.inputs['Fac'])
    n.links.new(ramp.outputs[0],n.nodes.get('Principled BSDF').inputs['Base Color'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00072;b.inputs['Strength'].default_value=.44
    n.links.new(noise.outputs['Fac'],b.inputs['Height'])
    n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
def panel(n,v,m,depth=.003):
    o=mesh(n,v,[tuple(range(len(v)))],m);o.modifiers.new('Backing','SOLIDIFY').thickness=depth
    b=o.modifiers.new('Edge','BEVEL');b.width=depth*.32;b.segments=3
def sew(name,s,m,creases,tape):
    unit=draft['units']
    block=draft['blocks'][name];limb=name in ('Sleeve','Trouser')
    panels=block['pieces'][0:2] if s==1 else block['pieces'][2:]
    A,B=[np.array(draft['pattern']['panels'][label]['vertices'])[1:-1][::-1] for label in panels]
    width=(A[:,0]+B[:,0])/unit/(2 if limb else 1)
    x,d,ratio,circum,begin=np.array(block['fields']).T
    rows=np.c_[block['hem']-A[:,1]/unit,x,d,width/circum,width/circum*ratio,begin]
    yy=np.unique(np.r_[np.linspace(rows[0,0],rows[-1,0],97),[mid+dy for mid in tape for dy in [-19,-7.7,7.7,19]]])
    x,d,w,f,g=interp(rows,yy)[:,:,None];y=yy[:,None]
    a=np.linspace(0,1,73)[None,:]
    a=2*pi*a if limb else g+(pi-g)*a
    impulse=.64*np.sin(12*a+.081*y)+.38*np.cos(19*a-.063*y)
    for at,slope,scale,depth in creases:
        t=(y-at+slope*np.sin(a)+4*np.cos(3*a+.027*y))/scale
        impulse+=depth*(.71*np.exp(-(t+1.28)**2)-np.exp(-t*t))
    u=(w+impulse)*sp(np.sin(a),block['power'])
    v=d+(f+impulse)*sp(np.cos(a),block['power'])
    z=y+.59*impulse
    if name=='Sleeve':z-=u*np.interp(y,[180,244,300,386,428],[.05,.49,.48,.26,.13])
    if name=='Trouser':z-=u*.078
    if name=='Shell':z+=np.clip((y-395)/58,0,1)*np.clip(-np.cos(a),0,1)*9
    p=np.stack([(x+u)*s,v,z],axis=-1)
    if limb:p=p[:,:-1]
    o=net(name,p,m,limb);o['GarmentCode panels']=' '.join(panels)
    if tape:
        o.data.materials.append(safety);o.data.materials.append(silver)
        for j,y0 in enumerate((yy[1:]+yy[:-1])*.5):
            for mid in tape:
                if abs(y0-mid)>19:continue
                for i in range(37 if name=='Shell' and mid>400 else 0,72):
                    o.data.polygons[72*j+i].material_index=2 if abs(y0-mid)<7.7 else 1
    if name=='Shell':
        o.modifiers.new('Facing','SOLIDIFY').thickness=.003
        tube('Binding',p[:,0],2.4,trim);tube('Zip teeth',p[:,0]+[0,1.8,0],.86,metal)
        tube('Bound hem',p[-1],1.8,trim)
        tube('Sleeve piping',p[:39,32],1.75,trim)
        tube('Chest seam',p[20,36:],1.1,trim)
        for low,high,left,right in [(203,265,51,106),(324,421,67,124)]:
            pocket=[]
            for i in np.flatnonzero((yy>=low)&(yy<=high)):
                H=yy[i]
                u=np.linspace(left,min(right,w[i,0]-4),28)
                d0=np.interp(u,abs(p[i,:34,0]),p[i,:34,1])
                d0+=6+5*(H-low<22)+2*np.sin((u-left)*.19)
                pocket.append(np.stack([s*u,d0,H+(u-left)*.07],1))
            bag=np.array(pocket)
            o=net('Pocket',bag,army,False);o.modifiers.new('Gusset','SOLIDIFY').thickness=.016
            for stroke in [bag[0],bag[-1],bag[:,0],bag[:,-1],bag[6]]:
                tube('Double needle',stroke,1.05,trim,6)
            ball('Snap',bag[4,12]+[0,2,1],(3,3,3),metal,10)
        for i in [23,65,89]:ball('Popper',p[i,1]+[0,2,0],(3,3,3),metal,10)
    if limb:tube('Interlock seam',p[:,22],.8,trim)
    return p
loft('Rise',[(403,0,0,105,78),(446,0,-1,119,77),(486,0,0,110,72),(509,0,0,54,54)],work,.95,1.8)
loft('Knit hem',[(404,0,8,113,94),(409,0,7,112,96),(429,0,6,110,95)],rib,.95,.6)
loft('Hood down',[(115,0,-41,45,29),(127,0,-47,77,37),(153,0,-57,85,48),(185,0,-75,58,37),(222,0,-80,28,20),(231,0,-78,7,11)],cotton,.89,3)
for s in (-1,1):
    def pair(n,p,m,k=1,j=0):loft(n,[(y,x*s,d,w,f) for y,x,d,w,f in p],m,k,j)
    part='uniform'
    sew('Hoodie',s,cotton,[(228,32,8,2),(301,5,5,2.5),(382,-18,6,3)],[])
    sew('Shell',s,army,[(237,25,9,2.7),(321,-6,5,1.2),(397,17,8,2.3)],(289,434))
    panel('Foldback',[(s*x,d,h) for x,d,h in [(34,98,236),(47,94,197),(95,56,177),(72,44,146),(45,51,162)]],army)
    a=np.linspace(-1,1.45,39)
    p=np.stack([s*(72*np.cos(a)+11),69*np.sin(a),133+38*(np.sin(a)+1)/2],1)
    tube('Hood roll',p,12,cotton,14)
    tube('Hood piping',p+[0,7,-7],2.9,rib)
    tube('Cord',[(s*22,76,166),(s*16,86,190),(s*14,92,237),(s*15,92,259-s*7)],2.2,rib)
    tube('Aglet',[(s*15,92,251-s*7),(s*15,92,261-s*7)],1.93,metal)
    part='arm'
    sew('Sleeve',s,army,[(294,-14,6,3),(325,24,7,5),(345,-12,6,5),(365,14,5,4),(416,6,4,3.5)],(279,394))
    pair('Gathered knit',[(418,175,24,26,31),(427,176,24,25,29),(443,176,24,21,26)],knit,.88,1.1)
    part='hands'
    pair('Palm',[(432,176,24,22,26),(439,176,24,23,28),(445,175,25,22,25),(466,173,25,28,30),(481,174,26,25,28),(492,173,26,17,24)],glove,.92,1)
    for i,(name,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[46,33,20,8,44],[41,46,43,34,33])):
        p=np.array([(s*(170+4.3*i+9*t-23*t*t),d+4*t,480+l*t) for t in np.linspace(0,1,15)])
        if i==4:p=np.array([(s*x,z,h) for x,z,h in [(161,34,451),(151,43,464),(149,49,479),(147,49,493)]])
        tube(name,p,np.linspace(8.8,6.3,len(p)),glove,12)
        ball(name,p[-1],[6.35,6.4,6.4],glove,12)
        tube(name,p+np.linspace(8,5.7,len(p))[:,None]*[s,0,0],.73,glovetrim,6)
    part='legs'
    sew('Trouser',s,work,[(472,13,6,3.5),(584,-24,6,2),(629,16,11,3),(671,-19,8,5),(706,13,6,2),(767,-9,5,4),(789,15,6,4)],(737,))
    box('Gusset',(112*s,21,549),(46,92,109),army,11,s*.21)
    box('Cargo flap',(117*s,23,504),(44,92,30),work,5,s*.21)
    ball('Bronze snap',(s*111,72,511),(2,2,2),metal)
    part='boots'
    for n,m,rows in [('Lug sole',rubber,[(883,34,36,86),(872,34,39,88)]),('Heel welt',welt,[(872,34,40,88),(865,34,40,88)]),('Steel toe',leather,[(866,34,39,87),(850,34,38,86),(838,32,36,79),(822,9,32,56),(799,0,31,46),(781,0,33,43)])]:
        a=np.arange(50)*pi/25
        net(n,np.array([np.stack([s*(99+w*sp(np.cos(a),.84)+.22*(d+l*np.sin(a))),d+l*sp(np.sin(a),.85),y+np.sin(5*a)*1.65],-1) for y,d,w,l in rows]),m)
    for i in range(8):
        box('Grip',(s*(91+4.5*i),-38+20*i,883),(64,14,11),rubber,2,.22*s)
    for j,(h,d) in enumerate([(842,106),(833,86),(825,71),(817,61),(809,52),(801,45)]):
        for k in (-1,1):
            p=(s*(99+.22*d+16*k),d,h)
            ball('Eyelet',p,(3,3,3),metal,10)
            tube('Lace',[p,(s*(99+.22*d),d+6,h-3),(s*(96+.22*d-16*k),d-7,h-7)],1.63,welt,7)
part='head'
loft('Nape',[(92,0,-9,36,44),(121,0,-2,36,46),(146,0,0,35,47),(164,0,0,32,46),(169,0,0,17,31)],skin,.98,.79)
rows=[(22,4,-7,9),(35,28,-6,35),(50,37,-5,45),(66,42,-6,48),(78,44,-2,50),(87,42,2,51),(100,38,3,51),(112,33,7,48),(122,27,14,40),(128,15,23,32),(132,4,26,15)]
def dr(x,z,x0,z0,rx,rz):
    return np.exp(-((abs(x)-x0)/rx)**2-((z-z0)/rz)**2)
def faceD(x,z):
    x,z=np.broadcast_arrays(x,z)
    r,d,f=interp(rows,z.flatten()).reshape(3,*z.shape)
    def g(*p):return dr(x,z,*p)
    base=d+f*np.clip(1-(x/r)**2,0,1)**.42
    cheeks=6.4*g(26,78,11,8)+3.5*g(23,86,10,9)-2.47*g(13+.75*(z-84),90,1.5,9)
    eyes=-5*g(18,68,11,6)+5.45*g(17,59,14,4)+2.9*g(21,73,11,2)-1.6*g(21,75,10,1.15)
    nose=8*g(1,73,6,11)+11*g(2,80,8,4.8)+6.4*g(9,83,5,4)
    return base+cheeks+eyes+nose+1.8*g(8,91,6,6)-2.5*g(2,106,11,3)-1.5*g(3,58,1.35,5)
z=np.linspace(22,132,242);a=np.arange(308)[None,:]*pi/154-pi/2
r,d,f=interp(rows,z)[:,:,None]
X=r*np.cos(a);Z=z[:,None]+X*0
fm=skin.copy();fm.name='Dermis'
obj=net('Portrait',np.stack([X,np.where(np.sin(a)>0,faceD(X,Z),d+f*np.sin(a)),Z],2),fm)
rng=np.random.default_rng(503)
def paint(*args):return dr(X,Z,*args)[:,:,None]
rgb=np.array([.269,.087,.039])*(1+rng.normal(0,.08,(*X.shape,1)))
rgb+=paint(25,79,10,7)*[.084,.027,.01]+paint(1,79,5,2)*[.209,.11,.062]+paint(19,59,11,4)*[.09,.036,.018]
rgb-=paint(18,66,11,5)*[.134,.051,.021]+paint(20,75,10,1)*[.13,.043,.017]+paint(14+.73*(Z-84),89,1.25,9)*[.11,.041,.025]
rgb-=paint(3,55,1,5)*[.088,.038,.02]+paint(13,52,16,.77)*[.066,.036,.02]+paint(7,85,6,1.68)*[.122,.045,.019]
layer=obj.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
layer.data.foreach_set('color',np.c_[np.maximum(rgb.reshape(-1,3),.001),np.ones(X.size)].astype('f').ravel())
node=fm.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
fm.node_tree.links.new(node.outputs['Color'],fm.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def line(x,z,h):return np.stack([x,faceD(x,z)+h,z],-1)
for s in [-1,1]:
    ball('Ear',(42*s,-2,98),(7.6,10,15),skin)
    ball('Inset',(44*s,6,97),(3.7,3,8),fold)
    a=np.linspace(0,2*pi,33)
    tube('Helix',np.stack([s*(42+5.42*np.cos(a)),8+1.9*np.sin(a),96+10.65*np.sin(a)],1),1.43,skin)
    u=np.linspace(-1,1,42)
    x=s*(17.4+9.13*u);z=68.7+.72*u+1.27*u*u
    top=z-2.54*(1-u*u);lower=z+1.18*(1-u*u)
    net('Sclera',np.array([line(x,top+t*(lower-top),.53+5.38*(1-u*u)*t*(1-t)) for t in np.linspace(0,1,11)]),white,False)
    for R,m in [(3.37,dark),(2.31,rubber)]:
        p=[]
        for j in np.linspace(-1,1,15):
            d=R*np.sqrt(max(.002,1-j*j));dz=np.linspace(max(-2.12,-d),min(1.66,d),14)
            p.append(line(s*(17.4+j*R)+0*dz,68.7+dz,2.12-.13*(dz**2+.48*(j*R)**2)+.15*(R<3)))
        net('Iris',np.array(p),m,False)
    ball('Catchlight',(s*17.4-.77,faceD(s*17.4-.77,67.7)+2.1,67.7),(.57,.47,.43),white,10)
    tube('Upper lid',line(x,top-1.35,.78),1.55-.86*u*u,skin)
    tube('Lower lid',line(x,lower+.91,.51),1.15-.64*u*u,skin)
    tube('Lashes',line(x,top,1.21),.58-.26*u*u,dark)
    tube('Palpebral fold',line(x,top-3.2,.35),.42-.21*u*u,fold)
    for j in range(4):
        x=(27.9+4.95*u)*s
        tube('Eye crease',line(x,69+j*1.5+(j-1.5)*1.47*(u+1),.27),.34*(1-.86*u*u),fold,5)
    x=(18.4+12*u)*s;z=58.3+3.26*u*u+.63*u
    tube('Brow',line(x,z,.94),2.36-.91*u-.81*u*u,dark)
    for i in range(36):
        tube('Strand',line(x[i:i+5],z[i:i+5]+np.linspace(2.22,-1.45,5),2.38),[.04,.26,.29,.17,.04],pepper if i%4 else ash,4)
    ball('Nostril',(s*8.5,faceD(8.5,84.5),84.5),(3.03,1.5,1.31),fold,14)
u=np.linspace(-1,1,45);x=22*u;z=99-2.46*u*u
for s in [-1,1]:
    net('Lip',np.array([line(x,z+s*v*(1-u*u)*3.67,.36+(1.67+1.39*sin(v*pi))*(1-u*u)) for v in np.linspace(0,1,12)]),mouth,False)
tube('Smile',line(x,z,1.88-1.09*u*u),.78-.49*u*u,dark)
# Beard undergrowth and clustered coils on the mapped cheek surface.
theta=np.linspace(-1.48,1.48,129)[None,:];h=np.linspace(0,1,28)[:,None]
def beard(u,t):
    edge=104-19*np.abs(np.sin(u))**1.68
    bottom=141-23*np.sin(u)**2
    k=.12*t-.44*t**4
    x=(38+12*k-6*t)*np.sin(u)
    d=(65+17*k-2*t)*np.cos(u)-4
    return np.stack([x,d,edge+(bottom-edge)*t],-1)
P=beard(theta,h)
o=net('Beard base',P,ash,False)
def bundle(name,p,r,m):
    tangent=np.gradient(p,axis=1)
    tangent/=np.maximum(1e-7,np.linalg.norm(tangent,axis=2)[:,:,None])
    w=np.cross(tangent,[0,1,0]);w/=np.maximum(1e-7,np.linalg.norm(w,axis=2)[:,:,None])
    q=np.cross(tangent,w)
    v=p[:,:,None,:]+r[:,:,None,None]*np.stack([w,q,-w,-q],axis=2)
    n,k=v.shape[:2]
    F=[(i+j,i+(j+1)%4,i+4+(j+1)%4,i+4+j) for i in range(0,n*k*4,4) if i%(k*4)!=k*4-4 for j in range(4)]
    mesh(name,v,F,m)
for i,color in enumerate([white,ash,pepper]):
    n=[2600,1750,360][i]
    U=rng.uniform(-1.49,1.49,(n,1));T=rng.uniform(-.043,.91,(n,1))
    k=np.linspace(0,1,8)[None,:]
    p=beard(U+.045*np.sin(6.4*k+15*U),T+.18*k)
    p+=rng.normal(0,.77,(n,1,3))+np.sin(10*k[:,:,None]+rng.uniform(0,6.3,(n,1,3)))*.86
    p[:,:,1]+=2.7*np.cos(U);p[:,:,0]+=2.7*np.sin(U)
    bundle('Kink',p,rng.uniform(.63,1.21,(n,1))*(1-.91*k**4),color)
for s in [-1,1]:
    for j in range(65):
        u=j/64;t=np.linspace(0,1,9)
        x=s*(.25+16*u+9*t+np.sin(u*54))
        z=87+4*u+8*t+3*u*t+rng.normal(0,1.14)
        tube('Whisker',line(x,z,2.3+2*np.sin(t*pi)+rng.normal(0,1.17)),.17+.96*(1-t*t),[ash,white,pepper,white][j%4],6)
# Ribbed crown and a turned cuff that sits lower over the ears and nape.
for n,tab,m in [('Dome',[(15,4),(18,20),(24,31),(39,44),(53,47),(58,47)],knit),('Cuff',[(28,42),(33,46),(43,50),(51,51),(55,49)],army)]:
    yy=np.linspace(tab[0][0],tab[-1][0],40)[:,None]
    r=interp(tab,yy.ravel())[0][:,None]
    a=np.arange(320)[None,:]*2*pi/320
    density=42 if n=='Cuff' else 26
    w=r+1.17*sp(np.cos(a*density),.59)+.4*np.sin(9*a+yy*.08)
    y=yy+np.clip((yy-16)/15,0,1)*(1-np.sin(a))*21
    if n=='Dome':y=yy+np.clip((yy-35)/22,0,1)*(1-np.sin(a))*14-11*np.clip((yy-39)/19,0,1)*np.maximum(np.sin(a),0)**2
    net(n,np.stack([w*np.cos(a),-7+w*1.22*np.sin(a),y],-1),m)
from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.904,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.904));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.888;aim(cam,.904)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF005A.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.392
    z=1.592 if name=='portrait' else .904
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
















