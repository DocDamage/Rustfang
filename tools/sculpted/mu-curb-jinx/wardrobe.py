"""Fit Jinx's jersey, cargo denim and skate shoes to the GarmentCode cuts."""
import numpy as np

from mesh import AROUND, ellipsoid, grid, linear, mesh, paint, piece, pigment, ring, smooth_profile, stitch
from rig import ramp


def profile(section,y):
    y = np.asarray(y)
    return smooth_profile(section,y.ravel())[...,0].reshape((4,*y.shape))


def swatch(color):
    return linear(np.frombuffer(bytes.fromhex(color),'u1')/255)


def polygon(x,y,points,feather=0):
    x,y = np.broadcast_arrays(x,y)
    inside = np.zeros(x.shape,bool)
    distance = np.full(x.shape,np.inf)
    for (xa,ya),(xb,yb) in zip(points,points[1:]+points[:1]):
        if ya != yb:
            inside ^= ((ya > y) != (yb > y)) & (x < (xb-xa)*(y-ya)/(yb-ya)+xa)
        if feather:
            dx,dy = xb-xa,yb-ya
            u = np.clip(((x-xa)*dx+(y-ya)*dy)/(dx*dx+dy*dy),0,1)
            distance = np.minimum(distance,np.hypot(x-xa-u*dx,y-ya-u*dy))
    if feather:
        signed = np.where(inside,distance,-distance)
        return ramp(signed,-feather,feather)[...,None]
    return inside[...,None]


def mix(color,ink,mask):
    return color*(1-mask)+ink*mask


def weave(points,grain=.045):
    x,d,y = np.moveaxis(points,-1,0)
    return (1+grain*np.sin(.39*x+.59*d+.93*y)+.045*np.sin(.19*y-.16*x)*np.sin(.27*x-.22*d)+
            .07*np.cos(.051*x+.076*y+.11*d)*np.cos(.22*y+.14*x))[...,None]


def band(name,part,points,width,mat):
    return stitch(name,part,np.vstack([points,points[:1]]),width,mat,8)


def folded_jersey(fit,m):
    jersey = ring(fit['jersey'],116,174)
    x,d,y = np.moveaxis(jersey,-1,0)
    theta = np.linspace(0,AROUND,x.shape[1],endpoint=False)[None,:]
    hem = ramp(y,215,269)
    chest = ramp(np.cos(theta),.14,.88)
    jersey[...,1] += chest*2.8*(np.exp(-((abs(x)-28)/17)**2-((y-217)/21)**2))
    jersey[...,1] += .8*np.sin(7*theta+.14*y)+hem*.9*np.cos(13*theta+.18*y)
    jersey[...,2] += hem*2.2*np.sin(2*theta+.13*y)
    neckline = 3.5+6.9*np.maximum(0,np.cos(theta))**2
    jersey[...,2] += neckline*ramp(y,169,147)
    ob = grid('Sewn lightning jersey','jersey',jersey,m['gold'],True,False)
    ob['GarmentCode panels'] = 'Jersey front, Jersey back, Black collar rib, Cropped rib hem'
    back = np.cos(theta) < 0
    projected = np.where(back,-x,x)
    tipped = .48*projected+y-226
    r = np.hypot(projected/57,tipped/23)
    black = ramp(r,1.06,.98)[...,None]
    paint_base = mix(pigment(m['gold']),swatch('29252a'),black)
    bolt_shape = [(-52,256),(-12,219),(-36,218),(59,177),(23,204),(49,203),(-14,239),(-5,227)]
    bolt = polygon(projected,y,bolt_shape,1.47)*ramp(abs(np.cos(theta)),.38,.58)[...,None]
    paint_base = mix(paint_base,swatch('e5dbc4'),bolt)
    small_bolt = polygon(projected,y,[(-57,227),(-43,197),(-52,195),(-16,184),(-31,199),(-24,200)],1.21)
    paint_base = mix(paint_base,swatch('44341e'),small_bolt)
    edging = np.maximum(ramp(y,neckline+155,neckline+150),ramp(y,257,264))[...,None]
    paint(ob,mix(paint_base,swatch('343035'),edging)*weave(jersey),'twill')
    for row in (3,108,114):
        band('Ribbed jersey binding','jersey',jersey[row]+[0,0,.20],.75,m['black'])
    for sign in (-1,1):
        for front in (-1,1):
            t = np.linspace(0,1,36)
            yseam = 152+55*t
            xs,ds,ws,rs = profile(fit['jersey'],yseam)
            xx = 27+38*t+.9*np.sin(t*7)
            depths = ds+front*rs*np.sqrt(np.clip(1-(xx/ws)**2,.01,1))
            stitch('Raglan shoulder piping','jersey',np.c_[sign*xx,depths+front*1.15,yseam],.87,m['black'],7)
        sleeve = ring(fit['sleeve'],107,112,sign,folds=1.2)
        sy = sleeve[...,2]
        sleeve[...,0] += sign*1.81*np.sin(.16*sy+theta[:,:1])*ramp(sy,320,378)
        sleeve[...,1] += 1.9*np.sin(sy*.224+np.linspace(0,AROUND,112,endpoint=False)[None,:])*ramp(sy,320,377)
        ob = grid('Raglan checker sleeve','arm',sleeve,m['gold'],True,True)
        ob['GarmentCode panel'] = ('Right' if sign<0 else 'Left')+' raglan sleeve'
        a = np.linspace(0,AROUND,112,endpoint=False)[None,:]
        checker = (.5+(.5*((np.floor(a*16/AROUND)+np.floor((sy-213)/10))%2)))
        checker = mix(swatch('ded6c5'),swatch('2b292c'),(checker > .7)[...,None])
        field = ramp(sy,212,215)*ramp(sy,259,256)
        cuff = ramp(sy,381,386)*(1-.9*ramp(sy,386,389)*ramp(sy,394,391))
        rgb = mix(pigment(m['gold']),checker,field[...,None])
        paint(ob,mix(rgb,pigment(m['black']),cuff[...,None])*weave(sleeve),'twill')
        for row in (96,104):
            band('Sleeve seam and cuff stitching','arm',sleeve[row],.70,m['black'])
        phase = np.linspace(0,AROUND,54)
        patch = np.c_[sign*(119+4*np.cos(phase)),6+16*np.sin(phase),300+25*np.cos(phase)]
        ellipsoid('Moulded black elbow pad','arm',(sign*119,6,300),(6.5,16.5,25.8),m['pad'],26)
        stitch('Elbow pad bound edge','arm',patch+[sign*3.44,0,0],1.18,m['black'],9)
        for i in range(0,len(phase)-1,9):
            dot = patch[i]+[sign*2.7,0,0]
            ellipsoid('Pad fastening stud','arm',dot,(1.01,1.02,1.06),m['stud'],10)


