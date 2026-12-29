"""Draw the slick scalp, interlaced three-strand braid and tied satin ribbon."""
import numpy as np

from anatomy import front, head_surface
from mesh import TAU, axes, ellipsoid, net, path, pipe, ring_set


def hairline(a):
    return 159.7+13.19*np.maximum(0,np.cos(a))**.35-.47*np.exp(-((abs(a)-.9)/.19)**2)


def build(m):
    a=np.linspace(-np.pi,np.pi,116,endpoint=False)[None,:]
    t=np.linspace(0,1,68)[:,None]
    line=hairline(a)
    z=line+(176.03-line)*t
    shell=head_surface(a,z,.30+.19*t)
    net('Slick-backed continuous scalp',shell,m['hair'],'head',caps=True)
    for i in range(117):
        q=(i+.21)*TAU/117-np.pi
        s=np.linspace(0,1,43)
        angle=q+.13*np.sin(np.pi*s)*np.sin(q-.85)
        z=(hairline(q)+.12*np.sin(i*1.918))*(1-s)+175.90*s
        wire=head_surface(angle,z,.34+.21*s)
        thickness=(.031+.038*(i%5)/4)*(.34+.66*np.sin(np.pi*s)**.65)
        pipe('Swept crown strand',wire,thickness,m['hairLight' if i%4==0 else 'hair'],'head',sides=6)
    for side in (-1,1):
        for i in range(6):
            q=path([(side*x,0,z) for x,z in [(4.01+.16*i,172.22-.13*i),(4.52+.13*i,171.53-.14*i),
                    (4.73+.19*i,170.85-.12*i),(5.17+.15*i,170.46-.09*i),(5.65+.11*i,170.72-.16*i)]],36)
            q[:,1]=front(q[:,0],q[:,2])+.033
            pipe('Laid baby hair at temple',q,.015+.037*np.sin(np.linspace(0,np.pi,len(q))),m['hair'],'head',sides=6)
    crown=path([(0,-2.75,174.95),(.06,-4.37,176.85),(.32,-6.73,177.36),
                (.57,-9.17,175.62),(.68,-10.99,172.28),(1.47,-12.49,168.8)],115)
    t=np.linspace(0,1,len(crown))
    radius=np.interp(t,[0,.18,.38,.52,.72,1],[1.72,2.08,2.72,2.75,2.48,1.91])
    pipe('Combed high ponytail crest',crown,radius,m['hair'],'head',sides=25)
    across,through=axes(np.gradient(crown,axis=0))
    for i in range(17):
        phase=TAU*i/17+.37*t
        stripe=crown+radius[:,None]*(.989*across*np.cos(phase[:,None])+.989*through*np.sin(phase[:,None]))
        pipe('High ponytail comb line',stripe,.077,m['hairLight' if i%3==0 else 'hair'],'head',sides=6)
    for n in range(3):
        ring_set('Three coiled cherry-red ponytail wraps',[(.07,-4.10-.35*n,176.52+.24*n)],
                 [(1,0,0)],[(0,-.60,.80)],1.81+.04*n,1.9+.06*n,.20,m['silk'],'head',sides=39,tube=9)
    braid(m)


def braid(m):
    center=path([(1.02,-11.17,172.7),(2.76,-15.16,164.8),(5.72,-17.85,153.9),
                 (6.86,-18.25,143.8),(7.39,-18.01,133.9),(8.01,-15.72,123.5),
                 (8.78,-16.05,111.4),(9.39,-16.9,98.7),(9.70,-17.46,85.6)],545)
    t=np.linspace(0,1,len(center))
    a,b=axes(np.gradient(center,axis=0))
    widths=np.interp(t,[0,.13,.35,.6,.84,.96,1],[1.43,1.83,1.81,1.58,1.10,.65,.28])
    scale=np.interp(t,[0,.13,.48,.79,.96,1],[1.39,1.33,1.15,.84,.61,.34])
    for strand in range(3):
        angle=TAU*(5.3*t+strand/3)+.46*np.sin(5*t)
        ca=np.cos(angle)[:,None]
        sa=np.sin(2*angle)[:,None]
        spine=center+widths[:,None]*(a*ca+.46*b*sa)
        label=['Near black braid lock','Warm black braid lock','Center black braid lock'][strand]
        size=scale*(1+.12*np.cos(angle+.2)**2)
        pipe(label,spine,size,m['hair'],'braid',sides=18)
        across,through=axes(np.gradient(spine,axis=0))
        for fiber in range(8):
            az=TAU*fiber/8+t*3.4
            tuft=spine+(size*.991)[:,None]*(across*np.cos(az[:,None])+through*np.sin(az[:,None]))
            pipe('Fine braid comb line',tuft[::2],(.024+.042*scale)[::2],m['hairLight' if fiber%3==0 else 'hair'],
                 'braid',sides=5)
        if strand==1:
            thread=spine+(size*.99)[:,None]*(a*.51*ca+b*sa)
            pipe('Red satin threaded through middle braid',thread,.08+.22*scale,m['silk'],'braid',sides=9)
    x,d,z=center[-1]
    ellipsoid('Braid bow wrapped knot',(x,d-.4,z+.44),(.91,.68,.86),m['silk'],'braid',23)
    for side in (-1,1):
        folds=path([(x,d-.38,z+.4),(x+side*1.5,d-.75,z+1.33),(x+side*3.21,d-.86,z-.28),
                    (x+side*2.43,d-.96,z-2.35),(x+side*.35,d-.55,z-.10)],64)
        t=np.linspace(0,1,len(folds))
        a=np.linspace(-1,1,20)[None,:]
        q=folds[:,None,:]+np.stack(np.broadcast_arrays(.15*a,-.42*np.sin(t[:,None]*np.pi)*a,
                       (1.13*np.sin(t[:,None]*np.pi)**.61+.06)*a),-1)
        net('Folded satin bow loop',q,m['silk'],'braid',closed=False,reverse=side<0)
        end=path([(x+side*.32,d-.53,z),(x+side*1.1,d-.8,z-3),(x+side*1.42,d-1.1,z-6.7),
                  (x+side*(2.0 if side>0 else 2.38),d-1.6,z-(16.3 if side>0 else 12.7))],52)
        width=(1.26+.42*np.sin(np.linspace(0,np.pi,len(end))))[:,None]
        q=end[:,None,:]+np.stack(np.broadcast_arrays(width*a,.23*np.cos(2.8*a)+.15*np.sin(a*4),
                        a*np.clip((np.linspace(0,1,len(end))[:,None]-.65)*3,0,1)),axis=-1)
        net('Bias-cut trailing bow tongue',q,m['silk'],'braid',closed=False)['GarmentCode panel']='Ponytail silk bow'
