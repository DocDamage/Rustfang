"""Rio's facial planes, wet eyes, curls and tied turquoise headband."""

import numpy as np

from mesh import TAU, axes, ellipsoid, lerp_profile, net, path, pipe, ring_set, tube_points
from anatomy import bump


HEAD = [(158.83,0,.13,2.27,4.49),(159.81,.03,.02,3.88,5.69),(161.47,.09,-.33,5.54,6.71),
        (164.2,.03,-.36,6.75,7.54),(167.5,0,-.53,7.46,7.98),(171.9,0,-.66,7.61,8.30),
        (175.04,-.03,-.73,7.48,8.18),(178.01,-.06,-.88,7.18,7.66),
        (180.3,-.03,-1.12,6.0,6.75),(182.1,-.02,-1.16,4.63,5.1),(183.01,0,-1.2,2.84,3.11),
        (183.62,0,-1.22,.10,.19)]


def planes(x,z):
    a=abs(x)
    jaw=.68*bump(a,z,4.32,161.68,1.82,1.64)
    chin=1.24*bump(x,z,.05,160.72,2.12,1.29)
    mouth=1.83*bump(x,z,-.10,164.72,2.52,1.97)
    cheek=1.76*bump(a,z,4.71,169.01,1.68,1.42)
    hollow=-1.34*bump(a,z,4.69,164.95,1.64,1.73)
    orbit=-1.61*bump(a,z,3.62,171.99,1.75,1.15)
    brow=1.36*bump(a,z,3.42,173.62,2.27,.79)
    membrane=.19*bump(a,z,3.67,171.2,1.5,.46)
    bridge=2.06*bump(x,z,.10,171.36,1.07,2.52)
    apex=3.45*bump(x,z,.15,168.78,1.31,1.39)
    ala=1.54*bump(a,z,1.13,168.02,.73,.68)
    nostril=-.74*bump(a,z,1.12,167.63,.53,.25)
    philtrum=-.33*bump(x,z,.12,166.09,.39,.72)
    nasolabial=-.29*bump(a-(167.4-z)*.23,z,1.86,165.59,.29,1.21)
    chin_fold=-.52*bump(x,z,0,162.81,1.82,.45)
    return jaw+chin+mouth+cheek+hollow+orbit+brow+membrane+bridge+apex+ala+nostril+philtrum+nasolabial+chin_fold


def face_depth(x,z):
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c=np.sqrt(np.maximum(0,1-((x-x0)/w)**2))
    return d+r*c**.89+planes(x,z)*c**1.8


def skull(m):
    z=np.linspace(HEAD[0][0],HEAD[-1][0],166)[:,None]
    a=np.linspace(-np.pi,np.pi,156,endpoint=False)[None,:]
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    x=x0+w*np.sin(a)
    c=np.cos(a)
    depth=d+r*np.sign(c)*abs(c)**.89+np.maximum(c,0)**1.8*planes(x,z)
    net('Chiselled jaw, malar planes, nose bridge and calvarium',
        np.stack(np.broadcast_arrays(x,depth,z),axis=-1),m['face'],'head',caps=True)
    for side in (-1,1):
        q=path([(side*x,0,z) for x,z in [(.59,167.80),(.75,167.67),(1.02,167.65),(1.33,167.72),(1.49,167.88)]],29)
        q[:,1]=face_depth(q[:,0],q[:,2])+.018
        t=np.linspace(0,np.pi,len(q))
        pipe('Soft nasal aperture',q,.018+.121*np.sin(t)**.87,m['crease'],'head',sides=10)
        ear(side,m)
        eye(side,m)
    mouth(m)


def eye_parameters(u):
    return 171.42+.27*u+.027*np.sin(TAU*u),np.maximum(1e-9,np.sin(np.pi*u))**.68


