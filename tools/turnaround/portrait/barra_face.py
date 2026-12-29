"""Ida Barrage's broad mature face, hooded lids and independent jaw."""
import numpy as np

from kit import Grid, orient, smooth
from .cut import mix
from .sal import fade, g

X,Y,Z=.000395,.000413,.000359
CHIN=1.425
OUTLINE=np.array([
    (154,0,1107,1107),(173,91,1018,1284),(199,158,949,1357),(229,181,917,1407),
    (266,195,900,1435),(312,200,869,1450),(340,199,864,1459),(373,200,875,1452),
    (401,199,891,1449),(427,200,876,1430),(455,199,863,1417),(482,198,862,1383),
    (511,196,866,1347),(541,193,856,1311),(571,189,854,1274),(598,187,854,1245),
    (629,179,860,1209),(654,166,855,1188),(677,146,849,1148),
    (695,114,848,1100),(709,75,860,1054),(718,32,891,998),(721,0,934,934)
],float)


def space(x,y,d):
    return np.stack(np.broadcast_arrays(x*X,CHIN+(721-y)*Y,(1187-d)*Z),-1)


def profile(y):
    axis=OUTLINE[:,0]
    i=np.clip(np.searchsorted(axis,y)-1,0,len(axis)-2)
    step=axis[i+1]-axis[i]
    u=np.clip((y-axis[i])/step,0,1)
    for col in OUTLINE.T[1:]:
        m=np.gradient(col,axis)
        yield col[i]+(col[i+1]-col[i])*smooth(u)+step*u*(1-u)*(m[i]*(1-u)-m[i+1]*u)


def lids(x):
    u=abs(x)
    v=np.clip((u-51)/94,0,1)
    bow=np.sin(np.pi*v)**.79
    y=385+7*(1-v)**2+2.2*np.sign(x)+3.2*v
    return y-13.5*bow,y+9.6*bow


def lips(x):
    u=[-101,-90,-73,-48,-23,0,17,42,62,87,101]
    y=np.interp(x,u,[602,592,585,579,579,577,579,581,586,593,603])
    t=np.interp(x,u,[0,.6,1.5,2.1,3.5,3.1,3.3,2.1,1.9,.8,0])
    return y-t*.79,y+t*1.01


def scar(x,y):
    line=np.interp(y,[428,451,490,525,568,596],[103,119,143,151,169,178])
    spread=fade(y,425,451)*fade(y,598,563)
    return g(x-line,3.5)*spread


def folds(x,y):
    u=abs(x)
    hi,lo=lids(x)
    brow=13*g(u-108,52)*g(y-334+.15*(u-92),33)+13*g(u-57,45)*g(y-342,26)
    eye=-22*g(u-96,53)*g(y-382,31)+8*g(y-hi+3,6)*g(u-95,46)
    eye+=9*g(y-lo-8,8)*g(u-94,47)+3.5*g(y-hi+16,9)*g(u-96,35)
    nose=34*g(x,28)*g(y-421,75)+63*g(x-5,39)*g(y-473,27)
    nose+=23*g(u-37,18)*g(y-488,16)-13*g(u-22,12)*g(y-503,7.9)
    cheek=21*g(u-134,68)*g(y-475,58)+13*g(u-147,43)*g(y-546,71)
    cheek-=10*g(u-102-(y-476)*.30,18)*g(y-543,42)
    cheek-=4.4*scar(x,y)
    top,low=lips(x)
    chin=17*g(x,87)*g(y-663,45)-13*g(x,64)*g(y-622,17)
    lips0=10*g(x,83)*g(y-579,41)+7*g(y-top+12,13)*g(u,60)+6*g(y-low-13,11)*g(u,68)
    return brow+eye+nose+cheek+chin+lips0


def depth(x,y):
    w,lo,hi=profile(y)
    c=np.sqrt(np.maximum(0,1-(x/np.maximum(w,1))**2))
    return .5*(lo+hi-(hi-lo)*c)-folds(x,y)*fade(c,.12,.80)


def eye_motion(x,y):
    u=abs(x)
    hi,lo=lids(x)
    mask=fade(u,49,61)*fade(u,149,135)*fade(y,353,377)*fade(y,416,401)
    close=(lo-hi-.7-np.clip(y-hi,0,lo-hi))*mask
    return close,g(y-376,19.3)*mask


