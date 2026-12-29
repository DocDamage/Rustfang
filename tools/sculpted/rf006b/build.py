"""RF006B, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF006B/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,880])*[.00216,-.00216,-.00216]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,880])*[.00216,-.00216,-.00216])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00216
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00216;mod.segments=3;mod.harden_normals=True;return o




import json


draft=json.loads(Path('art/pedestrians/RF006B/pattern/road-crew.json').read_text())
orange=mat('Tangerine','F4680D',.75);stitch=mat('Thread','A83D07',.84);rim=mat('Storm flap','211E23',.81)
fleece=mat('Wash black','322F36',.82);tee=mat('Jersey','DEC8AA',.85)
hi=mat('High visibility','F4DC2A',.47);silver=mat('Retro','BFB8B3',.34,.36);tin=mat('Press studs','A79E92',.3,.71)
khaki=mat('Sand','BE9265',.86);warp=mat('Sandstone','805839',.72);boot=mat('Wheat','AF6E37',.63)
cord=mat('Waxed thread','623A20',.54);wheat=mat('Golden lace','D6A458',.69);rub=mat('Rubber','211A17',.8)
skin=mat('Sienna','995235',.54);nails=mat('Ungual','BF866F',.38)
hair=mat('Natural black','191418',.65);jet=mat('Short curls','100E0F',.59);shine=mat('Umber','362321',.59)
hard=mat('Sunflower','FFC102',.27);edge=mat('Cap edge','B66705',.38);glass=mat('Dial','19181C',.18)
for m in [orange,khaki,fleece,boot]:
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=241;tex.inputs['Detail'].default_value=3
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00048;b.inputs['Strength'].default_value=.31
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
def cloth(label,s,paint,folds):
    unit=draft['units']
    cut=draft['blocks'][label];paired=label in ['Sleeve','Trouser']
    labels=cut['pieces'][:2] if s==1 else cut['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][k]['vertices'])[1:-1][::-1] for k in labels]
    length=(front[:,0]+back[:,0])/unit/(2 if paired else 1)
    cx,cd,aspect,L,angle=np.array(cut['fields']).T
    rows=np.c_[cut['hem']-front[:,1]/unit,cx,cd,length/L,aspect*length/L,angle]
    y=np.unique(np.r_[np.linspace(rows[0,0],rows[-1,0],96),[293,305,325,337,426] if label=='Blouson' else [271,282,300,313,386] if label=='Sleeve' else []])
    x,d,w,f,gap=interp(rows,y)[:,:,None];a=np.linspace(0,1,81)[None,:]
    t=y[:,None]
    a=a*2*pi if paired else gap+(pi-gap)*a
    if label=='Blouson':
        # Keep the width of the safety harness constant from yoke to belt.
        t1=np.clip((t-184)/115,0,1)
        target=(78-17*t1)/w
        for i in range(len(y)):
            angle0=pi-np.arcsin(np.clip(target[i,0],0,.85))
            a[i,40:]=np.interp(np.arange(40,81),[40,57,59,63,65,80],[a[i,40],angle0-.17,angle0-.094,angle0+.094,angle0+.17,pi])
    k=cut['power']
    wiggle=.75*np.sin(11*a+.035*t)+.39*np.cos(19*a-.063*t)
    for mid,amp,angle,breadth in folds:
        delta=(t-mid+angle*np.sin(a)+4*np.sin(.034*t+3*a))/breadth
        wiggle+=amp*(np.exp(-(delta-1.22)**2)*.72-np.exp(-delta*delta))
    u=(w+wiggle)*sp(np.sin(a),k);v=d+(f+wiggle)*sp(np.cos(a),k)
    z=t+.55*wiggle
    if label=='Sleeve':z-=u*np.interp(t,[205,277,345,409],[.16,.38,.24,.41])
    if label=='Tee':z+=np.clip((212-t)/43,0,1)*26*np.clip(np.cos(a),0,1)**3
    if label=='Blouson':z+=np.clip((t-363)/74,0,1)*5*np.maximum(0,-np.cos(a))
    if label=='Trouser':u*=np.clip(.79+(y[:,None]-428)*.003,.79,1)
    p=np.stack([s*(x+u),v,z],-1)
    if paired:p=p[:,:-1]
    o=net(label,p,paint,paired);o['cut_panels']=' '.join(labels)
    if label in ['Blouson','Sleeve']:
        for m in (hi,silver,fleece):o.data.materials.append(m)
        for i,h in enumerate((y[:-1]+y[1:])*.5):
            for j in range(80):
                idx=0
                if label=='Blouson':
                    if 293<=h<337:idx=2 if 305<=h<325 else 1
                    elif h<293 and 57<=j<65:idx=2 if 59<=j<63 else 1
                    if h>=426:idx=3
                else:
                    if 271<=h<313:idx=2 if 282<=h<300 else 1
                    if h>=386:idx=3
                if idx:o.data.polygons[i*80+j].material_index=idx
    if paired:tube('Bound seam',p[:,20],.72,warp if label=='Trouser' else stitch)
    if label=='Blouson':
        o.modifiers.new('Lining','SOLIDIFY').thickness=.004
        tube('Zip tape',p[:,0],3.35,rim)
        tube('Zip coil',p[:,0]+[0,2.9,0],.95,tin,6)
        tube('Hem',p[-1],1,rim)
        tube('Sleeve facing',p[:46,39],1.2,stitch)
        for lo,high,A,B in [(228,289,39,91),(346,419,51,109)]:
            section=[]
            for i in np.flatnonzero((y>=lo)&(y<=high)):
                xx=np.linspace(A,B,19)
                dd=np.interp(xx,u[i,:38],v[i,:38])+8+4.8*(y[i]<lo+19)+1.4*np.sin(xx*.2)
                section.append(np.stack([s*xx,dd,y[i]+.061*(xx-A)],-1))
            q=np.array(section)
            pocket=net('Pocket',q,paint,False);pocket.modifiers.new('Fold','SOLIDIFY').thickness=.019
            for path in [q[0],q[6],q[-1],q[:,0],q[:,-1]]:
                tube('Welt',path,.85,stitch,6)
            for j in (2,15):
                ball('Snap',q[4,j]+[0,2,1],[2.72,2.51,2.72],tin,12)
        tube('Zip pocket',p[22:43,3]+[0,2,0],1.9,rim)
        tube('Drawcord',[(s*71,49,181),(s*77,74,212),(s*86,83,247)],2.35,fleece)
        ball('Cord end',(s*86,83,247),(2.52,2.76,5.15),tin,12)
    return p
loft('Yoke',[(397,0,-3,99,78),(444,0,-2,101,75),(482,0,-3,111,77),(505,0,-1,56,55)],khaki,.9,1.42)
loft('Lower hood',[(140,0,-37,41,30),(155,0,-42,75,46),(176,0,-55,87,50),(202,0,-73,59,44),(228,0,-79,17,24)],fleece,.92,3.2)
for s in [-1,1]:
    part='uniform'
    cloth('Blouson',s,orange,[(248,1.7,27,5),(276,2.6,-14,7),(367,3,24,7),(416,2.2,14,6)])
    cloth('Tee',s,tee,[(227,1.6,17,6),(269,2.8,24,8)])
    a=np.linspace(-1.22,1.29,33)
    q=np.stack([s*(73*np.cos(a)+4),66*np.sin(a),166+20*np.sin(a)+19*np.clip(np.sin(a),0,1)**4],-1)
    tube('Hood',q,11-5*np.clip(np.sin(a),0,1)**3,fleece,16)
    tube('Scuba edge',q+[0,4,-8],2.3,rim)
    tube('Lining',[(s*59,44,178),(s*37,63,202),(s*14,89,244),(s*4,96,266)],[9,9,5,3],fleece,12)
    part='arm'
    cloth('Sleeve',s,orange,[(319,4.9,17,6),(340,5.2,-19,6),(353,4.3,13,6),(372,4.7,-13,6)])
    loft('Arm',[(381,s*160,9,27,29),(405,s*164,14,27,28),(423,s*169,17,22,23),(449,s*175,22,17,19),(463,s*175,23,17,18)],skin,1,.63)
    if s==1:
        loft('Strap',[(438,173,20,21,22),(452,176,23,20,22)],rub)
        ball('Case',(193,29,445),(9,14,15),tin)
        ball('Dial',(198,32,445),(6,13,13),glass)
        tube('Hand hour',[(204,32,445),(204,35,440)],.78,silver,5)
    part='hands'
    loft('Palm',[(450,s*175,22,17,17),(465,s*175,24,17,20),(483,s*174,25,23,24),(497,s*174,25,21,25),(505,s*173,25,13,22)],skin,.96,.78)
    for i,(n,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[43,31,19,8,44],[37,43,41,32,31])):
        pts=[(s*(169+i*4+7*t-21*t*t*t),d-4*t,498+t*l) for t in np.linspace(0,1,13)]
        if i==4:pts=[(s*x,y,z) for x,y,z in [(162,32,475),(155,40,487),(149,45,502),(146,46,511)]]
        tube(n,pts,np.linspace(7.1,4.72,len(pts)),skin,12)
        ball(n,pts[-1],[4.92,5.12,5.03],skin,12)
        ball(n,np.array(pts[-1])+[2.7*s,3.5,-1.8],(2.4,1.3,3.7),nails,10)
    part='legs'
    cloth('Trouser',s,khaki,[(483,3.6,17,5),(505,3.2,-13,5),(608,4.2,25,7),(649,3.7,-23,7),(710,3.1,15,8),(731,3.7,-11,7),(753,4.1,8,7),(763,3.9,-7,6)])
    box('Cargo',(111*s,4,556),(33,100,102),khaki,8,.25*s)
    box('Cargo flap',(113*s,6,520),(36,105,28),khaki,4,.25*s).rotation_euler.y=.12*s
    for j in [-1,1]:ball('Fastener',(s*(140-j*9),j*35+11,528),(3.4,3.4,3.4),tin,12)
    part='boots'
    a=np.arange(50)*pi/25
    for n,col,rows in [('Rubber sole',rub,[(876,28,34,76),(863,29,36,77)]),('Wheat welt',cord,[(863,29,37,77),(858,29,36,77)]),('Nubuck',boot,[(858,30,35,77),(843,30,35,75),(830,25,34,68),(812,7,30,49),(789,0,28,35),(761,0,31,36)])]:
        net(n,np.array([np.stack([(90+.211*(d+f*np.sin(a))+r*sp(np.cos(a),.8))*s,d+f*sp(np.sin(a),.85),y+1.21*np.cos(4*a)],1) for y,d,r,f in rows]),m=col)
    for i in range(8):
        box('Tread',(s*(82+4*i),-38+18*i,876),(59,14,7),rub,1,.211*s)
    for i,(y,d) in enumerate([(837,101),(829,94),(820,72),(811,56),(802,44),(793,38),(784,37)]):
        for j in [-1,1]:
            pt=(s*(90+d*.211+j*15),d,y)
            ball('Eyelet',pt,(3.3,3.3,3.3),tin,10)
            tube('Wax lace',[pt,(s*(90+d*.211),d+4.7,y-4),(s*(88+d*.211-j*15),d-7,y-9)],1.63,wheat,6)
    tube('Heel stitch',[(s*118,-14,800),(s*125,9,815),(s*131,25,854)],1.2,cord)
part='uniform'
box('Slider',(1,108,261),(8,6,13),tin,2)
tube('Zip pull',[(1,112,261),(1,115,272)],1.34,rub)
part='head'
loft('Neck',[(115,0,0,37,44),(143,0,-2,39,46),(165,0,0,38,49),(181,0,4,41,49),(192,0,8,30,38)],skin,.91,.77)
lip=mat('Rosewood','71392F',.46);teeth=mat('Enamel','F2DFCA',.32);mouth=mat('Smile','301418',.64)
profile=[(47,7,0,19),(62,29,-5,40),(78,37,-3,44),(92,40,-3,46),(100,40,-2,46),(109,41,0,49),(121,38,3,50),(133,34,6,48),(146,29,12,42),(154,20,24,33),(158,6,33,17)]
def bell(x,z,c,h,r,v):return np.exp(-((abs(x)-c)/r)**2-((z-h)/v)**2)
def faceY(x,z):
    x,z=np.broadcast_arrays(x,z);w,c,d=interp(profile,z.ravel()).reshape(3,*z.shape)
    def F(*p):return bell(x,z,*p)
    y=c+d*np.maximum(0,1-(x/w)**2)**.415
    planes=6.21*F(24,107,12,9)-4.77*F(16,97,10,6)+4.9*F(17,89,14,5)+2.1*F(18,101,9,2)
    tip=8*F(1,104,6.5,11)+9.6*F(1,110,7,4)+6.7*F(9,112,5,3.8)
    return y+planes+tip-2.9*F(12+.83*(z-112),118,2.23,11)-1.62*F(24,124,2,3.6)+2*F(10,125,10,7)
z=np.linspace(47,158,242);a=np.arange(308)[None,:]*pi/154-pi/2
r,c,d=interp(profile,z)[:,:,None]
X=r*np.cos(a);Z=z[:,None]+0*X
dermis=skin.copy();dermis.name='Complexion'
obj=net('Portrait',np.stack([X,np.where(np.sin(a)>0,faceY(X,Z),c+d*np.sin(a)),Z],-1),dermis)
rng=np.random.default_rng(618)
def tint(*args):return bell(X,Z,*args)[:,:,None]
rgb=np.array([.309,.089,.041])*(1+rng.normal(0,.072,(*X.shape,1)))
rgb+=tint(26,107,11,8)*[.092,.029,.014]+tint(1,109,5,1.9)*[.191,.095,.052]+tint(18,89,11,3)*[.11,.048,.024]
rgb-=tint(17,96,10,6)*[.163,.059,.023]+tint(19,103,11,1.28)*[.118,.043,.021]+tint(11+.83*(Z-112),117,2,9)*[.124,.041,.019]
rgb-=tint(8,114,7,1.5)*[.12,.043,.021]+tint(28,125,8,11)*[.13,.03,.014]+tint(3,87,1.29,6)*[.12,.03,.013]
layer=obj.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
layer.data.foreach_set('color',np.c_[np.maximum(.001,rgb.reshape(-1,3)),np.ones(X.size)].astype('f').ravel())
node=dermis.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
dermis.node_tree.links.new(node.outputs['Color'],dermis.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def on(x,z,v):return np.stack([x,faceY(x,z)+v,z],-1)
for s in [-1,1]:
    ball('Ear',(38*s,1,119),(6.2,8,14),skin)
    ball('Concha',(40*s,7,118),(3.9,3,8),lip)
    a=np.linspace(0,pi*2,37)
    tube('Helix',np.stack([s*(39+4.94*np.cos(a)),8+np.cos(a),117+9.61*np.sin(a)],1),1.28,skin)
    u=np.linspace(-1,1,39);x=s*(16+8.3*u);z=97.9+.59*u+.77*u*u
    top=z-2.36*(1-u*u);base=z+1.73*(1-u*u)
    net('Sclera',np.array([on(x,top+(base-top)*t,.6+5.61*t*(1-t)*(1-u*u)) for t in np.linspace(0,1,10)]),teeth,False)
    for radius,m in [(3.13,shine),(2.17,jet)]:
        p=[]
        for k in np.linspace(-1,1,17):
            dy=radius*np.sqrt(max(.002,1-k*k));t=np.linspace(max(-2.22,-dy),min(1.64,dy),14)
            p.append(on(s*(16+k*radius)+0*t,98+t,2.23-.127*(t**2+.43*(k*radius)**2)+.17*(radius<3)))
        net('Iris',np.array(p),m,False)
    ball('Catchlight',(s*16-1,faceY(s*16-1,97)+2.24,97),(.49,.49,.49),teeth,12)
    tube('Upper lid',on(x,top-1,.67),1.21-.6*u*u,skin)
    tube('Lower lid',on(x,base+.97,.5),1.17-.54*u*u,skin)
    tube('Lash',on(x,top,1.04),.49-.27*u*u,hair)
    tube('Fold',on(x,top-2.36,.13),.25,lip)
    for i in range(3):
        x=s*(27+3.2*u)
        tube('Smile line',on(x,98+i*1.64+(i-1)*1.12*u,.2),.24-.16*u*u,lip,5)
    x=s*(17+12.4*u);z=88+2.88*u*u
    tube('Brow',on(x,z,.83),2.36-u*u-.83*u,hair)
    for j in range(33):
        tube('Strand',on(x[j:j+6],z[j:j+6]+np.linspace(1.98,-1.55,6),1.96),[.08,.25,.27,.28,.15,.05],jet,5)
    ball('Nostril',(s*7,faceY(7,113),113),(2.7,1.34,1.21),mouth,14)
# Mouth widened at both corners; the upper arcade follows the tooth row.
u=np.linspace(-1,1,52);x=20*u;z=129-4.64*u*u
net('Mouth',np.array([on(x,z+3.5*t*(1-u*u),1.67+.16*t) for t in np.linspace(-1,1,9)]),mouth,False)
for s in (-1,1):
    for j,(xx,w) in enumerate([(2.65,5.22),(7.35,4.18),(11.1,3.48),(14.13,2.58),(16.51,2.1)]):
        x0=s*xx;zz=127.75-2.6*(x0/18)**2
        box('Enamel',(x0,faceY(x0,zz)+2.45,zz),(w,2.25,5.4-.43*j),teeth,.83,s*.041*xx)
        if j<2:box('Enamel',(x0,faceY(x0,zz+3.6)+1.98,zz+3.23),(w,2.1,1.83),teeth,.5,s*.041*xx)
    net('Smile lip',np.array([on(x,z+s*(3.14+v*(3.28 if s==1 else 2.11))*(1-u*u),.49+(1-u*u)*(2.48+1.92*np.sin(pi*(.12+.88*v)))) for v in np.linspace(0,1,11)]),lip,False)
    a=np.linspace(0,1,21)
    tube('Moustache',on(s*(0.04+25*a),119+7.72*a*a,1.23+np.sin(pi*a)),2.73+1.26*np.sin(pi*a),hair,12)
    for j in range(38):
        v=np.linspace(0,1,9);u0=j/37
        xx=s*(1+19*u0+6*v+.4*np.sin(v*4))
        zz=116+6*u0*u0+v*(6+5*u0)+rng.normal(0,.62)
        tube('Whisker',on(xx,zz,5.3+rng.normal(0,.66)),.68-.56*v**3,jet if j%2 else shine,6)
def beard(u,t):
    lower=166-29*np.sin(u)**4
    high=138-34*np.sin(u)**2
    return np.stack([(38-9*t**3+2*np.sin(3*t))*np.sin(u),(64+5*np.sin(3*t)-9*t**3)*np.cos(u)-5,high+t*(lower-high)],-1)
u=np.linspace(-1.67,1.67,112)[None,:];v=np.linspace(0,1,23)[:,None]
net('Beard',beard(u,v),hair,False)
loft('Underchin',[(146,0,16,24,36),(155,0,20,20,31),(163,0,29,12,21)],hair)
for index,col in enumerate([jet,hair,shine]):
    n=[1630,1480,320][index];u=rng.uniform(-1.64,1.64,(n,1));t=rng.uniform(-.045,.91,(n,1))
    a=np.linspace(0,1,7)[None,:]
    p=beard(u+.03*np.sin(a*5+u*15),t+a*.163)
    p+=np.sin(a[:,:,None]*7+rng.uniform(0,2*pi,(n,1,3)))*.73+rng.normal(0,.42,(n,1,3))
    p[:,:,0]+=1.6*np.sin(u);p[:,:,1]+=1.54*np.cos(u)
    v=np.gradient(p,axis=1);v/=np.maximum(1e-8,np.linalg.norm(v,axis=2)[:,:,None])
    w=np.cross(v,[0,1,0]);b=np.cross(w,v)
    verts=p[:,:,None,:]+np.stack([w,b,-w,-b],2)*(.73-.34*a[:,:,None,None])
    mesh('Coils',verts,[(k+j,k+(j+1)%4,k+4+(j+1)%4,k+4+j) for k in range(0,n*28,4) if k%28!=24 for j in range(4)],col)
loft('Fade',[(64,0,-6,33,41),(82,0,-7,42,46),(102,0,-14,43,41),(123,0,-25,38,30),(143,0,-33,32,20),(149,0,-32,26,19)],hair)
# Ridged thermoplastic shell and shaped rain gutter.
a=np.arange(104)[None,:]*pi/52
def dome(t,a):
    return np.stack([46*np.cos(t)*np.cos(a),-4+57*np.cos(t)*np.sin(a),90-53*np.sin(t)-10*np.sin(a)*np.cos(t)],-1)
net('Shell',dome(np.linspace(0,1.56,41)[:,None],a),hard)
for k in (-1,0,1):
    theta=np.linspace(0,pi,60)
    q=np.linspace(-1,1,11)[:,None]
    x=k*14.5+q*(7 if k==0 else 2.06)
    rad=np.sqrt(1-(x/46)**2)+(.087 if k==0 else .052)*(1-q**6)
    net('Crown rib',np.stack([x+0*theta,-4+57*rad*np.cos(theta),90-53*rad*np.sin(theta)-10*np.cos(theta)],-1),hard,False)
t=np.linspace(0,1,12)[:,None]
b=np.maximum(0,np.sin(a))
p=np.stack([(45+5*t)*np.cos(a),-4+(56+5*t+21*t*b**4)*np.sin(a),91-11*np.sin(a)+6*t-10*t*b],-1)
o=net('Gutter',p,hard,False);o.modifiers.new('Thickness','SOLIDIFY').thickness=.0026
tube('Rim',np.vstack([p[-1],p[-1][0]]),1.35,hard)
for s in [-1,1]:
    box('Ratchet',(s*44,-6,85),(6,14,8),hard,1)
    box('Hard hat clip',(s*37,31,80),(7,8,8),hard,1,s*.8)
from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.918,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.918));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.943;aim(cam,.918)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF006B.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.421
    z=1.663 if name=='portrait' else .918
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)



















