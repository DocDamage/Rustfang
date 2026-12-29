"""Separate wet eye surfaces, attached ear folds and two mandibular tooth rows."""
import numpy as np
from kit import Grid, orient, torus
from .barra_face import X,Y,Z,depth,eye_motion,lids,lips,space
from .cut import dye, mix
from .sal import fade, g


def eye(q):
    u,v=np.meshgrid(np.linspace(0,1,49),np.linspace(0,1,22))
    x=q*(51+94*u)
    hi,lo=lids(x)
    y=hi+(lo-hi)*v
    bow=np.sin(np.pi*u)*np.sin(np.pi*v)
    margin=fade(u,.19,0)+fade(u,.78,1)
    d=depth(x,y)+1.35+2.7*margin-8.4*bow
    grid=Grid('Ida eye '+str(q),space(x,y,d),bones='face',section='face',crease=149,
              attrs={'x':x,'y':y,'bow':bow},density=1.79)
    blink,spread=eye_motion(x,y)
    grid.morph('Blink',np.stack([x*0,-blink*Y,-(.78+.04*blink)*Z*bow],-1))
    grid.morph('Look',np.stack([q*5.8*bow*X,1.6*spread*Y,x*0],-1))
    grid.morph('Surprise',np.stack([x*0,4.5*spread*Y,x*0],-1))
    grid.morph('Focus',np.stack([x*0,-.43*blink*Y,x*0],-1))
    return orient(grid)


def eye_paint(ref,t):
    x,y,bow=[t.get(k) for k in ('x','y','bow')]
    dx=abs(x)-94-1.8*np.sign(x)
    dy=y-385-1.2*np.sign(x)
    r=np.sqrt((dx/22.3)**2+(dy/20.6)**2)
    pupil=fade(r,.43,.32)
    iris=fade(r,1.04,.86)
    base=ref(387+x,y)
    weave=.80+.17*np.cos(18*np.arctan2(dy,dx))**6+.09*np.sin(dx*.37+dy*.35)
    base=mix(base,np.array([.40,.468,.477])*weave[...,None],.39*iris*bow)
    base=mix(base,np.array([.047,.041,.040]),.87*pupil)
    base=mix(base,np.array([.35,.248,.209]),fade(bow,.24,0)*.86)
    shine=g(dx+4.1,3.1)*g(dy+5.3,2.1)*iris
    return mix(base,np.array([.91,.88,.846]),.86*shine)


def eyes(add):
    for i,q in enumerate((-1,1)):
        add(eye(q),(1530+i*249,542,231,469),eye_paint)


def ear(q):
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,55),np.linspace(0,1,31))
    u=np.minimum(1,r/.86)
    s,c=np.sin(a)*u,np.cos(a)*u
    x=189+33*s+7*c-8*g(u-.50,.27)
    y=487+92*c-7*s
    d=1213+63*s-24*c+14*g(u-.44,.25)
    tuck=fade(r,.86,1)
    x+=(178-x)*tuck
    y+=(488+37*c-y)*tuck
    d+=(1212+25*s-d)*tuck
    return orient(Grid('Ida ear '+str(q),space(q*x,y,d),wrap=True,section='face',bones='face',
                       attrs={'d':d,'y':y,'r':u},crease=140))


def ear_paint(ref,t):
    d,y,r=[t.get(k) for k in ('d','y','r')]
    return mix(ref(np.clip(d,1176,1283),np.clip(y,412,565)),
               ref(1172+14*np.sin(d*.014),512+24*np.sin(y*.023)),.32*fade(r,.75,1))


def ears(add):
    for i,q in enumerate((-1,1)):
        add(ear(q),(1530,7+266*i,493,247),ear_paint)


def teeth(f,alt):
    for lower in (False,True):
        for i in range(-5,6):
            idx=abs(i)/5
            x=i*14.8+1.1*lower+.39*np.sin(i*2.3)
            a,v=np.meshgrid(np.linspace(-np.pi,np.pi,16),np.linspace(0,1,9))
            hi,lo=lips(x)
            edge=(lo+3.6+2.2*idx if lower else hi+5.1-4.5*idx)+1.2*np.sin(i*2.27+.5)
            base=lo+25 if lower else hi-24
            y=base+(edge-base)*v
            radius=8.15+.46*np.cos(i*1.39)-1.21*idx**2
            shoulders=abs(np.sin(a))**4
            y+=(1 if lower else -1)*(1.1+1.15*idx)*shoulders*fade(v,.60,.99)
            width=radius*(1-.053*v-.076*fade(v,.77,1))
            xx=x+width*np.sin(a)
            round_end=1-.23*fade(v,.74,1)
            d=depth(xx,y)+20+11*lower-(4.8+1.35*np.sin(np.pi*v))*round_end*np.cos(a)+9.1*idx**2
            def paint(t):
                life=.754+.19*fade(t.v,.12,.84)+.035*np.cos(27*t.u+t.v*1.1)**10
                return life[...,None]*np.array([.710,.655,.563])
            tooth=Grid('Ida tooth',space(xx,y,d),wrap=True,section='face',bones='jaw' if lower else 'face',
                       paint=paint,crease=102,density=1.41)
            reveal=(1-idx**1.8)*fade(v,.26,.92)
            if lower:
                rise,forward=.0031,.0023
            else:
                rise,forward=-.0039,.0019
            tooth.morph('Shout',np.stack([a*0,rise*reveal,forward*reveal],-1))
            f.add(tooth)
        gum(f,lower)
    a,v=np.meshgrid(np.linspace(-np.pi,np.pi,28),np.linspace(0,1,15))
    x=55*np.sin(np.pi*v)**.74*np.sin(a)
    tongue=Grid('Ida tongue',space(x,617+8*np.cos(a),943+89*v),wrap=True,
                section='face',bones='jaw',paint=dye(0x6a3934),crease=103)
    tongue.morph('Shout',np.stack([a*0,.0050*np.sin(np.pi*v),.0022*np.sin(np.pi*v)],-1))
    f.add(tongue)
    for q in (-1,1):
        at=space(q*200,574,1172)
        f.add(torus('Ida ear hoop',at,[q*.92,.10,.35],.009 if not alt else .0056,.0019,
                    seg=27,sides=8,squash=.75,bones='face',section='face',paint=dye(0xbf9a63),crease=116))


def gum(f,lower):
    x,v=np.meshgrid(np.linspace(-82,83,54),np.linspace(0,1,10))
    hi,lo=lips(x)
    sense=1 if lower else -1
    base=(lo+7.6) if lower else (hi-.9)
    y=base+sense*(22*v+3.2*(x/84)**2)
    d=depth(x,y)+27+13*lower+1.7*np.cos(v*4.9)+11*(x/84)**2
    def paint(t):
        ridge=g(t.v-.2,.30)
        return (np.array([.188,.073,.067])+ridge[...,None]*np.array([.119,.058,.048]))
    mesh=orient(Grid('Ida mouth lower gum' if lower else 'Ida mouth upper gum',space(x,y,d),
                     section='face',bones='jaw' if lower else 'face',paint=paint,crease=104))
    f.add(mesh)
