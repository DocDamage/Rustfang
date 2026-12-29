"""The flight jacket's lapels, tethered scarf and dropped revenant coat."""
import numpy as np

from kit import Grid, curve, unit
from .cut import lined, mix, path
from .jet_hair import flow
from .jet_trim import AQUA, CALICO, GLASS, INK, LEATHER, PLUM, STEEL, VIOLET
from .jet_trim import buckle, cloth, dye, rivet
from .muck_surface import noise
from .sal import fade, g


def marking(u,v,alt):
    def fill(outline):
        outline = np.array(outline)
        shade = np.zeros_like(u,dtype=bool)
        for (x0,y0),(x1,y1) in zip(outline,np.roll(outline,1,axis=0)):
            cut = x0+(v-y0)*(x1-x0)/(y1-y0)
            shade ^= ((v>y0)!=(v>y1))&(u<cut)
        return shade

    if alt:
        return fill([[.621,.159],[.416,.434],[.497,.422],[.378,.748],[.592,.499],[.510,.505]])
    bolt = fill([[.620,.188],[.398,.408],[.487,.390],[.367,.730],[.603,.485],[.510,.510]])
    streak = fill([[.465,.546],[.408,.607],[.434,.592],[.392,.714],[.477,.601],[.451,.623]])
    return bolt|streak


