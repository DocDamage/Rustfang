from studio import *

def complexion(m):
    tree=m.node_tree
    sh=tree.nodes.get('Principled BSDF')
    sh.inputs['Specular IOR Level'].default_value=.21
    sh.inputs['Roughness'].default_value=.54
    sh.inputs['Subsurface Weight'].default_value=.085
    sh.inputs['Subsurface Scale'].default_value=.0016
    tex=tree.nodes.new('ShaderNodeTexCoord')
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=1050
    noise.inputs['Detail'].default_value=2.7
    tree.links.new(tex.outputs['Object'],noise.inputs['Vector'])
    bump=tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.37
    bump.inputs['Distance'].default_value=.000135
    tree.links.new(noise.outputs[0],bump.inputs['Height'])
    tree.links.new(bump.outputs[0],sh.inputs['Normal'])
    base=sh.inputs['Base Color']
    mix=tree.nodes.new('ShaderNodeMixRGB')
    mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=.44
    if base.is_linked:tree.links.new(base.links[0].from_socket,mix.inputs[1])
    else:mix.inputs[1].default_value=base.default_value
    val=tree.nodes.new('ShaderNodeMapRange')
    val.inputs['To Min'].default_value=.24
    val.inputs['To Max'].default_value=1.65
    tree.links.new(noise.outputs[0],val.inputs[0])
    tree.links.new(val.outputs[0],mix.inputs[2])
    macro=tree.nodes.new('ShaderNodeTexNoise')
    macro.inputs['Scale'].default_value=112
    macro.inputs['Detail'].default_value=4
    tree.links.new(tex.outputs['Object'],macro.inputs[0])
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for stop,c,at in zip(ramp.color_ramp.elements,[(.74,.58,.52,1),(1.2,1.22,1.18,1)],[.24,.73]):
        stop.position=at;stop.color=c
    tree.links.new(macro.outputs[0],ramp.inputs[0])
    mottled=tree.nodes.new('ShaderNodeMixRGB')
    mottled.blend_type='MULTIPLY';mottled.inputs[0].default_value=.36
    tree.links.new(mix.outputs[0],mottled.inputs[1])
    tree.links.new(ramp.outputs[0],mottled.inputs[2])
    tree.links.new(mottled.outputs[0],base)

