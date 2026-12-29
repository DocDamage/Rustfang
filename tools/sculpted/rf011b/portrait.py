"""Sculpt RF011B's freckled head, copper ringlets and clipped-on inspection lamp."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, guide, linear, material, net, paint, section, spline, surface, tube


SKULL=[(44,3,-7,9),(48,17,-8,22),(57,28,-8,34),(73,33,-9,42),(86,33.4,-9,43.5),
       (95,34.5,-8.5,42),(108,33.6,-8,40),(118,31,-6,39),(127,28.7,-3,36),(135,24.5,2,31.5),
       (141,14.3,7.8,24.0),(143,3.6,10.2,14.4)]
EYE_X=14.05
EYE_Y=92.96


def smooth(a,b,value):
    t=np.clip((value-a)/(b-a),0,1)
    return t*t*(3-2*t)


def pixels(path):
    image=oiio.ImageBuf(str(path))
    assert image.read(),image.geterror()
    return image.get_pixels(oiio.FLOAT)[...,:3]


def sample(image,x,y):
    x=np.clip(x,0,image.shape[1]-1.001)
    y=np.clip(y,0,image.shape[0]-1.001)
    i=x.astype(int); j=y.astype(int)
    u=(x-i)[...,None]; v=(y-j)[...,None]
    return (image[j,i]*(1-u)+image[j,i+1]*u)*(1-v)+(image[j+1,i]*(1-u)+image[j+1,i+1]*u)*v


def shade(image,x,y):
    return linear(sample(image,659+x/.115,(y-41.45)/.115))


def depth(x,y,cosine):
    _,center,radius=np.moveaxis(spline(SKULL,y),-1,0)
    fa=np.maximum(0,cosine)**.71
    u=abs(x)

    def g(xc,yc,sx,sy):
        return fa*np.exp(-((u-xc)/sx)**2-((y-yc)/sy)**2)

    d=center+radius*cosine
    d+=3.4*g(13,87,10,4.7)-3.82*g(14,93.1,8.9,4.4)
    d+=6.3*g(23,104,10.5,7.9)+2.3*g(25,113,9.1,9)
    d-=1.48*g(26,119,7,7.8)
    d+=11.7*g(0,101.5,5.6,12)+8.75*g(0,106.5,6.1,5.0)
    d+=6.68*g(5.9,108.1,3.6,3.44)-2.73*g(4.5,109.47,2.15,1.31)
    d+=2.7*g(2.3,115.2,2.01,3.44)+4.3*g(0,118.2,12,4.7)
    seam=120.6-.44*np.cos(u*.272)+.0029*u*u
    bow=.78*np.exp(-((u-2.65)/2.11)**2)-.49*np.exp(-(u/1.44)**2)
    lips=2.1*np.exp(-((y-seam+1.38+bow)/1.11)**2)+2.9*np.exp(-((y-seam-1.72)/1.50)**2)
    d+=fa*np.exp(-(u/11.21)**6)*(lips-1.23*np.exp(-((y-seam)/.35)**2))
    d-=1.15*g(0,125.5,15,2.3)
    d+=5.5*g(0,132,14,5.7)+1.4*g(20,129,8.9,5.3)
    return d


def front(x,y):
    w=spline(SKULL,y)[...,0]
    return depth(x,y,np.sqrt(1-np.clip(x/w,-.998,.998)**2))


def eye(t):
    arc=np.sqrt(np.maximum(0,1-t*t))
    center=EYE_Y+.48*t+.22*t*t
    return center-2.58*arc,center+2.42*arc


def face(skin,image,rng):
    y=np.linspace(44,143,348)[:,None]
    a=np.arange(448)[None,:]*TAU/448
    x=spline(SKULL,y)[...,0]*np.sin(a)
    y=y+np.zeros_like(x)
    c=np.cos(a)
    d=depth(x,y,c)+.028*np.sin(11*x+5*y)*np.cos(3*y)
    t=(abs(x)-EYE_X)/7.32
    upper,lower=eye(t)
    hole=(abs(t)<1)&(y>upper)&(y<lower)&(c>.49)
    h,w=x.shape
    faces=[]
    for i in range(h-1):
        for j in range(w):
            k=(j+1)%w
            if not (hole[i,j] and hole[i,k] and hole[i+1,j] and hole[i+1,k]):
                faces.append((i*w+j,i*w+k,(i+1)*w+k,(i+1)*w+j))
    faces.extend([tuple(range(w)),tuple(range((h-1)*w,h*w))])
    ob=surface('RF011B | cranial, orbit and mandible sculpt',np.stack([x,d,y],-1),faces,skin,'head')
    base=np.array(skin.diffuse_color[:3])
    pigment=(.91+.081*c+.041*np.sin(.19*y+.31*x)+rng.normal(0,.02,x.shape))[...,None]*base
    freckles=rng.random(x.shape)>.947
    pigment*=1-(freckles*.12*smooth(82,97,y)*smooth(141,113,y))[...,None]
    m=(smooth(.16,.63,c)*smooth(66,81,y)*smooth(143,140,y))[...,None]
    color=shade(image,x,y)*1.03*m+pigment*(1-m)
    paint(ob,color,8,174)
    ob['surfaceProfile']='skin pores'
    sclera=material('Eye | cornea, blue-gray iris and sclera','bcb2a6',.29,coat=.22)
    lid=material('Skin | moist outer lid','ac7260',.49,coat=.08)
    lash=material('Brow | flattened red-brown lash roots','593d29',.65)
    brow=material('Brow | copper eyebrow strands','785038',.72)
    auricle=material('Skin | pale warm ears','ca8f76',.65)
    shadow=material('Skin | warmer ear concha','9b6554',.71)
    for i,s in enumerate((1,-1)):
        t=np.linspace(-1,1,76)[None,:]
        f=np.linspace(0,1,39)[:,None]
        xx=s*(EYE_X+7.49*t)
        hi,lo=eye(t)
        yy=hi+(lo-hi)*f
        xx,yy=np.broadcast_arrays(xx,yy)
        dd=front(xx,yy)+.45+2.17*np.sin(pi*f)*np.sqrt(1-t*t)
        dd+=.61*np.exp(-((abs(xx)-EYE_X)/2.6)**2-((yy-EYE_Y)/3.1)**2)
        eyeball=net('Eye | convex clear globe and focused iris',np.stack([xx,dd,yy],-1),sclera,'head',wrap=False)
        paint(eyeball,shade(image,xx,yy),783+i*86,177,wrap=False)
        for top,mat in ((True,lash),(False,lid)):
            xp=xx[0]; yp=(hi if top else lo)[0]
            tube('Orbital rim | upper lid' if top else 'Orbital rim | lower tear line',
                 np.c_[xp,front(xp,yp)+.51,yp],.12+(.22 if top else .12)*(1-t.ravel()**2),mat,'head',sides=8)
        for _ in range(78):
            x0=s*rng.uniform(5.7,23.0)
            u=abs(x0)
            y0=88.2-.029*(u-15.3)**2+rng.normal(0,.65)
            if abs(x0)>17:
                y0+=.13*(u-18)**2
            d0=front(x0,y0)
            length=rng.uniform(1,1.94)
            tube('Brow | direction of eyebrow growth',[(x0,d0,y0),(x0+s*.60*length,d0+.27,y0-.77),
                 (x0+s*length,d0+.11,y0-.69)],rng.uniform(.081,.137),brow,'head',sides=6)
        ball('Ear | auricle and rounded lobe',(s*34.35,2,105.3),np.array([4.8,7.5,11.1]),auricle,'head',sides=45)
        ball('Ear | inner concha',(s*37.4,4.9,106),np.array([1.75,3.4,6.0]),shadow,'head',sides=24)
        phi=np.linspace(0,TAU,69)
        tube('Ear | rolled helix and lobe',np.c_[s*(36.4+.72*np.cos(phi)),3.5+4.9*np.cos(phi),105.3+9.3*np.sin(phi)],
             1.13+.44*np.sin(phi)**2,auricle,'head',sides=8,closed=True)
        tube('Ear | branching antihelix',guide([(s*37,3.1,111),(s*38,5.3,107),
             (s*38,4.7,103),(s*37.2,2.7,100)]),.71,auricle,'head',sides=7)

    rows=[(128,0,-8,25,27),(142,0,-8,23.5,28),(159,0,-8,25.5,33),(174,0,-7,29,37),
          (187,0,-7,43,47),(200,0,-7,58,48),(211,0,-7,60,49)]
    h=np.linspace(rows[0][0],rows[-1][0],126)[:,None]
    a=np.arange(244)[None,:]*TAU/244
    q=section(rows,h,a,.91)
    x,d,y=np.moveaxis(q,-1,0)
    frontness=np.maximum(0,np.cos(a))
    d+=frontness*(2.7*np.exp(-(x/4.2)**2-((y-161)/7.3)**2)+2.1*np.exp(-((abs(x)-(.55*(y-140)+4))/5.3)**2-((y-161)/18)**2))
    d-=10.5*frontness*smooth(171,184,y)
    throat=net('RF011B | neck, larynx and clavicle planes',q,skin,'neck')
    base_color=(.90+.09*frontness+rng.normal(0,.023,x.shape))[...,None]*base
    projection=shade(image,x,np.minimum(y,171))*1.09
    mask=(smooth(.10,.79,frontness)*smooth(135,145,y)*smooth(182,166,y))[...,None]
    paint(throat,projection*mask+base_color*(1-mask),477,177)
    throat['surfaceProfile']='skin pores'


def copper_hair(rng):
    colors=[material('Hair | red copper '+n,c,.72) for n,c in (
        ('shadow','3a1e13'),('umber','4b2716'),('ginger','693819'),('amber','894820'),('last light','a26130'))]
    for mat in colors:
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.24
    a=np.linspace(1.20,TAU-1.20,132)[None,:]
    h=np.linspace(58,125,117)[:,None]
    rows=[(58,0,-10,23,32),(73,0,-10,31,40),(84,0,-10,36,46),(96,0,-10,38,46),
          (110,0,-12,39,45),(121,0,-16,34,39),(125,0,-18,27,34)]
    q=section(rows,h,a,.96,1.22)
    q[:,:,2]+=2.5*np.sin(14*a+h*.21)*smooth(79,106,h)
    q[:,:,1]-=4.7*smooth(63,81,h)*np.maximum(-np.cos(a),0)
    net('Hair | copper curl backing to nape',q,colors[0],'head',wrap=False)
    for j in range(115):
        angle=1.18+(TAU-2.36)*j/114+rng.uniform(-.045,.045)
        s=np.sin(angle); c=np.cos(angle)
        top=rng.uniform(71,94)-3*abs(s)
        low=rng.uniform(105,132)-10*max(0,c)
        t=np.linspace(0,1,36)
        y=top+(low-top)*t
        orbit=angle+(.11+.05*rng.random())*np.cos(TAU*1.40*t+angle*3)
        line=section(rows,np.clip(y,58,124),orbit,.96)
        radius=(1.7+1.56*rng.random())*np.sin(pi*t)**.57
        spin=TAU*(1.15+.65*rng.random())*t+angle*4
        line[:,0]+=radius*np.cos(spin)*np.cos(orbit)+1.4*s*np.sin(pi*t)
        line[:,1]-=radius*np.cos(spin)*np.sin(orbit)+3.4*max(0,-c)*smooth(67,89,y)
        line[:,2]=y+radius*np.sin(spin)*.81
        strand=.059+(.80+.77*rng.random())*np.sin(pi*t)**.60
        mat=colors[rng.choice([1,2,3,4],p=[.22,.41,.32,.05])]
        tube('Curl | spiraled ear or nape lock',line,strand,mat,'head',sides=8,twist=8.9,ridge=.31)
        for fiber in range(3):
            shift=(fiber-1)*.66
            curve=line[3:-2]+np.c_[np.cos(spin[3:-2])*shift,np.sin(spin[3:-2])*shift,0*spin[3:-2]]
            curve[:,1]+=np.sin(pi*t[3:-2])*(.8+.31*fiber)*max(.15,c)
            tube('Curl | fine curled strand',curve,.094,colors[min(4,fiber+2)],'head',sides=5)
    for j in range(34):
        u=(j-16.5)/16.5
        x0=33*u
        y0=72.2+4.9*abs(u)**1.6+rng.uniform(-1.75,1.75)
        t=np.linspace(0,1,34)
        a=TAU*t+rng.uniform(-.25,.25)
        x=x0+(4.9+1.8*abs(u))*np.sin(a)*t-2.4*t
        y=y0+3.12*t+2.8*(1-np.cos(a))*t
        y=np.minimum(y,81.4+2.8*abs(u))
        d=front(x,y)+.8+1.7*np.sin(pi*t)
        mat=colors[1+j%3]
        tube('Curl | copper wisps beneath front brim',np.c_[x,d,y],.055+.78*np.sin(pi*t)**.68,mat,'head',sides=8,twist=6.8)


def helmet(rng):
    polymer=material('Helmet | worn graphite ABS','343536',.62,coat=.06)
    rubber=material('Helmet | carbon brim and overmold','242527',.76)
    stripe=material('Helmet | faded warning-yellow acrylic','deb322',.56)
    rib=material('Helmet | molded charcoal ribs','46474a',.65)
    bezel=material('Lamp | anodized aluminum','494b4b',.42,.55)
    mirror=material('Lamp | polished reflector','bdc0b9',.29,.73)
    lens=material('Lamp | frosted lens and optic diffusers','b2b9ad',.28,.12,.33)
    white=material('Lamp | visible emitter under glass','eae9cf',.37,.17)
    rows=[(26,0,-9,3,6),(27,0,-9,13,16),(31,0,-9,24,27),(38,0,-9,31,37),
          (49,0,-9,37,44),(62,0,-9,41,48),(73,0,-8,43,49),(85,0,-7,42.8,48.8)]
    a=np.arange(236)[None,:]*TAU/236
    h=np.linspace(26,85,131)[:,None]

    def hood(y,theta):
        q=section(rows,y,theta,.88)
        q[...,1]-=5.3*smooth(35,45,y)*np.maximum(0,-np.cos(theta))
        q[...,2]-=8.0*smooth(63,85,y)*np.maximum(0,np.cos(theta))**1.50
        return q

    q=hood(h,a)
    x,d,y=np.moveaxis(q,-1,0)
    shell=net('Hard hat | impact-resistant graphite dome',q,polymer,'head',caps=False)
    yellow=(smooth(1.13,1.06,np.abs(np.sin(a-.005))) * smooth(5.6,4.7,abs(x)))
    yellow*=smooth(32,35,y)*smooth(75,66,y)
    yoke=smooth(.69,.82,abs(np.sin(a)))*smooth(70,66,y)*smooth(58,60,y)
    yellow=np.maximum(yellow,yoke)
    gray=np.array(polymer.diffuse_color[:3]); bright=np.array(stripe.diffuse_color[:3])
    scratches=(np.cos(.88*x+6.6*d-4.7*y)>.98)*np.maximum(0,np.sin(.33*y-.65*x))
    grime=.12*np.cos(.29*y-.18*x)*np.sin(.30*d+.19*y)+rng.normal(0,.055,x.shape)
    paint(shell,((1+grime)[...,None]*(gray+(bright-gray)*yellow[...,None]))+.10*scratches[...,None],477,323)
    shell['surfaceProfile']='scuffed helmet polymer'
    t=np.linspace(0,TAU,151)
    rim=hood(np.full_like(t,84.8),t)
    tube('Hard hat | molded lower rim',rim,1.12,rubber,'head',sides=8,closed=True)
    for angle in (-.92,-.39,.39,.92,pi):
        h=np.linspace(29,78,96)
        p=hood(h,np.full_like(h,angle))
        p[:,:2]+=.50*np.array([np.sin(angle),np.cos(angle)])
        tube('Hard hat | raised reinforcement rib',p,.63,rib,'head',sides=8)
    t=np.linspace(-1,1,101)[None,:]; u=np.linspace(0,1,37)[:,None]
    x=38.3*t*(1+.028*np.sin(pi*u)); d=25.4+11.8*(1-t*t)+(5.9+21.1*(1-t*t)**.75)*u
    y=75.9+2.2*t*t+3.1*u+1.2*t*t*u
    visor=net('Hard hat | projecting drip brim',np.stack([x+0*u,d,y],-1),rubber,'head',wrap=False)
    mod=visor.modifiers.new('Molded brim thickness','SOLIDIFY');mod.thickness=.0033
    tube('Hard hat | rounded polymer brim bead',np.c_[x[-1],d[-1],y[-1]],.91,rib,'head',sides=8)
    a=np.linspace(0,TAU,143)
    for y0 in (72.5,77.6):
        p=hood(np.full_like(a,y0),a)
        p[:,:2]+=1.22*np.c_[np.sin(a),np.cos(a)]
        tube('Lamp | rubber circumferential harness',p,1.22,rubber,'head',sides=8,closed=True)
    for s in (-1,1):
        for d in (0,13):
            p=(s*41.1,d,75)
            ball('Lamp | harness retaining tab',p,np.array([2.19,4.74,3.23]),rib,'head',sides=18)
            ball('Lamp | stainless attachment rivet',(s*43.0,d,75),np.array([.69,1.32,1.32]),bezel,'head',sides=15)
    t=np.linspace(0,TAU,73)
    rear=np.c_[4.5*np.sin(t),np.full_like(t,-61),75.5+4.5*np.cos(t)]
    tube('Lamp | rear tension dial',rear,.89,rib,'head',sides=8,closed=True)
    ball('Lamp | rear tension dial center',(0,-60.2,75.5),np.array([3.65,1.17,3.65]),rubber,'head')

    center_y=36.8

    def optical(name,rows,mat,x=0,y=center_y):
        a=np.arange(72)[None,:]*TAU/72
        d,r=np.moveaxis(np.array(rows),-1,0)
        axial=d[:,None]+0*a
        height=y+r[:,None]*np.cos(a)-.13*(axial-49)
        return net(name,np.stack([x+r[:,None]*np.sin(a),axial,height],-1),mat,'head')

    optical('Lamp | impact resistant tilt cradle',[(27,11),(34,15),(40,17),(54,16.9),(59,15.7)],rubber)
    optical('Lamp | turned aluminum cylinder',[(37,13.9),(40,15.7),(52,16.3),(60,15.8),(64,15.25)],bezel)
    optical('Lamp | yellow bezel ring',[(59.1,15.8),(61.5,16.15),(65.0,15.42)],stripe)
    optical('Lamp | silver inner gasket',[(65,14.4),(65.7,13.5),(66.0,12.6)],mirror)
    optical('Lamp | convex segmented face',[(65.4,13.5),(66,12.4),(66.7,9.6),(67.15,5.8),(67.3,.03)],lens)
    for j in range(5):
        t=TAU*j/5+.29
        x=7.0*np.sin(t); y=center_y+6.9*np.cos(t)
        optical('Lamp | individual spread optic',[(66.4,3.22),(67.42,2.97),(67.9,.05)],mirror,x,y)
        optical('Lamp | phosphor die',[(67.75,1.44),(68.1,1.39),(68.2,.05)],white,x,y)
    optical('Lamp | forward spot lens',[(67.08,3.44),(68.18,3.18),(68.29,.02)],white)
    for s in (1,-1):
        ball('Lamp | tilt pivot', (s*15.8,43,40),np.array([2.6,5.4,5.4]),rib,'head',sides=21)
        ball('Lamp | recessed pivot screw',(s*18.25,43,40),np.array([.53,2.2,2.2]),bezel,'head',sides=16)


def build(skin,folder):
    rng=np.random.default_rng(11119)
    image=pixels(folder/'portrait-source.png')
    face(skin,image,rng)
    copper_hair(rng)
    helmet(rng)
