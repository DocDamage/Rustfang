"""Fitted GarmentCode panels, harness, gloves and drainage boots for RF011C."""
import numpy as np

from mesh import TAU, ellipsoid, lerp_profile, net, path, pipe, ring_set, rings, shell
from pigment import bell
from rig import FINGERS, ease


def band(n,points,material,part,gauge=.094):
    pipe(n,np.vstack((points,points[:1])),gauge,material,part,sides=8)


def spec_rows(spec,key):
    fit = spec['fit'][key]
    panels = spec['pattern']['panels']
    stations = np.asarray(fit['stations'])
    angles = np.asarray(fit['perWidth'])
    sides = [np.asarray(panels[name]['vertices'])[1:1+len(stations),0] for name in fit['panels']]
    width = np.sum(sides,axis=0)/angles
    return np.c_[stations,width,width*fit['ratios']]


def crease(z,a,where,lift,spread,slant,phase):
    line = z-where+slant*np.sin(a+.61*phase)+.57*np.sin(3*a+phase)
    ridge = np.exp(-(line/spread)**2)
    groove = np.exp(-((line-spread)/(.76*spread))**2)
    return lift*(ridge-.69*groove)*(.83+.24*np.cos(2*a+phase))


def torso(rows,z,a,offset=0):
    q = rings(rows,z,a,power=.89)
    x,d,h = np.moveaxis(q,-1,0)
    pleat = (.23*np.cos(9*a+.31*z)+.17*np.sin(14*a-.49*z))*ease(z,145,119)
    pleat += crease(z,a,112.6,.63,2.02,-1.8,.1)+crease(z,a,119.3,.47,2.31,1.25,1.63)
    pleat += crease(z,a,137.8,.32,1.49,1.02,2.4)*np.sin(a)**2
    front = np.maximum(0,np.cos(a))
    d += .73*front**1.31*bell(abs(x),z,6.5,133.3,4.38,4.75)
    d += (pleat+offset)*np.cos(a)
    x += (pleat+offset)*np.sin(a)
    x *= .910-.035*bell(0,z,0,109.11,1,5.63)
    h += .28*np.sin(a)*np.sin(.43*z)
    return q


def jacket(spec,m):
    rows = spec_rows(spec,'torso')
    z = np.linspace(106.2,147.0,112)[:,None]
    t = np.linspace(0,1,121)[None,:]
    gap = .021+.30*ease(z,134,147.0)
    a = gap+(TAU-2*gap)*t
    q = torso(rows,z,a)
    shell_obj = net('Hooded canvas coverall bodice',q,m['canvas'],'torso',closed=False)
    shell_obj['GarmentCode panels'] = 'Torso left and right fronts and backs'
    inside = torso(rows,z,a,-.21)
    net('Bodice inner facing',inside,m['gold'],'torso',closed=False,reverse=True)
    a_shirt = np.linspace(-np.pi,np.pi,92,endpoint=False)[None,:]
    v_shirt = np.linspace(0,1,53)[:,None]
    neck_roll = 146.1-3.69*np.maximum(np.cos(a_shirt),0)**5
    shirt = rings([
        (130.5,0,-1.09,11.45,7.01),(135.83,0,-.81,11.48,6.39),(139.93,0,-.73,8.43,5.37),
        (143.46,0,-.89,5.33,4.78),(147.5,0,-1.25,4.56,4.55),
    ],130.5+(neck_roll-130.5)*v_shirt,a_shirt,power=.91)
    net('Undershirt with shaped neckline',shirt,m['lining'],'torso')
    band('Undershirt bound neckline',shirt[-1],m['gasket'],'torso',.134)
    for i in (0,-1):
        edge = q[:,i].copy()
        edge[:,1] += .084
        pipe('Turned zip opening',edge,.153,m['gold'],'torso',sides=9)
        edge[:,1] += .079
        pipe('Dark zipper channel',edge[6:-8],.058,m['seam'],'torso',sides=8)
    slider = torso(rows,136.42,.14,.26)
    ellipsoid('Nickel zipper slider',slider,(.25,.14,.54),m['steel'],'torso',17)
    ring_set('Short oval zipper pull',[slider+[.01,.21,-.381]],[(0,0,1)],[(1,0,0)],.48,.20,.077,
             m['steel'],'torso',sides=16,tube=7)
    for side in (-1,1):
        y = np.linspace(110.6,145,61)
        a = side*(1.47+.047*np.sin(y*.38))
        line = torso(rows,y,a,.12)
        pipe('Side-seam canvas piping',line,.093,m['seam'],'torso',sides=7)
        chest_pocket(rows,side,m)
        harness(rows,side,m)
    z = np.linspace(124.2,129.1,17)[:,None]
    a = np.linspace(1.90,4.38,78)[None,:]+.05*np.sin(z)
    q = torso(rows,z,a,.22)
    net('Broad silver tape across upper back',q,m['tape'],'torso',closed=False)['GarmentCode panel']='Upper back reflector'
    for edge in (q[0],q[-1]):
        pipe('Stitch enclosing reflective rear tape',edge,.059,m['thread'],'torso',sides=6)
    a = np.linspace(-np.pi,np.pi,101,endpoint=False)[None,:]
    z = np.linspace(106.7,111.64,22)[:,None]
    q = torso(rows,np.maximum(z,106.7),a,1.02)
    q[...,2] = z+.18*np.cos(a)
    net('Heavy adjustable safety waist belt',q,m['web'],'belt')
    for line in (q[1],q[-2]):
        band('Folded nylon belt binding',line,m['gasket'],'belt',.085)
    buckle((.28,10.25,109.3),1.85,1.47,m,'belt')
    for a in [-1.21,-.76,.75,1.32,2.66,3.84]:
        t = np.linspace(a-.073,a+.073,9)[None,:]
        nz = np.linspace(106.56,111.99,13)[:,None]
        loop = torso(rows,nz.clip(106.2,147),t,1.23)
        loop[...,2] = nz
        net('Folded waist belt keeper',loop,m['gasket'],'belt',closed=False)


