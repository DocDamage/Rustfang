"""Mechanical ornaments and real tied hair on Nell's stunt-rider fits."""
import numpy as np

from actor import chain
from kit import Grid, tube, torus, unit
from .boarhat import millimetres
from .cut import dye, path, ring
from .hitchwork import carving
from .pigment import blend
from .sal import fade, g
from .switchface import profile, space

LEATHER=dye(0x2b2427)
RIM=dye(0x9b8580)


def scalp(f,ref,alt):
    a,t=np.meshgrid(np.linspace(-np.pi,np.pi,123),np.linspace(0,1,38))
    c,s=np.cos(a),np.sin(a)
    fringe=224+48*np.sin(a+.46)**2+330*fade(c,.48,-.57)
    if alt:
        fringe-=39*fade(s,.11,.83)*g(c-.12,.76)
    y=57+(fringe-57)*t
    w,low,high=profile(y)
    x=(w+7*np.sin(t*np.pi)**.7)*s
    phase=18*a+11*t+3*np.sin(5*a)
    texture=2.8*np.cos(phase)*np.sin(t*np.pi)**.7
    d=.5*(low+high-(high-low)*c)-(8.3+texture)*c*np.sin(t*np.pi)**.4

    def paint(uv):
        a,y,d,c=[uv.get(n) for n in ('a','y','d','c')]
        x=uv.get('x')
        fr=ref(386+x,104+.62*(y-67))
        safe=np.interp(y,[90,193,360,490,600],[1330,1399,1414,1380,1323])
        side=ref(np.clip(d,955,safe),np.clip(y,88,593))
        col=blend(side,fr,fade(c,.14,.71))
        back=ref(1355+25*np.sin(a*4+y*.013),130+84*np.sin(y*.005)**2)
        col=blend(col,back*.62,fade(c,-.46,-.96)*.9)
        if alt:
            thin=fade(np.sin(a),.11,.91)*g(c-.14,.62)*fade(y,291,383)
            shave=ref(1268+26*np.sin(3*a+y*.005),485+27*np.cos(4*a))*.79
            col=blend(col,shave,thin*.92)
            line=0.
            for x0,y0,x1,y1 in [(1146,368,1223,338),(1223,338,1203,377),(1203,377,1265,353)]:
                r=np.clip(((d-x0)*(x1-x0)+(y-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1)
                dist=np.hypot(d-x0-r*(x1-x0),y-y0-r*(y1-y0))
                line=np.maximum(line,fade(dist,5.6,2.1))
            col=blend(col,np.array([.52,.37,.29]),line*fade(np.sin(a),.35,.94)*.78)
        return col
    f.add(Grid('Nell scalp',space(x,y,d),wrap=True,bones='face',section='face',
               attrs=dict(a=a,y=y,d=d,c=c,x=x),paint=paint,crease=146,density=1.46))


def hair_paint(ref,phase,light):
    def paint(t):
        a,u=t.get('angle'),t.get('along')
        row=105+66*u+22*np.sin(3*a+phase)
        col=ref(1233+80*np.sin(1.17*a+phase)+26*np.sin(4*u+phase),row)
        # Root darkening and fine fibres continue across the tied lock.
        bias=.67+.26*fade(u,.05,.72)+.28*g(np.sin(12*a+2*u+phase),.22)
        bias*=light*(.92+.14*np.sin(27*a-2.1*u+phase)**6)
        return col*bias[...,None]*np.array([1.23,.85,.91])
    return paint


def tail(f,ref,q,big,alt):
    sign='right' if q<0 else 'left'
    if big:
        root=np.array([q*55,1675,-47],float)
        knots=np.array([root,(q*99,1721,-68),(q*144,1688,-99),(q*151,1581,-131),
                        (q*126,1475,-151)])
        if alt:
            knots[:,0]*=1.07
            knots[:,2]-=np.array([6,23,38,49,46])
    else:
        root=np.array([q*55,1670,-45],float)
        knots=np.array([root,(q*85,1698,-62),(q*110,1669,-84),(q*121,1608,-109),
                        (q*101,1537,-133)])
    names=[sign+' tie',sign+' tail',sign+' ends']
    weights=chain(f,names,'face',millimetres(f,[knots[0],knots[1],knots[2],knots[4]]),
                  'hair',q,.94 if big else .83)
    radius=np.array([10,22,32,19,.52])*(1 if big else .84)
    core=tube('Nell pony core',knots*.001,radius*.001,seg=17,n=54,flat=.86,up=(.13,0,1),
              bones=weights,section='face',paint=hair_paint(ref,.4,.89),crease=136,density=1.33)
    f.add(core)
    for j in range(19 if big else 13):
        a=j*2.399963
        w=np.sin(a)
        c=np.cos(a)
        x=np.array([2,18,31,26,29])*w+np.array([0,2,7,16,23])*np.sin(a+.9)
        z=np.array([2,18,23,28,32])*c+np.array([0,3,9,11,23])*np.sin(a-1.5)
        y=np.array([0,10,15,30,48])*np.sin(a+.6)
        end=np.array([q*(17*c-17*w),34*np.cos(a+.7),16*w])
        p=knots+np.stack([x,y,z],-1)
        p[-1]+=end
        scale=.69+.26*np.cos(a*1.6)
        radii=np.array([3.1,9.1,11.3,6.2,.19])*scale
        f.add(tube('Nell tied lock',p*.001,radii*.001,seg=8,n=28,up=(.1,0,1),flat=.53,
                   bones=weights,section='face',paint=hair_paint(ref,a,1.02),crease=135,density=1.15))
    for j in range(5):
        a=.73+j*1.57
        p=knots.copy()
        p[1:,0]+=np.sin(a)*np.array([28,45,39,54])
        p[1:,2]+=np.cos(a)*np.array([23,32,21,29])
        p[-1,1]+=30*np.sin(a)
        f.add(tube('Nell flyaway',p*.001,np.array([.55,1.5,1.1,.88,.12])*.001,seg=6,n=23,
                   up=(0,0,1),flat=.89,bones=weights,section='face',paint=hair_paint(ref,a,.93),
                   crease=135,density=1.15))
    f.add(torus('Nell pony elastic',root*.001,[q*.76,.59,-.35],.016,.0042,seg=26,sides=7,
                bones='face',section='face',paint=LEATHER,crease=114))


def bangs(f,ref,alt):
    base=np.array([(16,1676,37),(-16,1658,64),(-46,1627,74),(-65,1573,73),(-72,1539,67)])
    bones=chain(f,['fringe'],'face',millimetres(f,[base[1],base[-1]]),'hair',-1,.55)
    for i in range(8):
        w=i/7
        p=base+np.array([7-20*w,6-15*w,10*w])
        p[1:,0]+=np.linspace(0,16,4)*w
        p[-1,1]+=(-9+48*w) if not alt else (12+68*w)
        if alt:
            p[:,0]+=7
        r=np.array([6,8.5,10,8,.15])*(1-.31*w)
        f.add(tube('Nell fringe lock',p*.001,r*.001,seg=9,n=27,flat=.36,up=(0,0,1),
                   bones=bones,section='face',paint=hair_paint(ref,.8+i*.82,1.04),
                   crease=144,density=1.24))


def optics(f,alt):
    def tint(t):
        a,row=t.get('a'),t.get('v')
        glow=.69+.13*np.cos(a)+.08*np.sin(3*a+row*.17)**6
        return glow[...,None]*np.array([.29,.101,.122])
    strap=ring(f,'Nell goggle band',[(1653,0,74,69,-80,3),(1650,0,76,71,-84,7),
              (1638,0,78,71,-86,13),(1635,0,75,69,-83,16)],'face',LEATHER,53,4,power=2.4)
    strap.section='face'
    if alt:
        def curve(x,y):
            return 86-.0029*x*x+.11*(y-1650)
        p=[(-70,1636),(-65,1660),(-37,1673),(0,1678),(43,1670),(72,1656),
           (66,1636),(29,1629),(5,1641),(-19,1636),(-43,1629)]
        def coating(t):
            x,y=np.moveaxis(t.get('px'),-1,0)
            glow=.75+.23*fade(y,1631,1679)+.14*g(y-1666+x*x*.003,3.9)
            return glow[...,None]*np.array([.36,.146,.167])
        lens=carving(f,'Nell visor lens',p,curve,2.8,'face',coating,rise=3.1,segments=35)
        lens.section='face'
        frame=path(f,'Nell visor aluminum rim',[(x,y,curve(x,y)+6) for x,y in p[:6]],2.0,
                   RIM,'face',seg=9,n=33,up=(0,0,1),flat=.68)
        frame.section='face'
    else:
        for q in (-1,1):
            ctr=np.array([q*33,1653,74])*.001
            normal=unit(np.array([q*.30,.32,.89]))
            right=unit(np.cross([0,1,0],normal))
            up=np.cross(normal,right)
            f.add(torus('Nell goggle rubber',ctr,normal,.021,.0047,seg=32,sides=8,squash=.74,
                        bones='face',section='face',paint=LEATHER,crease=122))
            mid=ctr+normal*.0048
            f.add(torus('Nell silver goggle rim',mid,normal,.020,.0028,seg=31,sides=8,
                        squash=.74,bones='face',section='face',paint=RIM,crease=130))
            a,v=np.meshgrid(np.linspace(-np.pi,np.pi,45),np.linspace(0,1,18))
            p=mid+.0182*(np.sin(a)*v)[...,None]*right+.0135*(np.cos(a)*v)[...,None]*up
            p+=(.0019-.0017*v*v)[...,None]*normal
            f.add(Grid('Nell goggle lens',p,wrap=True,section='face',bones='face',
                       attrs=dict(a=a,v=v),paint=tint,crease=150,flip=True))
        bridge=path(f,'Nell goggle bridge',[(-14,1654,78),(0,1658,80),(14,1654,78)],
                    3.1,LEATHER,'face',seg=8,n=17,up=(0,0,1),flat=.59)
        bridge.section='face'


def hair(f,ref,alt):
    scalp(f,ref,alt)
    tail(f,ref,-1,True,alt)
    if not alt:
        tail(f,ref,1,False,False)
    bangs(f,ref,alt)
    optics(f,alt)
