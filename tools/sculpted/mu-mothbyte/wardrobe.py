"""Fit the GarmentCode cuts to Mothbyte and assemble the character's stagewear."""
import numpy as np

from anatomy import ARM, trunk
from mesh import TAU, ellipsoid, net, path, pipe, ring_set, rings, shell
from pigment import bell


LEG = [
    (9.8,12.95,-1.8,3.55,3.81),(15,12.68,-1.62,3.83,4.03),
    (24,12.44,-1.67,4.22,4.85),(34,12.16,-1.49,5.42,6.32),
    (44,11.86,-.23,5.18,6.29),(52,11.65,.87,4.69,5.26),
    (56.4,11.7,1.25,4.94,5.14),(60,11.57,.85,5.52,5.63),
    (67,11.3,-.30,6.11,6.89),(75,10.79,-.65,7.42,8.04),
    (83,10.53,-1.08,8.31,9.23),(94,9.38,-1.1,9.31,10.10),(101.4,9.4,-.44,8.99,9.04),
]


def knit(z,a):
    q = trunk(z,a)
    x,d,h = np.moveaxis(q,-1,0)
    ripple = .11*np.cos(41*a)*np.clip((153-h)/10,0,1)
    x += (.32+ripple)*np.sin(a)
    d += (.36+ripple)*np.cos(a)
    return q


def foil_surface(fit,z,u,allowance=0):
    start = .59+.204*bell(0,z,0,133,1,10.8)-.29*bell(0,z,0,150.4,1,2.89)
    theta = start+(TAU-2*start)*u
    q = rings(fit['shell'],z,theta,power=.87)
    swelling = (.59*np.sin(6*theta-.29*z)+.35*np.sin(12*theta+.34*z))*np.sin(np.pi*(z-120)/33)
    baffles = -.61*np.exp(-((z-131.1-.88*np.cos(theta))/.81)**2)
    x,d,h = np.moveaxis(q,-1,0)
    x += (.68*swelling+.85*baffles+allowance)*np.sin(theta)
    d += (swelling+baffles+allowance)*np.cos(theta)
    h += .19*np.sin(7*theta+.22*z)
    return q


def jacket(fit,m):
    a = np.linspace(-np.pi,np.pi,100,endpoint=False)[None,:]
    z = np.linspace(113.6,153.6,82)[:,None]
    net('Black rib high-neck tank',knit(z,a),m['black'],'torso',caps=True)['GarmentCode panel'] = 'Rib high-neck tank'
    z = np.linspace(119.3,152,80)[:,None]
    u = np.linspace(0,1,121)[None,:]
    q = foil_surface(fit,np.maximum(z,120),u)
    q[...,2] += np.minimum(0,z-120)
    uv = np.stack(np.broadcast_arrays(u,z*0+.04+.91*(152-z)/32.7),axis=-1)
    net('Iridescent jacket body | foil over batting',q,m['foil'],'jacket',closed=False,
        uv=uv)['GarmentCode panels'] = 'Left and right foil fronts and backs'
    liner = q.copy()
    liner[...,0] *= .978
    liner[...,1] *= .967
    net('Black satin jacket lining',liner,m['binding'],'jacket',closed=False,reverse=True)
    z = np.linspace(118.3,122.1,13)[:,None]
    hem = foil_surface(fit,np.maximum(z,120),u,.265)
    hem[...,2] = z
    net('Stretch jacket hem',hem,m['black'],'jacket',closed=False)['GarmentCode panel'] = 'Jacket stretch hem'
    for index in (0,-1):
        edge = q[:,index].copy()
        pipe('Raised edge binding',edge,.236,m['binding'],'jacket',sides=9)
        edge[:,1] += .184
        pipe('Pale metallic zipper track',edge,.09,m['chrome'],'jacket',sides=7)
        for point in edge[3:57:3]:
            ellipsoid('Metal zipper tooth',point,(.171,.102,.13),m['chrome'],'jacket',9)
        point = edge[9]+[0,.3,-.25]
        ring_set('Jacket slider pull',[point],[(0,0,1)],[(1,0,0)],.87,.43,.134,
                 m['chrome'],'jacket',sides=16,tube=6)
    for angle in (.38,.62):
        for side in (1,-1):
            q = knit(np.linspace(114.0,129.8,48),side*(angle+.095*np.sin(np.linspace(0,np.pi,48))))
            q[:,1] += .093
            pipe('Mint tank channel piping',q,.12 if angle==.38 else .073,m['mint'],'torso',sides=7)
    q = knit(np.linspace(149.3,153.7,17)[:,None],a)
    q[...,0] += .13*np.sin(a)
    q[...,1] += .13*np.cos(a)
    net('Mock-neck rib stand',q,m['black'],'neck')

    t = np.linspace(0,1,32)[:,None]
    u = np.linspace(0,1,93)[None,:]
    theta = .53+(TAU-1.06)*u
    front = np.maximum(0,np.cos(theta))
    z = 146.90+t*fit['collarRise']-2.40*front+1.02*np.sin(theta)**2*t
    x = (6.96+5.83*t)*np.sin(theta)
    d = -1.17+(5.2+2.03*t)*np.cos(theta)-.64*t
    q = np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Sculpted stand collar | outer foil',q,m['foil'],'jacket',closed=False)['GarmentCode panel'] = 'Fold-up stand collar'
    liner = q.copy()
    liner[...,0] *= .976
    liner[...,1] *= .99
    liner[...,2] -= .24
    net('Sculpted stand collar | satin facing',liner,m['binding'],'jacket',closed=False,reverse=True)
    pipe('Turned collar rim',q[-1],.205,m['mint'],'jacket',sides=8)
    pipe('Collar seam',q[1],.121,m['binding'],'jacket',sides=7)
    for side in (1,-1):
        sleeve(fit,side,m)


