"""Ruby's independently modeled face, aligned photographic pigment and hair."""

from pathlib import Path
import bpy
import numpy as np

from mesh import TAU, ball, freckles, guide, linear, material, net, paint, spline, tube


HEAD = [
    (36,1,-10,2),(39,13,-11,17),(46,24,-11,29),(56,30,-12,34),
    (66,32,-11,35),(76,33,-11,34),(84,33,-10,34),(94,33,-8,34),
    (103,32,-7,33),(114,29,-5,30),(120,25,-2,29),(126,17,4,23),
    (131,7,11,15),(133,1,15,5),
]


def landmarks(x,y):
    ax = np.abs(x)

    def oval(px,py,wx,wy):
        return np.exp(-((ax-px)/wx)**2-((y-py)/wy)**2)

    cheek = oval(22,94,9,11)
    socket = oval(15.1,83.1,9,4.4)
    nose = (8.9*oval(0,89,3.6,13)+9.5*oval(0,98,4.3,5.4)+
            5.5*oval(4.4,100.2,3.4,3.9)+2.1*oval(2.25,104,1.7,4.15))
    muzzle = 3.0*oval(7.1,111.7,9.6,7.6)
    chin = 6.1*oval(0,126.2,12.4,5.2)+2.25*oval(22,119,5.9,7.1)
    underlip = -1.55*oval(0,119,8.8,2.0)
    brow = 3.35*oval(17.2,76,11,4.35)+1.65*oval(3.9,75,5,8)
    ridge = .89*oval(17.8,86.9,9.1,1.77)+2.0*oval(13.8,80.2,8.9,2.6)
    philtrum = -.60*oval(0,106.7,1.35,3.1)
    natural = .16*np.sin(x*.52+y*.67)*np.sin(y*.34-x*.52)
    return 6.0*cheek-3.4*socket+nose+muzzle+chin+underlip+brow+ridge+philtrum+natural


def face_depth(x,y):
    w,d,r = np.moveaxis(spline(HEAD,y),-1,0)
    front = np.sqrt(np.maximum(.001,1-(x/w)**2))
    return d+r*front**.82+front**.59*landmarks(x,y)


def photo_tone(grid,skin,path):
    # The optical references share a straight, centered front. Scale the close-up
    # onto the turnaround's eye, nose, mouth and raised-chin profile landmarks.
    photo = bpy.data.images.load(str(Path(path).resolve()),check_existing=True)
    width,height = photo.size
    pixels = np.empty(width*height*4,'f')
    photo.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height,width,4)
    x,d,y = np.moveaxis(grid,-1,0)
    sx = (646+x*6.88)*width/1254
    sy = np.interp(y,[49,62,74.2,83,100,112.9,129.7,134],
                      [263,355,449,515,640,736,880,924])*height/1254
    sx = np.clip(sx,0,width-1.01)
    sy = np.clip(height-1-sy,0,height-1.01)
    ix,iy = sx.astype(int),sy.astype(int)
    fx,fy = (sx-ix)[...,None],(sy-iy)[...,None]
    rgb = (pixels[iy,ix,:3]*(1-fx)*(1-fy)+pixels[iy,ix+1,:3]*fx*(1-fy)+
           pixels[iy+1,ix,:3]*(1-fx)*fy+pixels[iy+1,ix+1,:3]*fx*fy)
    cheek = pixels[height-int(594*height/1254):height-int(567*height/1254),
                   int(720*width/1254):int(766*width/1254),:3].mean((0,1))
    rgb = np.clip(rgb*(np.asarray(skin.diffuse_color[:3])/cheek)*1.07,0,1)
    u = np.clip(1.16-np.abs(x)/34,0,1)
    front = np.clip((d+1)/19,0,1)
    edge = np.clip((y-49)/12,0,1)*np.clip((133-y)/4,0,1)
    mask = np.minimum(1,2*u)*front*edge
    # The photo gives freckles, brow and makeup. Model the iris and glint
    # separately and suppress the photo's duplicate pupil inside the opening.
    eye = np.exp(-((np.abs(x)-15.2)/8.8)**8-((y-83.25)/3.)**8)
    mouth = np.exp(-(x/11.6)**8-((y-113.1)/3.8)**8)
    mask *= (1-.50*eye)*(1-.84*mouth)
    base = freckles(grid,skin,7933,.23)
    tone = base*(1-mask[...,None])+rgb*mask[...,None]
    smokey = np.exp(-((np.abs(x)-15.8)/9.5)**4-((y-80.5)/4.55)**2)*front
    tone *= (1-.40*smokey[...,None])
    return tone


