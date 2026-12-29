"""Mile Marker's skull planes, bespoke orbital surfaces, beard and knitted headwear."""
from math import pi

import bpy
import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, guide, linear, material, net, paint, shell, spline, surface, tube

SKULL = [
    (12,2,-5,14), (17,20,-7,33), (27,33,-7,44), (42,37,-8,48),
    (54,37.5,-8,47), (65,37,-8,45), (77,36.1,-8,45.5), (90,35.3,-8,46),
    (101,34.5,-6,43.4), (111,31.9,-2,39), (119,25,3,34),
    (125,17,10,28), (129,6,16,20),
]
EYE_X = 17.8
EYE_Y = 63.4


def smooth(a, b, x):
    value = np.clip((x-a)/(b-a), 0, 1)
    return value*value*(3-2*value)


def planes(x, y, cosine):
    u = np.abs(x)
    facing = np.maximum(cosine, 0)**.74
    _, center, radius = np.moveaxis(spline(SKULL, y), -1, 0)

    def zone(xc, yc, wx, wy):
        return facing*np.exp(-((u-xc)/wx)**2-((y-yc)/wy)**2)

    d = center+radius*cosine
    d += 5.1*zone(17,54,12,6)-4.3*zone(18,63.3,12,5.1)
    d += 6.8*zone(25,75,12,8)+2.4*zone(25,83,8.2,11)
    d -= 1.8*zone(24,96,7.7,8.6)
    d += 2.1*zone(23,110,9.9,10)
    d += 13.6*zone(0,71.4,7.1,13.5)+8.1*zone(0,79.4,6.1,5.4)
    d += 6.4*zone(8.7,81,3.8,4.45)-2.0*zone(7.1,82.6,3.02,1.7)
    d += 2.5*zone(2.2,89.6,2.15,5.1)
    crease = 96.5+.50*np.cos(.28*u)-.0056*u*u
    bow = .74*np.exp(-((u-4.5)/3.1)**2)-.31*np.exp(-(u/1.77)**2)
    d += facing*np.exp(-(u/15.1)**6)*(
        3.15*np.exp(-((y-crease+1.97+bow)/1.57)**2)+2.8*np.exp(-((y-crease-1.69)/1.88)**2))
    d -= 1.22*facing*np.exp(-((y-crease)/.33)**2-(u/15.5)**8)
    d += 4.8*zone(0,110,15,8)
    return d


def front(x, y):
    width = spline(SKULL, y)[...,0]
    co = np.sqrt(1-np.clip(x/width, -.999, .999)**2)
    return planes(x,y,co)


def aperture(x, y):
    dx = (np.abs(x)-EYE_X)/9.8
    arc = np.sqrt(np.maximum(0,1-dx*dx))
    center = EYE_Y+.66*dx
    return (np.abs(dx)<1) & (y>center-2.7*arc) & (y<center+2.0*arc)


def sample(picture, x, y):
    i = np.clip(x, 0, picture.shape[1]-1.001)
    j = np.clip(y, 0, picture.shape[0]-1.001)
    a,b = i.astype(int),j.astype(int)
    u,v = (i-a)[...,None],(j-b)[...,None]
    return (picture[b,a]*(1-u)+picture[b,a+1]*u)*(1-v)+(picture[b+1,a]*(1-u)+picture[b+1,a+1]*u)*v


def complexion(picture, x, y):
    ix = 600+x/.119
    iy = (y-10)/.119
    return sample(picture, ix, iy)


