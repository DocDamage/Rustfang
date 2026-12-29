"""Heavy cleated footwear, wrapping straps and knee protection."""
import numpy as np

from kit import Grid, tube
from .crypt_material import CALICO, LEATHER, RUBBER, STEEL, VIOLET, bone, cloth, fire, iron
from .cut import mix, path, ring
from .sal import fade, g


def buckle(f, name, center, width, height, weights):
    x,y,z = center
    points = [(x-width,y-height,z),(x+width,y-height,z),(x+width+1,y+height,z-3),
              (x-width,y+height,z-2),(x-width,y-height,z)]
    path(f,name+' buckle',points,3.7,iron,weights,n=16,seg=7,up=(0,0,1))
    path(f,name+' buckle pin',[(x-width+1,y-1,z+2),(x+width-4,y+1,z+5)],2.7,
         iron,weights,n=5,seg=7,up=(0,1,0))


def sole(f, x, z, foot, alt):
    body = RUBBER*.92 if not alt else LEATHER*.81
    ring(f,'boot solid outsole',[(55,x,143,z+322,z-111,0),(48,x,149,z+333,z-113,.12),
         (38,x,149,z+332,z-113,.25),(18,x,149,z+333,z-112,.81),(9,x,145,z+330,z-110,1)],
         foot,lambda t: cloth(t,body,.02,1.15),50,6,power=2.85,density=1.2)
    ring(f,'boot welt binding',[(57,x,141,z+321,z-109,0),(54,x,145,z+326,z-111,.2),
         (47,x,148,z+331,z-112,.81),(45,x,146,z+329,z-111,1)],
         foot,lambda t: cloth(t,STEEL*.83,.12,.87),46,5,power=2.85,density=1.07)
    for a in np.linspace(-np.pi,np.pi,25,endpoint=False):
        c,s = np.cos(a),np.sin(a)
        u = x+143*np.sign(s)*abs(s)**.71
        v = z+109+220*np.sign(c)*abs(c)**.71
        path(f,'boot sole tread',[(u-2*s,8,v-2*c),(u+6*s,13,v+4*c),(u+3*s,25,v+4*c)],
             [7.3,9.7,6.1],lambda t: cloth(t,body*.80,.08,.57),foot,n=3,seg=6)


def boot(f,alt,j,x,z):
    weights = f.leg_weights(j)
    foot = f'foot{j}'
    sign = 1 if j else -1
    rows = [
        (458,x,84,z+97,z-104,0),(444,x,97,z+108,z-114,.04),
        (421,x,103,z+113,z-115,.09),(378,x,99,z+119,z-106,.18),
        (328,x,94,z+118,z-102,.29),(280,x,89,z+124,z-93,.40),
        (230,x,88,z+142,z-88,.51),(187,x,101,z+184,z-93,.62),
        (155,x,113,z+244,z-97,.74),(117,x,129,z+294,z-103,.83),
        (75,x,138,z+320,z-109,.91),(52,x,142,z+323,z-109,1)
    ]

    def worn(xx,yy,zz,a,v):
        r = 5.1*np.sin(9*a+.071*yy)+2.9*np.sin(7*a-.050*yy)
        r *= .58+g(yy-257,99)
        xx += np.sin(a)*r
        zz += np.cos(a)*r

    def paint(t):
        u,y,v = np.moveaxis(t.P*1000,-1,0)
        stripes = fire((u-x)/179,(y-66)/168)*fade(v-z,123,185)*fade(y,171,103)
        leather = cloth(t,LEATHER*.85 if alt else RUBBER*1.17,.37,1.07)
        return mix(leather,cloth(t,VIOLET*.65,.19,.86),stripes*(0 if alt else .95))

    segments = 36
    shell = ring(f,'Bubba boot leather',rows,weights,paint,segments,15,power=2.65,shape=worn,density=1.36)
    sole(f,x,z,foot,alt)
    front_half = segments//2
    for index,h in enumerate((388,311,235)):
        radius = 100-4*index
        rows = [(h+21,x,radius-5,z+137+9*index,z-118,0),
                (h+16,x,radius+4,z+141+9*index,z-119,.13),
                (h-15,x,radius+4,z+142+9*index,z-122,.84),
                (h-20,x,radius-3,z+141+9*index,z-118,1)]
        strap = ring(f,'boot cinch leather',rows,weights,lambda t: cloth(t,LEATHER,.76,.74),
                     29,10,power=2.36)
        for edge in (1,-2):
            path(f,'boot strap binding',strap.P[edge]*1000,1.8,lambda t: cloth(t,CALICO*.51,.36,.46),
                 weights,n=27,seg=4,up=(0,1,0))
        buckle(f,'boot strap',(x+sign*(19-13*index),h-1,z+145+9*index),20,13,weights)
        if alt:
            guards(f,x,z,h,index,weights)

    if alt:
        for k,(dx,dz) in enumerate(((-86,239),(13,291),(88,239))):
            val = sign*(7+k*2)
            p = np.array([x+dx,102,z+dz])
            points = [p-[0,7,0],p+[val,21,9],p+[val*2,55+11*(k==1),16]]
            grid = tube('boot bone spike',np.asarray(points)*.001,np.array([15,12,.75])*.001,12,n=13,
                        bones=foot,paint=bone,density=.97,up=(0,0,1),crease=108)
            f.add(grid)
    seam = shell.P[:,front_half]*1000
    seam[:,0] += sign*18
    path(f,'boot front seam',seam,2.3,lambda t: cloth(t,LEATHER*1.17,.54,.51),weights,
         n=45,seg=7,up=(0,0,1))