def jacket(f,alt):
    u,v = np.meshgrid(np.linspace(0,1,55 if alt else 63),np.linspace(0,1,31 if alt else 36))
    angle = (.68+.17*v-.17*g(v-.29,.22))*(1-2*u)+2*np.pi*u
    s,c = np.sin(angle),np.cos(angle)
    gap = np.minimum(u,1-u)
    y = 1720-v*(371+14*abs(s))-15*fade(c,.4,.93)+8*np.sin(angle*4.5)*v+(4 if alt else 24)*v**4
    left,right,front,back,power = f.body.at(f.ground-y/(1000*f.k))
    half = (right-left)*f.k*500+9.7+12*g(v-.11,.18)
    near,far = f.Z(front)*1000+11.4,f.Z(back)*1000-10.5
    pleat = 2.4*np.sin(angle*17-23*v)+2.8*np.cos(angle*10+18*v)
    pleat += 3.7*g(gap-.035,.02)*fade(v,.17,.55)+2.5*g(v-.94,.087)
    x = (half+pleat)*np.sign(s)*abs(s)**(2/power)
    z = (near+far)*.5+(pleat+.5*(near-far))*np.sign(c)*abs(c)**(2/power)
    z += 4.9*g(gap,.05)
    p = np.stack([x,y,z],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        a = t.get('angle')
        col = cloth(t,VIOLET if alt else .66*PLUM+.34*INK)
        seam = g(np.minimum(u,1-u)-.004,.010)*.83
        logo = marking(u,v,alt)*fade(np.cos(a),-.19,-.91)
        return mix(col,cloth(t,CALICO if alt else AQUA),np.maximum(.38*seam,.95*logo))

    mesh = Grid('Jet leather flight jacket',p,bones=f.trunk_weights(),paint=paint,tags=('lining',),
                attrs=dict(u=u,v=v,angle=angle),crease=113,density=1.28)
    f.add(mesh)
    lined(f,mesh,0x513447 if alt else 0x2d2836,3.3)
    for side,i in ((-1,-1),(1,0)):
        path(f,'Jet jacket zip welt',p[:,i]*1000+[0,0,1.1],1.94,dye(PLUM*1.35 if alt else CALICO*.85),
             mesh.bones,n=34,seg=7)
        lapel(f,side,p if i==0 else p[:,::-1],mesh.bones,alt)
    wing_collar(f,alt)


def lapel(f,side,shell,weights,alt):
    t = np.linspace(0,1,24)[:,None]
    u = np.linspace(0,1,14)[None]
    rows = shell[np.rint(np.interp(t[:,0],[0,.18,.39,1],[1,5,12,27])).astype(int)]*1000
    extent = np.interp(t[:,0],[0,.15,.22,.38,.69,1],[4,9,1,9,5,1])
    extent = extent[:,None]*(.75 if alt else 1.)
    j = u*extent
    lo = j.astype(int)
    hi = np.minimum(lo+1,rows.shape[1]-1)
    index = np.arange(len(t))[:,None]
    p = rows[index,lo]+(rows[index,hi]-rows[index,lo])*(j-lo)[...,None]
    p[...,2] += 2.6+5.2*np.sin(u*np.pi*.92)*fade(t,1,.24)
    p[...,1] += 5.3*np.sin(u*np.pi*.64)*fade(t,1,.30)
    uu,vv = np.broadcast_arrays(u,t)

    def paint(tex):
        u,v = tex.get('u'),tex.get('v')
        edge = g(u-.94,.041)+g(u-.057,.032)
        stripe = g(u-.56+.21*np.sin(v*8.7+.39*side),.115)*fade(v,.89,.18)
        base = cloth(tex,VIOLET*1.13 if alt else AQUA*.95)
        fold = .24*fade(u,.81,.13)*fade(v,.9,.34)
        return mix(base,cloth(tex,INK),.42*stripe+fold)+.058*edge[...,None]

    grid = Grid('Jet folded lapel facing',p*.001,bones=weights,paint=paint,crease=104,
                flip=side<0,attrs=dict(u=uu,v=vv),density=.93)
    f.add(grid)
    for edge in (p[:,0],p[:,-1]):
        path(f,'Jet piped lapel binding',edge+[0,0,1.5],1.31,dye(VIOLET*1.39 if alt else CALICO*.96),
             weights,n=len(edge),seg=7)
    for row,col in ((3,8),(11,10),(20,8)):
        rivet(f,'Jet throat snap',p[row,col]+[0,0,2.1],3.1,weights,hue=STEEL*1.20)


def wing_collar(f,alt):
    u,v = np.meshgrid(np.linspace(0,1,61),np.linspace(0,1,21))
    a = .78+u*(2*np.pi-1.56)
    s,c = np.sin(a),np.cos(a)
    x = (91+33*(1-v))*s
    z = -30+(88+16*(1-v))*c
    lift = 22*np.cos(2*a+.2)+64*fade(c,.74,-.51)+27*g(abs(s)-.76,.43)
    y = 1756+lift*(1-v)-92*v
    p = np.stack([x,y,z],-1)*.001
    w = f.trunk_weights()
    grid = Grid('Jet raised flight collar',p,bones=w,paint=dye(VIOLET*.80 if alt else PLUM),
                tags=('lining',),crease=104,density=1.17)
    f.add(grid)
    lined(f,grid,0x312637 if alt else 0x29252e,3.0)
    for edge in (p[0],p[:,0],p[:,-1]):
        path(f,'Jet collar piping',edge*1000,1.7,dye(VIOLET*1.19 if alt else LEATHER*1.38),
             w,n=len(edge),seg=6)


def vapor_scarf(f):
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,69),np.linspace(0,1,35))
    r = 89+17*v+4.1*np.sin(17.3*v+1.2*a+1.1*np.sin(a*2.1))
    x = r*np.sin(a)
    z = r*np.cos(a)-18
    y = 1756-83*v+15*np.cos(a+.43)+10*np.sin(a*2.4)
    p = np.stack([x,y,z],-1)*.001
    p[:,-1] = p[:,0]
    f.add(Grid('Jet aqua scarf wrap',p,wrap=True,bones=f.trunk_weights(),paint=dye(AQUA*.94),
               crease=109,density=1.20))
    path(f,'Jet scarf tucked join',[(-64,1727,-84),(-83,1707,-95),(-118,1675,-119)],
         [13,22,12],dye(AQUA),f.trunk_weights(),n=16,seg=13,up=(0,0,1),flat=.41)
    for side in (-1,1):
        right = side>0
        points = [(side*(74 if right else 94),1713,-104),(side*111,1580,-140),
                  (side*174,1393,-166),(side*217,1183,-191),(side*225,1009,-205),
                  (side*(216 if right else 251),813,-173),(side*(234 if right else 252),647,-141)]
        w = flow(f,[f'contrail{side} knot',f'contrail{side} turn',f'contrail{side} hem'],
                 [points[k] for k in (0,2,4,6)],side,1.12,parent='chest',kind='cloth')
        scarf_tail(f,points,w,side)