def make_eyes(picture):
    sclera = material('Eye | wet warm sclera', 'ba9b80', .28, coat=.24)
    lid = material('Skin | moist lid margin', '73442e', .42)
    lash = material('Brow | short black lashes', '291a12', .69)
    for side in (1,-1):
        across = np.linspace(-1,1,62)[None,:]
        yy = np.linspace(0,1,26)[:,None]
        x = side*(EYE_X+across*9.93)
        center = EYE_Y+.66*across
        arc = np.sqrt(np.maximum(0,1-across*across))
        y = center+arc*(-2.82+yy*5.0)
        x,y=np.broadcast_arrays(x,y)
        iris_convexity=1.04*np.exp(-((np.abs(x)-EYE_X)/3.47)**2-((y-EYE_Y)/3.9)**2)
        d = front(x,y)+.45+2.45*arc*np.sin(yy*pi)**.58+iris_convexity
        grid = np.stack([x,d,y], -1)
        globe=net('Sclera and shaped iris',grid,sclera,'head',wrap=False)
        color=linear(complexion(picture,x+.17,y-.1))*.64
        paint(globe,color,545 if side==1 else 627,926,wrap=False)
        for top,mat in [(True,lash),(False,lid)]:
            t = np.linspace(-1,1,76)
            x = side*(EYE_X+9.83*t)
            y = EYE_Y+.66*t+np.sqrt(np.maximum(0,1-t*t))*(-2.73 if top else 2.15)
            d = front(x,y)+.39
            tube('Upper eyelid margin' if top else 'Lower eyelid margin', np.c_[x,d,y],
                 .14+(.32 if top else .17)*(1-t*t),mat,'head',sides=8)

        rim = material('Skin | auricle rim', '9e613d', .64) if side==1 else bpy.data.materials['Skin | auricle rim']
        hollow = material('Skin | auricle concha', '5d311e', .71) if side==1 else bpy.data.materials['Skin | auricle concha']
        ball('Ear helix mass',(side*35.9,1.6,77.4),np.array([5.5,9.4,13.5]),rim,'head',sides=52)
        ball('Ear concha',(side*39.15,7.3,77.7),np.array([1.55,3.4,6.8]),hollow,'head',sides=28)
        t = np.linspace(0,TAU,61)
        tube('Ear helix',np.c_[side*(38.1+.63*np.cos(t)),4.3+5.3*np.cos(t),77+11.0*np.sin(t)],
             1.48+.34*np.sin(t)**2,rim,'head',sides=9)
        tube('Ear antihelix',guide([(side*39.3,5.8,85),(side*39.5,7.9,80),(side*40.1,7.4,75),
             (side*39.2,3.5,72),(side*38.8,2.8,70)]),.85,rim,'head')


def beard(rng):
    shades = [material('Hair | beard '+name, color, .75) for name,color in (
        ('graphite','32241e'), ('salt','b5ab9f'), ('pepper','5c5147'), ('silver','d4cfc4'))]
    # Separate whiskers across the cheek edges, moustache and the jaw envelope.
    paths = [[] for _ in shades]
    for _ in range(10200):
        x,y=rng.uniform(-37,37),rng.uniform(84,128)
        u=abs(x)
        jaw = y>103+.014*(u-4)**2-.65*u and y<128-.014*u*u
        stache = abs(y-(88+.030*(u+1)**2))<2.9 and 1.0<u<19
        patch = 100<y<106 and u<7.6
        if not (jaw or stache or patch) or u>spline(SKULL,y)[0]*.985:
            continue
        d=front(x,y)
        gray=(.28+.009*(y-100)) if jaw else .13
        pick=rng.choice(4,p=[1-gray-.20,gray*.78,.20,gray*.22])
        length = rng.uniform(.8,2.5)*(1.15 if jaw else .72)
        direction = -np.sign(x)*length*(.54 if jaw else -.53)
        paths[pick].append([(x,d-.30,y),
                            (x+direction*.36,d+.62,y+.49*length),
                            (x+direction,d+rng.uniform(.52,1.46),y+.83*length)])
    for index, (mat, hairs) in enumerate(zip(shades,paths)):
        vertices, faces = [],[]
        for hair in hairs:
            start=len(vertices)
            x,d,y=np.array(hair).T
            thickness=rng.uniform(.055,.105)
            for k in range(3):
                w=thickness*(1-.37*k)
                vertices.extend([(x[k]-w,d[k],y[k]),(x[k]+w,d[k],y[k]),
                                 (x[k],d[k]+w,y[k]+.06)])
            faces.extend(tuple(start+3*k+m for k,m in corners)
                         for corners in [((0,0),(0,1),(1,1),(1,0)),
                                         ((0,1),(0,2),(1,2),(1,1)),
                                         ((0,2),(0,0),(1,0),(1,2)),
                                         ((1,0),(1,1),(2,1),(2,0)),
                                         ((1,1),(1,2),(2,2),(2,1)),
                                         ((1,2),(1,0),(2,0),(2,2))])
        surface('Whiskers '+str(index),vertices,faces,mat,'head')


