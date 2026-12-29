"""MU-GILT-KNOX, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/MU-GILT-KNOX/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,970])*[.00198312236,-.00198312236,-.00198312236]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,970])*[.00198312236,-.00198312236,-.00198312236])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00198312236
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00198312236;mod.segments=3;mod.harden_normals=True;return o




import json


draft=json.loads(Path('art/pedestrians/MU-GILT-KNOX/pattern/knox.json').read_text())
def cloth(label,s,paint,folds):
    unit=draft['units']
    cut=draft['blocks'][label];paired=label in ['Sleeve','Trouser']
    labels=cut['pieces'][:2] if s==1 else cut['pieces'][2:]
    front,back=[np.array(draft['pattern']['panels'][k]['vertices'])[1:-1][::-1] for k in labels]
    length=(front[:,0]+back[:,0])/unit/(2 if paired else 1)
    cx,cd,aspect,L,angle=np.array(cut['fields']).T
    rows=np.c_[cut['hem']-front[:,1]/unit,cx,cd,length/L,aspect*length/L,angle]

    y=np.linspace(rows[0,0],rows[-1,0],96)
    if label=='Bomber':y=np.unique(np.r_[y,412,421,429,436,444])
    if label=='Sleeve':y=np.unique(np.r_[y,418,428,435,443,450])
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

    if label=='Sleeve':z-=.21*u+.14*(v-d)
    if label=='Tee':v+=6*np.maximum(0,1-(t-139)/58)*np.maximum(0,np.cos(a));z+=np.maximum(0,1-(t-139)/99)*31*np.maximum(0,np.cos(a))**3
    if label=='Trouser':
        z+=8*np.sin(a+.01*t)
        # two upper panels converge on the fly before diverging at the thighs
        k=np.clip((542-t)/93,0,1)
        u0=sp(np.sin(a),.95)
        aa=np.arccos(np.clip(np.cos(a),-1,1))*.5
        b=np.where(a<pi,aa,pi-aa)
        side=np.where(a<pi,1,-1)
        hip=(.5+.5*u0)*np.interp(t,[429,464,542],[198,237,282])*.5
        u=u*(1-k)+(hip-x)*k
        v=v*(1-k)+(np.sign(np.cos(a))*(92+4*np.cos(t*.044))*np.sqrt(np.maximum(0,1-(.5+.5*u0)**2)))*k
    p=np.stack([s*(x+u),v,z],-1)
    if paired:p=p[:,:-1]
    o=net(label,p,paint,paired)
    if label in ('Sleeve','Bomber'):
        o.data.materials.append(rib)
        o.data.materials.append(champagne)
        boundaries=[418,428,435,443,450] if paired else [412,421,429,436,444]
        for i,h0 in enumerate(y[:-1]):
            if h0<boundaries[0]:continue
            for j in range(80):
                if paired or j>4:o.data.polygons[80*i+j].material_index=1+(boundaries[1]<=h0<boundaries[2] or boundaries[3]<=h0<boundaries[4])
    if label=='Bomber':
        o.modifiers.new('Lining','SOLIDIFY').thickness=.004
        tube('Facing',p[:,0],1.4,oxblood)
        tube('Button stand',p[:,4],.76,oxblood)
        for h0 in [188,230,281,330,361,390,417,441]:
            pt=[np.interp(h0,y,q) for q in p[:,2].T]
            ball('Snap',pt,(4.75,3.25,4.75),gold,16)
        weltline=[]
        for h0 in np.linspace(322,384,18):
            xx=97+(.25*(h0-322))
            i=np.searchsorted(y,h0)
            weltline.append([s*xx,np.interp(xx,p[i,:31,0]*s,p[i,:31,1])+1,h0])
        tube('Slant pocket',weltline,4,champagne)
        tube('Pocket inset',np.array(weltline)-[s*4,0,0],1.73,oxblood)
        def back(x,y0,r=2.8):
            i=np.searchsorted(y,y0);j=i-1;t=(y0-y[j])/(y[i]-y[j])
            q=p[j,79:41:-1]*(1-t)+p[i,79:41:-1]*t
            return (x*s,np.interp(x,s*q[:,0],q[:,1])-r,y0)
        for k in range(5):
            t=np.linspace(0,1,22)
            pts=[back(30-2*k*(1-r)+(79-13*k)*r,242+7*k-(22-3*k)*r-8*r**4+6*k*r) for r in t]
            tube('Embroidered feather',pts,1+4.8*np.sin(pi*t)**.6,gilt,10)
        tube('Tower',[back(2+32*t,222+t*116) for t in np.linspace(0,1,25)],4,gilt)
        tube('Halo',[back(15*sin(t),222-13*cos(t)) for t in np.linspace(0,pi*.69,19)],3.65,gilt)
        tube('Crossbar',[back(44*t,335+6*t*t) for t in np.linspace(0,1,12)],4,gilt)
        for j in range(3):
            tube('Tower support',[back((10+6*j)*(1-t),267+23*j-18*t) for t in np.linspace(0,1,7)],1.85,gilt)
        tube('Signal',[back(x,h0) for x,h0 in [(23,220),(46,199),(33,200),(54,172)]],[.9,4,3,.7],gilt)
        tube('Back seam',p[:,-1],.57,rib)
        if s==1:
            tube('Mast',[back(0,y0) for y0 in np.linspace(225,338,25)],1.73,gilt)
            tube('Signal',[back(x,h0) for x,h0 in [(0,159),(0,181),(6,178),(0,203)]],[1,4,3,1],gilt)
    if label=='Sleeve':
        def arm(u,h):
            # Camera-side and outer surface arc of the leather sleeve.
            j=np.interp(u,[-1,1],[.3,30]);l=int(j)
            q=p[:,l]*(1-j+l)+p[:,l+1]*(j-l)
            xyz=np.array([np.interp(h,q[:,2],v) for v in q.T])
            xyz+=[1.7*s,1.4,0]
            return xyz
        for triangle in [[(.36,214),(-.75,282),(-.03,269)],[(-.03,269),(.05,256),(.74,244)],[(.74,244),(-.03,269),(-.64,344)]]:
            arr=[]
            for a0 in np.linspace(.001,.999,16):
                arr.append([arm(*(np.array([a0,(1-a0)*b,(1-a0)*(1-b)])@triangle)) for b in np.linspace(0,1,9)])
            ob=net('Applique',np.array(arr),wine,False);ob.modifiers.new('Chenille','SOLIDIFY').thickness=.003
    if label=='Tee':
        tube('Neck binding',p[0],4,tee)
        tube('Hem',p[-1],1.33,tee)
    if label=='Trouser':
        for i in [2,3,20,21]:
            tube('Ochre thread',p[:,i],.71,ochre)
        patch=p[7:26,34:48].copy()
        patch[:,:,1]-=9
        patch[:,:,2]+=np.linspace(0,1,19)[:,None]*np.interp(np.arange(14),[0,7,13],[0,17,0])
        ob=net('Denim pocket',patch,denim,False);ob.modifiers.new('Fold','SOLIDIFY').thickness=.004
        for edge in [patch[:,0],patch[:,-1],patch[-1],patch[0]]:tube('Top stitch',edge,1.01,ochre)
    return p
wine=mat('Merlot','731628',.67);oxblood=mat('Cordovan','4E0F1C',.56);rib=mat('Varsity rib','5B1223',.84)
cream=mat('Ivory hide','E8C89F',.52);champagne=mat('Champagne','E7B875',.65)
gold=mat('Heavy gold','EAB24A',.25,.81);gilt=mat('Embroidery','EFB657',.46,.36)
black=mat('Underbill','151110',.8);tee=mat('Jersey','201B1C',.81);denim=mat('Black denim','262023',.83);ochre=mat('Topstitch','A77532',.7)
shoe=mat('Patent','761529',.34);rubber=mat('Sole','DBB37F',.69)
skin=mat('Copper','81442B',.58);nail=mat('Nail','A96548',.5);hair=mat('Jet','141112',.69);fuzz=mat('Beard','201818',.71)
for m in [denim,tee,cream,wine,rib,gilt,hair]:
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=321;tex.inputs['Detail'].default_value=3.5
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00057;b.inputs['Strength'].default_value=.46
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes.get('Principled BSDF').inputs['Normal'])
for s in [-1,1]:
    part='uniform'
    cloth('Tee',s,tee,[(326,3,-33,9),(372,4,38,7),(425,5,-16,8),(445,4,9,6)])
    cloth('Bomber',s,wine,[(261,3,-23,12),(306,4,20,11),(343,3,5,8),(372,3,19,8),(398,4,-11,8)])
    part='arm'
    cloth('Sleeve',s,cream,[(245,2,23,12),(299,4,10,10),(335,6,-24,9),(358,5,-18,8),(386,6,11,9),(413,4,-11,6)])
    part='hands'
    loft('Palm',[(443,153*s,62,23,26),(465,152*s,74,25,27),(490,155*s,80,29,30),(504,158*s,81,26,27),(513,159*s,80,20,23)],skin,.95,.45)
    for k,(name,d,L) in enumerate(zip(['index','middle','ring','little'],[100,87,74,61],[40,45,42,35])):
        pts=np.array([(s*(151+6*k+6*t-27*t*t),d-9*t,504+L*t) for t in np.linspace(0,1,18)])
        tube(name,pts,np.interp(np.arange(18),[0,4,7,10,14,16,17],[8.3,7.6,7.9,7,6.4,5.6,3]),skin,14)
        ball(name,pts[-2]+[s*4,3.55,1],(3.7,2,4.3),nail,10)
        if k!=3:
            c=pts[5]
            t=np.linspace(0,2*pi,24)
            tube(name,np.stack([c[0]+7.9*np.cos(t),c[1]+8*np.sin(t),c[2]+2*np.sin(t)],-1),3.1,gold,8)
            box(name,c+[5*s,5,0],(10,8,10),gold,2,.63*s)
    tube('thumb',[(136*s,88,470),(125*s,100,487),(118*s,106,503),(114*s,108,511),(114*s,108,515)],[14,11,9.2,8,4],skin,14)
    ball('thumb',(115*s,115,507),(5,2.2,5.6),nail,12)
    part='legs'
    cloth('Trouser',s,denim,[(525,4,-20,12),(593,3,26,11),(661,6,-31,11),(696,7,27,14),(735,7,-26,9),(765,7,-15,9),(792,7,25,8),(812,6,-13,8),(846,5,20,8)])
    part='boots'
    x=97*s
    loft('High top',[(842,x,0,32,42),(860,x,1,38,48),(890,x,2,39,50),(918,x+5*s,21,41,67),(937,x+11*s,40,42,89),(950,x+11*s,40,42,89)],cream,.82)
    loft('Collar',[(848,x,0,37,46),(859,x,1,41,51),(878,x,1,41,52),(894,x,2,40,51)],shoe,.9)
    loft('Toe box',[(913,x+14*s,83,15,23),(923,x+16*s,94,30,35),(937,x+18*s,96,36,39),(946,x+18*s,96,38,40)],cream,.85)
    loft('Toe guard',[(928,x+18*s,98,34,37),(935,x+18*s,98,38,41),(949,x+18*s,98,39,41)],shoe,.86)
    loft('Sole',[(944,x+12*s,45,45,96),(949,x+12*s,45,46,97),(964,x+12*s,45,46,97)],rubber,.73)
    loft('Base',[(962,x+12*s,45,46,97),(966,x+12*s,45,46,97),(970,x+12*s,45,45,96)],wine,.75)
    box('Tongue',(x,54,877),(42,17,66),cream,7)
    for i in [-1,1]:
        tube('Eyelet rail',[(x+i*26+s*k,d,h) for k,d,h in [(0,41,859),(1,49,889),(6,69,905),(14,88,919),(19,121,939)]],7,shoe,12)
        tube('Chevron',[(x+39*i+s*k,d,h) for k,d,h in [(1,3,906),(9,32,929),(11,59,915)]],6.3,shoe)
    for k in range(6):
        h=885+k*6;d=63+7.2*k;c=x+s*k*2.4
        tube('Lace',[(c-24,d-8,h),(c,d,h-2),(c+24,d-8,h+1)],2.6,cream)
    for k in [-1,1]:
        tube('Heel panels',[(x+37*k,-6,887),(x+34*k,-21,909),(x+29*k,-31,945)],7.6,shoe)
    loft('Backstay',[(885,x,-42,19,9),(898,x,-44,29,10),(920,x+2*s,-42,30,12),(946,x+5*s,-39,35,13)],shoe,.7)
part='tail'
t=np.linspace(0,1,34)[:,None];a=np.linspace(-10,10,6)
p=np.stack([-64-11*t+a,106-12*t+6*np.sin(5*t)+.11*a,450+188*t+0*a],-1)
o=net('Belt tail',p,denim,False);o.modifiers.new('Canvas','SOLIDIFY').thickness=.006
for j in [0,-1]:tube('Stitch',p[:,j],.89,ochre)
box('End cap',(-75,90,640),(21,7,10),gold,1)
part='uniform'
t=np.linspace(0,1,15)[:,None];a=np.linspace(.79,2*pi-.79,91)
p=np.stack([(51+21*t)*np.sin(a),-4+(56+19*t)*np.cos(a),111+37*t+23*np.cos(a)],-1)
ob=net('Band',p,wine,False);ob.modifiers.new('Rib','SOLIDIFY').thickness=.006
ob.data.materials.append(cream)
for i in [3,4,9,10]:
    for j in range(90):ob.data.polygons[i*90+j].material_index=1
for layer in [0,1]:
    t=np.linspace(-1,1,30+layer*4)
    p=np.stack([47*t,-2+(89+7*layer)*(1-t*t)**.68,209+16*layer-(78+16*layer)*t*t],-1)
    for j in range(len(p)):
        d=p[min(j+1,len(p)-1)]-p[max(j-1,0)]
        d/=np.linalg.norm(d)
        n=np.cross(d,[0,1,0]);n/=np.linalg.norm(n)
        b=np.cross(d,n)
        a=np.linspace(0,2*pi,18)[:,None]
        tube('Link',p[j]+8.6*np.cos(a)*d+5.4*np.sin(a)*(.69*n+(-1)**j*.73*b),2.3 if layer==0 else 2.89,gold,7)
part='head'
loft('Neck',[(90,0,-6,36,41),(122,0,-5,43,46),(142,0,-3,45,50),(158,0,-5,44,48),(178,0,-6,48,48)],skin)
Y=np.linspace(34,137,242)
w,c,f=interp([(34,11,-4,13),(43,29,-3,35),(55,39,-1,43),(72,42,1,46),(85,44,4,46),(98,44,6,46),(112,41,8,45),(126,35,11,41),(133,26,17,36),(137,10,24,22)],Y)[:,:,None]
a=np.linspace(-pi,pi,308)[None,:]
x=w*np.sin(a);y=Y[:,None]+0*x;d=c+f*np.cos(a)
fore=np.maximum(0,np.cos(a))**.36;u=abs(x)
def g(xc,yc,dx,dy):return fore*np.exp(-((u-xc)/dx)**2-((y-yc)/dy)**2)
d+=4.8*g(17,64,13,5)-4.7*g(16,72,11,5)+7.3*g(23,82,13,10)+5*g(11,94,18,9)+6*g(0,116,17,9)
d+=8*g(0,76,6,12)+11*g(0,84,10,6)+7*g(10,84,5,4)-2*g(19,95,3,3)
d-=1.42*fore*np.exp(-((u-15-.65*(y-86))/.98)**2-((y-91)/7)**2)
smile=y-97+.013*u*u+.065*x
lip=np.exp(-(u/18)**6)*fore
d+=lip*(2.34*np.exp(-((smile+2.85)/2.32)**2)+3.04*np.exp(-((smile-3)/2.51)**2))
o=net('Portrait',np.stack([x,d,y],-1),skin)
def point(a,b,lift=.36,x=x,d=d):
    k=int(np.clip(round((b-34)*241/103),0,241))
    return a,np.interp(a,x[k,78:231],d[k,78:231])+lift,b
rgb=np.zeros((*x.shape,4));rgb[:]=skin.diffuse_color[:]
rgb[:,:,:3]*=1-.31*g(17,74,13,8)[:,:,None]+g(25,85,11,10)[:,:,None]*[.14,-.08,-.16]
rgb[:,:,:3]+=(lip*np.exp(-(smile/5.9)**4))[:,:,None]*[.058,-.002,.01]
rng=np.random.default_rng(312)
rgb[:,:,:3]*=rng.normal(1,.055,(*y.shape,1))
o.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT').data.foreach_set('color',np.clip(rgb,0,1).astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
n=m.node_tree;a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='Complexion';n.links.new(a.outputs[0],n.nodes.get('Principled BSDF').inputs['Base Color'])
white=mat('Ivory','E2CEB9');iris=mat('Iris','391E17');dark=mat('Kohl','140C0B');shade=mat('Fold','452017')
for s in (-1,1):
    ball('Ear',(41*s,-1,98),(8,9,14),skin)
    ball('Concha',(44*s,6,97),(4,5,8),shade)
    tube('Ear rim',[(s*(42+6*cos(t)),7,97+11*sin(t)) for t in np.linspace(-2,2,17)],1.65,skin)
    ball('Setting',(43*s,7,106),(4.3,3.4,4.2),gold,16)
    ball('Stone',(43*s,9,106),(2.61,2.23,2.61),white,10)
    ball('Nostril',point(s*8,85.6,-.44),(2.49,1.14,1.17),shade,14)
    ts=np.linspace(-1,1,36)
    def eye(i,j):return point(s*(17+9.25*i),72.9-.69*i-(1-i*i)*(.81+2.06*j),.64+1.61*(1-i*i)*(1-j*j))
    net('Sclera',np.array([[eye(i,j) for i in ts] for j in np.linspace(-1,1,13)]),white,False)
    cx,b,cy=eye(0,0)
    for paint,R,k in [(iris,4.09,.26),(dark,2.17,.6)]:
        net('Iris',np.array([[point(cx+q*cos(t),cy+.49*q*sin(t),2.34+k-.106*q*q) for t in np.linspace(0,2*pi,24)] for q in np.linspace(.001,R,7)]),paint,False)
    ball('Catchlight',(cx-.81,b+.93,cy-.79),(.58,.36,.51),white,12)
    for sign in [-1,1]:
        pts=[eye(i,sign) for i in ts]
        tube('Lid',pts,.92,skin)
        if sign==1:tube('Lash',[(x,b+.93,y+.26) for x,b,y in pts],.46,dark)
        tube('Fold',[point(x,y-sign*2.3,.24) for x,b,y in pts],.19,shade)
    tube('Brow',[point(s*(18+12*i),63+2.8*i*i-.62*i-.68*s,1) for i in ts],np.interp(ts,[-1,-.61,.36,1],[1.43,2.16,1.93,.3]),hair,10)
    tube('Moustache',[point(s*j,89.1+.013*j*j-.065*s*j,2.4) for j in np.linspace(.1,22,21)],np.linspace(2.24,2.86,21),hair,10)
    for i in np.linspace(1,20,31):
        tube('Strand',[point(s*(i+j*.54),87+.014*i*i+j-.065*s*i,5.16) for j in np.linspace(0,4,6)],[.13,.3,.33,.34,.2,.1],fuzz,5)
    for j in range(4):
        x0=(2.1+j*4.12)*s;h=97-.013*x0**2-.065*x0
        ball('Teeth',point(x0,h-.51,1.09),(2.54,.88,1.68-.23*j),white,12)
    tube('Lip',[point(s*i,98.7-.016*i*i-.065*i*s,.73) for i in np.linspace(0,18,24)],.44,shade)
# squared beard with razor-cut cheek lines
a=np.linspace(-1.69,1.69,151)
t=np.linspace(0,1,72)[:,None]
start=106+2*np.cos(7*a)-24*np.abs(a)**1.52/2.29
y=start+(139+6*np.cos(a)-start)*t
r=1-.05*t-.37*t**7
noise=rng.normal(0,.42,y.shape)
p=np.stack([(44*r+noise)*np.sin(a),5+(53+5*np.sin(t*pi)-19*t**5+noise)*np.cos(a),y+noise],-1)
o=net('Beard',p,hair,False);o.modifiers.new('Density','SOLIDIFY').thickness=.007
for j in range(2):
    paths=[];faces=[]
    for i in range(1800):
        k=rng.integers(0,150);v=p[rng.integers(0,71),k];phase=rng.random()*6.28
        n=np.array([sin(a[k]),cos(a[k]),0]);b=np.array([cos(a[k]),-sin(a[k]),0])
        ix=len(paths)
        for u in np.linspace(0,4,5):
            pos=v+n*(.86+.5*sin(phase+u))+b*.6*cos(phase+u)+[0,0,.72*u]
            paths.extend([pos+b*.28,pos+n*.46,pos-b*.28])
        faces.extend((q+l,q+(l+1)%3,q+3+(l+1)%3,q+3+l) for q in range(ix,ix+12,3) for l in range(3))
    mesh('Strand',paths,faces,hair if j else fuzz)
loft('Fade',[(50,0,-12,37,33),(70,0,-13,42,38),(83,0,-18,42,32),(98,0,-25,38,25),(112,0,-32,31,17)],hair)
a=np.linspace(-pi,pi,136)
t=np.linspace(0,1,52)[:,None]
width=46*np.sqrt(1-(1-t)**3.3)
p=np.stack([width*np.sin(a),-3+width*1.19*np.cos(a),24+51*t-20*t*np.cos(a)],-1)
o=net('Cap',p,wine,False);o.modifiers.new('Backing','SOLIDIFY').thickness=.0026
for i in range(0,135,22):tube('Crown seam',p[1:,i],.81,oxblood)
tube('Binding',p[-1],1.39,oxblood)
ball('Button',(0,-3,23.6),(4.1,4.1,1.6),oxblood,18)
for i in range(11,135,22):
    ball('Vent',p[17,i],(1.7,1.7,1.7),black,10)
t=np.linspace(0,1,13)[:,None];a=np.linspace(-1.34,1.34,101)
p=np.stack([(46+6*t)*np.sin(a),-3+55*np.cos(a)+t*48*np.cos(a)**1.65,73-19*np.cos(a)-12*t*np.cos(a)+7*t*np.sin(a)**2],-1)
o=net('Visor',p,wine,False);o.modifiers.new('Bill','SOLIDIFY').thickness=.0037
tube('Brim',p[-1],1.54,oxblood)
box('Snapback',(0,-58,89),(36,4,8),gold,1.5)
for i in range(7):ball('Clasp',(i*4-12,-60,89),(1.1,.74,1.1),oxblood,10)
exec(Path('tools/sculpted/mu-gilt-knox/render.py').read_text())
