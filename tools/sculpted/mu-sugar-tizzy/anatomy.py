"""Tizzy's heavy deltoids, raised chest, tendons and individual hand landmarks."""

import numpy as np

from mesh import TAU, ball, freckles, material, net, paint, shell, spline, tube


TORSO = [
    (133,0,-9,25,27), (145,0,-8,44,34), (159,0,-8,75,43),
    (174,0,-5,97,49), (191,0,-2,104,45), (207,0,0,93,43),
    (227,0,-1,82,43), (251,0,-4,75,43), (273,0,-6,69,43),
    (299,0,-6,63,43), (322,0,-7,63,45), (344,0,-8,67,47),
    (369,0,-9,71,49), (384,0,-11,69,47),
]

ARM = [
    (151,64,-9,6,10), (161,87,-9,17,23), (176,100,-9,25,32),
    (194,104,-8,30,36), (215,106,-7,28,37), (233,108,-5,24,35),
    (251,111,-2,21,32), (270,117,1,22,32), (289,122,4,21,28),
    (309,126,7,17,23), (329,132,10,17.5,22), (347,136,14,19,24),
    (366,140,18,17,23), (387,143,22,15,19.5), (407,145,24,13,16),
    (425,147,25,12.4,14), (438,147,27,13,14),
]

FINGERS = [
    [(137,46,460),(134,48,473),(131,51,484),(130,55,489)],
    [(143,40,464),(140,44,478),(137,50,490),(136,55,497)],
    [(152,35,465),(150,39,480),(146,45,492),(143,49,497)],
    [(160,28,462),(159,32,474),(155,38,485),(151,44,490)],
    [(136,34,445),(132,38,453),(126,41,466),(127,47,476)],
]
FINGER_NAMES = ('Index','Middle','Ring','Little','Thumb')


def fingers(side):
    return [[(side*x,d,y) for x,d,y in points] for points in FINGERS]


def lobe(y, a, height, angle, radius, spread):
    return np.exp(-((y-height)/radius)**2 - (np.angle(np.exp(1j*(a-angle)))/spread)**2)


def chest_point(y, a, lift=0):
    _, d, wide, deep = np.moveaxis(spline(TORSO, y), -1, 0)
    sine, cosine = np.sin(a), np.cos(a)
    x = wide * np.sign(sine) * abs(sine)**.93
    f = np.maximum(cosine, 0)
    muscle = 0
    for s in (-1, 1):
        muscle += 15.2*lobe(y,a,196,s*.59,25,.54)
        muscle += 3.2*lobe(y,a,162,s*.73,9,.71)
        muscle += 5.8*lobe(y,a,201,np.pi+s*.86,38,.48)
        muscle += 3.4*lobe(y,a,241,np.pi+s*.44,53,.53)
        muscle += 3.1*lobe(y,a,260,s*1.0,13,.57)
        muscle += 2.7*lobe(y,a,280,s*.95,11,.55)
        for k, z in enumerate((235, 260, 282, 306)):
            muscle += (5.9-.59*k)*lobe(y,a,z,s*(.27-.041*k),11+.92*k,.29)
    muscle -= f*2.6*np.exp(-(x/3.0)**2-((y-197)/26)**2)
    muscle -= 1.2*lobe(y,a,188,np.pi,51,.12)
    muscle -= .92*lobe(y,a,322,0,4,.052)
    return np.stack(np.broadcast_arrays(x+lift*sine,
                                        d+(deep+muscle+lift)*np.sign(cosine)*abs(cosine)**.88,
                                        y+0*a), axis=-1)


def arm_point(y, a, side=1, lift=0):
    x, d, wide, deep = np.moveaxis(spline(ARM, y), -1, 0)
    sine, cosine = np.sin(a), np.cos(a)
    form = (7.2*lobe(y,a,197,1.19,30,.94) + 5.9*lobe(y,a,258,.38,32,.71)
            + 4.8*lobe(y,a,252,2.57,34,.86) + 4.1*lobe(y,a,342,.99,31,.64)
            + 2.3*lobe(y,a,360,-.52,34,.59) - 1.7*lobe(y,a,310,.11,11,.95))
    veins = .64*lobe(y,a+.17*np.sin(y*.04),366,.42,38,.049)
    veins += .54*lobe(y,a+.1*np.cos(y*.051),258,.73,32,.051)
    return np.stack(np.broadcast_arrays(side*(x+(wide+form+veins+lift)*sine),
                                        d+(deep+form+veins+lift)*cosine,
                                        y+.36*np.sin(a)*np.exp(-((y-311)/17)**2)), axis=-1)


