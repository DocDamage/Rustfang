"""Nell's two glove grips, with opposed thumbs and individually fitted fingers."""
import numpy as np

from kit import loft, tube
from .sal import fade


def glove_pattern(t,alt):
    a,w=t.get('angle'),t.get('along')
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    wear=.76+.25*fade(w,.08,.63)+.11*np.cos(9*a+.45*w)**7
    cross=.072*np.sin(x*.37+y*.51+z*.19)**8+.048*np.cos(x*.21-y*.98)**6
    return (wear+cross)[...,None]*np.array([.258,.237,.28] if alt else [.251,.217,.223])


def bare_tip(t,q):
    a=t.get('angle')
    u=t.get('along')
    side=.86+.16*np.cos(a+.37*q)
    fold=.084*np.sin(u*92+1.4*a)**8
    nail=fade(u,.76,.92)*fade(np.cos(a+.17*q),.20,.72)
    skin=np.array([.65,.444,.365])*(side-fold)[...,None]
    return skin+(np.array([.424,.296,.284])-skin)*nail[...,None]*.85


def fitted_digit(f,name,hand,points,radii,q,bones,alt,skin_start=.72):
    def paint(t):
        glove=glove_pattern(t,alt)
        ratio=fade(t.get('along'),skin_start,skin_start+.061)
        return glove+(bare_tip(t,q)-glove)*ratio[...,None]
    f.add(tube(name,[hand(*p) for p in points],np.asarray(radii)*.001,seg=13,n=24,up=(0,1,0),
               bones=bones,paint=paint,crease=128,density=1.52))


def gun_fingers(f,hand,q,bones,alt):
    # The receiver runs above the index. The other fingers make a vertical stack
    # across the front of the slanted pistol grip.
    fitted_digit(f,'Nell trigger finger',hand,[(11,57,9),(12,66,24),(8,73,40),
                 (-1,76,48),(-12,79,43)],[8.4,8.3,7.6,6.6,4.8],q,bones,alt,.63)
    for i,(y,shift,r) in enumerate([(90,1,8.5),(105,-3,8.0),(118,-6,6.7)]):
        a=np.radians([-37,-9,31,66,98,135,164])
        radius=np.array([21.6,29.8,27.6,25.8,23.4,20.1,15.3])
        wrap=np.stack([-14+radius*np.cos(a),y+np.linspace(-4,2,len(a)),
                       -11+shift+radius*np.sin(a)],-1)
        root=np.array([[7+.55*i,65+9*i,-12-1.4*i]])
        path=np.vstack([root,wrap])
        size=np.array([.88,.98,.97,.95,1.02,.97,.83,.58])*r
        fitted_digit(f,'Nell pistol grip finger '+str(i),hand,path,size,q,bones,alt,.59+.028*i)
    fitted_digit(f,'Nell pistol opposed thumb',hand,[(-13,33,-10),(-28,48,-15),
                 (-36,61,-16),(-38,74,-10),(-34,79,1)],
                 [11.8,11.1,9.,7.4,5.7],q,bones,alt,.68)


def melee_fingers(f,hand,q,bones,alt):
    # A lateral grip is an individually tapered wrap across the cylindrical handle.
    for i,(across,r,span) in enumerate([(25.5,8.4,24.4),(8.9,8.7,25.4),(-9.3,7.9,24.),(-25.8,6.9,22.1)]):
        shift=(0,3,2,-2.4)[i]
        a=np.radians([35,1,-37,-78,-116,-151,-181,-201])
        points=np.stack([-10+span*np.cos(a),79-span*np.sin(a)+shift,
                         across+1.4*np.sin(a+i)],-1)
        size=np.array([.91,1.,.97,.96,.88,.81,.73,.55])*r
        fitted_digit(f,'Nell baton grip finger '+str(i),hand,points,size,q,bones,alt,.65-.025*i)
    fitted_digit(f,'Nell baton opposed thumb',hand,[(-12,26,21),(-24,46,31),
                 (-35,64,32),(-36,81,22),(-26,89,14)],
                 [11.9,11.2,9.3,7.4,5.5],q,bones,alt,.66)


def make_hands(f,alt):
    grips=[]
    for j,q in enumerate((-1,1)):
        W=np.asarray(f.joints['wrist'+str(j)][0],float)
        bones='wrist'+str(j)

        def hand(x,y,z):
            return W+np.array([q*x,-y,z])*.001

        def leather(t):
            a=t.get('angle')
            z=t.P[...,2]*1000
            strain=.72+.35*fade(t.v,.1,.8)+.095*np.cos(a*8+z*.10)**6
            seam=fade(abs(np.sin(a+.43)),.984,.999)*fade(t.v,.2,.42)*fade(t.v,.91,.80)
            strain-=.17*seam
            color=np.array([.257,.233,.277] if alt else [.251,.221,.223])
            stitch=.054*np.sin(74*t.v)**14*fade(np.cos(4*a),.74,.98)
            band=.11*grommet(a,t.v)
            return (strain+stitch+band)[...,None]*color

        if j==0:
            zones=[(0,-15,1,23,28),(0,-2,3,22,28),(2,19,1,21,26),
                   (2,39,-2,21,26),(2,55,-7,19,23),(1,71,-12,16,19),
                   (0,85,-14,13,13),(0,96,-16,7,8),(-1,101,-16,0,0)]
            grip=(-15,68,11)
        else:
            zones=[(0,-15,1,23,28),(0,-2,3,22,28),(0,13,3,19,26),
                   (1,32,3,22,31),(5,48,1,24,36),(5,62,-1,19,34),
                   (3,70,-1,14,24),(2,77,0,0,0)]
            grip=(-10,79,1)
        palm=[[*hand(x,y,z),r*.001,r*.001,d*.001,d*.001,2.72] for x,y,z,r,d in zones]
        f.add(loft('Nell leather palm',palm,33,bones=bones,paint=leather,crease=107,density=1.54))
        if j==0:
            gun_fingers(f,hand,q,bones,alt)
        else:
            melee_fingers(f,hand,q,bones,alt)
        grips.append([round(float(v),5) for v in hand(*grip)])
    f.meta['grip']=grips


def grommet(angle,length):
    return fade(np.cos(3*angle+.3),.63,.91)*fade(length,.37,.51)*fade(length,.83,.74)
