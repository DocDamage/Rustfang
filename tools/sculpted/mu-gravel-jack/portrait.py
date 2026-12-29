"""Sculpt the heavy orbital planes, wavy mullet and stitched boar trucker cap."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, guide, linear, material, net, paint, section, spline, surface, tube


SKULL = [(20,9,-7,17),(28,24,-10,34),(39,34,-10,44),(51,35,-9,47),
         (63,35,-9,46),(72,36.6,-9,44),(82,35.8,-7,43),(93,33,-6,40),
         (106,31,-2,37),(117,26,3,32),(125,15,9,25),(129,2,15,17)]
EYE_Y = 66.55
EYE_X = 13.02


def smooth(a, b, value):
    t = np.clip((value-a)/(b-a),0,1)
    return t*t*(3-2*t)


def read(path):
    image=oiio.ImageBuf(str(path))
    assert image.read(), image.geterror()
    return image.get_pixels(oiio.FLOAT)[...,:3]


def sample(image, x, y):
    col=np.clip(x,0,image.shape[1]-1.001)
    row=np.clip(y,0,image.shape[0]-1.001)
    i,j=col.astype(int),row.astype(int)
    u,v=(col-i)[...,None],(row-j)[...,None]
    return (image[j,i]*(1-u)+image[j,i+1]*u)*(1-v)+(image[j+1,i]*(1-u)+image[j+1,i+1]*u)*v


def portrait(image, x, y):
    return linear(sample(image,652+x/.113,(y-22)/.113))


def profile(x,y,c):
    width, center, radius=np.moveaxis(spline(SKULL,y),-1,0)
    u=np.abs(x)
    front=np.maximum(c,0)**.57

    def swell(cx,cy,rx,ry):
        return front*np.exp(-((u-cx)/rx)**2-((y-cy)/ry)**2)

    d=center+radius*c
    d+=5.5*swell(13,60.1,10,4.8)-4.95*swell(13.1,66.5,8,3.5)
    d+=6.1*swell(24,75,12,9)+2.1*swell(21,81,11,6)
    d-=1.8*swell(24,96,7.5,9)
    d+=13.2*swell(0,73,6.6,13.3)+11.5*swell(0,77.1,6.5,4.9)
    d+=7.9*swell(7.1,78.1,4.9,3.4)-2.4*swell(6.3,80.1,2.65,1.26)
    d+=2.5*swell(2.4,84.9,2.1,4.5)+3.8*swell(0,88,15,5.2)
    lip=95.6+.37*np.cos(u*.27)-.016*u*u
    d+=front*np.exp(-(u/12.2)**8)*(2.7*np.exp(-((y-lip+2.18)/1.37)**2)
                                  +3.15*np.exp(-((y-lip-1.7)/1.63)**2))
    d+=6.3*swell(0,108,16,8)+3.0*swell(20,105,9,11)
    return d


def front(x,y):
    width=spline(SKULL,y)[...,0]
    return profile(x,y,np.sqrt(1-np.clip(x/width,-.998,.998)**2))


def eye_limits(t):
    arc=np.sqrt(np.maximum(0,1-t*t))
    center=EYE_Y+.07*t+.31*t*t
    return center-1.27*arc,center+1.20*arc


def mouth_limits(t):
    arc=np.sqrt(np.maximum(0,1-t*t))
    center=91.65-2.70*t*t
    return center-2.00*arc,center+2.52*arc


def openings(x,y,c):
    eye=(abs(x)-EYE_X)/7.18
    y1,y2=eye_limits(eye)
    smile=x/11.3
    y3,y4=mouth_limits(smile)
    return (c>.53)&(((abs(eye)<.98)&(y>y1)&(y<y2))|((abs(smile)<.98)&(y>y3)&(y<y4)))


def head(skin, image, rng):
    y=np.linspace(20,129,352)[:,None]
    a=np.arange(456)[None,:]*TAU/456
    c=np.cos(a)
    x=spline(SKULL,y)[...,0]*np.sin(a)
    y=y+np.zeros_like(x)
    d=profile(x,y,c)+.036*np.sin(11*x+8*y)*np.cos(2.7*y)
    holes=openings(x,y,c)
    h,w=x.shape
    faces=[]
    for i in range(h-1):
        for j in range(w):
            k=(j+1)%w
            if not (holes[i,j] and holes[i,k] and holes[i+1,j] and holes[i+1,k]):
                faces.append((i*w+j,i*w+k,(i+1)*w+k,(i+1)*w+j))
    faces.extend([tuple(range(w)),tuple(range((h-1)*w,h*w))])
    skull=surface('Gravel Jack | orbital, cheek and muzzle sculpt',np.stack([x,d,y],-1),faces,skin,'head')
    base=np.array(skin.diffuse_color[:3])
    side=(.77+.14*c+.043*np.cos(.27*y+.36*x)+rng.normal(0,.023,x.shape))[...,None]*base
    photo=portrait(image,x,y)*1.22
    mask=smooth(.18,.67,c)*smooth(48,60,y)*smooth(130,116,y)
    paint(skull,side*(1-mask[...,None])+photo*mask[...,None],8,180)
    skull['surfaceProfile']='skin pores'

    orbit=material('Eye | clear cornea over warm sclera','a18875',.26,coat=.32)
    lid=material('Skin | lower lid waterline','9b6450',.43,coat=.10)
    lash=material('Brow | dense chestnut lashes','301914',.68)
    ear_skin=material('Skin | auricle and lobe','a9694e',.62)
    hollow=material('Skin | auricular concha and canal','713d31',.62)
    for i,s in enumerate((1,-1)):
        t=np.linspace(-1,1,62)[None,:]
        f=np.linspace(0,1,30)[:,None]
        xx=s*(EYE_X+7.38*t)
        u,v=eye_limits(t)
        yy=u+(v-u)*f
        xx,yy=np.broadcast_arrays(xx,yy)
        dd=front(xx,yy)+.28+1.18*np.sin(np.pi*f)*np.sqrt(1-t*t)
        dd+=.55*np.exp(-((abs(xx)-EYE_X)/2.5)**2-((yy-EYE_Y)/1.6)**2)
        globe=net('Sclera | limbus and forward brown gaze',np.stack([xx,dd,yy],-1),orbit,'head',wrap=False)
        paint(globe,portrait(image,xx,yy)*1.28,785+i*73,184,wrap=False)
        for top,mat in ((True,lash),(False,lid)):
            xe=xx[0]; ye=(u if top else v)[0]; de=front(xe,ye)+.40
            tube('Upper eyelid | lash root' if top else 'Lower eyelid | tear line',
                 np.c_[xe,de,ye],.115+(.20 if top else .13)*(1-t.ravel()**2),mat,'head',sides=7)
        ball('Auricle and stretched lobe',(s*34.6,1.7,82),np.array([5.2,8.7,12.8]),ear_skin,'head',sides=40)
        ball('Auricle | concha shadow',(s*38.5,5.2,82),np.array([1.9,4.5,6.8]),hollow,'head',sides=24)
        t=np.linspace(0,TAU,56)
        tube('Auricle | rolling helix',np.c_[s*(37.3+.80*np.cos(t)),3.8+5.8*np.cos(t),81+10.3*np.sin(t)],
             1.26+.44*np.sin(t)**2,ear_skin,'head',sides=8,closed=True)
        tube('Auricle | branching antihelix',guide([(s*38.4,3.5,87),(s*39.3,5.8,83),
             (s*39.2,5,79),(s*38.3,2.5,75)]),.89,ear_skin,'head',sides=8)

    cavity=material('Mouth | gum and cheek shadow','371b16',.52)
    enamel=material('Mouth | aged enamel','c0a180',.38,coat=.13)
    t=np.linspace(-1,1,74)[None,:]
    f=np.linspace(0,1,36)[:,None]
    xx=11.5*t
    upper,lower=mouth_limits(t)
    yy=upper+(lower-upper)*f
    xx,yy=np.broadcast_arrays(xx,yy)
    smile=net('Mouth | smile aperture and aligning enamel',np.stack([xx,front(xx,yy)+.28,yy],-1),
              cavity,'head',wrap=False)
    paint(smile,portrait(image,xx,yy)*1.18,785,225,wrap=False)
    for i,x in enumerate((-8.5,-6.5,-4.8,-2.8,-.85,1.10,2.95,4.82,6.55,8.42)):
        y=90.5-.91*(x/8.5)**2+.20*np.sin(i*1.45)
        ball('Incisor | individual enamel crown',(x,front(x,y)-.64,y),np.array([.89,.77,1.08]),enamel,'head',sides=14)

    neck_rows=[(111,0,-9,25,29),(123,0,-9,27,34),(137,0,-8,30,36),
               (151,0,-7,32,41),(167,0,-7,41,45),(182,0,-6,52,48),
               (196,0,-7,62,51),(217,0,-8,70,54)]
    h=np.linspace(111,217,110)[:,None]
    a=np.arange(254)[None,:]*TAU/254
    points=section(neck_rows,h,a,.96)
    x,d,y=np.moveaxis(points,-1,0)
    c=np.maximum(0,np.cos(a))
    d+=c*(2.4*np.exp(-(x/5)**2-((y-141)/8.4)**2)+2.25*np.exp(-((abs(x)-(.42*(y-123)+6))/4)**2-((y-145)/22)**2))
    throat=net('Throat | mandible tendon, larynx and clavicles',points,skin,'neck')
    pigment=base*(.83+.13*np.cos(a)+rng.normal(0,.024,x.shape))[...,None]
    projected=portrait(image,x,np.minimum(y,153))*1.12
    m=smooth(.07,.63,np.cos(a))*smooth(116,127,y)*smooth(163,150,y)
    # Crossed connecting rods wrap around the side facing the cap's nylon mesh.
    u=(a-.76)*23
    v=y-143
    rods=np.maximum(np.exp(-((v-.79*u)/.54)**2),np.exp(-((v+.82*u)/.54)**2))
    rods*=smooth(8.9,7.4,abs(u))*smooth(10,8,abs(v))
    caps=np.exp(-((abs(u)-7.4)/2.22)**4-((abs(v)-6.7)/1.32)**4)
    tattoo=(np.maximum(rods,caps)*.72)[...,None]
    color=pigment*(1-m[...,None])+projected*m[...,None]
    paint(throat,color*(1-tattoo)+tattoo*linear(np.array([.258,.218,.187])),500,350)


def hair_strokes(name,paths,material,part='head'):
    vertices=[]
    faces=[]
    for points,radius in paths:
        start=len(vertices)
        length=len(points)
        for i,(x,d,y) in enumerate(points):
            r=radius*(1-.82*i/(length-1))
            vertices.extend(((x-r,d,y),(x+r,d,y),(x,d+r,y)))
        for i in range(length-1):
            for j in range(3):
                k=(j+1)%3
                a=start+i*3
                faces.append((a+j,a+k,a+k+3,a+j+3))
    if faces:
        surface(name,vertices,faces,material,part)


def facial_hair(image,rng):
    shades=[material('Hair | beard '+n,c,.72) for n,c in [('mass','322015'),('brown','4e3220'),
            ('copper','885a38'),('gray','a3876c'),('shade','26180f')]]
    y=np.linspace(79,135,142)[:,None]
    t=np.linspace(-1,1,275)[None,:]
    extent=spline([(79,33),(95,35),(106,35),(115,31),(125,24),(132,14),(135,3)],y)[...,0]
    x=extent*t; y=y+np.zeros_like(x)
    jaw=smooth(77,103,y)*smooth(1,.9,abs(t))
    y+=2.6*np.sin(t*9.1)*smooth(113,135,y)
    d=front(x,y)+jaw*(2.6+8.8*np.sqrt(1-t*t))+1.6*np.sin(1.8*np.pi*t+.098*y)*jaw
    d+=2.1*smooth(118,132,y)*smooth(1,.1,abs(t))
    min_y=100.5-.60*abs(x)-.07*abs(x)**1.3
    min_y=np.maximum(min_y,85+(1-smooth(11,17,abs(x)))*14.4)
    kept=(y>min_y)&(y>83)
    h,w=x.shape
    faces=[]
    for q in range(h-1):
        for k in range(w-1):
            if kept[q,k] and kept[q,k+1] and kept[q+1,k] and kept[q+1,k+1]:
                a=q*w+k
                faces.append((a,a+1,a+1+w,a+w))
    beard=surface('Beard | shaped chin volume and wiry cheek blend',np.stack([x,d,y],-1),faces,shades[0],'head')
    m=(smooth(1,.65,abs(t))*smooth(135,124,y))[...,None]
    base=np.array(shades[0].diffuse_color[:3])
    paint(beard,portrait(image,x,y)*1.05*m+base*(1-m),500,180,wrap=False)
    beard['surfaceProfile']='coarse beard'
    paths=[[] for _ in shades]
    for _ in range(5700):
        i,j=rng.integers(0,h),rng.integers(0,w)
        if kept[i,j]:
            xx,dd,yy=x[i,j],d[i,j],y[i,j]
            length=rng.uniform(.85,5.4)*smooth(82,110,yy)+.6
            curve=rng.uniform(-1.2,1.2)-.09*np.sign(xx)*length
            p=[(xx,dd-.18,yy),(xx+.36*curve,dd+.59,yy+.43*length),
               (xx+.83*curve,dd+rng.uniform(.45,1.25),yy+.8*length),(xx+curve,dd+.22,yy+length)]
            pick=rng.choice(5,p=[.28,.315,.126,.063,.216])
            paths[pick].append((p,rng.uniform(.048,.115)))
    for s in (1,-1):
        for _ in range(660):
            xx=s*rng.uniform(.55,18.1)
            u=abs(xx)
            yy=82.7+.026*(u+1)**2+rng.normal(0,.84)
            dd=front(xx,yy)
            f=rng.uniform(1.75,4.5)
            paths[rng.choice(5,p=[.24,.32,.16,.05,.23])].append(([(xx,dd-.08,yy),
                (xx+s*.24*f,dd+1.1,yy+.42*f),(xx+s*.63*f,dd+.8,yy+f)],rng.uniform(.06,.145)))
    for i,strands in enumerate(paths):
        hair_strokes('Whiskers | beard and moustache '+str(i),strands,shades[i])


def mullet(rng):
    shades=[material('Hair | mullet '+n,c,.75) for n,c in [('root','332119'),('dark','352218'),
            ('chestnut','4c2c1b'),('auburn','694225'),('copper','8f5a36'),('ash','a28468')]]
    for mat in shades:
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.22
    h=np.linspace(43,81,62)[:,None]
    a=np.linspace(1.27,TAU-1.27,112)[None,:]
    x=spline(SKULL,h)[...,0]*np.sin(a)
    y=h+np.zeros_like(x)
    d=profile(x,y,np.cos(a))+1.8*np.cos(a)
    scalp=np.stack([x+1.1*np.sin(a),d,y],-1)
    net('Mullet | scalp hair under rear cap opening',scalp,shades[0],'head',wrap=False)
    h=np.linspace(43,146,100)[:,None]
    a=np.linspace(.97,TAU-.97,124)[None,:]
    rows=[(43,0,-9,25,33),(60,0,-10,31,39),(82,0,-13,34,43),
          (102,0,-19,40,44),(122,0,-22,43,45),(134,0,-24,42,43),(144,0,-24,37,37),(146,0,-26,28,29)]
    q=section(rows,h,a,.96,1.9)
    q[:,:,2]+=5.9*np.cos(2*a)*smooth(117,146,h)+2.9*np.sin(15.3*a)*smooth(129,145,h)
    q[:,:,0]+=2.2*np.sin(11*a+.12*h)*smooth(74,107,h)
    q[:,:,1]-=3.9*smooth(70,123,h)*(abs(np.sin(a))>.70)
    q[:,:,1]-=11.3*smooth(43,52,h)*smooth(96,73,h)*np.maximum(0,-np.cos(a))
    net('Mullet | scalp to shoulder backing',q,shades[0],'head',wrap=False)
    fibers=[[] for _ in shades]
    for i in range(99):
        angle=.72+(TAU-1.44)*i/98+rng.uniform(-.034,.034)
        start=rng.uniform(47,64)
        end=rng.uniform(113,154)
        t=np.linspace(0,1,34)
        y=start+(end-start)*t+2*np.sin(t*10.5+angle*3.2)*t
        c=angle+.11*np.sin(2.6*TAU*t+angle*5)*t+.16*np.sin(angle)*t
        base=section(rows,np.clip(y,43,146),c,.93,1.3)
        curl=2.7*np.sin(2.25*TAU*t+angle*4.3)*t+6.3*smooth(.79,1,t)
        base[:,0]+=(.7+curl)*np.sin(c)
        base[:,1]+=(.7+curl)*np.cos(c)
        base[:,1]-=10.6*smooth(43,52,y)*smooth(96,73,y)*np.maximum(0,-np.cos(c))
        base[:,2]=y
        mat=shades[rng.choice((1,2,3),p=(.34,.53,.13))]
        thick=(.19+1.52*np.sin(np.pi*t)**.85)*rng.uniform(.66,1.72)
        tube('Mullet | tapered S-wave lock',base,thick,mat,'head',sides=8,twist=7.9)
        for _ in range(32):
            j=rng.integers(2,25); count=min(34-j,rng.integers(5,12))
            a=rng.uniform(-np.pi,np.pi)
            p=base[j:j+count]+(thick[j:j+count]+.2)[:,None]*np.array([np.sin(a),np.cos(a),0])
            fibers[rng.choice((1,2,3,4,5),p=(.22,.33,.31,.125,.015))].append((p,rng.uniform(.065,.145)))
    for i,paths in enumerate(fibers):
        hair_strokes('Mullet fiber | '+str(i),paths,shades[i])
    for s in (1,-1):
        for j in range(14):
            b=rng.uniform(-1,1)
            lift=rng.uniform(-2.2,5.3)
            depth=rng.uniform(-3.9,3.9)
            path=guide([(s*(34+1.1*b),7+depth,64+lift),
                        (s*(37+b),11+depth,72+5*b+lift),
                        (s*(39+1.3*b),9+depth,81+6*b+lift),
                        (s*(41+b),6+depth,83+7*b+lift),
                        (s*(43+2.4*b),2+depth,81+9*b+lift)],36)
            t=np.linspace(0,1,len(path))
            radius=.09+.85*np.sin(np.pi*t)**.81
            tube('Mullet | curled temple lock',path,radius,shades[(j%3)+1],'head',sides=8,twist=6.2)


def trucker(image,rng):
    canvas=material('Hat | terracotta washed canvas','ae512b',.79)
    mesh=material('Hat | tobacco nylon mesh','8a7452',.78)
    seam=material('Hat | sand double thread','ba8d5d',.83)
    lining=material('Hat | sweatband and bill underside','543022',.84)
    rows=[(11,0,-7,2,3),(12,0,-7,9,15),(16,0,-7,20,27),(22,0,-7,28,36),
          (30,0,-7,34,42),(42,0,-8,38,45),(52,0,-9,39.3,46),(61,0,-9,39.5,43.8)]
    h=np.linspace(11,61,128)[:,None]; a=np.arange(218)[None,:]*TAU/218
    q=section(rows,h,a,.93)
    q[:,:,2]-=9.7*smooth(40,61,h)*np.maximum(np.cos(a),0)**2
    q[:,:,1]-=10.3*smooth(19,29,h)*smooth(61,51,h)*np.maximum(-np.cos(a),0)**1.24
    x,d,y=np.moveaxis(q,-1,0)
    hole=abs(a-pi)/.57
    opening=(hole<1)&(y>61.8-12.0*np.sqrt(np.maximum(0,1-hole*hole)))
    w=q.shape[1]
    faces=[]
    for i in range(q.shape[0]-1):
        for j in range(w):
            k=(j+1)%w
            if not (opening[i,j] and opening[i,k] and opening[i+1,j] and opening[i+1,k]):
                faces.append((i*w+j,i*w+k,(i+1)*w+k,(i+1)*w+j))
    crown=surface('Trucker | worn two-panel canvas and four-panel mesh crown',q,faces,canvas,'head')
    front_mask=smooth(.28,.65,np.cos(a))
    orange=np.array(canvas.diffuse_color[:3])
    tan=np.array(mesh.diffuse_color[:3]); thread=1+.23*np.sin(4.8*x+3.1*y)*np.sin(6.3*y+1.5*d)
    worn=1+.14*np.cos(.26*x+.23*y)+rng.normal(0,.085,x.shape)
    hole=(.48+.52*(np.sin(3.8*x+2.97*d+3*y)*np.sin(4.3*x-2.9*d-2.74*y)>.01))
    back=tan*(thread*worn*hole)[...,None]
    px=652+x/.113
    py=(y-21)*8.9+6*np.sin(np.clip(x/42,-1,1)*np.pi/2)**2
    ref=linear(sample(image,px,py))*1.18
    photo=smooth(7,20,py)*smooth(205,187,py)*smooth(19,14,abs(x))
    field=ref*photo[...,None]+orange*(thread*worn)[...,None]*(1-photo[...,None])
    color=field*front_mask[...,None]+back*(1-front_mask[...,None])
    paint(crown,color,500,472)
    crown['surfaceProfile']='canvas and nylon weave'
    for angle in (-1.12,0,1.12,2.1,3.14,4.19):
        hs=np.linspace(12,60,65)
        theta=angle+np.zeros_like(hs)
        path=section(rows,hs,theta,.93)
        path[:,2]-=9.7*smooth(40,61,hs)*max(0,np.cos(angle))**2
        path[:,1]-=10.3*smooth(19,29,hs)*smooth(61,51,hs)*max(0,-np.cos(angle))**1.24
        path[:,:2]+=.32*np.array([np.sin(angle),np.cos(angle)])
        tube('Trucker | crown felled seam',path,.175,seam,'head',sides=6)
    t=np.linspace(-1,1,100)[None,:]; u=np.linspace(0,1,31)[:,None]
    xx=35.9*t*(1+.064*np.sin(np.pi*u)); dd=(23.1+11.5*(1-t*t))+(31.6*(1-t*t)**.89+7.2)*u
    yy=46.9+.0107*xx*xx+6.2*u+2.7*u*u*(1-t*t)
    bill=net('Trucker | curved cloth and laminated visor',np.stack([xx+0*u,dd,yy],-1),canvas,'head',wrap=False)
    b=bill.modifiers.new('Canvas and bill thickness','SOLIDIFY'); b.thickness=.0025
    paint(bill,(.87+.09*np.cos(3.71*xx+9*u)+rng.normal(0,.10,xx.shape))[...,None]*orange,785,280,wrap=False)
    underside=net('Trucker | dark visor underside',np.stack([xx+0*u,dd-.07,yy+.92],-1),lining,'head',wrap=False)
    for i in (10,18,26,30):
        tube('Trucker | curved bill lockstitch',np.c_[xx[i],dd[i],yy[i]-.23],.13 if i!=30 else .44,seam,'head',sides=7)
    ball('Trucker | covered crown button',(0,-6.4,11.8),np.array([3.2,2.7,.72]),canvas,'head')
    a=np.linspace(2.53,3.75,48)
    y=np.linspace(56.5,61.0,12)[:,None]
    x=39.5*np.sin(a)+0*y
    d=-9+(44.45+7.7*(1-((a-pi)/.61)**2))*np.cos(a)+0*y
    y=y+0*x
    strap=net('Trucker | orange adjustable snapback strip',np.stack([x,d,y],-1),canvas,'head',wrap=False)
    thickness=strap.modifiers.new('Molded snap thickness','SOLIDIFY'); thickness.thickness=.0016
    for row in (0,-1):
        tube('Trucker | molded adjuster bead',np.c_[x[row],d[row]-.13,y[row]],.28,lining,'head',sides=7)
    for j in range(10,39,4):
        p=(x[5,j],d[5,j]-.88,y[5,j])
        ball('Trucker | adjustable snap sockets',p,np.array([.81,.43,.68]),lining,'head',sides=14)
    t=np.linspace(2.57,3.72,72)
    curve=61.8-12*np.sqrt(np.maximum(0,1-((t-pi)/.57)**2))
    p=section(rows,curve,t,.93)
    p[:,1]-=.62+10.3*smooth(19,29,curve)*smooth(61,51,curve)*np.maximum(-np.cos(t),0)**1.24
    tube('Trucker | stitched open snapback rim',p,.76,seam,'head',sides=7)


def build(skin, folder):
    rng=np.random.default_rng(628813)
    image=read(folder/'portrait-source.png')
    head(skin,image,rng)
    facial_hair(image,rng)
    mullet(rng)
    trucker(image,rng)
