"""Laced quarry boots, steel toe shoes, knee guards and cargo pockets."""
import numpy as np

from kit import Grid, plate
from .cut import mix, path, ring
from .grade_kit import BRASS, CLAY, DENIM, LEATHER, OCHRE, RUBBER, STEEL
from .grade_kit import alloy, bolt, cloth, fiber, hide, stitching
from .sal import fade, g


def coveralls(f,ref,alt):
    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        cloth = fiber(ref,t,DENIM*.86 if alt else DENIM,alt,'legs')
        smear = .29*g(y-171,108)*fade(np.cos(x*.096+.094*z),-.17,.89)
        fray = g(abs(x)-260-.039*(y-410),2.4)*fade(y,100,210)
        return mix(cloth,CLAY*.82,.48*fray+smear)

    for j in (0,1):
        mesh = trouser(f,j,paint)
        pocket(f,mesh,j,alt)
        boot(f,j,alt)
        hem = mesh.P[-1]*1000
        path(f,'Grade gathered trouser hem',hem,3.7,hide(DENIM*.84),f.leg_weights(j),n=29,seg=6)
        if alt:
            guard(f,j,mesh)


def trouser(f,j,paint):
    side = -1 if j==0 else 1
    leg = f.leg_weights(j)
    x,_,foot_z = f.joints[f'foot{j}'][0]*1000
    _,knee,knee_z = f.joints[f'knee{j}'][0]*1000
    a,y = np.meshgrid(np.linspace(-np.pi,np.pi,48),np.linspace(1016,211,63))
    row = f.ground-y/(f.k*1000)
    l,r,zf,zb,power = f.body.at(row)
    near,rear = f.Z(zf)*1000+8.7,f.Z(zb)*1000-7.6
    half = (r-l)*f.k*500+10.
    s,c = np.sin(a),np.cos(a)
    # Each uncut upper half follows the same center seam and weights. Below it the cloth opens into the leg.
    diverge = fade(y,871,715)
    u = np.maximum(s,0.)
    centre = ((l+r)*.5-f.body.mid(row))*f.k*1000
    px = centre+side*half*u**(2/power)
    pz = .5*(near+rear+(near-rear)*np.sign(c)*abs(c)**(2/power))
    pz -= 49.2*g(y-824,98)*fade(c,.17,.83)
    table = np.array([(190,70,71,79),(230,72,76,82),(280,84,77,75),(344,94,75,68),
                      (413,115,91,76),(495,110,109,84),(561,118,131,82),(644,124,139,86),
                      (714,130,153,95),(789,142,165,98),(1000,154,170,101)])
    h,w,front,back = table.T
    width = np.interp(y,h,w)
    center = foot_z+(knee_z-foot_z)*fade(y,204,knee)
    legx = x+side*width*np.sign(s)*abs(s)**.86
    legz = center+np.sign(c)*abs(c)**.86*np.where(c>.0,np.interp(y,h,front),np.interp(y,h,back))
    legz += 23.7*g(y-713,106)*fade(c,.04,.82)
    x = px+(legx-px)*diverge
    z = pz+(legz-pz)*diverge
    fold = 7.4*np.sin(y*.083-2.7*a)+5.1*np.sin(y*.118+3.1*a)
    fold *= diverge*(.20+.61*g(y-knee+33,132)+.49*g(y-245,52))
    x += side*fold*s
    z += fold*c
    p = np.stack([x,y+4.5*np.sin(a)*diverge,z],-1)*.001
    p[:,-1] = p[:,0]

    def weights(points,g):
        lower = fade(points[...,1],.891,.718)
        values = {name:w*lower for name,w in leg(points,g).items()}
        values['hips'] = values.get('hips',0.)+(1-lower)
        return values

    return f.add(Grid('Grade draped quarry trousers',p,wrap=True,bones=weights,paint=paint,flip=side<0,
                      crease=113,density=1.26))


def pocket(f,mesh,j,alt):
    weights = f.leg_weights(j)
    side = 1 if j else -1
    rings = mesh.P
    c = rings.shape[1]-1
    front = np.argmax(rings[12,:,2])
    use = (front+side*4+np.arange(-3,4))%c
    rows = np.rint(np.linspace(22,34,14)).astype(int)
    p = rings[rows[:,None],use[None]]*1000
    p[...,2] += 7.8+7.7*np.sin(np.linspace(0,np.pi,len(use)))
    p[...,0] += side*8.0
    flap = p[:4]+[0,0,6.5]
    for name,geom,color in [('Grade cargo leather welt',p,LEATHER if alt else DENIM*.90),
                            ('Grade buttoned pocket flap',flap,DENIM*1.11 if alt else LEATHER*1.25)]:
        f.add(Grid(name,geom*.001,bones=weights,paint=hide(color),crease=97,density=1.11))
        for edge in (geom[:,0],geom[:,-1],geom[-1]):
            stitching(f,'Grade cargo seam',edge,weights,CLAY*1.18)
    for c in (2,-3):
        bolt(f,'Grade thigh pocket snap',flap[-2,c]+[0,0,2.3],3.86,weights,hue=BRASS)