def buckle(center,x,z,m,part):
    xx,d,zz = center
    p = path([(xx-x,d,zz-z),(xx+x,d,zz-z),(xx+x,d,zz+z),
              (xx-x,d,zz+z),(xx-x,d,zz-z)],35)
    pipe('Rounded harness buckle rim',p,.164,m['steel'],part,sides=9)
    pipe('Harness buckle floating bar',[[xx-x,d-.07,zz],[xx+x,d-.07,zz]],.108,m['steel'],part,sides=7)


def chest_pocket(rows,side,m):
    def pocket(z,s,allowance):
        return torso(rows,z,side*(.25+s*.40),allowance)
    z = np.linspace(122.67,134.34,26)[:,None]
    s = np.linspace(0,1,27)[None,:]
    q = pocket(z,s,.30+.45*np.sin(np.pi*(z-122.67)/11.67)*np.sin(np.pi*s)**.61)
    net('Box-stitched chest pocket',q,m['canvas'],'torso',closed=False,reverse=side<0)['GarmentCode panel']='Chest pocket'
    for line in (q[:,0],q[:,-1],q[0]):
        pipe('Golden topstitch on chest pocket',line,.074,m['seam'],'torso',sides=6)
    z = np.linspace(132.3,136.23,16)[:,None]
    q = pocket(z,s,.72)
    q[...,2] -= .35*np.sin(np.pi*s)*ease(z,136.23,132.3)
    net('Snap flap on chest pocket',q,m['canvas'],'torso',closed=False,reverse=side<0)
    pipe('Turned chest flap hem',q[0],.091,m['thread'],'torso',sides=7)
    b = pocket(133.72,.54,.94)
    ellipsoid('Oxidized pocket snap',b,(.238,.113,.254),m['gasket'],'torso',17)


