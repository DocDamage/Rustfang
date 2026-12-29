"""RF007B, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF007B/realism').resolve()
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


draft=json.loads(Path('art/pedestrians/RF007B/pattern/gardener.json').read_text())
def cloth(label,s,paint,folds):
    unit=draft['units']
    cut=draft['blocks'][label];paired=label in ['Sleeve','Trouser']
    labels=cut['pieces'][:2] if s==1 else cut['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][k]['vertices'])[1:-1][::-1] for k in labels]
    length=(front[:,0]+back[:,0])/unit/(2 if paired else 1)
    cx,cd,aspect,L,angle=np.array(cut['fields']).T
    rows=np.c_[cut['hem']-front[:,1]/unit,cx,cd,length/L,aspect*length/L,angle]

    y=np.linspace(rows[0,0],rows[-1,0],96)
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

    if label=='Sleeve':z-=.25*u
    o=net(label,np.stack([s*(x+u),v,z],-1),paint,paired)
    if not paired:o.modifiers.new("Linen","SOLIDIFY").thickness=.002
linen=mat('Oat','E6D1B3',.84);edge=mat('Bound','C8A989');seam=mat('Thread','958462')
canvas=mat('Olive','635B3D',.85);hem=mat('Facing','51492E',.82);pants=mat('Charcoal','4B4039',.89)
rubber=mat('Gum','5E5438',.55);sole=mat('Tread','281F1A',.77);brass=mat('Brass','BD9651',.31,.76)
skin=mat('Copper','BA7148');nail=mat('Tips','D98D68');hair=mat('Espresso','231610');light=mat('Chestnut','452819');black=mat('Leather','211B19')
straw=mat('Braid','E3AB67');stalk=mat('Split','B27D43')
for m in [linen,canvas,pants,straw,rubber]:
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=281;tex.inputs['Detail'].default_value=3
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00063;b.inputs['Strength'].default_value=.36
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
def ribbon(n,pts,width,m,axis=0):
    delta=np.eye(3)[axis]*width/2
    o=net(n,np.array(pts)[:,None]+np.array([-delta,delta]),m,False)
    o.modifiers.new('Canvas','SOLIDIFY').thickness=.004
for s in (-1,1):
    part='legs'
    cloth('Trouser',s,pants,[(550,3,10,7),(632,5,-9,7),(663,6,15,10),(692,6,-8,6),(704,4,-8,6)])
    box('Cargo',(91*s,-3,615),(13,59,77),pants,5)
    box('Flap',(96*s,-3,591),(7,63,27),pants,3)
    tube('Crease',[(98*s,11,605),(98*s,11,616),(97*s,11,642)],1,sole)
    part='boots'
    x=s*67
    loft('Wellie',[(717,x,0,32,38),(739,x,0,32,38),(788,x,0,27,32),(804,x,0,26,32),(823,x,5,29,38),(840,x+s*3,17,32,51),(856,x+s*6,32,34,68),(862,x+s*6,32,34,68)],rubber,.84)
    loft('Lip',[(717,x,0,33,39),(720,x,0,34,40),(728,x,0,33,39),(729,x,0,32,38)],hem)
    loft('Boot toe',[(829,x+s*9,64,9,13),(834,x+s*10,65,23,28),(843,x+s*12,69,31,36),(860,x+s*13,69,33,38)],rubber,.78)
    loft('Sole',[(854,x+s*8,35,36,72),(859,x+s*8,35,37,74),(870,x+s*8,35,36,73)],sole,.72)
    for j in range(10):box('Grip',(x+s*8,j*14-29,871),(63 if j in range(1,9) else 44,10,8),sole,2)
    part='uniform'
    cloth('Shirt',s,linen,[(271,3,20*s,6),(310,4,-13,8),(337,5,5,6)])
    o=net('Collar',s*np.array([[[30*s,-31*s,153*s],[28*s,26*s,156*s],[23*s,51*s,174*s],[10*s,59*s,200*s]],[[40*s,-29*s,174*s],[43*s,27*s,182*s],[42*s,55*s,193*s],[22*s,57*s,180*s]]]),linen,False)
    o.modifiers.new('Plies','SOLIDIFY').thickness=.003
    ribbon('Straps',[(43*s,68,232),(43*s,66,209),(44*s,52,183),(41*s,26,170),(39*s,-5,163),(41*s,-36,170),(44*s,-48,182)],13,canvas)
    box('Tab',(43*s,69,225),(12,4,17),hem,1)
    ball('Fastener',(43*s,72,229),(2,1,2),brass)
    for y in [201,215]:box('Buckle',(43*s,70 if y==215 else 64,y),(16,4,3),brass,1)
    part='arm'
    cloth('Sleeve',s,linen,[(271,3,14,6),(298,5,-8,6),(312,4,9,4)])
    loft('Rolled',[(314,98*s,-2,23,29),(320,99*s,-1,28,32),(329,100*s,0,26,30),(335,101*s,0,29,32),(344,102*s,0,28,30),(351,103*s,1,21,25)],linen,.99,1.7)
    loft('Arm',[(338,s*103,0,17,20),(356,s*105,1,19,21),(380,s*111,6,17,18),(410,s*120,13,13,15),(435,s*125,18,12,13),(457,s*125,23,13,15)],skin)
    if s==1:
        loft('Watch',[(423,124,16,15,18),(435,125,18,15,17)],black)
        ball('Dial',(139,26,429),(6,10,11),black)
        ball('Crystal',(142,29,429),(4,9,9),mat('Glass','535052',.14))
    part='hands'
    loft('Palm',[(436,125*s,18,11,13),(452,125*s,23,14,19),(470,126*s,26,16,21),(483,126*s,25,14,20),(490,127*s,24,10,16)],skin)
    for j,(key,d,L) in enumerate(zip(['index','middle','ring','little'],[41,30,20,11],[39,44,41,34])):
        pts=[(s*(124+3*j+9*t-21*t**3),d-3*t,481+L*t) for t in np.linspace(0,1,13)]
        tube(key,pts,np.interp(np.arange(13),[0,3,6,9,11,12],[6,5,5.3,4,3.7,1.5]),skin,12)
        ball(key,(pts[-2][0],d+.4,pts[-2][2]),(3,1,3.6),nail,12)
    tube('thumb',[(121*s,30,459),(112*s,39,470),(108*s,46,482),(107*s,48,495),(108*s,48,500)],[11,8,6,5,3],skin,14)
    ball('thumb',(108*s,53,494),(3,1,4),nail,12)
part='uniform'
loft('Waist',[(344,0,-3,76,74),(347,0,-3,77,75),(359,0,-3,77,75),(362,0,-3,76,74)],canvas,.91)
for key in ('Bib','Apron'):
    part='uniform' if key=='Bib' else 'apron'
    data=draft['blocks'][key]
    cut=np.array(draft['pattern']['panels'][data['pieces'][0]]['vertices'])[1:-1][::-1]/draft['units']
    D,L,A=np.array(data['fields']).T
    rows=np.c_[data['hem']-cut[:,1],cut[:,0]/L,D*cut[:,0]/L,A]
    def surface(y,u,extra=0):
        w,d,a=interp(rows,y)
        a=a*u
        drape=1.6*np.sin(9*a+.012*y)+1.1*np.sin(14*a-.018*y)+2*np.cos(.108*y+4*np.sin(a))*np.exp(-((y-353)/40)**2)
        return np.stack([(w+drape+extra)*np.sin(a),-1+(d+drape+extra)*np.cos(a),(y+(2*np.cos(a) if key=='Apron' else 0))],-1)
    Y=np.linspace(rows[0,0],rows[-1,0],81)
    grid=np.stack([surface(Y,u) for u in np.linspace(-1,1,121)],1)
    ob=net(key,grid,canvas,False);ob.modifiers.new('Duck','SOLIDIFY').thickness=.003
    for edgePts in [grid[:,0],grid[:,-1],grid[-1],grid[0]]:tube('Hem',edgePts,1.25,hem)
    for lo,hi,y0,y1 in ([(-36,36,243,301)] if key=='Bib' else [(-74,-6,395,486),(6,74,395,486)]):
        y=np.linspace(y0,y1,25)
        w,d,a=interp(rows,y)
        patch=np.stack([surface(y,np.arcsin(x/w)/a,3+np.sin((y-y0)*pi/(y1-y0))*2) for x in np.linspace(lo,hi,25)],1)
        ob=net('Pocket',patch,canvas,False);ob.modifiers.new('Welt','SOLIDIFY').thickness=.003
        for line in [patch[0],patch[3],patch[-1],patch[:,0],patch[:,-1]]:tube('Stitch',line,.89,hem)
part='uniform'
box('Badge',(25,69,250),(13,4,4),brass,.9)
for s in [-1,1]:
    ribbon('Bow',[(0,-72,353),(19*s,-80,357),(37*s,-84,382),(39*s,-86,400),(33*s,-85,403),(9*s,-79,369),(0,-76,354)],11,canvas)
    ribbon('Tail',[(0,-75,352),(9*s,-86,388),(14*s,-92,440),(19*s,-91,513+5*s)],13,canvas)
ball('Knot',(0,-78,354),(9,8,11),hem)
part='head'
loft('Neck',[(93,0,-7,26,27),(129,0,-5,24,29),(152,0,-4,26,32),(174,0,-4,32,46),(201,0,-4,39,58),(214,0,-4,35,55)],skin)
# face field uses reference eye spacing and profile landmarks
Y=np.linspace(32,138,242);X=np.linspace(-pi,pi,308)[None,:]
w,d,f=interp([(32,5,-6,9),(42,26,-6,34),(57,34,-4,42),(76,35,-3,44),(89,34,-1,43),(101,32,0,41),(114,29,4,37),(125,23,10,31),(134,14,24,19),(138,4,32,5)],Y)[:,:,None]
x=w*np.sin(X);y=Y[:,None]+0*x;u=abs(x)
def ga(xc,yc,r,h):return np.exp(-((u-xc)/r)**2-((y-yc)/h)**2)*np.maximum(0,np.cos(X))**.36
z=d+f*np.cos(X)
z+=4*ga(15,68,16,6)-4*ga(15,79,10,5)+5*ga(20,94,11,11)+4*ga(0,106,18,11)+4*ga(0,126,13,7)
z+=8*ga(0,86,5,14)+9*ga(0,96,6,5)+6*ga(6,97,4,3)-3*ga(17,107,2,3)-2*ga(0,117,8,2)
g=y-110+.017*u**2
mask=np.exp(-(u/16)**6)*(np.cos(X)>0)
z+=mask*(2*np.exp(-((g+1.3)/1.6)**2)+2.2*np.exp(-((g-1.8)/1.7)**2))
face=net('Portrait',np.stack([x,z,y],-1),skin)
def point(xi,yi,lift=.4):
    k=int(np.clip(round((yi-32)*241/106),0,241))
    return (xi,np.interp(xi,x[k,78:231],z[k,78:231])+lift,yi)
rgb=np.zeros((*y.shape,4));rgb[:]=skin.diffuse_color[:]
rgb[:,:,:3]*=(1+ga(19,93,12,10)[:,:,None]*[.18,-.1,-.14]-ga(15,82,13,5)[:,:,None]*.25-.25*ga(0,127,22,8)[:,:,None])
lip=mask*np.exp(-(g/3.1)**4)
rgb[:,:,:3]+=lip[:,:,None]*[.028,-.082,-.045]
rgb[:,:,:3]*=np.random.default_rng(29).normal(1,.038,(*y.shape,1))
face.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT').data.foreach_set('color',np.clip(rgb,0,1).astype('f').ravel())
a=skin.node_tree.nodes.new('ShaderNodeVertexColor');a.layer_name='Complexion'
# Use the color attribute on the head alone
h=skin.copy();face.data.materials[0]=h
h.node_tree.links.new(h.node_tree.nodes.get(a.name).outputs[0],h.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
white=mat('Ivory','DFCBAD');brown=mat('Iris','492612');dark=mat('Lashes','1D0E0A');crease=mat('Warm shade','7C3723')
rng=np.random.default_rng(205)
for s in [-1,1]:
    ball('Ear',(34*s,1,99),(8,8,14),skin)
    ball('Concha',(37*s,6,99),(4,4,9),crease)
    tube('Helix',[(s*(35+5*cos(t)),8,99+11*sin(t)) for t in np.linspace(-2,2,18)],1.8,skin)
    ball('Nostril',point(s*5.4,98,.1),(2.2,.8,1.1),crease,12)
    t=np.linspace(-1,1,33);v=np.linspace(-1,1,13)
    def eye(i,j):
        return point(s*(15+8*i),79.8-.85*i-(1-i*i)*(2.5*j+.42),.51+1.2*(1-i*i)*(1-j*j))
    net('Sclera',np.array([[eye(i,j) for i in t] for j in v]),white,False)
    for j in [-1,1]:
        pts=[eye(i,j) for i in t]
        tube('Lid',pts,.87,skin)
        if j>0:tube('Lashes',[(a,b+1,c+.35) for a,b,c in pts],.52,dark)
    a,b,c=eye(0,0)
    ball('Iris',(a,b,c),(2.65,1,2.31),brown)
    ball('Pupil',(a,b+.94,c),(1.6,.28,1.66),dark)
    ball('Catchlight',(a-.9,b+1.22,c-.8),(.55,.18,.51),white,10)
    tube('Brow',[point(s*(16+11*i),68+2*i+3*i*i,.8) for i in t],np.interp(t,[-1,-.8,.3,1],[1,2.2,1.7,.2]),hair)
    for i in np.linspace(1,16,37):
        k=102+i*.21+rng.random()
        tube('Whisker',[point(s*i,k,.3),point(s*(i+1.2),k+1,.65),point(s*(i+2),k+2,.4)],[.145,.19,.05],hair,5)
    tube('Smile',[point(s*i,110-.017*i*i,.61) for i in np.linspace(0,18,28)],.34,crease)
    tube('Dimple',[point(s*(19+sin(t)),106+5*t,.32) for t in np.linspace(-1,1,12)],.17,crease)
for i in np.linspace(-12,12,133):
    k=123+abs(i)*.4+rng.normal()*1.7
    tube('Whisker',[point(i,k,.15),point(i*.95,k+3,.86),point(i*.88,k+6,1),point(i*.75,k+8,.5)],[.13,.25,.24,.09],hair,5)
loft('Curls',[(43,0,-16,26,27),(74,0,-23,44,29),(105,0,-27,45,25),(137,0,-24,37,22),(155,0,-24,26,11)],hair)
for i in range(85):
    theta=rng.uniform(.84,2*pi-.84)
    r=rng.uniform(35,44)
    t=np.linspace(0,1,48)
    a=t*rng.uniform(15,27)+i
    y0=rng.uniform(41,96);y1=rng.uniform(137,163) if cos(theta)<.15 else rng.uniform(85,113)
    x=(r-7*t**3)*sin(theta)+4*np.sin(a);z=r*cos(theta)-7+4*np.cos(a)
    pts=np.stack([x,z,y0+(y1-y0)*t+3*np.sin(a+.6)],-1)
    tube('Ringlet',pts,3.12*(1-t**6)+.17,light if i%7==1 else hair,8)
    tube('Strand',pts+[0,2.9,0],.35,light,5)
# angled brim and band rotate about the ear line
for ob in list(scene.objects):
    if ob.name.split('.')[0] not in ('Strand','Ringlet','Portrait','Curls'):continue
    xyz=np.empty(len(ob.data.vertices)*3,'f')
    ob.data.vertices.foreach_get('co',xyz)
    x,z,y=(xyz.reshape(-1,3)/[.00216,-.00216,-.00216]+[0,8,793]).T
    h=.69*z+.724*y
    d=.724*z-.69*y
    t=np.clip((8-h)/14,0,1)
    scale=1-t*np.maximum(0,1-1/np.maximum(1,np.hypot(x/43,d/48)))
    x*=scale;d*=scale
    h=np.maximum(-40,h)
    xyz=np.c_[x,d*.724+h*.69-8,-793-d*.69+h*.724]*[.00216,-.00216,-.00216]
    ob.data.vertices.foreach_set('co',xyz.astype('f').ravel());ob.data.update()
def hat(w,d,h):
    a=np.linspace(0,2*pi,121)
    return np.stack([w*np.sin(a),-8+d*np.cos(a)*.724+h*.69,87-d*np.cos(a)*.69+h*.724],-1)
for name,m,rows in [('Crown',straw,[(50,56,0),(51,57,-8),(48,54,-37),(47,53,-42),(41,48,-45),(1,1,-48)]),('Band',black,[(52,58,0),(52,58,-6),(52,58,-13)]),('Brim',straw,[(44,48,0),(57,62,-1),(73,80,1),(89,93,4)])]:
    ob=net(name,np.stack([hat(*row) for row in rows]),m,False);ob.modifiers.new('Plait','SOLIDIFY').thickness=.003
for r in np.arange(50,90,2.6):tube('Braid',hat(r,r+4,np.interp(r,[50,57,73,89],[0,-1,1,4])),.69,stalk,5)
tube('Binding',hat(89,93,4),1.65,straw)
exec(Path('tools/sculpted/rf007b/render.py').read_text())