def boot(f,j,alt):
    x,_,z = f.joints[f'foot{j}'][0]*1000
    w = f.leg_weights(j)
    foot = f'foot{j}'
    rows = [(279,x,65,z+73,z-78,0),(258,x,71,z+83,z-83,.10),
            (212,x,73,z+89,z-78,.26),(145,x,77,z+133,z-79,.47),(98,x,86,z+179,z-79,.69),
            (66,x,96,z+225,z-85,.82),(45,x,104,z+248,z-86,.93),(25,x,105,z+255,z-89,1.)]

    def leather(t):
        a,v = t.get('a'),t.get('v')
        dusty = fade(v,.52,1.)*(.24+.2*fade(np.sin(a*19+21*v),-.42,.93))
        return mix(cloth(t,LEATHER*.84),cloth(t,CLAY*.88),dusty)

    shell = ring(f,'Grade laced work boot leather',rows,w,leather,30,14,power=2.41,density=1.24)
    welt = [(39,x,103,z+250,z-92,0),(31,x,109,z+263,z-98,.22),
            (11,x,109,z+264,z-98,.77),(1,x,106,z+261,z-97,1.)]
    tread = ring(f,'Grade rubber work boot sole',welt,foot,hide(RUBBER),33,7,power=2.64,density=1.08)
    path(f,'Grade boot stitched leather welt',tread.P[1]*1000,2.7,hide(LEATHER*1.34),foot,n=34,seg=6)
    for a in np.linspace(-np.pi,np.pi,16,endpoint=False):
        s,c = np.sin(a),np.cos(a)
        xx = x+105*np.sign(s)*abs(s)**.76
        zz = z+83+172*np.sign(c)*abs(c)**.76
        line = [(xx-4*s,6,zz-4*c),(xx+4*s,7,zz+4*c),(xx+4*s,19,zz+4*c)]
        path(f,'Grade tread block',line,6.2,hide(RUBBER*.91),foot,n=4,seg=5)
    for i in (7,-8):
        stitching(f,'Grade leather boot saddle seam',shell.P[:,i]*1000,w,CLAY*.98)
    laces(f,x,z,rows,w)
    if alt:
        for k in (-1,0,1):
            tooth(f,x+44*k,58,z+234-15.2*abs(k),foot,.76,'Grade toe cage')
        plate_brow(f,x,z+220,76,foot)
        for i in (-1,1):
            col = 4 if i<0 else -5
            count = shell.P.shape[0]
            region = shell.P[np.rint(np.linspace(.28*count,.66*count,11)).astype(int),col]*1000
            path(f,'Grade boot heel guard',region+[i*2.1,0,-2.1],4.8,alloy(OCHRE*.81,True),w,n=11,seg=6)


def laces(f,x,z,rows,weights):
    h,_,w,front,back,_ = np.array(rows)[::-1].T

    def from_upper(xc,y):
        a,b = np.interp(y,h,front),np.interp(y,h,back)
        u = np.clip(abs(xc-x)/np.interp(y,h,w),0,.94)
        return .5*(a+b+(a-b)*(1-u**2.41)**(1/2.41))

    spans = list(zip(np.linspace(211,107,6),np.linspace(22,37,6)))
    for i,(y,d) in enumerate(spans):
        for side in (-1,1):
            p = (x+d*side,y,from_upper(x+d*side,y)+4)
            bolt(f,'Grade boot lace rivet',p,3.6,weights)
            if i<5:
                ny,nd = spans[i+1]
                q = (x-nd*side,ny,from_upper(x-nd*side,ny)+4)
                arch = (x,(y+ny)/2,from_upper(x,(y+ny)/2)+4.5)
                path(f,'Grade dirting boot lace',[p,arch,q],1.59,hide(CLAY*1.19),weights,n=9,seg=6)


def insert(f,name,polygon,x,y,z,thick,weights,hue=STEEL):
    points = np.asarray(polygon)

    def place(dx,dy,dz):
        return np.stack([x+dx,y+dy,z+dz+8.1*g(dx,27)],-1)*.001

    return f.add(plate(name,points,thick,place,bevel=2.1,rise=2.1,bones=weights,
                       paint=alloy(hue,True),crease=82,density=1.09))


def tooth(f,x,y,z,w,scale,name):
    polygon = np.array([[-19,24],[18,25],[20,12],[11,-27],[-2,-42],[-15,-21],[-21,9]])*scale
    insert(f,name+' steel tooth',polygon,x,y,z,10.7*scale,w,STEEL*1.14)
    bolt(f,name+' bolt',(x,y+20*scale,z+16.1),3.3*scale,w,hue=STEEL)


def plate_brow(f,x,z,y,w):
    polygon = np.array([[-77,2],[-63,17],[49,21],[70,13],[78,-5],[63,-16],[-59,-16],[-79,-9]])
    insert(f,'Grade bolted ochre guard',polygon,x,y,z,9.0,w,OCHRE)


def guard(f,j,mesh):
    x,y,z = f.joints[f'knee{j}'][0]*1000
    index = np.abs(mesh.P[...,1]*1000-(y+44)).argmin(axis=0)
    front = np.max(mesh.P[index,np.arange(mesh.P.shape[1]),2])*1000
    w = f.leg_weights(j)
    plate_brow(f,x,front+5.9,y+58,w)
    for k in (-1,0,1):
        tooth(f,x+k*45,y+28,front+14-8.9*abs(k),w,1.06,'Grade knee wear plate')
