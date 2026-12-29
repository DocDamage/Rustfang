"""Worn flight fabrics, stitched trim and optical fittings."""
import numpy as np

from kit import Grid, plate, tube
from .cut import mix, path
from .kite_head import surface
from .muck_surface import film, noise
from .sal import fade, g

DARK = np.array([.164,.157,.176])
NAVY = np.array([.192,.224,.298])
LEATHER = np.array([.271,.209,.173])
COTTON = np.array([.667,.590,.470])
SKY = np.array([.183,.397,.577])
BRASS = np.array([.610,.427,.222])
STEEL = np.array([.483,.466,.433])


def textile(t,hue,wear=1.):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    grime = fade(noise(x,y,z,.025)+.39*noise(x,y,z,.077),.09,.64)
    grain = .085*noise(x,y,z,.31)+.085*np.sin(.62*x+.93*z)*np.sin(.81*y+.38*z)
    streak = .14*noise(x,y,z,.115)
    base = mix(hue,np.array([.352,.287,.217]),.31*grime*wear)
    return base*(.89+streak+grain*.57)[...,None]


def hardware(t,hue=STEEL):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    rust = noise(x,y,z,.107)+.43*noise(x,y,z,.038)
    old = mix(hue,np.array([.316,.234,.148]),.67*fade(rust,.14,.78))
    scrape = fade(np.sin(.28*x+.62*z)*noise(x,y,z,.031),.15,.68)
    return old+.16*scrape[...,None]


def material(hue,metal=False,wear=1.):
    return (lambda t: hardware(t,hue)) if metal else (lambda t: textile(t,hue,wear))


def logo(x,y):
    width = abs(x)
    point = fade(width,.106-.061*fade(y,.04,.31),.04)*fade(y,.25,-.21)
    ledge = 1.1*np.maximum(0,width-.06)
    spread = fade(width,.055,.23)*fade(width,1.02,.89)
    rails = .67*g(y-.22-ledge,.085)+.89*g(y-.40-ledge,.052)+.82*g(y-.52-ledge,.042)
    return fade(point+spread*rails,.34,.73)*fade(y,1.01,.84)


def costume_color(ref,t,alt,area,hue):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    n = t.N[...,2]
    if area=='body':
        u = 284+np.clip(x,-152,152)*.31
        b = 1016-np.clip(x,-152,152)*.30
        v = np.interp(y,[1050,1220,1400,1570,1700],[194,169,140,104,101])
        if alt:
            v = 649+np.interp(y,[1050,1220,1400,1570,1700],[154,114,76,35,4])
    elif area=='leg':
        u = 315+np.clip((abs(x)-124),-38,38)*.36
        b = 1055+np.clip((abs(x)-124),-38,38)*.30
        v = np.interp(y,[0,560,870,1250],[483,378,299,218])
        if alt:
            v += 590+52*fade(y,200,870)
    else:
        u = 331+np.clip(abs(x)-204,-23,30)*.32
        b = 1055+np.clip(abs(x)-204,-23,30)*.32
        v = np.interp(y,[1000,1250,1460,1625],[222,184,146,119])
        if alt:
            v += 561
    photo, d = film(ref,np.where(n<-.25,b,u),v,4.4)
    base = textile(t,hue)
    # Keep the photographed weave and abrasion without baking photographed trim onto the pattern.
    return np.clip(base*.96+photo*.04+.20*d,.018,.88)


def inset_patch(f,name,outline,surface_fit,weights,col,thickness=3.4,metal=False):
    def place(x,y,z):
        return np.stack([x,y,surface_fit(x,y)+z],-1)*.001

    grid = plate(name,outline,thickness,place,bevel=.92,rise=1.4,crease=42,
                 bones=weights,paint=material(col,metal),density=.91)
    return f.add(grid)


def buckle(f,name,center,w,h,weights,col=STEEL,r=2.6,section='body'):
    x,y,z = center
    path(f,name+' buckle',[(x-w,y-h,z),(x+w,y-h,z),(x+w+1,y+h,z),
         (x-w,y+h,z),(x-w,y-h,z)],r,material(col,True),weights,n=12,seg=6,up=(0,0,1)).section = section
    path(f,name+' buckle pin',[(x-w,y-.7,z+2.2),(x+w-2,y+1,z+3)],r*.72,
         material(col,True),weights,n=5,seg=6).section = section


def stud(f,name,center,radius,weights,col=BRASS,axis=(0,0,1),section='body'):
    p = np.array(center)
    pt = np.array([p-1.8*np.array(axis),p+1.2*np.array(axis),p+2.6*np.array(axis)])
    g = tube(name,pt*.001,np.array([radius*.001,radius*.001,radius*.00068]),5,n=11,
             section=section,bones=weights,paint=material(col,True),crease=48,density=.68)
    return f.add(g)


def goggle_eyes(f):
    for s in (-1,1):
        a,r = np.meshgrid(np.linspace(-np.pi,np.pi,43),np.linspace(0,1,21))
        u,v = np.sin(a),np.cos(a)
        phi = s*(.53+u*r*.307)
        y = 1986+r*(16.1+4.4*u)*v-4.1*u*r
        p = surface(phi,y)
        thickness = 17+4.6*g(r-.85,.21)+5.4*np.sqrt(1-r*r)
        p[...,0] += np.sin(phi)*thickness
        p[...,2] += np.cos(phi)*thickness

        def enamel(t):
            r,u,v = [t.get(q) for q in ('r','u','v')]
            edge = fade(r,.76,.88)
            rim = hardware(t,BRASS*.89)
            gold = np.array([.496,.283,.103])
            glass = mix(gold,gold*.34,fade(v,.27,-.82))
            streak = .18*g(v-.12-.34*u,.09)+.08*g(v-.41-.26*u,.053)
            transmitted = .059*np.cos(26*u+17*v)**2*fade(r,.7,.10)
            tone = glass+(streak-transmitted)[...,None]
            return mix(tone,rim,edge)

        f.add(Grid('goggle golden lens',p*.001,wrap=True,bones='face',section='face',paint=enamel,
                   attrs=dict(r=r,u=u,v=v),crease=132,density=1.16))
        edge = p[-1].copy()
        path(f,'goggle bounding rim',edge,3.8,material(BRASS,True),'face',
             n=40,seg=8).section = 'face'
        anchor = surface(s*.881,1982)
        anchor += [s*17,0,14]
        stud(f,'goggle hinge',anchor,8.6,'face',axis=(s*.78,.03,.62),section='face')
    bridge = [surface(phi,1993)+[phi*31,0,22] for phi in (-.27,-.12,0,.12,.27)]
    path(f,'goggle metal bridge',bridge,4.7,material(BRASS,True),'face',n=12,seg=8).section = 'face'
