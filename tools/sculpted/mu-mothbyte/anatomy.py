"""Adult facial and body sculpt authored in centimetres from Mothbyte's references."""
import numpy as np

from mesh import ellipsoid, lerp_profile, net, path, pipe, ring_set, rings, shell
from pigment import bell, portrait_uv
from rig import FINGERS


TORSO = [
    (98.5,0,-.7,16.5,10.05),(105,0,-.51,16.3,9.6),(111,0,-.45,13.3,8.8),
    (116,0,-.86,12.3,7.75),(122,0,-1.2,12.7,7.42),(128,0,-1.4,13.8,8.0),
    (133,0,-1.47,15.1,8.42),(138,0,-1.59,16.45,7.53),(143,0,-1.52,16.5,6.51),
    (146.6,0,-1.27,13.05,5.69),(149.2,0,-1.15,6.12,4.68),(151,0,-1.03,4.33,4.37),
    (154.1,0,-.9,4.67,4.55),(156.4,0,-.85,4.98,4.46),
]
ARM = [
    (92.9,26.02,4.21,1.74,1.65),(95.6,25.75,3.93,1.78,1.71),(100,25.27,3.71,2.19,2.11),
    (105,24.35,3.15,2.68,2.69),(111.6,23.24,2.16,3.16,3.08),(117.7,22.2,1.3,2.98,3.13),
    (124,20.99,.32,3.20,3.44),(130,19.71,-.43,3.39,3.72),(136.5,18.10,-1.09,3.96,3.93),
    (142.2,16.78,-1.14,4.23,3.80),(146.2,15.05,-1.31,3.07,2.97),
]
HEAD = [
    (151.12,0,2.22,.7,1.18),(151.49,0,1.96,2.42,2.38),(152.8,0,1.29,4.19,3.92),
    (154,0,.94,5.42,5.02),(156.6,0,.15,6.12,6.05),(159.3,0,-.42,6.69,7.04),
    (162.08,0,-.87,6.85,7.35),(165,0,-1.31,6.65,7.46),(167.65,0,-1.64,6.24,7.30),
    (170,0,-1.92,5.35,6.49),(171.82,0,-2.24,3.64,4.57),(172.65,0,-2.34,.14,.29),
]


def trunk(z,a):
    points = rings(TORSO,z,a,power=.95)
    x,d,h = np.moveaxis(points,-1,0)
    side = np.abs(x)
    front = (2.44*bell(side,h,6.54,133.8,4.14,4.03)-.54*bell(side,h,6.06,129.93,4.36,1.22)
             +.72*bell(side,h-.11*side,7.44,143.83,5.29,.78)
             -.32*bell(x,h,0,145.7,1.38,1.94)+.48*bell(side,h,2.59,149.2,1.05,4.18)
             +.38*bell(x,h,0,113.7,5.07,5.32)-.40*bell(x,h,-.11,112.16,.62,.77)
             +.28*bell(side,h,10.53,109.7,1.89,7.0))
    back = 1.16*bell(side,h,8.59,136,4.41,6.29)-.42*bell(x,h,0,134.7,1.24,11.5)
    d += np.maximum(np.cos(a),0)**.86*front-np.maximum(-np.cos(a),0)**1.4*back
    return points


def body(material):
    angle = np.linspace(-np.pi,np.pi,90,endpoint=False)[None,:]
    for name,lo,hi,part in [('Rib cage, abdomen and clavicles',98.5,147.1,'torso'),
                           ('Sternocleidomastoid and clavicle transition',147.0,156.4,'neck')]:
        z = np.linspace(lo,hi,104 if part=='torso' else 28)[:,None]
        net(name,trunk(z,angle),material['skin'],part,caps=True)
    for side in (1,-1):
        z = np.linspace(92.9,146.2,86)[:,None]
        q = rings(ARM,z,angle,power=.91)
        x,d,h = np.moveaxis(q,-1,0)
        d += np.maximum(np.cos(angle),0)*(.42*bell(x,h,24.85,106,3.8,6.12)+.44*bell(x,h,19.72,129,3.7,6.27))
        d -= np.maximum(-np.cos(angle),0)*.32*bell(x,h,22.2,117.7,2.63,3.07)
        q[...,0] *= side
        net('Deltoid, olecranon and bare forearm',q,material['skin'],'arm',caps=True,reverse=side<0)
        shell('Palm with palmar pads and wrist tendons',[
            (86.31,26.38,5.23,1.19,.91),(87.24,26.63,5.17,2.39,1.4),
            (89,26.30,5.01,2.82,1.84),(92.1,25.96,4.66,2.18,1.93),
            (94.5,25.92,4.02,1.80,1.66),(95.86,25.68,3.92,1.73,1.65),
        ],material['skin'],'hand',side=side,steps=43,power=.87)
        for i,(name,knuckles) in enumerate(FINGERS.items()):
            points = path([(side*x,d,h) for x,d,h in knuckles],36)
            width = [.71,.77,.70,.58,.79][i]
            u = np.linspace(0,1,len(points))
            shape = np.interp(u,[0,.18,.33,.48,.62,.76,.88,.96,1],[1,.83,.91,.75,.78,.64,.69,.41,.02])
            pipe('Finger skin | '+name,points,width*shape,material['skin'],name,sides=15)
            end = points[-6]+[.05*side,-.42,.14]
            ellipsoid('Mint almond nail | '+name,end,(.71*width,.19,.94*width),material['mint'],name,17)
            if name in ('middle','ring','index'):
                point = points[7 if name=='index' else 9]
                ring_set('Finger band | '+name,[point],[(1,0,0)],[(0,1,0)],
                         width*.95,width*.92,.11,material['chrome'],name,sides=18,tube=8)


