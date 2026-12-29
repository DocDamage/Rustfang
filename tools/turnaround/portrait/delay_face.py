"""Della's long aquiline face and independent head and jaw surfaces."""
import numpy as np

from kit import Grid, orient, smooth
from .cut import mix
from .sal import fade, g

X,Y,Z=.000393,.000447,.000391
CHIN=1.690
OUTLINE=np.array([
    (106,0,1104,1104),(124,75,1008,1253),(150,129,959,1319),(176,159,935,1358),
    (214,180,918,1378),(258,183,906,1379),(295,180,886,1379),(322,179,906,1371),
    (349,181,906,1352),(373,183,894,1334),(400,182,883,1318),(426,179,873,1306),
    (451,175,877,1281),(477,174,879,1258),(499,167,865,1231),(522,164,864,1217),
    (548,160,869,1204),(572,154,873,1189),(597,145,869,1156),(621,132,865,1119),
    (644,112,858,1060),(660,84,857,1009),(674,46,877,960),(679,0,906,906)
],float)


def space(x,y,d):
    return np.stack(np.broadcast_arrays(x*X,CHIN+(679-y)*Y,(1106-d)*Z),-1)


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
    v=np.clip((u-40)/101,0,1)
    bow=np.sin(np.pi*v)**.83
    y=361+6.8*(1-v)**2-3.4*v+1.95*np.sign(x)
    return y-13.7*bow,y+10.3*bow


def lips(x):
    u=[-78,-62,-43,-24,-13,0,14,28,44,65,77]
    y=np.interp(x,u,[572,565,559,555,552,552,551,553,558,561,569])
    t=np.interp(x,u,[0,1.0,2.1,3.0,2.3,3.1,3.0,2.1,1.6,.6,0])
    return y-t*.73,y+t*1.11


def folds(x,y):
    u=abs(x)
    hi,lo=lids(x)
    up,low=lips(x)
    orbit=11*g(u-95,59)*g(y-310+.18*(u-97),29)
    orbit-=19*g(u-84,52)*g(y-362,33)
    orbit+=6*g(y-hi+4,7)*g(u-93,46)+10*g(y-lo-10,7)*g(u-91,48)
    nasal=30*g(x+1,22)*g(y-395,80)
    nasal+=61*g(x+1.7,25)*g(y-462,38)+15*g(x+2,26)*g(y-484,17)
    nasal+=19*g(u-23,13)*g(y-491,12)-13*g(u-16,10)*g(y-502,7.8)
    cheek=23*g(u-128,60)*g(y-426,49)-13*g(u-131,46)*g(y-522,48)
    cheek+=4*g(u-112,49)*g(y-600,61)
    labial=7*g(x,68)*g(y-556,38)+7*g(y-up+12,13)*g(u,52)+7*g(y-low-12,8)*g(u,47)
    chin=15*g(x,78)*g(y-636,44)-12*g(x,58)*g(y-588,14)
    return orbit+nasal+cheek+labial+chin


def depth(x,y):
    w,lo,hi=profile(y)
    c=np.sqrt(np.maximum(0,1-(x/np.maximum(w,1))**2))
    return .5*(lo+hi-(hi-lo)*c)-folds(x,y)*fade(c,.15,.82)


def eye_motion(x,y):
    u=abs(x)
    hi,lo=lids(x)
    mask=fade(u,38,51)*fade(u,144,130)*fade(y,326,353)*fade(y,390,374)
    close=(lo-hi-.55-np.clip(y-hi,0,lo-hi))*mask
    return close,g(y-355,19)*mask


