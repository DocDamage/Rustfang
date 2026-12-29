"""Sculpt Jinx's features, razor-cut undercut, fringe and gathered blue ponytail."""
import bpy
import numpy as np

from mesh import AROUND, ellipsoid, grid, linear, material, paint, pigment, smooth_profile, stitch
from rig import ramp


def reference_sampler(path):
    image = bpy.data.images.load(str(path))
    image.pack()
    width, height = image.size
    pixels = np.empty(width*height*4, 'f')
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height,width,4)[::-1,:,:3]

    def sample(x,y):
        x,y = np.broadcast_arrays(np.clip(x,0,width-2),np.clip(y,0,height-2))
        ix,iy = x.astype(int),y.astype(int)
        u,v = x-ix,y-iy
        return linear(sum(pixels[iy+j,ix+i]*((u if i else 1-u)*(v if j else 1-v))[...,None]
                          for i in (0,1) for j in (0,1)))

    return sample


def path_at(points, size):
    return smooth_profile(np.c_[np.linspace(0,1,len(points)),points],np.linspace(0,1,size))[...,0].T


def face(skin, silver, sample):
    profile = [(33,-3,-10,9,17),(41,-2,-9,23,32),(53,0,-8,29,39),
               (65,0,-7,29.2,38),(77,0,-7,29,38),(91,0,-6,29.4,35),
               (100,0,-5,27.8,34),(109,0,-4,25.2,32),(118,0,-1,20.6,30),
               (126,0,0,16.7,28),(132,0,2,10.4,24),(135,0,2,3.5,17)]
    rows = np.linspace(33,135,129)
    angle = np.linspace(0,AROUND,174,endpoint=False)[None,:]
    x0,d,w,r = smooth_profile(profile,rows)
    x = x0+w*np.sin(angle)
    y = rows[:,None]+0*angle
    depth = d+r*np.cos(angle)

    def feature(px, py, sx, sy):
        return np.exp(-((abs(x)-px)/sx)**2-((y-py)/sy)**2)

    forward = ramp(np.cos(angle),0,.84)
    depth += forward*(5.0*feature(18,94,11.7,13.3)-4.4*feature(14.5,81.5,9.9,7.8)
                      +3.5*feature(15,74,11,4.2)+7.9*feature(0,87.5,5.3,13)
                      +10.8*feature(0,98.2,5.3,6.1)+5.2*feature(4.9,101,3.6,4.1)
                      +2.0*feature(0,105.5,2.3,4.1)+5.3*feature(0,111,10.6,5.3)
                      -2.6*feature(0,119,9.2,3.3)+4.5*feature(0,126.7,11.1,5.6))
    head = grid('Jinx portrait','face',np.stack([x,depth,y],-1),skin,True,True)
    tone = pigment(skin)*(1+.035*np.sin(.58*x+.19*y)+.034*np.cos(.28*x-.093*y))[...,None]
    photo = sample(250+x,y)
    face_tone = .49*forward*ramp(y,49,57)*ramp(y,134,124)
    face_tone *= ramp(x,-23,-15)*ramp(x,27,20)
    face_tone *= 1-.93*feature(14.4,82,9.3,3.9)
    face_tone *= 1-.85*feature(0,112.5,12,4.2)
    tone = tone*(1-face_tone[...,None])+photo*face_tone[...,None]
    cheek = (feature(20.2,96,9.7,9.1)+.39*feature(3.8,99,5.2,7))*forward*.23
    tone = tone*(1-cheek[...,None])+cheek[...,None]*np.array([.45,.139,.076])
    warm_shadow = feature(15.1,79.1,11.2,6.7)*forward*.27
    tone = tone*(1-warm_shadow[...,None])+warm_shadow[...,None]*[.116,.056,.042]
    brow_span = ramp(abs(x),4.9,7.3)*ramp(abs(x),26.4,23.4)
    brow_t = np.clip((abs(x)-5.5)/20.4,0,1)
    brow_axis = 74.5-3.50*np.sin(np.pi*brow_t**.82)+.25*(x<0)
    brow_mark = .84*brow_span*forward*ramp(abs(y-brow_axis),1.9,.62)
    tone = tone*(1-brow_mark[...,None])+brow_mark[...,None]*[.053,.024,.017]
    paint(head,tone,'portrait')

    arc = (np.arange(-43,44) % len(angle[0]))

    def surface(px,py):
        first = np.clip(np.searchsorted(rows,py)-1,0,len(rows)-2)
        u = np.clip((py-rows[first])/(rows[first+1]-rows[first]),0,1)
        return (1-u)*np.interp(px,x[first,arc],depth[first,arc])+u*np.interp(px,x[first+1,arc],depth[first+1,arc])

    def follow(px,py,lift):
        return np.c_[px,[surface(xx,yy)+lift for xx,yy in zip(px,py)],py]

    ink = material('Jet black lash and liner','1b1417',.61)
    soft = material('Dark espresso brow','30201e',.64)
    warm = material('Ear terracotta recess','9c6751',.66,finish=158)
    cream = material('Warm pearl sclera','c6b49c',.38,finish=245,coat=.13)
    lip = material('Muted terracotta lip','a16450',.50,finish=174,coat=.07)
    seam = material('Lip occlusion','642f25',.66)
    angle_ring = np.linspace(0,AROUND,53)
    for side in (-1,1):
        ellipsoid('Ear helix','face',(side*29.0,-2.6,94.9),(5.35,7.8,10.1),skin,24)
        ellipsoid('Ear concha','face',(side*32.6,-.4,94.4),(1.8,4.7,5.4),warm,15)
        t = np.linspace(-1.5,1.92,36)
        stitch('Ear fold','face',np.c_[side*(30.6+2.49*np.cos(t)),2.2+.61*np.sin(t),94.1+7.2*np.sin(t)],.86,skin,8)
        earring = np.c_[side*(32.7+1.3*np.sin(angle_ring)),2.9+5.4*np.sin(angle_ring),105.3+6.75*np.cos(angle_ring)]
        stitch('Small silver hoop','face',earring,.83,silver,9)
        ellipsoid('Nostril recess','face',(side*4.1,surface(side*4.1,102.5)+.27,102.5),(1.55,.43,.68),warm,14)
        t = np.linspace(0,1,69)
        ex = side*(6.5+16.25*t)
        slant = 83.5-2.1*t+.25*(side<0)
        upper = slant-2.89*np.sin(np.pi*t)**.84
        lower = slant+1.74*np.sin(np.pi*t)**.93
        row = np.linspace(0,1,22)[:,None]
        ey = upper*(1-row)+lower*row
        ed = np.array([[surface(px,py) for px,py in zip(ex,level)] for level in ey])
        ed += .34+1.74*np.sin(np.pi*row)*np.sin(np.pi*t)**.89
        xx,yy = ex-side*14.4-.22,ey-(81.24+.25*(side<0))
        dist = np.hypot(xx,yy)
        iris = np.array([.139,.085,.046])*(1+.23*np.sin(32*np.arctan2(yy,xx)+11*dist))[...,None]
        outer = ramp(dist,2.3,2.97)[...,None]
        pupil = ramp(dist,1.40,1.20)[...,None]
        iris = ((1-outer)*iris+outer*[.036,.025,.015])*(1-pupil)+pupil*[.006,.004,.005]
        disk = ramp(dist,3.05,2.72)[...,None]
        pigment_eye = (pigment(cream)*(1-disk)+iris*disk)*(.63+.18*np.sin(np.pi*row*.84))[...,None]
        pigment_eye += .64*np.exp(-((xx+.89)/.42)**2-((yy+.55)/.38)**2)[...,None]
        ordering = slice(None,None,-1) if side < 0 else slice(None)
        eye = grid('Wet eye aperture','face',np.stack([np.broadcast_to(ex,ed.shape),ed,ey],-1)[:,ordering],cream)
        paint(eye,pigment_eye[:,ordering],'eye')
        stitch('Winged upper lash line','face',follow(ex,upper,.38),.10+.43*np.sin(np.pi*t)**.65,ink,8)
        stitch('Shaded lower lash','face',follow(ex,lower+.13,.16),.08+.17*np.sin(np.pi*t)**.88,soft,7)
        wx = side*np.linspace(20.6,25.8,22)
        stitch('Tapered eyeliner tip','face',follow(wx,81.7-(abs(wx)-20.6)*.55,.24),np.linspace(.48,.025,len(wx)),ink)
        for k in range(21):
            t = k/21
            px = side*(5.7+19.8*t)
            py = 74.5-3.5*np.sin(np.pi*t**.82)+.25*(side<0)
            stitch('Fine brow hairs','face',follow([px,px+side*.71,px+side*1.51],[py+.69,py-.12,py-.71],.23),.17,soft,5)
    xx = np.linspace(-11.3,11.5,57)
    yy = 113.5+.26*np.sin(xx*.43)-.032*abs(xx)
    edge = np.cos(xx*np.pi/23).clip(0,1)**.63
    top = yy-edge*(2.0+.69*np.sin(abs(xx)*.67))
    bottom = yy+edge*2.9
    shape = np.linspace(0,1,13)[:,None]
    ly = top*(1-shape)+bottom*shape
    ld = np.array([[surface(px,py) for px,py in zip(xx,row)] for row in ly])
    ld += .13+np.sin(np.pi*shape)*edge*.82
    ob = grid('Sculpted lower and upper lip','face',np.stack([np.broadcast_to(xx,ly.shape),ld,ly],-1),lip)
    paint(ob,np.broadcast_to(pigment(lip)*(1+.49*shape[...,None]),(*ly.shape,3)).copy(),'silk-panel')
    stitch('Resting mouth seam','face',follow(xx,yy,.91),.11+.22*edge,seam,7)
    return profile


