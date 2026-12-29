"""Nell's cast head with fitted eyelids and an asymmetric resting expression."""
import numpy as np

from kit import Grid, orient, smooth
from .pigment import blend
from .sal import fade, g

X,Y,Z=.00036,.00036,.000325
HEAD_DROP=.030
OUTLINE=[
    (57,0,1185,1185),(69,84,1085,1268),(102,143,998,1357),(155,178,957,1415),
    (218,194,927,1456),(282,201,913,1464),(342,199,905,1469),(398,191,907,1461),
    (434,184,911,1454),(470,186,912,1439),(505,184,916,1424),(534,178,922,1401),
    (561,171,901,1376),(585,165,895,1352),(608,156,906,1326),(632,146,914,1294),
    (658,127,912,1248),(684,105,915,1188),(706,74,928,1121),(716,38,944,1040),(720,0,974,974),
]


def space(x,y,d):
    return np.stack(np.broadcast_arrays(x*X,1.467+(720-y)*Y,(1168-d)*Z),-1)


def profile(y):
    features=np.array(OUTLINE,dtype=float)
    ys=features[:,0]
    i=np.clip(np.searchsorted(ys,y)-1,0,len(ys)-2)
    step=ys[i+1]-ys[i]
    v=np.clip((y-ys[i])/step,0,1)
    for flat in features.T[1:]:
        m=np.gradient(flat,ys)
        yield flat[i]+(flat[i+1]-flat[i])*smooth(v)+step*v*(1-v)*(m[i]*(1-v)-m[i+1]*v)


def lids(x):
    u=abs(x)
    v=np.clip((u-49)/91,0,1)
    bow=np.sin(v*np.pi)**.77
    c=424-16*v-3*g(u-99,35)*np.sign(x)
    return c-14.8*bow,c+9.8*bow


def lips(x):
    u=[-78,-63,-44,-20,0,25,48,64,81]
    line=np.interp(x,u,[600,601,602,601,601,598,594,591,582])
    width=np.interp(x,u,[0,1,3.6,5.1,6.2,5.1,3.4,1,0])
    return line-width*.57,line+width*.88


def relieve(x,y):
    u=abs(x)
    high,low=lids(x)
    brow=(11*g(u-103,51)*g(y-351+.15*(u-93),21)+7*g(u-59,36)*g(y-375,22))
    eye=-28*g(u-92,49)*g(y-418,37)+10*g(u-89,44)*g(y-414,14)
    eye+=7*g(y-high+3,6)*g(u-96,39)+6*g(y-low-4,5)*g(u-97,34)
    nose=33*g(x+4,25)*g(y-461,71)+56*g(x+1,32)*g(y-505,27)
    nose+=23*g(u-31,16)*g(y-529,20)-12*g(u-23,10)*g(y-535,8)
    cheek=28*g(u-119,52)*g(y-470,55)+12*g(u-134,45)*g(y-516,54)
    cheek-=10*g(u-104+.22*(y-528),18)*g(y-569,52)
    top,bottom=lips(x)
    mouth=18*g(u,74)*g(y-585,45)+6*g(x,52)*g(y-top+6,10)
    mouth+=10*g(x,62)*g(y-bottom-10,10)-9*g(x,59)*g(y-637,13)
    chin=15*g(x-3,71)*g(y-670,31)
    return brow+eye+nose+cheek+mouth+chin


def depth(x,y):
    w,lo,hi=profile(y)
    c=np.sqrt(np.maximum(0,1-(x/np.maximum(w,1))**2))
    return .5*(lo+hi-(hi-lo)*c)-relieve(x,y)*fade(c,.12,.73)


def eye_motion(x,y):
    u=abs(x)
    hi,lo=lids(x)
    inner=fade(u,41,56)*fade(u,148,133)
    zone=inner*fade(y,372,405)*fade(y,468,434)
    close=(lo-hi-.9-np.clip(y-hi,0,lo-hi))*zone
    spread=g(y-407,22)*inner
    return close,spread


