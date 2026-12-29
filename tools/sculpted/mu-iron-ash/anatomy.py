"""Ash's neck, upper limbs, hand landmarks and sleeve tattoo artwork."""

import numpy as np

from mesh import TAU, ball, linear, material, net, paint, shell, spline, tube


ARM = [
    (174,59,-6,5,10), (185,83,-7,16,20), (196,100,-7,23,29),
    (212,112,-6,27,34), (234,117,-4,26,35), (254,119,-2,24.7,32),
    (278,124,-1,23.5,29.5), (303,127,1,23.5,26.4), (326,131,3,22,24),
    (346,136,7,21,24), (372,139,9,23,25),(394,141,12,21,23.5),
    (421,143,15,18.5,21.1),(444,143.5,19,16.5,18.4),(471,144,24,15.3,16.4),
    (491,144,27,15.7,15.1),
]

FINGERS = [
    [(132,47,518),(129,49,531),(127,51,541),(126,55,548)],
    [(139,40,524),(136,43,540),(133,47,551),(132,51,559)],
    [(148,34,525),(146,37,541),(143,42,552),(141,48,561)],
    [(156,26,523),(155,29,535),(152,34,546),(148,39,553)],
    [(130,37,501),(126,40,515),(122,42,527),(123,49,536)],
]
FINGER_NAMES = ('Index','Middle','Ring','Little','Thumb')


def fingers(side):
    return [[(side*x,d,y) for x,d,y in points] for points in FINGERS]


def arm_point(y, a, side=1, lift=0):
    x, middle, width, radius = np.moveaxis(spline(ARM,y),-1,0)
    f, outside = np.cos(a), np.sin(a)
    top = 5.65*np.exp(-((y-217)/31)**2)*np.maximum(outside,0)**1.4
    biceps = 4.7*np.exp(-((y-271)/30)**2)*np.maximum(f,0)**2.2
    triceps = 3.9*np.exp(-((y-264)/34)**2)*np.maximum(-f,0)**2.2
    flexor = 4.5*np.exp(-((y-360)/25)**2)*np.maximum(.56*f+.82*outside,0)**2
    groove = 1.48*np.exp(-((y-331)/10)**2)*np.maximum(f,0)**2
    detail = top+biceps+triceps+flexor-groove+.48*np.cos(7*a+y*.12)
    return np.stack(np.broadcast_arrays(side*(x+(width+detail+lift)*outside),
                                        middle+(radius+detail+lift)*f,
                                        y+.6*np.sin(a)*np.exp(-((y-333)/17)**2)),axis=-1)


def rose(x, y, radius, petals, rotation):
    a = np.arctan2(y,x)+rotation
    r = np.hypot(x,y)
    line = 0
    for n in range(4):
        offset = np.clip((n-1)*.2,0,1)
        target = radius*(.21+n*.20)*(.80+.20*np.cos(petals*a+n*2.05))
        line = np.maximum(line, np.exp(-((r-target)/(1.05+offset))**4))
    wash = np.maximum(np.sin(petals*a+r/radius*4.7),0)**2
    wash *= np.clip(2-r/radius*2.7,0,1)*np.clip((r/radius-.12)*4.4,0,1)
    return np.maximum(line,.54*wash)