def planes(x,z):
    ax = abs(x)
    return (.75*bell(x,z,0,152.3,2.25,1.37)+.57*bell(ax,z,4.8,154.05,1.48,1.73)
            -.28*bell(ax,z,5.08,155.99,1.6,1.56)+1.21*bell(ax,z,4.47,160.21,1.62,2.0)
            +.89*bell(x,z,0,155.37,2.43,1.57)-.22*bell(x,z,0,153.95,1.71,.43)
            -1.24*bell(ax,z,3.12,162.06,1.46,1.03)+.52*bell(ax,z,3.3,163.78,2.4,.65)
            +1.43*bell(x,z,.055,161.23,.71,2.41)+2.73*bell(x,z,-.026,158.36,1.09,1.19)
            +1.56*bell(ax,z,1.07,157.84,.66,.61)-.54*bell(ax,z,.93,157.69,.33,.22)
            +.41*bell(x,z,0,157.17,.44,.42)-.34*bell(x,z,0,156.44,.29,.49))


def surface(angle,z,padding=0):
    _,depth,width,radius = np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c = np.cos(angle)
    x = (width+padding)*np.sin(angle)
    d = depth+(radius+padding)*np.sign(c)*abs(c)**.88+planes(x,z)*np.maximum(c,0)**1.26
    return np.stack(np.broadcast_arrays(x,d,z),axis=-1)


def front(x,z):
    _,depth,width,radius = np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c = np.sqrt(np.maximum(0,1-(x/width)**2))
    return depth+radius*c**.88+planes(x,z)*c**1.26


def eye_line(u,side):
    line = 161.68+.41*u+.06*np.sin(np.pi*u)+side*.013
    width = np.maximum(0,np.sin(np.pi*u))**.68
    return line,width


def eye(side,m):
    u = np.linspace(0,1,56)[None,:]
    v = np.linspace(0,1,30)[:,None]
    x = side*(1.38+3.66*u)
    mid,width = eye_line(u,side)
    z = mid+width*(.86*v-.325)
    d = front(x,z)+.066+width*(.092+.382*np.sin(np.pi*v)**.86)
    eye_surface = np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Exposed moist sclera',eye_surface,m['white'],'head',closed=False,reverse=side<0)
    for name,radius,lift in [('iris',.76,.023),('pupil',.34,.043)]:
        x = np.linspace(-1,1,46)[None,:]
        local = 3.19+radius*x
        mid,width = eye_line((local-1.38)/3.66,side)
        center = 162.10
        r = radius*np.sqrt(np.maximum(1e-8,1-x*x))
        low = np.clip(center-r,mid-.325*width,mid+.535*width)
        high = np.clip(center+r,mid-.325*width,mid+.535*width)
        z = low+(high-low)*v
        t = np.clip((z-mid+.325*width)/(.86*width),0,1)
        d = front(side*local,z)+.066+width*(.092+.382*np.sin(np.pi*t)**.86)+lift
        uv = np.stack(np.broadcast_arrays(.5+.493*x,.5-.493*(z-center)/radius),axis=-1)
        q = np.stack(np.broadcast_arrays(side*local,d,z),axis=-1)
        net(name.title()+' with fitted corneal cap',q,m[name],'head',closed=False,uv=uv,reverse=side<0)
    length = np.linspace(0,1,56)
    for index,label,key,gauge in [(0,'Lower lid and waterline','lid',.078),(-1,'Upper lid and lash margin','liner',.064)]:
        rim = eye_surface[index].copy()
        rim[:,1] += .037
        pipe(label,rim,.017+gauge*np.sin(np.pi*length)**.68,m[key],'head',sides=10)
    guide = path([(side*x,0,z) for x,z in [(2.15,162.47),(3.16,162.67),(4.12,162.53),(4.85,162.36),(5.50,162.66),(5.78,162.94)]],38)
    guide[:,1] = front(guide[:,0],guide[:,2])+.20
    pipe('Swept black outer wing',guide,.019+.099*np.sin(np.pi*np.linspace(0,1,len(guide)))**.88,m['liner'],'head')
    guide[:,2] += .161
    guide[:,1] = front(guide[:,0],guide[:,2])+.23
    pipe('Mint graphic liner',guide,.013+.054*np.sin(np.pi*np.linspace(0,1,len(guide)))**.69,m['mint'],'head',sides=8)
    for i,j in enumerate(range(11,52,4)):
        base = eye_surface[-1,j]
        t = i/10
        lash = path([base,base+[side*(.078+.064*t),.18,.09],base+[side*(.105+.19*t),.26,.12+.13*t]],10)
        pipe('Lash sweep',lash,np.linspace(.027,.004,len(lash)),m['liner'],'head',sides=5)


