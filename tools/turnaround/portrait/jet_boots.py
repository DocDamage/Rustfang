"""Beveled sole, fitted instep shells and raised ankle hardware."""
import numpy as np

from kit import Grid, tube
from .cut import mix, path, ring
from .jet_trim import AQUA, CALICO, GLASS, INK, LEATHER, PLUM, STEEL, VIOLET
from .jet_trim import buckle, cloth, dye, rivet
from .sal import fade, g


def boot(f,j,alt):
    x,_,z = f.joints[f'foot{j}'][0]*1000
    side = 1 if j else -1
    weights = f.leg_weights(j)
    foot = f'foot{j}'
    extra = 5.5*alt
    rows = [(399,x,53+extra,z+59,z-71,0),(381,x,61+extra,z+70,z-76,.12),
            (341,x,60+extra,z+66,z-75,.24),(281,x,53+extra,z+65,z-68,.41),
            (235,x,49+extra,z+69,z-63,.53),(188,x,47+extra,z+82,z-59,.63),
            (137,x,55+extra,z+107,z-63,.77),(91,x,61+extra,z+153,z-68,.88),
            (55,x,67+extra,z+181,z-71,.96),(35,x,68+extra,z+184,z-74,1)]

    def worn(x,y,z,a,v):
        r = (2.9*np.sin(a*8+.105*y)+2.1*np.sin(a*5-.076*y))*g(y-222,109)
        x += np.sin(a)*r
        z += np.cos(a)*r

    def paint(t):
        a,v = t.get('a'),t.get('v')
        turn = np.cos(a)
        hue = VIOLET*.58 if alt else LEATHER*.83
        base = cloth(t,hue)
        trim = g(v-.11-.12*abs(np.sin(a)),.023)*fade(turn,.16,.82)
        return mix(base,cloth(t,AQUA*.73),.92*trim)

    shell = ring(f,'Jet boot shell leather',rows,weights,paint,27,17,power=2.60,shape=worn,density=1.20)
    for k in (1,-2):
        seam = shell.P[:,shell.P.shape[1]//2+7*k]*1000
        seam[:,0] += 1.5*k
        path(f,'Jet boot saddle seam',seam,1.45,dye(LEATHER*1.37),weights,n=34,seg=6)
    sole(f,x,z,extra,foot)
    plate(f,rows,x,j,alt,weights)
    cuff = [(361,x,60+extra,z+75,z-77,0),(355,x,66+extra,z+78,z-81,.16),
            (327,x,64+extra,z+76,z-79,.83),(322,x,59+extra,z+73,z-76,1)]
    band = ring(f,'Jet boot cuff leather',cuff,weights,dye(PLUM*.78),30,7,power=2.41)
    for edge in (1,-2):
        path(f,'Jet ankle woven piping',band.P[edge]*1000,1.45,dye(LEATHER*1.31),weights,n=28,seg=5)
    buckle(f,'Jet calf strap',(x+side*14,340,z+82),13.4,10.1,weights,STEEL)
    if alt:
        for k in (-1,1):
            fin(f,x,z,k,weights)
    else:
        path(f,'Jet heel rail seam',[(x+side*45,121,z-42),(x+side*56,142,z-53),(x+side*61,178,z-61)],
             [2.4,3.2,1.8],dye(AQUA*.82),weights,n=12,seg=7)


def sole(f,x,z,extra,foot):
    base = np.array([.132,.120,.126])
    r = ring(f,'Jet boot outsole',[(39,x,69+extra,z+186,z-77,0),(31,x,73+extra,z+194,z-81,.22),
         (17,x,74+extra,z+193,z-82,.73),(8,x,71+extra,z+191,z-80,1)],foot,dye(base),35,6,power=2.64)
    path(f,'Jet boot welt',r.P[1]*1000,2.3,dye(LEATHER*1.19),foot,n=34,seg=5)
    for i in range(12):
        a = i*2*np.pi/12
        s,c = np.sin(a),np.cos(a)
        px = x+(70+extra)*np.sign(s)*abs(s)**.76
        zz = z+56+137*np.sign(c)*abs(c)**.76
        path(f,'Jet boot outsole lug',[(px-5*s,9,zz-5*c),(px+4*s,12,zz+4*c),(px+4*s,22,zz+4*c)],
             3.7,dye(base),foot,n=4,seg=5)


def plate(f,rows,x,j,alt,weights):
    u,v = np.meshgrid(np.linspace(-1,1,23),np.linspace(0,1,25))
    side = 1 if j else -1
    xx = x+u*(37+25*fade(v,.28,1))+side*5.2*(1-v)
    y = 221-178*v+(11*u if alt else 4*u*u)-5.3*np.sin(v*np.pi)
    h,_,w,fz,bz,_ = np.array(rows)[::-1].T
    width = np.interp(y,h,w)
    front,rear = np.interp(y,h,fz),np.interp(y,h,bz)
    spread = np.clip(abs(xx-x)/width,0,.95)
    z = (front+rear+(front-rear)*(1-spread**2.60)**(1/2.60))*.5
    z += 6.9+3.1*fade(abs(u),.98,.17)
    p = np.stack([xx,y,z],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        ridge = g(v-.53+.18*abs(u),.066)
        outline = fade(abs(u),.69,.97)
        rim = np.maximum(.82*outline,.87*ridge)
        return mix(cloth(t,PLUM*.66 if alt else INK*.91),cloth(t,(CALICO if alt else AQUA)*.77),rim*.91)

    f.add(Grid('Jet instep armor',p,bones=weights,paint=paint,crease=100,
               attrs=dict(u=u,v=v),density=1.17))
    for i in (6,19):
        for j in (3,-4):
            rivet(f,'Jet instep plate',p[i,j]*1000,3.2,weights)
    for edge in (1,-2):
        path(f,'Jet instep welt',p[:,edge]*1000,1.31,dye(PLUM*.98),weights,n=25,seg=6)


def fin(f,x,z,side,weights):
    points = np.array([(x+side*45,189,z-24),(x+side*56,210,z-36),
                       (x+side*66,245,z-43),(x+side*73,277,z-47)])*.001
    f.add(tube('Jet ghost ankle fin',points,np.array([[.004,.013],[.008,.017],[.006,.012],[.0008,.0004]]),
               9,n=16,up=(0,0,1),bones=weights,paint=dye(GLASS*.76),crease=91,density=.93))
