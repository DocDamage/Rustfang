"""Cairn's calvarium, deep-set eyes, broken nose and hand-laid forked beard."""

import numpy as np

from mesh import TAU, axes, ellipsoid, lerp_profile, net, path, pipe, ring_set, tube_points


HEAD = [(170.7,0,-.2,3.8,5.0),(173,0,-.5,6.5,7.1),(176,0,-.8,7.4,8.7),
        (179.7,0,-.5,8.24,9.0),(183.7,0,-.4,8.47,9.25),(187,0,-.6,8.27,9.36),
        (190.2,0,-.9,8.04,8.97),(192.4,0,-1.12,7.23,8.12),(194.0,0,-1.20,5.43,6.35),
        (195.2,0,-1.24,3.91,4.80),(195.71,0,-1.27,2.19,2.82),(196,0,-1.28,.075,.12)]


def bump(x, z, at_x, at_z, width, height):
    return np.exp(-((x-at_x)/width)**2-((z-at_z)/height)**2)


def features(x,z):
    a = abs(x)
    jaw = .96*bump(a,z,4.1,176.3,2.9,2.25)
    mental = 1.5*bump(x,z,-.02,172.8,3.15,1.98)
    cheek = 1.29*bump(a,z,5.55,183.35,1.98,1.18)
    orbit = -1.31*bump(a,z,3.65,187.0,1.72,1.14)
    shelf = 1.23*bump(a,z,2.8,188.9,2.08,.79)
    corrugator = .92*bump(x,z,0,189.22,1.14,1.94)
    temple = -.45*bump(a,z,6.53,187.32,1.76,1.94)
    buccal = -.87*bump(a,z,5.78,179.37,1.5,1.68)
    muzzle = 1.61*bump(a,z,2.09,177.5,2.02,1.96)
    bridge = 2.32*bump(x,z,-.19,185.02,1.51,2.94)
    tip = 3.25*bump(x,z,.09,182.82,1.65,1.40)
    alar = 2.18*bump(a,z,1.42,182.19,.77,.60)
    nostril = -.88*bump(a,z,1.33,181.67,.53,.28)
    philtrum = -.38*bump(x,z,.08,180.05,.38,.87)
    nasolabial = -.42*bump(a-(181.7-z)*.26,z,2.20,179.35,.38,1.29)
    wrinkles = -.13*bump(x,z,0,191.11+.023*x*x,5.0,.17)-.086*bump(x,z,0,192.37+.017*x*x,4.48,.11)
    return jaw + mental + cheek + orbit + shelf + corrugator + temple + buccal + muzzle + bridge + tip + alar + nostril + philtrum + nasolabial + wrinkles


def surface_depth(x,z):
    _,d,w,r = np.moveaxis(lerp_profile(HEAD,z),-1,0)
    cosine = np.sqrt(np.maximum(0,1-(x/w)**2))
    return d+r*cosine**.86+features(x,z)*cosine**1.7


def skull(m):
    z = np.linspace(HEAD[0][0], HEAD[-1][0],151)[:,None]
    angle = np.arange(144)[None,:]*TAU/144-np.pi
    x0,d,w,r = np.moveaxis(lerp_profile(HEAD,z),-1,0)
    x = x0+w*np.sin(angle)
    cosine = np.cos(angle)
    front = np.maximum(cosine,0)**1.7
    depth = d+r*np.sign(cosine)*abs(cosine)**.86+front*features(x,z)
    depth += .15*np.sin(3*angle+.48*z)*np.exp(-((z-181)/7)**2)
    ob = net('Cairn | facial planes and shaven scalp',np.stack(np.broadcast_arrays(x,depth,z),axis=-1),m['head'],'head',caps=True)
    ob['Landmarks'] = 'Zygomatic arch, pinched septum, stern corrugator, deep orbit, squared mandibular angle'
    for side in [-1,1]:
        nose = np.array([[side*1.83,11.32,181.99],[side*1.44,11.73,181.76],[side*.97,11.98,181.77],
                         [side*.74,12.12,181.86]])
        nose[:,1] = surface_depth(nose[:,0],nose[:,2])+.055
        pipe('Cartilaginous nostril aperture',path(nose,18),np.r_[np.linspace(.03,.135,9),np.linspace(.135,.035,9)],m['deep'],'head',sides=9)
        ear(side,m)
        eye(side,m)
    mouth(m)


