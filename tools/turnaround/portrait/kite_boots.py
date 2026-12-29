"""Flight boots with stirred leather, shaped soles and metal toe armor."""
import numpy as np

from kit import Grid
from .cut import mix, path, ring
from .kite_trim import BRASS, LEATHER, SKY, STEEL, buckle, material, stud, textile
from .sal import fade, g


def outsole(f,z,x,bone,alt):
    rubber = np.array([.138,.128,.129])
    rows = [(38,x,71,z+175,z-79,0),(32,x,75,z+186,z-83,.27),(21,x,75,z+186,z-83,.68),
            (8,x,70,z+183,z-79,1)]
    r = ring(f,'Kite boot sole',rows,bone,material(rubber),37,5,power=2.65,density=1.04)
    path(f,'Kite boot welt',r.P[1]*1000,2.4,material(LEATHER*.81),bone,n=35,seg=6)
    for i in range(12):
        a = -np.pi+(i+.27)*2*np.pi/12
        s,c = np.sin(a),np.cos(a)
        u = x+68*np.sign(s)*abs(s)**.76
        v = z+49+132*np.sign(c)*abs(c)**.76
        path(f,'Kite boot heel lug',[(u-5*s,9,v-6*c),(u+4*s,12,v+3*c),(u+3*s,21,v+4*c)],
             4.5,material(rubber*.81),bone,n=4,seg=5)
    ring(f,'Kite boot heel block',[(40,x,61,z+18,z-82,0),(29,x,62,z+14,z-84,.22),
         (11,x,60,z+11,z-83,1)],bone,material(rubber*.80),28,6,power=2.9)


def ankle_shell(f,alt,j):
    x,_,z = f.joints[f'foot{j}'][0]*1000
    foot = f'foot{j}'
    weights = f.leg_weights(j)
    wear = LEATHER*.85 if not alt else LEATHER*.79
    rows = [(420,x,59,z+58,z-72,0),(396,x,64,z+72,z-78,.13),(354,x,63,z+69,z-75,.22),
            (292,x,59,z+67,z-66,.38),(240,x,51,z+63,z-58,.54),(187,x,48,z+84,z-60,.64),
            (139,x,52,z+103,z-65,.77),(92,x,61,z+148,z-69,.88),(49,x,70,z+177,z-76,1),
            (36,x,69,z+178,z-77,1)]
    def contour(x,y,z,a,v):
        ripple = (2.8*np.sin(a*5+.082*y)+3.1*np.sin(8*a-.068*y))*g(y-210,100)
        x += np.sin(a)*ripple
        z += np.cos(a)*ripple

    shell = ring(f,'Kite boot leather',rows,weights,material(wear),33,13,power=2.57,shape=contour,density=1.26)
    outsole(f,z,x,foot,alt)
    strap = [(369,x,65,z+77,z-78,0),(361,x,70,z+80,z-79,.20),
             (333,x,68,z+79,z-76,.83),(328,x,63,z+76,z-75,1)]
    ring(f,'Kite boot strap leather',strap,weights,material(LEATHER*.95),29,7,power=2.47)
    buckle(f,'Kite boot strap',(x+(-13 if j else 13),349,z+83),12.8,10.4,weights,BRASS if alt else STEEL)
    for station in (.25,.75):
        i = round((shell.P.shape[1]-1)*station)
        points = shell.P[:,i]*1000
        points[:,0] += (.9 if station>.5 else -.9)
        path(f,'Kite boot saddle seam',points,1.5,material(LEATHER*1.20),weights,n=34,seg=6,up=(0,0,1))
    armor(f,x,z,j,weights,alt,rows)


def armor(f,x,z,j,weights,alt,rows):
    u,v = np.meshgrid(np.linspace(-1,1,21),np.linspace(0,1,30))
    s = 1 if j else -1
    w = 46+19*fade(v,.57,1)-13*fade(v,.12,0)
    xx = x+w*u+s*2*(1-v)
    yy = 230-186*v-6*u*u+14*np.sin(v*np.pi)
    if alt:
        yy += 17*g(v-.23,.14)*(1-abs(u))-16*g(v-.49,.17)*abs(u)
    h,_,width,front,rear,_ = np.array(rows)[::-1].T
    w = np.interp(yy,h,width)
    zf = np.interp(yy,h,front)
    zb = np.interp(yy,h,rear)
    across = np.clip(abs(xx-x)/w,0,.96)
    zz = (zf+zb+(zf-zb)*(1-across**2.57)**(1./2.57))*.5
    zz += 6.5+3.7*(1-abs(u))+2.6*g(v-.34,.13)*g(u,.52)
    p = np.stack([xx,yy,zz],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        edge = fade(abs(u),.76,.98)
        mask = fade(v,.18,.38)*fade(abs(u),.97,.73)
        if alt:
            bright = .93*np.maximum(edge,fade(v,.63,.93))
            return mix(textile(t,LEATHER*.72),textile(t,BRASS),bright)
        return mix(textile(t,STEEL*.63),textile(t,SKY),.91*mask)

    f.add(Grid('Kite toe guard metal',p,bones=weights,paint=paint,crease=109,
               attrs=dict(u=u,v=v),density=1.04))
    for i in (1,-2):
        path(f,'Kite toe plate bind',p[:,i]*1000,1.65,material(BRASS if alt else STEEL*.69,True),
             weights,n=25,seg=5)
    for idx in (5,18,24):
        for j in (4,-5):
            stud(f,'Kite boot armor rivet',p[idx,j]*1000,3.7,weights,BRASS if alt else STEEL)