def tattoo(angle, y, side):
    a = (angle+np.pi) % TAU-np.pi
    uv = ((a-1.21+np.pi) % TAU-np.pi)*(28-.029*(y-234))
    ink = np.zeros(np.broadcast_shapes(uv.shape,y.shape))

    def line(value):
        nonlocal ink
        ink = np.maximum(ink,value)

    def leaf(cx, cy, scale, slant):
        local_y = y-cy
        local_x = uv-cx-slant*local_y
        t = (np.arctan2(local_y*.52, local_x)+np.pi) % TAU
        dist = np.hypot(local_x,local_y*.52)
        rim = scale*(.71+.27*np.cos(t*2)**2)
        line(np.exp(-((dist-rim)/1.06)**4))
        line(.83*np.exp(-(local_x/.94)**4-(local_y/(2.02*scale))**6))
        veins = np.exp(-(np.sin(local_y*.46+.46*abs(local_x))/.37)**4)
        line(.71*veins*np.clip((rim-dist),0,1))
        line(.32*np.clip((rim-dist)*.48,0,1)*np.clip(local_x/scale+.35,0,1))

    if side > 0:
        # Tall tracery from deltoid to lower biceps, with pointed Gothic lancets and stem shading.
        for j in (-1, 0, 1):
            dx = uv-11.5*j
            h = y-(205+abs(j)*10)
            valid = (h>0)&(y<283)
            arch = 4.44*np.minimum(1,np.maximum(h,0)/13)**.67
            line(np.exp(-((abs(dx)-arch)/1.02)**4)*valid)
            line(.48*np.exp(-(dx/1.6)**4)*valid)
            line(.50*np.clip((arch-abs(dx))*.56,0,1)*valid*(.38+.62*np.sin(h*.115+j)**2))
        line(rose(uv,y-223,20,5,.43)*.82)
        line(np.exp(-((y-282)/1.4)**4-(uv/20.6)**8))
        leaf(-26,280,9,-.44)
        leaf(25,287,8,.49)
        leaf(-12,348,9,.35)
        leaf(21,365,11,-.68)
        line(rose(uv+5,y-389,20,5,-.44))
        line(rose(uv-16,y-421,19,4,.1))
        leaf(-22,430,7,.53)
    else:
        for px, py, size, turn in [(0,218,29,.35),(-21,250,23,.79),(9,271,19,1.25),
                                   (18,307,17,-.65),(-14,367,24,.5),(9,402,22,.82),
                                   (17,444,16,-.7)]:
            line(rose(uv-px,y-py,size,5,turn))
        for px, py, radius, drift in [(23,238,11,-.46),(-31,270,11,.47),(3,305,12,.59),
                                         (-31,349,9,-.4),(-30,409,10,.45),(7,440,11,-.61)]:
            leaf(px,py,radius,drift)

    reach = np.exp(-((uv+40+12*np.sin(y*.042))/2.5)**2)
    line(.83*reach*((y>211)&(y<463)))
    for px, cy, r, slant in [(-37,228,8,-.65),(-54,258,8,.55),
                              (-38,362,10,.55),(-42,413,8,-.42),(33,340,11,-.51)]:
        leaf(px,cy,r,slant)
    side_arc = uv-26-16*np.sin(y*.036)
    line(.63*np.exp(-(side_arc/1.38)**4)*np.clip(np.sin(y*.043+.25)+.45,0,1))
    # Aged greywash flanks the hard outlines and connects the larger sleeve motifs.
    for i,(cy,cx) in enumerate([(224,12),(251,-28),(279,7),(342,19),(375,-16),(424,23)]):
        field_y = y-cy
        field_x = uv-cx+(field_y*.5 if i%2 else -field_y*.5)
        wash = np.exp(-((field_x/9.2)**2+(field_y/19)**2))
        hatching = .44+.40*np.sin(field_x*2.3+field_y*.63)**2
        line(hatching*wash*.47)
    for px, cy, r, turn in [(45,209,16,-.45),(53,253,19,.2),(49,302,17,.65),
                            (41,382,18,-.4),(35,421,13,.44),(-30,321,15,-.26)]:
        line(.85*rose(uv-px,y-cy,r,4,turn))
    stipple = .79+.21*np.sin(y*.61+uv*.79)*np.cos(y*.88-uv*.62)
    return np.minimum(1,1.17*ink*stipple)