def ear(side,m):
    a = np.arange(56)[None,:]*TAU/56
    radius = np.linspace(.018,1,17)[:,None]
    cx = 8.11+.34*np.sin(a)+.37*np.cos(a)
    d = -.9 + 2.05*radius*np.cos(a) - .62*radius*np.sin(a)
    z = 181.6+3.26*radius*np.sin(a)
    x = side*(cx+.56*np.exp(-((radius-.83)/.18)**2)+.59*radius-.48*np.exp(-((radius-.29)/.24)**2))
    net('Ear concha and pinna',np.stack(np.broadcast_arrays(x,d,z),axis=-1),m['ear'],'head',caps=True,reverse=side>0)
    t = np.linspace(-.54,5.29,55)
    d = -.9 + 1.82*np.cos(t)-.55*np.sin(t)
    z = 181.6+2.92*np.sin(t)
    x = side*(8.11+.34*np.sin(t)+.42*np.cos(t)+.99)
    pipe('Rolled helix',np.c_[x,d,z],.30+.098*np.sin(t+.54),m['skin'],'head')
    guide = [(side*8.74,.71,180.35),(side*8.60,-.06,181.11),(side*8.81,-.85,182.4),
             (side*8.87,-1.02,183.12),(side*8.95,-.31,183.8)]
    pipe('Forked antihelix',path(guide,34),.22,m['skin'],'head')
    ellipsoid('Concha shadow', (side*8.41,.44,181.35),(.16,.74,.96),m['lidline'],'head')
    ellipsoid('Tragus', (side*8.50,1.09,181.77),(.36,.43,.58),m['skin'],'head')
    ellipsoid('Earlobe',(side*8.49,.16,178.90),(.71,.88,1.12),m['ear'],'head')


def eye(side,m):
    u = np.linspace(0,1,55)[None,:]
    v = np.linspace(0,1,15)[:,None]
    x = side*(2.02+4.05*u)
    arc = np.sin(np.pi*u)**.68
    line = 186.76 + .41*u + .11*np.sin(TAU*u)
    z = line + (.77*v-.33)*arc
    bulge = .323*arc*(.66+.34*np.sin(np.pi*v))
    d = surface_depth(x,z)+.08+bulge
    q = np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Sclera and wet canthi',q,m['sclera'],'head',closed=False,reverse=side<0)
    angle = np.arange(36)[None,:]*TAU/36
    rad = np.linspace(.025,1,12)[:,None]
    center = 3.87+side*.13
    iris_x = side*(center+.67*rad*np.cos(angle))
    iris_z = 186.95+.437*rad*np.sin(angle)
    iris_u = (abs(iris_x)-2.02)/4.05
    wave=np.sin(np.pi*iris_u)**.68
    iris_v = np.clip((iris_z-(186.76+.41*iris_u+.11*np.sin(TAU*iris_u))+.33*wave)/(.77*wave),0,1)
    d = surface_depth(iris_x,iris_z)+.099+.323*wave*(.66+.34*np.sin(np.pi*iris_v))
    uv = np.stack((.5+.47*rad*np.cos(angle),.5-.47*rad*np.sin(angle)),axis=-1)
    net('Brown limbus and iris fibers',np.stack((iris_x,d,iris_z),-1),m['iris'],'head',uv=uv,reverse=side>0)
    center_d=surface_depth(side*center,186.95)+.429
    ellipsoid('Pupil',(side*center,center_d,186.955),(.27,.073,.258),m['pupil'],'head')
    for n, width in [(0,.112),(-1,.162)]:
        lid = q[n].copy()
        lid[:,1]+=.035
        r=.028+width*np.sin(np.pi*u[0])**.72
        pipe('Upper eyelash line' if n==-1 else 'Lower tear line',lid,r*.75,m['lidline'],'head',sides=8)
        lid[:,1]-=.064
        lid[:,2]+=.11 if n==-1 else -.12
        pipe('Sculpted palpebral rim',lid,r*1.26,m['lid'],'head',sides=9)
    u = np.linspace(0,1,42)
    x=side*(.98+5.89*u)
    base_z=188.09+1.05*u+.30*np.sin(np.pi*u)-.32*u**4
    for i in range(39):
        onset = i/39
        t = np.linspace(onset,min(1,onset+.21+.25*((i*.313)%1)),17)
        x_=side*(.96+6.1*t)
        wave=(i*.321)%1-.5
        crown=np.interp(t,u,base_z)
        z=crown+.79*np.sin(np.pi*t)**.71*wave+np.linspace(-.15,.19,len(t))
        d=surface_depth(x_,z)+.042+.090*np.sin(np.linspace(0,np.pi,len(t)))
        taper=.017+.050*np.sin(np.linspace(0,np.pi,len(t)))**.6
        pipe('Individual brow hairs',np.c_[x_,d,z],taper,m['brow'],'head',sides=5)


