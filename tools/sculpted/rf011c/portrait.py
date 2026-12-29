"""RF011C's freckled facial planes, ear anatomy and neutral working expression."""
import numpy as np

from mesh import ellipsoid, lerp_profile, net, path, pipe, rings
from pigment import bell, portrait_uv


HEAD = [
    (149.63,0,1.12,1.05,1.63),(150.01,0,.99,2.77,2.28),
    (151.05,-.02,.86,4.07,3.91),(152.47,-.015,.49,5.06,4.86),
    (154.56,-.017,-.14,5.97,5.90),(157.0,-.018,-.69,6.50,6.68),
    (160.23,0,-1.06,6.67,7.15),(162.6,.025,-1.22,6.59,7.37),
    (165.12,.034,-1.51,6.31,7.23),(167.62,.045,-1.59,5.56,6.63),
    (169.15,.06,-1.58,3.90,4.88),(170.14,.07,-1.64,1.92,2.76),(170.46,.07,-1.67,.10,.15),
]
NECK = [
    (138.4,0,-1.35,5.76,4.31),(141.58,0,-1.27,5.30,4.53),
    (145.1,0,-1.22,4.58,4.38),(149.2,0,-1.64,4.19,3.93),
    (151.65,0,-1.71,4.23,3.97),(154.14,0,-1.30,4.69,4.40),
]


def planes(x,z):
    u = abs(x)
    chin = .91*bell(x,z,.07,150.94,2.51,1.19)
    jaw = .265*bell(u,z,4.68,152.81,1.38,1.46)
    cheek = .85*bell(u,z,4.65,158.52,1.70,2.21)-.39*bell(u,z,4.31,154.47,1.62,1.36)
    mouth = .71*bell(x,z,.068,154.48,2.45,1.52)-.24*bell(x,z,.05,152.86,1.71,.49)
    brow = .61*bell(u,z,3.16,163.05,2.50,.77)-.98*bell(u,z,3.29,161.1,1.53,1.0)
    nose = (1.63*bell(x,z,.026,159.62,.72,2.32)+2.32*bell(x,z,.01,157.57,1.06,1.02)
            +1.19*bell(u,z,1.02,157.13,.57,.57)-.49*bell(u,z,.88,157.04,.32,.24)
            +.24*bell(x,z,.029,156.65,.36,.31)-.31*bell(x,z,.059,155.41,.36,.54))
    return chin+jaw+cheek+mouth+brow+nose


def surface(angle,z,padding=0):
    cx,depth,width,radius = np.moveaxis(lerp_profile(HEAD,z),-1,0)
    cosine = np.cos(angle)
    x = cx+(width+padding)*np.sin(angle)
    d = depth+(radius+padding)*np.sign(cosine)*abs(cosine)**.91+planes(x,z)*np.maximum(cosine,0)**1.29
    return np.stack(np.broadcast_arrays(x,d,z),axis=-1)


def front(x,z):
    cx,depth,width,radius = np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c = np.sqrt(np.maximum(0,1-((x-cx)/width)**2))
    return depth+radius*c**.91+planes(x,z)*c**1.29


def neck(m):
    z = np.linspace(138.4,154.14,53)[:,None]
    a = np.linspace(-np.pi,np.pi,95,endpoint=False)[None,:]
    q = rings(NECK,z,a,power=.87)
    x,d,h = np.moveaxis(q,-1,0)
    d += np.maximum(np.cos(a),0)*(.42*bell(abs(x),h,2.31+.058*(h-145),146.8,.69,4.86)
                                   +.25*bell(x,h,0,145.6,1.31,3.1))
    net('Neck with sternocleidomastoid and collar base',q,m['skin'],'neck',caps=True)


def auricle(side,m):
    a = np.linspace(-np.pi,np.pi,51,endpoint=False)[None,:]
    r = np.linspace(.012,1,27)[:,None]
    z = 157.9+2.35*r*np.sin(a)
    d = -.36+1.43*r*np.cos(a)-.45*r*np.sin(a)
    x = side*(6.31+.31*r+.66*np.exp(-((r-.76)/.22)**2)-.267*np.exp(-((r-.31)/.27)**2)+.134*r*np.sin(a))
    q = np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Ear cartilage and conchal recess',q,m['skin'],'head',caps=True,reverse=side>0)
    t = np.linspace(-.63,5.18,42)
    q = np.c_[side*(6.92+.19*np.sin(t)),-.27+1.34*np.cos(t)-.37*np.sin(t),157.96+2.16*np.sin(t)]
    pipe('Outer helix',q,.153+.069*np.sin(t+.5),m['skin'],'head',sides=9)
    ellipsoid('Lobule',(side*6.59,.32,155.62),(.54,.61,.72),m['skin'],'head',20)
    ellipsoid('Tragus',(side*6.54,.69,157.67),(.24,.37,.44),m['skin'],'head',19)


def crease(u,side):
    height = 161.04+.235*u+.128*np.sin(np.pi*u)+.035*side*u
    shape = np.maximum(0,np.sin(np.pi*u))**.67
    return height,shape