def eye(side,m):
    u=np.linspace(0,1,61)[None,:]
    v=np.linspace(0,1,19)[:,None]
    x=side*(1.89+3.71*u)
    line,arc=eye_parameters(u)
    z=line+(1.01*v-.39)*arc
    depth=face_depth(x,z)+.052+arc*(.22+.18*np.sin(np.pi*v))
    q=np.stack(np.broadcast_arrays(x,depth,z),axis=-1)
    net('Convex warm sclera',q,m['ivory'],'head',closed=False,reverse=side<0)

    # The iris and pupil terminate at the palpebral opening.
    across=np.linspace(-1,1,35)[None,:]
    height=np.linspace(0,1,21)[:,None]
    for label,radius,material,offset in [('Iris',.577,m['iris'],.031),('Pupil',.233,m['pupil'],.062)]:
        xx=side*(3.78+radius*across)
        uu=(abs(xx)-1.89)/3.71
        center=171.74
        span=radius*np.sqrt(np.maximum(1e-4,1-across**2))
        line,arc=eye_parameters(uu)
        lo=np.maximum(center-span,line-.39*arc)
        hi=np.minimum(center+span,line+.62*arc)
        zz=lo+(hi-lo)*height
        vv=np.clip((zz-line+.39*arc)/(1.01*arc),0,1)
        dd=face_depth(xx,zz)+.052+arc*(.22+.18*np.sin(np.pi*vv))+offset
        uv=np.stack(np.broadcast_arrays(.5+.48*across,.5-.48*(zz-center)/radius),axis=-1)
        net(label+' inside palpebral opening',np.stack(np.broadcast_arrays(xx,dd,zz),-1),
            material,'head',closed=False,uv=uv,reverse=side<0)
    t=np.linspace(0,np.pi,q.shape[1])
    for row,sign,gauge in [(0,-1,.141),(-1,1,.184)]:
        transition=np.linspace(0,1,19)[:,None]
        lid_x=q[row,:,0]
        arch=np.sin(t)**.75
        lid_z=q[row,:,2]+sign*transition*arch*(.96 if sign>0 else .64)
        skin_depth=face_depth(lid_x,lid_z)
        offset=q[row,:,1]-face_depth(lid_x,q[row,:,2])
        swelling=(offset+.076*arch)*(1-transition)**1.59+.142*np.sin(np.pi*transition)*arch
        lid=np.stack(np.broadcast_arrays(lid_x,skin_depth+swelling+.022,lid_z),axis=-1)
        net('Upper palpebral fold' if sign>0 else 'Lower orbital lining',lid,m['lid'],'head',
            closed=False,reverse=(side<0)==(sign>0))
        rim=q[row].copy()
        rim[:,2]+=.038*sign*np.sin(t)
        rim[:,1]+=.061
        pipe('Sculpted eyelid rim',rim,.026+gauge*np.sin(t)**.78,m['lid'],'head',sides=9)
        line=q[row].copy()
        line[:,1]+=.121
        pipe('Upper lash line' if sign>0 else 'Lower waterline',line,
             .012+(.053 if sign>0 else .031)*np.sin(t)**.78,m['crease' if sign>0 else 'ear'],'head',sides=7)
    upper=q[-1].copy()
    upper[:,2]+=.68*np.sin(t)**.82
    upper[:,1]=face_depth(upper[:,0],upper[:,2])+.079*np.sin(t)
    pipe('Upper lid crease',upper,.008+.034*np.sin(t)**1.28,m['ear'],'head',sides=7)
    inner=q[4,4]
    ellipsoid('Inner canthus',inner+[0,.018,0],(.125,.085,.079),m['lip'],'head',sides=15)
    rng=np.random.default_rng(401+side)
    for index in range(88):
        origin=index/94
        t=np.linspace(origin,min(1.,origin+rng.uniform(.075,.17)),13)
        x=side*(1.17+5.27*t)
        z=173.43+.60*np.sin(np.pi*t*.86)+.14*t-.48*t**5
        z+=rng.uniform(-.28,.26)*np.sin(np.pi*t)**.49+np.linspace(-.08,.13,len(t))
        d=face_depth(x,z)+.038
        pipe('Laid eyebrow hairs',np.c_[x,d,z],.009+.025*np.sin(np.linspace(0,np.pi,len(t)))**.65,
             m['warm' if index%5==0 else 'hair'],'head',sides=5)


def mouth(m):
    u=np.linspace(-1,1,67)[None,:]
    v=np.linspace(0,1,19)[:,None]
    x=2.69*u+.045
    lip=(1-u*u)**.64
    line=164.77+.139*np.exp(-(u/.31)**2)-.092*u+.082*u*u
    cupid=.135*(np.exp(-((u-.25)/.16)**2)+np.exp(-((u+.25)/.16)**2))
    for name,delta,height in [('Upper vermilion',1,.425),('Lower vermilion',-1,.599)]:
        z=line+delta*v*lip*(height+(cupid if delta>0 else 0))
        d=face_depth(x,z)+lip*(.16*(1-v)+.51*np.sin(np.pi*v)**.88)+.013
        net(name,np.stack(np.broadcast_arrays(x,d,z),-1),m['lip'],'head',
            closed=False,reverse=delta>0)
    seam=np.c_[x[0],face_depth(x[0],line[0])+.177*lip[0]+.023,line[0]]
    pipe('Oral fissure',seam,.015+.067*lip[0],m['crease'],'head',sides=8)