def mouth(m):
    u = np.linspace(-1,1,53)[None,:]
    v = np.linspace(0,1,11)[:,None]
    x=3.32*u
    lip=(1-u*u)**.66
    line=178.54+.08*np.cos(2*np.pi*u)-.075*u
    for name, sign, height in [('Top lip',1,.38),('Bottom lip',-1,.53)]:
        z = line+sign*height*lip*v
        d = surface_depth(x,z)+lip*(.22+.18*np.sin(np.pi*v))
        net(name,np.stack(np.broadcast_arrays(x,d,z),axis=-1),m['lip'],'head',closed=False,reverse=sign>0)
    x,z = x[0],line[0]
    pipe('Stoma',np.c_[x,surface_depth(x,z)+.25*lip[0],z],.031+.082*lip[0],m['deep'],'head',sides=8)


def beard(m):
    # Individual fibers grow through the cheek comb and out along all three plaits.
    dense = [(128,0,17.9,.27,.29),(134,0,18.83,3.65,1.78),(141,0,19.40,6.92,1.82),
             (150,0,19.42,9.12,1.94),(158,0,18.17,10.12,2.18),(165,0,15.4,10.38,3.15),
             (172,0,10.24,9.11,5.13),(174.8,0,8.21,8.48,4.4),(177.4,0,6.71,7.6,3.24)]
    z = np.linspace(dense[0][0],dense[-1][0],92)[:,None]
    angle = np.arange(90)[None,:]*TAU/90-np.pi
    _,d,w,r = np.moveaxis(lerp_profile(dense,z),-1,0)
    ripple = .38*np.cos(17*angle+.494*z)+.29*np.cos(11*angle-.27*z)
    x = (w+ripple)*np.sin(angle)
    depth = d+(r+ripple)*np.cos(angle)
    crown=np.clip((z-171.8)/5.6,0,1)**1.5
    beard_z=z+crown*(2.56*(abs(np.sin(angle))**1.25)-.41)
    buried=surface_depth(x,np.clip(beard_z,170.71,182.6))-.28
    blend=crown*np.maximum(0,np.cos(angle))**.28
    depth=depth*(1-blend)+buried*blend
    net('Beard | jaw and layered undergrowth',np.stack((x,depth,beard_z),axis=-1),m['beard'],'beard',caps=True)
    rng=np.random.default_rng(553807)
    for k in range(143):
        side = -1 if k%2 else 1
        s = rng.random()
        finish_z = rng.uniform(148,170)
        onset_x = side*(3.85+s*4.24)
        onset_z = rng.uniform(176.8,178.6)+s*1.8
        onset_d = surface_depth(onset_x,min(onset_z,182.8))
        q = path([(onset_x,onset_d-.07,onset_z),(side*(4.56+s*4.69),11.32+s*.31,174.1),
                  (side*(6.3+s*4.15),16.8-s*.94,167.4),
                  (side*(7.34+s*3.42),19.54-s*.77,(167.7+finish_z)/2),
                  (side*(5.6+s*4.3),19.6-s*1.21,finish_z-1.45)],33)
        t=np.linspace(0,1,len(q))
        q[:,0]+=.36*np.sin(t*15+s*17)*np.sin(np.pi*t)
        q[:,1]+=.21*np.sin(t*18+s*14)*np.sin(np.pi*t)
        pipe('Combed cheek and jaw strands',q,(.023+rng.uniform(.11,.28)*np.sin(np.pi*t)**.57),
             m['strand' if k%3==0 else 'beard'],'beard',sides=5)
    for side in [-1,1]:
        whisker = path([(side*.27,11.69,180.58),(side*1.28,12.04,180.06),(side*2.72,11.61,179.57),
                        (side*4.51,10.91,178.86),(side*5.42,11.09,177.75),(side*5.13,11.55,175.87)],49)
        t = np.linspace(0,1,len(whisker))
        net('Moustache | swept volume',tube_points(whisker,.065+.70*np.sin(np.pi*t)**.60,13,.12),
            m['beard'],'head',caps=True,reverse=True)
        for n in range(28):
            t = np.linspace(0,1,27)
            f=n/27
            guide=[(side*(.12+f*.83),11.51-f*.14,181.09-f*.83),
                   (side*(1.45+f*.72),12.56-f*.14,180.56-f*1.27),
                   (side*(3.35+f*.65),11.95+f*.11,179.69-f*1.37),
                   (side*(5.05+f*.42),11.07+f*.82,178.24-f*1.75),
                   (side*(5.04+f*1.48),12.18+f,174.58-f*1.39)]
            pipe('Parted moustache strands',path(guide,len(t)),.039+.143*np.sin(np.pi*t)**.62,
                 m['strand' if n%6==0 else 'beard'],'head',sides=6)
    braid('Center plait',[(0,14.2,172),(-.81,17.9,165.9),(.45,20.6,153.2),
                         (-.33,21.4,143),(.38,20.4,134.9),(-.39,19,127.9)],
          3.18,[.76],m)
    for side in [-1,1]:
        braid('Side plait',[(side*6.1,11.7,175.2),(side*6.8,16.45,168.9),(side*6.6,20.11,159.7),
                            (side*6.15,21.61,151.6),(side*5.65,21.0,142.8),(side*4.51,19.68,134.7)],
              2.49,[.24,.59],m)