def head():
    arc=np.r_[np.linspace(-np.pi,-1.40,27,endpoint=False),np.linspace(-1.40,1.40,116),
              np.linspace(1.40,np.pi,27)[1:]]
    row=np.r_[np.linspace(106,307,25),np.linspace(308,340,14),np.arange(341,390,1.8),
              np.linspace(393,528,23),np.linspace(529,545,9),np.linspace(546,577,24),
              np.linspace(579,672,20),675,679]
    a,v=np.meshgrid(arc,row)
    s,c=np.sin(a),np.cos(a)
    w,_,_=profile(v)
    x0=w*s
    up,low=lips(x0)
    front=fade(c,.15,.82)
    along=(v-552)/6
    q=np.clip(along,0,1)
    y=v+((up-552)*(1-q)+(low-558)*q)*g(v-554,28)*front
    w,lo,hi=profile(y)
    x=w*s+1.3*g(y-613,56)*front
    d=.5*(lo+hi-(hi-lo)*c)-folds(x,y)*front
    corners=fade(abs(x),70,46)*front
    oral=fade(along,-.03,.23)*fade(along,1.13,.80)*corners
    d+=74*oral**.79
    y-=39*(1-fade(c,-.4,.79))*fade(v,510,635)*fade(v,681,651)
    cheek=fade(v,547,621)*fade(abs(x),186,68)
    jaw=cheek*(1-corners)+fade(along,.29,.79)*corners
    jaw*=1-.75*fade(abs(x),35,82)*g(v-568,20)*front
    jaw=fade(d,1270,1082)*(.84*fade(v,575,649)*(1-front)+jaw*front)
    mesh=Grid('head',space(x,y,d),wrap=True,section='face',bones=lambda p,geo:{'face':1-jaw,'jaw':jaw},
              attrs={'x':x,'y':y,'d':d,'c':c,'oral':oral},crease=145)
    blink,spread=eye_motion(x,y)
    brow=g(abs(x)-87,55)*g(y-310+.18*(abs(x)-91),29)*front
    look=g(abs(x)-99,57)*g(y-434,50)*front
    lip=fade(abs(x),78,49)*g(y-551,26)*front

    def morph(name,dy,dx=0,dz=0):
        mesh.morph(name,np.stack(np.broadcast_arrays(dx*X,-dy*Y,dz*Z),-1))
    morph('Blink',blink*front,dz=-.040*blink*front)
    morph('Look',-1.78*spread*front,5.8*spread*front)
    morph('Focus',.38*blink*front+8.2*brow-4.8*look,-7*np.sign(x)*brow,2.1*look)
    morph('Surprise',-18*brow-5.8*spread*front,4.5*np.sign(x)*brow)
    morph('Shout',(11.9*q-7.6)*lip,.023*x*lip,2.2*lip)
    return orient(mesh)


def pigment(ref,t):
    x,y,d,c,oral=[t.get(name) for name in ('x','y','d','c','oral')]
    left=np.interp(y,[130,221,323,403,547,648,679],[291,253,238,216,246,290,316])
    right=np.interp(y,[130,221,323,403,547,648,679],[490,528,545,568,560,506,476])
    fwd=ref(np.clip(395+x,left,right),np.clip(y,143,674))
    side=ref(np.clip(d,803,1157),np.clip(y,173,673))
    around_ear=ref(1139+24*np.sin(y*.013+d*.007),491+41*np.sin(y*.013))
    side=mix(side,around_ear,fade(d,1122,1261))
    field=mix(side,fwd,fade(c,.27,.84))
    margin=fade(abs(x),59,72)*fade(abs(x),98,85)*g(y-558-.071*abs(x),10)*fade(c,.76,.92)
    skin=ref(np.clip(395+x,left,right),np.clip(y-12,148,671))
    field=mix(field,skin,.44*margin)
    warm=fade(oral,.88,.39)*fade(y,550,578)
    mouth=mix(np.array([.098,.038,.034]),np.array([.223,.088,.073]),warm)
    shade=fade(oral,.062,.49)*.99*fade(abs(x),68,55)
    return mix(field,mouth,shade)


def portrait(add):
    from .delay_mouth import ears,eyes
    add(head(),(5,5,1504,1014),pigment)
    eyes(add)
    ears(add)
