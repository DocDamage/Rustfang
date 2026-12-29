"""The same quarry granite on the head, neck and hands."""
import numpy as np

from .muck_surface import film, noise
from .pigment import blend
from .sal import fade, g

CROWN = 1729
SILVER = np.array([.647,.625,.606])
GRANITE = np.array([.492,.443,.432])
OXIDE = np.array([.651,.431,.181])

# Fissures travel across anatomical planes, with shorter weathered branches on either side of each seam.
RIFTS = (
    [(-89,82),(-73,95),(-81,115),(-72,132),(-88,154),(-94,175)],
    [(-75,129),(-66,136),(-57,145)],
    [(35,205),(26,217),(12,226),(4,244),(-7,259),(-13,267)],
    [(13,225),(-7,230),(-18,239)],
    [(66,41),(63,54),(76,67),(70,85),(79,96)],
    [(93,160),(85,178),(95,195),(88,222)],
    [(-83,211),(-76,232),(-66,238),(-65,260)],
    [(-22,56),(-16,69),(-8,72),(-2,86)],
)


def space(x,h,z):
    return np.stack(np.broadcast_arrays(x,CROWN-h,z),-1)*.001


def path_distance(x,y,points):
    closest = np.full(np.shape(x),1e5)
    for (a,b),(u,v) in zip(points,points[1:]):
        dx,dy = u-a,v-b
        t = np.clip(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0.,1.)
        closest = np.minimum(closest,np.hypot(x-a-t*dx,y-b-t*dy))
    return closest


def face_rifts(x,h,z,c):
    # Two scales of waviness weather the ends and keep the cuts irregular at the texel level.
    p = x+2.18*noise(x,h,z,.098)+1.08*noise(x,h,z,.231)
    q = h+2.4*noise(x,h,z,.103)+.73*noise(x,h,z,.252)
    reach = fade(c,.07,.58)
    active = np.zeros_like(x)
    cuts = np.zeros_like(x)
    for i,line in enumerate(RIFTS):
        d = path_distance(p,q,line)
        w = 1.18+.48*noise(x+21*i,h,z,.145)+.41*np.sin(h*.19+i)
        cut = g(d/np.maximum(.46,w),1.11)
        taper = fade(np.hypot(p-line[0][0],q-line[0][1]),0,6)*fade(np.hypot(p-line[-1][0],q-line[-1][1]),0,7)
        cuts = np.maximum(cuts,cut*taper)
        if i in (0,2,4):
            active = np.maximum(active,g(d/np.maximum(.48,w),.56)*taper)
    return cuts*reach,active*reach


def mineral(x,h,z,alt):
    weather = noise(x,h,z,.044)+.59*noise(x,h,z,.106)
    quartz = fade(noise(x,h,z,.271)+.55*noise(x,h,z,.394),.47,.95)
    mica = fade(noise(x,h,z,.451)-.14*noise(x,h,z,.139),.46,.89)
    pits = .061*noise(x,h,z,.182)+.043*noise(x,h,z,.401)
    base = GRANITE if not alt else GRANITE*np.array([1.05,.99,.993])
    base = base*(.99+.115*weather+pits)[...,None]
    base += .101*quartz[...,None]*np.array([1.,.91,.84])+.061*mica[...,None]
    return np.clip(base,.03,.85)


def skin(ref,t,alt):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    h = CROWN-y
    raw = mineral(x,h,z,alt)
    depth = np.clip(.75+noise(x,h,z,.091)*.27,.43,.96)
    p = x*.69+z*.91+2.7*noise(x,h,z,.165)
    bone = np.sin(h*.059+p*.126)+.51*np.sin(h*.125-p*.053)+.24*np.cos(.091*p+h*.181)
    cracks = .68*g(bone,.089)*fade(noise(x,h,z,.033),-.19,.54)*depth
    # The cast's explicit limbs share colors sampled from the upper neck.
    _,detail = film(ref,329+19*np.sin(x*.19)+.83*z,488+21*np.sin(h*.045)+.21*(z%34)+599*alt,4.8)
    raw = blend(raw,raw*.56,cracks)+.26*detail
    if alt:
        warm = g(bone,.027)*fade(noise(x,h,z,.031),.16,.47)*.72
        raw = blend(raw,OXIDE,warm)
    return np.clip(raw,.02,.88)


def photo_skin(ref,x,h,z,c,alt):
    along = np.array([0,42,78,104,122,145,180,206,237,259,279,317,357,382])
    frontal = np.array([39,89,129,177,208,247,277,308,382,423,446,489,536,554])
    side = np.array([42,83,143,186,215,247,289,321,392,432,450,476,509,530])
    u = 327+1.27*x
    v = np.interp(h,along,frontal)+599*alt
    a = np.clip(970-1.39*z,737,1211)
    b = np.interp(h,along,side)+599*alt
    front,front_detail = film(ref,u,v,5.8)
    profile,side_detail = film(ref,a,b,5.3)
    facing = fade(c,.23,.81)
    smooth = blend(profile,front,facing)
    grain = blend(side_detail,front_detail,facing)
    base = mineral(x,h,z,alt)
    amount = .13+.17*facing*fade(h,380,314)
    raw = blend(base,smooth,amount)+(.36+.16*facing)[...,None]*grain
    cut,warm = face_rifts(x,h,z,c)
    raw = blend(raw,raw*.46,.62*cut)
    if alt:
        raw = blend(raw,OXIDE,.92*warm)
    return np.clip(raw,.015,.9)
