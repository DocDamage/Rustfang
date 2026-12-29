"""Cut-resistant leather, worn twill, and the milled fittings of Jet's racing kit."""
import numpy as np

from kit import Grid, plate, tube
from .cut import mix, path
from .muck_surface import film, noise
from .sal import fade, g

PLUM = np.array([.352,.242,.328])
VIOLET = np.array([.410,.241,.462])
INK = np.array([.187,.164,.196])
AQUA = np.array([.216,.615,.524])
GLASS = np.array([.274,.753,.664])
CALICO = np.array([.680,.611,.540])
STEEL = np.array([.505,.473,.472])
LEATHER = np.array([.258,.195,.211])


def cloth(t,hue,shine=.85):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    grime = fade(noise(x,y,z,.032)+.35*noise(x,y,z,.102),.09,.67)
    hide = mix(hue,np.array([.342,.277,.254]),.28*grime)
    fine = .076*np.sin(.66*y+.38*z)*np.sin(.89*x+.31*y)+.113*noise(x,y,z,.36)
    streak = .13*noise(x,y,z,.12)
    return hide*(.91+.59*fine*shine+streak)[...,None]


def iron(t,hue):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    trace = .72*noise(x,y,z,.109)+.41*noise(x,y,z,.032)
    metal = mix(hue,np.array([.314,.215,.156]),.72*fade(trace,.12,.68))
    scrape = fade(np.sin(.43*x+.59*z)*noise(x,y,z,.035),.17,.77)
    return metal+.17*scrape[...,None]


def dye(hue,metal=False):
    return (lambda t: iron(t,hue)) if metal else (lambda t: cloth(t,hue))


def skin(t,alt):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    base = np.array([.519,.466,.443] if not alt else [.518,.464,.491])
    pores = .071*noise(x,y,z,.33)+.078*noise(x,y,z,.098)
    tendon = g(x*.82+z*.51,15)*g(y-1208,74)*.05
    return base*(1+pores+tendon)[...,None]


def twill(ref,t,alt,zone,hue):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    normal = t.N[...,2]
    if zone=='torso':
        u = 278+np.clip(x,-137,137)*.31
        b = 1054-np.clip(x,-137,137)*.31
        v = np.interp(y,[1020,1270,1460,1640,1740],[223,188,139,107,86])
        if alt:
            v += 557
    elif zone=='leg':
        u = 300+np.clip(abs(x)-125,-39,39)*.29
        b = 1094+np.clip(abs(x)-125,-34,29)*.27
        v = np.interp(y,[0,556,864,1180],[470,396,299,224])
        if alt:
            v += 579
    else:
        u = 341+np.clip(abs(x)-198,-23,30)*.31
        b = 1100+np.clip(abs(x)-198,-23,30)*.31
        v = np.interp(y,[1000,1250,1460,1625],[223,190,143,121])
        if alt:
            v += 563
    photo,detail = film(ref,np.where(normal<-.25,b,u),v,4.2)
    return np.clip(.95*cloth(t,hue)+.05*photo+.19*detail,.017,.92)


def buckle(f,name,center,w,h,weights,hue=STEEL,r=2.3):
    x,y,z = center
    p = [(x-w,y-h,z),(x+w,y-h,z),(x+w+.8,y+h,z-.9),
         (x-w,y+h,z-1.1),(x-w,y-h,z)]
    path(f,name+' buckle',p,r,dye(hue,True),weights,n=13,seg=7)
    path(f,name+' buckle pin',[(x-w,y-.5,z+1.7),(x+w-1.1,y+.8,z+2.0)],r*.63,
         dye(hue,True),weights,n=6,seg=7)


def rivet(f,name,center,r,weights,axis=(0,0,1),hue=STEEL):
    p = np.asarray(center)
    a = np.asarray(axis)
    mesh = tube(name+' rivet',np.array([p-2*a,p+1.3*a,p+2.7*a])*.001,
                np.array([r,r*.94,r*.64])*.001,6,n=8,bones=weights,
                paint=dye(hue,True),crease=57,density=.67,up=(0,1,0))
    return f.add(mesh)


def patch(f,name,points,fit,bones,paint,rise=3.):
    def place(x,y,z):
        return np.stack([x,y,fit(x,y)+z],-1)*.001

    return f.add(plate(name,points,rise,place,bevel=.91,rise=.75,bones=bones,
                       paint=paint,crease=57,density=.91))


def tape(f,name,center,w,h,bones,hue=LEATHER):
    x,y,z = center
    u,v = np.meshgrid(np.linspace(-1,1,13),np.linspace(-1,1,7))
    p = np.stack([x+w*u,y+h*v,z+2.8*(1-u*u)-.7*v*v],-1)*.001
    f.add(Grid(name+' leather',p,bones=bones,paint=dye(hue),crease=88,density=.68))
    for i in (1,-2):
        path(f,name+' saddle stitch',p[i]*1000,1.05,dye(hue*1.33),bones,n=13,seg=6)