def groom(head_profile, tie):
    roots = material('Cobalt roots and clipper stubble','1b2028',.77,finish=105)
    shave = material('Undercut shaved channels','ba8d6f',.65,finish=185)
    hair = [material(name,color,.51,finish=119,coat=.09) for name,color in (
        ('Indigo roots','10214d'),('Blue-black hair','111f50'),('Marine cobalt hair','163782'),
        ('Electric cobalt hair','214796'),('Blue sheen along strands','365ba5'))]
    hairline = [(0,53),(.29,52),(.58,56),(.98,67),(1.52,84),(1.83,83),
                (2.05,102),(2.58,118),(3.14,124),(3.91,114),(4.31,91),(5.01,69),(5.75,53),(AROUND,53)]
    a = np.linspace(0,AROUND,176,endpoint=False)[None,:]
    h = np.interp(a,[p[0] for p in hairline],[p[1] for p in hairline])
    angular = .49*np.sin(6*a)+.36*np.sin(17*a)
    y = 31+np.linspace(0,1,108)[:,None]*(h+angular-31)

    def scalp(theta,height,push=0):
        theta,height = np.broadcast_arrays(theta,height)
        x,d,w,r = smooth_profile(head_profile,np.clip(height.ravel(),33,135))[...,0].reshape((4,*height.shape))
        return np.stack([x+(w+.99+push)*np.sin(theta),d+(r+1.4+push)*np.cos(theta),height],-1)

    ob = grid('Undercut and dark roots','hair',scalp(a,y),roots,True,False)
    # Draw the zigzag with exposed scalp in the stubble instead of a raised applique.
    pigment_map = pigment(roots)*(1+.20*np.cos(y*9+a*259))[...,None]
    for marks in (((.93,68),(1.83,48),(1.56,63),(2.23,55),(2.06,72),(2.47,66)),
                  ((3.97,60),(4.58,55),(4.29,72),(4.84,65))):
        for (a0,y0),(a1,y1) in zip(marks,marks[1:]):
            x0,y0 = 30*a0,y0
            x1,y1 = 30*a1,y1
            axis = ((30*a-x0)*(x1-x0)+(y-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)
            axis = np.clip(axis,0,1)
            distance = np.hypot(30*a-x0-(x1-x0)*axis,y-y0-(y1-y0)*axis)
            blade = .87*ramp(distance,2.81,1.03)[...,None]
            pigment_map = pigment_map*(1-blade)+blade*pigment(shave)
    paint(ob,pigment_map,'hair')

    def lock(points, fullness, color, group='hair', size=50, stripe=True):
        t = np.linspace(0,1,size)
        path = path_at(points,size)
        radius = np.interp(t,[0,.18,.40,.66,.83,.94,1],[.35,1,.93,.63,.41,.19,.013])*fullness
        ob = stitch('Tapered cobalt locks',group,path,radius,hair[color],9)
        if stripe:
            direction = np.gradient(path,axis=0)
            normal = np.cross(direction,[0,0,1])
            normal /= np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-7)
            streak = path+normal*(radius*.91)[:,None]+np.c_[radius*.18,radius*.30,0*radius]
            stitch('Cobalt edge glint',group,streak,np.minimum(.5,radius*.20),hair[min(color+1,4)],5)
        return ob

    rng = np.random.default_rng(3451)
    # Swept sections run from the crown to the ponytail tie and expose the right temple.
    for i in range(21):
        k = i/20
        lock([(25-50*k,15+12*k,54-6*k), (19-43*k,20+9*k,40-10*k),
              (-6-21*k,1+16*k,29-7*k),(-4-16*k,-29+8*k,26+4*k),
              (-3+6*k,-44,35+8*k)], 2.1+1.8*np.sin(np.pi*k), [1,2,3,2][i%4], stripe=i%4==0)
    # Her fringe starts in the comb-over and crosses just one eyebrow.
    for i in range(23):
        k = i/22
        drift = rng.uniform(-2.1,2.1)
        length = rng.uniform(109,168)
        lock([(1-26*k,10+11*k,28+7*k),(-18-16*k,31+4*k,36+2*k),
              (-20-20*k+drift,39-4*k,53+5*k),(-29-16*k,35-8*k,76+9*k),
              (-27-18*k+drift,27-13*k,length*.77),(-19-22*k,20-10*k,length*.91),
              (-28-25*k+drift,10-15*k,length)],
             1.4+2.3*np.sin(np.pi*(.14+k*.72)),[1,2,3,2,4][i%5],stripe=i%5==0)
    ellipsoid('Ponytail elastic','hair',(-3,-45,42),(12,7,8),tie,22)
    # Long S curves fan from the elastic, pass behind the shoulders, then split into tapered ends.
    for i in range(44):
        phi = i*2.39996
        spread = 13+5*np.sin(i*1.1)
        xx, dd = np.cos(phi)*spread, np.sin(phi)*spread
        length = rng.uniform(189,303)
        curl = rng.uniform(2,12)*np.sin(phi+.43)
        lock([(-4+.42*xx,-45+.19*dd,42+.17*xx),(-5+.60*xx,-58+.31*dd,24+.20*xx),
              (-2+.94*xx,-72+.70*dd,55+curl*.41), (5+1.28*xx+curl,-80+.73*dd,104+curl),
              (8+1.15*xx-curl*.5,-70+.83*dd,149-curl*.39),(13+1.32*xx+curl,-77+.76*dd,length*.73),
              (17+1.57*xx-curl*.5,-66+.88*dd,length*.91),(11+1.82*xx,-64+.78*dd,length)],
             rng.uniform(2.1,6.36),[1,2,3,2,2,4][i%6],'ponytail',71,stripe=i%4==0)
    for i in range(11):
        phi = i*2.3
        x,d = 22*np.cos(phi),17*np.sin(phi)
        lock([(x*.23,-45,31),(x*.66,-69,40),(x,-87+d,82),(x*1.24-5,-94+d,120),
              (x*1.46+5,-82+d,178),(x*1.6,-74+d,203+i*9),(15+x*1.79,-78+d,218+i*9)],
             rng.uniform(.52,1.09),2+i%2,'ponytail',63,False)
