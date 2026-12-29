"""Set-in hazel eyes, craggy pinnae, and rigid teeth behind Gus's lips."""
import numpy as np

from kit import Grid, orient, tube
from .grade_face import depth, eyes, lips
from .grade_stone import photo_skin, space
from .muck_surface import noise
from .pigment import blend
from .sal import fade, g


def lid_or_eye(side,lid):
    x0,h0,rx,ry = eyes(side)
    a,r = np.meshgrid(np.linspace(-np.pi,np.pi,53),np.linspace(0,1,22))
    s,c = np.sin(a),np.cos(a)
    slant = -2.32*side*s+1.63*s*s
    aperture = ry*(.92+.23*(1-abs(s)))+1.85*fade(c,-.2,-1)-1.06*fade(c,.02,1)
    if lid:
        x = x0+s*(rx+14.5*r)
        h = h0+slant+c*(aperture+(12.1-3.2*c)*r)
        rise = .61+3.2*g(r-.12,.23)-2.8*fade(r,.49,1)
    else:
        x = x0+s*rx*r
        h = h0+(slant+c*aperture)*r
        rise = 2.43+6.56*np.sqrt(np.maximum(0,1-r*r))
    z = depth(x,h)+rise
    name = 'Grade eyelid' if lid else 'Grade eye iris'
    m = Grid(name,space(x,h,z),wrap=True,section='face',bones='face',crease=140,
             attrs=dict(x=x,h=h,z=z,r=r,px=x-x0,py=h-h0))
    for key,scale,pull,look in [('Blink',.022,2.92,0),('Focus',.60,1.52,-.95*side),('Surprise',1.44,-2.45,0),
                                ('Look',1,-.17,3.90),('Shout',1.10,-1.04,.29*side)]:
        mask = fade(r,.91,.14) if lid else 1.
        tilt_at = slant*(1 if lid else r)
        shift = (0 if lid else fade(r,.98,.24))*look if key=='Look' else look*mask
        xx = x+shift
        hh = h+((h-h0-tilt_at)*(scale-1)+pull)*mask
        hide = (.4+9.1*fade(r,1,0)) if key=='Blink' and not lid else 0.
        m.morph(key,space(xx,hh,depth(xx,hh)+rise-hide)-m.P)
    return orient(m)


def lens(_,t,side):
    x,y,r = [t.get(k) for k in ('px','py','r')]
    u,v = x+2.21*side,y+.52
    radius = np.hypot(u/9.45,v/8.74)
    angle = np.arctan2(v,u)
    rays = .92+.125*np.cos(angle*36+9.7*radius)+.15*np.sin(angle*53+6.2*radius)+.12*noise(u,v,r*24,.42)
    color = np.array([.622,.434,.231])*rays[...,None]
    color = blend(color,np.array([.197,.108,.053]),fade(radius,.72,1.03))
    color = blend(color,np.array([.014,.008,.007]),fade(radius,.51,.401))
    sclera = np.array([.553,.503,.450])*(.69+.26*fade(r,1,.15))[...,None]
    color = blend(sclera,color,fade(radius,1.10,.95))
    light = .51*g(np.hypot(x+3.6,1.3*(y+1.97)),1.12)+.112*g(np.hypot(x-1.6,y+2.8),.73)
    return np.minimum(.92,color+light[...,None])


def lid_color(ref,t,alt):
    x,h,z,r,y = [t.get(k) for k in ('x','h','z','r','py')]
    rock = photo_skin(ref,x,h,z,np.ones_like(x),alt)
    edge = (.25+.23*fade(y,1,-4.7))*fade(r,.32,.01)
    line = .23*g(r-.044,.034)*fade(y,1.2,7.1)
    return blend(blend(rock,np.array([.272,.183,.159]),edge),np.array([.485,.363,.331]),line)