def braid(name, points, size, bands, m):
    c = path(points,153)
    u = np.linspace(0,1,len(c))
    a,b = axes(np.gradient(c,axis=0))
    envelope = size*np.interp(u,[0,.13,.3,.58,.79,.93,1],[.45,.94,1.06,1,.86,.51,.045])
    for t in bands:
        envelope *= 1-.17*np.exp(-((u-t)/.025)**2)
    for j in range(3):
        rot = TAU*(u*4.8+j/3)+.18*np.sin(14*u+j)
        v = a*np.cos(rot[:,None])+b*np.sin(rot[:,None])
        strand = c+.57*envelope[:,None]*v
        radius = envelope*(.49+.080*np.sin(1.1*rot)+.033*np.sin(6.8*rot))
        net(name+' | woven lock',tube_points(strand,radius,12,scallop=.23),m['beard'],'beard',caps=True,reverse=True)
        axis, normal=axes(np.gradient(strand,axis=0))
        for k in range(12):
            angle=TAU*(k/12+u*.274)+.14*np.sin(33*u+k)+.066*np.sin(145*u+k)
            fiber=strand+(radius*(.96+.12*np.cos(3*angle+u*2.2)))[:,None]*(
                axis*np.cos(angle[:,None])+normal*np.sin(angle[:,None]))
            pipe(name+' | edge fibers',fiber[::3],(.021+.073*np.sin(np.pi*u)**.6)[::3],
                 m['strand' if k%3==0 else 'beard'],'beard',sides=5)
    for t in bands:
        collar(name,c,a,b,envelope,u,t,m)


def collar(name,c,a,b,env,u,t,m):
    i = np.argmin(abs(u-t))
    down = np.gradient(c,axis=0)[i]
    down /= np.linalg.norm(down)
    center = c[i]
    radius = 1.23*env[i]+.09
    z = np.linspace(-1.07,1.07,11)
    angle = np.arange(36)*TAU/36
    radial = np.cos(angle[:,None])*a[i]+np.sin(angle[:,None])*b[i]
    q = center+z[:,None,None]*down + (radius+.084*np.cos(z*3))[:,None,None]*radial[None,:,:]
    ob = net(name+' | chased sleeve',q,m['oldsteel'],'beard',reverse=True)
    ob['weightCenter'] = float(center[2])
    for shift in (-1.09,1.09,-.78,.78):
        bead = ring_set(name+' | polished sleeve rim',[center+down*shift],[a[i]],[b[i]],radius+.03,radius+.03,
                        .116 if abs(shift)>1 else .072,m['silver'],'beard',sides=40,tube=7)
        bead['weightCenter'] = float(center[2])
    for j in range(11):
        angle = np.linspace(j*TAU/11,(j+1)*TAU/11,21)
        radial = np.cos(angle[:,None])*a[i]+np.sin(angle[:,None])*b[i]
        path_a = center+(radius+.105)*radial+.62*down*np.sin(np.linspace(0,np.pi,21))[:,None]
        path_b = center+(radius+.11)*radial-.62*down*np.sin(np.linspace(0,np.pi,21))[:,None]
        for points in [path_a,path_b]:
            band = pipe(name+' | repoussé knotwork',points,.091,m['silver'],'beard',sides=6)
            band['weightCenter'] = float(center[2])
