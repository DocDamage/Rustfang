"""The kestrel's feathered skull, orbital tissue and articulated tomial seam."""
import numpy as np

from kit import Grid, orient, tube
from .muck_surface import film, noise
from .pigment import blend
from .sal import fade, g

# Crown, brow, bill hinge, head-to-neck transition and buried collar line.
OUTLINE = np.array([
    (2011, .1, -23, -23), (2004, 37, 33, -71), (1989, 68, 58, -99),
    (1964, 88, 71, -110), (1939, 98, 79, -112), (1913, 99, 77, -110),
    (1888, 97, 72, -105), (1858, 86, 67, -97), (1836, 72, 53, -89),
    (1811, 64, 46, -82), (1784, 67, 47, -80), (1750, 73, 50, -85),
    (1718, 81, 49, -94), (1686, 99, 57, -98)
])
THETA, EYE = .60, 1922


def surface(a,y):
    y,a = np.broadcast_arrays(y,a)
    h,w,front,back = OUTLINE[::-1].T
    x,zf,zb = (np.interp(y,h,v) for v in (w,front,back))
    s,c = np.sin(a),np.cos(a)
    angle = abs(a)
    brow = 9*g(angle-.61,.38)*g(y-(1944+(angle-.64)*17),8.0)
    socket = -5.4*g(angle-THETA,.17)*g(y-EYE,10.6)
    cheek = 8*g(angle-.97,.48)*g(y-1867,16)
    z = (zf+zb+(zf-zb)*c)*.5+(brow+socket+cheek)*fade(c,.17,.71)
    x = s*(x+socket*.61+cheek*.28)
    return np.stack([x,y,z],-1)


def feather_color(ref,t,alt):
    a,y = t.get('a'),t.get('y')
    x,_,z = np.moveaxis(t.P*1000,-1,0)
    c = np.cos(a)
    u = 423+np.clip(x,-102,102)*1.61
    front_v = np.interp(y,[1686,1750,1835,1869,1908,1930,1960,2011],
                        [412,377,328,286,237,185,128,40])+512*alt
    right = 1030-.94*z+101*fade(c,.19,-.8)
    side_v = np.interp(y,[1686,1750,1835,1869,1908,1930,1960,2011],
                       [426,364,329,289,249,194,125,57])+512*alt
    avoid = g(abs(a)-THETA,.20)*g(y-EYE,16)
    front, fdetail = film(ref,u,front_v+28*avoid,4)
    side, sdetail = film(ref,np.clip(right,925,1249),side_v+30*avoid,5)
    feather = blend(side,front,fade(c,.34,.93))
    sharp = blend(sdetail,fdetail,fade(c,.34,.93))
    collar = fade(y,1864,1796)*fade(c,-.17,.67)
    throat = np.array([.651,.559,.467] if not alt else [.595,.551,.509])
    cap = np.array([.392,.263,.169] if not alt else [.19,.20,.246])
    pale = fade(abs(a),.92,.16)*fade(y,1900,1962)
    warm = blend(cap,throat,np.maximum(collar,(pale if not alt else .49*pale)))
    fine = .17*np.sin(x*.92+.13*y+.49*z)+.12*noise(x,y,z,.37)
    pigment = blend(warm,feather,.57+.11*collar)+sharp*.56
    pigment *= (.95+fine*.28)[...,None]
    scar = g(y-1873+.58*(abs(x)-71),1.5)*fade(abs(x),56,63)*fade(abs(x),99,84)*g(abs(a)-.82,.36)
    pigment = blend(pigment,np.array([.40,.246,.22]),.58*scar*(1-.72*alt))
    return np.clip(pigment,.026,.90)