def build():
    # Local face coordinates prior to the small roll of the head.
    table=[[34,3,-16,-8],[43,23,-43,6],[57,33,-52,17],[75,36,-55,27],
           [87,37,-54,28],[98,37,-50,32],[107,35,-46,34],[116,33,-38,37],
           [125,31,-26,39],[131,28,-15,39],[135,24,-8,37],[138.5,18,1,33],[140,12,7,29],[140.6,4,14,22]]
    def pose(x,d,z):
        x,d,z=np.broadcast_arrays(x,d,z)
        return np.stack([.996*x+.088*(z-101)-.5,d,101+.996*(z-101)-.088*x],-1)
    def mouth(x):
        return 114.3+3.15*(abs(x)/13)**2.2+.42*g(x,1.45)
    def lids(q):
        q=np.clip(q,0,1)
        arch=np.sin(pi*q)**.8
        line=90.54-.43*q
        return line-2.82*arch*(1.13-.27*q),line+1.64*arch*(.85+.3*q)
    def depth(x,z,n):
        x,z,n=np.broadcast_arrays(x,z,n)
        w,b,f=interp(table,z.ravel()).reshape(3,*z.shape)
        u=abs(x)
        d=(f+b)/2+(f-b)/2*n
        # Malar fat, submalar hollow, jaw, chin and muzzle.
        r=5.3*g(u-21,13)*g(z-99,21)+2.25*g(u-21,11)*g(z-101,7)
        r-=1.35*g(u-24,8)*g(z-116,9)
        r+=3.15*g(u,17)*g(z-113,9)-1.45*g(u,11)*g(z-123,3.3)+2*g(u,11)*g(z-131,6)
        r-=.44*g(u-10-.48*(z-104),2.3)*g(z-110,6)
        # Orbital socket and upper tarsal fold.
        r+=2.7*g(u-16,12)*g(z-80,4.3)-3.5*g(u-17,11)*g(z-89,7)
        r+=3.3*g(u-17,8.8)*g(z-89,5.4)
        top,low=lids((u-8.3)/17.7)
        r+=g(u-17,7.4)*(.73*g(z-top+1.2,1.4)-.35*g(z-top+3.1,1.1)+.44*g(z-low-1.1,1.3))
        # Nasal bridge, tip, alae, nostrils and philtrum.
        r+=7.7*g(u,4.9)*g(z-90,12)+9*g(u,5.2)*g(z-96,5.8)
        r+=5*g(u-6,3.4)*g(z-100,3.5)-2.25*g(u-4.2,1.65)*g(z-101,1.32)
        r+=1.7*g(u,2.1)*g(z-102,2.9)+.51*g(u-2,1.35)*g(z-106,3.5)
        q=z-mouth(x)
        mask=smooth(u,13.5,5.8)
        r+=mask*(4.2*g(q+2.15+.45*g(u-3,1.8),2.6)+3.5*g(q-2.55,2.7)-1.72*g(q,.63))
        r-=.72*g(u-12,1.85)*g(q,2.7)
        return d+smooth(n,.12,.85)*r
    def surface(x,z):
        x,z=np.broadcast_arrays(x,z)
        w=interp(table,z.ravel())[0].reshape(z.shape)
        return depth(x,z,np.sqrt(np.maximum(0,1-(x/w)**2)))
    y=np.linspace(34,140.6,419)
    w=interp(table,y)[0][:,None]
    a=np.arange(640)*2*pi/640
    n=np.cos(a);x=w*np.sin(a);h=y[:,None]+0*x
    f=depth(x,h,n)
    h-=smooth(h,110,141)*(1-smooth(n,.02,.92))*6
    p=pose(x,f,h)
    m=material('Portrait • skin and cosmetics','BA7651',.55)
    ob=rings('Facial planes • jaw, lids, lips and nose',p,m)
    pix=np.empty(1728*910*4,'f');ref.pixels.foreach_get(pix)
    pix=pix.reshape(910,1728,4)[::-1,:,:3]
    def sample(xx,yy):
        xx=xx+276.5;yy=yy-.5
        i=xx.astype(int);j=yy.astype(int)
        return sum(pix[j+l,i+k]*((1-abs(xx-i-k))*(1-abs(yy-j-l)))[...,None] for l in [0,1] for k in [0,1])**2.2
    c=sample(p[:,:,0],p[:,:,2])
    blend=smooth(n,.32,.67)*smooth(h,52,62)*smooth(h,142,134)
    col=rgb('B8734F')*(1-blend[...,None])+c*.93*blend[...,None]
    # Replace photographed eye pixels with local skin tones under the new aperture.
    u=abs(x)
    q=(u-8.3)/17.7
    top,low=lids(q)
    zone=smooth(u,5.9,9)*smooth(u,29.3,25)*smooth(h,top-3.8,top-.5)*smooth(h,low+3.1,low+.2)*smooth(n,.25,.68)
    natural=rgb('AC6842')*(1-.52*g(h-top,1.4)-.24*g(h-low,1.1))[...,None]
    col=col*(1-zone[...,None])+natural*zone[...,None]
    # Irregular melanin flecks, concentrated across the upper cheeks.
    rng=np.random.default_rng(417)
    for side in [-1,1]:
        for j in range(92):
            xx=side*rng.uniform(6,32);hh=rng.normal(102,4.1)
            size=rng.uniform(.11,.44)
            mask=(abs(x-xx)<1.7)&(abs(h-hh)<1.7)&(n>.2)
            col[mask]*=1-rng.uniform(.035,.16)*(g(x[mask]-xx,size)*g(h[mask]-hh,size*.82))[:,None]
    field(ob,col)
    complexion(m);complexion(skin)
    ink=material('Espresso liner','170C0E',.69)
    glint=material('Eye catchlight','FAE6CE',.19)
    pearl=material('Pearl','F9ECD2',.22,.08)
    white=material('Cornea','CEB8A2',.26)
    white.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.032
    brow=material('Fine brow hairs','503126',.78)
    rng=np.random.default_rng(117)
    for sign in [-1,1]:
        # Small overlapping strokes taper into the arch.
        for j in range(145):
            a0=rng.uniform(0,.95)
            t=np.linspace(0,1,9)
            a2=a0+.064*t
            bx=sign*(7+22*a2)
            by=77.4-2.1*np.sin(a2*pi)+4.8*a2**6+(rng.uniform(-1.35,1.35)-.9*t)*(1-a2**3)
            tube('Brow strand',pose(bx,surface(bx,by)+.08,by),.036*np.sin(pi*t)+.004,brow,5)
        ball('Ear helix',(sign*36,-8,111),(4.4,8.6,11.5),skin)
        ball('Earlobe',(sign*35.6,-5,120),(3.8,4.3,5),skin)
        pts=path([(36,-1,112),(38,-5,104),(39,-12,104),(40,-14,109),(39,-11,115),(37,-7,119)])
        pts[:,0]*=sign;tube('Rolled helix',pts,1.3,skin)
        ball('Earring post',(sign*35.6,-1,122),(2.4,2.3,2.3),gold)
        a1=np.linspace(0,2*pi,56)
        r=4.1*np.sin(a1)*(1-.36*np.cos(a1))
        tube('Teardrop earring',np.c_[sign*(35.6+.79*r),.65*r,134-9.4*np.cos(a1)],1.1,gold)

        # Both corneas share a gaze axis. The outer corners follow the head roll.
        q=np.linspace(.001,.999,100)
        ex=sign*(8.3+17.7*q)
        arch=np.sin(pi*q)**.8
        top,low=lids(q)
        v=np.linspace(0,1,37)[:,None]
        z=top+(low-top)*v
        xx=ex+0*z
        dd=surface(xx,z)+.079+.67*np.sin(v*pi)*arch
        eye=mesh('Corneal dome',pose(xx,dd,z),[(k,k+1,k+101,k+100) for k in range(3600) if k%100!=99],white.copy())
        dx=xx-sign*16.91+.12
        dz=z-89.24
        dist=np.hypot(dx,dz)
        angle=np.arctan2(dz,dx)
        iris=smooth(dist,4.16,3.62)
        fibers=.71+.16*np.sin(53*angle+dist)+.12*np.sin(81*angle-.8*dist)
        pigment=rgb('110907')+rgb('56321C')*(g(dist-2.86,.72)*fibers)[...,None]
        sclera=rgb('987762')*arch[None,:,None]**.53
        col=sclera*(1-iris[...,None])+pigment*iris[...,None]
        col*=(.11+.55*np.sin(v*pi)**.61+.1*v)[...,None]
        col+=rgb('6A372B')*g(q-.045,.06)[None,:,None]
        field(eye,col)
        tube('Tear rim',pose(ex,dd[-1]+.09,low),.025+.124*arch,material('Moist lid rim','8A4B3A',.31))
        tube('Lash roots',pose(ex,dd[0]+.13,top),.055+.53*arch+.32*q**2,ink)
        for i in range(9,99):
            t=np.linspace(0,1,9)
            length=rng.uniform(.52,1.08)*(.24+.94*q[i])
            tube('Tapered upper lash',pose(ex[i]+sign*t*t*length*(.5+q[i]*3.5),dd[0,i]+3.2*t*length,top[i]-(1.25+1.55*q[i])*length*t*t+.4*t),rng.uniform(.095,.18)*(1-t)+.012,ink,5)
            if i%3==0:
                tube('Lower lashes',pose(ex[i]+sign*t*length*.68,dd[-1,i]+1.25*t,low[i]+t*length*.9),.067*(1-t)+.006,ink,5)
        ix=sign*16.91-1.16
        iz=89.25
        k=np.argmin(abs(ex-ix))
        dz=np.interp(iz,z[:,k],dd[:,k])
        ball('Corneal reflection',pose(ix,dz+.21,iz),(.23,.17,.18),glint)
    # Fit the pearls to the base of the throat.
    a1=np.arange(45)*2*pi/45
    for j,t in enumerate(a1):
        ball('Pearl %02d'%j,(34*np.sin(t),5+35*np.cos(t),174+13*np.cos(t)+.4*np.cos(t)**4),(2.21,2.26,2.23),pearl)












