"""RF010B, sculpt coordinates in pixels of the concept, x relative to the front centre, y from top, +depth toward the camera."""
from pathlib import Path
import bpy,bmesh,math
import numpy as np
from math import pi,sin,cos
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
out=Path('art/pedestrians/RF010B/realism').resolve()
out.mkdir(exist_ok=True,parents=True)
part='uniform'
def mat(name,h,r=.57,m=0):
    a=bpy.data.materials.new(name);a.use_nodes=True
    a.diffuse_color=(*(((np.array(list(bytes.fromhex(h)))/255+.055)/1.055)**2.4),1)
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color;bs['Roughness'].default_value=r;bs['Metallic'].default_value=m
    return a
def mesh(n,p,f,m):
    d=bpy.data.meshes.new(n);d.from_pydata(((np.array(p).reshape(-1,3)-[0,0,891])*[.00196,-.00196,-.00196]).tolist(),[],f)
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(np.array(p)-[0,0,891])*[.00196,-.00196,-.00196])
    o=bpy.context.object;o.name=n;o['part']=part;o.dimensions=np.array(sz)*.00196
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=a;o.data.materials.append(m)
    mod=o.modifiers.new('Edge radius','BEVEL');mod.width=b*.00196;mod.segments=3;mod.harden_normals=True;return o




import json


draft=json.loads(Path('art/pedestrians/RF010B/pattern/water.json').read_text())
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

    if paired:
        u=u[:,:-1];v=v[:,:-1];z=z[:,:-1];a=a[:,:-1]
    if label=='Bib':
        z+=np.maximum(0,1-(t-239)/80)*(66*np.sin(a)**6+22*np.maximum(0,-np.cos(a))**5)
    if label=='Sweater':
        drape=np.maximum(0,1-(t-168)/100)
        z+=drape*27*np.maximum(0,np.cos(a))**3
        u*=1-.2*np.maximum(0,1-(t-168)/56)
        v+=13*np.maximum(0,1-(t-168)/50)*np.maximum(0,np.cos(a))
    if label=='Sleeve':z-=.42*u
    if label=='Trouser':
        z+=4*np.sin(a)
        u*=np.clip(.8+.2*(t-414)/90,.8,1)
    p=np.stack([s*(x+u),v,z],-1)
    if label=='Waist':
        hip[s]=p[:-30]
        tube('Rise',hip[s][:,1],1,welt)
        return p
    if label=='Trouser':
        # Bridge the rear and front halves around the saddle before closing each leg.
        leg=np.concatenate((p[:,60:],p[:,:61]),1)
        start=hip[s];end=leg[21:]
        y0=start[-1,:,2];y1=end[0,:,2]
        out=[*start]
        for t in np.linspace(0,1,20)[1:-1]:
            smooth=t*t*(3-2*t)
            q=(1-smooth)*start[-1]+smooth*end[0]
            q[:,2]=y0*(1-t)+y1*t
            q[:,0]+=s*6*np.sin(pi*t)*np.sin(np.linspace(0,pi,81))
            q[:,1]+=np.sin(pi*t)*3*np.sin(9*t+np.linspace(0,6,81))
            out.append(q)
        out.extend(end)
        p=np.array(out)
        tube('Outer seam',p[:,40],.72,welt)
        ob=net('Trouser',p,paint,False)
        ob['cut_panels']=' '.join(labels)
        return p
    o=net(label,p,paint,paired)
    if label=='Sweater':
        tube('Neck binding',p[0],4,teal)
        o.modifiers.new('Knit','SOLIDIFY').thickness=.002
    if label=='Bib':
        o.modifiers.new('Seal','SOLIDIFY').thickness=.003
        tube('Facing',p[0],2.1,welt)
        tube('Seam',p[:,1],.8,welt)
    
    
    return p