def spectacles(gold):
    bridge = material('Metal | sunglass antique fittings', 'ad763b', .28,.69,.18)
    rim = material('Metal | gilt navigator eyewear', 'cb9f58', .31,.72,.14)
    tint = material('Lenses | amber acetate', 'ca8352', .14,.0,.25)
    bsdf=tint.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Alpha'].default_value=.105
    bsdf.inputs['Transmission Weight'].default_value=.24
    tint.surface_render_method='DITHERED'
    t = np.linspace(0,TAU,108)
    for s in (1,-1):
        dx = 12.7*np.sign(np.cos(t))*abs(np.cos(t))**.68
        y = 62.5+6.9*np.sign(np.sin(t))*abs(np.sin(t))**.8 + .045*dx
        x = s*(16.9+dx)
        d = 48.0-.011*(x*x)
        points=np.c_[x,d,y]
        tube('Gilt navigator lens rim',points,.90,rim,'head',sides=10,closed=True)
        obj=surface('Amber lens',points, [tuple(range(len(points)))], tint,'head')
        obj['studioOnly']=True
        tube('Folding navigator temple',guide([(s*28,39,59),(s*36,33,60),(s*40.1,20,61),
             (s*41.7,5,64),(s*40.3,-2,72)]),.88,bridge,'head',sides=9)
        ball('Temple hinge',(s*30,38,60),np.array([1.5,1.8,1.6]),gold,'head')
    tube('Upper navigator bridge', guide([(-6.4,47.5,56),(-3.0,48.7,55.45),(0,49,55.3),
         (3,48.7,55.45),(6.4,47.5,56)]),.81,bridge,'head',sides=10)
    tube('Lower navigator bridge',guide([(-4.6,48,61),(-2,48.8,59.4),(2,48.8,59.4),
         (4.6,48,61)]),.78,rim,'head',sides=10)


def build(skin, gold, folder):
    rng = np.random.default_rng(91016)
    picture = oiio.ImageBuf(str(folder/'portrait-albedo.png')).get_pixels(oiio.FLOAT)[...,:3]
    y = np.linspace(12,129,420)[:,None]
    angle = np.arange(516)[None,:]*TAU/516
    cosine = np.cos(angle)
    x = spline(SKULL,y)[...,0]*np.sin(angle)
    yr=y+0*x
    d = planes(x,yr,cosine)+.037*np.cos(7*x+11*yr)*np.sin(6*yr)
    covered=smooth(43,21,yr)*smooth(-.20,-.86,cosine)
    x*=1-.10*covered
    d+=8.5*covered
    open_eye=aperture(x,yr)&(cosine>.5)
    width = x.shape[1]
    height = x.shape[0]
    faces = []
    for i in range(height-1):
        for j in range(width):
            k = (j+1)%width
            if not (open_eye[i,j] and open_eye[i,k] and open_eye[i+1,j] and open_eye[i+1,k]):
                faces.append((i*width+j,i*width+k,(i+1)*width+k,(i+1)*width+j))
    faces.extend([tuple(range(width)),tuple(range((height-1)*width,height*width))])
    face = surface('Mile Marker face',np.stack((x,d,yr),-1),faces,skin,'head')
    base = np.asarray(skin.diffuse_color[:3])
    side = base*(.86+.12*np.cos(angle)+rng.normal(0,.021,x.shape))[...,None]
    stubble = smooth(88,105,yr)*smooth(.18,.65,cosine)
    side = side*(1-stubble[...,None]*.43)
    photo = .80*linear(np.power(complexion(picture,x,yr),1.04))
    mix = smooth(.16,.73,cosine)*smooth(22,51,yr)*smooth(130,119,yr)
    color = (1-mix[...,None])*side+mix[...,None]*photo
    paint(face,color,8,176)
    face['surfaceProfile']='skin pores'
    make_eyes(picture)
    beard(rng)
    spectacles(gold)
    neck_rows=[(102,0,-7,28,32),(123,0,-9,27,33),(139,0,-9,30,35),
               (155,0,-9,35,39),(175,0,-8,45,46),(196,0,-8,70,52)]
    y=np.linspace(102,196,82)[:,None]
    a=np.arange(256)[None,:]*TAU/256
    width=spline(neck_rows,y)[...,2]
    co=np.cos(a)
    x=width*np.sin(a)
    _,center,width,depth=np.moveaxis(spline(neck_rows,y),-1,0)
    d=center+depth*co
    d+=np.maximum(co,0)**1.1*(1.7*np.exp(-(x/5)**2-((y-140)/7.2)**2)
      +1.9*np.exp(-((np.abs(x)-(.38*(y-120)+5.4))/3.6)**2-((y-145)/23)**2))
    neck=net('Mile Marker throat',np.stack([x,d,y+0*x],-1),skin,'neck')
    throat=linear(complexion(picture,np.clip(x,-26,26),np.clip(y+2,125,150)))*.75
    photo_alpha=smooth(.15,.85,co)*smooth(112,133,y)*smooth(160,149,y)
    pigment=(.86+.117*co+np.sin(.3*y+6*x)*.027+rng.normal(0,.028,x.shape))[...,None]*base
    paint(neck,pigment*(1-photo_alpha[...,None])+throat*photo_alpha[...,None],8,926)
    neck['Anatomy'] = 'Mandible to clavicles with separate head and spine weights'