def sleeve(fit,side,m):
    z = np.linspace(117.7,149,85)[:,None]
    a = np.linspace(-np.pi,np.pi,81,endpoint=False)[None,:]
    q = rings(fit['sleeve'],z,a,power=.9)
    x,d,h = np.moveaxis(q,-1,0)
    cuff = np.exp(-((z-118.65)/2.98)**2)
    baffle = .64*np.exp(-((z-130.64+.94*np.cos(a-.48))/.65)**2)
    shirr = .91*cuff*np.cos(10*a+.52)+.48*np.sin(8*a+z*.25)*np.sin(np.pi*(z-117.7)/31.3)
    x += (shirr-baffle)*np.sin(a)-1.15*np.maximum(0,np.sin(a))*np.sin(np.pi*(z-117.7)/31.3)
    d += (shirr-baffle)*np.cos(a)
    x *= side
    h += .55*np.sin(a+.65)*np.sin(np.pi*(z-117.7)/31.3)
    net('Baffled puff sleeve | quilted foil',q,m['foil'],'sleeve',caps=True,reverse=side<0)['GarmentCode panel'] = 'Baffled puff'
    pipe('Indented baffle stitch',np.vstack((q[35],q[35,:1])),.066,m['binding'],'sleeve',sides=6)
    cuff = shell('Contrast ripstop sleeve band',[(115.65,22.54,1.43,3.44,3.53),
                  (117.2,22.27,1.28,3.77,3.8),(119.05,22.1,1.2,3.91,4.17)],m['black'],'cuff',
                 side=side,sides=43,steps=19,drape=.12)
    cuff['GarmentCode panel'] = 'Sleeve band'
    buckle((side*23.53,5.20,117.29),1.15,1.29,m,'cuff')
    for ib,z0 in enumerate((95.6,97.55,99.05)):
        points = rings(ARM,np.full(64,z0),np.linspace(-np.pi,np.pi,64))
        center = points.mean(axis=0)
        points = center+(points-center)*1.10
        points[:,0] *= side
        points[:,2] += .31*np.sin(np.linspace(0,TAU,64)+ib)
        pipe('Stacked sterling wrist bangle',points,.148 if ib==1 else .218,m['chrome'],'arm')


def buckle(center,width,height,m,part):
    x,d,z = center
    q = path([(x-width,d,z-height),(x+width,d,z-height),(x+width,d,z+height),
              (x-width,d,z+height),(x-width,d,z-height)],29)
    pipe('Rounded square chrome buckle',q,.156,m['chrome'],part,sides=8)
    pipe('Buckle pin',[[x-width,d-.12,z],[x+width,d+.12,z]],.096,m['chrome'],part,sides=7)