teal=mat('Petrol','44666C',.82);rib=mat('Ribbing','35565B',.89)
wader=mat('Coated nylon','3B3943',.49);welt=mat('Sealed edges','292832',.56)
gum=mat('PVC','26252B',.45);sole=mat('Tread','18161A',.79);elastic=mat('Elastic','28262A',.78)
nickel=mat('Nickel','797578',.3,.78);gold=mat('Hollow rings','D6A449',.27,.81)
cream=mat('Shell','E2DAD4',.38);mold=mat('Moulding','CEC7C3',.49)
skin=mat('Warm olive','C17B56',.59);nail=mat('Ungual','D29175',.42)
hair=mat('Espresso','221518',.56);shine=mat('Chestnut','3A211A',.48);tip=mat('Flyaway','573527',.51)
for m in (wader,gum,teal,cream,rib):
    n=m.node_tree;tex=n.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=170 if m in [gum,wader,cream] else 336;tex.inputs['Detail'].default_value=4
    n.links.new(n.nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.00049;b.inputs['Strength'].default_value=.4 if m!=cream else .13
    bs=n.nodes.get('Principled BSDF')
    n.links.new(tex.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],bs.inputs['Normal'])
    if m!=rib:
        stain=n.nodes.new('ShaderNodeValToRGB')
        stain.color_ramp.elements[0].position=.645;stain.color_ramp.elements[1].position=.716
        stain.color_ramp.elements[0].color=m.diffuse_color
        stain.color_ramp.elements[1].color=(.56,.47,.42,1) if m==cream else (.12,.092,.073,1) if m!=teal else (.09,.14,.14,1)
        n.links.new(tex.outputs['Fac'],stain.inputs[0]);n.links.new(stain.outputs[0],bs.inputs['Base Color'])
hip={}
for s in (-1,1):
    part='uniform'
    cloth('Sweater',s,teal,[(228,1.5,9,8),(264,3,-13,6)])
    q=cloth('Bib',s,wader,[(288,2,17,11),(316,3,-13,5),(327,3,4,6)])
    cloth('Waist',s,wader,[(372,3,-8,7),(409,3,19,8),(438,4,-16,7),(458,3,19,7)])
    panel=q[12:81,:14].copy()
    panel[:,:,1]+=1.8
    ob=net('Bib patch',panel,wader,False);ob.modifiers.new('Lip','SOLIDIFY').thickness=.0028
    tube('Weld',panel[0],1.5,welt)
    tube('Weld',panel[:,-1],.88,welt)
    tube('Hem',panel[-1],.87,welt)
    points=[(52,82,249),(53,77,228),(54,67,210),(56,50,190),(57,33,182),(58,13,180),(59,-13,178),(57,-38,181),(52,-55,190),(44,-68,213),(37,-74,238),(31,-80,263),(29,-81,277)]
    p=np.array([(s*x,d,y) for x,d,y in points])[:,None,:]+np.linspace(-10,10,7)[None,:,None]*[1,0,0]
    o=net('Braces',p,elastic,False);o.modifiers.new('Webbing','SOLIDIFY').thickness=.005
    for path in [p[:,0],p[:,-1]]:tube('Web edge',path,.74,gum)
    for x,d,h in [(54,73,216),(38,-75,236)]:
        t=np.linspace(0,2*pi,29)
        tube('Slider',np.stack([s*x+12*sp(np.cos(t),.32),d+.38*11*sp(np.sin(t),.32)*(1 if d>0 else -1),h+11*sp(np.sin(t),.32)],-1),1.52,nickel)
        box('Bar',(s*x,d,h),(24,4,3),nickel,1)
    box('Tab',(52*s,82,246),(20,6,13),welt,2)
    part='arm'
    cloth('Sleeve',s,teal,[(254,2,-10,5),(276,4,17,6),(288,4,-7,4),(303,5,-14,6),(317,6,7,5),(329,5,-4,4),(341,4,6,5)])
    a=np.arange(56)[None,:]*2*pi/56;t=np.linspace(0,1,13)[:,None]
    w=31-3*t+.72*np.cos(22*a)
    net('Cuff',np.stack([s*(125+6*t+w*np.sin(a)),10+(w+2)*np.cos(a),338+17*t-12*np.sin(a)],-1),rib)
    loft('Arm',[(331,124*s,7,22,23),(355,132*s,9,23,24),(376,140*s,13,22,21),(405,154*s,20,16,17),(432,168*s,25,12,14),(446,171*s,28,13,14),(459,172*s,31,11,13)],skin)
    part='hands'
    loft('Palm',[(443,171*s,28,12.66,13.9),(456,172*s,31,13,16),(474,173*s,37,17,21),(486,174*s,38,16,21),(493,175*s,38,11,16)],skin)
    ball('Palm',(162*s,43,473),(11,11,17),skin)
    for k,(key,d,L) in enumerate(zip(['index','middle','ring','little'],[54,43,32,21],[42,49,46,38])):
        p=np.array([(s*(169+4*k+9*t-25*t*t),d-5*t,487+L*t) for t in np.linspace(0,1,17)])
        tube(key,p,np.interp(np.arange(17),[0,4,7,10,13,15,16],[6.3,5.3,5.7,4.8,4.4,4,1.9]),skin,14)
        ball(key,p[-2]+[s*2.65,2.5,0],(2.3,1.6,3.65),nail,12)
    tube('thumb',[(162*s,44,462),(155*s,50,477),(154*s,53,495),(152*s,52,503),(152*s,52,507)],[10,8,6,5.6,3],skin,14)
    ball('thumb',(152*s,57,500),(3,1.4,4.3),nail,12)
    part='legs'
    cloth('Trouser',s,wader,[(453,2,13,7),(490,3,15,10),(549,3,-19,12),(583,5,17,11),(607,6,-27,9),(631,7,20,10),(653,8,-19,6),(668,7,18,8),(690,6,-8,5),(704,6,11,5)])
    part='boots'
    x=s*91
    loft('Wellington',[(716,x,-3,40,43),(743,x,-3,39,43),(775,x,-2,35,38),(803,x,0,29,34),(822,x,4,29,38),(838,x+3*s,14,31,49),(854,x+8*s,30,35,68),(870,x+9*s,37,36,76)],gum,.92)
    loft('Lip',[(715,x,-3,39,43),(718,x,-3,41,45),(726,x,-3,41,45),(727,x,-3,39,43)],sole)
    loft('Rubber toe',[(836,x+s*12,66,15,19),(844,x+s*14,74,28,34),(855,x+s*15,78,34,38),(873,x+s*15,78,35,39)],gum,.86)
    loft('Outsole',[(865,x+s*10,38,37,77),(870,x+s*10,38,39,80),(880,x+s*10,38,38,79),(885,x+s*10,38,38,77)],sole,.74)
    for j in range(11):box('Tread',(x+s*10,j*14-31,886),(63 if j in [0,10] else 70,10,7),sole,2)
    for side in [-1,1]:
        tube('Foxing',[(x+side*w+s*k,d,y) for k,w,d,y in [(0,9,-32,819),(0,27,-13,828),(0,29,7,835),(5,33,21,840),(7,34,29,850),(8,36,41,866)]],1.22,sole)
