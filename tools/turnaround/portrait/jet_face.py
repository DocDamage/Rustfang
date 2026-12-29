"""Jet Hollow's common male cranium, cheek planes and asymmetrical smirk."""
import numpy as np

from kit import Grid, orient
from .muck_surface import film, noise
from .pigment import blend
from .sal import fade, g

CROWN = 2026
OUTLINE = np.array([
    (0,.1,-20,-20),(6,28,9,-52),(18,53,35,-81),(32,68,54,-98),
    (51,74,65,-107),(70,77,72,-111),(86,79,72,-110),(101,77,71,-110),
    (117,74,70,-109),(136,76,67,-105),(153,78,67,-102),(168,74,73,-99),
    (185,67,73,-96),(203,61,71,-91),(220,54,73,-85),(235,44,70,-79),
    (245,36,60,-77),(255,44,45,-76),(268,47,35,-80),(287,48,34,-86),
    (306,56,36,-96),(329,76,56,-108),(347,95,63,-119),
])
SOURCES = np.array([
    (0,109,104),(37,151,150),(73,212,205),(105,255,251),(127,279,281),
    (148,315,314),(168,347,344),(191,383,380),(213,423,419),
    (239,467,463),(259,491,484),(285,528,520),(318,583,561),(347,603,580)
])
BASE = np.array([[.518,.460,.442],[.508,.454,.488]])


def space(x,h,z):
    return np.stack(np.broadcast_arrays(x,CROWN-h,z),-1)*.001


def outline(h):
    at,*m = OUTLINE.T
    i = np.clip(np.searchsorted(at,h)-1,0,len(at)-2)
    span = at[i+1]-at[i]
    u = np.clip((h-at[i])/span,0,1)
    for value in m:
        slope = np.gradient(value,at)
        yield value[i]+(value[i+1]-value[i])*fade(u,0,1)+span*u*(1-u)*(slope[i]*(1-u)-slope[i+1]*u)


def lips(x):
    u = np.clip(abs(x-.95)/31.1,0,1)
    # The stronger cheek dimple pulls one corner up without widening the whole mouth.
    gap = (1-u*u)*(.52+.72*g(x-9,15.1))
    line = 190.6-3.36*u**1.7-.052*x+.52*np.cos(x*.113)
    return line-gap,line+gap


def eye_axes(side):
    return side*32.4-1.7,110.2+.42*side,12.65,4.35+.17*side


def relief(x,h):
    u = abs(x)
    n = x-1.0-.9*np.sin(h*.035)
    nose = 16.8*g(n,11.8)*g(h-124,36)+24.7*g(n,14.1)*g(h-147,15.5)
    nose += 11.2*g(abs(n)-12,5.8)*g(h-154,9)-8.2*g(abs(n)-10.8,4.4)*g(h-158.2,3.9)
    nose += 5.4*g(n,5.4)*g(h-158.1,5.0)
    ridge = 8.9*g(u-32,20)*g(h-94+.22*(u-32),10.8)-10.3*g(u-33,14)*g(h-111,12.8)
    ridge += 6.9*g(u-36,13.8)*g(h-113,7.2)+3.3*g(u-41,13.5)*g(h-127,10.2)
    eye_fold = -2.4*g(h-124+.13*(u-32),2.15)*g(u-37,13.3)
    cheek = 14.1*g(u-52,18.0)*g(h-145,19.1)+5.5*g(u-64,11.7)*g(h-172,25)
    cheek -= 4.0*g(u-47,13)*g(h-187,17)
    crease = -2.0*g(u-23-.47*(h-158),4.4)*g(h-169,11.8)-1.8*g(u-31,5.6)*g(h-185,6.9)
    upper,lower = lips(x)
    mouth = (4.1*g(h-upper+3.4,5.9)+5.6*g(h-lower-3.8,6.2))*g(x-1,28)
    mouth += 3.4*g(x,32)*g(h-188,19)-4.0*g(x,30)*g(h-208,7.8)
    chin = 5.9*g(x-2,28)*g(h-224,13.3)+2.0*g(x,16)*g(h-239,16)
    neck = 8.1*g(u-21-(h-280)*.32,8.9)*g(h-293,42)+4.1*g(x,8)*g(h-292,12.3)
    return nose+ridge+eye_fold+cheek+crease+mouth+chin+neck


def depth(x,h):
    w,front,back = outline(h)
    c = np.sqrt(1-np.clip(x/np.maximum(.1,w),-.999,.999)**2)
    return .5*(front+back+(front-back)*c)+fade(c,.12,.85)*relief(x,h)


def scalp(h,a):
    c = np.cos(a)
    reach = 42+144*fade(c,.7,-.87)+10*g(a+.14,.29)+4.6*np.sin(22*a)+2.5*np.cos(39*a)
    return fade(h,reach+7,reach-6)


