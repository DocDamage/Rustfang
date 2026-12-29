"""RF011A's mature anatomy, aligned pigment, and gray curls gathered at the nape."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, frame, guide, linear, material, net, paint, spline, surface, tube


SKULL = [
    (45,5,-15,12),(49,21,-14,27),(57,34,-12,39),(70,39,-11,46),
    (82,39,-11,47),(94,37,-12,45),(105,39,-13,46),(116,38,-12,46),
    (128,34.3,-13,44),(138,27.5,-12,42),(145,20,-10,41),(150,11,-9,35),(151.5,2,-11,22),
]
EYE_X = 17.7
EYE_Y = 94.2
CURL_STEPS = 21
CURL_SIDES = 5


def smooth(a,b,x):
    t = np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)


def face_depth(x,y,cosine):
    u = abs(x)
    _, center, radius = np.moveaxis(spline(SKULL,y),-1,0)
    facing = np.maximum(cosine,0)**.79

    def zone(at,high,width,span):
        return facing*np.exp(-((u-at)/width)**2-((y-high)/span)**2)

    d = center+radius*cosine
    d += 3.5*zone(18,84,13,5.2)-4.6*zone(18,94.5,11,5.0)
    d += 2.2*zone(17,100,12,2.9)+5.6*zone(25,106,12,8.7)
    d -= 1.7*zone(23,118,12,7.3)
    d += 8.2*zone(0,99,6.0,13.7)+11.7*zone(0,109,6.6,5.3)
    d += 5.1*zone(7.8,112.0,3.3,4.5)-2.4*zone(5.9,113.3,2.1,1.6)
    d += 2.7*zone(2.4,119,2.0,5.3)
    d -= .97*zone(11+.34*(y-113),121,1.9,12.2)
    d -= .78*zone(18.8+.05*(y-126),129,2.4,8.3)
    center_lip = 127.2-.010*u*u+.31*np.cos(u*.38)
    bow = .65*np.exp(-((u-3.7)/2.2)**2)-.31*np.exp(-(u/1.72)**2)
    lips = facing*np.exp(-(u/17)**7)
    d += 2.3*lips*np.exp(-((y-center_lip+2.35+bow)/2.1)**2)
    d += 3.7*lips*np.exp(-((y-center_lip-1.8)/2.25)**2)
    d -= 1.06*lips*np.exp(-((y-center_lip)/.46)**2)
    d -= 1.87*zone(0,133.7,12.5,2.7)
    d += 5.15*zone(0,142,15.5,6.7)
    d += .52*zone(17,75,15,1.15)+.36*zone(14,70.8,17,1.02)
    return d


def front(x,y):
    width = spline(SKULL,y)[...,0]
    return face_depth(x,y,np.sqrt(1-np.clip(x/width,-.999,.999)**2))


def lids(x):
    t = (np.abs(x)-EYE_X)/10.2
    sweep = np.maximum(0,1-t*t)**.69
    axis = EYE_Y+.26*t
    return axis-2.78*sweep,axis+2.53*sweep


def pigment(image,x,y):
    # Generated source: eyes (550,439)/(796,437), chin at about (676,847).
    u = np.clip(676.5+x/.143,0,image.shape[1]-1.001)
    v = np.clip(438+(y-EYE_Y)/.138,0,image.shape[0]-1.001)
    a,b = u.astype(int),v.astype(int)
    u,v = (u-a)[...,None],(v-b)[...,None]
    color=(image[b,a]*(1-u)+image[b,a+1]*u)*(1-v)+(image[b+1,a]*(1-u)+image[b+1,a+1]*u)*v
    return .88*linear(color)


def build_face(image,skin):
    y = np.linspace(45,151.5,373)[:,None]
    angle = np.arange(452)[None,:]*TAU/452
    co = np.cos(angle)
    x = spline(SKULL,y)[...,0]*np.sin(angle)
    h = y+0*x
    d = face_depth(x,h,co)
    d += .038*np.sin(6.3*h+8.1*x)*np.cos(10.2*x-5.7*h)*smooth(.36,.83,co)
    top,bottom = lids(x)
    gap = (h>top)&(h<bottom)&(co>.48)
    height,width=x.shape
    faces=[]
    for i in range(height-1):
        for j in range(width):
            k=(j+1)%width
            if not (gap[i,j] and gap[i,k] and gap[i+1,j] and gap[i+1,k]):
                faces.append((i*width+j,i*width+k,(i+1)*width+k,(i+1)*width+j))
    faces.extend([tuple(range(width)),tuple(range((height-1)*width,height*width))])
    head=surface('RF011A | skull, eyelids and aged facial planes',np.stack((x,d,h),-1),faces,skin,'head')
    side=np.asarray(skin.diffuse_color[:3])*(.81+.16*co+.052*np.cos(x*.37+h*.19))[...,None]
    photo=pigment(image,x,h)
    blend=smooth(.25,.77,co)*smooth(54,69,h)*smooth(154,149,h)
    paint(head,side+(photo-side)*blend[...,None],8,143)
    head['surfaceProfile']='skin pores'

    eyeball=material('Eye | warm sclera and ink-brown iris','a98972',.28,coat=.18)
    waterline=material('Skin | eyelid waterline','734732',.44)
    lash=material('Brow | dark lashes','3b2420',.72)
    for s in (1,-1):
        t=np.linspace(-1,1,91)[None,:]
        v=np.linspace(0,1,28)[:,None]
        x=s*(EYE_X+10.39*t)
        top,bottom=lids(x)
        y=top+(bottom-top)*v
        x,y=np.broadcast_arrays(x,y)
        convexity=2.0*np.maximum(0,1-t*t)**.57*np.sin(pi*v)**.69
        d=front(x,y)+.36+convexity+.90*np.exp(-((abs(x)-EYE_X)/3.7)**2-((y-EYE_Y)/3.9)**2)
        iris=net('Sclera and iris',np.stack([x,d,y],-1),eyeball,'head',wrap=False)
        paint(iris,pigment(image,x+(-.12 if s==1 else -.34),y+.18),484 if s==1 else 588,143,wrap=False)
        t=np.linspace(-1,1,48)
        x=s*(EYE_X+10.36*t)
        for y,mat,width in zip(lids(x),(lash,waterline),(.25,.17)):
            tube('Eye | lid margin',np.c_[x,front(x,y)+.33,y],.10+width*(1-t*t),mat,'head',sides=7)


def neck_earrings(image,skin):
    rows = [(122,23,-11,24),(135,24,-10,28),(148,26,-8,27),(160,27,-7,28),
            (174,30,-7,31),(187,41,-8,36),(204,59,-10,39),(225,62,-10,40)]
    y = np.linspace(122,225,86)[:,None]
    a = np.arange(139)[None,:]*TAU/139
    w,center,depth = np.moveaxis(spline(rows,y),-1,0)
    co = np.cos(a)
    x = w*np.sin(a)
    front_d = center+depth*co
    h = y+0*x
    muscle = np.exp(-((abs(x)-(.45*(h-141)+6.4))/3.6)**2-((h-167)/22)**2)
    throat = np.exp(-(x/7.2)**2-((h-169)/16.2)**2)
    under_chin = np.exp(-(x/14.5)**2-((h-151)/8.4)**2)
    d = front_d + np.maximum(co,0)**2*(2.32*muscle-1.21*throat+5.3*under_chin)
    neck = net('RF011A | neck and tendons',np.stack((x,d,h),-1),skin,'neck')
    shade = np.asarray(skin.diffuse_color[:3])*(.83+.14*co+.047*np.cos(.22*h+.41*x))[...,None]
    photo = pigment(image,np.clip(x,-24,24),np.clip(h,149,189))
    blend = smooth(.30,.90,co)*smooth(150,158,h)*smooth(191,180,h)
    paint(neck,shade+(photo-shade)*blend[...,None],699,143)
    neck['surfaceProfile']='skin pores'
    ear_shadow = material('Skin | warm auricle hollow','744834',.71)
    gold = material('Metal | brushed gold ear hoops','b08345',.45,.65)
    angle=np.linspace(0,TAU,70)
    for s in (1,-1):
        ball('Ear | pinna',(s*37.1,2.3,113),np.array([5.7,8.4,12.95]),skin,'head',sides=32)
        ball('Ear | concha',(s*39.6,8.2,114.8),np.array([1.90,1.73,4.98]),ear_shadow,'head',sides=23)
        rim=np.linspace(-1.49,1.41,48)
        tube('Ear | contoured helix',np.c_[s*(37.7+3.95*np.cos(rim)),8.2+1.58*np.cos(rim),113+11.2*np.sin(rim)],
             .66+.30*np.cos(rim)**2,skin,'head',sides=8)
        tube('Ear | tragus',guide([(s*38.2,9.75,109.2),(s*39.15,10.2,113.4),(s*38.75,9.5,116.9)],16),
             .65,skin,'head',sides=7)
        ball('Ear | lobe',(s*38.45,7.9,124.8),np.array([3.2,2.8,3.75]),skin,'head',sides=24)
        hoop=np.c_[s*(40.3+3.6*np.cos(angle)),8.4+2.5*np.cos(angle),132.4+7.18*np.sin(angle)]
        tube('Ear | gold hoop',hoop,.84,gold,'head',closed=True,sides=10)


def scalp(y,a):
    width,center,depth = np.moveaxis(spline([
        (51,16,-15,25),(68,38,-13,40),(83,43,-13,45),(104,43,-14,43),
        (125,38,-15,40),(139,30,-15,36),
    ],y),-1,0)
    return np.stack(np.broadcast_arrays(width*np.sin(a),center+depth*np.cos(a),y),-1)


def build_hair():
    rng = np.random.default_rng(11911)
    base = material('Hair | charcoal and gray roots','494344',.88)
    base.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.25
    y = np.linspace(63,139,92)[:,None]
    a = np.linspace(.89,TAU-.89,160)[None,:]
    root = scalp(y,a)
    root[...,2] -= (8.5*np.abs(np.cos(a))+.6)*np.clip((y-83)/55,0,1)
    net('Hair | helmet root line',root,base,'head',wrap=False)
    shades = [material('Hair | shaft '+str(i+1),color,.86) for i,color in enumerate(
              ('302a2a','4d4748','5e5655','716a6a','938c89','b0ada9'))]
    for mat in shades:
        mat.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.31
    bun_center = np.array([0,-39,145.0])
    bun_size = np.array([43,29,29])
    sphere = ball('Hair | gathered gray curl mass',bun_center,bun_size*.91,base,'head',sides=65)
    sphere['surfaceProfile'] = 'coiled hair'
    batches=[[] for _ in shades]

    def curls_at(point,normal,radius):
        along=np.cross(normal,np.eye(3)[np.argmin(abs(normal))])
        along/=np.linalg.norm(along)
        across=np.cross(normal,along)
        t=np.linspace(0,rng.uniform(1.35,2.4)*TAU,CURL_STEPS)
        phase=t+rng.uniform(0,TAU)
        rad=radius*np.linspace(.77,1.14,CURL_STEPS)
        path=point+np.outer(np.linspace(-2,rng.uniform(2.1,7.0),CURL_STEPS),normal)
        path+=np.outer(np.cos(phase)*rad,along)+np.outer(np.sin(phase)*rad,across)
        axis,n=frame(path)
        theta=np.arange(CURL_SIDES)*TAU/CURL_SIDES
        wire=rng.uniform(.30,.66)*(1-.32*np.linspace(0,1,CURL_STEPS)**2)
        coil=path[:,None]+wire[:,None,None]*(np.cos(theta)[None,:,None]*axis[:,None]
                                         +np.sin(theta)[None,:,None]*n[:,None])
        batches[rng.choice(len(shades),p=[.12,.21,.24,.19,.16,.08])].append(coil)

    for _ in range(2050):
        t=rng.uniform(0,TAU)
        z=rng.uniform(-.98,1.0)
        v=np.array([np.sqrt(1-z*z)*np.cos(t),np.sqrt(1-z*z)*np.sin(t),z])
        if v[1]>.25 and abs(v[0])<.61:
            continue
        point=bun_center+v*bun_size*(.93+.045*np.cos(9*t+18*z)+.036*np.sin(11*t-11*z))
        normal=v/bun_size
        normal/=np.linalg.norm(normal)
        curls_at(point,normal,rng.uniform(1.15,3.9))
    for s in (1,-1):
        for j in range(80):
            t=j/79
            a=s*rng.uniform(.87,1.76)
            y=81+52*t+rng.uniform(-2.4,2.4)
            point=scalp(y,a)
            point[1]-=9*np.exp(-((y-114)/17)**2)
            direction=np.array([s*.81,.48,.16])
            curls_at(point,direction/np.linalg.norm(direction),rng.uniform(.95,2.12))
        for i in range(37):
            t=i/36
            a=np.linspace(s*.96,s*2.22,29)
            y=np.linspace(82+14*t,127+13*t,len(a))
            points=scalp(y,a)
            points+=np.c_[s*.7*np.sin(a*19),.4*np.sin(a*16),.9*np.sin(a*28+t*4)]
            tube('Hair | swept gray temple strand',points,.21+.26*np.sin(np.linspace(0,pi,len(a))),
                 shades[i%len(shades)],'head',sides=6)
    for i,(shade,group) in enumerate(zip(shades,batches)):
        shape=np.concatenate(group,axis=0)
        step=CURL_STEPS*CURL_SIDES
        faces=[]
        for start in range(0,len(shape)*CURL_SIDES,step):
            for j in range(CURL_STEPS-1):
                for k in range(CURL_SIDES):
                    a=start+j*CURL_SIDES+k
                    b=start+j*CURL_SIDES+(k+1)%CURL_SIDES
                    faces.append((a,b,b+CURL_SIDES,a+CURL_SIDES))
        surface(f'Hair | intact gray ringlets {i+1}',shape,faces,shade,'head')


def build(folder, skin):
    image=oiio.ImageBuf(str(folder/'portrait-albedo.png')).get_pixels(oiio.FLOAT)[...,:3]
    build_face(image,skin)
    neck_earrings(image,skin)
    build_hair()
