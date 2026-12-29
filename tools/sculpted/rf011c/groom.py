"""Copper curls, the fitted cobalt hard hat and its headlamp assembly."""
import numpy as np

from mesh import TAU, ellipsoid, net, path, pipe, ring_set
from portrait import surface


def hairline(angle):
    return np.interp(abs(angle),[0,.17,.38,.64,.92,1.22,1.53,1.93,2.47,np.pi],
                     [167.11,167.28,167.18,166.31,164.70,161.06,159.75,157.7,154.59,154.04])


def grow(angle,t):
    line = hairline(angle)
    z = line+(170.43-line)*t
    q = surface(angle,z,.38+.43*np.sin(np.pi*t*.84))
    inside_shell = np.clip((z-162.54)/1.89,0,1)
    q[...,1] += 1.29*inside_shell*np.maximum(0,-np.cos(angle))**2.0
    q[...,2] += .13+.43*t
    return q


def groom(m):
    rng = np.random.default_rng(12011)
    a = np.linspace(-np.pi,np.pi,146,endpoint=False)[None,:]
    t = np.linspace(0,1,65)[:,None]
    net('Swept copper scalp base',grow(a,t),m['hair'],'head',caps=True)
    for side in (-1,1):
        for i in range(47):
            u = np.linspace(0,1,31)
            theta = .06+3.06*i/46
            angle = side*(theta+(.53+np.sin(theta)*.57)*u).clip(-np.pi,np.pi)
            t = .026+.43*u+.029*np.sin(13*u+i*.47)
            q = grow(angle,t)
            q[:,0] += side*.054
            q[:,1] += np.cos(angle)*.043
            pipe('Swept copper comb line',q,.023+.023*np.sin(np.pi*u),m['copper' if i%4==0 else 'hair'],'head',sides=5)
        for i in range(6):
            t = np.linspace(0,1,68)
            p = path([(side*(3.35+i*.43),4.85-i*.36,167.0-i*.44),
                      (side*(5.85+i*.18),3.87-i*.30,163.65-i*.48),
                      (side*(6.71+i*.22),2.65-i*.18,159.81-i*.33),
                      (side*(7.12-i*.24),.70-i*.33,156.37-i*.45)],68)
            twist = 1.63*TAU*t+i*.764
            curl = (.44+.41*np.sin(np.pi*t))*np.sin(np.pi*t*.82)**.76
            p[:,0] += side*curl*np.cos(twist)
            p[:,1] += curl*.72*np.sin(twist)
            pipe('Temple curl',p,.104*np.sin(np.pi*t)**.80+.01,m['copper' if i%2 else 'hair'],'head',sides=8)
            for strand in range(5):
                q = p+np.c_[.11*side*np.cos(twist+strand),.11*np.sin(twist+strand),.10*np.sin(twist-strand)]
                pipe('Fine temple curl strands',q,.016+.027*np.sin(np.pi*t),m['hairLight' if strand==1 else 'copper'],'head',sides=5)
    center = np.array([.71,-8.47,153.70])
    ellipsoid('Tied low ponytail root',center+[0,.65,.02],(2.12,1.73,2.15),m['hair'],'hair',30)
    ring_set('Hair elastic',[center+[.02,-.92,-.49]],[(1,0,0)],[(0,.61,.79)],2.18,2.03,.20,
             m['gasket'],'hair',sides=32,tube=8)
    for n in range(36):
        t = np.linspace(0,1,90)
        phase = n*2.399+rng.uniform(-.15,.15)
        loops = phase+TAU*t*(.85+1.12*rng.random())+.27*np.sin(9*t+phase)
        spread = .45+1.58*np.sin(np.pi*t)**.71
        x = .70+(.59+.34*np.sin(n))*t+spread*np.cos(loops)
        x += (2.91+.53*np.sin(n))*np.cos(phase)*np.sin(np.pi*t*.85)
        d = -8.48-6.22*t-1.00*np.sin(np.pi*t)+.86*spread*np.sin(loops)
        d += 1.34*np.sin(phase)*np.sin(np.pi*t)
        z = 153.88-(10.43+1.74*np.cos(n))*t+.59*np.sin(loops)+.83*np.sin(phase)*np.sin(t*np.pi)
        q = np.c_[x,d,z]
        radius = .024+(.24+.16*rng.random())*np.sin(np.pi*t)**.69
        pipe('Loose spiral curl',q,radius,m['hair' if n%4==0 else 'copper'],'hair',sides=9)
        for i in range(3):
            fiber = q+np.c_[.68*radius*np.sin(loops+i),.82*radius*np.cos(loops+i),.35*radius*np.sin(loops-i)]
            pipe('Fine ponytail copper fiber',fiber,.014+.03*np.sin(np.pi*t),
                 m['hairLight' if (i+n)%3==0 else 'hair'],'hair',sides=5)
    for n in range(15):
        t = np.linspace(0,1,67)
        phase = n*2.399+rng.uniform(-.32,.32)
        drift = np.sin(np.pi*t*.83)**.82
        wave = np.sin(phase+(6.0+n*.39)*t)
        x = .73+(.83+3.11*np.cos(phase))*drift+1.49*wave*drift
        d = -8.9-5.87*t+1.02*np.sin(phase)*drift+.83*np.cos(phase+11*t)*drift
        z = 153.63-(9.89+2.77*np.sin(phase))*t+.91*wave*drift
        pipe('Fine ponytail copper fiber | flyaway',np.c_[x,d,z],
             .006+(.038+.016*rng.random())*np.sin(np.pi*t)**.76,m['hairLight' if n%4==0 else 'copper'],
             'hair',sides=5)