part='uniform'
loft('Belt',[(330,0,0,82,75),(333,0,0,83,76),(345,0,0,83,76),(348,0,0,80,73)],welt,.84)
tube('Pendant',[(0,52,197),(0,56,208),(0,62,224)],.49,gold)
ball('Drop',(0,63,225),(1.63,1,2.71),gold)
part='head'
loft('Neck',[(107,0,-7,23,22),(135,0,-7,25,27),(153,0,-5,24,29),(173,0,-4,28,35),(184,0,-4,33,40),(198,0,-5,35,44),(212,0,-7,31,41)],skin)
Y=np.linspace(37,149,242)
a=np.linspace(-pi,pi,308)[None,:]
w,c,f=interp([(37,8,-7,11),(46,27,-5,33),(62,37,-3,42),(81,38,-1,45),(96,39,-1,46),(106,38,1,44),(118,35,2,42),(130,30,5,39),(142,20,12,32),(149,7,27,14)],Y)[:,:,None]
x=w*np.sin(a);y=Y[:,None]+0*x;d=c+f*np.cos(a)
u=abs(x);fore=np.maximum(0,np.cos(a))**.5
def g(xc,yc,dx,dy):return fore*np.exp(-((u-xc)/dx)**2-((y-yc)/dy)**2)
d+=3.4*g(16,81,12,5)-3.71*g(16,90,11,6)+6*g(22,103,13,11)+4*g(10,116,16,10)+2.8*g(0,139,12,8)
d+=7.5*g(0,95,5,12)+8.1*g(0,105,7,5)+4.8*g(7,106,4,3)-1.22*g(0,114,2,5)-1.4*g(14,123,2.1,3)
line=y-122-.001*u*u-.36*np.cos(.53*u)
mask=fore*np.exp(-(u/14.5)**6)
d+=mask*(2.23*np.exp(-((line+1.93)/2.13)**2)+2.91*np.exp(-((line-2.04)/2.21)**2))
o=net('Portrait',np.stack([x,d,y],-1),skin)
def point(a,b,h=.34,x=x,d=d):
    k=int(np.clip(round((b-37)*241/112),0,241))
    return a,np.interp(a,x[k,78:231],d[k,78:231])+h,b