def skull():
    angles = np.r_[np.linspace(-np.pi,-1.45,18,endpoint=False),np.linspace(-1.45,1.45,83),
                   np.linspace(1.45,np.pi,18)[1:]]
    a,y = np.meshgrid(angles,np.linspace(2011,1686,94))
    p = surface(a,y)
    strand = .66*np.sin(a*56+.083*y)+.53*np.cos(a*37-.15*y-.66*np.sin(18*a))
    grain = (1.1*noise(p[...,0],y,p[...,2],.15)+strand)*fade(y,2008,1981)
    p[...,0] += np.sin(a)*grain
    p[...,2] += np.cos(a)*grain
    morph = np.clip((1890-y)/91,0,1)*fade(abs(a),1.9,.53)*fade(y,1710,1825)
    neck = fade(y,1879,1760)
    chest = fade(y,1753,1687)
    jaw = morph*.54

    def weights(_,__):
        return {'face':(1-neck)*(1-jaw),'jaw':(1-neck)*jaw,'neck':neck*(1-chest),'chest':neck*chest}

    m = Grid('head',p*.001,wrap=True,bones=weights,section='face',crease=134,
             attrs=dict(a=a,y=y))
    for key,d in [('Blink',-2.4),('Focus',-5),('Surprise',4.7),('Shout',-2.1)]:
        delta = np.zeros_like(p)
        delta[...,1] = d*g(abs(a)-THETA,.29)*g(y-1928,15)
        m.morph(key,delta*.001)
    return orient(m)


def eye(side,lid):
    a,r = np.meshgrid(np.linspace(-np.pi,np.pi,51),np.linspace(0,1,22))
    s,c = np.sin(a),np.cos(a)
    dx = s*(.229+.143*r if lid else .229*r)
    height = 10.3-1.5*s+.61*side
    hood = (2.6+.95*s)*np.maximum(c,0)
    hh = c*(height+(9-1.4*c)*r if lid else height*r)+5.8*s*(1 if lid else r)
    hh -= hood*(fade(r,.86,.09) if lid else r)
    tilt = .88+.08*side
    edge = 1.2*(1-r)+2.4*g(r-.21,.23) if lid else 1.5+5.4*np.sqrt(1-r*r)
    angular = side*(THETA+dx)
    y = EYE+hh

    def place(angle,y,depth):
        p = surface(angle,y)
        p[...,0] += np.sin(angle)*depth
        p[...,2] += np.cos(angle)*depth
        return p*.001

    m = Grid('Kite eyelid' if lid else 'Kite eye iris',place(angular,y,edge),wrap=True,
             section='face',bones='face',crease=150,attrs=dict(a=angular,y=y,r=r,x=dx*100,h=hh,phase=a))
    for key,scale,move in [('Blink',.018,-3.1),('Focus',.65,-1.7),('Surprise',1.30,2.5),
                            ('Look',1.,0),('Shout',.88,-1.9)]:
        f = fade(r,.92,.18) if lid else 1.
        drift = .035*fade(r,.96,.24)*tilt if key=='Look' and not lid else 0
        depth = edge-(4+13*fade(r,.96,.21))*(key=='Blink' and not lid)
        lean = 5.8*s*(1 if lid else r)
        moved = place(angular+drift,y+f*((hh-lean)*(scale-1)+move),depth)
        m.morph(key,moved-m.P)
    return orient(m)


def iris(_,t,alt):
    x,h,r = [t.get(v) for v in ('x','h','r')]
    u,v = (x+3.5)/13.8,(h+.72)/11.1
    radius = np.hypot(u,v)
    a = np.arctan2(v,u)
    grain = .62+.15*np.sin(41*a+7*radius)+.15*np.sin(73*a-4*radius)+.15*noise(x,h,17*r,.53)
    base = np.array([.331,.495,.632] if not alt else [.565,.371,.174])*grain[...,None]
    base = blend(base,np.array([.043,.049,.058]),fade(radius,.74,1.28))
    base = blend(base,np.array([.013,.016,.018]),fade(radius,.60,.44))
    base += (.44*g(np.hypot(x+4.25,(h-3.0)*1.24),1.29))[...,None]
    return np.clip(base,.01,.90)


def lid_paint(ref,t,alt):
    color = feather_color(ref,t,alt)
    edge = fade(t.get('r'),.49,.02)*.66
    return blend(color,np.array([.084,.074,.069]),edge)