def eye(side,m):
    u = np.linspace(0,1,60)[None,:]
    v = np.linspace(0,1,27)[:,None]
    x = side*(1.67+3.52*u)
    mid,w = crease(u,side)
    z = mid+w*(.822*v-.32)
    d = front(x,z)+.029+w*(.069+.267*np.sin(np.pi*v)**.86)
    q = np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Exposed moist sclera',q,m['white'],'head',closed=False,reverse=side<0)
    iris_center = 161.44
    for mat,rise,lift in [('iris',.845,.023),('pupil',.362,.043)]:
        radius = np.linspace(-.999,.999,45)[None,:]
        local = 3.27+rise*radius
        mid,w = crease((local-1.67)/3.52,side)
        circle = rise*np.sqrt(1-radius**2)
        lower = np.clip(iris_center-circle,mid-.32*w,mid+.502*w)
        upper = np.clip(iris_center+circle,mid-.32*w,mid+.502*w)
        z = lower+(upper-lower)*v
        k = np.clip((z-mid+.32*w)/(.822*w),0,1)
        d = front(side*local,z)+.029+w*(.069+.267*np.sin(np.pi*k)**.86)+lift
        uv = np.stack(np.broadcast_arrays(.5+.493*radius,.5-.493*(z-iris_center)/rise),axis=-1)
        net(mat.title()+' fitted to exposed cornea',np.stack(np.broadcast_arrays(side*local,d,z),axis=-1),
            m[mat],'head',closed=False,reverse=side<0,uv=uv)
    length = np.linspace(0,1,60)
    lift = np.sin(np.pi*length)**.62
    t = np.linspace(0,1,19)[:,None]
    for i,sign,label,gauge in [(-1,1,'Soft upper lid continuous to brow',.626),
                                (0,-1,'Soft lower lid continuous to cheek',.521)]:
        edge = q[i]
        x = edge[:,0]+side*.11*t*(2*length-1)**3
        z = edge[:,2]+sign*gauge*t*lift
        depth = front(x,z)+(.034+.160*(1-t)**.92)*lift+.075*np.sin(np.pi*t)*lift
        lid = np.stack(np.broadcast_arrays(x,depth,z),axis=-1)
        uv = portrait_uv(x,z)
        net(label,lid,m['face'],'head',closed=False,uv=uv,reverse=sign*side<0)
        rim = lid[0].copy()
        rim[:,1] += .026
        pipe('Natural eyelid edge',rim,.010+.038*lift,m['lid'],'head',sides=8)
        if sign>0:
            rim[:,1] += .019
            rim[:,2] += .024*lift
            pipe('Root of the upper lashes',rim,.009+.027*lift,m['lash'],'head',sides=7)
    for i,j in enumerate(range(10,54,4)):
        base = q[-1,j]+[0,.04,.012]
        t = i/10
        lash = path([base,base+[side*(.017+.049*t),.091,.042],
                     base+[side*(.022+.135*t),.157,.067+.065*t]],9)
        pipe('Natural upper lash',lash,np.linspace(.019,.003,len(lash)),m['lash'],'head',sides=5)


def lips(m):
    u = np.linspace(-1,1,78)[None,:]
    v = np.linspace(0,1,31)[:,None]
    x = .066+2.53*u
    shape = np.maximum(0,1-u*u)**.79
    seam = 154.274+.110*np.exp(-((u+.032)/.33)**2)-.088*abs(u)**1.33
    cupid = .573+.105*np.exp(-((abs(u)-.29)/.205)**2)-.053*np.exp(-(u/.15)**2)
    for sign,label in [(1,'Upper lip with shallow cupid bow'),(-1,'Lower lip and vermilion edge')]:
        z = seam+sign*shape*v*(cupid if sign>0 else .716)
        d = front(x,z)+shape*(.034+.136*(1-v)+.301*np.sin(np.pi*v)**1.21)
        uv = np.stack(np.broadcast_arrays((u+1)/2,v),axis=-1)
        net(label,np.stack(np.broadcast_arrays(x,d,z),axis=-1),m['lipUpper' if sign>0 else 'lipLower'],
            'head',closed=False,uv=uv,reverse=sign<0)
    q = np.c_[x[0],front(x[0],seam[0])+.179*shape[0],seam[0]]
    pipe('Neutral relaxed mouth closure',q,.009+.028*shape[0],m['dark'],'head',sides=9)


def build(m):
    neck(m)
    a = np.linspace(-np.pi,np.pi,162,endpoint=False)[None,:]
    z = np.linspace(149.63,170.46,159)[:,None]
    q = surface(a,z)
    uv = portrait_uv(q[...,0],q[...,2])
    blend = np.clip((np.cos(a)-.11)/.44,0,1)[...,None]
    edge = np.where(np.sin(a)>=0,.994,.006)
    uv = uv*blend+np.stack((edge,np.full_like(edge,.55)),axis=-1)*(1-blend)
    net('Sculpted head, nasal cartilage, cheek and jaw',q,m['face'],'head',caps=True,uv=uv)
    for side in (-1,1):
        q = path([(side*x,0,z) for x,z in [(.53,157.08),(.73,156.995),(.91,156.988),(1.11,157.09),(1.27,157.21)]],25)
        q[:,1] = front(q[:,0],q[:,2])+.038
        pipe('Nostril and alar margin',q,.008+.049*np.sin(np.pi*np.linspace(0,1,len(q))),m['dark'],'head',sides=9)
        auricle(side,m)
        eye(side,m)
    lips(m)