def head():
    angles = np.r_[np.linspace(-np.pi,-1.25,23,endpoint=False),np.linspace(-1.25,1.25,121),
                   np.linspace(1.25,np.pi,24)[1:]]
    rows = np.unique(np.r_[np.linspace(0,93,29),np.linspace(95,130,22),np.linspace(131,171,18),
                           np.linspace(172,210,36),np.linspace(211,281,23),np.linspace(284,347,15)])
    a,v = np.meshgrid(angles,rows)
    c,s = np.cos(a),np.sin(a)
    face = fade(c,.18,.78)
    w,_,_ = outline(v)
    upper,lower = lips(w*s)
    seam = fade(v,189.2,193.2)
    h = v+((upper-189.2)*(1-seam)+(lower-193.2)*seam)*face*fade(v,164,180)*fade(v,218,204)
    w,f,b = outline(h)
    x = w*s
    z = (f+b+(f-b)*c)*.5+face*relief(x,h)
    cavity = fade(v,188.4,190.8)*fade(v,193.9,191.5)*fade(abs(x-.95),31.8,24)*face
    z -= 37*cavity
    for side in (-1,1):
        cx,cy,rx,ry = eye_axes(side)
        tilt = -1.28*(x-cx)/rx*side
        radius = ((x-cx)/(rx+4.1))**2+((h-cy-tilt)/(ry+4.2))**2
        z -= 7.9*fade(radius,1.27,.11)*face
    # Lift the side of the mandible to the pinna and smooth into the sternomastoid plane.
    h -= 22*fade(c,.80,-.31)*fade(v,188,239)*fade(v,304,231)
    growth = scalp(v,a)*fade(v,1,18)
    bulk = 4.5+3.8*g(v-50,39)*fade(c,-.01,.85)+.7*np.sin(29*a+.087*v)
    x += s*growth*bulk
    z += c*growth*bulk
    h -= .52*bulk*growth*fade(v,139,24)
    grain = noise(x,h,z,.21)
    z += .57*grain*face*fade(v,190,139)
    jaw = np.maximum(seam*fade(abs(x),32,23)*face*.87,fade(v,177,224)*fade(z,-21,66))*fade(v,292,237)
    neck = fade(v,231,300)
    chest = fade(v,298,347)
    j = jaw*(1-neck)

    def bones(_,__):
        return {'face':(1-neck)*(1-jaw),'jaw':j,'neck':neck*(1-chest),'chest':neck*chest}

    m = Grid('head',space(x,h,z),wrap=True,section='face',bones=bones,crease=156,
             attrs=dict(a=a,h=h,c=c,v=v,x=x,z=z,cavity=cavity))
    eyelid = g(abs(x)-33,18)*g(h-109,12)*face
    brow = g(abs(x)-36,22)*g(h-92,12)*face
    for name,dx,dy,dz in [
        ('Blink',0,5.8*eyelid,-.84*eyelid),('Focus',-.8*np.sign(x)*brow,2.6*brow,1.8*brow),
        ('Surprise',0,-4.9*brow-2.4*eyelid,.65*brow),
        ('Look',1.3*eyelid,0,0),
        ('Shout',.026*x*g(v-192,22)*face,
         (1.74*seam-5.5*(1-seam))*g(v-191,19)*fade(abs(x),34,20)*face,
         .8*g(v-186,17)*face)
    ]:
        m.morph(name,np.stack(np.broadcast_arrays(dx,-dy,dz),-1)*.001)
    return orient(m)


def tone(ref,x,h,z,c,alt):
    front = fade(c,.28,.85)
    u = 308+1.43*x+3.2*g(h-217,55)
    frow = np.interp(h,SOURCES[:,0],SOURCES[:,1])+656*alt
    srow = np.interp(h,SOURCES[:,0],SOURCES[:,2])+648*alt
    eye = g(abs(x)-34,18)*g(h-110,14)
    lip = g(x,35)*g(h-192,11)
    overlaps = 24*eye+23*lip
    fc,fn = film(ref,u,np.clip(frow+overlaps,112+621*alt,597+656*alt),4.6)
    u = np.clip(825-1.43*z,664,981)
    pc,pn = film(ref,u,np.clip(srow+17*eye+21*lip,135+617*alt,567+648*alt),5.0)
    raw = blend(pc,fc,front)
    grain = blend(pn,fn,front)
    feature = .32*fade(c,-.24,.78)*fade(h,317,247)+.20*front
    base = BASE[int(alt)]*(.985+.062*noise(x,h,z,.22)+.066*noise(x,h,z,.065))[...,None]
    result = blend(base,raw,feature)+grain*(.33+.63*feature)[...,None]
    dim = .095*g(abs(x)-34,19)*g(h-119,9.4)+.086*g(abs(x)-48,19)*g(h-180,21)
    result *= 1-dim[...,None]*front[...,None]
    return np.clip(result,.03,.9)


def pigment(ref,t,alt):
    x,h,z,c,a,v,q = [t.get(k) for k in ('x','h','z','c','a','v','cavity')]
    base = tone(ref,x,h,z,c,alt)
    f = fade(c,.30,.83)
    upper,lower = lips(x)
    rim = .38*(g(h-upper+2.1,3.2)+g(h-lower-2.4,3.9))*g(x,26)*f
    base = blend(base,np.array([.420,.275,.287] if not alt else [.436,.301,.351]),rim)
    u = abs(x)
    brow = fade(u,15,22)*fade(u,54,42)*g(h-94+.13*(u-31)+2.7*g(u-35,13),2.08+.06*(51-u))
    brows = .57+.32*np.sin(.84*x+2.11*h)+.11*np.sin(1.327*x+3.07*h)
    base = blend(base,np.array([.142,.119,.111] if not alt else [.153,.128,.150]),.65*brow*brows*f)
    nare = g(abs(x-1)-10.6,3.4)*g(h-158.8,3.1)*f
    base = blend(base,np.array([.080,.051,.047]),.78*fade(nare,.27,.79))
    base = blend(base,np.array([.064,.026,.035]),.95*fade(q,.064,.72))
    hair = scalp(v,a)
    col,fn = film(ref,317+152*np.sin(a),110+.45*v+634*alt,4.)
    shade = np.array([.198,.298,.296] if not alt else [.262,.230,.337])
    root = (shade*.74+.26*col+.41*fn)*(1+.085*np.sin(92*a+.086*h))[...,None]
    return blend(base,np.maximum(.024,root),hair)


def portrait(add,alt):
    from .jet_features import face_parts
    add(head(),(6,6,1350,1012),lambda ref,t: pigment(ref,t,alt))
    for grid,rect,color in face_parts(alt):
        add(grid,rect,color)