def harness(rows,side,m):
    for rear in (False,True):
        z = np.linspace(109.04,144.51,71)[:,None]
        t = np.linspace(-1,1,14)[None,:]
        angle = (np.pi if rear else 0)+side*(.66+.07*bell(0,z,0,132.8,1,7.5)-.10*ease(z,139,145))
        angle = angle+t*.105
        q = torso(rows,z,angle,.79+.12*np.cos(np.pi*t)+.22*ease(z,136,145))
        net('Vertical load-bearing harness webbing',q,m['web'],'strap',closed=False)
        for edge in (q[:,0],q[:,-1]):
            pipe('Harness woven selvedge',edge,.087,m['gasket'],'strap',sides=7)
        if not rear:
            buckle(torso(rows,134.62,side*.74,1.89),1.06,.88,m,'strap')
            buckle(torso(rows,116.2,side*.68,1.64),.87,.72,m,'strap')
            z = np.linspace(94.7,109.19,34)[:,None]
            t = np.linspace(-1,1,13)[None,:]
            x = side*(8.79+.077*(109-z))+t*1.33
            d = 8.92+.19*(109-z)+.18*np.cos(np.pi*t)
            h = z+.14*np.sin(t*np.pi)
            q = np.stack(np.broadcast_arrays(x,d,h),axis=-1)
            net('Folded hanging safety strap tab',q,m['web'],'belt',closed=False)
            p = q[1,6]
            ring_set('Harness hanging D ring',[p],[(0,0,1)],[(1,0,0)],1.0,1.10,.145,
                     m['steel'],'belt',sides=23,tube=8)
            for edge in (q[:,0],q[:,-1]):
                pipe('Hanging strap stitched binding',edge,.071,m['gasket'],'belt',sides=7)


