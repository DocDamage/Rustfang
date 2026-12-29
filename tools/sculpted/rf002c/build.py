"""RF002C, sculpt coordinates in millimetres, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF002C/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata((np.array(p).reshape(-1,3)*[.001,-.001,.001]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=np.array(p)*[.001,-.001,.001])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.001
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.001;mod.segments=3;mod.harden_normals=True

cloth=mat('Nomex','252838',.87);welt=mat('Bound edges','181A24',.88)
strip=mat('Lime','EBDF23',.53);silver=mat('Reflective','C7C4AF',.38,.32)
suede=mat('Knees','413A35',.85);skin=mat('Warm tan','D99065',.54)
rubber=mat('Rubber','141317',.81);leather=mat('Oilgrain','242025',.51)
stud=mat('Rivets','AB895B',.44,.54);steel=mat('Plate','AEA695',.31,.68)
black=mat('Grille','121017',.44);shell=mat('Fire yellow','FFBC09',.32)
for fabric,freq,tint in [(cloth,57,'494443'),(shell,104,'96632A'),(suede,11,'746053'),(leather,19,'6A5441'),(strip,32,'918B46')]:
    nt=fabric.node_tree;bs=nt.nodes.get('Principled BSDF')
    coord=nt.nodes.new('ShaderNodeTexCoord')
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=freq;noise.inputs['Detail'].default_value=7
    ramp=nt.nodes.new('ShaderNodeValToRGB');a,b=ramp.color_ramp.elements
    a.position=.38;a.color=(*[i*.74 for i in fabric.diffuse_color[:3]],1)
    b.position=.69;b.color=(*[(i/255)**2.2 for i in bytes.fromhex(tint)],1)
    ramp.color_ramp.elements.new(.573).color=fabric.diffuse_color
    nt.links.new(coord.outputs['Object'],noise.inputs['Vector']);nt.links.new(noise.outputs['Fac'],ramp.inputs['Fac'])
    nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00057
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
def tailor(name,rows,side,bands,creases,pockets=[]):
    z=np.unique(np.r_[np.linspace(rows[0][0],rows[-1][0],69),[b+h for b in bands for h in (-37,-14,14,37)]])
    x,d,r,f=interp(rows,z)[:,:,None]
    a=np.arange(64)[None,:]*2*pi/64;u=np.sin(a);v=np.cos(a)
    h=z[:,None];w=2*np.sin(9*a+.024*h)+1.8*np.sin(13*a-.033*h)
    for p,q,k in creases:
        e=(h-p+q*v+11*np.sin(3*a+h*.02))/k
        w+=8*(.68*np.exp(-(e+1.33)**2)-np.exp(-e*e))
    X=(r+w)*sp(v,.86);D=d+(f+w)*sp(u,.86)
    for bottom,top,lo,hi in pockets:
        t=np.clip(np.minimum((h-bottom)/6,(top-h)/6),0,1)
        bump=np.minimum((abs(X)-lo)/4,(hi-abs(X))/4)
        D+=(u>0)*np.clip(bump,0,1)*t*(9+8*(h>top-47))
    if side==0:D+=(u>0)*(abs(X)<44)*9
    tilt=0 if not side else (.32 if name=='Sleeve' else .095)
    Z=h+tilt*X+2*np.sin(4*a+h*.01)
    p=np.stack([(x+X)*(side or 1),D,Z],axis=2)
    o=net(name,p,cloth)
    for m in (strip,silver,suede,welt):o.data.materials.append(m)
    for i in range(len(z)-1):
        level=.5*(z[i]+z[i+1])
        delta=min(abs(level-b) for b in bands)
        idx=2 if delta<14 else 1 if delta<37 else 4 if i<2 else 0
        for j in range(64):
            knee=name=='Leg' and u[0,j]>.4 and (abs(X[i,j])/75)**5+(abs(level-489)/129)**5<1
            o.data.polygons[i*64+j].material_index=3 if knee else idx
    def trim(k,lo,hi):
        path=p[(z>=lo)&(z<=hi),k].copy();path[:,1]+=2
        tube(name+' stitch',path,1.7,welt,5)
    if side:trim(2,z[0],z[-1])
    else:
        for k in [14,18]:trim(k,z[0],1429)
        for b,t,l,r in pockets:
            for s in [1,-1]:
                indices=np.where((abs(X[21])>=l-3)&(abs(X[21])<=r+3)&(u[0]>0)&(s*v[0]>0))[0]
                for k in [indices[0],indices[-1]]:trim(k,b,t)
                for h0 in [b,t,t-49]:
                    a0=p[np.argmin(abs(z-h0)),indices].copy();a0[:,1]+=2
                    tube('Pocket flap',a0,2.5,welt)
                    if h0==t-49:ball('Snap',a0[len(a0)//2]+[0,4,8],(6,4,6),stud,10)
    return p
part='uniform'
coat=tailor('Coat',[(840,0,0,229,160),(883,0,0,225,163),(968,0,-2,215,157),(1063,0,0,195,151),(1124,0,2,181,139),(1201,0,1,184,144),(1306,0,0,198,151),(1393,0,0,215,149),(1458,0,-2,222,129),(1493,0,-5,176,106),(1543,0,-8,71,75)],0,[905,1241],[(1111,-47,12),(1086,32,13),(1340,69,9)],[(874,1101,68,209),(1142,1381,56,181)])
loft('Seat',[(766,0,-3,130,100),(817,0,-4,181,129),(907,0,0,196,140)],cloth)
loft('Undershirt',[(1414,0,0,100,145),(1479,0,1,94,105),(1509,0,0,79,84)],black)
for s in [-1,1]:
    part='uniform'
    a=np.linspace(-1.4,1.43,37);t=np.linspace(0,1,9)[:,None]
    p=np.stack([s*((118+13*t)*np.cos(a)+22*(1-t)),(107+16*t)*np.sin(a)+31*(1-t),1421+133*t+27*np.cos(a)-92*np.clip(np.sin(a),0,1)**6],-1)
    o=net('Standing lapel',p,cloth,False);o.modifiers.new('Interfacing','SOLIDIFY').thickness=.009
    tube('Binding',p[-1],5,welt)
    tube('Lapels',[(s*18,146,1438),(s*60,150,1482),(s*86,115,1528)],7,welt)
    part='arm'
    tailor('Sleeve',[(909,322,38,61,72),(943,317,34,65,76),(1043,294,21,69,84),(1100,285,5,75,86),(1141,274,0,73,81),(1208,259,0,79,93),(1307,230,0,82,95),(1380,210,0,78,95),(1440,194,-2,59,72),(1468,188,0,22,49)],s,[995,1249],[(1056,-27,11),(1115,29,13),(1158,-32,12),(1189,30,13)])
    loft('Inner cuff',[(884,s*321,38,48,53),(934,s*317,33,51,51)],welt)
    part='legs'
    tailor('Leg',[(164,184,0,92,108),(227,180,0,94,110),(339,172,-10,97,110),(435,157,-4,96,104),(518,145,13,93,106),(579,134,5,92,111),(659,129,-2,111,127),(769,114,-2,115,137),(890,99,-3,106,133)],s,[282],[(194,-28,12),(370,38,10),(456,-43,14),(533,38,13),(608,-41,11),(765,55,12)])
    box('Thigh pocket',(s*219,15,688),(56,164,173),cloth,19,s*.28)
    box('Thigh flap',(s*228,24,775),(55,180,53),cloth,7,s*.28)
    part='boots'
    for name,m,rows in [('Sole',rubber,[(1,63,67,146),(22,64,76,152),(38,64,76,152)]),('Laced upper',leather,[(37,64,77,153),(64,65,75,149),(83,63,73,142),(96,46,69,120),(125,10,65,87),(165,0,71,81),(201,0,74,80)])]:
        a=np.arange(44)*2*pi/44
        net(name,np.array([np.stack([s*(181+w*sp(np.cos(a),.82)+.17*(d+l*np.sin(a))),d+l*sp(np.sin(a),.78),z+0*a],-1) for z,d,w,l in rows]),m)
    for j in range(7):box('Tread',((187+j*6)*s,-55+38*j,6),(122,22,12),rubber,2,.17*s)
    for j in range(4):
        d,z=[(147,101),(112,118),(95,137),(84,155)][j]
        for h in [-1,1]:
            pt=((181+d*.17+h*37)*s,d,z)
            ball('Grommet',pt,(6,5,6),stud,10)
            tube('Lace',[pt,((181+d*.17)*s,d+10,z+4),((181+d*.17-h*37)*s,d-6,z+10)],3,black)
    part='hands'
    loft('Palm',[(810,s*321,45,19,34),(834,s*323,46,29,45),(866,s*322,42,34,46),(924,s*318,38,37,43)],skin)
    for i,(n,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[80,57,36,15,81],[75,85,77,61,68])):
        p=[(s*(314+i*7+19*t-36*t*t),d-5*t,833-l*t) for t in np.linspace(0,1,9)]
        if i==4:p=[(s*x,d,z) for x,d,z in [(307,59,881),(295,80,857),(284,93,832),(282,96,810),(284,97,801)]]
        tube(n,p,np.linspace(13,8,len(p)),skin,12)
        ball(n,p[-1],(8,8,8),skin,12)
part='uniform'
box('Rank',(-116,148,1391),(57,9,13),stud,2,-.36)
box('Transceiver',(134,151,1425),(54,47,69),rubber,9,.31)
for j in range(7):box('Speaker',(142,174,1448-j*7),(38,5,3),suede,1,.31)
t=np.linspace(0,1,340)
tube('Coiled mic lead',np.stack([138+31*t+5*np.sin(t*158),169-50*t+6*np.cos(t*158),1393-206*t],1),3,black,6)
part='head'
loft('Throat',[(1434,0,0,72,79),(1516,0,-1,62,76),(1581,0,-4,61,72),(1653,0,-9,71,74)],skin)
hair=mat('Black hair','1A1517',.48);glint=mat('Chestnut','302423',.49)
lip=mat('Lip','AA5D4D');cut=mat('Crease','502622');white=mat('Ivory','F4E6D2')
iris=mat('Umber','4C2F21',.31);fleck=mat('Glint','FFFFFF',.25)
face=[(1581,5,81,16),(1585,24,62,49),(1597,43,40,74),(1620,63,17,93),(1646,73,8,101),(1672,78,0,106),(1705,80,-6,101),(1732,81,-7,105),(1768,82,-9,99),(1813,63,-8,77),(1832,5,-7,12)]
def front(x,h):
    x,h=np.broadcast_arrays(x,h);x=abs(x)
    r,c,d=interp(face,h.ravel()).reshape(3,*x.shape)
    def g(a,b,j,k):return np.exp(-((x-a)/j)**2-((h-b)/k)**2)
    return c+d*np.maximum(0,1-(x/r)**2)**.43+9*g(46,1679,26,18)-9*g(36,1704,24,13)+6*g(38,1722,24,9)+14*g(1,1696,10,32)+19*g(1,1665,10.5,13)+11*g(13,1660,9,6)+3*g(5,1644,5,9)-3*g(5,1616,19,5)-2*g(29,1639,5,10)
z=np.linspace(1581,1832,147);a=np.arange(152)[None,:]*pi/76
r,c,d=interp(face,z)[:,:,None];x=r*np.cos(a);h=z[:,None]+0*x
net('Cheekbones',np.stack([x,np.where(np.sin(a)>0,front(x,h),c+d*np.sin(a)),h],-1),skin)
def line(x,z,t):return np.stack([x,front(x,z)+t,z],-1)
rng=np.random.default_rng(17)
for s in [-1,1]:
    ball('Ear',(78*s,0,1665),(15,15,28),skin)
    ball('Concha',(82*s,12,1666),(8,3,14),lip,14)
    a=np.linspace(-1,1,36)
    x=s*(34+16*a);z=1705+1.23*a
    top=z+5.5*(1-a*a);base=z-4.25*(1-a*a)
    net('Sclera',np.array([line(x,base+(top-base)*v,.6+12*v*(1-v)*(1-a*a)) for v in np.linspace(0,1,10)]),white,False)
    for n,rad,m in [('Iris',6.4,iris),('Pupil',4.1,black)]:
        coords=[]
        for v in np.linspace(-1,1,14):
            j=np.linspace(-1,1,17)*np.sqrt(max(.001,1-v*v))*rad
            xx=s*(33+j)
            zz=1705+v*rad
            coords.append(line(xx,zz+0*xx,4.1-.045*(j*j+(v*rad)**2)+(rad<5)))
        net(n,np.array(coords),m,False)
    ball('Spec',(s*33-1.7,front(s*33-1.7,1707)+5.4,1707),(.9,.6,.86),fleck,10)
    tube('Upper lid',line(x,top+1.5,.95),2.1-a*a,skin)
    tube('Lash',line(x,top,1.9),1.18-.8*a*a,hair)
    tube('Under eye',line(x,base-1,.35),1.5-.8*a*a,skin)
    tube('Brows',line(s*(36+24*a),1720+5*(1-a*a)+1.4*a,1),3.6-1.8*a*a-.9*a,hair)
    ball('Naris',(s*10,front(10,1658),1658),(3.4,1.3,1.7),cut,12)
u=np.linspace(-1,1,44);x=27*u;z=1634-2.4*u*u-.8*np.cos(u*6)
for s in [-1,1]:
    net('Lip',np.array([line(x,z+t*s*(1-u*u)*(5.3-1.2*np.cos(7*u)),.3+(1.9+2*np.sin(t*pi))*(1-u*u)) for t in np.linspace(0,1,12)]),lip,False)
tube('Mouth',line(x,z,1+2*(1-u*u)),.87-.4*u*u,cut)
for i,a in enumerate(np.linspace(0,2*pi,114,endpoint=False)):
    t=np.linspace(0,1,16)
    e=a+(.11+.02*rng.random())*np.sin(t*7+3*a)+rng.uniform(-.11,.11)*t
    zz=1796-t*(rng.uniform(56,79)+126*max(0,.69-np.sin(a))**.6)
    R=73+26*np.sin(t*2.85)+4*np.cos(11*t+a)
    p=np.stack([R*np.cos(e),-5+(R+21)*np.sin(e),zz],1)
    tube('Tousled',p,2+10.4*(1-t**3),hair,8)
    tube('Strand',p+np.stack([11*np.cos(e),11*np.sin(e),np.zeros_like(t)],1),.28+1.1*np.sin(t*pi),glint,5)
# Bullard-style turned brim rises above the eyes and drops down over the nape.
a=np.arange(96)[None,:]*pi/48;v=np.linspace(0,1,11)[:,None]
p=np.stack([(99+53*v)*np.cos(a),-9+(124+54*v)*np.sin(a),1730+47*np.sin(a)+v*(31*np.sin(a)-16)],-1)
o=net('Brim',p,shell,False);o.modifiers.new('Rim','SOLIDIFY').thickness=.007
tube('Rubber edge',np.vstack([p[-1],p[-1,0]]),4,black)
def dome(t,a):
    return np.stack([114*np.cos(t)*np.cos(a),-7+137*np.cos(t)*np.sin(a),1723+147*np.sin(t)+48*np.sin(a)*np.cos(t)],-1)
t=np.linspace(0,1.56,35)[:,None]
net('Helmet',dome(t,a),shell)
net('Strap',dome(np.linspace(.065,.157,5)[:,None],a)*[1.017,1.017,1],leather,False)
for s in (-1,1):
    A=np.linspace(-.62,.67,26)[None,:]+(pi if s<0 else 0)
    net('Helmet tape',dome(np.linspace(.173,.405,6)[:,None],A)*[1.012,1.012,1],silver,False)
    for a0 in [1.57+s*.89,-1.57+s*.82]:
        tube('Press ridge',dome(t[:,0],a0),2.6,shell)
tube('Crown',dome(np.linspace(.12,3.12,40),1.57),12,shell,14)
for k,(rad,m) in enumerate([(38,black),(34,steel),(31,suede),(28,silver)]):
    pts=[(rad*u,139+2*k,1831+rad*v) for u,v in [(0,.88),(.95,.48),(.78,-.66),(-.78,-.66),(-.95,.48)]]
    o=mesh('Front shield',pts,[tuple(range(5))],m);o.modifiers.new('Cast','SOLIDIFY').thickness=.003
tube('Insignia',[(0,149,1811),(0,149,1850)],2.1,steel)
from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.944,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.944));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=2.01;aim(cam,.944)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF002C.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.469
    z=1.696 if name=='portrait' else .944
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)