def chain(name,points,m,part,size=.73,count=20):
    q = path(points,count)
    tangent = np.gradient(q,axis=0)
    tangent /= np.linalg.norm(tangent,axis=1)[:,None]
    b = np.cross(tangent,[0,1,0])
    b /= np.linalg.norm(b,axis=1)[:,None]
    b[1::2] = np.cross(b[1::2],tangent[1::2])
    ring_set(name,q,tangent,b,size,.59*size,.16*size,m['chrome'],part,sides=9,tube=5)


def moth(name,center,width,height,surface,m,part,palette):
    x0,z0 = center

    def flat(x,z,lift):
        x,z = np.broadcast_arrays(x0+x*width,z0+z*height)
        return np.stack((x,surface(x,z)+lift,z),axis=-1)

    for side in (-1,1):
        upper = [(0,.04),(.18,.26),(.37,.40),(.51,.42),(.53,.33),(.41,.13),(.24,.052),(.09,-.042),(0,.04)]
        lower = [(0,.021),(.21,-.02),(.31,-.13),(.28,-.245),(.18,-.294),(.08,-.187),(0,.021)]
        for points in (upper,lower):
            p = path([(side*x,z) for x,z in points],35)
            t = np.linspace(.018,1,11)[:,None]
            x,z = t*p[:,0],.024+t*(p[:,1]-.024)
            q = flat(x,z,.15)
            net(name+' | filled wing',q,m[palette[0]],part,reverse=side>0,closed=False)
            pipe(name+' | stitched wing border',q[-1],width*.009,m[palette[1]],part,sides=6)
        for r in np.linspace(.13,.40,5):
            p = path([(side*.023,.032),(side*(r*.78),.085+r*.21),(side*r,.21+r*.31)],17)
            pipe(name+' | radial wing vein',flat(*p.T,.18),width*.006,m[palette[1]],part,sides=5)
            p = path([(side*.041,.021),(side*(r*.59),-.082),(side*(r*.66),-.14-.19*r)],17)
            pipe(name+' | radial lower vein',flat(*p.T,.18),width*.0055,m[palette[1]],part,sides=5)
        for r in (.18,.28,.38,.47):
            x,d,z = flat(side*r,.233+.33*r,.20)
            ellipsoid(name+' | eyespot',(x,d,z),(.024*width,.054,.026*height),m[palette[1]],part,11)
        p = path([(0,.12),(side*.063,.31),(side*.143,.44)],20)
        pipe(name+' | antenna',flat(*p.T,.20),width*.008,m[palette[1]],part,sides=6)
    q = flat(0,-.091,.22)
    ellipsoid(name+' | segmented abdomen',q,(width*.045,.149,height*.191),m[palette[1]],part,19)
    q = flat(0,.111,.22)
    ellipsoid(name+' | thorax',q,(width*.063,.2,height*.09),m[palette[0]],part,16)


def skirt_section(layer,index,t,a,allowance=0):
    side = .5-.5*np.sin(a+layer['phase'])
    hem = layer['short']+(layer['long']-layer['short'])*side
    roll = np.sin(23*a+.91*index+.95*t)+.24*np.sin(14*a-3*t)
    sharp = .76*roll+.24*np.sin(46*a+index-1.43*t)
    z = 111.6-t*hem+(.87+.67*side)*t**3*np.sin(23*a+.64*index)
    width = 14.4+8.92*np.sin(t*np.pi/2)**.80+layer['flounce']*t**1.37+1.24*index*t
    width = width-8.8*t**1.39*np.maximum(0,np.sin(a))**3
    depth = 9.66+3.91*np.sin(t*np.pi/2)**.74+(.97+index*.31)*t+1.45*side*t
    depth += 1.26*bell(0,z,0,91.5,1,11.4)*(1-.52*np.sin(a)**2)
    pleat = (1.37+.20*index)*np.sin(t*np.pi/2)**.75*sharp
    x = (width+pleat+allowance)*np.sin(a)
    d = -.63+(depth+pleat+allowance)*np.cos(a)
    return np.stack(np.broadcast_arrays(x,d,z),axis=-1)