def hood(m):
    t = np.linspace(0,1,46)[:,None]
    a = np.linspace(.64,TAU-.64,105)[None,:]
    cosine = np.cos(a)
    lower = 138.35+5.38*cosine
    upper = 146.54-1.22*cosine+3.65*np.maximum(0,cosine)**.76
    h = lower+(upper-lower)*t+.94*np.sin(4*a+.51)*np.sin(np.pi*t)
    ripple = (.84*np.sin(2*a-.59)+.36*np.sin(9*a+.64))*np.sin(np.pi*t)**.82
    x = (13.88-5.07*t+1.54*np.sin(np.pi*t)+ripple)*np.sin(a)
    d = -1.01+(9.14-2.16*t+1.87*np.sin(np.pi*t)+ripple)*cosine-2.02*np.maximum(0,-cosine)*t
    d -= (2.64*np.sin(np.pi*t)**.83+1.05*(1-t))*np.maximum(0,-cosine)**1.51
    q = np.stack(np.broadcast_arrays(x,d,h),axis=-1)
    net('Folded two-piece storm hood',q,m['canvas'],'hood',closed=False)['GarmentCode panels']='Left and right hood shells'
    lining = q.copy()
    lining[...,0] *= .967
    lining[...,1] *= .970
    lining[...,2] -= .193
    net('Brushed storm hood facing',lining,m['lining'],'hood',closed=False,reverse=True)
    pipe('Hood face binding',q[-1],.155,m['gold'],'hood',sides=9)
    pipe('Double topstitch at the hood center seam',q[:,q.shape[1]//2],.064,m['thread'],'hood',sides=7)
    for i,side in [(0,1),(-1,-1)]:
        start = q[-4,i].copy()
        p = path([start,start+[.06*side,.93,-2.86],start+[.22*side,1.47,-5.19],
                  start+[.47*side,1.64,-6.79]],27)
        pipe('Hood drawcord',p,.10,m['gold'],'hood',sides=8)
        ellipsoid('Matte aglet',p[-1],(.111,.11,.29),m['gasket'],'hood',12)


def sleeve_surface(rows,z,a,side,offset=0):
    q = rings(rows,z,a,power=.88)
    x,d,h = np.moveaxis(q,-1,0)
    gather = .42*np.cos(8*a+.39*z)*ease(z,103,94)+.18*np.cos(10*a-.65*z)
    for where,lift,spread,slope,phase in [(98.9,.68,1.44,-.84,.92),(103.9,.81,2.36,-1.81,2.44),
        (110.54,.68,1.75,2.30,.73),(115.0,.55,1.72,-1.49,-.30),(121.41,.42,1.91,1.0,-1.15),
        (135.50,.28,2.48,.73,1.84)]:
        gather += crease(z,a,where,lift,spread,slope,phase+.15*side)
    gather *= ease(z,94.1,98.0)
    cap = ease(z,137.4,147.3)
    cx,cd,_width,_depth = np.moveaxis(lerp_profile(rows,z),-1,0)
    tuck = .34*ease(z,103.7,98.94)
    x += (gather+offset)*np.sin(a)-5.53*cap-(x-cx)*tuck
    d += (gather+offset)*np.cos(a)-(d-cd)*tuck
    x *= 1-.108*ease(z,119.7,138.8)
    x *= side
    h += .46*np.cos(a-.40)*ease(z,144,123)-1.77*cap
    return q


def sleeve(spec,side,m):
    rows = spec_rows(spec,'sleeve' if side==1 else 'sleeveRight')
    a = np.linspace(-np.pi,np.pi,87,endpoint=False)[None,:]
    q = sleeve_surface(rows,np.linspace(94.1,147.3,100)[:,None],a,side)
    net('Bunched work coverall sleeve',q,m['canvas'],'sleeve',caps=True,reverse=side<0)['GarmentCode panels']='Outer and inner sleeve'
    z = np.linspace(121.14,126.06,18)[:,None]-.69*np.sin(a+.24)
    film = sleeve_surface(rows,z,a,side,.155)
    net('Reflective tape on upper arm',film,m['tape'],'sleeve',reverse=side<0)['GarmentCode panel']='Sleeve reflector'
    for line in (film[0],film[-1]):
        band('Stitch around forearm reflector',line,m['thread'],'sleeve',.049)
    seam = sleeve_surface(rows,np.linspace(96,145.43,57),np.pi*.57,side,.088)
    pipe('Long outside sleeve seam',seam,.091,m['seam'],'sleeve',sides=7)
    z = np.linspace(94.0,97.26,16)[:,None]
    q = sleeve_surface(rows,np.maximum(94.1,z),a,side,.116)
    q[...,2] += np.minimum(0,z-94.1)
    net('Gathered cuff casing',q,m['gold'],'cuff',reverse=side<0)


def glove(side,m):
    shell('Gauntlet cuff with turned edge',[
        (91.95,28.04,2.4,2.39,2.38),(93.9,27.88,2.21,3.19,3.04),
        (96.91,27.49,1.91,3.64,3.75),(99.04,27.07,1.68,3.67,3.91),
    ],m['glove'],'hand',side=side,steps=35,sides=61,power=.78,drape=.126)
    shell('Padded palm and thumb gusset',[
        (85.23,28.2,3.18,1.54,1.08),(86.73,28.15,3.13,2.77,1.62),
        (89.59,27.93,2.88,2.86,1.99),(92.16,27.69,2.46,2.23,1.99),
        (94.31,27.81,2.07,2.24,2.06),(95.29,27.63,1.96,2.25,2.05),
    ],m['glove'],'hand',side=side,steps=53,sides=64,power=.84)
    ellipsoid('Reinforced palm panel',(side*28.08,4.04,89.12),(2.18,.71,2.94),m['knuckle'],'hand',27)
    for j,(digit,points) in enumerate(FINGERS.items()):
        center = path([(side*x,d,h) for x,d,h in points],39)
        u = np.linspace(0,1,len(center))
        gauge = [.77,.83,.77,.65,.88][j]
        profile = np.interp(u,[0,.20,.33,.47,.68,.85,.96,1],[1,.97,.98,.81,.81,.65,.43,.04])
        pipe('Sewn finger capsule | '+digit,center,gauge*profile,m['glove'],digit,sides=15)
        edge = center.copy()
        edge[:,1] += .70*gauge*profile
        edge[:,0] += side*.55*gauge*profile
        pipe('Glove finger seam | '+digit,edge[4:-2],.066,m['lining'],digit,sides=6)
        if digit!='thumb':
            for index in (11,21):
                p = center[index]+[-side*.085,-gauge*.51,.015]
                ellipsoid('Raised knuckle pad | '+digit,p,(gauge*.73,.31,.54),m['knuckle'],digit,17)
    for z0 in (94.28,97.15):
        t = np.linspace(0,TAU,61)
        q = np.c_[side*(27.70+3.34*np.cos(t)),2.2+3.43*np.sin(t),z0+.38*np.cos(t)]
        pipe('Gauntlet cuff bound seam',q,.078,m['lining'],'hand',sides=7)


def trouser_surface(rows,z,a,side,offset=0):
    x,d,w,r = np.moveaxis(lerp_profile(rows,z),-1,0)
    pleats = .27*np.sin(8*a+.24*z)+.17*np.sin(13*a-.34*z+side*.56)
    for where,lift,spread,slope,phase in [(34.3,.47,1.5,.47,.73),(39.74,.71,2.06,-1.55,1.52),
        (46.62,.62,1.82,2.71,-.68),(53.0,.62,2.03,-1.52,.44),(60.70,.62,1.58,1.40,1.17),
        (67.90,.46,1.66,-1.12,1.95),(87.91,.50,2.46,2.35,-.92),(100.3,.26,1.54,-2.55,1.58)]:
        pleats += crease(z,a,where,lift,spread,slope,phase+.28*side)
    sn,cs = np.sin(a),np.cos(a)
    yoke = ease(z,86.3,105.7)
    x_leg = x+(w+pleats+offset)*np.sign(sn)*abs(sn)**.87
    x_hip = (x+w+offset+.36*pleats)*np.maximum(0,sn)**.91*(1-.104*ease(z,98,109))
    x = side*((1-yoke)*x_leg+yoke*x_hip)
    d = d+(r+offset+pleats)*np.sign(cs)*abs(cs)**.88
    z = z+.21*np.cos(2.16*a+.09*z)*(1-yoke)
    return np.stack(np.broadcast_arrays(x,d,z),axis=-1)


def trousers(spec,side,m):
    rows = spec_rows(spec,'leg' if side==1 else 'legRight')
    a = np.linspace(-np.pi,np.pi,98,endpoint=False)[None,:]
    z = np.linspace(30.7,109.94,131)[:,None]
    q = trouser_surface(rows,z,a,side)
    net('Coverall legs with continuous rise and sewn seat',q,m['canvas'],'trouser',
        caps=True,reverse=side<0)['GarmentCode panels']='Trouser front and back'
    seam = trouser_surface(rows,np.linspace(32.9,106.1,68),np.pi/2+.047*np.cos(side),side,.088)
    pipe('Long double-needle outseam',seam,.085,m['gold'],'trouser',sides=7)
    z = np.linspace(33.4,38.42,19)[:,None]-.325*np.sin(a+.40)
    tape = trouser_surface(rows,z,a,side,.171)
    net('Silver ankle high-visibility tape',tape,m['tape'],'trouser',reverse=side<0)['GarmentCode panel']='Ankle reflector'
    for line in (tape[0],tape[-1]):
        band('Reflective cuff enclosing stitch',line,m['thread'],'trouser',.065)
    a = np.linspace(-.76,.76,56)[None,:]
    t = np.linspace(0,1,45)[:,None]
    z = 46.11+17.65*t+.80*np.cos(a*np.pi/1.6)+.92*a*side
    a = a*(.94+.06*np.sin(np.pi*t)**.63)
    knee = trouser_surface(rows,z,a,side,.22+.082*np.sin(np.pi*t))
    net('Double-canvas charcoal kneeling patch',knee,m['knee'],'trouser',closed=False,
        reverse=side<0)['GarmentCode panel']='Knee reinforcement'
    edge = np.concatenate((knee[0],knee[1:,-1],knee[-1,-2::-1],knee[-2:0:-1,0]))
    band('Reinforced kneepad perimeter',edge,m['lining'],'trouser',.086)
    cargo(rows,side,m)
    back_pocket(rows,side,m)


def cargo(rows,side,m):
    u = np.linspace(0,1,36)[None,:]
    t = np.linspace(0,1,42)[:,None]
    z = 66.79+16.83*t+.39*np.sin(u*np.pi)+.92*(u-.5)
    a = .64+1.00*u+.11*(1-t)
    q = trouser_surface(rows,z,a,side,.36+1.06*np.sin(np.pi*u)**.7*np.sin(np.pi*t)**.43)
    shape = net('Bellows cargo pocket with stitched gusset',q,m['canvas'],'trouser',closed=False,
                reverse=side<0)
    shape['GarmentCode panels'] = 'Cargo face and gusset'
    edge = np.concatenate((q[0],q[1:,-1],q[-1,-2::-1],q[-2:0:-1,0]))
    band('Raised cargo pocket folded hem',edge,m['seam'],'trouser',.105)
    q = trouser_surface(rows,np.linspace(80.67,85.38,20)[:,None]+.53*u,
                        .575+1.16*u,side,.77+.61*np.sin(np.pi*u)**.83)
    q[0,:,2] += .32*(2*u[0]-1)**6
    net('Snap-down cargo flap',q,m['canvas'],'trouser',closed=False,reverse=side<0)
    pipe('Cargo flap topstitch',q[0],.086,m['thread'],'trouser',sides=7)
    p = trouser_surface(rows,81.96,1.19,side,1.49)
    ellipsoid('Cargo flap pressed snap',p,(.159,.32,.30),m['gasket'],'trouser',18)


def back_pocket(rows,side,m):
    t = np.linspace(0,1,35)[:,None]
    u = np.linspace(0,1,37)[None,:]
    a = 2.46+1.08*u
    z = 88.02+11.68*t+1.99*abs(u-.5)**1.3
    q = trouser_surface(rows,z,a,side,.32+.30*np.sin(np.pi*t)*np.sin(np.pi*u))
    net('Stitched back seat pocket',q,m['canvas'],'trouser',closed=False,reverse=side<0)
    edge = np.concatenate((q[0],q[1:,-1],q[-1,-2::-1],q[-2:0:-1,0]))
    band('Seat pocket topstitch',edge,m['gold'],'trouser',.078)


def boots(side,m):
    rows = [
        (2.46,13.70,3.58,6.22,11.84),(3.64,13.73,3.78,6.11,11.68),
        (5.17,13.80,3.58,5.86,11.35),(6.93,13.80,2.55,5.28,9.95),
        (8.13,13.76,.87,4.88,7.91),(10.63,13.76,-1.27,4.48,5.79),
        (13.79,13.77,-2.11,4.58,4.94),(19.36,13.75,-2.28,5.17,5.34),
        (25.92,13.70,-2.21,5.76,5.71),(30.77,13.60,-2.08,5.98,5.91),
        (32.02,13.60,-2.06,5.82,5.76),
    ]
    a = np.linspace(-np.pi,np.pi,88,endpoint=False)[None,:]
    z = np.linspace(2.46,32.02,101)[:,None]
    q = rings(rows,z,a,power=.80,drape=.19)
    q[...,0] *= side
    net('Molded black drainage boot shaft and toe',q,m['boot'],'boot',caps=True,reverse=side<0)
    for level in (4.2,12.4,30.3):
        q = rings(rows,np.full(82,level),np.linspace(0,TAU,82),.80,.12)
        q[:,0] *= side
        q[:,1] += .051*np.cos(np.linspace(0,TAU,82))
        pipe('Boot vulcanized rubber seam',q,.11,m['glove'],'boot',sides=7)
    z = np.linspace(0,3.9,34)[:,None]
    sole_rows = [(0,13.81,3.64,5.75,11.72),(.73,13.82,3.55,6.27,11.90),
                 (1.72,13.82,3.51,6.41,12.01),(2.92,13.83,3.59,6.31,11.96),(3.9,13.81,3.61,6.13,11.77)]
    q = rings(sole_rows,z,a,power=.73)
    ridge = (.22+.17*np.cos(15*a))*np.sin(32*a+.30)
    q[...,0] = side*(q[...,0]+ridge*np.sin(a)*ease(z,3.2,.2))
    q[...,1] += ridge*np.cos(a)*ease(z,3.2,.2)
    q[...,2] += np.maximum(0,np.cos(a))**5*.46
    net('Independent tread sole with siped edge',q,m['sole'],'sole',caps=True,reverse=side<0)
    p = rings(sole_rows,np.full(81,3.07),np.linspace(0,TAU,81),power=.73)
    p[:,0] *= side
    pipe('Boot welt scuff line',p,.154,m['soil'],'sole',sides=8)
    for flank in (-1,1):
        p = path([(side*(13.70+flank*3.72),-6.8,7.0),(side*(13.70+flank*4.4),-3.1,9.7),
                  (side*(13.70+flank*4.82),.6,8.13),(side*(13.70+flank*5.51),4.9,6.06)],33)
        pipe('Molded ankle stabilization ridge',p,.179,m['knuckle'],'boot',sides=8)


def build(spec,m):
    jacket(spec,m)
    hood(m)
    for side in (-1,1):
        sleeve(spec,side,m)
        glove(side,m)
        trousers(spec,side,m)
        boots(side,m)
