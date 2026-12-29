"""Ruby's clavicles, lean shoulder build, flexors and independent finger chains."""

import numpy as np

from mesh import TAU, ball, freckles, material, net, paint, shell, spline, tube


TORSO = [
    (112,0,-10,16.7,17.8),(124,0,-10,17.3,19.8),
    (138,0,-10,19.2,22.3),(149,0,-9,26.3,25.2),(157,0,-9,40,30),
    (169,0,-9,62,37),(182,0,-7,73,42),(200,0,-6,72,43),
    (219,0,-6,66,44),(236,0,-7,62,40),(257,0,-8,57,37),
    (278,0,-8,53,36),(299,0,-9,54,37),(320,0,-10,58,40),
    (342,0,-11,64,45),(360,0,-13,71,48),(384,0,-13,77,47),
]

ARM = [
    (163,69,-7,5,9),(173,78,-7,15,19),(188,87,-7,19,25),
    (205,89,-6,20,27),(224,93,-6,18,26),(248,98,-4,15,23),
    (271,101,-2,14,21),(293,104,-2,13,20),(312,106,-1,12,17),
    (334,111,3,14,20),(358,116,6,13,19.2),(379,121,10,11,17),
    (400,125,14,10,14),(419,128,16,10,13),(432,129,17,10.5,13),
]

FINGERS = [
    [(120,30,460),(121,34,474),(123,38,483),(125,43,490)],
    [(126,28,465),(127,31,478),(129,36,489),(131,42,496)],
    [(132,23,463),(134,28,477),(135,33,486),(137,40,493)],
    [(138,18,460),(140,22,472),(141,27,481),(141,34,488)],
    [(122,20,444),(117,23,455),(114,29,465),(114,34,474)],
]
FINGER_NAMES = ('Index','Middle','Ring','Little','Thumb')


def fingers(side):
    return [[(side*x,d,y) for x,d,y in points] for points in FINGERS]


def lobe(y,angle,z,a,ry,ra):
    offset=np.angle(np.exp(1j*(angle-a)))
    return np.exp(-((y-z)/ry)**2-(offset/ra)**2)


def chest_point(y,a,lift=0):
    _,d,w,r=np.moveaxis(spline(TORSO,y),-1,0)
    sine,cosine = np.sin(a),np.cos(a)
    breast=0
    for side in (-1,1):
        breast += 17*lobe(y,a,219,side*.54,26,.48)
        breast += 3.5*lobe(y,a,171+6*abs(sine),side*.61,5.5,.60)
        breast += 4.1*lobe(y,a,220,np.pi+side*.62,35,.55)
        breast += 1.98*lobe(y,a,274,side*.69,29,.27)
    belly=2.2*lobe(y,a,296,0,23,.41)-1.35*lobe(y,a,321,0,3.1,.050)
    sternum=.60*lobe(y,a,148,0,17,.32)
    for side in (-1,1):
        sternum+=.76*lobe(y,a,147,side*.62,19,.30)
    d = d+(r+breast+belly+sternum+lift)*np.sign(cosine)*abs(cosine)**.89
    x = (w+lift)*np.sign(sine)*abs(sine)**.93
    return np.stack(np.broadcast_arrays(x,d,y+0*a),-1)


def arm_point(y,a,side,lift=0):
    x,d,w,r=np.moveaxis(spline(ARM,y),-1,0)
    sine,cosine=np.sin(a),np.cos(a)
    form = (4.9*lobe(y,a,191,1.15,26,.84)+3.5*lobe(y,a,246,.42,32,.69)+
            2.61*lobe(y,a,254,2.66,36,.87)+2.7*lobe(y,a,337,1.04,29,.68)-
            1.8*lobe(y,a,309,.16,12,.67))
    tendon = .65*lobe(y,a+.13*np.sin(y*.07),371,-.14,35,.063)
    out = form+tendon+lift
    return np.stack(np.broadcast_arrays(side*(x+(w+out)*sine),d+(r+out)*cosine,
                                        y+.4*sine*np.exp(-((y-313)/15)**2)),-1)


def build(skin):
    nail=material('Ruby | deep garnet nail polish','4c211d',.46,coat=.22,finish=190)
    fold=material('Ruby | warm knuckle creases','955b42',.70,finish=190)
    y=np.linspace(TORSO[0][0],TORSO[-1][0],210)[:,None]
    a=np.arange(218)[None,:]*TAU/218
    points=chest_point(y,a)
    upper=net('Ruby continuous neck and torso',points,skin,'torso')
    upper['surfaceProfile']='skin'
    color=freckles(points,skin,5731,.24+.22*np.exp(-((y-181)/50)**2))
    color+=lobe(y,a,321,0,3.33,.062)[...,None]*[-.105,-.065,-.043]
    paint(upper,color,519,126)

    for side in (-1,1):
        y=np.linspace(ARM[0][0],ARM[-1][0],242)[:,None]
        a=np.arange(208)[None,:]*TAU/208
        points=arm_point(y,a,side)
        arm=net('Ruby deltoid and forearm',points,skin,'arm')
        arm['surfaceProfile']='skin'
        tone=freckles(points,skin,5734+side,.40+.25*lobe(y,a,194,.72,48,1.35))
        tone += lobe(y,a,309,.25,17,.72)[...,None]*[.037,-.012,-.015]
        paint(arm,tone,16 if side<0 else 240,369)
        palm = [(419,128,16,10,12.6),(431,129,18,10.8,13),(445,129,21,12.3,13),
                (455,130,23,12,12.8),(466,130,24,11.0,10.0)]
        shell('Palm',[(y,side*x,d,w,r) for y,x,d,w,r in palm],skin,'hands',.87,.16,36,36)
        for k,(name,links) in enumerate(zip(FINGER_NAMES,fingers(side))):
            y=np.linspace(links[0][2],links[-1][2],27)
            t=np.linspace(0,1,len(y))
            path=np.c_[spline([(p[2],p[0],p[1]) for p in links],y),y]
            radius=(4.4-.30*k+1.43*(k==4))*(1-.20*t)
            radius+=.43*np.exp(-((t-.40)/.09)**2)
            radius*=np.sqrt(np.clip((1.002-t)/.15,.015,1))
            tube(name,path,radius,skin,'hands',14)
            tip=path[-6]+[.21*side,-radius[-6]*.93,-.25]
            ball(name+' nail',tip,(radius[-6]*.63,.69,2.5),nail,'hands',16)
            u=np.linspace(-.7,.7,11)
            for j in (10,17):
                points=path[j]+np.c_[u*radius[j],(1-.41*u*u)*radius[j],.57*u*u]
                tube(name+' crease',points,.105,fold,'hands',5)
