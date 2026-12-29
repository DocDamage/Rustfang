"""Wet eyes, folded auricles and fitted tooth rows for the conductor."""
import numpy as np
from kit import Grid, orient, torus
from .cut import dye, mix
from .delay_face import X,Y,Z,depth,eye_motion,lids,lips,space
from .sal import fade,g


def eye(q):
    u,v=np.meshgrid(np.linspace(0,1,53),np.linspace(0,1,25))
    x=q*(40+101*u)
    hi,lo=lids(x)
    y=hi+(lo-hi)*v
    bow=np.sin(np.pi*u)*np.sin(np.pi*v)
    depth0=depth(x,y)+1.2+3.1*(fade(u,.18,0)+fade(u,.79,1))-8.1*bow
    surface=Grid('Della eye '+str(q),space(x,y,depth0),bones='face',section='face',crease=139,
                 attrs={'u':u,'x':x,'y':y,'bow':bow},density=1.7)
    blink,spread=eye_motion(x,y)
    surface.morph('Blink',np.stack([x*0,-blink*Y,-(.60+.042*blink)*Z*bow],-1))
    surface.morph('Look',np.stack([5.9*bow*X,1.78*spread*Y,x*0],-1))
    surface.morph('Surprise',np.stack([x*0,5.8*spread*Y,x*0],-1))
    surface.morph('Focus',np.stack([x*0,-.38*blink*Y,x*0],-1))
    return orient(surface)


def eyes(add):
    def paint(ref,t):
        x,y,bow=[t.get(key) for key in ('x','y','bow')]
        dx=abs(x)-84+2.4*np.sign(x)
        dy=y-361-1.2*np.sign(x)
        radius=np.hypot(dx/23.9,dy/21.8)
        iris=fade(radius,1.05,.84)
        pupil=fade(radius,.40,.28)
        tone=ref(395+x,y)
        spokes=.78+.13*np.cos(np.arctan2(dy,dx)*22.4)**6+.15*np.sin(dy*.51+dx*.62)
        tone=mix(tone,np.array([.399,.444,.386])*spokes[...,None],.39*iris)
        tone=mix(tone,np.array([.045,.037,.037]),.89*pupil)
        tone=mix(tone,np.array([.312,.230,.208]),fade(bow,.30,0)*.83)
        light=g(dx+4.6,2.56)*g(dy+6,2.33)*iris
        return mix(tone,np.array([.92,.88,.82]),light*.86)
    for i,q in enumerate((-1,1)):
        add(eye(q),(1530+i*245,542,232,469),paint)


def ears(add):
    for i,q in enumerate((-1,1)):
        a,v=np.meshgrid(np.linspace(-np.pi,np.pi,57),np.linspace(0,1,32))
        r=fade(v,0,.86)
        s,c=np.sin(a)*r,np.cos(a)*r
        x=169+38*s+6*c-9*g(r-.44,.26)
        y=458+83*c-5*s
        d=1199+58*s-19*c+16*g(r-.42,.27)
        tuck=fade(v,.86,1)
        x+=(164-x)*tuck
        d+=(1199+32*s-d)*tuck
        y+=(456+55*c-y)*tuck
        mesh=Grid('Della ear '+str(q),space(q*x,y,d),wrap=True,section='face',bones='face',
                  attrs={'d':d,'y':y},crease=139)
        add(orient(mesh),(1530,7+i*262,492,245),lambda ref,t:ref(t.get('d'),t.get('y')))


def teeth(f):
    for lower in (False,True):
        for i in range(-5,6):
            angle,v=np.meshgrid(np.linspace(-np.pi,np.pi,15),np.linspace(0,1,9))
            s,c=np.sin(angle),np.cos(angle)
            u=abs(i)/5
            cx=i*12.6+.81*lower+.62*np.sin(i*2.12)
            hi,lo=lips(cx)
            edge=(lo+5.4+2*u if lower else hi+4.0-4.2*u)+np.sin(i*2.00)
            root=lo+24 if lower else hi-24
            sense=1 if lower else -1
            y=root+(edge-root)*v+sense*2.15*abs(s)**4*fade(v,.63,1)
            x=cx+(6.84+.38*np.cos(1.8*i)-.91*u*u)*(1-.12*fade(v,.53,1))*s
            d=depth(x,y)+23+14*lower+9*u*u-(4.8+1.30*np.sin(np.pi*v))*c*(1-.23*fade(v,.76,1))
            def paint(t,lower=lower):
                sheen=.78+.15*fade(t.v,.16,.78)+.026*np.cos(23*t.u+t.v*.97)**8
                return np.array([.724,.675,.588])*sheen[...,None]*(.88 if lower else 1.)
            tooth=Grid('Della tooth',space(x,y,d),wrap=True,section='face',bones='jaw' if lower else 'face',
                       paint=paint,crease=105,density=1.35)
            reveal=fade(v,.24,.94)*(1-u*u)
            raise_=(.0013 if lower else -.0044)*reveal
            tooth.morph('Shout',np.stack([x*0,raise_,((.0019 if lower else .0036)*reveal)],-1))
            f.add(tooth)
        x,v=np.meshgrid(np.linspace(-68,68,42),np.linspace(0,1,9))
        hi,lo=lips(x)
        y=(lo+8.0+19*v) if lower else (hi-1.8-21*v)
        d=depth(x,y)+(41 if lower else 30)+13*(x/69)**2+1.5*np.cos(v*6.2)
        f.add(orient(Grid('Della mouth gum',space(x,y,d),section='face',bones='jaw' if lower else 'face',
                          paint=dye(0x623a36),crease=112)))
    a,v=np.meshgrid(np.linspace(-np.pi,np.pi,24),np.linspace(0,1,14))
    x=49*np.sin(np.pi*v)**.78*np.sin(a)
    tongue=Grid('Della tongue',space(x,580+8*np.cos(a),920+88*v),wrap=True,
                section='face',bones='jaw',paint=dye(0x754039),crease=109)
    lift=np.sin(np.pi*v)
    tongue.morph('Shout',np.stack([a*0,.0079*lift,.0037*lift],-1))
    f.add(tongue)
    for q in (-1,1):
        f.add(torus('Della brass hoop',space(q*188,527,1173),[.94*q,.13,.26],.0080,.00172,
                    seg=29,sides=7,section='face',bones='face',paint=dye(0xb19761),crease=112))