def denim_surface(fit,sign,y,a,lift=0):
    y,a = np.broadcast_arrays(y,a)
    center,d,w,r = profile(fit['leg'],np.clip(y,345,813))
    hang = ramp(y,495,689)
    stack = ramp(y,686,782)*ramp(y,819,805)
    delta = (.74+2.44*hang)*(.62*np.sin(5*a-.085*y)+.33*np.sin(9*a+.12*y))
    delta += stack*(6.2*np.sin((y+5*np.sin(a*2.0))*.17)+3.0*np.cos(.29*y+2.4*a))
    knee = 2.36*np.sin(.25*y+1.4*np.sin(a))*ramp(y,527,559)*ramp(y,632,602)
    tx = np.sin(a)
    td = np.cos(a)
    lx = center+(w+delta+lift)*np.sign(tx)*abs(tx)**.83
    ld = d+(r+delta+knee+lift)*np.sign(td)*abs(td)**.85
    hip = .5*(a+np.pi*.5)
    _,d0,w0,r0 = profile(fit['seat'],np.clip(y,320,462))
    hx = (w0+lift)*np.sin(hip)
    hd = d0+(r0+lift)*np.cos(hip)
    t = ramp(y,382,463)
    return np.stack([sign*(hx*(1-t)+lx*t),hd*(1-t)+ld*t,y+.29*delta*t],-1)


