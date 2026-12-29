"""MU-AXLE-GRIMM, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/MU-AXLE-GRIMM/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,992])*[.00198567042,-.00198567042,-.00198567042]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,992])*[.00198567042,-.00198567042,-.00198567042])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00198567042
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00198567042;mod.segments=3;mod.harden_normals=True;return o




import json


draft=json.loads(Path('art/pedestrians/MU-AXLE-GRIMM/pattern/grimm.json').read_text())
def cloth(label,s,paint,folds):
    unit=draft['units']
    cut=draft['blocks'][label];paired=label in ['Sleeve','Trouser']
    labels=cut['pieces'][:2] if s==1 else cut['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][k]['vertices'])[1:-1][::-1] for k in labels]
    length=(front[:,0]+back[:,0])/unit/(2 if paired else 1)
    cx,cd,aspect,L,angle=np.array(cut['fields']).T
    rows=np.c_[cut['hem']-front[:,1]/unit,cx,cd,length/L,aspect*length/L,angle]

    y=np.linspace(rows[0,0],rows[-1,0],96)
    if label=='Tail':y=np.unique(np.r_[y,np.arange(399,747,21)])
    x,d,w,f,gap=interp(rows,y)[:,:,None];a=np.linspace(0,1,81)[None,:]
    t=y[:,None]
    a=a*2*pi if paired else gap+(pi-gap)*a
    k=cut['power']
    wiggle=.75*np.sin(11*a+.035*t)+.39*np.cos(19*a-.063*t)
    for mid,amp,angle,breadth in folds:
        delta=(t-mid+angle*np.sin(a)+4*np.sin(.034*t+3*a))/breadth
        wiggle+=amp*(np.exp(-(delta-1.22)**2)*.72-np.exp(-delta*delta))
    u=(w+wiggle)*sp(np.sin(a),k);v=d+(f+wiggle)*sp(np.cos(a),k)
    z=t+.55*wiggle

    if label=='Tank':
        z+=np.maximum(0,(236-t)/88)*64*np.maximum(0,np.cos(a))**3
        v+=21*np.maximum(0,(241-t)/93)*np.maximum(0,np.cos(a))**2
    if label=='Coat':
        # arm scyes above side seams
        u-=np.maximum(0,1-abs(t-222)/61)*19*np.sin(a)**9
        z+=np.maximum(0,(t-313)/67)*3*np.cos(a)
    if label=='Tail':
        index=np.arange(81)
        z+=np.clip((t-690)/93,0,1)**2*(13*np.sin(6*a)+22*np.cos(4*a)+rng.normal(0,10,81)+29*(index%7==0))
        u+=np.clip((t-390)/405,0,1)**2*10*np.maximum(0,-np.cos(a))**4
    if label=='Trouser':
        k=np.clip((497-t)/89,0,1)
        u=u*(1-k)+(np.interp(t,[363,415,495],[74,84,93])*(.5+.5*sp(np.sin(a),.92))-x)*k
        v=v*(1-k)+k*(np.sign(np.cos(a))*68*np.sqrt(np.maximum(0,1-(.5+.5*sp(np.sin(a),.92))**2))-3)
    p=np.stack([s*(x+u),v,z],-1)
    if paired:p=p[:,:-1]
    o=net(label,p,paint,paired);o['cut_panels']=' '.join(labels)
    if label=='Tail':
        for material in (chalk,ember,coal):o.data.materials.append(material)
        for i,h0 in enumerate(y[:-1]):
            for j in range(80):
                idx=0
                if h0>390 and 17<=j<25 and (int((h0-399)/21)+(j-17)//4)%2==0:idx=1
                dist=(1-i/(len(y)-1))*416
                if dist<rng.uniform(16,74)*(1+.31*cos(.6*j)):idx=2
                if dist<rng.uniform(-4,17):idx=3
                o.data.polygons[i*80+j].material_index=idx
        o.modifiers.new('Lining','SOLIDIFY').thickness=.0027
    if label in ('Tail','Coat'):
        tube('Piping',p[:,0],1.5,welt)
        tube('Stitching',p[:,1],.64,thread)
        tube('Stitching',p[:,4],.53,thread)
        tube('Welt',p[:,15],1.13,welt)
        for yi in ([230,277,330,363] if label=='Coat' else [405,457,504,539]):
            l=np.searchsorted(y,yi)
            xx,dd,hh=p[l,2]
            ball('Skull',(xx,dd+1,hh),(4.7,4,5),steel,14)
            box('Jaw',(xx,dd+3,hh+4.5),(5.5,3,4.2),steel,1)
            for side in (-1,1):ball('Socket',(xx+2*side,dd+4.7,hh),(1.34,1,1.55),coal,10)
        def rear(x,h,lift=1.8):
            i=np.searchsorted(y,h);q=(h-y[i-1])/(y[i]-y[i-1])
            r=p[i-1,80:39:-1]*(1-q)+p[i,80:39:-1]*q
            return (s*x,np.interp(x,s*r[:,0],r[:,1])-lift,h)
        if label=='Coat':
            for k in range(5):
                a0=np.linspace(0,1,24)
                q=np.stack([rear(5+(68-6*k)*t,206+30*k+19*t+10*t*k/4+8*sin(pi*t)-19*t**9) for t in a0])
                tube('Rib',q,(6.3-.72*k)*(.7+.3*np.sin(pi*a0))*(1-.82*a0**12),chalk,10)
            tube('Yoke',p[23],.92,thread)
            patch=p[27:55,8:19].copy();patch[:,:,1]+=3
            patch[:,:,2]+=np.linspace(0,1,len(patch))[:,None]*np.interp(np.arange(11),[0,5,10],[0,10,0])
            ob=net('Pocket',patch,leather,False);ob.modifiers.new('Thickness','SOLIDIFY').thickness=.003
            for path in [patch[:,0],patch[:,-1],patch[-1],patch[0]]:tube('Welt',path,.72,thread)
            flap=patch[:8].copy();flap[:,:,1]+=2
            flap[:,:,2]+=np.linspace(0,1,8)[:,None]*np.interp(np.arange(11),[0,5,10],[0,9,0])
            ob=net('Flap',flap,coal,False);ob.modifiers.new('Flap','SOLIDIFY').thickness=.004
            tube('Facing',flap[-1],.73,thread);ball('Button',flap[-3,5],(4,4,4),steel,14)
            tube('Shoulder seam',p[14],.9,thread)
        else:
            tube('Rear split',p[:,-1],1.09,welt)
            tube('Hip welt',[rear(x,h) for x,h in [(4,480),(12,454),(29,437),(34,416),(31,412),(26,420),(5,425)]],[2,4,6,7,4,4,2],chalk)
        for h in np.arange(219 if label=='Coat' else 383,373 if label=='Coat' else 485,13):
            ball('Spine',rear(4,h),(7,3,6.8),chalk,12)
    if label=='Tank':tube('Neckline',p[0],2,coal)
    if label=='Trouser':
        tube('Outer seam',p[:,20],1,welt)
        # opening at the kneecap
        bm=bmesh.new();bm.from_mesh(o.data)
        faces=[]
        for face in bm.faces:
            x,d,z=np.array(face.calc_center_median())/[.00198567042,-.00198567042,-.00198567042]+[0,0,992]
            if d>29 and ((x*s-63)/21)**2+((z-619)/14)**2<rng.uniform(.79,1.24):faces.append(face)
        bmesh.ops.delete(bm,geom=faces,context='FACES');bm.to_mesh(o.data);bm.free()
        ball('Patella',(63*s,27,620),(34,22,34),skin)
        for j in [606,609,628,634]:
            t=np.linspace(-1,1,16)
            tube('Fraying',np.stack([s*(63+24*t),54-9*t*t,j+2*np.sin(t*4+j)+rng.normal(0,1,len(t))],-1),.59,thread,5)
rng=np.random.default_rng(614)
leather=mat('Oiled','252022',.52);coal=mat('Coal','161416',.71);welt=mat('Welt','342927',.67)
thread=mat('Weathered thread','A58160',.75);chalk=mat('Bone','C6AA86',.82);ember=mat('Cinders','BC4C11',.73)
denim=mat('Road denim','2E2826',.87);boot=mat('Boots','231D1C',.42);steel=mat('Old nickel','B8A795',.37,.76)
lead=mat('Buffed metal','897B70',.41,.71);skin=mat('Warm tan','BC7953',.59);nail=mat('Ungual','CE906C')
tattoo=mat('Ink','3D3432');hair=mat('Jet','141011',.67);dark=mat('Soft black','221B19',.61);shine=mat('Sun','3A2B26',.57)
for m in (hair,dark,shine):
    m.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.23
for m in (leather,boot,denim,coal,lead):
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=235;tex.inputs['Detail'].default_value=3
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00089;b.inputs['Strength'].default_value=.53
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
def pigment(o,col):
    o.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT').data.foreach_set('color',np.clip(col,0,1).astype('f').ravel())
    m=skin.copy();o.data.materials[0]=m
    n=m.node_tree;a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='Complexion';n.links.new(a.outputs[0],n.nodes.get('Principled BSDF').inputs['Base Color'])
for s in [-1,1]:
    part='uniform'
    cloth('Tank',s,coal,[(288,2,23,6),(318,3,-17,8),(340,4,19,5)])
    cloth('Coat',s,leather,[(283,1,20,9),(331,3,-20,7)])
    p=np.array([[(s*x,d,h) for x,d,h in row] for row in [[(31,58,142),(36,65,164),(28,68,190),(26,71,221)],[(45,48,133),(74,46,180),(56,64,174),(26,71,220)]]])
    o=net('Lapel',p,leather,False);o.modifiers.new('Facing','SOLIDIFY').thickness=.005
    tube('Edge',p[-1],1.37,thread)
    part='tail'
    cloth('Tail',s,leather,[(396,1.2,-18,7),(547,2,32,25),(703,2,21,21)])
    part='legs'
    cloth('Trouser',s,denim,[(473,3,-16,7),(540,3,16,7),(598,4,-16,6),(645,4,16,9),(687,3,-21,9),(797,4,-18,7),(814,7,11,6),(836,5,-11,5)])
    part='boots'
    x=89*s
    loft('Biker',[(831,x,0,30,39),(845,x,0,34,42),(881,x,1,31,39),(908,x,3,30,38),(925,x+4*s,13,33,51),(943,x+8*s,30,36,71),(964,x+10*s,40,37,82),(974,x+10*s,40,37,82)],boot,.87,1.21)
    loft('Steel toe',[(940,x+s*14,79,14,14),(946,x+s*15,86,29,32),(959,x+s*16,88,36,38),(974,x+s*16,88,36,38)],lead,.8)
    loft('Vibram',[(969,x+s*9,43,39,87),(979,x+s*9,43,40,88),(987,x+s*9,43,39,86)],coal,.78)
    for j in range(10):box('Tread',(x+s*9,j*17-33,987),(63 if j in [0,9] else 72,10,10),coal,2)
    for k in range(7):
        h=857+k*12;d=np.interp(h,[857,904,917,929],[40,37,43,65])
        for side in [-1,1]:
            ball('Eyelet',(x+side*19,d-4,h),(3,3,3),steel,10)
            tube('Laces',[(x+side*19,d-3,h),(x,d+4,h+4),(x-side*19,d+1,h+8)],1.48,welt)
    part='arm'
    y=np.linspace(171,454,316)
    x,d,w,f=interp([(171,101,-2,6,10),(193,106,-2,19,31),(219,108,-2,23,36),(245,109,0,21,34),(272,117,3,24,32),(301,122,4,21,28),(325,130,5,18,21),(349,138,9,21,25),(370,143,12,20,24),(407,151,21,15,19),(434,154,26,13,15),(454,155,28,15,17)],y)[:,:,None]
    a=np.linspace(-pi,pi,144)[None,:]
    y=y[:,None]
    f=f+4*np.exp(-((y-272)/22)**2)*np.cos(a)+2.6*np.exp(-((y-356)/24)**2)*np.sin(3*a)
    p=np.stack([s*(x+w*np.sin(a)),d+f*np.cos(a),y+a*0],-1)
    ob=net('Arm',p,skin,False)
    # Ink wraps the deltoid, elbow and forearm, with mirrored barbs around negative space.
    A=a+.25*np.sin(y*.045)+.17*np.cos(y*.08)
    X=((A+pi/3)%(2*pi/3)-pi/3)*22
    Y=(y-181+9*np.cos(3*A))%71
    mask=(abs(np.abs(X)-abs(Y-25)*.59)<3.9)&(Y<47)
    mask|=(abs(abs(X)-18+.23*(Y-24))<3.1)&(Y>12)&(Y<65)
    mask|=(abs(abs(X)-.67*(66-Y))<3.2)&(Y>44)
    mask|=((abs(X)+abs(Y-26)*.78)<6.4)
    mask|=(abs(abs(X)-.45*(Y-35))<2.8)&(Y>34)&(Y<63)
    mask&=(y>180)&(y<425)
    col=np.where(mask[:,:,None],tattoo.diffuse_color,skin.diffuse_color)
    col[:,:,:3]*=rng.normal(1,.044,(316,144,1))
    pigment(ob,col)
    loft('Gauntlet',[(426,s*154,24,18,20),(432,s*154,25,19,21),(457,s*155,28,19,22),(464,s*155,28,17,20)],boot,.91)
    for h in [431,456]:
        tube('Binding',[(s*(155+19*sin(t)),27+21*cos(t),h) for t in np.linspace(0,2*pi,33)],1.69,welt)
    box('Buckle',(s*168,43,444),(17,6,17),steel,2,.55*s)
    box('Tongue',(s*168,46,444),(12,6,11),boot,1,.55*s)
    for j in range(5):ball('Stud',(s*(155+19*sin(j*.75)),27+22*cos(j*.75),444),(2,2,2),steel,10)
    part='hands'
    loft('Palm',[(455,s*155,28,14,17),(472,s*155,32,16,20),(488,s*158,36,18,23),(499,s*161,37,17,22),(505,s*161,37,13,19)],skin)
    for k,(name,d,L) in enumerate(zip(['index','middle','ring','little'],[54,43,32,21],[43,48,45,36])):
        pts=np.array([(s*(157+4*k+8*t-34*t*t),d-6*t,497+L*t) for t in np.linspace(0,1,16)])
        tube(name,pts,np.interp(np.arange(16),[0,4,7,10,14,15],[7,5.9,6,5.3,4.6,2]),skin,12)
        ball(name,pts[-2]+[s*2,3,1],(3.4,1.55,3.12),nail,10)
    tube('thumb',[(143*s,43,476),(135*s,51,491),(130*s,56,508),(127*s,55,515),(127*s,55,519)],[11,8,6,5,2],skin,12)
    ball('thumb',(129*s,61,511),(3.7,1.5,4),nail,10)
part='uniform'
loft('Belt',[(350,0,0,84,67),(353,0,0,86,69),(377,0,0,86,69),(380,0,0,84,67)],boot,.84)
a=np.linspace(0,2*pi,40)
tube('Belt buckle',np.stack([17*sp(np.cos(a),.33),a*0+71,365+14*sp(np.sin(a),.33)],-1),2.7,steel)
tube('Prong',[(-15,73,365),(2,73,365)],1.7,steel)
part='tail'
for j,t in enumerate(np.linspace(0,1,22)):
    tube('Chain',np.stack([-3-19*t-66*t*t+4*np.cos(a[::2]),72+6*t+2*np.sin(a[::2]+j*1.6),380+137*t+7*np.sin(a[::2])],-1),1.13,steel,6)
part='head'
loft('Neck',[(82,0,-9,24,24),(104,0,-7,26,29),(133,0,-5,25,32),(156,0,-4,33,41),(181,0,-5,43,50),(202,0,-7,45,52),(218,0,-8,41,50)],skin)
Y=np.linspace(16,108,242)
w,c,f=interp([(16,4,-8,9),(24,21,-4,29),(36,29,-2,36),(51,32,0,39),(63,33,2,39),(75,30,4,37),(85,30,6,37),(96,28,10,34),(104,17,20,25),(108,6,29,14)],Y)[:,:,None]
a=np.linspace(-pi,pi,308)[None,:]
x=w*np.sin(a);y=Y[:,None]+0*x;d=c+f*np.cos(a);u=abs(x);front=np.maximum(0,np.cos(a))**.58
def g(xc,yc,dx,dy):return front*np.exp(-((u-xc)/dx)**2-((y-yc)/dy)**2)
d+=5*g(13,43,11,4)-5.3*g(14,52,9,5)+6*g(19,61,10,7)-1.4*g(20,74,8,9)+3.7*g(10,74,13,7)+6*g(0,96,12,8)
d+=9*g(0,54,4,11)+12*g(0,64,6.7,5)+4.6*g(6,65,4,3)-1.3*g(0,72,1.6,5)
ridge=y-78-.74*np.cos(u*.35)-.006*u*u
mask=np.exp(-(u/13.2)**6)*front
d+=mask*(1.63*np.exp(-((ridge+1.22)/1.43)**2)+2.5*np.exp(-((ridge-2.07)/1.74)**2))
o=net('Portrait',np.stack([x,d,y],-1),skin)
def point(a,b,lift=.38,x=x,d=d):
    k=int(np.clip(round((b-16)*241/92),0,241))
    return a,np.interp(a,x[k,78:231],d[k,78:231])+lift,b
rgb=np.zeros((*x.shape,4));rgb[:]=skin.diffuse_color[:]
rgb[:,:,:3]*=1-.49*g(15,52,12,8)[:,:,None]-.23*g(19,74,10,8)[:,:,None]+g(19,62,10,6)[:,:,None]*[.11,-.05,-.04]
rgb[:,:,:3]+=(mask*np.exp(-(ridge/3.1)**4))[:,:,None]*[-.07,-.099,-.036]
rgb[:,:,:3]*=rng.normal(1,.061,(*y.shape,1))
pigment(o,rgb)
ivory=mat('Ivory','C5B39B');iris=mat('Iris','44281C');lash=mat('Lashes','100B0B');crease=mat('Umber','603221')
for s in [-1,1]:
    ball('Ear',(33*s,0,82),(6,7,11),skin)
    ball('Ear shadow',(35*s,5,82),(4,4,7),crease)
    tube('Helix',[(s*(34+4*cos(t)),6,81+9*sin(t)) for t in np.linspace(-2,2,22)],1.45,skin)
    tube('Hoop',[(s*(34+3.9*cos(t)),6+3*cos(t),98+7*sin(t)) for t in np.linspace(0,2*pi,24)],.82,steel,9)
    ball('Stud',(s*34,6,91),(1.8,2,2),steel,12)
    ball('Nostril',point(5.1*s,65.9,.1),(2.3,1.02,1.22),crease,12)
    ts=np.linspace(-1,1,31)
    def eye(i,j):return point(s*(14+7.5*i),52-.63*i-(1-i*i)*(.39+2.27*j),.59+1.73*(1-i*i)*(1-j*j))
    net('Sclera',np.array([[eye(i,j) for i in ts] for j in np.linspace(-1,1,13)]),ivory,False)
    cx,b,cy=eye(0,0)
    for paint,R,k in [(iris,3.11,.14),(lash,1.91,.65)]:
        net('Iris',np.array([[point(cx+q*cos(t),cy+.72*q*sin(t),2.4+k-.136*q*q) for t in np.linspace(0,2*pi,24)] for q in np.linspace(.001,R,7)]),paint,False)
    ball('Catchlight',(cx-.85,b+1,cy-.72),(.55,.33,.45),ivory,10)
    for sign in [-1,1]:
        pts=[eye(i,sign) for i in ts]
        tube('Lid',pts,.75,skin)
        if sign==1:tube('Lash',[(x,b+.83,y+.21) for x,b,y in pts],.55,lash)
        tube('Fold',[point(x,y-sign*2.43,.26) for x,b,y in pts],.19,crease)
    tube('Brow',[point(s*(14+11*i),42+2.8*i*i-2.68*i,1.05) for i in ts],np.interp(ts,[-1,-.6,.15,1],[1.6,2.15,2,.24]),hair,10)
    t=np.linspace(0,1,52)
    mx,my,mw=interp([(0,0,70,.34),(.24,7,70.8,1.8),(.48,13.8,74.2,1.6),(.73,17.9,81.8,1.1),(1,20.5,93,.12)],t)
    tangent=np.gradient(np.stack([mx,my],-1),axis=0)
    normal=tangent[:,::-1]*[-1,1]/np.linalg.norm(tangent,axis=1)[:,None]
    ribbon=[]
    for i in range(len(t)):
        ribbon.append([point(s*(mx[i]+u*mw[i]*normal[i,0]),my[i]+u*mw[i]*normal[i,1],.18+.92*(1-u*u)*(1-.6*t[i]))
                       for u in np.linspace(-1,1,11)])
    net('Moustache',np.array(ribbon),hair,False)
    tube('Lip',[point(s*i,78+.74*cos(i*.35)+.006*i*i,.56) for i in np.linspace(0,13.6,21)],.42,crease)
    tube('Furrow',[point(s*(1.2+.18*i),45-i,.31) for i in np.linspace(0,8,12)],.19,crease)
beard=[(88,0,43,.35,.8),(92,0,44,5.2,3.2),(99,0,45,9.7,5),(106,0,43,10.3,6.4),
       (116,.25,40,7.1,5.4),(132,.6,35,3.2,3.5),(149,.2,30,.28,.35)]
loft('Beard',beard,hair)
for j in range(30):
    t=np.linspace(0,1,24)
    heights=92+4*sin(j)+(47+5*cos(j))*t
    bx,bd,bw,bf=interp(beard,heights)
    angle=.1+pi*j/29+.1*np.sin(6*t+j)
    p=np.stack([bx+bw*np.cos(angle),bd+bf*np.sin(angle),heights],-1)
    tube('Whisker',p,.46*np.sin(pi*t)**.56+.07,dark if j%4==0 else hair,5)
part='hair'
scalp_rows=[(13,.12,-8,.23),(16,5,-8,10),(24,21,-4,29),(36,29,-2,36),(51,32,0,39),
            (63,33,2,39),(75,30,4,37),(85,30,6,37),(96,28,10,34),(108,6,29,14)]
def hairline(angle):
    side=abs(np.arctan2(np.sin(angle),np.cos(angle)))
    return np.interp(side,[0,.08,.22,.37,.58,.81,1.05,1.31,1.58,2.05,pi],[21.7,22.7,23.6,24.1,29,41,62,83,88,93,87])
def scalp(angle,height,lift):
    width,centre,depth=interp(scalp_rows,height.reshape(-1)).reshape((3,*height.shape))
    dome=np.sqrt(np.maximum(0,1-((height-43)/30)**2))
    blend=np.clip((35-height)/14,0,1)
    width=width*(1-blend)+29*dome*blend
    depth=depth*(1-blend)+39*dome*blend
    return np.stack([(width+lift)*np.sin(angle),centre+(depth+lift)*np.cos(angle),height],-1)

# Draw the part into a single cap, sweeping the surface ridges away from the forehead.
angle=np.linspace(-pi,pi,193)[None,:]
t=np.linspace(0,1,79)[:,None]
height=13+t*(hairline(angle)-13)
wave=np.cos(48*angle-4*t*np.sin(angle))+.32*np.sin(83*angle+5*t*np.sin(angle))
parting=np.exp(-((np.arctan2(np.sin(angle),np.cos(angle)))/.067)**2)
lift=t**.65*(3.9+.28*wave-2.2*parting)
cap=scalp(angle,height,lift)
net('Hair',cap,hair,False)

# The near-temple and nape locks start inside the cap. Their ends taper over the coat.
for j,angle in enumerate(np.linspace(.63,2*pi-.63,59)):
    side=1 if angle<=pi else -1
    sweep=abs(pi-angle)/pi
    root_height=hairline(angle)-3.7
    root=scalp(angle,np.asarray(root_height),1.8)
    t=np.linspace(0,1,64)
    end=rng.uniform(232,285) if sweep>.75 else rng.uniform(288,374)
    heights=root_height+(end-root_height)*t
    width=max(abs(root[0]),45*sweep+7)
    lateral=np.interp(heights,[root_height,128,191,end],[root[0],side*width,side*(width+3),side*width*.78])
    depth=np.interp(heights,[root_height,128,191,end],[root[1],-67+75*sweep**2,-86+61*sweep**3,-101+25*sweep**3])
    wave=np.sin(t*9+j*.7)*np.sin(pi*t)
    p=np.stack([lateral+1.8*wave,depth+1.35*wave,heights],-1)
    radius=(3.6+1.5*(1-sweep))*np.sin(pi*(.065+.935*t))**.7+.10
    tube('Lock',p,radius,hair if j%5 else dark,9)
    tube('Strand',p-np.stack([0*radius,.84*radius,0*radius],-1),.22,shine,5)
exec(Path('tools/sculpted/mu-axle-grimm/render.py').read_text())