def bill(upper):
    # Width, dorsal/ventral contour and the continuous hook, with the ends sunk into the face.
    if upper:
        rows = [(53,37,1896,1847),(71,37,1896,1850),(91,31,1891,1854),
                (116,24,1885,1854),(136,18,1874,1851),(149,13,1863,1844),
                (158,8,1851,1834),(163,4,1840,1824),(161,.55,1824,1818)]
    else:
        rows = [(54,33,1851,1826),(71,31,1852,1829),(91,26,1853,1830),
                (117,16,1852,1838),(133,11,1848,1840),(146,5,1844,1839),(149,1,1840,1838)]
    t = np.linspace(0,len(rows)-1,58 if upper else 40)
    z,w,top,low = [np.interp(t,np.arange(len(rows)),v)[:,None] for v in np.array(rows).T]
    a = np.linspace(-np.pi,np.pi,69)[None]
    s,c = np.sin(a),np.cos(a)
    xx = w*s
    yy = (top+low+(top-low)*c)*.5-4.1*s*s*fade(z,130,77)
    zz = z+2.9*s*s*g(z-94,32)
    nare = g(abs(xx)-23,7.0)*g(zz-91,6.4)*g(yy-1880,5.7) if upper else np.zeros_like(xx)
    xx -= np.sign(xx)*2.2*nare
    yy -= 1.8*nare
    p = np.stack([xx,yy,zz],-1)*.001
    m = Grid('Kite upper beak' if upper else 'Kite lower beak',p,wrap=True,section='face',
             bones='face' if upper else 'jaw',crease=120,attrs=dict(nare=nare,y=yy,x=xx,z=zz))
    if not upper:
        delta = np.zeros_like(p)
        delta[...,1] = -.010*fade(z,80,151)
        m.morph('Shout',delta)
    return orient(m)


def beak_paint(_,t,alt):
    x,y,z,nare = [t.get(v) for v in ('x','y','z','nare')]
    warm = np.array([.622,.411,.185] if not alt else [.571,.486,.376])
    pale = np.array([.533,.483,.342] if not alt else [.551,.494,.432])
    horn = np.array([.134,.131,.142] if not alt else [.152,.144,.134])
    col = blend(warm,pale,np.maximum(fade(z,86,112),fade(y,1880,1851)))
    col = blend(col,horn,fade(z,104,151)*fade(y,1890,1850))
    lines = .079*noise(x,y,z,.25)+.039*np.cos(.74*x+.16*y+.10*z)
    col = col*(1+lines)[...,None]
    return blend(col,np.array([.060,.039,.022]),.93*fade(nare,.22,.69))


def palate(add,alt):
    p = np.array([(0,1839,69),(0,1836,94),(0,1838,118),(0,1839,141)])*.001
    tomium = tube('Kite tongue',p,np.array([.020,.023,.016,.002]),16,n=23,flat=.24,
                  up=(0,1,0),section='face',bones='jaw',crease=120)
    add(tomium,(1770,494,250,202),lambda _,t: np.array([.258,.098,.118])*
        (.82+.23*np.sin(t.get('along')*7.2))[...,None])
    cavity = tube('Kite palate',[(0,1.844,.071),(0,1.854,.121),(0,1.851,.147)],
                  [.031,.021,.007],11,n=20,flat=.27,section='face',bones='face',
                  up=(0,1,0),crease=121)
    add(cavity,(1770,711,250,185),lambda _,t: np.array([.110,.060,.054])*
        (.73+.23*np.cos(t.get('along')*17))[...,None])


def portrait(add,alt):
    add(skull(),(6,6,1325,1012),lambda ref,t: feather_color(ref,t,alt))
    for i,side in enumerate((-1,1)):
        add(eye(side,True),(1347,6+i*248,211,229),lambda ref,t: lid_paint(ref,t,alt))
        add(eye(side,False),(1574,6+i*248,174,229),lambda ref,t: iris(ref,t,alt))
    add(bill(True),(1347,503,405,296),lambda ref,t: beak_paint(ref,t,alt))
    add(bill(False),(1347,815,405,199),lambda ref,t: beak_paint(ref,t,alt))
    palate(add,alt)