def ear(side,m):
    a = np.linspace(-np.pi,np.pi,49,endpoint=False)[None,:]
    r = np.linspace(.017,1,24)[:,None]
    z = 160.11+2.54*r*np.sin(a)
    d = -.35+1.37*r*np.cos(a)-.62*r*np.sin(a)
    x = side*(6.55+.31*r+.79*np.exp(-((r-.77)/.20)**2)-.23*np.exp(-((r-.31)/.22)**2))
    net('Concha, antihelix and lobe',np.stack(np.broadcast_arrays(x,d,z),axis=-1),
        m['skin'],'head',caps=True,reverse=side>0)
    t = np.linspace(-.62,5.19,35)
    q = np.c_[side*(7.34+.17*np.sin(t)), -.35+1.25*np.cos(t)-.61*np.sin(t), 160.13+2.28*np.sin(t)]
    pipe('Helix cartilage',q,.143+.055*np.sin(t+.6),m['skin'],'head',sides=10)
    ellipsoid('Tragus',(side*6.93,.52,160.03),(.29,.39,.53),m['skin'],'head',19)
    ellipsoid('Lobule',(side*7.12,.22,157.76),(.53,.52,.56),m['skin'],'head',19)
    ring_set('Silver oval earring',[(side*7.35,.55,156.19)],[(0,0,1)],[(side*.79,.61,0)],
             1.8,1.03,.152,m['chrome'],'head',sides=38,tube=10)
    ellipsoid('Silver ear stud',(side*7.658,.24,160.86),(.148,.165,.16),m['chrome'],'head',11)


def mouth(m):
    u = np.linspace(-1,1,86)[None,:]
    v = np.linspace(0,1,28)[:,None]
    x = -.035+2.35*u
    span = np.maximum(0,1-u*u)**.75
    seam = 155.26-.106*abs(u)**1.25+.089*np.exp(-((u+.06)/.29)**2)
    bow = .65+.11*np.exp(-((abs(u)-.29)/.22)**2)-.065*np.exp(-(u/.16)**2)
    for sign,label in [(1,'Cupid bow and upper vermilion'),(-1,'Lower vermilion')]:
        z = seam+sign*span*v*(bow if sign==1 else .77)
        d = front(x,z)+span*(.038+.19*(1-v)+.32*np.sin(np.pi*v)**1.19)
        uv = np.stack(np.broadcast_arrays((u+1)/2,v),axis=-1)
        net(label,np.stack(np.broadcast_arrays(x,d,z),axis=-1),m['lipUpper' if sign>0 else 'lipLower'],
            'head',closed=False,uv=uv,reverse=sign<0)
    q = np.c_[x[0],front(x[0],seam[0])+.247*span[0],seam[0]]
    pipe('Lip closure and commissures',q,.007+.031*span[0],m['crease'],'head',sides=9)


def face(m):
    angle = np.linspace(-np.pi,np.pi,162,endpoint=False)[None,:]
    z = np.linspace(151.12,172.65,166)[:,None]
    q = surface(angle,z)
    uv = portrait_uv(q[...,0],q[...,2])
    blend = np.clip((np.cos(angle)-.16)/.37,0,1)[...,None]
    edge = np.where(np.sin(angle)>=0,.995,.005)
    skin_uv = np.stack((edge,np.full_like(edge,.47)),axis=-1)
    uv = uv*blend+skin_uv*(1-blend)
    net('Sculpted cheekbone, chin, nasal bridge and cranial volume',q,m['face'],'head',caps=True,uv=uv)
    for side in (1,-1):
        q = path([(side*x,0,z) for x,z in [(.52,157.64),(.7,157.57),(.84,157.57),(1.10,157.64),(1.23,157.76)]],22)
        q[:,1] = front(q[:,0],q[:,2])+.046
        pipe('Soft nostril aperture',q,.012+.054*np.sin(np.pi*np.linspace(0,1,len(q))),m['crease'],'head',sides=10)
        ear(side,m)
        eye(side,m)
    mouth(m)