def eyes(skin):
    waterline = material('Ruby | damp rose tear line','70493d',.36,coat=.12,finish=190)
    makeup = material('Ruby | matte charcoal lash line','1e1015',.72,finish=190)
    fold = material('Ruby | warm socket fold','805040',.69,finish=190)
    white = material('Ruby | ivory sclera','968778',.34,coat=.14,finish=254)
    iris = material('Ruby | amber brown iris','594030',.26,coat=.32,finish=254)
    rim = material('Ruby | limbal ring','362720',.23,coat=.36,finish=254)
    pupil = material('Ruby | dark pupil','18110d',.20,coat=.41,finish=254)
    catch = material('Ruby | pinpoint catchlight','d9c6ac',.25,finish=254)
    u = np.linspace(-1,1,63)
    for side in (-1,1):
        center = 15.17+(side>0)*.16
        span = 8.18
        x = side*(center+span*u)
        centerline = 83.4-.60*u+(side>0)*.06
        taper = np.maximum(0,1-u*u)**.87
        top = centerline-2.52*taper
        bottom = centerline+1.86*taper
        edge_top = face_depth(x,top)+.12
        edge_bottom = face_depth(x,bottom)+.12
        v = np.linspace(0,1,24)[:,None]
        ey = top*(1-v)+bottom*v
        cap = edge_top*(1-v)+edge_bottom*v+1.94*np.sin(np.pi*v)*taper
        cap = np.maximum(cap,face_depth(x,ey)+.16)
        net('Recessed almond sclera',np.stack([x+0*v,cap,ey],-1),white,'head',wrap=False)

        # The dark iris is a shallow cap. The lid crop leaves the upper iris
        # partially covered and the pupils converge a fraction toward camera.
        cx = side*(center-.32)
        cy = 82.92
        radial = np.linspace(.01,1,22)[:,None]
        a = np.arange(84)[None,:]*TAU/84
        ix = cx+3.05*radial*np.cos(a)
        uu = (side*ix-center)/span
        mid = 83.4-.60*uu+(side>0)*.06
        tap = np.maximum(0,1-uu*uu)**.87
        itop,ibottom = mid-2.52*tap,mid+1.86*tap
        iy = np.clip(cy+3.05*radial*np.sin(a),itop+.03,ibottom-.06)
        blend = (iy-itop)/(ibottom-itop)
        d = (1-blend)*face_depth(ix,itop)+blend*face_depth(ix,ibottom)
        d += .18+1.94*np.sin(np.pi*blend)*tap+.16*(1-radial*radial)
        d = np.maximum(d,face_depth(ix,iy)+.24)
        eye = net('Brown iris with radial stroma',np.stack([ix,d,iy],-1),iris,'head',caps=False)
        eye['surfaceProfile']='eye'
        color = np.asarray(iris.diffuse_color[:3])
        mottling = .28*np.sin(a*31+radial*26)+.16*np.cos(a*19-radial*35)
        tone = color*(1+mottling[...,None])
        tone = np.where((radial<.39)[...,None],np.asarray(pupil.diffuse_color[:3]),tone)
        tone = np.where((radial>.88)[...,None],np.asarray(rim.diffuse_color[:3]),tone)
        paint(eye,tone,764 if side<0 else 866,156)
        ball('Soft eye catchlight',(cx-.73,d.max()+.025,cy-.74),(.47,.12,.33),catch,'head',14)
        for k,(label,curve,edge,sign) in enumerate(
            [('Upper',top,edge_top,-1),('Lower',bottom,edge_bottom,1)]
        ):
            t = np.linspace(0,1,8)[:,None]
            ly = curve+sign*t*(1.6 if sign<0 else 1.25)*taper
            ld = face_depth(x,ly)+.20+.61*np.sin(np.pi*t)*taper
            lid=net(label+' curved eyelid',np.stack([x+0*t,ld,ly],-1),skin,'head',wrap=False)
            lid['surfaceProfile']='skin'
            shade=linear(np.array([86,45,40] if sign<0 else [116,66,54])/255)
            pigment=(1-t)**.63*(.38 if sign>0 else .76)*taper
            tone=shade*pigment[...,None]+np.asarray(skin.diffuse_color[:3])*(1-pigment[...,None])
            paint(lid,tone,764 if side<0 else 866,254+24*k,False)
            tube(label+' wet rim',np.stack([x,edge+.17*taper,curve],-1),
                 .075+(.49 if sign<0 else .19)*taper,makeup if sign<0 else waterline,'head',8)
        crease = top-1.49*taper
        tube('Upper lid crease',np.c_[x,face_depth(x,crease)+.18,crease],.065+.17*taper,fold,'head',7)
        for j,k in enumerate(range(17,63,3)):
            p = np.array([x[k],edge_top[k]+.29,top[k]])
            path = guide([p,p+[side*.35,.43,-.38],p+[side*(.7+.027*j),.26,-.78-.035*j]],9)
            tube('Individual upper lash',path,np.linspace(.105,.019,len(path)),makeup,'head',5)
        brow_x = side*np.linspace(7,25.5,42)
        z = (np.abs(brow_x)-7)/18.5
        brow_y = 75.8-2.66*np.sin(np.pi*z)-.50*z+.16*np.sin(z*19)
        brow_depth = face_depth(brow_x,brow_y)
        tube('Tapered natural brow',np.c_[brow_x,brow_depth+.21,brow_y],
             .12+.68*np.sin(np.pi*z)**.71,makeup,'head',10)


