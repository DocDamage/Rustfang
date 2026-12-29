"""Kite's scarf and Storm Kestrel's buckled coat, each with independent cloth motion."""
import numpy as np

from kit import Grid, curve, unit
from .cut import lined, mix, path
from .kite_feathers import swing
from .kite_trim import BRASS, COTTON, DARK, LEATHER, NAVY, SKY, buckle, logo, material, stud, textile
from .muck_surface import noise
from .sal import fade, g


def collar(f,alt):
    u,v = np.meshgrid(np.linspace(0,1,57),np.linspace(0,1,18))
    a = .61+u*(2*np.pi-1.22)
    c,s = np.cos(a),np.sin(a)
    r = 84+43*v+9*g(abs(c)-.8,.3)
    x,z = r*s,(.78*r+4*np.cos(4*a))*c-18
    y = 1771+26*fade(c,.85,-.68)+38*g(abs(s)-.70,.46)-v*(104-18*alt)
    y -= (30 if not alt else 17)*fade(c,.25,.91)
    grid = Grid('Kite standing collar',np.stack([x,y,z],-1)*.001,
                bones=f.trunk_weights(),paint=material(NAVY if alt else DARK),
                crease=106,density=1.16)
    f.add(grid)
    lined(f,grid,0x45404a if alt else 0x3a2d38,2.4)
    for p in (grid.P[0],grid.P[:,0],grid.P[:,-1]):
        path(f,'Kite collar braid',p*1000,2.4,material(BRASS if alt else DARK*1.32),
             grid.bones,n=max(12,len(p)),seg=7)
    if alt:
        buckle(f,'Kite throat keeper',(0,1712,98),17,10,grid.bones,BRASS)


def scarf(f):
    weights = f.trunk_weights()
    a,u = np.meshgrid(np.linspace(-np.pi,np.pi,73),np.linspace(0,1,37))
    folds = np.sin(17*u+.67*np.sin(a*3.2)+1.15*a)
    knots = np.maximum(0,np.sin(12*u+3*a))
    r = 100+15*u+3.0*folds+5*g(a+.60,.4)
    x = r*np.sin(a)-8*fade(u,.39,1)
    z = (r*1.02+4.3*knots)*np.cos(a)-12
    y = 1748-76*u+11*np.cos(a+.66)+9*np.sin(a*2.5)+1.2*folds
    p = np.stack([x,y,z],-1)*.001
    p[:,-1] = p[:,0]
    f.add(Grid('Kite scarf folds',p,wrap=True,bones=weights,density=1.25,crease=105,paint=material(COTTON)))
    for i in range(2):
        samples = p[10+15*i].copy()
        samples[...,1] += .0011
        path(f,'Kite scarf cotton hem',samples*1000,1.25,material(COTTON*.78),weights,n=60,seg=6)
    path(f,'Kite scarf tucked knot',[(-85,1728,66),(-94,1705,91),(-103,1690,103),(-112,1668,113)],
         [15,24,21,11],material(COTTON),weights,n=23,seg=15,up=(0,0,1),flat=.48)
    for i,(points,widths) in enumerate((
        ([(-100,1701,97),(-121,1558,123),(-134,1384,136),(-109,1214,146),
          (-112,1048,150),(-146,918,91),(-155,904,90)],[38,47,43,34,23,16,1.9]),
        ([(-66,1729,-111),(-123,1583,-153),(-169,1441,-173),(-203,1308,-193),
          (-217,1181,-204),(-233,1127,-207)],[26,35,37,33,26,1.7])
    )):
        tail = swing(f,[f'scarf{i} head',f'scarf{i} mid',f'scarf{i} tail'],'chest',
                     [points[k] for k in (0,1,3,len(points)-1)],'cloth',-1,.98)
        hanging(f,points,widths,tail,i)


def hanging(f,points,widths,weights,n):
    t = np.linspace(0,1,45)[:,None]
    u = np.linspace(-1,1,27)[None]
    ctr = curve(points,len(t))
    forward = unit(np.gradient(ctr,axis=0))
    side = unit(np.cross([.20,0,1.],forward))
    out = unit(np.cross(forward,side))
    w = np.interp(t,np.linspace(0,1,len(widths)),widths)
    rag = fade(abs(u),.80,.99)*(.49+.51*np.sin(103*t+9*u))
    holes = fade(t,.6,1)*(4*np.sin(38*u+n)+10*np.cos(19*u-.8*n))
    edge = u*(w-7*rag-8*g(t-.81,.1)*g(u+.89,.12))
    ripple = 6.7*np.sin(16*u+12*t)+4.6*np.cos(21*u-17*t)
    stitch = fade(t,.19,.65)
    p = ctr[:,None]+edge[...,None]*side[:,None]+(ripple*(1-.66*stitch))[...,None]*out[:,None]
    p += holes[...,None]*forward[:,None]
    a,b = np.broadcast_arrays(u,t)

    def color(tex):
        u,v = tex.get('u'),tex.get('v')
        edge = g(abs(u)-.90,.033)
        col = textile(tex,COTTON,.85)
        return mix(col,COTTON*.70,.38*edge+.12*fade(v,.64,.97))

    grid = Grid('Kite scarf tail',p*.001,bones=weights,paint=color,tags=('lining',),
                attrs=dict(u=a,v=b),crease=107,density=.96)
    f.add(grid)
    lined(f,grid,0x8d7b65,1.2)