def cargo(fit,m):
    a = np.linspace(-np.pi*.5,np.pi*1.5,173)[None,:]
    y = np.linspace(321,813,194)[:,None]
    for sign in (-1,1):
        side = 'Right' if sign<0 else 'Left'
        points = denim_surface(fit,sign,y,a)
        ob = grid('Sewn cargo denim','denim',points if sign>0 else points[:,::-1],m['denim'])
        ob['GarmentCode panels'] = f'{side} cargo front, {side} cargo back, {side} cobalt lightning insert'
        fade = .82+.22*ramp(np.cos(a),-.41,.64)+.08*np.cos(y*.081+np.sin(a)*1.2)
        position = 1.04+.10*np.sin(y*.019)
        width = .50+.15*ramp(y,574,689)
        cobalt = np.abs(a-position)
        insert = ramp(cobalt,width+.015,width-.015)*ramp(y,491,511)
        border = ramp(cobalt,width+.028,width+.007)*ramp(cobalt,width-.054,width-.007)*ramp(y,491,511)
        rgb = mix(pigment(m['denim'])*fade[...,None],swatch('173e95'),insert[...,None])
        rgb = mix(rgb,swatch('b6b0a1'),.91*border[...,None])
        flashes = polygon((a-position)*49,y,[(7,606),(-3,657),(-16,645),(-7,728),(-2,674),(10,684)],1.24)
        rgb = mix(rgb,swatch('e1d9c8'),flashes)
        painted = rgb*weave(points,.065)
        paint(ob,painted if sign>0 else painted[:,::-1],'denim')
        for seam in (.34,2.69):
            ys = np.linspace(342,812,119)
            for bias in (-.024,.024):
                stitch('Denim double needle run','denim',denim_surface(fit,sign,ys,seam+bias,.75),.57,m['thread'],7)
        ys = np.linspace(350,406,39)
        opening = -.46+1.26*ramp(ys,350,409)
        stitch('Curved hip pocket welt','denim',denim_surface(fit,sign,ys,opening,1.59),1.24,m['thread'],7)
        ys = np.linspace(347,430,60)
        fly = -1.52+.49*ramp(ys,385,411)*ramp(ys,434,421)
        stitch('Curved denim fly','denim',denim_surface(fit,sign,ys,fly,1.25),.53 if sign>0 else .41,m['thread'],7)
        a_back = np.asarray([2.52,3.25,3.28,2.82,2.50,2.52])
        y_back = np.asarray([368,379,425,443,431,368])
        back = denim_surface(fit,sign,y_back,a_back,1.2)
        stitch('Back welt stitched outline','denim',back,.86,m['thread'],8)
        for key,name,height,offset in (('pocket','Bellows cargo pocket',493,.606),('flap','Double snap cargo flap',480,.597)):
            cut = np.asarray(fit[key],float)
            outline = cut.tolist()
            u = np.linspace(cut[:,0].min(),cut[:,0].max(),43)[None,:]
            v = np.linspace(cut[:,1].min(),cut[:,1].max(),58)[:,None]
            valid = polygon(u,v,outline)[...,0]
            mid = (valid[1:,1:]|valid[1:,:-1]|valid[:-1,1:]|valid[:-1,:-1])
            a_pocket = offset+u/43
            py = height+v+2.9*(a_pocket-offset)
            lift = 3+ramp(abs(u),23,13)*ramp(v,-4,12)*(8 if key=='pocket' else 6)
            pocket = denim_surface(fit,sign,py,a_pocket,lift)
            rows,cols = pocket.shape[:2]
            faces = [(i*cols+j,i*cols+j+1,(i+1)*cols+j+1,(i+1)*cols+j)
                     for i,j in zip(*np.where(mid))]
            if sign < 0:
                faces = [face[::-1] for face in faces]
            ob = mesh(name,'denim',pocket,faces,m['denim'])
            ob['GarmentCode panel'] = side+' '+('bellows pocket' if key=='pocket' else 'pocket flap')
            at = ((u+8)//6+v//10)%2
            strap = ramp(abs(u-4),10,8)*ramp(v,23,33)*ramp(v,92,88) if key=='pocket' else 0*v+0*u
            check = mix(swatch('373236'),swatch('d1c8b9'),at[...,None])
            base = mix(swatch('484247'),check,strap[...,None])*weave(pocket,.066)
            paint(ob,base,'silk-panel')
            border = []
            for p,q in zip(cut,np.roll(cut,-1,axis=0)):
                border.extend(np.linspace(p,q,14,endpoint=False))
            rx,ry = np.asarray([*border,border[0]]).T
            ra = offset+rx/43
            ry = ry+height+2.9*(ra-offset)
            lift = 3.8+ramp(abs(rx),23,13)*ramp(ry-height,-4,12)*(8 if key=='pocket' else 6)
            stitch('Cargo pocket binding stitch','denim',denim_surface(fit,sign,ry,ra,lift),.80,m['thread'],8)
            if key == 'flap':
                for ru in (-17,17):
                    snap = denim_surface(fit,sign,505,offset+ru/43,7.8)
                    ellipsoid('Pocket rivet','denim',snap,(2.17,1.18,2.07),m['stud'],13)


def buckle(part,center,w,h,m):
    shape = np.asarray([[-.5,-.32],[-.38,-.5],[.38,-.5],[.5,-.32],[.5,.32],[.38,.5],[-.38,.5],[-.5,.32],[-.5,-.32]])
    rail = np.asarray(center)+np.c_[shape[:,0]*w,np.zeros(len(shape)),shape[:,1]*h]
    stitch('Squared brushed belt hardware',part,rail,min(h*.095,1.87),m['silver'],9)
    stitch('Bent buckle prong',part,[np.asarray(center)+[w*.38,.2,0],np.asarray(center)+[-w*.42,1.12,0]],
           min(h*.061,1.22),m['silver'],8)


def belt_and_chain(fit,m):
    belt = [(318,0,-13,55,36),(322,0,-13,57,38),(336,0,-14,65,44),(346,0,-14,66,45)]
    ob,rail = piece('Full grain cargo belt','belt',belt,m['black'],25,118)
    ob['GarmentCode panel'] = 'Cargo waistband'
    for row in (2,22):
        band('Belt edge stitching','belt',rail[row],.68,m['thread'])
    for angle in (-2.44,-1.36,-.68,.73,1.48,2.49,3.12):
        y = np.linspace(317,352,14)
        _,d,w,r = profile(belt,np.clip(y,318,346))
        p = np.c_[(w+1.7)*np.sin(angle),d+(r+2.0)*np.cos(angle),y]
        stitch('Folded denim belt keeper','belt',p,1.98,m['denim'],9)
        ellipsoid('Pewter belt loop stud','belt',p[-5]+[0,.7,0],(1.30,1.1,1.32),m['stud'],12)
    buckle('belt',(0,31.6,333),26,24,m)
    front = denim_surface(fit,-1,352,-.80,3.2)
    high = denim_surface(fit,-1,397,.87,2.5)
    low = denim_surface(fit,-1,416,.91,2.3)
    loop = np.array([[-22,31,342],[-24,31,357],[-23,27,362],[-21,27,346]])
    stitch('Reinforced chain keeper','belt',loop,1.49,m['black'],8)
    for center in (front,high,low):
        t = np.linspace(0,AROUND,23)
        stitch('Chain split ring','chain',np.asarray(center)+np.c_[4.4*np.sin(t),.4*np.cos(t),7.6*np.cos(t)],1.14,m['silver'],8)
    shape = [([front+[-1,1,5],(-31,35,385),(-51,37,424),(-71,28,433),(-77,16,423),high+[0,1,3]],27),
             ([front+[1,2,4],(-33,34,406),(-56,40,453),(-77,30,465),(-80,22,452),low+[0,1,4]],33)]
    angle = np.linspace(0,AROUND,21)
    for points,count in shape:
        path = smooth_profile(np.c_[np.linspace(0,1,len(points)),points],np.linspace(0,1,240))[...,0].T
        distance = np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
        path = np.column_stack([np.interp(np.linspace(0,distance[-1],count),distance,path[:,i]) for i in range(3)])
        for i,(center,axis) in enumerate(zip(path,np.gradient(path,axis=0))):
            axis /= np.linalg.norm(axis)
            width = np.cross(axis,[0,1,0])
            width /= np.linalg.norm(width)
            cross = width if i%2 else np.cross(axis,width)
            wire = center+4.0*np.cos(angle[:,None])*axis+2.35*np.sin(angle[:,None])*cross
            stitch('Interlocked silver curb chain','chain',wire,.83,m['silver'],7)


def shoes(m):
    rows = [(799,70,-11,16,23),(807,70,-9,27,37),(817,70,1,29,54),
            (828,70,3,31,62),(838,70,4,30,63),(844,70,5,29,62)]
    for sign in (-1,1):
        ob,p = piece('Blue and black skate shoe upper','shoe',rows,m['black'],52,102,sign,section=.78)
        x,d,y = np.moveaxis(p,-1,0)
        a = np.linspace(0,AROUND,102,endpoint=False)[None,:]
        neon = ramp(abs(x)-70,4,12)*(1-.88*ramp(d,40,57))
        stripe = ramp(abs(y-823-.13*d),2.2,1.25)*ramp(abs(np.sin(a)),.34,.62)
        tone = mix(swatch('262831'),swatch('204689'),neon[...,None])
        tone = mix(tone,swatch('425f87'),stripe[...,None])
        paint(ob,tone*weave(p),'leather')
        sole = [(839,70,5,30,62),(842,70,5,32,63),(851,70,5,32,63),(855,70,4,31,62)]
        ob,p = piece('Off-white skate cupsole','shoe',sole,m['rubber'],23,102,sign,section=.78)
        paint(ob,pigment(m['rubber'])*weave(p,.12),'leather')
        for row in (5,18):
            band('Skate shoe rubber foxing','shoe',p[row],.72,m['thread'])
        for j in range(6):
            z = 806.7+3.05*j
            _,ds,ws,rs = profile(rows,z)
            depth = ds+rs*np.sqrt(1-(10.5/ws)**2)
            _,d_end,w_end,r_end = profile(rows,z+2.77)
            end_depth = d_end+r_end*np.sqrt(1-(10.4/w_end)**2)
            for side in (-1,1):
                width = 10.4-.27*j
                xx = sign*70+side*width
                ellipsoid('Shoe eyelet','shoe',(xx,depth+1.87,z),(1.83,1.24,1.76),m['dark'],12)
                stitch('Crossed waxed skate laces','shoe',[(xx,depth+2.5,z),
                       (sign*70,(depth+end_depth)*.5+5.2,z+1.45),
                       (sign*70-side*width,end_depth+2.9,z+2.77)],1.08,m['rubber'],8)
