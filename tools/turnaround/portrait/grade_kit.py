"""Paint, leather and construction details shared by both quarry-worker wardrobes."""
from pathlib import Path

import numpy as np

from kit import Grid, tube
from .cut import mix, path
from .muck_surface import film, noise
from .pigment import source
from .sal import fade, g

OCHRE = np.array([.759,.518,.212])
CLAY = np.array([.532,.425,.327])
DARK = np.array([.205,.183,.175])
DENIM = np.array([.278,.253,.240])
LEATHER = np.array([.309,.258,.213])
BRASS = np.array([.529,.421,.267])
STEEL = np.array([.449,.418,.389])
RUBBER = np.array([.144,.126,.110])


def wardrobe():
    return source(Path(__file__).resolve().parents[3]/'art/drivers/earthmover-costume.png',(1199,1312))


def cloth(t,dye,wear=.57):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    grime = fade(noise(x,y,z,.023)+.34*noise(x,y,z,.067),.03,.68)
    dust = fade(noise(x,y,z,.018)-.47*noise(x,y,z,.123),.13,.81)
    base = mix(dye,DARK,.48*wear*grime)
    base = mix(base,CLAY,.46*wear*dust)
    weave = .027*np.sin(.671*y+.28*z)*np.sin(.896*x-.28*y)+.079*noise(x,y,z,.119)
    return np.clip(base*(.97+weave)[...,None],.017,.91)


def hide(dye,wear=.63):
    return lambda t: cloth(t,dye,wear)


def fiber(ref,t,dye,alt,zone):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    if zone=='body':
        v = np.interp(y,[550,850,1070,1260,1510],[422,334,263,214,155])
        u = 226+np.clip(x,-169,169)*.38
        rear = 974+np.clip(x,-178,178)*.37
    elif zone=='arms':
        v = np.interp(y,[770,990,1290,1510],[362,288,209,169])
        u = 332+np.clip(abs(x)-395,-57,41)*.29
        rear = 1101+np.clip(abs(x)-395,-44,45)*.31
    else:
        v = np.interp(y,[0,180,460,700,930],[624,576,485,386,312])
        u = 173+np.clip(abs(x)-232,-79,68)*.36
        rear = 891+np.clip(abs(x)-232,-68,72)*.39
    front = fade(t.N[...,2],-.23,.36)
    sample,detail = film(ref,rear+(u-rear)*front,v+656*alt,4.1)
    amount = .03 if zone=='body' else .17
    return np.clip(.988*cloth(t,dye)+.012*sample+amount*detail,.019,.91)


def metal(t,color,painted=False):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    grit = noise(x,y,z,.11)+.46*noise(x,y,z,.287)
    stain = fade(noise(x,y,z,.047)+.51*grit,.19,.78)
    base = mix(color,CLAY*.62,.60*stain)
    chip = fade(noise(x,y,z,.141)+.43*noise(x,y,z,.412),.19,.75)
    streak = g(np.sin(.081*y+.038*x-.049*z),.13)
    if painted:
        base = mix(base,STEEL*.77,.62*chip*fade(noise(x,y,z,.041),.12,.76))
    return np.clip(base*(.89+.17*grit)[...,None]+.079*(chip*streak)[...,None],.026,.86)


def alloy(color,painted=False):
    return lambda t: metal(t,color,painted)


def bolt(f,name,at,radius,bones,axis=(0,0,1),hue=BRASS,section='body'):
    axis = np.asarray(axis)
    p = np.asarray(at)
    points = np.array([p-1.7*axis,p+1.25*axis,p+2.8*axis])*.001
    rad = np.array([radius*.85,radius,radius*.68])*.001
    return f.add(tube(name+' bolt',points,rad,6,n=6,up=(0,1,0),section=section,
                      bones=bones,paint=alloy(hue),crease=63,density=.76))


def stitching(f,name,points,weights,hue=CLAY,section='body'):
    points = np.asarray(points)
    shape = np.sin(np.arange(len(points))*1.2)*.8
    points = points+[0,0,1.35]+np.stack([shape,np.zeros_like(shape),np.zeros_like(shape)],-1)
    m = path(f,name,points,1.13,hide(hue,.42),weights,n=len(points),seg=6)
    m.section = section
    return m


def buckle(f,name,at,w,h,weights,hue=BRASS):
    x,y,z = at
    ring = [(x-w,y-h,z),(x+w,y-h,z),(x+w+.5,y+h,z+.3),(x-w-.8,y+h,z+.3),(x-w,y-h,z)]
    path(f,name+' brass buckle',ring,3.1,alloy(hue),weights,n=15,seg=7)
    path(f,name+' keeper pin',[(x-1.3,y+h,z+1.4),(x+1.5,y-h,z+4.1)],1.94,
         alloy(hue*.88),weights,n=8,seg=7)


def webbing(f,name,points,width,weights,hue=LEATHER):
    p = np.asarray(points)
    u = np.linspace(-1,1,9)[None]
    shape = p[:,None]+np.stack([width*u,0*u,2.1*(1-u*u)],-1)
    shape = np.broadcast_to(shape,(len(p),9,3)).copy()
    vv,uu = np.meshgrid(np.linspace(0,1,len(p)),u[0],indexing='ij')

    def paint(t):
        u,v = t.get('u'),t.get('v')
        threads = g(abs(u)-.83,.044)*fade(np.cos(v*243),.3,.86)
        return mix(cloth(t,hue),cloth(t,CLAY*1.25),.65*threads)

    mesh = Grid(name,shape*.001,bones=weights,paint=paint,attrs=dict(u=uu,v=vv),crease=87,density=.90)
    f.add(mesh)
    return mesh
