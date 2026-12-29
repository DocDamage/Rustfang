"""RF004B, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF004B/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,880])*[.00205,-.00205,-.00205]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,880])*[.00205,-.00205,-.00205])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00205
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00205;mod.segments=3;mod.harden_normals=True;return o




import json
draft=json.loads(Path('art/pedestrians/RF004B/pattern/officer.json').read_text())
navy=mat('Midnight blue','222337',.81);trouser=mat('Worsted','29293C',.85);edge=mat('Binding','12121A',.74)
lime=mat('High visibility','CFE904',.71);tape=mat('Pearl grey tape','D1C8BD',.37,.18);flap=mat('Utility pocket','CBDF2B',.77)
silver=mat('Nickel','B8ACA2',.3,.69);gold=mat('Badge brass','E9AC32',.29,.68)
cream=mat('Cap canvas','F4EDE3',.68);leather=mat('Patrol leather','231E1E',.41);peak=mat('Patent','18151A',.22)
rubber=mat('Treads','131114',.85);skin=mat('Walnut brown','925335',.6)
nail=mat('Nails','B4795B',.45);blue=mat('Insignia','354572',.42)
for m in (navy,trouser,cream,lime):
    nt=m.node_tree
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=290;noise.inputs['Detail'].default_value=2
    nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.0004;bump.inputs['Strength'].default_value=.36
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],nt.nodes.get('Principled BSDF').inputs['Normal'])
def patch(n,v,m):
    o=mesh(n,v,[tuple(range(len(v)))],m);o.modifiers.new('Backing','SOLIDIFY').thickness=.0022
    b=o.modifiers.new('Edge','BEVEL');b.width=.00065;b.segments=2
def badge(p,r,a):
    N=np.array([sin(a),cos(a),0]);U=np.array([cos(a),-sin(a),0])
    for i,(m,k) in enumerate([(edge,1),(gold,.92),(blue,.79),(silver,.71)]):
        patch('Shield',[p+k*r*(U*x+[0,0,z])+N*(i*.87) for x,z in [(0,-1),(.85,-.71),(.81,.08),(.58,.57),(0,1),(-.58,.57),(-.81,.08),(-.85,-.71)]],m)
    ball('Seal',p+N*4,[r*.23,r*.24,r*.28],gold,12)
    for a0 in np.arange(8)*pi/4:
        tube('Sunburst',[p+N*4,p+N*4+r*.43*(U*cos(a0)+[0,0,sin(a0)])],.66,gold,5)
def drape(name,side,m,folds):
    block=draft['blocks'][name]
    # Sum the cut widths on each side and recover depth using the measured profile.
    names=block['pieces'][:2] if side>0 else block['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][n]['vertices'])[1:-1][::-1] for n in names]
    paired=name in ('Sleeve','Trouser')
    width=(front[:,0]+back[:,0])/draft['units']/(2 if paired else 1)
    x,d,aspect,perimeter,gap=np.array(block['fields']).T
    y=block['hem']-front[:,1]/draft['units']
    features=[307,331,358,382] if name=='Vest' else []
    h=np.unique(np.r_[np.linspace(y[0],y[-1],92),features])
    x,d,r,f,g=interp(np.c_[y,x,d,width/perimeter,width/perimeter*aspect,gap],h)[:,:,None]
    h=h[:,None];u=np.linspace(0,1,81)[None,:]
    a=u*2*pi if paired else g+(pi-g)*u
    v=np.sin(a);c=np.cos(a)
    w=.5*np.cos(15*a-.03*h)+.6*np.sin(8*a+.08*h)
    for y0,skew,k,strength in folds:
        off=(h-y0+skew*v+4*np.cos(3*a+.016*h))/k
        w+=strength*(.69*np.exp(-(off+1.24)**2)-np.exp(-off**2))
    K=block['power']
    if name=='Shirt':
        w-=7*np.exp(-((h-212)/37)**2)*abs(v)**3
        Yfix=27*np.clip((198-h)/42,0,1)*np.maximum(c,0)**4
    if name=='Vest':
        # Align the two rows of tape stitches to continuous longitudinal edges.
        xlo=46+9*np.clip((245-h)/63,0,1)
        xhi=xlo+19
        targetlo=np.arcsin(np.clip((xlo/r)**(1/K),0,.9))
        targethi=np.arcsin(np.clip((xhi/r)**(1/K),0,.982))
        a=np.array([np.interp(u[0],[0,.175,.275,.5,.725,.825,1],[g[i,0],targetlo[i,0],targethi[i,0],pi/2,pi-targethi[i,0],pi-targetlo[i,0],pi]) for i in range(len(h))])
        v,c=np.sin(a),np.cos(a)
    X=(r+w)*sp(v,K)
    D=d+(f+w)*sp(c,K)
    Y=h+w*.45+(Yfix if name=='Shirt' else 0)
    if name=='Sleeve':Y-=.21*X
    if name=='Vest':
        Y+=np.clip(1-abs(u-.5)*7.6,0,1)**2*46*np.exp(-((h-199)/46)**2)
        Y-=7*np.exp(-((h-433)/8)**2)*np.exp(-((X-4)/9)**2)*(c>0)
    P=np.stack([side*(x+X),D,Y],-1)
    if paired:P=P[:,:-1]
    o=net(name,P,m,paired);o['cut_panels']=','.join(names)
    if name=='Vest':
        o.data.materials.append(tape)
        for i in range(len(h)-1):
            for j in range(80):
                if (307<=h[i,0]<331 or 358<=h[i,0]<382 and j>=40 or h[i,0]<307 and (14<=j<22 or 58<=j<66)):
                    o.data.polygons[i*80+j].material_index=1
        o.modifiers.new('Cloth','SOLIDIFY').thickness=.002
        for path in [P[-1],P[:,0],P[:41,40]]:tube('Bound edge',path,1.91,edge)
        tube('Zip',P[32:,0]+[0,1.6,0],.63,silver,6)
        for hi,lo in [(339,419)]:
            rows=[]
            for i in np.flatnonzero((h[:,0]>=hi)&(h[:,0]<=lo)):
                xx=np.linspace(25,80,24)
                dd=np.interp(xx,X[i,:39],D[i,:39])+9+5*(h[i,0]<360)
                rows.append(np.stack([side*xx,dd,h[i,0]+1.8*np.sin(xx*.071)],1))
            bag=np.array(rows)
            b=net('Hi vis pocket',bag,flap,False);b.modifiers.new('Bellows','SOLIDIFY').thickness=.014
            for seam in [bag[0],bag[6],bag[-1],bag[:,0],bag[:,-1]]:tube('Pin stitch',seam,.59,edge,6)
            for j in (1,-2):
                pos=bag[7,j]+[0,5,0]
                tube('Pocket pull',[pos,pos+[0,0,12]],1.63,leather)
                ball('Latch',pos,(1.7,2.3,2.3),gold,10)
    if paired:tube('Pressed edge',P[:,21],.76,edge,6)
    return P
loft('Rise',[(376,0,-2,77,57),(425,0,-2,84,64),(462,0,-4,84,62),(483,0,0,41,48)],trouser)
for s in [-1,1]:
    part='uniform'
    drape('Shirt',s,navy,[(205,9,5,1),(312,18,5,1.4)])
    drape('Vest',s,lime,[(280,-19,5,1),(335,4,6,1),(394,13,8,1)])
    patch('Collar',[(s*x,d,y) for x,d,y in [(1,55,198),(19,26,144),(30,22,148),(40,49,198),(21,54,179)]],navy)
    part='arm'
    drape('Sleeve',s,navy,[(282,15,7,2),(317,13,5,3.4),(333,-12,5,3),(351,11,5,3),(369,-9,5,3),(397,-14,6,3),(416,8,5,3)])
    loft('Cuff',[(420,s*151,14,18,21),(425,s*153,14,18,21),(448,s*158,15,15,19),(453,s*158,15,15,19)],navy,.93)
    ball('Cuff button',(171*s,27,444),(2,2,2),silver,12)
    badge(np.array([s*119,23,235]),23,s*1.05)
    part='legs'
    drape('Trouser',s,trouser,[(463,-14,6,2.1),(610,17,7,1.6),(680,-20,9,2),(759,16,8,2),(782,-7,4,5),(804,8,7,2.8)])
    box('Patch pocket',(91*s,19,537),(30,78,99),trouser,6,s*.32)
    box('Pocket flap',(92*s,24,500),(33,81,27),navy,5,s*.32).rotation_euler.y=.12*s
    part='boots'
    for n,col,rows in [('Vibram',rubber,[(878,33,29,72),(864,33,32,73)]),('Welt',leather,[(865,33,33,74),(859,33,33,74)]),('Oxford',leather,[(860,33,32,73),(848,32,32,71),(838,29,31,63),(830,14,27,47),(810,1,25,34)])]:
        a=np.arange(50)*pi/25
        net(n,np.array([np.stack([(86+d*.26+.26*r*np.sin(a)+w*sp(np.cos(a),.8))*s,d+r*sp(np.sin(a),.83),y+np.cos(a*5)],1) for y,d,w,r in rows]),col)
    for i in range(6):box('Lug',((80+6*i)*s,-22+21*i,878),(52,14,4),rubber,1,s*.26)
    for z,d in [(840,86),(834,72),(829,57)]:
        tube('Lacing',[(s*(76+d*.26),d,z),(s*(86+d*.26),d+2,z-3),(s*(96+d*.26),d-7,z-4)],1.85,edge)
    part='hands'
    loft('Palm',[(445,158*s,15,14,16),(456,159*s,16,14,16),(468,160*s,17,16,19),(488,161*s,18,18,22),(502,164*s,19,14,22),(509,165*s,19,10,20)],skin,.95,.62)
    for i,(n,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[35,24,14,4,38],[42,48,44,36,34])):
        p=[(s*(160+3.35*i+7*t-21*t*t),d+4*t,500+t*l) for t in np.linspace(0,1,14)]
        if i==4:p=[(s*x,y,h) for x,y,h in [(149,28,472),(144,37,482),(141,41,494),(139,44,504),(137,44,512)]]
        tube(n,p,np.linspace(6.76,4.41,len(p)),skin,14)
        ball(n,p[-1],(4.51,4.3,4.52),skin,12)
        ball(n,np.array(p[-1])+[s*1.9,3.2,-2],(2.75,1,4),nail,10)
    for j in range(3):
        tube('Palm',[(s*(168+j*1.4),23-j*7,465),(s*(176+j*.72),26-j*7,489),(s*(173+j*1.22),28-j*7,502)],1.5,skin,7)
part='uniform'
box('Zip bridge',(0,72,259),(7,8,13),gold,2)
tube('Brass pull',[(0,75,258),(0,77,269)],1.6,gold)
for y in (208,238):ball('Shirt fastener',(0,64,y),(2.3,2,2.3),silver,10)
part='head'
ash=mat('Silvered curls','9D9083',.72);charcoal=mat('Grey roots','4F4644',.77);frost=mat('Whiskers','D4C6B6',.7)
iris=mat('Iris','3E261F',.33);lip=mat('Lips','803F30',.61);crease=mat('Crow feet','512619',.56)
loft('Neck',[(108,0,0,29,30),(130,0,-1,25,31),(145,0,-2,25,32),(167,0,0,26,32),(184,0,1,25,35),(195,0,2,12,34)],skin,.93,.58)
for s in [-1,1]:
    tube('Neck',[(24*s,13,114),(19*s,20,130),(13*s,26,153),(7*s,30,173),(5*s,31,179)],[3,3.5,3,2.5,1],skin)
profile=[(25,6,-3,17),(45,33,-3,41),(61,38,-4,46),(79,39,-5,45),(90,39,-2,46),(100,35,2,47),(110,32,8,47),(122,29,13,44),(130,24,23,39),(136,16,33,29),(139,5,43,14)]
def bell(x,y,xx,yy,w,h):return np.exp(-((abs(x)-xx)/w)**2-((y-yy)/h)**2)
def surface(x,y):
    x,y=np.broadcast_arrays(x,y)
    w,d,f=interp(profile,y.flatten()).reshape(3,*x.shape)
    def g(*args):return bell(x,y,*args)
    cheek=d+f*np.maximum(0,1-(x/w)**2)**.426
    cheek+=6*g(25,92,9,7)-5*g(29,105,7,10)-4.8*g(16,80,11,6)+5.1*g(14,71,12,5)
    nose=7.5*g(1,86,5,13)+9*g(2,94,7,4)+6.9*g(8,95,4.2,3.8)
    return cheek+nose+2.25*g(18,86,9,2.3)-1.52*g(18,88.5,9,1)-2.45*g(11+.68*(y-96),102,1.66,10)+2.7*g(12,103,7,8)-2.1*g(18,115,2,6)-2.8*g(1,120,9,3)-1.1*g(3,70,1.25,6)
y=np.linspace(25,139,242);a=np.arange(308)[None,:]*pi/154-pi/2
r,c,f=interp(profile,y)[:,:,None];X=r*np.cos(a);Y=y[:,None]+0*X
face=skin.copy();face.name='Ochre complexion'
o=net('Portrait',np.stack([X,np.where(np.sin(a)>0,surface(X,Y),c+f*np.sin(a)),Y],-1),face)
rng=np.random.default_rng(404)
def wash(*args):return bell(X,Y,*args)[:,:,None]
rgb=np.array([.312,.111,.052])*(1+rng.normal(0,.088,(*X.shape,1)))
rgb+=wash(24,94,9,6)*[.062,.009,.003]+wash(1,94,4,2)*[.16,.094,.04]+wash(13,70,12,3)*[.07,.03,.02]
rgb-=wash(17,79,12,6)*[.161,.072,.026]+wash(17,89,11,1.3)*[.097,.043,.019]+wash(11+.66*(Y-96),103,1.5,10)*[.11,.043,.02]+wash(20,117,2,10)*[.088,.039,.013]
rgb-=wash(8,96,6,2)*[.13,.06,.029]+wash(2,120,12,2)*[.074,.037,.018]+wash(4,69,1,5)*[.091,.036,.019]
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',np.c_[np.maximum(.002,rgb.reshape(-1,3)),np.ones(X.size)].astype('f').ravel())
node=face.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
face.node_tree.links.new(node.outputs['Color'],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def on(x,y,h):return np.stack([x,surface(x,y)+h,y],-1)
for s in [-1,1]:
    ball('Ear',(s*38,1,105),(7,9,15),skin)
    ball('Concha',(40*s,9,104),(4,2,9),crease)
    a=np.linspace(0,2*pi,36)
    tube('Helix',np.stack([s*(39+4.8*np.cos(a)),9+np.cos(a),103+10*np.sin(a)],-1),1.63,skin)
    t=np.linspace(-1,1,42)
    x=(16.8+8.1*t)*s;y=81.3+.31*t
    upper=y-2.66*(1-t*t);lower=y+1.72*(1-t*t)
    net('Sclera',np.array([on(x,upper+v*(lower-upper),.56+6.1*v*(1-v)*(1-t*t)) for v in np.linspace(0,1,12)]),cream,False)
    for R,m in [(3.46,iris),(2.38,rubber)]:
        rows=[]
        for v in np.linspace(-1,1,17):
            delta=R*np.sqrt(max(.001,1-v*v));dy=np.linspace(max(-2.44,-delta),min(delta,1.62),14)
            rows.append(on(s*(16.4+R*v)+0*dy,81.2+dy,2.46-.14*(.4*(v*R)**2+dy*dy)+.12*(R<3)))
        net('Iris',np.array(rows),m,False)
    ball('Catchlight',(16.4*s-.94,surface(16.4*s-.94,80.4)+2.55,80.4),(.55,.4,.54),cream,10)
    tube('Lids',on(x,upper-1.08,.66),1.21-.69*t*t,skin)
    tube('Eyeliner',on(x,upper,1.12),.51-.17*t*t,crease)
    tube('Under eye',on(x,lower+.58,.62),.85-.31*t*t,skin)
    tube('Crease',on(x,upper-2.9,.42),.27,crease)
    for i in range(3):
        x=s*(24+4*(t+1))
        tube('Crease',on(x,82+1.45*i+(i-1)*1.45*(t+1),.15),.17*(1-.72*t*t),crease,5)
    x=s*(17+12*t);y=71.8+2.7*t*t+.61*t
    tube('Brow',on(x,y,.99),2.1-1.0*t*t-.67*t,charcoal)
    for i in range(37):
        tube('Strand',on(x[i:i+5],y[i:i+5]+np.linspace(1.35,-1.38,5),2.11),[.15,.33,.32,.19,.07],ash if i%3 else frost,4)
    ball('Naris',(s*7.15,surface(7.15,97),97),(2.4,1.54,1.16),crease,14)
    for i in range(91):
        b=i/90
        t1=np.linspace(0,1,8)
        x=s*(1+15*b+5*t1+rng.uniform(-.6,.6));y=100+2*b+8*t1+4*b*b*t1+rng.uniform(-1.2,1.4)
        tube('Moustache',on(x,y,(1.6+1.55*np.sin(t1*pi)+rng.uniform(-.65,.65))*(1-.48*b)),.08+(1-t1**3)*.69,[ash,frost,charcoal,ash][i%4],7)
t=np.linspace(-1,1,41);x=19*t;y=113.5-.6*t*t
for s in [-1,1]:
    net('Lip',np.array([on(x,y+s*(1-t*t)*3*u,.47+1.85*(1-t*t)*np.sin(u*2.91)) for u in np.linspace(0,1,11)]),lip,False)
tube('Mouth',on(x,y,1.18),.64-.38*t*t,crease)
# Short coils. Each group follows its own tangent at the nape.
for j in range(348):
    a=rng.uniform(-.33,pi+.33);h=rng.uniform(61,123-33*(1-max(0,sin(a))))
    if a<0 or a>pi:h=min(h,86)
    rad=38+1.4*np.sin(7*a)+rng.random()*2
    p=np.array([rad*cos(a),-6-(rad+5)*sin(a),h])
    t=np.linspace(0,2.4*pi,13)+rng.random()*pi
    tube('Curl',p+np.stack([3*np.sin(t),3*np.cos(t),.61*t],-1),1.84,[ash,ash,frost,charcoal][j%4],6)
ball('Nape',(0,-36,92),(36,20,33),charcoal)
# Cap is raked upward at the front brim and pinched at the badge.
a=np.arange(90)[None,:]*2*pi/90
def ringdata(rows):
    y=np.linspace(rows[0][0],rows[-1][0],42)
    r,d,f,slope=interp(rows,y)[:,:,None]
    return np.stack([r*np.cos(a),d+f*np.sin(a),y[:,None]+slope*np.sin(a)],-1)
p=ringdata([(18,4,0,8,-2),(23,31,0,40,-8),(35,55,-1,56,-17),(48,60,-2,59,-24),(65,50,-4,52,-22),(69,45,-4,50,-18)])
net('Crown',p,cream);tube('Cord',np.vstack([p[26],p[26,:1]]),.94,cream)
net('Band',ringdata([(57,44,0,49,-19),(60,46,-2,52,-18),(69,46,-2,52,-17),(72,43,-2,49,-16)]),peak)
u=np.linspace(-1,1,57);t=np.linspace(0,1,8)[:,None]
p=np.stack([44*u+0*t,13+(37+25*t)*np.sqrt(1-u*u),72-(19-6*t)*(1-u*u)],-1)
o=net('Peak',p,peak,False);o.modifiers.new('Binding','SOLIDIFY').thickness=.005
tube('Outer seam',p[-1],1.04,leather)
ball('Badge seat',(0,52,28),(11,7,11),peak,20);badge(np.array([0,57,28]),12,0)
for s in [-1,1]:ball('Hat stud',(s*43,14,69),(2.61,2.61,3.2),gold)
from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.909,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.909));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.89;aim(cam,.909)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF004B.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.396
    z=1.613 if name=='portrait' else .909
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)