def make_head():
    a=np.r_[np.linspace(-np.pi,-1.44,32,endpoint=False),np.linspace(-1.44,1.44,137),
            np.linspace(1.44,np.pi,32)[1:]]
    r=np.r_[np.linspace(154,329,27),np.linspace(334,365,16),np.arange(367,413,1.62),
            np.linspace(414,551,25),np.linspace(553,571,10),np.arange(573,604,1.5),
            np.linspace(604,708,19),713,718,721]
    a,v=np.meshgrid(a,r)
    s,c=np.sin(a),np.cos(a)
    w,lo,hi=profile(v)
    x0=w*s
    front=fade(c,.12,.80)
    upper,lower=lips(x0)
    q=np.clip((v-577)/6,0,1)
    y=v+((upper-577)*(1-q)+(lower-583)*q)*g(v-580,32)*front
    w,lo,hi=profile(y)
    x=w*s+1.9*g(y-650,75)*front
    d=.5*(lo+hi-(hi-lo)*c)-folds(x,y)*front
    upper,lower=lips(x)
    through=(v-577)/6
    corners=fade(abs(x),103,65)*front
    cavity=fade(through,-.04,.26)*fade(through,1.16,.80)*corners
    d+=np.power(cavity,.75)*81
    y-=51*(1-fade(c,-.32,.78))*fade(v,541,673)*fade(v,727,698)
    mandible=fade(v,573,642)*fade(abs(x),206,79)
    bite=fade(through,.30,.77)
    jaw=mandible*(1-corners)+bite*corners
    hinge=fade(abs(x),43,97)*g(v-592,23)*front
    jaw*=1-.77*hinge
    jaw=fade(d,1354,1140)*(.78*fade(v,608,681)*(1-front)+jaw*front)
    mesh=Grid('head',space(x,y,d),wrap=True,section='face',bones=lambda p,geo:{'face':1-jaw,'jaw':jaw},
              attrs={'x':x,'y':y,'d':d,'c':c,'mouth':cavity},crease=155)
    blink,spread=eye_motion(x,y)
    brow=g(abs(x)-100,65)*g(y-342+.21*(abs(x)-97),30)*front
    cheek=g(abs(x)-129,64)*g(y-475,49)*front
    lips_mask=fade(abs(x),97,58)*g(v-584,29)*front

    def morph(name,dy,dx=0,dz=0):
        mesh.morph(name,np.stack(np.broadcast_arrays(dx*X,-dy*Y,dz*Z),-1))
    morph('Blink',blink*front,dz=-blink*.041*front)
    morph('Look',-1.6*spread*front,5.3*spread*front)
    morph('Focus',.43*blink*front+10.8*brow-4.6*cheek,-6.5*np.sign(x)*brow,3.2*cheek)
    morph('Surprise',-18*brow-4.5*spread*front,3.7*np.sign(x)*brow)
    morph('Shout',(-7.9*(1-q)+4.4*q)*lips_mask,.016*x*lips_mask,1.8*lips_mask)
    return orient(mesh)


def pigment(ref,t):
    x,y,d,c,crease=[t.get(name) for name in ('x','y','d','c','mouth')]
    xx=np.clip(387+x,np.interp(y,[166,271,400,510,636,722],[268,207,185,172,184,252]),
               np.interp(y,[166,271,400,510,636,722],[492,554,584,590,576,520]))
    fwd=ref(xx,np.clip(y,169,715))
    face_side=ref(np.clip(d,799,1168),np.clip(y,258,707))
    jaw=ref(1098+22*np.sin(d*.015+y*.006),539+48*np.sin(y*.011))
    face_side=mix(face_side,jaw,.86*fade(d,1123,1259))
    paint=mix(face_side,fwd,fade(c,.30,.83))
    warm=fade(crease,.89,.38)*fade(y,576,598)
    interior=mix(np.array([.092,.042,.040]),np.array([.245,.108,.101]),warm)
    paint=mix(paint,interior,fade(crease,.018,.45)*.99)
    upper,lower=lids(x)
    liner=g(y-upper,1.9)*fade(abs(x),48,61)*fade(abs(x),146,130)*fade(c,.48,.72)
    return mix(paint,np.array([.237,.166,.142]),liner*.46)


def portrait(add):
    from .barra_mouth import eyes, ears
    add(make_head(),(5,5,1504,1014),pigment)
    eyes(add)
    ears(add)
