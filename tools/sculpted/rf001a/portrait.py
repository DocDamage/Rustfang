"""RF001A's individually sculpted orbital planes, short ringlets and gold hoops."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, frame, guide, linear, material, net, paint, section, spline, surface, tube


PROFILE=[(34,1.5,-10,10),(40,18.5,-10,24),(51,29,-9.8,37),(65,32.9,-9.4,43),
         (80,34,-8.8,43.3),(91,34.2,-8.4,43.7),(102,33.8,-7.6,42),(113,30.3,-6.0,39),
         (122,27.4,-2.2,36),(129,20.2,4.2,31.8),(133,13.6,7.8,26.4),(135.5,2.1,11,17.8)]
EYE_X=13.46
EYE_Y=89.09


def smooth(a,b,value):
    t=np.clip((value-a)/(b-a),0,1)
    return t*t*(3-2*t)


def read(path):
    image=oiio.ImageBuf(str(path))
    assert image.read(),image.geterror()
    return image.get_pixels(oiio.FLOAT)[...,:3]


def texture(image,x,y):
    x=np.clip(681+x/.115,0,image.shape[1]-1.001)
    y=np.clip((y-31.3)/.115,0,image.shape[0]-1.001)
    i=x.astype(int); j=y.astype(int)
    u=(x-i)[...,None]; v=(y-j)[...,None]
    return linear((image[j,i]*(1-u)+image[j,i+1]*u)*(1-v)+(image[j+1,i]*(1-u)+image[j+1,i+1]*u)*v)


def depth(x,y,cosine):
    _,center,radius=np.moveaxis(spline(PROFILE,y),-1,0)
    facing=np.maximum(cosine,0)**.68
    u=abs(x)

    def swell(cx,cy,rx,ry):
        return facing*np.exp(-((u-cx)/rx)**2-((y-cy)/ry)**2)

    d=center+radius*cosine
    d+=2.3*swell(13.5,83.8,10,4.9)-3.75*swell(13.2,89.2,9.1,4.1)
    d+=7.5*swell(22.9,101.5,9.7,9.3)+2.6*swell(19.0,106.3,8.1,7.7)
    d-=2.4*swell(27,116.7,7.1,7.9)
    d+=7.2*swell(0,98.8,6.29,12.5)+4.76*swell(0,101.7,7.42,6.4)
    d+=4.41*swell(6.4,103.7,3.72,3.58)-1.75*swell(4.5,104.8,2.19,1.29)
    d+=1.77*swell(2.74,109.9,2.05,3.68)+4.03*swell(0,113.9,13.1,4.98)
    seam=115.5-.37*np.cos(.268*u)-.0059*u*u
    bow=.87*np.exp(-((u-3.5)/2.51)**2)-.57*np.exp(-(u/1.72)**2)
    d+=facing*np.exp(-(u/11.8)**6)*(2.95*np.exp(-((y-seam+1.84+bow)/1.42)**2)
                                  +3.63*np.exp(-((y-seam-2.32)/1.55)**2)
                                  -1.14*np.exp(-((y-seam)/.36)**2))
    d-=1.38*swell(0,121,10.3,2.32)
    d+=4.35*swell(0,127.3,13.8,5.95)+1.26*swell(20,124.8,7.2,5.6)
    return d


def front(x,y):
    width=spline(PROFILE,y)[...,0]
    return depth(x,y,np.sqrt(1-np.clip(x/width,-.997,.997)**2))


def lids(t):
    arc=np.sqrt(np.maximum(0,1-t*t))
    center=EYE_Y-.64*t+.20*t*t
    return center-3.21*arc,center+2.63*arc


def skin_sculpt(skin,image,rng):
    height=np.linspace(PROFILE[0][0],PROFILE[-1][0],350)[:,None]
    a=np.arange(458)[None,:]*TAU/458
    x=spline(PROFILE,height)[...,0]*np.sin(a)
    y=height+np.zeros_like(x)
    c=np.cos(a)
    d=depth(x,y,c)+.041*np.cos(7.6*x+10.6*y)*np.sin(4.1*y)
    t=(abs(x)-EYE_X)/7.87
    lo,hi=lids(t)
    holes=(abs(t)<1)&(y>lo)&(y<hi)&(c>.47)
    h,w=x.shape
    faces=[]
    for i in range(h-1):
        for j in range(w):
            k=(j+1)%w
            if not (holes[i,j] and holes[i,k] and holes[i+1,j] and holes[i+1,k]):
                faces.append((i*w+j,i*w+k,(i+1)*w+k,(i+1)*w+j))
    faces.extend([tuple(range(w)),tuple(range((h-1)*w,h*w))])
    sculpt=surface('RF001A | forehead, orbital mask and mandible sculpt',np.stack([x,d,y],-1),faces,skin,'head')
    natural=np.array(skin.diffuse_color[:3])
    bare=natural*(.93+.057*c+.031*np.cos(.24*x+.31*y)+rng.normal(0,.023,x.shape))[...,None]
    y_anchor=[60,68,73,77,81,87,95,104,113,125,135.5]
    left_limit=np.interp(y,y_anchor,[7,9,12.4,15.8,18.4,24.9,25.8,24.7,23.1,20.6,15.5])
    right_limit=np.interp(y,y_anchor,[12.4,15.1,16.9,19.5,21.8,25.3,25.8,24.7,23.1,20.6,15.5])
    safe_x=np.where(x<0,left_limit,right_limit)
    projection=texture(image,np.clip(x,-safe_x,safe_x),y)
    edge_fade=smooth(safe_x+4.7,safe_x-3.4,abs(x))
    weight=(smooth(.09,.74,c)*smooth(59,78,y)*smooth(136,130,y)*edge_fade)[...,None]
    paint(sculpt,bare*(1-weight)+projection*1.06*weight,8,170)
    sculpt['surfaceProfile']='skin pores'
    brown=material('Eye | warm sclera, cornea and brown iris','b29a89',.26,coat=.25)
    dark=material('Brow | deep chestnut lash bed','352118',.72)
    wet=material('Skin | softer lower waterline','94634e',.59,coat=.042)
    ear=material('Skin | warm auricle','ab7150',.62)
    concha=material('Skin | inner ear concha','794d35',.68)
    gold=material('Metal | polished brass hoops','d2a653',.31,.76,.046)
    coil=material('Metal | warm hoop closure','9e7130',.38,.71)
    for i,s in enumerate((1,-1)):
        t=np.linspace(-1,1,75)[None,:]
        f=np.linspace(0,1,42)[:,None]
        lo,hi=lids(t)
        yy=lo+(hi-lo)*f
        xx=s*(EYE_X+8.03*t)+0*yy
        dd=front(xx,yy)+.38+1.88*np.sin(pi*f)*np.sqrt(1-t*t)
        dd+=.60*np.exp(-((abs(xx)-EYE_X)/3.08)**2-((yy-EYE_Y)/3.54)**2)
        obj=net('Eye | convex brown globe and moist limbus',np.stack([xx,dd,yy],-1),brown,'head',wrap=False)
        paint(obj,texture(image,xx,yy)*1.03,789+i*87,173,wrap=False)
        for edge,mat,r in ((lo,dark,.15),(hi,wet,.085)):
            x0=xx[0]; y0=edge[0]
            tube('Eye | sculpted lid and waterline',np.c_[x0,front(x0,y0)+.34,y0],.077+r*(1-t.ravel()**2),mat,'head',sides=8)
        ball('Ear | helix and attached lobe',(s*34,2.8,105.6),np.array([4.6,6.5,10.7]),ear,'head',sides=43)
        ball('Ear | concha cavity',(s*35.6,7.6,105.6),np.array([2.49,1.82,5.42]),concha,'head',sides=27)
        t=np.linspace(0,TAU,66)
        tube('Ear | upper helix to lobe',np.c_[s*(35.25+2.61*np.cos(t)),5.6+2.29*np.cos(t),105.7+9.23*np.sin(t)],
             .67+.29*np.sin(t)**2,ear,'head',sides=8,closed=True)
        tube('Ear | folded antihelix',guide([(s*34.8,8.6,111),(s*36.3,8.9,107),
             (s*35.8,8.75,103),(s*36.6,7.8,100)]),.63,ear,'head',sides=7)
        ball('Ear | tragus shielding auditory opening',(s*33.65,8.6,106.2),np.array([1.22,.68,2.21]),ear,'head',sides=22)
        t=np.linspace(-pi/2,3*pi/2,105)
        x=s*(36.3+2.70*np.cos(t)+.97*np.sin(t))
        z=8.0+4.19*np.cos(t)
        y=119.9+5.8*np.sin(t)
        tube('Hoops | continuous rolled gold tube',np.c_[x,z,y],.66,gold,'head',sides=9,closed=True)
        ball('Hoops | piercing closure',(s*36.1,5.1,114.2),np.array([1.0,.64,.93]),coil,'head',sides=16)

    rows=[(122,0,-8.5,24,26),(134,0,-8.3,23,26),(148,0,-8,24,29.8),
          (162,0,-8,29.3,33.6),(176,0,-8,42,42.0),(190,0,-8,51,44.1),(200,0,-7,65,48)]
    h=np.linspace(122,200,108)[:,None]
    a=np.arange(228)[None,:]*TAU/228
    q=section(rows,h,a,.93)
    x,d,y=np.moveaxis(q,-1,0)
    fm=np.maximum(np.cos(a),0)
    d+=fm*(1.80*np.exp(-(x/4.6)**2-((y-148)/8.2)**2)+2.6*np.exp(-((abs(x)-(.49*(y-130)+5.1))/4.4)**2-((y-150)/17)**2))
    d-=8.3*fm*smooth(166,184,y)
    neck=net('RF001A | neck and sternocleidomastoid',q,skin,'neck')
    bare=(.93+.064*fm+rng.normal(0,.024,x.shape))[...,None]*natural
    m=(smooth(.15,.79,fm)*smooth(132,141,y)*smooth(169,157,y)*smooth(27,21,abs(x)))[...,None]
    paint(neck,bare*(1-m)+texture(image,x,np.minimum(y,161))*1.08*m,488,170)
    neck['surfaceProfile']='skin pores'


def crop(rng):
    shades=[material('Hair | short ringlet '+n,c,.76) for n,c in (
        ('root','211815'),('black-brown','2c201b'),('natural brown','352820'),
        ('soft chestnut','49352a'),('edge highlight','5d4637'))]
    for mat in shades:
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.19

    def follows_scalp(x,z,y,a,extra):
        width=spline(PROFILE,np.clip(y,34,135.5))[...,0]
        c=np.cos(a)
        side=np.sin(a)
        covered=smooth(33,44,y)*smooth(99,87,y)*smooth(.48,.82,abs(side))
        beyond=(width+extra+1.48)*abs(side)
        x+=np.sign(side)*np.maximum(0,beyond-abs(x))*covered
        ratio=np.clip(x/width,-.994,.994)
        near=(abs(x)<width+1.8)&(y>35)&(y<91)
        toward=depth(x,np.clip(y,34,135.5),np.sign(c)*np.sqrt(1-ratio*ratio))
        z=np.where(near&(c>0),np.maximum(z,toward+extra),z)
        z=np.where(near&(c<0),np.minimum(z,toward-extra),z)
        return x,z

    def curl_height(u,t):
        side=abs(np.sin(t))
        return (26+76*u+12.2*np.maximum(0,-np.cos(t))*u**2-39.1*np.maximum(0,np.cos(t))*u**2
                -12.1*side*u**4+3.8*np.maximum(0,-np.sin(t))*u**2)
    t=np.arange(188)[None,:]*TAU/188
    u=np.linspace(0,1,116)[:,None]
    r=np.sin(pi*.69*u)**.83
    y=curl_height(u,t)
    y+=2.35*np.sin(12.8*t+4.1*u)*u+1.09*np.cos(29.8*t-3.4*u)*u
    x=-3.9+(43.2+.87*np.sin(22.4*t+8*u))*r*np.sin(t)-5.5*np.maximum(-np.sin(t),0)*u
    z=-9+(51.8+.79*np.cos(18.8*t+7.3*u))*r*np.cos(t)
    y=np.maximum(26,y)
    x,z=follows_scalp(x,z,y,t,3.52)
    backing=np.stack([x+0*y,z+0*y,y],-1)
    net('Hair | short cropped crown to nape backing',backing,shades[0],'head',caps=False)

    def ringlet(angle,latitude,i):
        t=np.linspace(0,1,37)
        drag=(4.0+3.0*rng.random())*(1+.23*max(0,-np.sin(angle)))
        wave=TAU*(.86+rng.random()*.55)*t+angle*.87
        bend=(.075+.074*rng.random())*np.sin(wave)*np.sin(pi*t)**.65
        a=angle+bend
        b=np.clip(latitude+.154*(t-.27)+.067*np.cos(wave)*np.sin(pi*t),.015,1.018)
        rr=np.sin(pi*.69*b)**.83
        pos=np.stack([-3.9+43.2*rr*np.sin(a)-5.5*np.maximum(-np.sin(a),0)*b,
                      -9+51.8*rr*np.cos(a),curl_height(b,a)],-1)
        pos[:,0]+=np.sin(a)*drag*np.sin(pi*t)**.77
        pos[:,1]+=np.cos(a)*drag*np.sin(pi*t)**.77
        pos[:,2]-=drag*np.maximum(0,1-b)*np.sin(pi*t)**.87
        crown_floor=26.0+15.4*((pos[:,0]+5.0)/38)**2+9.7*((pos[:,1]+11)/44)**2
        pos[:,2]=np.maximum(crown_floor+.18,pos[:,2])
        pos[:,0],pos[:,1]=follows_scalp(pos[:,0],pos[:,1],pos[:,2],a,3.76)
        radius=.065+(.58+.56*rng.random())*np.sin(pi*t)**.61
        radius=np.minimum(radius,pos[:,2]-crown_floor+.04)
        return pos,radius

    fibers=[[] for _ in shades]
    for i,(latitude,count) in enumerate(((.040,13),(.14,21),(.25,29),(.35,31),(.45,36),(.55,42),(.67,45),(.78,48),(.90,50))):
        for j in range(count):
            a=TAU*(j+.5*(i%2))/count+rng.uniform(-.051,.051)
            b=latitude+rng.uniform(-.058,.054)
            points,radius=ringlet(a,b,i)
            pick=rng.choice(4,p=[.12,.42,.36,.10])
            tube('Hair crop | corkscrew lock',points,radius,shades[pick],'head',sides=8,twist=TAU*1.7,ridge=.30)
            for k in range(8):
                rotation=TAU*k/8+.16*j
                offset=np.array([np.sin(a+rotation),np.cos(a+rotation),-.22*np.cos(rotation)])
                fiber=points[3:-3]+(radius[3:-3]*.97+.075)[:,None]*offset
                fiber[:,2]=np.maximum(fiber[:,2],26.23)
                fibers[min(4,pick+1+k//4)].append(fiber[::2])
    for i in range(22):
        t=np.linspace(0,1,46)
        a=np.linspace(-.91,.45,22)[i]
        x0=-3.4+35.6*np.sin(a)
        sweep=(3.6+3.2*abs(a))*np.sin(t*pi)
        x=x0+.7*sweep+3.25*np.sin(TAU*t+a)*t
        y=53+9.1*max(0,-a)+6.4*t+1.7*np.cos(TAU*t+a)+rng.uniform(-2.1,2.1)
        z=front(x,y)+1.5+2.39*np.sin(pi*t)
        tube('Hair crop | swept front ringlet',np.c_[x,z,y],.07+1.26*np.sin(pi*t)**.61,
             shades[i%3+1],'head',sides=8,twist=TAU,ridge=.32)
        for j in range(9):
            d=(j-4)/4
            fibers[min(4,i%3+1+j//5)].append(np.c_[x+d*.95,z+1.11*np.sin(t*pi),y+d*.6][2:-2:2])
    theta=np.arange(4)[None,:]*TAU/4
    for color,strands in enumerate(fibers):
        if not strands:
            continue
        vertices=[]; faces=[]
        for strand in strands:
            along,normal=frame(strand)
            taper=.078*(1-.70*np.linspace(0,1,len(strand)))[:,None,None]
            q=strand[:,None]+taper*(along[:,None]*np.cos(theta)[:,:,None]+normal[:,None]*np.sin(theta)[:,:,None])
            base=len(vertices)
            vertices.extend(q.reshape(-1,3))
            for row in range(len(strand)-1):
                for j in range(4):
                    k=(j+1)%4
                    at=base+row*4
                    faces.append((at+j,at+k,at+k+4,at+j+4))
        surface('Hair crop | grouped individually tapered fibers '+str(color),vertices,faces,shades[color],'head')


def build(skin,path):
    rng=np.random.default_rng(100187)
    skin_sculpt(skin,read(path),rng)
    crop(rng)
    import bpy
    for obj in bpy.context.scene.objects:
        if obj.get('part')=='head':
            for vertex in obj.data.vertices:
                vertex.co.x*=1.073
                vertex.co.y*=1.052