rgb=np.zeros((*x.shape,4));rgb[:]=skin.diffuse_color[:]
rgb[:,:,:3]*=1-.26*g(15,89,13,9)[:,:,None]+g(23,106,12,10)[:,:,None]*[.14,-.14,-.16]
rgb[:,:,:3]+=(mask*np.exp(-(line/4)**4))[:,:,None]*[-.099,-.131,-.058]
rng=np.random.default_rng(10)
rgb[:,:,:3]*=rng.normal(1,.044,(*y.shape,1))
o.data.color_attributes.new('Complexion','FLOAT_COLOR','POINT').data.foreach_set('color',np.clip(rgb,0,1).astype('f').ravel())
m=skin.copy();o.data.materials[0]=m
n=m.node_tree;a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='Complexion';n.links.new(a.outputs[0],n.nodes.get('Principled BSDF').inputs['Base Color'])
ivory=mat('Ivory','E1CFBE');iris=mat('Coffee','482819');dark=mat('Lash','160F10');crease=mat('Sienna','733723');red=mat('Lip','76372E')
for s in (-1,1):
    ball('Ear',(38*s,1,112),(8,8,13),skin)
    ball('Concha',(41*s,7,111),(4,4,8),crease)
    tube('Ear rim',[(s*(39+5*cos(t)),7,112+10*sin(t)) for t in np.linspace(-2,2,18)],1.78,skin)
    tube('Earring',[(s*(39+5.1*cos(t)),6+4.8*cos(t),135+10*sin(t)) for t in np.linspace(0,2*pi,36)],1.01,gold,10)
    ball('Stud',(39*s,6,125),(1.8,2,2),gold)
    ball('Nostril',point(5.7*s,107,.21),(2.01,.84,1.16),crease)
    ts=np.linspace(-1,1,37)
    def eye(i,j):return point(s*(16.7+8.48*i),90.3-.63*i-(1-i*i)*(.51+2.55*j),.53+1.9*(1-i*i)*(1-j*j))
    net('Sclera',np.array([[eye(i,j) for i in ts] for j in np.linspace(-1,1,15)]),ivory,False)
    cx,b,cy=eye(0,0)
    for paint,R,k in [(dark,3.94,.18),(iris,3.47,.37),(dark,2.17,.75)]:
        net('Iris',np.array([[point(cx+q*cos(t),cy+.65*q*sin(t),2.48+k-.119*q*q) for t in np.linspace(0,2*pi,24)] for q in np.linspace(.001,R,7)]),paint,False)
    ball('Catchlight',(cx-.82,b+1.03,cy-1),(.63,.38,.61),ivory,12)
    for sign in [-1,1]:
        pts=[eye(i,sign) for i in ts];tube('Lid',pts,.89,skin)
        if sign==1:tube('Lashes',[(x,b+.88,y+.3) for x,b,y in pts],.51,dark)
        tube('Crease',[point(x,y-2.52*sign,.24) for x,b,y in pts],.19,crease)
    for i in np.linspace(.1,1,11):
        x,b,y=eye(i,1)
        tube('Lash',[(x,b+.73,y),(x+s*.9,b+1.55,y-.68),(x+1.51*s,b+1.74,y-1.32)],[.26,.2,.06],hair,5)
    tube('Eyebrow',[point(s*(16.8+11.5*i),79+2.3*i*i+.6*i,.68) for i in ts],np.interp(ts,[-1,-.6,.36,1],[1.28,2,1.75,.34]),hair,10)
    tube('Lip line',[point(s*i,122+.001*i*i+.36*cos(.53*i),.6) for i in np.linspace(0,14.6,23)],.36,red)