def ear(side,m):
    a=np.linspace(0,TAU,55,endpoint=False)[None,:]
    r=np.linspace(.014,1,22)[:,None]
    z=168.5+2.74*r*np.sin(a)
    d=-.76+1.78*r*np.cos(a)-.42*r*np.sin(a)
    x=side*(7.14+.50*r+.53*np.exp(-((r-.88)/.13)**2)-.34*np.exp(-((r-.48)/.24)**2)+.27*np.sin(a))
    net('Ear pinna and concha',np.stack(np.broadcast_arrays(x,d,z),-1),m['ear'],'head',caps=True,reverse=side>0)
    t=np.linspace(-.51,5.35,55)
    q=np.c_[side*(8.02+.34*np.sin(t)),-.7+1.57*np.cos(t)-.38*np.sin(t),168.5+2.49*np.sin(t)]
    pipe('Helix with rolled edge',q,.208+.063*np.sin(t+.51),m['skin'],'head',sides=9)
    q=path([(side*7.67,.3,166.98),(side*7.81,-.68,167.74),(side*7.9,-.99,168.96),
            (side*7.85,-.58,170.07)],37)
    pipe('Forked antihelix',q,.18,m['ear'],'head',sides=8)
    ellipsoid('Lobe', (side*7.48,-.18,166.2),(.614,.66,.799),m['ear'],'head',sides=16)
    ring_set('Gold oval earring',[(side*7.95,.88,163.94)],[(0,0,1)],[(.44*side,.898,0)],
             2.09,1.44,.135,m['bronze'],'head',sides=40,tube=8)


def bandana(m):
    a=np.linspace(-np.pi,np.pi,113,endpoint=False)[None,:]
    t=np.linspace(0,1,21)[:,None]
    z=173.0+2.97*np.maximum(0,np.cos(a))**.68+3.08*t+.42*np.sin(a)
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    fold=.15*np.sin(t*TAU*2.35+a*2.1)+.1*np.cos(t*TAU*4.13-a*4.2)
    x=x0+(w+.38+fold)*np.sin(a)
    depth=d+(r+.43+fold)*np.cos(a)
    q=np.stack((x,depth,z),-1)
    net('Gathered turquoise headband',q,m['bandana'],'head')['GarmentCode panel']='Bias-cut headband'
    for row in [1,-2]:
        pipe('Rolled headband stitching',np.r_[q[row],q[row,:1]],.067,m['thread'],'head',sides=6)
    ellipsoid('Headband knot',(.89,-12.3,171.48),(1.48,1.0,1.42),m['bandana'],'head',sides=21)
    for side in (-1,1):
        t=np.linspace(0,1,47)[:,None]
        u=np.linspace(-1,1,17)[None,:]
        x=.88+side*(.70+1.66*t)+u*(1.54+.55*np.sin(np.pi*t))*(1-t**7)+.36*np.sin(7*t+side)
        d=-12.9-5.8*np.sin(np.pi*t*.55)+.57*np.sin(TAU*t+u*2)+.49*u*u
        z=171.7-t*(29.3+side*3.3)+.86*u*(1-t)
        net('Tied trailing headband ribbon',np.stack(np.broadcast_arrays(x,d,z),-1),
            m['bandana'],'scarf',closed=False)['GarmentCode panel']='Tapered headband ties'


