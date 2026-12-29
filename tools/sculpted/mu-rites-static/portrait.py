"""Sculpt Static's portrait, smoky makeup and short acid-green haircut."""
import bpy
import numpy as np

from mesh import AROUND, ellipsoid, grid, linear, material, paint, pigment, smooth_profile, stitch
from rig import ramp


def reference_sampler(path):
    ref = bpy.data.images.load(str(path))
    ref.pack()
    width,height = ref.size
    pixels = np.empty(width*height*4,'f')
    ref.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height,width,4)[::-1,:,:3]

    def sample(x,y):
        x,y = np.broadcast_arrays(np.clip(x,0,width-2),np.clip(y,0,height-2))
        ix,iy = x.astype(int),y.astype(int)
        u,v = x-ix,y-iy
        return linear(sum(pixels[iy+j,ix+i]*((u if i else 1-u)*(v if j else 1-v))[...,None]
                          for i in (0,1) for j in (0,1)))
    return sample


def make_portrait(sample, skin, antique):
    rng = np.random.default_rng(27012)
    shape = [(25,2,-10,8,14),(35,1,-11,23,31),(47,1,-11,29,38),
             (60,0,-11,30,39),(72,0,-10,29,39),(82,0,-9,30,37),
             (93,0,-8,29,35),(105,0,-7,26,33),(115,0,-4,21,29),
             (123,0,0,15,27),(129,0,3,9,22),(132,0,6,2.3,13)]
    ys = np.linspace(25,132,132)
    a = np.linspace(-np.pi,np.pi,184,endpoint=False)[None,:]
    center,d,w,r = smooth_profile(shape,ys)
    x = center+w*np.sin(a)
    y = ys[:,None]+0*a
    depth = d+r*np.cos(a)

    def plane(px,py,sx,sy):
        return np.exp(-((abs(x)-px)/sx)**2-((y-py)/sy)**2)

    depth += np.maximum(np.cos(a),0)**1.5*(5.1*plane(18,83,10.6,9.2)
              -5.2*plane(14,67.6,8.6,5.5)+4.3*plane(13,59.3,10.6,4)
              +9.4*plane(0,74.8,4.5,12)+11.0*plane(0,83.3,4.2,4.4)
              +6.6*plane(4.8,86.0,3,3.5)+4.6*plane(0,96.5,10,6.5)
              -2.4*plane(0,106.1,9.5,3.6)+4.3*plane(0,116.6,11,5.4))
    head = grid('Static portrait','face',np.stack([x,depth,y],-1),skin,True,True)
    base = pigment(skin)*(1+.035*np.sin(.47*x+.26*y)[...,None]+.024*rng.normal(size=y.shape)[...,None])
    ref = sample(241+x,y)
    mask = .62*ramp(np.cos(a),.31,.89)*ramp(y,41,48)*ramp(y,126,114)
    mask *= ramp(x,-25,-15)*ramp(x,30,25)
    mask *= 1-.96*plane(14.9,68.2,8.4,3.2)
    mask *= 1-.87*plane(0,97.9,11,4.1)
    portrait = base*(1-mask[...,None])+ref*mask[...,None]
    soot = (.83*plane(15.2,67.8,9.3,4.46)+.46*plane(17.0,71.6,7.1,2.70))*ramp(np.cos(a),.42,.85)
    soot = np.clip(soot,0,.83)
    paint(head,portrait*(1-soot[...,None])+soot[...,None]*np.array([.028,.023,.021]),'portrait')
    arc = np.flatnonzero((a[0] >= -np.pi*.5)&(a[0] <= np.pi*.5))

    def face_at(px,py):
        py = np.clip(py,ys[0],ys[-1])
        i = np.clip(np.searchsorted(ys,py)-1,0,len(ys)-2)
        v = (py-ys[i])/(ys[i+1]-ys[i])
        return (1-v)*np.interp(px,x[i,arc],depth[i,arc])+v*np.interp(px,x[i+1,arc],depth[i+1,arc])

    def follow(px,py,height):
        return np.c_[px,[face_at(p,q)+height for p,q in zip(px,py)],py]

    black = material('Carbon eyeliner and mascara','181213',.58)
    brow = material('Dark ash eyebrow','302220',.65)
    cavity = material('Ear and nostril shadow','784837',.75)
    tear = material('Smudged lower waterline','57403d',.47)
    cream = material('Wet sclera','cdc2b0',.37,finish=245,coat=.18)
    plum = material('Black aubergine lipstick','241520',.44,finish=184,coat=.10)
    lip_seam = material('Occluded lip seam','180d13',.65)

    for side in (-1,1):
        ear = (side*30,-1,93)
        ellipsoid('Ear helix','face',ear,(6.4,7.4,12.9),skin,22)
        ellipsoid('Ear concha','face',(side*33.1,3.7,94),(2.72,2.4,5.6),cavity,16)
        u = np.linspace(-2.2,2.25,42)
        stitch('Auricular cartilage','face',np.c_[side*(30.8+3.4*np.cos(u)),3.5+.8*np.sin(u),
               93+9.3*np.sin(u)],.71,skin,8)
        ellipsoid('Nostril recess','face',(side*4.75,face_at(side*4.75,87.35)+.17,87.35),
                  (1.73,.42,.72),cavity,15)
        pitch = np.linspace(0,1,73)
        ex = side*(6.7+17.7*pitch)
        seam = 70.1-3.29*pitch+.25*(side>0)
        upper = seam-2.68*np.sin(np.pi*pitch)**.80
        lower = seam+1.88*np.sin(np.pi*pitch)**.89
        row = np.linspace(0,1,27)[:,None]
        ey = upper+row*(lower-upper)
        ed = np.array([[face_at(px,py) for px,py in zip(ex,level)] for level in ey])
        ed += .30+2.15*np.sin(np.pi*row)**.75*np.sin(np.pi*pitch)**.74
        iris_x,iris_y = ex-side*14.7,ey-(68.46+.22*(side>0))
        radius = np.hypot(iris_x,iris_y)
        angle = np.arctan2(iris_y,iris_x)
        iris = np.array([.131,.097,.058])*(1+.22*np.sin(36*angle+10*radius))[...,None]
        rim,pupil = ramp(radius,2.3,2.94)[...,None],ramp(radius,1.48,1.16)[...,None]
        disk = ramp(radius,3.02,2.74)[...,None]
        iris = (iris*(1-rim)+rim*[.039,.030,.024])*(1-pupil)+pupil*[.006,.004,.004]
        colors = (pigment(cream)*(1-disk)+iris*disk)*(.52+.18*np.sin(np.pi*row*.85))[...,None]
        colors += .58*np.exp(-((iris_x+.78)/.37)**2-((iris_y+.67)/.34)**2)[...,None]
        ordering = slice(None,None,-1) if side < 0 else slice(None)
        eye = grid('Wet eye aperture','face',np.stack([np.broadcast_to(ex,ed.shape),ed,ey],-1)[:,ordering],cream)
        paint(eye,colors[:,ordering],'eye')
        stitch('Ink along upper lash','face',follow(ex,upper,.46),.16+.60*np.sin(np.pi*pitch)**.64,black,8)
        stitch('Lower waterline','face',follow(ex,lower+.19,.22),.11+.39*np.sin(np.pi*pitch)**.73,tear,8)
        wing_x = side*np.linspace(20.2,27.4,24)
        wing_y = 67.6-.61*(abs(wing_x)-20.2)
        stitch('Tapered eyeliner wing','face',follow(wing_x,wing_y,.20),np.linspace(.67,.03,len(wing_x)),black)
        for k in np.linspace(.38,.96,10):
            px,py = np.interp(k,pitch,ex),np.interp(k,pitch,upper)
            d = face_at(px,py)+.47
            stitch('Individual lash','face',[(px,d,py),(px+side*.66,d+.46,py-.22),
                   (px+side*(1.2+k*.8),d+.50,py-.7-k*.37)],[.20,.13,.04],black,5)
        bt = np.linspace(0,1,50)
        bx = side*(5.3+20.5*bt)
        by = np.interp(bt,[0,.2,.47,.68,.87,1],[58.7,57.4,54.2,53.5,55.3,58.1])
        stitch('Angled brow mass','face',follow(bx,by,.04),.14+1.11*np.sin(np.pi*bt)**.76*(1-.30*bt),brow,9)
        for k in np.linspace(.06,.93,19):
            px,py = np.interp(k,bt,bx),np.interp(k,bt,by)
            stitch('Eyebrow hair','face',follow([px,px+side*.62,px+side*1.21],
                   [py+.74,py-.04,py-.66+k*.3],.18),[.18,.13,.026],brow,5)
        for i in range(2):
            t = np.linspace(-.18,AROUND-.58,56)
            center_x = side*(31+3.75*i)
            stitch('Antiqued ear hoop','face',np.c_[center_x+side*(2.49-i*.33)*np.sin(t),
                   (6.6-i*4)+(2.39-i*.31)*np.sin(t),107+i*3-(5.4-i*.78)*np.cos(t)],
                   .65-i*.08,antique,10)
        ellipsoid('Ear cuff stud','face',(side*33.7,6.2,99.5),(1.12,1.18,1.05),antique,13)

    lx = np.linspace(-11.8,11.8,84)
    lf = lx/11.8
    closure = 98.6+.67*(1-lf*lf)-.48*np.sin(2.4*lf)
    upper = closure-(1-lf*lf)*(2.15+1.55*np.exp(-((abs(lx)-3.65)/1.93)**2))
    lower = closure+(1-lf*lf)**1.16*3.93
    v = np.linspace(0,1,25)[:,None]
    ly = upper+v*(lower-upper)
    ld = np.array([[face_at(px,py) for px,py in zip(lx,row)] for row in ly])
    ld += .17+1.05*np.sin(np.pi*v)*(1-lf*lf)
    lips = grid('Dark lipstick vermilion','face',np.stack([np.broadcast_to(lx,ly.shape),ld,ly],-1),plum)
    margin = ramp(np.sin(np.pi*v),0,.48)*(1-lf*lf)**.29
    shade = pigment(plum)*(1+.3*np.exp(-((v-.68)/.20)**2))[...,None]
    paint(lips,shade*margin[...,None]+pigment(skin)*(1-margin[...,None]),'eye')
    stitch('Lip closure','face',follow(lx,closure,.96),.032+.29*(1-lf*lf),lip_seam)
    hair(rng,face_at)