loft('Hair',[(55,0,-11,29,22),(76,0,-15,42,34),(97,0,-22,44,30),(111,0,-28,41,26),(130,0,-30,39,24),(151,0,-30,24,18)],hair,.95,1.24)
for s in [-1,1]:
    for j in range(10):
        t=np.linspace(0,1,49);a=t*14+j
        x=18+j*1.54+18*np.sin(3.16*t)+3*np.cos(a)
        d=32-j*2-66*t**1.21+4*np.sin(a)
        y=53+(70+2*j)*t
        p=np.stack([s*x,d,y],-1)
        tube('Curl',p,(3.77-.16*j)*(1-t**4)+.26,shine if j%3==0 else hair,8)
        tube('Strand',p+[0,2.2,0],.33,tip,5)
    for j in range(2):
        t=np.linspace(0,1,57)
        tube('Tendril',np.stack([s*(34+11*j+7*t+3*np.cos(15*t+j)),39-j*26-25*t,70+(60+12*j)*t],-1),1.14*(1-t**3)+.13,shine,7)
part='braid'
# Three locks alternate over/under, following the back view in the sheet.
for j in range(3):
    t=np.linspace(0,1,152)
    a=7*pi*t+2*pi*j/3
    d=np.interp(t,[0,.17,.33,.58,.75,1],[-41,-64,-76,-90,-100,-100])
    p=np.stack([(14-8*t**2)*np.sin(a),d+(8-3*t)*np.sin(2*a),124+184*t],-1)
    r=11-5*t**2
    tube('Braid',p,r,shine if j==1 else hair,14)
    for k in np.linspace(0,2*pi,12,endpoint=False):
        q=p+np.stack([r*np.cos(k+1.5*t),r*np.sin(k+1.5*t),t*0],-1)
        tube('Strand',q,.46,tip if j==1 else shine,5)
loft('Tie',[(302,0,-100,12,10),(305,0,-100,12,10),(310,0,-100,11,9)],gold)
for j in range(12):
    t=np.linspace(0,1,20);a=pi*j/6
    r=6+7*np.sin(pi*t)
    tube('Switch',np.stack([r*cos(a)+2*np.sin(5*t+j),-100+r*sin(a)-t*6,309+(48+j%4*3)*t],-1),4.21*(1-t**4)+.31,shine if j%4==0 else hair)
part='head'
a=np.arange(128)[None,:]*2*pi/128
u=np.linspace(.016,pi*.5,48)[:,None]
p=np.stack([49*np.sin(u)*np.sin(a),-4+60*np.sin(u)*np.cos(a),81-60*np.cos(u)-19*np.cos(a)*np.sin(u)],-1)
net('Helmet',p,cream)
for k in [-1,0,1]:
    t=np.linspace(-pi/2,pi/2,56)
    q=np.linspace(-1,1,12)[:,None];x=15*k+(8 if k==0 else 1.65)*q
    r=np.sqrt(1-(x/49)**2)+(.061 if k==0 else .025)*(1-q**6)
    net('Raised rib',np.stack([x+0*t,-4+60*r*np.sin(t),81-60*r*np.cos(t)-19*r*np.sin(t)],-1),cream,False)
a=np.linspace(-pi,pi,120)
t=np.linspace(0,1,11)[:,None]
p=np.stack([(47+9*t)*np.sin(a),-4+(59+8*t+15*t*np.maximum(0,np.cos(a))**4)*np.cos(a),80-19*np.cos(a)+t*2-5*t*np.cos(a)],-1)
o=net('Bill',p,cream,False);o.modifiers.new('Shell','SOLIDIFY').thickness=.0045
tube('Trim',p[-1],1.4,mold)
for s in [-1,1]:
    for a in [.8,1.25,2.32]:
        box('Socket',(49*s*sin(a),-4+59*cos(a),75-19*cos(a)),(14,5,8),cream,1.7,s*a)
exec(Path('tools/sculpted/rf010b/render.py').read_text())