def guards(f,x,z,y,index,weights):
    for k,a in enumerate(np.linspace(-1.44,1.44,7)):
        s,c = np.sin(a),np.cos(a)
        run = np.linspace(-1,1,8)
        height = np.linspace(0,1,6)
        u,v = np.meshgrid(run,height)
        rad = 101-5*index+7*np.sin(np.pi*v)+8*np.sin(np.pi*(u+1)*.5)
        turn = a+.213*u-.093*(1-abs(2*v-1))
        h = y+35-64*v+12*(1-abs(u))-3*np.sin(k*6.6)
        rear = z+(139+9*index)*np.cos(turn)+13*np.sin(np.pi*v)
        across = x+rad*np.sin(turn)
        pts = np.stack([across,h,rear],-1)*.001
        f.add(Grid('shin bone chevron',pts,bones=weights,paint=bone,crease=118,
                   attrs=dict(u=u,v=v),density=.85,tags=('lining',)))


def knee_pad(f,j,x,z,knee):
    weights = f.leg_weights(j)
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,35),np.linspace(0,1,18))
    u = np.sin(a)*v
    w = np.cos(a)*v
    xx = x+u*(94+.021*knee)
    y = knee-6+112*w
    zz = z+197-41*u*u-18*w*w+18*g(v-.65,.34)-24*fade(v,.89,1)
    p = np.stack([xx,y,zz],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        radius = np.hypot(u,v)
        embers = fire(u,(v+.88)*.54)*fade(radius,.82,.71)
        base = mix(cloth(t,RUBBER*.89),cloth(t,VIOLET*.79,.45,.93),.95*embers)
        return mix(base,np.array([.331,.261,.251]),.76*g(radius-.88,.089))

    mesh = Grid('knee knee-pad leather',p,bones=weights,wrap=True,paint=paint,
                attrs=dict(u=u,v=w),crease=118,density=1.22)
    f.add(mesh)
    for dy in (-57,55):
        y0 = knee+dy
        ring(f,'knee leather strap',[(y0+14,x,101,z+155,z-119,0),(y0+11,x,107,z+156,z-125,.13),
             (y0-9,x,106,z+157,z-126,.82),(y0-15,x,101,z+152,z-121,1)],
             weights,lambda t: cloth(t,LEATHER*.83,.75,.73),43,7,power=2.31)


def footwear(f,alt):
    for j in range(2):
        x,_,z = f.joints[f'foot{j}'][0]*1000
        knee = f.joints[f'shin{j}'][0][1]*1000
        boot(f,alt,j,x,z)
        if not alt:
            knee_pad(f,j,x,z,knee)
