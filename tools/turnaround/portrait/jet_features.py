"""Fitted orbital rims, natural irises, pinnae and rigid upper/lower tooth rows."""
import numpy as np

from kit import Grid, orient, tube
from .jet_face import depth, eye_axes, lips, space, tone
from .muck_surface import film, noise
from .pigment import blend
from .sal import fade, g


def eye(side,lid):
    cx,h0,width,height = eye_axes(side)
    angle,r = np.meshgrid(np.linspace(-np.pi,np.pi,51),np.linspace(0,1,24))
    s,c = np.sin(angle),np.cos(angle)
    tilt = -1.28*s*side+.27*s*s
    aperture = height*(.94+.15*(1-abs(s)))+1.36*fade(c,-.07,-.94)-.91*fade(c,.22,.93)
    if lid:
        x = cx+s*(width+9.2*r)
        h = h0+tilt+c*(aperture+(7.9-2.11*c)*r)
        rise = .54+2.35*g(r-.15,.22)-2.66*fade(r,.55,1)
    else:
        x = cx+s*width*r
        h = h0+(tilt+c*aperture)*r
        rise = 1.83+2.11*np.sqrt(np.maximum(0,1-r*r))
    z = depth(x,h)+rise
    name = 'Jet eyelid' if lid else 'Jet eye iris'
    m = Grid(name,space(x,h,z),wrap=True,section='face',bones='face',crease=146,
             attrs=dict(x=x,h=h,z=z,dx=x-cx,dy=h-h0,r=r))
    for key,scale,shift,look in [
        ('Blink',.011,2.,0),('Focus',.64,1.2,-.8*side),
        ('Surprise',1.33,-1.8,0),('Look',1,.1,3.1),('Shout',.94,-.4,0)
    ]:
        mask = fade(r,.92,.13) if lid else 1.
        tilt_at = tilt*(1 if lid else r)
        drift = (0 if lid else fade(r,.97,.25))*look if key=='Look' else look*mask
        xx = x+drift
        hh = h+((h-h0-tilt_at)*(scale-1)+shift)*mask
        hide = (3.5+14*(1-r)) if key=='Blink' and not lid else 0
        m.morph(key,space(xx,hh,depth(xx,hh)+rise-hide)-m.P)
    return orient(m)


def lens(_,t,alt,side):
    x,y,r = [t.get(v) for v in ('dx','dy','r')]
    hx,hy = x+1.45*side,y+.67
    rad = np.hypot(hx/6.35,hy/5.91)
    a = np.arctan2(hy,hx)
    fiber = .79+.17*np.cos(a*41+4*rad)+.11*np.sin(a*73-7*rad)+.09*noise(hx,hy,r*61,.38)
    iris = np.array([.226,.365,.352] if not alt else [.254,.371,.346])*fiber[...,None]
    iris = blend(iris,np.array([.066,.098,.087]),fade(rad,.76,1.09))
    iris = blend(iris,np.array([.009,.014,.014]),fade(rad,.60,.432))
    white = np.array([.535,.511,.492])*(.75+.19*fade(r,.93,.11))[...,None]
    color = blend(white,iris,fade(rad,1.13,.96))
    light = .38*g(np.hypot(x+2.61,1.04*(y+1.16)),.72)+.07*g(np.hypot(x+.91,y+2.3),.59)
    return np.minimum(.96,color+light[...,None])


def lid_color(ref,t,alt):
    x,h,z,r = [t.get(k) for k in ('x','h','z','r')]
    base = tone(ref,x,h,z,np.ones_like(x),alt)
    rim = fade(r,.34,.01)*(.29+.18*fade(t.get('dy'),.3,-3.3))
    waterline = .19*g(r-.04,.037)*fade(t.get('dy'),0.,4.2)
    return blend(blend(base,np.array([.257,.188,.185]),rim),np.array([.478,.357,.342]),waterline)