def skirt_attachment(layer,angle,height,clearance):
    side = .5-.5*np.sin(angle+layer['phase'])
    length = layer['short']+(layer['long']-layer['short'])*side
    return skirt_section(layer,2,(111.6-height)/length,angle,clearance)


def skirt(fit,m):
    a = np.linspace(-np.pi,np.pi,143,endpoint=False)[None,:]
    t = np.linspace(0,1,68)[:,None]
    for i,layer in enumerate(fit['skirtLayers']):
        q = skirt_section(layer,i,t,a)
        palette = m['skirt' if i!=1 else 'amethyst']
        net('Cut skirt layer '+str(i+1),q,palette,'skirt',panels=23)['GarmentCode panels'] = f'Skirt layer {i+1} diagonal front and back'
        inside = skirt_section(layer,i,t,a,-.147)
        net('Clean turned lining '+str(i+1),inside,m['amethyst'],'skirt',reverse=True)
        pipe('Stitched handkerchief skirt hem',np.vstack((q[-1],q[-1,:1])),.121,m['amethyst'],'skirt',sides=7)
    layer = fit['skirtLayers'][-1]
    for offset in (.0,.134):
        for front_side in (1,-1):
            u = np.linspace(0,1,62)[None,:]
            a = front_side*(-1.10+.81*u) if front_side==1 else 3.41+.81*u
            t = np.linspace(-.025,.025,6)[:,None]+offset+.768-.29*u
            q = skirt_section(layer,2,t,a,.22)
            net('Cropped mint glitch print',q,m['mint'],'skirt',closed=False,reverse=front_side<0)
    shell('Heavy waist belt',[(108.23,0,-.46,15.12,11.19),(110.0,0,-.65,14.92,11.00),
          (112.94,0,-.69,13.82,9.65)],m['binding'],'belt',sides=81,steps=25,power=.87)
    buckle((.12,10.79,110.69),2.04,1.33,m,'belt')
    front_mount = skirt_attachment(layer,.32,106.66,.53)
    rear_mount = skirt_attachment(layer,np.pi+.164,106.6,.59)
    ring_set('Front hip O ring',[front_mount],[(0,0,1)],[(1,0,0)],1.47,1.58,.228,
             m['chrome'],'belt',sides=27,tube=8)
    ring_set('Back belt O ring',[rear_mount],[(0,0,1)],[(1,0,0)],1.22,1.34,.216,
             m['chrome'],'belt',sides=24,tube=8)
    for i in range(3):
        route = [(.32,106.49),(.11,104.35-3.2*i),(-.29,101.7-3.2*i),
                 (-.69,103.88-2.99*i),(-1.24,108.58-1.92*i)]
        angle,height = path(route,42).T
        points = skirt_attachment(layer,angle,height,.68)
        chain('Offset nickel skirt chain',points,m,'skirt',size=.599+i*.047,count=31+i*3)
    angle,height = path([(.32,105.7),(.29,101.3),(.32,96.5)],23).T
    chain('Hanging belt chain',skirt_attachment(layer,angle,height,.68),m,'skirt',size=.66,count=11)
    route = [(np.pi+.164,106.6),(np.pi-.23,101.47),(np.pi-.56,99.52),(np.pi-.99,103.85)]
    angle,height = path(route,42).T
    chain('Back skirt chain',skirt_attachment(layer,angle,height,.68),m,'skirt',size=.68,count=28)


def warm_surface(z,a,side,allowance=0):
    t = (z-13.05)/22.7
    spiral = .71*np.cos(4.3*TAU*t+1.86*np.sin(a)+.32*side)
    spiral += .72*np.sin(3.05*TAU*t-2.2*a+side*.61)*np.sin(np.pi*t)**.7
    rib = .177*np.sin(32*a+.57*np.sin(t*31))
    gathering = (spiral+rib)*np.sin(np.pi*t)**.34
    width = 5.89+1.12*np.sin(np.pi*t)**.79+gathering
    depth = 6.68+.98*np.sin(np.pi*t)**.83+gathering
    x = side*(12.77-.66*t)+(width+allowance)*np.sin(a)
    d = -1.51+(depth+allowance)*np.cos(a)
    h = z+.77*np.sin(3.1*a+16*t)*np.sin(np.pi*t)**.85
    return np.stack(np.broadcast_arrays(x,d,h),axis=-1)


