"""RF003A, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF003A/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,880])*[.0021,-.0021,-.0021]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,880])*[.0021,-.0021,-.0021])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.0021
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.0021;mod.segments=3;mod.harden_normals=True;return o


cotton=mat('Chalk cotton','E3DFE5',.83);hem=mat('Shirt seam','ADABB7',.9)
pants=mat('Petrol canvas','293F4A',.86);piping=mat('Fold','162831',.8)
ivory=mat('Reflective','CBC5BE',.38,.27);web=mat('Harness','201F23',.72);rubber=mat('Carbon','131217')
strap=mat('Oxhide','302C2D',.52);grey=mat('Rubber midsole','776C65',.68)
gold=mat('Clip','A88854',.47,.54);steel=mat('Buckle','B8AA95',.37,.75)
red=mat('Rescue red','B83833',.72);aqua=mat('Emergency blue','076793',.52)
skin=mat('Bronze','C98554',.58);glove=mat('Nitrile','6E8DD5',.5);glovec=mat('Nitrile fold','526CBB',.57)
hair=mat('Dark chocolate','211916',.5);shiny=mat('Tousled highlights','45342D',.51)
eyes=mat('Walnut','3B2119',.28);lip=mat('Lip','9F5240',.55);water=mat('Sclera','E5DAD2');ink=mat('Eyewire','19151A',.34)
def panel(n,p,m,thick=.003):
    obj=mesh(n,p,[tuple(range(len(p)))],m)
    obj.modifiers.new('Depth','SOLIDIFY').thickness=thick
    mod=obj.modifiers.new('Edge','BEVEL');mod.width=thick*.25;mod.segments=3
def star(n,p,m,r,a):
    for i in range(3):
        b=i*pi/3
        coords=[(u*cos(b)-v*sin(b),u*sin(b)+v*cos(b)) for u,v in [(-r*.19,-r),(-r*.19,r),(r*.19,r),(r*.19,-r)]]
        panel(n,[np.array(p)+[x*cos(a)+.25*i*sin(a),-x*sin(a)+.25*i*cos(a),z] for x,z in coords],m,.0014)
def tailored(n,rows,side,m,seams,tilt=0):
    y=np.linspace(rows[0][0],rows[-1][0],81)
    x,d,r,f=interp(rows,y)[:,:,None]
    a=np.arange(64)[None,:]*pi/32;u=np.cos(a);v=np.sin(a)
    y=y[:,None]
    w=.61*np.sin(13*a+.044*y)+.7*np.cos(7*a-.021*y)
    for j,angle,h,k in seams:
        t=(y-j-angle*u+5*np.cos(3*a+.03*y))/h
        w+=k*(.62*np.exp(-(t+1.4)**2)-np.exp(-t*t))
    X=(r+w)*sp(u,.89)
    P=np.stack([(x+X)*(side or 1),d+(f+w)*sp(v,.89),y+tilt*X+.56*w],-1)
    o=net(n,P,m)
    if n=='Trouser':
        o.data.materials.append(ivory)
        for i in range(80):
            if 703<y[i,0]<730:
                for j in range(64):o.data.polygons[i*64+j].material_index=1
        tube('Outseam',P[:,1],.8,piping,6)
    if n=='Short sleeve':
        tube('Turnback',np.vstack([P[-6],P[-6,:1]]),.74,hem)
        tube('Armhole',P[:,5],.61,hem)
    return P
shirt=tailored('Oxford',[(163,0,0,36,37),(176,0,0,65,52),(197,0,1,97,59),(237,0,0,99,66),(277,0,0,88,64),(312,0,0,76,60),(332,0,0,79,59),(349,0,0,82,60),(364,0,0,67,53)],0,cotton,[(303,26,6,3),(322,-31,6,4),(341,15,5,4),(352,-5,4,4),(275,-28,5,2)])
loft('Rise',[(365,0,0,68,51),(418,0,-3,86,64),(459,0,-1,91,65),(478,0,0,48,44)],pants)
loft('Belt',[(354,0,0,76,60),(359,0,0,78,63),(380,0,0,79,64),(385,0,0,77,59)],web,.82)
box('Buckle',(3,67,371),(31,8,30),steel,3)
box('Inset',(3,72,371),(24,3,22),web,1)
box('Prong',(-5,74,371),(11,2,2),steel,.6)
for i in [14,18]:
    p=shirt[13:,i].copy();p[:,1]+=1
    tube('Placket',p,.52,hem)
for i in range(6):
    p=shirt[16+12*i,16]+[0,2,0]
    ball('Mother of pearl',p,(2.9,1.6,2.9),ivory,12)
    ball('Thread',p+[0,1.8,0],(.7,.6,.7),strap,8)
for s in [-1,1]:
    panel('Collar',[(s*x,d,y) for x,d,y in [(0,63,204),(21,49,158),(30,31,151),(47,54,195),(24,60,184)]],cotton)
    ball('Collar button',(s*39,56,184),(2,2,2),gold,10)
    box('Epaulette',(s*66,17,180),(52,22,5),pants,1).rotation_euler.y=s*.31
    ball('Shoulder pin',(s*48,24,173),(3,3,2),gold,10)
    box('Chest pocket',(s*47,61,258),(48,12,66),cotton,4,s*.3)
    box('Pocket tab',(s*48,68,238),(51,5,20),cotton,2,s*.3)
    tube('Box pleat',[(s*47,68,248),(s*47,68,287)],.6,hem)
    ball('Pocket button',(s*48,71,244),(2.8,1.8,2.8),gold,10)
    box('Keeper',(s*46,57,373),(14,14,39),pants,2,s*.38)
    tube('Back yoke',[(0,-61,202),(s*59,-50,204),(s*88,-29,212)],.9,hem)
box('ID bar',(-47,61,218),(34,5,9),gold,1,-.32)
box('Mic',(66,57,183),(33,23,34),web,6,.42)
for i in range(7):box('Speaker',(71,69,173+3*i),(25,2,1.65),strap,.8,.42)
t=np.linspace(0,1,320)
tube('Coiled cord',np.stack([70+4*t+2.8*np.sin(t*162),69-16*t+3*np.cos(t*162),197+158*t],1),1.85,rubber,6)
box('Radio',(77,39,367),(25,27,46),web,3,.84)
box('Utility case',(66,51,376),(14,19,31),ink,2,.57)
box('Medic pouch',(-91,29,423),(69,47,80),web,10,-.94)
box('Zip surround',(-100,39,423),(69,32,74),red,8,-.94)
box('Front pocket',(-109,45,428),(62,21,62),strap,7,-.94)
box('Red tape',(-118,53,408),(57,4,6),red,1,-.94)
star('Star of life',(-120,54,434),cotton,13,-.94)
tube('Retention',[(-71,44,395),(-80,39,374),(-86,38,382),(-91,39,406)],3,web)
for s in (-1,1):
    part='arm'
    tailored('Short sleeve',[(196,89,0,12,23),(209,92,0,20,31),(247,105,0,25,37),(287,116,0,30,38)],s,cotton,[(257,18,4,1.5)],-.37)
    for k,(r,col) in enumerate([(24,piping),(22,water),(20,aqua)]):
        a=np.arange(38)*pi/19
        cx=s*(114+k);cd=32+.4*k
        panel('EMS patch',[(cx+r*s*.63*cos(j),cd-r*.78*cos(j),228+r*sin(j)) for j in a],col,.0017)
    star('Patch embroidery',(s*119,35,228),water,15,s*.89)
    loft('Arm',[(264,s*110,0,23,28),(298,s*115,3,22,25),(317,s*124,1,21,23),(339,s*130,-2,23,24),(362,s*136,1,24,24),(392,s*149,8,19,19),(425,s*160,15,14,16),(446,s*161,18,14,16)],skin,1,.72)
    if s>0:
        loft('Watchband',[(417,157,14,17,18),(429,161,16,18,19)],web)
        ball('Watch',(173,26,423),(8,8,12),steel)
        ball('Dial',(176,28,423),(7,7,10),ink)
    part='hands'
    loft('Palm',[(428,159*s,16,15,17),(433,160*s,16,17,18),(442,160*s,17,15,17),(448,161*s,18,17,18),(455,161*s,18,15,19),(473,162*s,20,20,22),(489,163*s,20,15,21),(496,164*s,20,9,17)],glove,.94,.9)
    for i,(n,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[36,25,15,5,38],[33,37,34,29,26])):
        pts=[(s*(159+3*i+5*t-16*t*t),d-4*t,490+l*t) for t in np.linspace(0,1,9)]
        if i==4:pts=[(s*x,d,y) for x,d,y in [(151,29,466),(145,35,479),(140,38,491),(139,39,499)]]
        tube(n,pts,np.linspace(6.4,4.45,len(pts)),glove,12)
        ball(n,pts[-1],(4.5,4.6,4.7),glove,12)
    part='legs'
    tailored('Trouser',[(406,43,-3,39,51),(481,48,0,48,63),(542,55,0,49,58),(580,61,1,45,54),(609,63,5,39,46),(655,73,1,37,44),(687,80,-4,38,42),(729,83,-3,37,39),(751,87,0,36,39),(770,89,0,38,40),(789,90,0,32,35),(811,91,0,29,30)],s,pants,[(454,-22,7,4),(483,13,6,4),(592,-10,6,3),(656,24,8,3),(748,11,7,2),(767,-9,6,2),(784,4,5,2)],.035)
    box('Cargo pocket',(s*92,10,537),(25,80,93),pants,6,s*.24)
    box('Pouch lid',(s*95,10,498),(28,82,27),pants,4,s*.24)
    part='boots'
    a=np.arange(44)*pi/22
    for name,col,rows in [('Lug',rubber,[(879,28,30,68),(871,28,33,69)]),('Foam',grey,[(872,28,33,70),(862,28,33,70)]),('Trainer',strap,[(863,28,32,70),(852,28,32,68),(843,20,31,59),(825,6,29,42),(800,0,28,35)])]:
        net(name,np.array([np.stack([s*(94+w*sp(np.cos(a),.84)+.22*(d+l*np.sin(a))),d+l*np.sin(a),y+1.7*np.cos(a*5)],1) for y,d,w,l in rows]),col)
    for i in range(5):
        d,y=67-7*i,843-7*i
        for k in [-1,1]:
            tube('Lacing',[((94+k*15+.22*d)*s,d,y),((94+.22*d)*s,d+5,y-3),((94-k*15+.22*d)*s,d-6,y-7)],1.47,ivory)
part='head'
loft('Neck',[(103,0,-3,31,36),(132,0,-3,28,34),(158,0,-2,27,34),(182,0,3,30,36),(193,0,6,27,34)],skin)
profile=[(37,3,2,7),(45,23,-4,33),(60,35,-4,43),(79,38,-5,49),(91,38,-4,47),(104,38,-1,48),(116,34,1,48),(129,30,7,42),(137,23,15,35),(143,13,29,23),(146,3,35,10)]
def facial(x,z):
    x,z=np.broadcast_arrays(x,z);X=np.abs(x)
    r,c,d=interp(profile,z.ravel()).reshape(3,*x.shape)
    def g(xx,zz,w,h):return np.exp(-((X-xx)/w)**2-((z-zz)/h)**2)
    y=c+d*np.power(np.maximum(0,1-(x/r)**2),.419)
    return y+3.75*g(22,103,10,9)-5.25*g(16,91,12,7)+3.3*g(14,82,11,5)+7*g(0,96,5,15)+9*g(0,106,5,4)+4.5*g(6,108,4,3)-1.3*g(0,131,10,3)-1.4*g(9+.42*(z-110),115,1.7,7)+1.1*g(2,115,1.5,4)+2*g(0,136,10,4)
z=np.linspace(37,146,242);a=np.arange(308)[None,:]*2*pi/308-pi/2
r,c,d=interp(profile,z)[:,:,None];x=r*np.cos(a);h=z[:,None]+x*0
face=skin.copy();face.name='Complexion'
obj=net('Portrait',np.stack([x,np.where(np.sin(a)>0,facial(x,h),c+d*np.sin(a)),h],-1),face)
rng=np.random.default_rng(3001)
def g(x0,z0,w,height):return np.exp(-((abs(x)-x0)/w)**2-((h-z0)/height)**2)
base=np.array([.68,.33,.155])[None,None,:]*(1+.035*rng.normal(size=h.shape))[:,:,None]
base-=g(16,92,13,7)[:,:,None]*[.27,.18,.085]
base-=g(10,127,24,15)[:,:,None]*[.185,.055,.012]
base-=g(25,104,13,8)[:,:,None]*[.01,.055,.027]
base-=g(0,109,10,3)[:,:,None]*[.18,.14,.078]
base-=g(0,117,11,3)[:,:,None]*[.13,.067,.018]
base-=g(3,139,19,8)[:,:,None]*rng.uniform(0,.18,(*h.shape,1))*[1,.55,.2]
rgb=obj.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
rgb.data.foreach_set('color',np.c_[base.reshape(-1,3),np.ones(x.size)].astype('f').ravel())
node=face.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Complexion'
face.node_tree.links.new(node.outputs['Color'],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def line(x,z,r):return np.stack([x,facial(x,z)+r,z],-1)
for s in (-1,1):
    ball('Ear',(s*37,0,106),(6,8,14),skin)
    ball('Concha',(s*40,6,105),(3,3,7),lip)
    u=np.linspace(-1,1,50)
    x=s*(15.4+7.6*u);z=91.3-.68*u
    low=z+1.84*(1-u*u);top=z-2.61*(1-u*u)
    net('Sclera',np.array([line(x,top+(low-top)*t,.35+6*(1-u*u)*t*(1-t)) for t in np.linspace(0,1,11)]),water,False)
    for rad,mat0 in [(3.03,eyes),(1.93,ink)]:
        p=[]
        for t in np.linspace(-1,1,13):
            xx=rad*t
            dz=rad*np.sqrt(max(.001,1-t*t))
            yy=np.linspace(max(-2.3,-dz),min(1.79,dz),15)
            xx2=xx+0*yy
            p.append(line(s*(15.1+xx2),91.3+yy,2.13-.145*(yy**2+.36*xx**2)+.21*(rad<2)))
        net('Iris',np.array(p),mat0,False)
    ball('Catchlight',(s*15-1,facial(s*15-1,90)+2.24,90),(.48,.36,.47),water,8)
    tube('Lashes',line(x,top,1.08),.55-.32*u*u,hair)
    tube('Fold',line(x,top-1.6,.22),.27-.13*u*u,lip)
    tube('Lid',line(x,low+.34,.35),.65-.4*u*u,skin)
    x=s*(16+11*u);z=81.2+1.85*u*u
    tube('Brow',line(x,z,.62),1.65-u*u-.47*u,hair)
    for j in range(23):
        i=2*j
        tube('Strand',line(x[i:i+4],z[i:i+4]+np.linspace(1,-1.6,4),1.26),[.24,.24,.17,.04],hair,4)
    ball('Nostril',(s*5.3,facial(5.3,109),109),(1.65,.84,.95),eyes,14)
    # Separate round frames, nose rests, temples and bridge.
    a=np.linspace(0,2*pi,70)
    tube('Panto rim',np.stack([s*(17.5+13.6*np.cos(a)),52.7-2.6*np.cos(a),93+11.3*np.sin(a)],1),.99,ink)
    tube('Temple',[(s*30,50,88),(s*36,45,87),(s*39,14,91),(s*38,-5,94),(s*36,-12,100)],1.31,ink)
    ball('Nose pad',(s*5.5,51,95),(1,3,2),grey)
tube('Keyhole bridge',[(-5,55,91),(-3,56,89),(0,56.4,88.4),(3,56,89),(5,55,91)],1.21,ink)
x=np.linspace(-13,13,44);z=122-.48*np.cos(.41*x)+.2*x*x/169
for s in [-1,1]:
    net('Lips',np.array([line(x,z+s*(1-(x/13)**2)*t*(2.94-.54*np.cos(x*.74)),.38+(1-(x/13)**2)*(.81+1.14*np.sin(pi*t))) for t in np.linspace(0,1,10)]),lip,False)
tube('Mouth',line(x,z,.56+.91*(1-(x/13)**2)),.43-.2*(x/13)**2,eyes)
# Indexed, swept locks with a high, asymmetric wave over the right temple.
ball('Undercut',(0,-12,67),(41,43,30),hair,36)
ball('Crown',(-6,-3,54),(40,42,20),hair,32)
for i in range(102):
    t=np.linspace(0,1,19)
    if i<68:
        j=i/67;b=j*1.97
        ctrl=[(0,17-14*j,17-30*j,59+14*j),(.23,-2-10*j,34-28*j,32+13*j),(.45,-18-7*j,42-39*j,39+23*j),(.68,-24-16*j,44-45*j,64+9*j),(.87,-44-8*j,33-42*j,75+18*j),(1,-50+8*j,19-34*j,69+31*j)]
    else:
        j=(i-68)/33
        ctrl=[(0,9,11-31*j,62+5*j),(.26,22,29-29*j,49+9*j),(.51,36,24-30*j,55+8*j),(.78,43,16-34*j,72+8*j),(1,39,4-32*j,89+7*j)]
    p=interp(ctrl,t).T+rng.normal(size=3)*3.4+np.sin(10*t[:,None]+i)*1.9
    radius=.26+3.8*(1-t**3)*np.clip(t*6,0,1)
    tube('Pomade',p,radius,hair,8)
    for f in [.32,.82,1.3]:
        offset=np.array([0,sin(f),-cos(f)])
        tube('Strand',p+radius[:,None]*offset*1.07,.04+.32*(1-t),shiny if rng.random()<.5 else hair,5)
from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.898,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.898));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.91;aim(cam,.898)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF003A.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.376
    z=1.63 if name=='portrait' else .898
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)