def scarf_tail(f,points,weights,side):
    t = np.linspace(0,1,46)[:,None]
    u = np.linspace(-1,1,26)[None]
    center = curve(points,len(t))
    tangent = unit(np.gradient(center,axis=0))
    across = unit(np.cross((.20,0,1),tangent))
    up = unit(np.cross(tangent,across))
    w = np.interp(t,[0,.15,.31,.56,.68,.80,.92,1],[15,28,39,44,36,45,25,1.3])
    fold = 5.3*np.sin(16*u+8.7*t)+4.8*np.cos(8*u-15*t)
    rag = np.sin(44*t+11*u)*fade(abs(u),.83,1)*fade(t,.37,.67)*6.4
    end = (14*np.sin(9*u)+12*np.cos(16*u))*fade(t,.76,1)
    p = center[:,None]+across[:,None]*(u*(w+rag))[...,None]+up[:,None]*fold[...,None]
    p += tangent[:,None]*end[...,None]
    u,v = np.broadcast_arrays(u,t)

    def dye_tail(tex):
        a,b = tex.get('u'),tex.get('v')
        ash = .39*fade(b,.42,.98)*fade(abs(a),.91,.99)+.17*fade(b,.83,1)
        return mix(cloth(tex,AQUA),cloth(tex,INK+.074),ash)

    grid = Grid('Jet aqua contrail',p*.001,bones=weights,paint=dye_tail,tags=('lining',),
                attrs=dict(u=u,v=v),crease=108,density=1.18)
    f.add(grid)
    lined(f,grid,0x376d68,1.25)


def long_coat(f):
    for side in (-1,1):
        w = flow(f,[f'revenant{side} belt',f'revenant{side} fall',f'revenant{side} hem'],
                 [(side*108,1310,-96),(side*142,1124,-131),(side*158,856,-162),(side*176,516,-168)],
                 side,.93,parent='hips',kind='cloth')
        coat_tail(f,side,w)


def coat_tail(f,side,weights):
    u,v = np.meshgrid(np.linspace(0,1,24),np.linspace(0,1,27))
    a = side*(.42+.13*v+(np.pi-.53-.22*v)*u)
    s,c = np.sin(a),np.cos(a)
    stream = fade(v,.32,1)
    folds = 7.1*np.sin(a*17+3.6*v)*fade(v,.04,.65)+4*np.cos(25*a-13*v)
    x = (146+77*v+folds+12.4*stream*(side<0))*s
    z = -38-27*v+(157+49*v+folds)*c+37*fade(c,.17,.81)*fade(v,.03,.67)
    y = 1319-v*(741+47*c-54*(side>0))+32*np.sin(32*a)*fade(v,.89,1)
    y -= 58*stream*g(u-.11,.098)-19*stream*g(u-.41,.11)
    p = np.stack([x,y,z],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        cheq = (np.floor(15*u+2*v)+np.floor(18*v))%2
        patch = fade(u,.08,.12)*fade(u,.39,.36)*fade(v,.59,.63)*fade(v,.88,.84)
        if side>0:
            patch = (g(v-.67-.45*u,.026)+g(v-.78-.45*u,.020))*fade(u,.3,.06)
            cheq = np.ones_like(v)
        rims = .89*g(u-.014,.016)+.48*g(v-.94,.054)
        old = mix(cloth(t,VIOLET*(1.06-.13*(side>0))),cloth(t,INK),fade(v,.63,1)*.39)
        return mix(old,cloth(t,CALICO*.83),.81*patch*cheq)+.031*rims[...,None]

    grid = Grid('Jet revenant coat tail',p,bones=weights,paint=paint,tags=('lining',),
                attrs=dict(u=u,v=v),flip=side<0,crease=109,density=1.20)
    f.add(grid)
    lined(f,grid,0x367775,2.7)
    for p in (grid.P[:,0],grid.P[:,-1],grid.P[-1]):
        path(f,'Jet coat leather hem',p*1000,1.48,dye(PLUM*1.25),weights,n=len(p),seg=6)
    for i in (4,15):
        pt = grid.P[i,2]*1000
        buckle(f,'Jet hanging coat clasp',pt+[side*8,0,3],10.1,8.2,weights,STEEL,2.1)