def leg(fit,side,m):
    a = np.linspace(-np.pi,np.pi,83,endpoint=False)[None,:]
    z = np.linspace(9.8,101.4,114)[:,None]
    q = rings(LEG,z,a,power=.91)
    q[...,0] *= side
    net('Fitted dance tights | micro mesh',q,m['tights'],'tights',caps=True,reverse=side<0)['GarmentCode panel'] = 'Dance mesh tights'
    for branch in (0,1):
        q = path([
            (side*(.78 if branch==0 else -.67),0,35),
            (side*(-.27 if branch==0 else -.29),0,49),
            (side*(.58 if branch==0 else .56),0,64),
            (side*(.25 if branch==0 else .88),0,80),
            (side*(.68 if branch==0 else 1.08),0,96),
        ],74)
        q = rings(LEG,q[:,2],q[:,0],power=.91)
        q[:,0] *= side
        q[:,1] += .17
        pipe('Mint lightning along mesh leg',q,.122 if branch==0 else .090,m['mint'],'tights',sides=8)
    z = np.linspace(13.05,13.05+fit['knitLength'],91)[:,None]
    q = warm_surface(z,a,side)
    net('Slouched cable-knit legwarmer',q,m['warmer'],'warmer',caps=True)['GarmentCode panel'] = 'Scrunched rib legwarmer'
    for end_z in (13.61,35.35):
        q = warm_surface(np.full(84,end_z),np.linspace(0,TAU,84),side,.20)
        pipe('Rolled rib cuff edge',q,.229,m['warmer'],'warmer',sides=9)
    def knit_front(x,z):
        a = np.arcsin(np.clip((x-side*12.31)/6.23,-.99,.99))
        return warm_surface(z,a,side)[...,1]
    moth('Legwarmer jacquard moth',(side*12.32,31.15),6.79,5.65,knit_front,m,'warmer',('ink','ink'))