def build(skin):
    nail = material('Ash | matte natural fingernail','ba8b74',.53,finish=190)
    crease = material('Ash | finger creases','9a654d',.68,finish=190)
    rng = np.random.default_rng(42697)
    neck = [(132,0,-9,22,25),(142,0,-10,24,27),(155,0,-10,26,28),
            (169,0,-7,32,35),(182,0,-6,44,43),(195,0,-3,60,49),(218,0,-2,72,51)]
    t = np.linspace(neck[0][0],neck[-1][0],95)[:, None]
    a = np.arange(114)[None,:]*TAU/114
    x,d,w,r = np.moveaxis(spline(neck,t),-1,0)
    lateral = w*np.sin(a)
    d = d+r*np.cos(a)
    sinew = np.exp(-((abs(lateral)-(17+(t-156)*.43))/3.85)**2-((t-174)/24)**2)
    d += 2.6*sinew*np.maximum(np.cos(a),0)
    d += 1.45*np.exp(-(lateral/4.3)**2-((t-171)/9)**2)*np.maximum(np.cos(a),0)
    n = net('Throat and sternocleidomastoid',np.stack([lateral,d,t+0*a],axis=-1),skin,'neck')
    n['surfaceProfile'] = 'skin'
    shell('Chest beneath vest',[(167,0,-7,34,31),(180,0,-5,66,40),(198,0,-5,95,49),
                              (221,0,-2,104,53),(251,0,-1,91,50),(281,0,0,83,46),
                              (327,0,-1,73,44),(390,0,-3,72,43)],skin,'torso',.85,.5,87,84)
    for side in (-1,1):
        a = np.arange(234)[None,:]*TAU/234
        y = np.linspace(ARM[0][0], ARM[-1][0], 264)[:, None]
        grid = arm_point(y,a,side)
        arm = net('Tattooed bare arm',grid,skin,'arm')
        arm['surfaceProfile'] = 'skin'
        ash = 1+.048*np.sin(y*.13+a*14)*np.cos(y*.15-a*19)+rng.normal(0,.030,grid.shape[:2])
        ash -= .092*np.exp(-((y-333)/16)**2)*np.maximum(np.cos(a),0)
        pigment = ash[...,None]*np.array(skin.diffuse_color[:3])
        carbon = linear(np.array([.161,.137,.124]))
        ink = tattoo(a+.005*np.sin(y*.26), y+.46*np.sin(a*28), side)
        bleeding = .075*np.sin(y*.16+11*a)*np.cos(y*.22-7*a)
        coverage = (ink*(.87+bleeding+rng.normal(0,.037,ink.shape)))[...,None]
        pigment += coverage*(carbon-pigment)
        paint(arm, pigment, 10 if side<0 else 254, 383)

        palm = [(475,144,24,15.3,15.3),(491,144,28,16,15.2),(505,144,31,17.9,16.4),
                (519,143.3,33,17.9,15.3),(527,144,34,15.6,12)]
        shell('Palm',[(h,side*x,d,w,r) for h,x,d,w,r in palm],skin,'hands',.82,0,40,37)
        for index, (label, points) in enumerate(zip(FINGER_NAMES, fingers(side))):
            y = np.linspace(points[0][2],points[-1][2],26)
            pd = spline([(p[2],p[0],p[1]) for p in points],y)
            t = np.linspace(0,1,len(y))
            radius = (6.00-index*.24+.93*(index==4))*(1-.27*t)
            radius += .34*np.sin(12.8*t)**2
            radius *= np.sqrt(np.clip((1.006-t)/.12,.015,1))
            path = np.c_[pd,y]
            tube(label,path,radius,skin,'hands',14)
            tip = path[-5]+[side*.40,-radius[-5]*.89,-.17]
            ball(label+' nail',tip,(radius[-5]*.62,.86,3.65),nail,'hands',14)
            for k in (9,16):
                q = np.linspace(-.78,.78,8)
                fold = path[k]+np.stack([q*radius[k],(1-q*q*.46)*radius[k],.5*q*q],axis=1)
                tube(label+' distal crease',fold,.165,crease,'hands',5)
