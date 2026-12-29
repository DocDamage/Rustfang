"""Gino Gristle's photographed boar anatomy and relative facial shapes."""
import numpy as np

from kit import Grid, orient, smooth
from .pigment import blend
from .sal import fade, g

# Scalp radius, profile bridge and back of the neck from the corresponding reference rows.
OUTLINE = [
    (12, 0, 1215, 1215), (34, 102, 1074, 1362), (68, 157, 993, 1431),
    (109, 181, 966, 1460), (161, 195, 946, 1472), (224, 209, 937, 1495),
    (281, 221, 921, 1517), (332, 229, 917, 1522), (374, 229, 927, 1525),
    (412, 237, 915, 1523), (454, 250, 880, 1509), (491, 258, 870, 1493),
    (532, 263, 861, 1478), (567, 263, 853, 1453), (602, 258, 853, 1420),
    (639, 246, 840, 1387), (676, 228, 828, 1335), (708, 196, 827, 1279),
    (738, 154, 842, 1203), (759, 104, 860, 1140), (775, 53, 875, 1042), (783, 0, 924, 924),
]
X, Y, Z = .00050, .000462, .000414


def space(x,y,d):
    return np.stack(np.broadcast_arrays(x*X,1.806+(368-y)*Y,(1214-d)*Z),-1)


def profile(y):
    rows=np.array(OUTLINE,float)
    h=rows[:,0]
    i=np.clip(np.searchsorted(h,y)-1,0,len(h)-2)
    span=h[i+1]-h[i]
    t=np.clip((y-h[i])/span,0,1)
    for p in rows.T[1:]:
        m=np.gradient(p,h)
        yield p[i]+(p[i+1]-p[i])*smooth(t)+span*t*(1-t)*(m[i]*(1-t)-m[i+1]*t)


def lips(x):
    # The uneven grin curls around the fang pockets.
    stops=[-158,-124,-99,-72,-38,0,34,65,97,125,157]
    upper=np.interp(x,stops,[550,562,574,578,578,580,579,577,572,560,549])
    lower=upper+np.interp(x,stops,[0,1,9,17,21,21,20,17,8,3,0])
    return upper,lower


def lids(x):
    t=np.clip((abs(x)-47)/111,0,1)
    arch=np.sin(t*np.pi)**.78
    centre=366-8*t+3*g(x+90,40)
    return centre-14*arch,centre+9*arch


def muzzle_relief(x,y):
    u=abs(x)
    nose=40*g(x-7,81)*g(y-464,79)+46*g(x-9,94)*g(y-510,53)
    nose+=19*g(u-79,34)*g(y-531,31)-10*g(u-116,16)*g(y-566,19)
    high,low=lids(x)
    eyes=28*g(u-104,84)*g(y-316+.15*(u-87),25)-34*g(u-96,59)*g(y-367,27)
    eyes+=17*g(u-93,51)*g(y-366,15)+7*g(y-high+4,5)*g(u-98,48)+9*g(y-low-8,7)*g(u-103,54)
    eyes-=7*g(y-389-.002*(u-99)**2,6)*g(u-106,68)
    cheek=36*g(u-154,75)*g(y-446,57)+16*g(u-205,46)*g(y-511,77)
    cheek+=14*g(u-160,74)*g(y-605,72)-9*g(u-118,20)*g(y-560,34)
    t,b=lips(x)
    mouth=22*g(x-10,103)*g(y-573,42)+7*g(y-t+8,7)*g(x,94)+15*g(y-b-10,10)*g(x,89)
    mouth-=10*g(x-5,88)*g(y-643,15)
    return nose+eyes+cheek+mouth+14*g(x,122)*g(y-707,31)


def head():
    arcs=np.r_[np.linspace(-np.pi,-1.31,30,endpoint=False),np.linspace(-1.31,1.31,153),
               np.linspace(1.31,np.pi,31)[1:]]
    rows=np.r_[np.linspace(12,291,27),np.linspace(295,332,13),np.linspace(334,400,25),
               np.linspace(401,535,27),np.linspace(536,563,15),np.arange(564,602,1.5),
               np.linspace(602,644,18)[1:],np.linspace(646,772,29),779,783]
    a,v=np.meshgrid(arcs,rows)
    s,c=np.sin(a),np.cos(a)
    front=fade(c,.11,.74)
    w,_,_=profile(v)
    top,base=lips(226*s)
    along=np.clip((v-580)/21,0,1)
    y=v+front*fade(v,514,575)*fade(v,661,604)*((top-580)*(1-along)+(base-601)*along)
    w,lo,hi=profile(y)
    x=w*s+3*front*g(y-720,60)
    d=(lo+hi-(hi-lo)*c)*.5-front*muzzle_relief(x,y)
    # Recess behind the gums and let the lower lip follow the jaw in a shout.
    t,b=lips(x)
    oral=fade(abs(x),144,80)*front
    open_mouth=fade(y-t,-.8,4)*fade(y-b,.9,-3.1)*oral
    d+=56*open_mouth
    h=y-97*(1-fade(c,-.24,.85))*fade(v,499,711)*fade(v,783,728)
    jaw=(fade(y,538,697)*(1-oral)+fade(v,582,597)*oral)*fade(d,1335,1126)

    def bones(_, __):
        return {'face':1-jaw,'jaw':jaw}

    grid=Grid('head',space(x,h,d),wrap=True,section='face',bones=bones,crease=161,
              attrs=dict(x=x,y=h,d=d,c=c,mouth=open_mouth))
    high,low=lids(x)
    area=fade(abs(x),34,57)*fade(abs(x),173,146)*front
    blink=(low-high-2-np.clip(y-high,0,low-high))*area*fade(y,314,349)*fade(y,421,383)
    brow=g(abs(x)-102,89)*g(y-319+.13*(abs(x)-98),33)*front

    def move(name,dy,dx=0,dz=0):
        grid.morph(name,np.stack(np.broadcast_arrays(dx*X,-dy*Y,dz*Z),-1))
    move('Blink',blink,dz=-.11*blink)
    move('Look',0,11*area*g(y-367,18))
    move('Focus',.47*blink+15*brow,-np.sign(x)*7*brow,2.5*brow)
    move('Surprise',-.51*blink-23*brow,np.sign(x)*4*brow)
    move('Shout',(8*along-4)*oral*g(v-596,44),.054*x*oral*g(v-590,53))
    return orient(grid)