def sneaker(side,m):
    z0 = 0.0
    a = np.linspace(-np.pi,np.pi,70,endpoint=False)[None,:]
    profiles = {
        'tread': [(z0,13.1,4.25,5.13,11.15),(.67,13.23,4.43,6.32,12.16),
                  (1.18,13.27,4.4,6.41,12.41),(2.79,13.34,4.34,6.45,12.54),(3.52,13.25,4.15,6.4,12.2)],
        'midsole': [(2.85,13.3,4.2,6.30,12.53),(3.5,13.3,4.16,6.55,12.54),
                    (5.38,13.23,3.94,6.06,12.02),(6.51,13.23,3.77,5.96,11.6)],
        'upper': [(5.4,13.17,3.90,5.97,11.65),(7.0,13.2,3.97,5.80,11.42),
                  (8.35,13.24,2.46,5.37,10.40),(9.4,13.16,.37,4.83,8.31),
                  (12,13.0,-.74,4.12,6.62),(14.3,12.83,-1.58,4.06,5.18),(15.6,12.7,-1.6,3.84,4.51)],
    }
    for name,material,part in [('tread','rubber','sole'),('midsole','lilac','sole'),('upper','binding','boot')]:
        profile = profiles[name]
        z = np.linspace(profile[0][0],profile[-1][0],48 if name=='upper' else 31)[:,None]
        q = rings(profile,z,a,power=.70 if name!='upper' else .77)
        x,d,h = np.moveaxis(q,-1,0)
        thickness = .36*np.sin(8*a+.5)**4 if name=='tread' else .26*np.cos(5*a+.44)
        x += thickness*np.sin(a)
        d += thickness*np.cos(a)
        h += .72*np.maximum(0,np.cos(a))**7+.19*np.cos(5*a+.6)
        if name=='tread':
            h[:] = np.maximum(h,z0)
        x *= side
        label = {'tread':'Independent tread','midsole':'Molded lilac EVA platform','upper':'Padded technical sneaker upper'}[name]
        net(label,q,m[material],part,caps=True,reverse=side<0)
    for flank in (-1,1):
        def local(points):
            return [(side*(13.21+flank*x),d,z) for x,d,z in points]
        patterns = [
            ('Rear reflectors',[(4.8,-6.7,6.47),(5.0,-3.1,9.5),(4.13,.97,11.54),(3.81,2.16,12.18)],'lilac',.39),
            ('Welded side cage',[(5.10,-3.50,6.8),(5.63,1.08,8.91),(5.20,6.61,7.91),(4.75,10.67,7.94)],'lilac',.53),
            ('Midsole rocker trim',[(4.75,-7,3.64),(6.16,-3.8,4.23),(5.61,2.75,4.92),(6.11,8.97,4.40),(4.91,13.44,4.54)],'insole',.32),
            ('Toe foxing',[(4.53,11.17,7.61),(3.85,13.86,7.85),(2.19,15.06,7.68),(0,15.34,7.44)],'insole',.30),
        ]
        for label,points,key,gauge in patterns:
            pipe(label,path(local(points),33),gauge,m[key],'boot' if key=='lilac' or label=='Toe foxing' else 'sole',sides=8)
        for d,z in [(-4.55,2.6),(9.82,2.75)]:
            ellipsoid('Mint traction insert',(side*(13.21+flank*5.8),d,z),(.52,1.16,.69),m['mint'],'sole',17)
    for n in range(5):
        d = 12.54-1.91*n
        z = 8.51+.973*n
        for offset,sign in ((0,1),(.35,-1)):
            x = 2.02*sign
            q = path([(side*(13.22+x),d,z+offset),
                      (side*13.22,d-.69,z+.52+offset),
                      (side*(13.22-x),d-1.44,z+.88+offset)],22)
            pipe('Criss-cross woven shoelace',q,.115,m['lace'],'boot',sides=7)
        for sign in (1,-1):
            ellipsoid('Enameled eyelet',(side*(13.22+2.18*sign),d-.38,z+.04),(.26,.23,.18),m['chrome'],'boot',11)
    q = path([(side*9.31,3.1,13.39),(side*11,4.23,13.99),(side*15.4,4.35,13.9),(side*17.11,2.88,13.2)],35)
    pipe('Lilac hook strap',q,.39,m['lilac'],'boot',sides=11)
    buckle((side*13.98,4.5,13.87),.66,.48,m,'boot')
    ellipsoid('Mint toe badge',(side*13.38,16.20,2.54),(1.50,.33,.37),m['mint'],'sole',16)


def build(fit,m):
    jacket(fit,m)
    skirt(fit,m)
    for side in (1,-1):
        leg(fit,side,m)
        sneaker(side,m)

    def tank_front(x,z):
        a = np.arcsin(np.clip(x/14.77,-.99,.99))
        return knit(z,a)[...,1]

    def foil_back(x,z):
        shape = np.interp(z,[120,125,130,136,142,147],[15,17.7,19.7,20.6,20.9,17.8])
        angle = np.pi-np.arcsin(np.clip(x/(shape+.1),-.96,.96))
        start = .59+.204*bell(0,z,0,133,1,10.8)-.29*bell(0,z,0,150.4,1,2.89)
        return foil_surface(fit,z,(angle-start)/(TAU-2*start),.15)[...,1]-.39

    moth('Front tank moth',(0,135.35),10.2,8.8,tank_front,m,'torso',('lilac','ink'))
    moth('Rear foil moth',(0,135.57),29.4,18.8,foil_back,m,'jacket',('lilac','ink'))
    for i,(x,z) in enumerate([(-2.25,130.1),(-.91,128.38),(.47,128.85),(1.77,130.51)]):
        heights = np.linspace(z-3.2-.61*i,z,20)
        d = foil_back(np.full(20,x),heights)-.16
        pipe('Dropped pixels below moth',np.c_[np.full(20,x),d,heights],.093,m['ink'],'jacket',sides=6)
    for i,z in enumerate((150.12,147.80,145.04)):
        a = np.linspace(-1.28,1.28,25)
        z = z-1.46*np.cos(a)-(i*.28)*np.cos(a)**2
        points = knit(z,a)
        points[:,0] += .35*np.sin(a)
        points[:,1] += .48*np.cos(a)+.24
        chain('Layered choker chain '+str(i+1),points,m,'neck' if i<2 else 'torso',size=.58+i*.048,count=23+i*2)