def cape(f):
    u,v = np.meshgrid(np.linspace(0,1,67),np.linspace(0,1,24))
    a = .63+.13*v+u*(2*np.pi-1.26-.26*v)
    s,c = np.sin(a),np.cos(a)
    width = 128+147*fade(v,0,.60)+8*np.sin(a*5)*v
    x = width*s
    # The back slopes farther away than the front, so the split clears the fletching.
    z = -23+c*(108+52*v)+4*np.sin(a*16)*v
    notch = g(a-np.pi,.13)
    drape = fade(v,.15,.99)**1.24
    y = 1704-222*drape-26*abs(s)*v+42*notch*fade(v,.58,1)+10*np.cos(a*5)*v
    p = np.stack([x,y,z],-1)*.001

    def color(t):
        u,v = t.get('u'),t.get('v')
        col = textile(t,NAVY,.87)
        brand = logo((u-.5)*6.6,(.67-v)*2.8)
        brand += .88*logo((u-.18)*23.,(.46-v)*3.1)
        grain = fade(noise(u*300,v*160,u*22,.47),-.7,.20)
        hem = np.maximum(fade(v,.93,.97),fade(np.minimum(u,1-u),.017,.004))
        return mix(col,textile(t,BRASS*.98),np.maximum(.94*hem,.91*brand*(.7+.3*grain)))

    grid = Grid('Kite flight cape',p,bones=f.cape_weights(.60),paint=color,tags=('lining',),
                attrs=dict(u=u,v=v),crease=100,density=1.1)
    f.add(grid)
    lined(f,grid,0x262939,2.5)
    for points in (p[-1],p[:,0],p[:,-1]):
        path(f,'Kite cape piping',points*1000,1.55,material(BRASS*.69),grid.bones,n=len(points),seg=6)


def storm_tails(f):
    for sign in (-1,1):
        chain = swing(f,[f'coat{sign} belt',f'coat{sign} lap',f'coat{sign} hem'],'hips',
                      [(sign*153,1190,-85),(sign*169,996,-123),(sign*174,760,-165),(sign*141,490,-194)],
                      'cloth',sign,.89)
        make_tail(f,sign,chain)


def make_tail(f,sign,weights):
    u,v = np.meshgrid(np.linspace(0,1,38),np.linspace(0,1,33))
    a = sign*(.28+.15*v+u*(np.pi-.44-.25*v))
    s,c = np.sin(a),np.cos(a)
    flare = fade(v,.053,1)
    ridge = 5*np.sin(a*15-1.3*v)+3.9*np.sin(23*a-14*v)
    x = (139+49*flare+ridge)*s
    z = -31-24*v+(139+59*v+ridge)*c
    y = 1279-v*(720+50*c+55*np.cos(3*a))+16*np.sin(5*a)*fade(v,.16,1)
    p = np.stack([x,y,z],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        edge = np.minimum(u,1-u)
        fabric = textile(t,NAVY,.98)
        fold = 1-.12*g(u-.49,.072)*g(v-.35,.3)
        hem = np.maximum(g(v-.973,.018),g(edge-.012,.016))
        return mix(fabric*fold[...,None],textile(t,BRASS*.86),.98*hem)

    grid = Grid('Kite flight coat tail',p,bones=weights,paint=paint,flip=sign<0,tags=('lining',),
                attrs=dict(u=u,v=v),crease=102,density=1.22)
    f.add(grid)
    lined(f,grid,0x2b2630,3.3)
    for p in (grid.P[-1],grid.P[:,0]):
        path(f,'Kite coat hem binding',p*1000,1.55,material(BRASS*.83),weights,n=len(p),seg=6)
    for k,h in enumerate((18,29)):
        p = grid.P[h,1]*1000
        buckle(f,'Kite coat retaining strap',p+[sign*9,0,4],8.6,7.2,weights,BRASS,2.)
        stud(f,'Kite tail fastener',p+[sign*20,-3,2],3.1,weights,BRASS)
