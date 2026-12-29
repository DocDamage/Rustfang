"""Swept lavender-gray hair with a seated bun and separately weighted curls."""
import numpy as np
from actor import chain
from kit import Grid, orient, tube
from .cut import mix
from .delay_face import profile,space
from .sal import fade,g


def pixels(f,points):
    return [(x/(1000*f.k),f.ground-y/(1000*f.k),f.side-z/(1000*f.k)) for x,y,z in points]


def strand(ref,t,seed):
    a,v=t.get('angle'),t.get('along')
    color=np.array([.498,.451,.477])
    source=ref(1294+99*np.sin(a+seed*.2),217+102*np.cos(a*.5+v*2.3+seed*.2))
    silk=mix(source,color,.33+.18*fade(v,.17,.82))
    flow=62*a+12*v+2.9*np.sin(a*7.3+v*9.1)+seed
    highlights=.78+.17*np.cos(flow)**10+.13*np.sin(flow*1.36+v)**6
    return silk*highlights[...,None]


def shell(f,ref,alt):
    a,u=np.meshgrid(np.linspace(-np.pi,np.pi,81),np.linspace(0,1,35))
    s,c=np.sin(a),np.cos(a)
    stop=np.interp(abs(a-.041),[0,.3,.60,.91,1.14,1.35,1.63,1.83,2.34,3.2],
                   [209,231,235,303,351,399,404,453,551,581])
    stop+=18*g(a+.86,.19)-13*g(a-1.09,.38)+12*alt*g(a-2.05,.58)
    y=103+(stop-103)*u**.76
    w,lo,hi=profile(np.maximum(y,106))
    contour=(9+6.8*np.sin(a*10+6.4*u)+3.4*np.cos(22*a-u*16))*fade(u,1,.78)
    width=(w+3.8+contour)*s*fade(y,103,144)
    d=.5*(lo+hi-(hi-lo)*c)-(12+contour)*c*fade(y,105,143)
    d=1104+(d-1104)*fade(y,102,120)
    def paint(t):
        a,v=t.get('a'),t.get('v')
        c,s=np.cos(a),np.sin(a)
        front=ref(388+231*s,31+170*v+13*np.cos(6*a))
        back=ref(1256+97*np.sin(a*1.4)+44*np.cos(a*5+v*3.8),128+204*v)
        tone=mix(back,front,fade(c,.24,.83))
        flow=a*96+v*47+3.3*np.sin(6*a-v*2)
        return tone*(.84+.19*np.sin(flow)**8+.096*np.cos(flow*1.28+v*6)**7)[...,None]
    f.add(orient(Grid('Della fitted hair cap',space(width,y,d),wrap=True,section='face',bones='face',
                      attrs={'a':a,'v':u},paint=paint,crease=147,density=1.22)))


def bun(f,ref,alt):
    a,t=np.meshgrid(np.linspace(-np.pi,np.pi,61),np.linspace(0,1,29))
    twist=a+1.7*t
    x=(48+3*alt)*np.sin(np.pi*t)**.78*np.sin(a)
    y=1741+89*t+2.8*np.sin(twist*5.0)
    z=-71-(48+3*alt)*np.sin(np.pi*t)**.91+32*np.sin(np.pi*t)**.55*np.cos(a)
    grid=Grid('Della hair twisted nape bun',np.stack([x,y,z],-1)*.001,wrap=True,section='face',bones='face',
              paint=lambda u:strand(ref,u,.4),attrs={'angle':twist,'along':t},crease=145,density=1.25)
    f.add(orient(grid))
    for sign in (-1,1):
        p=np.array([(47*sign,1818,-53),(41*sign,1810,-73),(35*sign,1796,-91),
                    (25*sign,1779,-106),(14*sign,1770,-112)])*.001
        f.add(tube('Della hair binding of nape',p,np.array([16.7,17.6,13,10,.37])*.001,
                   seg=9,n=26,flat=.70,up=(.2*sign,0,1),bones='face',section='face',
                   paint=lambda t:strand(ref,t,.52),crease=146,density=1.17))
    t=np.linspace(0,1,21)
    for i in range(13):
        a0=i*2*np.pi/13+.25
        a=a0+.94+1.77*t
        x=(46+4*np.cos(3*a0)+3*alt)*np.sin(np.pi*t)**.68*np.sin(a)
        y=1744+86*t+4.5*np.sin(a0*3+t*3)
        z=-71-46*np.sin(np.pi*t)**.73+36*np.sin(np.pi*t)**.52*np.cos(a)
        pts=np.stack([x,y,z],-1)*.001
        width=(.8+6.3*np.sin(np.pi*t)**.69)*(.94+.25*np.cos(2.12*a0))* .001
        f.add(tube('Della bun woven hair section',pts,width,seg=9,n=24,flat=.56,up=(0,0,1),
                   bones='face',section='face',paint=lambda u,a=a0:strand(ref,u,a),density=1.17,crease=146))


def curls(f,ref,alt):
    for q in (-1,1):
        side=np.array([(q*44,1888,61),(q*61,1862,51),(q*71,1832,31),(q*76,1799,17),
                       (q*80,1757,23),(q*65,1729,27),(q*72,1706,18),(q*80,1693,16)],float)
        side[:,1]+=np.array([0,2,8,8,14,17,25,28])*(q<0)
        side[:,1]-=26
        side[:,2]+=np.array([0,0,-3,-6,-5,4,11,16])*(q>0)
        if alt:
            side[2:,2]-=12
            side[-2:,0]-=q*9
        roots=chain(f,[f'Della curl anchor {q}',f'Della curl end {q}'],'face',pixels(f,side[[2,4,-1]]),'hair',q,.70)
        for i in range(8):
            a=i*2.39996+.88*q
            p=side.copy()
            p[:,0]+=q*np.sin(a)*np.array([6,7,8,10,8,6,5,3])
            p[:,1]+=np.cos(a)*np.array([2,5,7,9,10,13,12,15])
            p[:,2]+=np.cos(a-.6)*np.array([2,3,5,6,6,7,5,3])
            p[-1,1]+=9.7*i
            width=np.array([4.6,6.0,4.5,3.6,2.7,2.0,1.31,.08])*(1+.24*np.sin(a*1.6))*.001
            f.add(tube('Della hair loose curl',p*.001,width,seg=8,n=27,flat=.66,up=(.2*q,0,1),
                       bones=roots,section='face',paint=lambda t,a=a:strand(ref,t,a),density=1.18,crease=147))
        for j in range(4):
            p=side.copy()
            p[:,0]+=q*(j*1.3+3)
            p[:,1]+=np.arange(len(side))*j*1.2
            p[:,2]+=3.0+j*1.45
            f.add(tube('Della hair fine flyaway',p*.001,np.linspace(.00059,.00008,len(p)),seg=6,n=23,
                       flat=.76,up=(.1*q,0,1),bones=roots,section='face',paint=lambda t:strand(ref,t,.90),
                       density=.92,crease=147))


def hair(f,ref,alt):
    shell(f,ref,alt)
    bun(f,ref,alt)
    curls(f,ref,alt)
