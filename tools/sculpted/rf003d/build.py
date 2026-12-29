"""RF003D, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF003D/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,872])*[.00203,-.00203,-.00203]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,872])*[.00203,-.00203,-.00203])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00203
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00203;mod.segments=3;mod.harden_normals=True;return o



teal=mat('Sea glass twill','106071',.72);bind=mat('Storm seam','0D3642',.74);stripe=mat('Retroreflector','D5D2CE',.48,.18)
polo=mat('Indigo','242940',.77);navy=mat('Heavy serge','212538',.88);edging=mat('Bound edges','141625',.77)
gold=mat('14k hoops','E7AE4D',.28,.77);snap=mat('Bronze snaps','B58B59',.37,.52);steel=mat('Dull steel','A19484',.44,.51)
rubber=mat('Carbon rubber','171514',.81);shoe=mat('Burnished leather','2B2626',.48);grey=mat('EVA','5B5351',.76)
star=mat('Star blue','263C89',.57);snow=mat('White field','ECE6E1',.57)
glove=mat('Cornflower','6387DE',.5);skin=mat('Sun bronze','B06B46',.53)
hair=mat('Coffee black','20191E',.5);light=mat('Silvered','493B3F',.59);jet=mat('Jet','140F12',.48)
for m in (teal,navy,polo,shoe,glove):
    nt=m.node_tree
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=318;noise.inputs['Detail'].default_value=3.5
    pos=nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(pos.outputs['Object'],noise.inputs['Vector'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00043;bump.inputs['Strength'].default_value=.27
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'],nt.nodes.get('Principled BSDF').inputs['Normal'])
def patch(n,v,m,depth=.002):
    o=mesh(n,v,[tuple(range(len(v)))],m)
    o.modifiers.new('Cloth weight','SOLIDIFY').thickness=depth
    b=o.modifiers.new('Pressed seam','BEVEL');b.width=.0007;b.segments=2
def turn(p,s):return np.array(p)*[s,1,1]
def fillet(t,angle,rows):
    w=.56*np.sin(11*angle+.044*t)+.39*np.cos(19*angle-.024*t)+.45*np.sin(7*angle+.099*t)
    for y,grad,phase,size,amplitude in rows:
        e=(t-y+grad*np.cos(angle+phase)+3*np.sin(3*angle+t*.044))/size
        w+=amplitude*(np.exp(-(e+1.24)**2)*.57-np.exp(-e*e))
    return w
def cylinder(n,tab,s,folds,col,band,slope):
    y=np.unique(np.r_[np.linspace(tab[0][0],tab[-1][0],103),band])
    x,d,r,f=interp(tab,y)[:,:,None];a=np.arange(64)[None,:]*pi/32
    t=y[:,None]
    wrinkle=fillet(t,a,folds)
    X=(r+wrinkle)*sp(np.cos(a),.93)
    P=np.stack([(x+X)*s,d+(f+wrinkle)*sp(np.sin(a),.93),t+X*slope+.54*wrinkle],-1)
    o=net(n,P,col);o.data.materials.append(stripe)
    for i in range(len(y)-1):
        if band[0]<=y[i]<band[1]:
            for j in range(64):o.data.polygons[64*i+j].material_index=1
    for k in band:
        row=P[np.argmin(abs(y-k))]
        tube('Tape edge',np.vstack([row,row[0]]),.52,edging,5)
    tube('Inseam',P[:,2],.74,bind if col==teal else edging,6)
    return P
loft('Polo',[(165,0,-2,31,31),(191,0,1,64,50),(224,0,4,80,64),(263,0,8,84,73),(294,0,6,78,64),(333,0,1,77,61),(370,0,0,79,61)],polo,.89,1.2)
loft('Waist',[(357,0,0,78,59),(402,0,-3,97,66),(437,0,-3,98,64),(463,0,-3,96,64),(477,0,0,50,45)],navy,.88,1.15)
loft('Belt',[(357,0,0,79,62),(361,0,0,80,63),(382,0,0,85,63),(388,0,0,84,63)],rubber,.87)
box('Clasp',(0,66,372),(27,7,26),steel,2)
box('Clasp opening',(0,70,372),(21,3,19),shoe,1)
box('Belt pin',(-5,73,372),(12,3,2),steel,.9)
box('Placket',(0,71,223),(13,4,28),polo,2)
ball('Shirt button',(0,74,222),(2,1,2),snap)
for s in [-1,1]:
    patch('Polo point',turn([(3,68,213),(21,41,166),(38,48,200),(19,60,191)],s),polo)
    tab=[(158,38,-4,31,24),(177,69,0,54,34),(197,98,0,66,39),(222,105,1,72,31),(250,100,6,80,23),(278,96,8,83,22),(305,93,4,74,22),(331,94,1,69,23),(350,100,0,73,24),(378,108,-2,75,26),(413,115,-4,77,28),(428,116,-4,80,29),(438,114,-4,83,29)]
    y=np.unique(np.r_[np.linspace(158,438,131),303,329,405,426,186])
    r,d,f,g=interp(tab,y)[:,:,None];t=y[:,None]
    u=np.linspace(0,1,73)[None,:];a=np.arccos(np.clip(g/r,0,.98))*(1-u)-pi/2*u
    w=fillet(t,a,[(210,18,.8,6,1.8),(287,34,.2,7,2.7),(335,-19,.7,4,3.1),(352,23,.3,5,2.7),(405,-26,-.8,6,2)])
    X=(r+w)*np.cos(a);Z=d+(f+w)*np.sin(a)
    X+=.42*np.sin(55*a)*np.clip((t-422)/6,0,1)
    data=np.stack([s*X,Z,t+.44*w],-1)
    coat=net('Field jacket',data,teal,False)
    coat.modifiers.new('Lining','SOLIDIFY').thickness=.0032
    coat.data.materials.append(stripe)
    for i in range(len(y)-1):
        for j in range(72):
            if 303<=y[i]<329 or j>=38 and 405<=y[i]<426 or 173<=y[i]<303 and 51<=j<=56:
                coat.data.polygons[i*72+j].material_index=1
    tube('Zipper tape',data[:,0],2.55,bind)
    tube('Teeth',data[12:,0]+[0,1.6,0],.85,steel)
    tube('Raglan',data[18:,7],.79,bind)
    tube('Hem',data[-1],1.4,bind)
    box('Epaulette',(s*78,13,182),(46,21,5),teal,2).rotation_euler.y=s*.34
    patch('Wind collar',turn([(22,82,254),(41,78,214),(87,59,204),(61,54,180),(36,20,156),(29,22,173)],s),teal)
    tube('Facing',turn([(22,83,254),(39,81,215),(79,61,191),(39,46,183)],s),1.25,bind)
    ball('Collar snap',(s*72,66,201),(2.8,1.5,2.7),snap,12)
    for top,bottom,left,right in [(232,300,44,86),(341,421,51,108)]:
        idx=np.where((y>=top)&(y<=bottom))[0]
        patchdata=[]
        for i in idx:
            sel=np.arange(32)
            pts=data[i,sel]
            idx2=np.argsort(abs(pts[:,0]))
            xx=np.linspace(left,min(right,r[i,0]*.963),21)
            dd=np.interp(xx,abs(pts[idx2,0]),pts[idx2,1])+5+6*(y[i]<top+20)
            patchdata.append(np.stack([s*xx,dd,y[i]+np.zeros_like(xx)],1))
        v=np.array(patchdata)
        p=net('Bellow',v,teal,False);p.modifiers.new('Pocket lining','SOLIDIFY').thickness=.006
        for row in [v[0],v[-1],v[abs(y[idx]-top-18).argmin()],v[:,0],v[:,-1]]:tube('Pocket binding',row,.83,bind,6)
        ball('Snap',v[abs(y[idx]-top-13).argmin(),10]+[0,1,0],(2.5,2,2.5),snap,12)
    part='arm'
    cylinder('Sleeve',[(198,93,0,10,18),(220,100,0,23,32),(254,108,2,29,38),(303,120,0,32,36),(328,128,0,34,34),(354,135,4,33,33),(391,148,13,34,36),(416,153,18,30,31),(427,154,19,25,27)],s,[(277,-22,.1,6,3.5),(319,20,.5,5,4),(341,-13,.4,4,3.6),(390,11,.3,4,5),(413,-12,0,5,4)],teal,(357,382),-.34)
    loft('Ribbed cuff',[(416,s*154,18,22,22),(422,s*155,19,23,23),(443,s*159,21,20,20)],bind,.86,1.25)
    def pin(u,v,l):return (s*(129+.51*u+.29*v+l*.83),31-.8*u+l*.57,245+.94*v-.14*u)
    for j,(sz,color) in enumerate([(28,star),(25,snow)]):
        patch('Emergency crest',[pin(sz*cos(t),sz*sin(t),j*2) for t in np.arange(48)*pi/24],color)
    for j in range(3):
        a=j*pi/3
        patch('EMS', [pin(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),4+j) for u,v in [(-4,-21),(-4,21),(4,21),(4,-21)]],star)
    part='hands'
    loft('Palm',[(434,158*s,21,16,17),(446,160*s,21,17,19),(450,160*s,22,16,19),(456,161*s,23,17,19),(473,162*s,23,20,22),(486,162*s,21,19,22),(496,161*s,20,11,18)],glove,.93,1.23)
    for i,(name,d,l) in enumerate(zip(['index','middle','ring','little','thumb'],[36,25,14,4,36],[36,40,38,31,28])):
        path=[(s*(158+i*3.2+7*t-21*t*t),d+3*t,490+l*t) for t in np.linspace(0,1,12)]
        if i==4:path=[(s*x,y,h) for x,y,h in [(154,28,464),(146,35,474),(141,39,487),(139,40,501)]]
        tube(name,path,np.linspace(6.42,4.25,len(path)),glove,14)
        ball(name,path[-1],(4.4,4.4,4.5),glove,12)
    part='legs'
    cylinder('Trousers',[(424,48,-3,46,50),(479,54,-3,58,66),(536,61,0,57,61),(588,65,3,54,55),(629,72,4,50,53),(676,81,-1,49,50),(710,85,0,46,46),(745,89,1,44,43),(766,91,0,39,42),(796,92,0,31,37)],s,[(466,13,.4,7,3.5),(553,-18,.6,6,2),(615,15,-.7,11,3),(645,-12,.3,7,2),(733,-7,-.2,6,3),(761,14,.5,5,4)],navy,(686,716),-.083)
    box('Cargo gusset',(s*105,17,527),(37,83,103),navy,8,s*.26)
    box('Lid',(s*106,23,490),(39,84,31),edging,4,s*.26)
    ball('Press stud',(s*103,66,496),(2,2,2),snap,10)
    part='boots'
    for label,m,rows in [('Tread',rubber,[(871,23,31,65),(861,23,33,69)]),('Cushion',grey,[(862,23,33,69),(855,23,32,68)]),('Vamp',shoe,[(856,23,31,68),(846,23,31,67),(835,15,30,56),(819,3,28,41),(784,-1,28,35)])]:
        a=np.arange(52)*pi/26
        net(label,np.array([np.stack([s*(91+.23*(d+l*np.sin(a))+r*sp(np.cos(a),.88)),d+l*sp(np.sin(a),.8),h+1.25*np.cos(5*a)],1) for h,d,r,l in rows]),m)
    for i in range(6):
        d=68-6*i;h=835-i*6
        for j in [-1,1]:
            p=((91+.23*d+15*j)*s,d,h)
            ball('Brass eye',p,(2.8,2.8,2.8),snap,10)
            tube('Laces',[p,((91+.23*d)*s,d+4,h-2),((90+.23*d-15*j)*s,d-6,h-6)],1.32,stripe)
    part='uniform'
part='head'
loft('Neck',[(115,0,0,33,36),(148,0,-2,28,30),(180,0,-1,31,42),(200,0,7,20,44),(210,0,16,4,30)],skin)
wine=mat('Lip tint','9B4C3F',.5);shadow=mat('Crease','713825');iris=mat('Umber','47291D',.3)
profile=[(35,2,-4,13),(48,26,-4,37),(68,36,-4,46),(84,37,-3,47),(94,37,-3,46),(105,38,-1,47),(120,35,3,45),(136,30,9,40),(145,23,14,38),(150,14,23,30),(154,3,32,11)]
def depth(x,h):
    x,h=np.broadcast_arrays(x,h)
    r,c,f=interp(profile,h.flatten()).reshape(3,*h.shape)
    X=abs(x)
    def g(a,b,w,v):return np.exp(-((X-a)/w)**2-((h-b)/v)**2)
    return c+f*np.maximum(0,1-(x/r)**2)**.438+4*g(23,104,11,10)-5.3*g(17,92,11,8)+3.7*g(14,82,11,4)+6*g(1,96,5,13)+10*g(0,106,5,5)+6*g(7,109,3.6,3)-1.47*g(2,134,9,3)+1.7*g(2,118,2,5)+1.7*g(10,120,7,7)-2.4*g(9+.65*(h-110),117,2,9)+1.55*g(18,98,8,2)-1.1*g(20,101,8,1.4)-1.33*g(17,130,2,5)
h=np.linspace(35,154,242)
r,c,f=interp(profile,h)[:,:,None];a=np.arange(308)[None,:]*pi/154-pi/2
x=r*np.cos(a);z=h[:,None]+0*x;X=abs(x)
face=skin.copy();face.name='Dermis'
o=net('Portrait',np.stack([x,np.where(np.sin(a)>0,depth(x,z),c+f*np.sin(a)),z],-1),face)
rng=np.random.default_rng(723)
def stain(xx,zz,w,h):return np.exp(-((X-xx)/w)**2-((z-zz)/h)**2)[:,:,None]
rgb=np.array([.51,.199,.092])*(1+rng.normal(0,.055,(*x.shape,1)))
rgb-=stain(18,92,13,8)*[.28,.124,.06]+stain(22,109,12,8)*[.01,.042,.019]+stain(0,110,8,3)*[.16,.073,.03]
rgb-=stain(8+.65*(z-110),117,2.3,8)*[.12,.057,.025]+stain(18,101,8,1.6)*[.092,.042,.02]
rgb-=stain(2,79,1.1,6)*[.06,.03,.01]+stain(12,71,15,.6)*[.048,.021,.01]
rgb+=stain(0,106,2,2)*[.24,.12,.065]+stain(20,106,10,4)*[.07,.03,.01]
attr=o.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',np.c_[np.maximum(.001,rgb.reshape(-1,3)),np.ones(x.size)].astype('f').ravel())
n=face.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Complexion'
face.node_tree.links.new(n.outputs['Color'],face.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def surface(x,z,d):return np.stack([x,depth(x,z)+d,z],-1)
for s in (-1,1):
    ball('Pinna',(s*38,0,110),(6.2,7.4,16),skin)
    ball('Ear inset',(s*39,5.8,110),(3,3,8),shadow)
    a=np.linspace(0,2*pi,65)
    tube('Hoop',np.stack([s*(38+5.45*np.sin(a)),11+6.7*np.sin(a),136+9.7*np.cos(a)],-1),1.09,gold,10)
    ball('Stud',(38*s,9,125),(2.05,2,2.05),gold)
    u=np.linspace(-1,1,37)
    x=(16.25+8.1*u)*s;z=92.2-.66*u
    top=z-3.15*(1-u*u);lower=z+2.23*(1-u*u)
    net('Sclera',np.array([surface(x,top+t*(lower-top),.5+7.3*(1-u*u)*t*(1-t)) for t in np.linspace(0,1,11)]),snow,False)
    for radius,m in [(3.7,jet),(3.25,iris),(2.03,jet)]:
        rows=[]
        for v in np.linspace(-1,1,17):
            h=radius*np.sqrt(max(.001,1-v*v))
            dz=np.linspace(max(-2.76,-h),min(2.05,h),15)
            rows.append(surface(s*(16+radius*v)+0*dz,92.1+dz,2.55-.123*(dz**2+.5*(radius*v)**2)+.135*(3.7-radius)))
        net('Iris',np.array(rows),m,False)
    ball('Catchlight',(16*s-.7,depth(16*s-.7,91)+2.78,91),(.57,.4,.49),snow,10)
    tube('Lower lid',surface(x,lower+.7,.42),.91-.45*u*u,skin)
    tube('Lash',surface(x,top,1.22),.69-.28*u*u,jet)
    tube('Upper lid',surface(x,top-1.3,.67),1.25-.83*u*u,skin)
    tube('Fold',surface(x,top-2.48,.24),.31-.19*u*u,shadow)
    x=s*(16.3+11.5*u);z=79.72+2.28*u*u-.67*np.cos(3*u)
    tube('Brow',surface(x,z,.7),1.99-1.12*u*u-.71*u,hair)
    for j in range(31):
        tube('Strand',surface(x[j:j+5],z[j:j+5]+np.linspace(1.45,-1.49,5),1.97),[.07,.23,.23,.17,.04],jet,4)
    ball('Ala',(s*6.1,depth(6.1,109.5),109.5),(2,1.2,1.12),jet,14)
u=np.linspace(-1,1,53);x=15.4*u;z=124.8+.44*np.cos(2*pi*u)+1.08*u*u
for s in [-1,1]:
    p=[]
    for t in np.linspace(0,1,11):
        dz=t*(1-u*u)*(3.14-.75*np.cos(8*u) if s<0 else 4.07)
        p.append(surface(x,z+s*dz,.31+(1.32+1.55*sin(pi*t))*(1-u*u)))
    net('Lip',np.array(p),wine,False)
tube('Lip contour',surface(x,z,1.77-1.33*u*u),.54-.3*u*u,shadow)
# Set-in waves curl around the nape, with a higher crest at the part.
ball('Scalp',(0,-10,66),(42,44,34),hair,40)
ball('Root',(1,2,47),(25,28,15),jet,32)
ball('Nape',(0,-36,112),(53,32,43),hair,40)
for i in range(134):
    side=1 if i>=76 else -1
    b=i/75 if side<0 else (i-76)/57
    t=np.linspace(0,1,32)
    if side<0:
        path=[(0,12,23-28*b,52),(.135,-5,38-34*b,34+14*b),(.29,-28,41-56*b,47+10*b),(.51,-39-17*b,29-77*b,80),(.68,-50-9*b,15-67*b,101),(.8,-57+5*b,9-71*b,122),(.94,-45+4*b,2-53*b,144),(1,-54+4*b,4-54*b,139)]
    else:
        path=[(0,7,16-36*b,54),(.15,20,29-37*b,49+8*b),(.32,36,26-49*b,68),(.50,44+7*b,15-63*b,93),(.75,56-4*b,5-62*b,119),(.94,44,2-56*b,145),(1,49,1-58*b,140)]
    p=interp(path,t).T
    phase=rng.random()*2*pi
    p+=rng.normal(0,2.3,3)+np.sin(16*t[:,None]+phase)*[3,1.8,2]
    r=.1+5.13*(1-t**9)*np.clip(7*t,0,1)
    tube('Wave',p,r,hair if i%4 else jet,9)
    for j in range(4):
        alpha=.2+.74*j+phase*.3
        d=np.array([side*sin(alpha),cos(alpha),-.7])
        tube('Strand',p+r[:,None]*d,.08+.37*(1-t*t),light if rng.random()<.51 else jet,5)
# Radial back layers follow the skull then fan into waves.
for j,a in enumerate(np.linspace(-.26,pi+.26,113)):
    t=np.linspace(0,1,29)
    rad=6+55*np.sin(t*pi*.74)+2.5*np.sin(13*t+2*a)
    z=34+118*t**1.38
    sweep=a+.117*np.sin(t*15+5*a)
    p=np.stack([rad*np.cos(sweep),-8-1.04*rad*np.sin(sweep),z],1)
    p+=rng.normal(0,1.55,3)+1.2*np.cos(t[:,None]*18+a*5)
    radius=.2+6*np.sin(pi*t)**.46
    tube('Wave',p,radius,hair if j%4 else jet,8)
    for k in [-.47,.06,.35]:
        offset=np.stack([np.cos(sweep+k),-np.sin(sweep+k),t-.6],1)
        tube('Strand',p+offset*radius[:,None]*1.11,.42-.29*t,light if k>0 else jet,5)
for j in range(17):
    p=interp([(0,12,27,54),(.34,4,35,36),(.68,-11,33,33),(1,-24,34,50)],np.linspace(0,1,20)).T+rng.uniform(-3,3,3)
    tube('Wave',p,1.9,hair,8)
from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.852,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.852));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.807;aim(cam,.852)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF003D.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.411
    z=1.572 if name=='portrait' else .852
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)