def helmet_surface(a,t,padding=0):
    c = np.cos(a)
    radius = np.sqrt(np.maximum(.00012,1-t**2.77))*(1+.010*np.cos(3*a-1)*t)
    z = 164.67+10.87*t+.85*c*(1-t)-.46*(1-c)**.85*(1-t)
    x = (8.25*radius+padding)*np.sin(a)
    d = -1.23+(8.02*radius+padding)*np.sign(c)*abs(c)**.91
    return np.stack(np.broadcast_arrays(x,d,z),axis=-1)


def hat(m):
    a = np.linspace(-np.pi,np.pi,135,endpoint=False)[None,:]
    q = helmet_surface(a,np.linspace(0,.99995,70)[:,None])
    net('Cobalt impact shell with compound crown',q,m['blue'],'head',caps=True)
    t = np.linspace(0,1,21)[:,None]
    cosine = np.cos(a)
    bill = .44+2.97*np.maximum(0,cosine)**3
    x = (8.26+.84*t)*np.sin(a)
    d = -1.23+(8.04+t*bill)*np.sign(cosine)*abs(cosine)**.91
    z = 164.67+.85*cosine-.46*(1-cosine)**.85-t*(.19+.48*np.maximum(0,cosine)**2)
    brim = np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Swept wraparound brim',brim,m['blue'],'head')
    underside = brim.copy()
    underside[...,2] -= .22
    net('Brim underside',underside,m['blueEdge'],'head',reverse=True)
    pipe('Brim rolled edge',np.vstack([brim[-1],brim[-1,:1]]),.123,m['blueEdge'],'head',sides=8)
    for angle in (-.35,0,.35,np.pi-.35,np.pi,np.pi+.35):
        t = np.linspace(.12 if angle<.36 else .04,.996,53)
        q = helmet_surface(np.full(len(t),angle),t,.058)
        q[:,2] += .063
        pipe('Injection-molded reinforcement rib',q,.037+.088*np.sin(np.pi*t)**.86,m['blue'],'head',sides=8)
    a = np.linspace(-np.pi,np.pi,128,endpoint=False)[None,:]
    t = np.linspace(.026,.221,16)[:,None]+.052*np.cos(a)
    strap = helmet_surface(a,np.maximum(.015,t),.19)
    net('Headlamp elastic webbing',strap,m['web'],'head')
    for line in (strap[0],strap[-1]):
        pipe('Lamp band outer binding',np.vstack([line,line[:1]]),.061,m['gasket'],'head',sides=6)
    for side in (-1,1):
        angle = 1.48*side
        side_point = helmet_surface(angle,.17,.31)
        ellipsoid('Band tension adjuster',side_point,(.23,.91,.76),m['gasket'],'head',17)
        ring_set('Band adjuster oblong eye',[side_point+[side*.23,0,0]],[(0,0,1)],[(0,1,0)],.51,.57,.088,
                 m['steel'],'head',sides=18,tube=7)
    lamp(m)


def lamp(m):
    center = np.array([.03,7.89,171.97])
    axis = np.array([0,.915,.404])
    xaxis = np.array([1,0,0])
    along = np.cross(xaxis,axis)
    theta = np.linspace(0,TAU,68,endpoint=False)[None,:]
    def casing(name,profile,key):
        levels,radius = np.asarray(profile).T
        points = (center+levels[:,None,None]*axis
                  +radius[:,None,None]*(np.sin(theta)[...,None]*xaxis+np.cos(theta)[...,None]*along))
        net(name,points,m[key],'head',caps=True,reverse=True)
    casing('Shell anchored lamp bracket',[(-3.51,1.26),(-2.96,1.56),(-1.30,1.57),(-.92,1.53)],'gasket')
    casing('Headlamp thermoplastic housing',[(-1.10,1.83),(-.61,2.34),(.19,2.43),(1.06,2.43),(1.41,2.33)],'gasket')
    casing('Tarnished aluminum lens bezel',[(1.24,2.32),(1.53,2.35),(1.69,2.23),(1.73,2.09)],'gasket')
    casing('Clouded headlamp optic',[(1.70,1.89),(1.79,1.81),(1.86,1.13),(1.91,.06)],'lamp')
    ring_set('Headlamp focus ring',[center+axis*1.90],[xaxis],[along],1.47,1.47,.079,
             m['steel'],'head',sides=42,tube=8)
    ring_set('Protective metal optic edge',[center+axis*1.80],[xaxis],[along],1.95,1.95,.048,
             m['steel'],'head',sides=42,tube=8)
    ellipsoid('Lamp emitter',center+axis*1.94,(.52,.15,.52),m['lamp'],'head',25)
    for side in (-1,1):
        ellipsoid('Lamp swivel bolt',(side*2.38,7.72,171.73),(.29,.55,.55),m['steel'],'head',15)