def hair(rng,face_at):
    scalp = material('Dark cropped roots','25271b',.77,finish=124)
    chartreuse = material('Acid-dyed hair lock','7b901a',.64,finish=124,coat=.035)
    u = np.linspace(0,1,53)[:,None]
    a = np.linspace(-np.pi,np.pi,115,endpoint=False)[None,:]
    crown = 23+.41*np.sin(a)
    around = np.sin(a)
    hairline = 40+10.3*around+14.9*around**2+1.22*np.sin(13*a)+.67*np.cos(39*a)
    edge = 118+(hairline-118)*ramp(np.cos(a),.12,.85)
    edge -= 25*ramp(np.sin(a),.56,.98)*ramp(np.cos(a),-.60,-.02)
    edge += (3.4*np.sin(7*a)+1.3*np.cos(16*a))*ramp(np.cos(a),.77,-.32)
    y = crown+u*(edge-crown)
    ring_y = [22,23,24,27,32,44,61,80,109,129]
    radius_x = [0,2.6,12,20,27,32,34.7,35.4,34,27]
    radius_d = [1,3,13,23,29,36.5,41,41.7,37.1,27.5]
    w = np.interp(y,ring_y,radius_x)
    r = np.interp(y,ring_y,radius_d)
    rib = .30*np.sin(75*a+.31*y+.57*np.sin(9*a))*ramp(y,25,33)
    x = (.4+4*(1-u))+(w+rib)*np.sin(a)
    d = -13+(r+rib)*np.cos(a)
    mask = (np.cos(a)>.59)&(y>31)&(x<28)&(x>-28)
    d[mask] = np.maximum(d[mask],np.array([face_at(px,py)+.68 for px,py in zip(x[mask],y[mask])]))
    mass = grid('Undercut and dark roots','hair',np.stack([x,d,y],-1),scalp,True)
    root_color = pigment(scalp)*(1.02+.38*rib+.31*np.sin(22*a+.21*y))[...,None]
    fade = ramp(u,.87,1)*ramp(np.cos(a),.30,.93)*(.45+.31*np.sin(55*a+.14*y))
    paint(mass,root_color*(1-fade[...,None])+fade[...,None]*np.array([.078,.055,.032]),'hair')

    deep = pigment(material('Root dye','2a2d18',.70))
    lime = pigment(chartreuse)
    olive = pigment(material('Olive lowlights','424f14',.69))
    light = pigment(material('Lime highlight','a8b622',.62))
    t = np.linspace(0,1,37)
    cross = np.linspace(0,AROUND,13,endpoint=False)[None,:]

    def lock(track,width,key,highlight):
        points = smooth_profile(np.c_[np.linspace(0,1,len(track)),track],t)[:,:,0].T
        tang = np.gradient(points,axis=0)
        tang /= np.linalg.norm(tang,axis=1)[:,None]
        radial = points.copy()
        radial[:,1] += 12
        radial[:,2] = (radial[:,2]-53)*.48
        binormal = np.cross(tang,radial)
        binormal /= np.maximum(.001,np.linalg.norm(binormal,axis=1)[:,None])
        normal = np.cross(binormal,tang)
        minor = .08+width*(np.sin(np.pi*t)**.77)*(.85+.22*np.sin(19*t+key))
        corrugation = 1+.15*np.sin(4*cross+1.12*np.sin(t[:,None]*13+key))
        shell = points[:,None,:]+minor[:,None,None]*corrugation[...,None]*(
            binormal[:,None,:]*np.sin(cross)[...,None]+.45*normal[:,None,:]*np.cos(cross)[...,None])
        dye = .97*ramp(t,.12,.52)*(1-.19*ramp(t,.85,1)*highlight)
        base = (1-highlight)*olive+highlight*lime
        gloss = (.16+.58*highlight)*ramp(np.cos(cross),.08,.94)
        color = (dye[:,None,None]*base+(1-dye[:,None,None])*deep)*(1-gloss[...,None])
        color += (dye[:,None,None]*light+(1-dye[:,None,None])*deep)*gloss[...,None]
        color *= (.87+.23*corrugation+.10*np.cos(cross*6+key))[...,None]
        return shell,color

    # Individual tapered locks share long strips so the game atlas has continuous UVs.
    # Each disconnected strip begins at the dark crown and ends in a colored point.
    surfaces = []
    for j,a0 in enumerate(np.linspace(.76,5.43,48)):
        v = np.linspace(0,1,9)
        top = 22.3+4.6*rng.random()
        short = 13*ramp(a0,1.53,.79)
        length = 110+21*abs(np.cos(a0*.80))-short+rng.uniform(-9,15)
        yw = top+(length-top)*v**1.32
        direction = a0+.13*np.sin(v*7+j*.41)+.25*(1-v)*np.sin(a0)
        width = np.interp(yw,ring_y,radius_x)+4+7.7*v+2.6*np.cos(13*v+j)*v
        depth = np.interp(yw,ring_y,radius_d)+3+9.4*v+3.1*np.sin(15*v+j)*v
        cx = 5.1*(1-v)**5
        track = np.c_[cx+np.sin(direction)*width,-12+np.cos(direction)*depth,yw]
        track[-2,0] += rng.uniform(-3,3)
        track[-1,0] += 7.0*np.sin(a0)*rng.uniform(.06,1)
        track[-1,1] += 7.0*np.cos(a0)*rng.uniform(.06,1)
        surfaces.append(lock(track,2.5+rng.uniform(0,2.5),j,rng.uniform(.22,.86)))

    sweep = np.array([(16,8,27),(4,22,26),(-8,30,30),(-19,35,43),
                      (-28,36,63),(-35,34,86),(-44,32,111),(-52,29,132)])
    for j in range(18):
        track = sweep.copy().astype(float)
        f = np.linspace(0,1,len(track))
        track[:,0] -= (j-8)*1.45*np.sin(f*np.pi*.85)+4.25*np.sin(11*f+j*.33)*f
        track[:,1] += (4.6-.40*j)*np.sin(f*np.pi*.90)+2*np.cos(13*f+j)*f
        track[:,2] -= (j-5)*2.31*f+(j%4)*6.5*f**4
        sightline = ramp(track[:,2],43,64)*ramp(track[:,2],102,80)
        track[:,0] -= np.maximum(0,track[:,0]+26.4)*sightline
        track[-1,0] -= (j%5)*2.2
        track[-1,1] += 5.7*np.cos(j)
        surfaces.append(lock(track,2.17+.25*(j%5),j+91,.53+.07*(j%5)))

    for j in range(7):
        t0 = j/9
        track = [(12+t0*8,-8,25+t0*4),(25,-5,31+t0*4),
                 (32,-6,41+t0*7),(37,-10,53+t0*21),
                 (39+t0*4,-17-t0*10,74+t0*40),(42,-27-t0*8,86+t0*35)]
        surfaces.append(lock(track,2.5+.19*(j%4),j+171,.31+.048*j))

    # Pack fourteen independent locks per color chart; avoid connecting the strips.
    from mesh import mesh
    for start in range(0,len(surfaces),14):
        batch = surfaces[start:start+14]
        rows,cols = batch[0][0].shape[:2]
        shell = np.concatenate([p for p,c in batch],axis=1)
        color = np.concatenate([c for p,c in batch],axis=1)
        width = cols*len(batch)
        faces = [(i*width+k*cols+j,i*width+k*cols+(j+1)%cols,
                  (i+1)*width+k*cols+(j+1)%cols,(i+1)*width+k*cols+j)
                 for i in range(rows-1) for k in range(len(batch)) for j in range(cols)]
        ob = mesh('Tapered acid-dyed locks','hair',shell,faces,chartreuse)
        paint(ob,color,'silk-panel')