def mouth_and_ears(skin,gold):
    crease = material('Ruby | lip closure','59291f',.62,finish=190)
    nostril = material('Ruby | warm nostril interior','613225',.69,finish=190)
    ear = material('Ruby | helix and concha warmth','a0614c',.65,finish=190)
    upper = material('Ruby | muted oxblood upper lip','904537',.56,coat=.017,finish=190)
    lower = material('Ruby | soft brick rose lower lip','a45b4d',.51,coat=.028,finish=190)
    u = np.linspace(-1,1,73)
    x = .46+11.9*u
    width = np.sqrt(np.maximum(0,1-u*u))
    line = 113.0+.27*np.cos(np.pi*u)+.22*u+.42*abs(u)**5
    bow = np.exp(-((abs(u)-.27)/.17)**2)
    for label,sign,mat in [('Upper',-1,upper),('Lower',1,lower)]:
        row = np.linspace(0,1,15)[:,None]
        bend = ((2.57+.85*bow) if sign<0 else 2.97)*(1-u*u)**.91
        y = line+sign*row*bend
        lift = (.73+1.40*np.sin(np.pi*row)**1.12)*(1-row**3)*width
        d = face_depth(x,y)+lift+.035*np.cos(x*7.5)*np.sin(np.pi*row)
        net(label+' modeled vermilion',np.stack([x+0*row,d,y],-1),mat,'head',wrap=False)
    tube('Closed lip line',np.c_[x,face_depth(x,line)+.78*width,line],.032+.21*width,crease,'head',9)
    for side in (-1,1):
        nx,ny = side*4.41,101.45
        ball('Nostril hollow',(nx,face_depth(nx,ny)+.18,ny),(1.53,.31,.57),nostril,'head',18)
        ball('Sculpted pinna',(side*32.0,-5,101.5),(4.5,6.75,11.4),skin,'head',30)
        a = np.linspace(-1.28,4.67,43)
        rim = np.c_[side*(33.9+.76*np.cos(a)-.16*np.sin(a)), -5.2+5*np.cos(a), 101.2+8.6*np.sin(a)]
        tube('Rounded ear helix',rim,.70+.35*np.sin(np.linspace(0,np.pi,len(a))),skin,'head',9)
        ball('Ear concha',(side*35.7,-2.9,102.2),(1.10,3.15,3.85),ear,'head',20)
        ball('Tragus',(side*35.6,.19,102.0),(1.04,1.33,1.84),skin,'head',19)
        a = np.linspace(0,TAU,60)
        hoop = np.c_[side*(37.5+1.85*np.cos(a)+4.6*np.sin(a)),.4+5.0*np.sin(a),122.0-12.2*np.cos(a)]
        tube('Hammered teardrop gold hoop',hoop, .70+.52*(1-np.cos(a)),gold,'head',13)


def build(skin,reference):
    gold = material('Ruby | aged gold earring','d4a557',.30,.85,.18)
    y = np.linspace(HEAD[0][0],HEAD[-1][0],226)[:,None]
    a = np.arange(484)[None,:]*TAU/484
    w,d,r = np.moveaxis(spline(HEAD,y),-1,0)
    x = w*np.sin(a)
    front = np.cos(a)
    dep = np.where(front>=0,face_depth(x,y),d+r*front)
    grid = np.stack([x,dep,y+0*a],-1)
    face = net('Ruby portrait surface',grid,skin,'head')
    face['surfaceProfile']='skin'
    paint(face,photo_tone(grid,skin,reference),16,126)
    eyes(skin)
    mouth_and_ears(skin,gold)
