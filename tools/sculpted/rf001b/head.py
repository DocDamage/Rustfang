"""RF001B. Millimetres from the patrolman's chin, +depth towards his nose."""
import bpy
import numpy as np
from math import pi
sin,cos=np.sin,np.cos

def mat(label,h,rough=.52):
    m=bpy.data.materials.new('001B | '+label)
    m.use_nodes=True
    col=np.asarray(list(bytes.fromhex(h)))/255.
    m.diffuse_color=(*((col+.055)/1.055)**2.4,1)
    sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=m.diffuse_color
    sh.inputs['Roughness'].default_value=rough
    return m

def net(name,p,m,wrap=True,cap=False):
    rows,n=p.shape[:2]
    faces=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j)
           for i in range(rows-1) for j in range(n if wrap else n-1)]
    if cap:faces.extend([tuple(reversed(range(n))),tuple(range((rows-1)*n,rows*n))])
    return make(name,p.reshape(-1,3),faces,m)

def make(name,v,faces,m):
    data=bpy.data.meshes.new(name)
    data.from_pydata(((np.asarray(v)+[0,0,1590])*[.001,-.001,.001]).tolist(),[],faces)
    data.materials.append(m)
    data.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
    data.update()
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    return ob

def oval(name,center,size,m):
    a=np.arange(26)[None,:]*pi/13
    b=np.linspace(-1.555,1.555,16)[:,None]
    return net(name,np.stack([sin(a)*cos(b),cos(a)*cos(b),sin(b)+0*a],-1)*size+center,m,True,True)

def unit(v):
    return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-7)

def line(name,p,r,m):
    p=np.array(p,float)
    d=unit(np.gradient(p,axis=0))
    e=unit(np.cross(d,np.array([.03,1,.05])))
    f=np.cross(d,e)
    a=np.arange(9)*2*pi/9
    r=np.broadcast_to(r,(len(p),))
    net(name,p[:,None,:]+r[:,None,None]*(cos(a)[None,:,None]*e[:,None,:]+sin(a)[None,:,None]*f[:,None,:]),m,True,True)

def g(x,s):
    return np.exp(-(x/s)**2)