def ear(side):
    a,r = np.meshgrid(np.linspace(-np.pi,np.pi,49),np.linspace(0,1,25))
    u,v = np.sin(a)*r,np.cos(a)*r
    bulge = 8.1*g(r-.72,.121)+3.9*g(r-.43,.15)-5.4*g(r-.28,.12)
    x = 123+11.4*u+5.78*v+bulge-16*fade(r,.82,1.)
    h = 156+38*v+2.1*u
    z = -38+22.3*u-13.4*v
    return orient(Grid('Grade ear',space(side*x,h,z),wrap=True,section='face',bones='face',crease=142,
                       attrs=dict(x=side*x,h=h,z=z,r=r)))


def ear_color(ref,t,alt):
    x,h,z,r = [t.get(k) for k in ('x','h','z','r')]
    base = photo_skin(ref,x,h,z,np.zeros_like(x),alt)
    bruise = .24*g(r-.28,.22)
    return blend(base,np.array([.268,.174,.165]),bruise)


def teeth(upper):
    for i,x in enumerate((-47.6,-39.1,-29.9,-19.3,-8.17,3.33,15.1,26.3,36.1,44.7)):
        width = [4.1,4.2,4.8,5.4,5.6,5.4,5.0,4.6,4.19,4.6][i]
        crown = 9.0+.72*np.sin(1.73*i)+(2.4 if i in (2,7) else 0)
        up,low = lips(x)
        mid = up-5.4 if upper else low+5.4
        back = depth(x,up if upper else low)-16.5-6.3*g(abs(x)-41,12)
        a,b = np.meshgrid(np.linspace(-np.pi,np.pi,19),np.linspace(-np.pi*.5,np.pi*.5,11))
        r = np.cos(b)**.53
        u,v = np.sin(a),np.cos(a)
        xx = x+width*np.sign(u)*abs(u)**.81*r+.74*np.sin(b)*np.sin(i*2.68)
        h = mid+.58*crown*np.sign(np.sin(b))*abs(np.sin(b))**.76
        z = back+(3.6*np.sign(v)*abs(v)**.51-.92*u)*r
        if i in (1,4,8):
            h += 1.9*g(a-.34,.35)*fade(b,-.54,-1.2)
        m = Grid('Grade tooth enamel',space(xx,h,z),wrap=True,section='face',bones='face' if upper else 'jaw',
                 crease=137,attrs=dict(a=a,b=b))
        move = np.zeros_like(m.P)
        move[...,1] = -.0041 if upper else -.0132
        move[...,2] = .0068 if upper else .0048
        m.morph('Shout',move)
        yield orient(m)


def enamel(_,t):
    a,b = t.get('a'),t.get('b')
    grain = .78+.17*np.cos(b)+.047*np.cos(31*a+17*b)*np.sin(23*a-7*b)
    return np.array([.736,.684,.581])*grain[...,None]


def tongue():
    p = np.array([(0,217,25),(0,216,52),(0,215,77),(0,217,92)])
    m = tube('Grade tongue',space(*p.T),[.018,.026,.019,.006],15,n=17,flat=.27,
             up=(0,1,0),bones='jaw',section='face',crease=132)
    move = np.zeros_like(m.P)
    move[...,2] = .0092*fade(m.attrs['along'],.30,.82)
    move[...,1] = -.0094*fade(m.attrs['along'],.12,.48)
    m.morph('Shout',move)
    return m


def face_parts(alt):
    for i,side in enumerate((-1,1)):
        y = 7+211*i
        yield ear(side),(1315,y,241,199),lambda ref,t: ear_color(ref,t,alt)
        yield lid_or_eye(side,True),(1566,y,221,199),lambda ref,t: lid_color(ref,t,alt)
        yield lid_or_eye(side,False),(1800,y,235,199),lambda ref,t,s=side: lens(ref,t,s)
    for upper in (False,True):
        for i,row in enumerate(teeth(upper)):
            yield row,(1319+i*70,447+81*int(upper),57,70),enamel
    def tongue_color(_,t):
        return np.array([.229,.088,.090])*(.87+.12*np.sin(15*t.get('angle')))[...,None]

    yield tongue(),(1320,621,427,265),tongue_color