def head():
    arcs=np.r_[np.linspace(-np.pi,-1.43,29,endpoint=False),np.linspace(-1.43,1.43,135),
               np.linspace(1.43,np.pi,29)[1:]]
    rows=np.r_[np.linspace(57,342,30),np.linspace(346,391,18),np.arange(393,449,1.8),
               np.linspace(451,570,22),np.linspace(572,589,10),np.arange(591,614,1.4),
               np.linspace(615,703,22),710,716,720]
    a,v=np.meshgrid(arcs,rows)
    s,c=np.sin(a),np.cos(a)
    front=fade(c,.12,.81)
    w,_,_=profile(v)
    x0=w*s
    hi,lo=lips(x0)
    t=np.clip((v-599)/5,0,1)
    y=v+((hi-599)*(1-t)+(lo-604)*t)*g(v-600,29)*front
    w,xf,xb=profile(y)
    x=w*s+2.5*front*g(y-646,66)
    d=.5*(xf+xb-(xb-xf)*c)-relieve(x,y)*front
    upper,lower=lips(x)
    cavity=fade(y-upper,-1,2)*fade(y-lower,1,-2)*fade(abs(x),76,63)*front
    d+=27*cavity
    # The mandibular line rises into the ear in profile and remains supported at the throat.
    y-=54*(1-fade(c,-.30,.84))*fade(v,531,685)*fade(v,721,704)
    jaw=fade(v,597,614)*fade(abs(x),188,77)*front+.85*fade(v,601,701)*(1-front*.7)
    jaw=np.clip(jaw,0,1)*fade(d,1344,1125)
    skin=Grid('head',space(x,y,d),wrap=True,section='face',bones=lambda P,grid:{'face':1-jaw,'jaw':jaw},
              attrs=dict(x=x,y=y,d=d,c=c,crease=cavity),crease=154)
    blink,spread=eye_motion(x,y)
    brow=g(abs(x)-97,60)*g(y-356+.13*(abs(x)-99),30)*front
    cheek=g(abs(x)-104,74)*g(y-537,61)*front

    def morph(name,dy,dx=0,dz=0):
        skin.morph(name,np.stack(np.broadcast_arrays(dx*X,-dy*Y,dz*Z),-1))
    morph('Blink',blink*front,dz=-blink*.035*front)
    morph('Look',-1.5*spread*front,4.5*spread*front)
    morph('Focus',.32*blink*front+10.5*brow-4.5*cheek,-4.8*np.sign(x)*brow,3*cheek)
    morph('Surprise',-15*brow-4.2*spread*front,3*np.sign(x)*brow)
    lip=fade(abs(x),72,39)*g(v-600,33)*front
    morph('Shout',(12*t-4.0)*lip,.087*x*lip,2.1*lip)
    return orient(skin)


def face_paint(ref,t):
    x,y,d,c,crease=[t.get(n) for n in ('x','y','d','c','crease')]
    u=abs(x)
    p=ref(np.clip(386+x,194,579),np.clip(y,64,717))
    side=ref(np.clip(d,874,1459),np.clip(y,71,715))
    ear=fade(d,1142,1193)*fade(d,1368,1307)*fade(y,345,391)*fade(y,568,520)
    clear=ref(1137+(d-1205)*.27,np.clip(y+16,403,566))
    side=blend(side,clear,ear)
    side=blend(side,ref(1373+39*np.cos(d*.019+y*.014),np.clip(y,85,644)),
               fade(d,1314,1416)*fade(y,692,576))
    paint=blend(side,p,fade(c,.28,.82))
    paint=blend(paint,np.array([.075,.004,.012]),fade(crease,.1,.65)*.92)
    return paint


def ear(q):
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,55),np.linspace(0,1,30))
    at=np.minimum(r/.83,1)
    u,v=np.sin(a)*at,np.cos(a)*at
    x=193+30*u+8*v-7*g(at-.52,.35)
    y=456+71*v-6*u
    d=1234+43*u-18*v+13*g(at-.44,.32)
    tuck=fade(r,.83,1)
    x+=(166-x)*tuck
    y+=(455+26*v-y)*tuck
    d+=(1229+16*u-d)*tuck
    return orient(Grid('Nell ear '+str(q),space(q*x,y,d),wrap=True,section='face',
                       bones='face',attrs=dict(x=x,d=d,y=y,a=a),crease=139))


def ear_paint(q):
    def paint(ref,t):
        x,y,d=[t.get(n) for n in ('x','y','d')]
        side=ref(1251+(d-1237)*1.09,y)
        front=ref(386+q*(190+(x-179)*.73),y)
        return blend(side,front,fade(x,190,225)*.48)
    return paint


def portrait(add):
    add(head(),(5,5,1510,1014),face_paint)
    for i,q in enumerate((-1,1)):
        add(ear(q),(1533,10+273*i,490,255),ear_paint(q))