def build():
    skin=mat('Sun tan','BC8057')
    rim=mat('Cheeks','B57650')
    crease=mat('Smile crease','8F5137')
    lip=mat('Lower lip','A46652')
    dark=mat('Nostrils','45271D')
    white=mat('Sclera','AEA397',.31)
    iris=mat('Burnt umber','573621',.24)
    pupil=mat('Pupil','160F10',.23)
    shine=mat('Catchlight','F7F2EA',.11)
    ink=mat('Brows','33241E',.68)
    fade=mat('Short fade','373035',.78)
    ash=mat('Ash','665F60',.68)
    silver=mat('Silver','A7A19E',.64)
    light=mat('Frost','CDC8C3',.6)
    # chin, square jaw angle, zygoma, skull
    profile=np.array([[0,16,65,86],[3,31,45,97],[9,43,13,101],
        [18,57,-30,99],[27,64,-59,94],[39,68,-80,94],[59,69,-97,95],
        [78,72,-104,92],[94,75,-107,91],[106,75,-108,89],[119,76,-108,92],
        [135,76,-107,96],[149,77,-102,94],[170,76,-92,88],
        [189,71,-83,78],[208,57,-70,64],[224,35,-48,42],[233,6,-16,8]])
    def extent(z):
        # Smooth the depth slope through the angular jaw and cheek planes.
        return [sum(np.interp(z+offset,profile[:,0],p)*weight
                    for offset,weight in zip(range(-6,7,2),[1,3,5,6,5,3,1]))/24
                for p in profile.T[1:]]
    def relief(x,z):
        u=abs(x)
        return (7.6*g(u-44,22)*g(z-92,16)-5.7*g(u-53,17)*g(z-67,17)
            -7*g(u-32,19)*g(z-120,12)+8*g(u-30,24)*g(z-134,7)
            +6*g(x,12)*g(z-129,10)+g(x,11.7)*(13*g(z-108,23)+18*g(z-89,16))
            +13*g(x,11)*g(z-82,8)+10*g(u-12,7)*g(z-78,6)
            -2.6*g(x,6)*g(z-66,6)+5*g(x,29)*g(z-54,16)
            +1.45*g(u-5,2.7)*g(z-64,7)-1.8*g(u-26,3.4)*g(z-51,5)
            -2.7*g(z-39,4)*g(x,20)+4.4*g(x,24)*g(z-19,12)
            -2.4*g(u-20-.41*(76-z),2.3)*g(z-62,17)
            +1.3*g(u-24-.41*(76-z),3.8)*g(z-62,17)
            -1.25*g(z-104-.016*(u-30)**2,1.4)*g(u-34,14)
            +1.4*g(z-108-.016*(u-30)**2,3.4)*g(u-34,14)
            -.9*g(z-115+.34*(u-48),1.1)*g(u-51,7)
            -.65*g(z-120+.16*(u-48),1.0)*g(u-53,7)
            -1.15*g(u-5,1.7)*g(z-141,7)
            -.79*g(z-151+.002*u*u+.54*sin(x*.22),1.2)*g(x,34)
            -.70*g(z-160+.002*u*u-.41*cos(x*.18),1.3)*g(x,38)
            -.44*g(z-170+.002*u*u-.59*cos(x*.28),1.2)*g(x,33))
    def surface(x,z):
        w,b,d=extent(z)
        n=np.sqrt(np.maximum(0,1-(x/w)**2))
        return (b+d)/2+(d-b)/2*n+relief(x,z)*np.clip(n*2,0,1)
    a=np.arange(308)[None,:]*2*pi/308
    z=np.linspace(.01,233,242)[:,None]
    w,b,d=extent(z)
    x=w*sin(a)
    y=(b+d)/2+(d-b)/2*cos(a)+relief(x,z)*np.clip(2*cos(a),0,1)
    h=z+np.maximum(1-cos(a),0)*13*g(z-17,39)
    ob=net('Patrol | jaw, nose bridge, brow ridge',np.stack([x,y,h],-1),skin,True,True)
    # Sun exposure, five o'clock shadow and orbital occlusion.
    face=mat('Facial complexion','BC8057')
    ob.data.materials[0]=face
    sh=face.node_tree.nodes.get('Principled BSDF')
    attr=face.node_tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name='Complexion'
    face.node_tree.links.new(attr.outputs['Color'],sh.inputs['Base Color'])
    noise=face.node_tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=160
    noise.inputs['Detail'].default_value=3
    bump=face.node_tree.nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=.00045
    bump.inputs['Strength'].default_value=.5
    face.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    face.node_tree.links.new(bump.outputs['Normal'],sh.inputs['Normal'])
    col=np.ones((*x.shape,4))*np.array(skin.diffuse_color)
    col[:,:,:3]*=(1-.27*g(z-31,33)-.22*g(abs(x)-32,24)*g(z-116,15)
                  -.12*g(abs(x)-46,23)*g(z-65,15))[:,:,None]
    col[:,:,0]*=1+.09*g(z-85,19)
    # Transfer only skin tones and wrinkles from the realistic study.
    # Taper the complexion away from the ears, mouth and sculpted eyelids.
    from pathlib import Path
    study=Path(__file__).resolve().parents[3]/'art/pedestrians/RF001B/concept/live-action.png'
    if study.exists():
        im=bpy.data.images.load(str(study),check_existing=True)
        width,height=im.size
        buf=np.empty(width*height*4,'f')
        im.pixels.foreach_get(buf)
        pixels=buf.reshape(height,width,4)[::-1,:,:3]
        u=(290+.433*x)*width/1723
        v=np.interp(h,[0,52,82,120,135,194,240],[146,123,109,91,84,58,36])*height/913
        i,j=u.astype(int),v.astype(int)
        tone=sum(pixels[j+dy,i+dx]*((1-abs(u-i-dx))*(1-abs(v-j-dy)))[:,:,None]
                 for dy in [0,1] for dx in [0,1])
        weight=.62*np.clip((cos(a)-.49)*2.5,0,1)*np.clip((194-h)/15,0,1)
        weight*=np.clip(h/14,0,1)*(1-g(h-124,14)*g(abs(x)-32,22))*(1-g(h-52,7))
        col[:,:,:3]+=weight[:,:,None]*(np.maximum(tone,0)**2.2-col[:,:,:3])
    # Fine stubble and sun spots sit above the photographic colour study.
    speck=np.random.default_rng(91)
    freckle=speck.normal(0,.046,x.shape)
    cheek=g(abs(x)-43,22)*g(h-98,25)
    beard=np.clip((62-h)/26,0,1)+.55*g(abs(x)-16,13)*g(h-61,6)
    shade=1+freckle-.23*cheek*(speck.random(x.shape)<.09)
    shade-=.19*beard*(.47+speck.random(x.shape))
    shade-=.18*g(h-105-.016*(abs(x)-30)**2,1.8)*g(abs(x)-33,14)
    shade-=.16*g(abs(x)-20-.41*(76-h),1.8)*g(h-62,17)
    shade-=.23*g(abs(x)-27,4)*g(h-50,5)
    col[:,:,:3]*=shade[:,:,None]
    col[:,:,0]*=1+.07*cheek-.09*beard
    c=ob.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
    c.data.foreach_set('color',col.astype('f').ravel())
    nz=np.linspace(-150,69,52)[:,None]
    width=np.interp(nz,[-150,-103,-60,-20,23,69],[114,93,79,71,67,60])
    neck=width+3*g(abs(sin(a))-.63+.002*nz,.104)
    net('Patrol | throat and sternomastoid',np.stack([neck*sin(a),neck*cos(a)-.25*(nz+60)+5*g(sin(a),.23)*g(nz+35,13),nz+0*a],-1),skin,True,True)
    t=np.linspace(-1,1,45)
    v=np.linspace(0,1,12)[:,None]
    brow_rng=np.random.default_rng(11)
    for s in [-1,1]:
        # Narrow eye openings under the prominent orbital shelf.
        ex=s*(32+14*t)
        edge=120+1.65*t
        envelope=np.maximum(0,1-t*t)**.77
        upper=edge+(3.84-.8*t)*envelope
        lower=edge-(3.55+.66*t)*envelope
        def eye_d(t,z):
            eye=86-8*t-5*t*t-.18*(z-120)**2
            bed=surface(32+14*t,z)
            blend=np.maximum(0,1-t*t)**.8
            return bed+.15+blend*np.maximum(eye-bed,1.9)
        ez=lower+(upper-lower)*v
        net('Patrol | almond sclera',np.stack([ex+0*v,eye_d(t,ez),ez],-1)[:,::s],white,False)
        for r,m,advance in [(6.15,pupil,.19),(5.55,iris,.32),(2.8,pupil,.5)]:
            j=np.linspace(-1,1,30)
            half=np.sqrt(1-j*j)*r
            lo=np.maximum(120.6-half,np.interp(j*r/14,t,lower))
            hi=np.minimum(120.6+half,np.interp(j*r/14,t,upper))
            k=lo+(hi-lo)*v
            net('Patrol | iris',np.stack([s*(32+r*j)+0*v,eye_d(j*r/14,k)+advance,k],-1)[:,::s],m,False)
        oval('Catchlight',(s*32-1.1,eye_d(-s*1.1/14,122)+.7,122),(.7,.36,.7),shine)
        for level,direction in [(upper,1),(lower,-1)]:
            zz=level+direction*v*(7 if direction==1 else 10)
            ledge=eye_d(t,level)-surface(ex,level)
            yy=surface(ex,zz)+ledge*(1-v)**2-.33*v+1.65*sin(v*pi)*envelope
            yy-=1.12*g(v-.55,.13)*envelope
            yy+=.66*g(v-.1,.1)*envelope
            order=s*direction
            lid=net('Patrol | sculpted lid',np.stack([ex+0*v,yy,zz],-1)[:,::order],face,False)
            tone=np.ones((*zz.shape,4))*np.array(skin.diffuse_color)
            tone[:,:,:3]*=(.85-.46*g(v-.55,.085)*envelope-.23*g(v,.09)-
                            .18*g(t+.75,.45)+.14*v)[:,:,None]
            tone[:,:,0]*=1.09
            lcol=lid.data.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
            lcol.data.foreach_set('color',tone[:,::order].astype('f').ravel())
            line('Waterline',np.c_[ex,eye_d(t,level)+.32,level],.18+.65*envelope,ink if direction==1 else crease)
        bx=s*(32+23*t)
        bz=132.3+2.3*t+1.6*cos(2*t)+.22*sin(9*t)+.34*s
        thick=(3.84+.42*sin(t*13))*(1-.31*t)*np.maximum(.01,1-t**6)**.73
        zz=bz+(2*v-1)*thick
        net('Patrol | dense brow',np.stack([bx+0*v,surface(bx,zz)+.15+.7*sin(pi*v),zz],-1)[:,::s],ink,False)
        br=brow_rng.uniform(-1,.94,(1,115))
        q=np.linspace(0,1,6)[:,None]
        index=br+q*brow_rng.uniform(.12,.35,br.shape)
        zhair=np.interp(index,t,bz)+(q-.5)*(1.1-.58*br)*np.interp(index,t,thick)+brow_rng.uniform(-2.7,2.7,br.shape)
        xx=s*(32+23*index)
        yy=surface(xx,zhair)+.64+.58*sin(pi*q)
        ribbon=np.stack([np.stack([xx+w*(.035+.15*sin(pi*q)),yy,zhair],-1) for w in [-1,1]],2)
        make('Patrol | brow hairs',ribbon.transpose(1,0,2,3).reshape(-1,3),
             [(i,i+1,i+3,i+2) for i in range(0,115*12,2) if i%12!=10],ink)
        oval('Nostril',(s*10,surface(s*10,76)+.4,76),(4.65,1.38,2.22),dark)
        oval('Ear',(s*78,-4,87),(12,14,28),skin)
        oval('Concha',(s*84,4.2,88),(5,7,15),crease)
        p=np.linspace(-1.22,3.97,42)
        taper=sin(np.linspace(0,pi,len(p)))**.56
        line('Ear helix',np.c_[s*(80+8.3*cos(p)+1.4*sin(p)),6+2*sin(p),88+22*sin(p)],.12+2.56*taper,rim)
        line('Antihelix',np.c_[s*(81+4*cos(p)+1.1*sin(p)),8+2*taper,87+13*sin(p)],.09+1.77*taper,skin)
    x=28*t
    seam=52-1.17*t*t+.56*cos(5*t)-1.16*g(t,.13)+.33*t
    for direction,m in [(1,crease),(-1,lip)]:
        zz=seam+direction*v*(1-t*t)*(6.25-.94*g(t,.17) if direction==1 else 8.6)
        yy=surface(x,zz)+2.2*(1-t*t)*(1-v+sin(v*pi))+.08+.21*cos(61*t)*sin(pi*v)
        net('Patrol | lip',np.stack([x+0*v,yy,zz],-1)[:,::direction],m,False)
    line('Mouth line',np.c_[x,surface(x,seam)+2.4*(1-t*t)+.4,seam],.25+.65*(1-t*t),dark)
    # Receding temples and dark fade taper down behind the ear.
    def hairline(a):
        return np.interp(np.arccos(cos(a)),[0,.27,.63,.84,1.04,1.18,1.29,1.5,1.74,2,2.5,pi],
                         [190,195,195,184,156,142,99,115,111,76,42,31])+1.1*sin(19*a)+.83*sin(29*a)
    a=np.arange(122)[None,:]*2*pi/122
    q=np.linspace(0,1,63)[:,None]
    z=hairline(a)*(1-q)+233*q
    w,b,d=extent(z)
    offset=1+6*q+1.2*sin(66*a+8*q)*q
    cap=net('Patrol | tapered fade',np.stack([(w+offset)*sin(a),(b+d)/2+((d-b)/2+offset)*cos(a),z+5*q],-1),fade,True,True)
    rng=np.random.default_rng(1001)
    # Curved packs of short bristles. Wind up and backward from the front
    # hairline and flatten behind the crown. Each tuft has a pointed tip.
    for layer,dye in enumerate([ash,silver,light,fade]):
        n=1830
        a=rng.uniform(-pi,pi,n)
        t=rng.uniform(.01,.94,n)
        a[:630]=rng.uniform(-1.1,1.1,630)
        t[:630]=rng.uniform(.0,.82,630)
        z=hairline(a)*(1-t)+233*t
        w,b,d=extent(z)
        root=np.stack([(w+5*t+1.3)*sin(a),(b+d)/2+((d-b)/2+5*t+1.3)*cos(a),z+4*t-1.6],-1)
        top=np.clip((z-157)/45,0,1)
        crest=np.clip(cos(a),0,1)**3
        length=(.59+rng.random(n)*.41)*(11+top*(19+29*crest))
        lean=sin(a)*.33+.21*sin(a*10)+rng.normal(0,.071,n)
        direction=np.stack([lean-.22*crest,-.58-.62*top+.42*crest,.88-.46*top*(1-cos(a))],-1)
        bend=np.stack([sin(a)*.36+.31*cos(a*5)+.32*crest,.74*cos(a),.38*top],-1)
        u=np.linspace(0,1,7)[:,None,None]
        path=root+length[:,None]*(u*direction+sin(u*pi)*bend*.55)
        path[:,:,0]+=sin(2*pi*u[:,:,0])*crest*3.1
        target=244+19*crest+10*cos(a*15)+rng.uniform(-4,2,n)
        path[:,:,2]-=u[:,:,0]*np.maximum(path[-1,:,2]-target,0)
        across=unit(np.cross(direction,[0,1,0]))
        side=unit(np.cross(direction,across))
        radius=(1.14+top*1.48)*rng.uniform(.23,1,n)*[1,.62,.27,.55][layer]
        if layer in (1,2):
            radius*=.18+.82*np.clip((z-101)/75,0,1)
        angle=np.arange(4)*pi/2
        normal=cos(angle)[None,:,None]*across[:,None,:]+sin(angle)[None,:,None]*side[:,None,:]
        points=path[:,:,None,:]+normal[None,:,:,:]*(radius[None,:]*(1.01-u[:,:,0])**.72)[:,:,None,None]
        v=points.transpose(1,0,2,3).reshape(-1,3)
        faces=[(i+j,i+(j+1)%4,i+4+(j+1)%4,i+4+j) for i in range(0,n*28,4) if i%28!=24 for j in range(4)]
        make('Patrol | brushed silver '+str(layer),v,faces,dye)