def face_paint(ref,t):
    x,y,d,c,mouth=[t.get(a) for a in ('x','y','d','c','mouth')]
    u=abs(x)
    forward=ref(386+x,np.clip(y,32,770))
    profile=ref(np.clip(d,783,1500),np.clip(y,55,774))
    # The tusks and ears have their own surfaces. Fill the patches hidden behind their roots from the next cheek.
    patch=ref(386+np.sign(x)*(104+.5*(u-110)),np.clip(y+138,584,751))
    tusk_mask=fade(u,79,106)*fade(u,227,178)*fade(y,443,477)*fade(y,655,604)
    forward=blend(forward,patch,tusk_mask)
    clean=ref(1036+.35*(d-963),np.clip(y,431,741))
    tusk_profile=fade(d,822,886)*fade(d,1064,982)*fade(y,448,477)*fade(y,650,600)
    profile=blend(profile,clean,tusk_profile)
    hair=ref(1404+65*np.sin(d*.008+y*.013),np.clip(y*.83+28,61,624))
    profile=blend(profile,hair,fade(d,1164,1258)*fade(y,409,324))
    profile=blend(profile,hair,fade(d,1202,1386)*fade(y,689,538))
    profile=blend(profile,hair,fade(d,1399,1482))
    c0=blend(profile,forward,fade(c,.28,.76))
    c0=blend(c0,hair,fade(y,75,12)*fade(c,.91,.05))
    eye=g(u-98,42)*g(y-364,12)*fade(c,.63,.86)
    c0+=eye[...,None]*(.011+.37*c0)
    glint=g(abs(x-2)-99,2.4)*g(y-361,2)*fade(c,.68,.83)
    c0+=glint[...,None]*.21
    dark=np.array([.016,.003,.006])+np.array([.035,.006,.008])*g(x,87)[...,None]*fade(y,580,601)[...,None]
    return blend(c0,dark,fade(mouth,.025,.57))


def snout():
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,85),np.r_[np.linspace(0,1,28),1.05,1.08,1.04])
    s,c=np.sin(a),np.cos(a)
    x=9+100*s*r*(1-.095*c)
    y=500+67*c*r*(1-.087*s*s)-8*s*r
    a1=g(x+38,17)*g(y-504,20)
    a2=g(x-54,18.5)*g(y-498,23)
    holes=np.maximum(a1,a2)
    rim=6*g(r-.92,.15)
    d=785+47*r**3-7*g(x-8,45)*g(y-541,24)+46*holes+rim
    pad=Grid('snout',space(x,y,d),wrap=True,section='face',bones='face',crease=139,
             attrs=dict(x=x,y=y,holes=holes,r=r))
    pull=(1-r.clip(0,1))*.67+.31*fade(r,.95,.31)
    pad.morph('Shout',Y*np.stack(np.broadcast_arrays(2*s*pull,5*pull,-1*pull),-1))
    pad.morph('Focus',Y*np.stack(np.broadcast_arrays(-2*s*pull,2*pull,3*pull),-1))
    return orient(pad)


def snout_paint(ref,t):
    x,y,holes,r=[t.get(a) for a in ('x','y','holes','r')]
    front=ref(392+x*.92,y)
    return blend(front,np.array([.027,.006,.009]),fade(holes,.49,.94)*fade(r,1.,.63))


def ear(q):
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,63),np.linspace(0,1,38))
    t=np.minimum(1.24*r,1)
    u,v=np.sin(a)*t,np.cos(a)*t
    flare=g(u-.48,.47)*g(v+.77,.28)
    x=251+51*u-48*v+63*flare+q*6*v
    h=252+108*v-37*flare
    d=1276+53*u-75*v+49*flare+36*g(t-.38,.39)-16*g(t-.87,.14)
    fold=fade(r,.81,1)
    x+=(207+17*v-x)*fold
    h+=(276+24*v-h)*fold
    d+=(1296+34*u-d)*fold
    return orient(Grid('ear '+str(q),space(q*x,h,d),wrap=True,section='face',bones='face',
                       crease=150,attrs=dict(x=x,y=h,d=d)))


def ear_paint(q):
    def paint(ref,t):
        x,y,d=[t.get(a) for a in ('x','y','d')]
        side=ref(np.clip(1257+.69*(d-1248),1208,1368),np.clip(127+.89*(y-119),118,351))
        front=ref(np.clip(384+q*(228+.93*(x-228)),30,721),np.clip(137+.83*(y-120),133,346))
        return blend(side,front,.86*fade(x,218,301)+.12)
    return paint


def portrait(add):
    add(head(),(6,6,1480,1010),face_paint)
    add(snout(),(1504,6,522,437),snout_paint)
    for i,q in enumerate((-1,1)):
        add(ear(q),(1504,463+i*279,522,256),ear_paint(q))