def build(skin):
    nipple = material('Tizzy | warm pink areola', 'a86047', .68, finish=190)
    nail = material('Tizzy | bare umber fingernail', 'b97961', .55, finish=190)
    fold = material('Tizzy | hand creases', '8c503b', .73, finish=190)
    neck = [(95,0,-13,19,20),(106,0,-13,21,26),(122,0,-13,21,28),
            (138,0,-10,25,32),(154,0,-9,34,37),(166,0,-8,41,38),(176,0,-7,48,40)]
    y = np.linspace(95, 176, 74)[:, None]
    a = np.arange(109)[None, :] * TAU / 109
    _, d, w, r = np.moveaxis(spline(neck,y), -1, 0)
    x = w*np.sin(a)
    f = np.maximum(0,np.cos(a))
    tendon = 3.0*f*np.exp(-((abs(x)-(15-(y-120)*.31))/2.8)**2-((y-125)/29)**2)
    front = d+r*np.cos(a)+tendon + 2.6*f*np.exp(-(x/4.6)**2-((y-129)/7)**2)
    grid = np.stack([x, front, y+0*a], axis=-1)
    throat = net('Sternomastoids and throat', grid, skin, 'neck')
    throat['surfaceProfile'] = 'skin'
    paint(throat, freckles(grid,skin,2301,.55), 288, 132)

    a = np.arange(228)[None, :] * TAU / 228
    y = np.linspace(133,384,202)[:, None]
    grid = chest_point(y, a)
    torso = net('Pectorals and abdomen', grid, skin, 'torso')
    torso['surfaceProfile'] = 'skin'
    coverage = .43+.8*np.exp(-((y-175)/85)**2)
    tone = freckles(grid,skin,2302,coverage)
    tone += lobe(y,a,322,0,4.1,.051)[...,None]*[-.14,-.059,-.034]
    for side in (-1,1):
        tone += lobe(y,a,205,side*.64,4.7,.051)[...,None]*[-.105,-.044,-.031]
        ball('Nipple', chest_point(205,side*.64,1.01),(1.1, .62, .98), nipple,'torso',14)
    paint(torso, tone, 288, 224)

    for side in (-1,1):
        a = np.arange(208)[None, :] * TAU / 208
        y = np.linspace(151,438,244)[:, None]
        grid = arm_point(y,a,side)
        arm = net('Deltoid bicep and forearm',grid,skin,'arm')
        arm['surfaceProfile'] = 'skin'
        tone = freckles(grid,skin,2303+side,.79+.50*lobe(y,a,187,.76,79,1.3))
        tone += lobe(y,a,308,.15,16,.73)[...,None]*[.019,-.013,-.01]
        paint(arm,tone,12 if side<0 else 236,451)
        palm = [(423,147,25,12,13),(438,147,27,13,14.8),(450,147,32,14.6,14.6),
                (459,147,34,15.5,14),(467,146,34,14.5,11)]
        shell('Palm',[(h,side*x,d,w,r) for h,x,d,w,r in palm],skin,'hands',.86,.15,36,39)
        for index, (label, points) in enumerate(zip(FINGER_NAMES,fingers(side))):
            y = np.linspace(points[0][2],points[-1][2],27)
            center = spline([(p[2],p[0],p[1]) for p in points],y)
            t = np.linspace(0,1,len(y))
            width = (5.35-.26*index+1.37*(index==4))*(1-.22*t)
            width += .61*np.exp(-((t-.39)/.10)**2)
            width *= np.sqrt(np.clip((1.004-t)/.12,.02,1))
            path = np.c_[center,y]
            tube(label,path,width,skin,'hands',15)
            tip = path[-5]+[.3*side,-width[-5]*.89,-.15]
            ball(label+' nail',tip,(width[-5]*.64,.72,2.52),nail,'hands',13)
            for k in (10,17):
                u = np.linspace(-.76,.76,11)
                ridge = path[k]+np.stack([u*width[k],(1-.40*u*u)*width[k],.64*u*u],axis=1)
                tube(label+' crease',ridge,.105,fold,'hands',5)