def curls(m):
    rng=np.random.default_rng(198370)
    # A sweep over the crown leaves the forehead and temples visible below the band.
    crown=[(174.4,0,-3.4,8.33,5.9),(178.08,0,-2.81,8.84,7.55),
           (181.17,-.18,-1.72,8.12,7.42),(183.12,-.25,-1.73,6.31,6.1),
           (184.32,-.26,-1.94,4.35,4.54),(185.0,-.46,-2.06,.16,.23)]
    a=np.linspace(-np.pi,np.pi,97,endpoint=False)[None,:]
    z=np.linspace(174.4,185.0,58)[:,None]
    x0,d,w,r=np.moveaxis(lerp_profile(crown,z),-1,0)
    swell=.24*np.sin(15*a+1.35*z)+.14*np.sin(23*a-1.16*z)
    net('Root volume swept back over the band',
        np.stack((x0+(w+swell)*np.sin(a),d+(r+swell)*np.cos(a),z+.1*np.sin(7*a)),axis=-1),
        m['hair'],'head',caps=True)
    for layer in range(3):
        count=[29,35,40][layer]
        for i in range(count):
            a=.76+(TAU-1.52)*(i+.31*(layer%2))/count+rng.uniform(-.094,.096)
            side=np.sign(np.sin(a))
            dx=np.sin(a)
            dy=np.cos(a)
            start=181.2+layer*1.52+rng.uniform(-1,1.5)
            end=129+rng.uniform(-2.3,10.1)+8.2*abs(dx)+layer*1.5
            end+=max(0,dy)*12.5
            spread=(.51+.09*layer)*rng.uniform(.73,1.16)
            if dy>.29:
                bx=dx*(5.1+layer*.71)
                ex=side*(16.5+layer*1.21)
                points=[(bx,3.7+layer*.63,start),(dx*rng.uniform(8.9,10.5),rng.uniform(1.93,3.46),177.5+layer*1.2),
                        (side*(11.6+layer*1.61+rng.uniform(-1.27,1.31)),rng.uniform(1.17,3.26),165+rng.uniform(-2,3)),
                        (ex+rng.uniform(-1.29,1.81),rng.uniform(-2.09,2.72),153.7+rng.uniform(-3.1,3.38)),
                        (ex+side*rng.uniform(.2,2.2),rng.uniform(-3.91,-2.31),end)]
            else:
                points=[(dx*5.95,dy*6.38-1.01,start),(dx*(9.5+layer*.88),dy*(11+layer*.86)-3,175.9+layer*.81),
                        (dx*(14.65+layer*1.53),dy*(12.16+layer*1.47)-4.9,162.6),
                        (dx*(17.45+layer*1.04),dy*(13.6+layer*1.67)-5.5,148.9),
                        (dx*(18.0+layer*1.22),dy*(11.9+layer*1.13)-5.4,end)]
            lock(f'Ringlet {layer+1}.{i+1}',points,spread,rng,m,layer)
    for k in range(30):
        a=.71+(TAU-1.42)*k/30+rng.uniform(-.067,.061)
        x=np.sin(a)
        d=np.cos(a)
        points=[(x*2.9,d*4.1,182.3),(x*4.1,d*6.8-.76,184.0+rng.uniform(-.42,1.37)),
                (x*7.3,d*8.8-1.6,182.9+rng.uniform(-1.2,1.2)),(x*9.1,d*9.8-2.2,177.3),
                (x*10.5,d*10.2-3.1,171.6+rng.uniform(-3,2))]
        lock(f'Crown coil {k+1}',points,.43+rng.random()*.26,rng,m,1)
    for k in range(81):
        a=.84+(TAU-1.68)*k/81+rng.uniform(-.17,.19)
        x,d=np.sin(a),np.cos(a)
        z=rng.uniform(139,181)
        r=np.interp(z,[137,150,163,176,182],[17.7,20.7,16.9,11.1,8.6])
        center=np.array([r*x,(r-1.4)*d-2.8,z])
        t=np.linspace(0,1,43)
        phase=TAU*rng.uniform(1.22,3.55)*t+rng.uniform(0,TAU)
        radius=.34+.77*np.sin(np.pi*t)**.84
        q=center+np.c_[(x*.89+.48*d)*radius*np.cos(phase)+.32*x*t,
                       (d*.89-.48*x)*radius*np.cos(phase)+.37*d*t,
                       -rng.uniform(2.8,8.6)*t+radius*np.sin(phase)]
        pipe('Flyaway curl',q,.016+.058*np.sin(np.pi*t)**.83,m['warm' if k%5==0 else 'hair'],'hair',sides=5)


def lock(name,points,spread,rng,m,layer):
    center=path(points,113)
    t=np.linspace(0,1,len(center))
    a,b=axes(np.gradient(center,axis=0))
    phase=TAU*(rng.uniform(6.6,11.4)*t+.43*np.sin(t*4.3))+rng.uniform(0,TAU)
    envelope=(.25+.75*np.sin(np.pi*t)**.54)*(1+.19*np.sin(phase*.34))
    curl=spread*(.92+1.74*t)*envelope
    line=center+curl[:,None]*(np.cos(phase[:,None])*a+np.sin(phase[:,None])*b)
    width=spread*(.90+.28*np.sin(phase*.49)**2)*envelope*(1-t**7)*np.sin(np.pi*t)**.47+.018
    net(name+' body',tube_points(line,width,10,.135),m['hair' if layer==0 or rng.random()>.39 else 'warm'],
        'hair',caps=True,reverse=True)
    a,b=axes(np.gradient(line,axis=0))
    for i in range(4):
        angle=TAU*i/3+.23*np.sin(phase*.98+i)+t*1.3
        fiber=line+width[:,None]*(.91+.11*np.sin(phase))[:,None]*(np.cos(angle[:,None])*a+np.sin(angle[:,None])*b)
        pipe(name+' filament',fiber[::2],(.011+.067*np.sin(np.pi*t)**.72)[::2],
             m['warm' if i==0 and layer>0 else 'hair'],'hair',sides=5)