def ear(side):
    a,r = np.meshgrid(np.linspace(-np.pi,np.pi,49),np.linspace(0,1,24))
    u,v = np.sin(a)*np.minimum(r*1.18,1),np.cos(a)*np.minimum(r*1.18,1)
    rim = 4.8*g(r-.73,.125)+3.5*g(r-.39,.18)-5.4*g(r-.24,.15)
    x = 73+11*u+3*v+rim-15*fade(r,.84,1)
    h = 145+29*v+2.5*u
    z = -33+20*u-9*v
    return orient(Grid('Jet ear',space(side*x,h,z),wrap=True,section='face',bones='face',crease=128,
                       attrs=dict(x=side*x,h=h,z=z,r=r)))


def ear_color(ref,t,alt):
    h,z,r = [t.get(k) for k in ('h','z','r')]
    y = np.clip(295+1.6*(h-145),243,376)+652*alt
    col,detail = film(ref,880-.80*z-21,y,3.4)
    base = np.array([.488,.395,.358] if not alt else [.504,.413,.456])
    return blend(base,col,.53*fade(r,.12,.78))+.36*detail


def teeth(upper):
    for i,x in enumerate((-24.5,-19.9,-14.2,-8.1,-2.35,3.45,9.35,14.8,20.0,24.6)):
        width = [2.29,2.61,2.62,2.98,3.28,3.18,2.68,2.58,2.54,2.29][i]
        crown = 6.45+.44*np.sin(i*2.1)+(2.1 if i in (2,7) else 0)
        h0,h1 = lips(x)
        mid = h0-2.7 if upper else h1+4.5
        z0 = depth(x,h0 if upper else h1)-10.5-3.0*g(abs(x)-27,8)
        a,b = np.meshgrid(np.linspace(-np.pi,np.pi,17),np.linspace(-np.pi*.5,np.pi*.5,10))
        s,c = np.sin(a),np.cos(a)
        r = np.cos(b)**.71
        xx = x+width*s*r+np.sin(b)*.51*np.sin(i*3.1)
        h = mid+(.56 if upper else .53)*crown*np.sin(b)
        z = z0+(2.2*c-.83*s)*r+.45*np.sin(b)
        tooth = Grid('Jet tooth enamel',space(xx,h,z),wrap=True,section='face',
                     bones='face' if upper else 'jaw',crease=143,attrs=dict(y=b,u=a))
        d = np.zeros_like(tooth.P)
        d[...,1] = -.0025 if upper else .0017
        d[...,2] = .0041 if upper else .0033
        tooth.morph('Shout',d)
        yield orient(tooth)


def enamel(_,t):
    v,a = t.get('y'),t.get('u')
    bright = .80+.14*np.cos(v)+.023*np.sin(a*17+31*v)
    return np.array([.715,.679,.603])*bright[...,None]


def inner_mouth():
    p = np.array([(0,201,23),(0,201,40),(0,201,57),(0,202,76)])
    p = space(*p.T)
    tongue = tube('Jet tongue',p,[.014,.022,.016,.003],16,n=19,flat=.31,
                  up=(0,1,0),bones='jaw',section='face',crease=124)
    d = np.zeros_like(tongue.P)
    d[...,2] = .0053*fade(tongue.attrs['along'],.38,.88)
    tongue.morph('Shout',d)
    return tongue


def face_parts(alt):
    for i,side in enumerate((-1,1)):
        yield ear(side),(1372,6+i*214,239,198),lambda ref,t: ear_color(ref,t,alt)
        yield eye(side,True),(1629,6+i*214,196,198),lambda ref,t: lid_color(ref,t,alt)
        yield eye(side,False),(1840,6+i*214,192,198),lambda ref,t,s=side: lens(ref,t,alt,s)
    for upper in (False,True):
        for i,arch in enumerate(teeth(upper)):
            yield arch,(1372+66*(i%10),459+83*int(upper),54,70),enamel
    yield inner_mouth(),(1372,632,415,259),lambda _,t: np.array([.270,.103,.128])*(
        .89+.12*np.sin(14*t.get('angle')))[...,None]
