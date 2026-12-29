"""Coat vents, articulated overlapping plates and strapped boots."""
import numpy as np
from kit import Grid, orient
from .barra_material import MAROON,OLIVE,TREAD,leather,lining,steel,wool
from .cut import dye, mix, path, ring
from .hitchwork import bolt,buckle,carving
from .sal import fade, g

EDGE=dye(0xa38761)
LOSS=dye(0x332a25)
STEEL=dye(0x817266)


def hung(f,tails,alt):
    hips=f.trunk_weights()
    legs=[f.leg_weights(0),f.leg_weights(1)]
    def bind(P,grid):
        x,y,z=np.moveaxis(P,-1,0)
        tail=f.coat_weights(f.ground-324/(1000*f.k),.8)(P,grid)
        blend=fade(y,1.071,.935)
        weights=hips(P,grid)
        for name,w in tail.items():
            weights[name]=weights.get(name,0)*(1-blend)+w*blend
        front=fade(z,-.116,-.018)
        drape=fade(y,.950,.557)*(.34+.25*fade(z,.02,-.132))*(1-.82*front)
        gait=fade(y,.954,.666)*(.74+.14*alt)*front*fade(abs(x),.026,.096)
        for name,w in weights.items():
            weights[name]=w*(1-drape-gait)
        left=fade(x,-.046,.046)
        for j,(q,part) in enumerate(((-1,1-left),(1,left))):
            for name,w in tails[q](P,grid).items():
                weights[name]=weights.get(name,0)+w*part*drape
            for name,w in legs[j](P,grid).items():
                weights[name]=weights.get(name,0)+w*part*gait
        return weights
    return bind


def coat(f,sample,alt,w):
    stations=np.array([(1020,152,121,-117,.18,0),(991,151,122,-116,.22,.1),(962,159,124,-121,.23,.14),
        (904,168,127,-129,.21,.22),(837,181,135,-138,.24,.34),(758,195,145,-151,.29,.43),
        (676,211,158,-163,.28,.54),(578,223,158,-173,.32,.65),(480,232,155,-177,.42,.81),
        (392,239,157,-176,.49,.94),(337,235,150,-171,.54,1)])
    if alt:
        stations[-3:,0]-=np.array([5,18,16])
        stations[:,4]+=fade(stations[:,0],980,625)*.123
        stations[:,1]+=22*fade(stations[:,0],938,550)
        stations[:,2]+=18*fade(stations[:,0],934,611)
    r=np.linspace(0,len(stations)-1,41 if alt else 46)
    y,wide,fr,bk,open_,pick=[np.interp(r,np.arange(len(stations)),v)[:,None] for v in stations.T]

    for side in (-1,1):
        u=np.linspace(0,1,37 if alt else 43)[None]
        seam=fade(y,619,330)*(.23 if alt else .09)
        a=side*(open_*(1-u)+(np.pi-seam)*u)
        c,s=np.cos(a),np.sin(a)
        folds=(5.1*np.sin(14*a+.017*y)+2.8*np.cos(23*a-.017*y))*fade(y,992,621)
        folds+=6.8*g(u-.068,.04)*fade(y,980,620)
        x=(wide+folds)*s
        z=.5*(fr+bk)+(.5*(fr-bk)+folds)*c
        hh=y+(25.4*np.cos(a*3.1-.3)+10*c+5.4*np.sin(a*8.1))*fade(y,570,334)
        if not alt:
            hh+=19*fade(y,560,342)*fade(abs(s),.22,.81)
        p=np.stack([x,hh,z],-1)*.001

        def paint(t):
            a,v=t.get('a'),t.get('p')
            c,s=np.cos(a),np.sin(a)
            if alt:
                fr=sample(302+np.sign(s)*(76+47*v+11*np.sin(a)),412+339*v)
                ba=sample(1230-134*s,427+345*v)
                sf=sample(727+54*c,422+359*v)
                cloth=mix(mix(sf,fr,fade(c,.08,.77)),ba,fade(c,-.24,-.79))
                return wool(t,MAROON*.49+np.minimum(cloth,.52)*.51)
            fr=sample(291+np.sign(s)*(45+102*v+19*np.sin(a)),438+274*v)
            ba=sample(1253-152*s,433+313*v)
            sf=sample(757+61*c,424+290*v)
            cloth=mix(mix(sf,fr,fade(c,.04,.72)),ba,fade(c,-.24,-.78))
            return wool(t,OLIVE*.53+np.minimum(cloth,.52)*.47)
        shell=f.add(orient(Grid('Ida lined coat panel',p,bones=w,paint=paint,tags=('lining',),
                                attrs={'a':a,'p':np.broadcast_to(pick,a.shape)},density=1.46)))
        lining(f,shell,0x533632 if alt else 0x514b38,6.3)
        for j in (0,-1):
            path(f,'Ida sewn coat vent welt',p[:,j]*1000,2.70,EDGE,w,
                 seg=6,n=43,up=(0,0,1),flat=.67)
        path(f,'Ida coat hem welt',p[-1]*1000,3.06,EDGE,w,seg=6,n=43,up=(0,1,0),flat=.77)
        for i in range(3):
            xy=p[9:-3,(i+1)*12]*1000
            path(f,'Ida coat seam',xy,1.3,lambda t:wool(t,MAROON if alt else OLIVE),w,
                 seg=5,n=25,up=(0,0,1),flat=.59)


def panels(f,sample,j,q,alt):
    x=q*105
    a,v=np.meshgrid(np.linspace(-1.12,1.12,23),np.linspace(0,1,9))
    weights=f.leg_weights(j)
    tiers=[(681,117,46,118),(566,139,73,126),(452,153,101,134),(338,141,114,129)] if alt else [
        (491,124,94,144),(367,135,101,133)]
    for i,(height,fr,width,span) in enumerate(tiers):
        angle=a+q*(1.00 if not alt else .26)
        s,c=np.sin(angle),np.cos(angle)
        width0=width+(12+17*alt)*v+13*g(np.abs(a)-.6,.38)
        x0=width0*s+x*.83
        z=(fr+7.8*v-9*abs(s))*c
        # The bottom flange curves between the mounting bosses.
        y=height-span*v+9.4*a*a+4.5*np.cos(a*9+i)*v**3
        p=np.stack([x0,y,z],-1)

        def metal(t,i=i):
            a,v=t.get('a'),t.get('v')
            proj=sample(294+35*a if alt else 751+27*a,(467+108*i+51*v) if alt else 694+61*i+26*v)
            field=TREAD*.82+np.minimum(proj,.63)*.18
            return mix(steel(t,field),np.array([.575,.507,.425]),fade(v,.85,.99)*.29)

        grid=f.add(orient(Grid('Ida flexible steel hem panel',p*.001,bones=weights,paint=metal,
                             tags=('lining',),attrs={'a':a,'v':v},density=1.31)))
        lining(f,grid,0x41352d,5.7)

        for col in (5,11,17):
            at=p[6,col]
            n=np.array([s[6,col]*.59,.2,c[6,col]])
            path(f,'Ida hem brass rivet',at+np.array([-3.5,0,2.8,4.8])[:,None]*n,
                 [5.1,5.6,4.3,.26],STEEL,weights,seg=7,n=4,up=(0,1,0))
        path(f,'Ida hem plate rolled edge',p[-1],2.37,STEEL,weights,seg=6,n=22,up=(0,1,0),flat=.65)


def trousers(f,j,q,alt):
    x=q*105
    w=f.leg_weights(j)
    fit=[(937,x,74,104,-126,0),(891,x,78,112,-120,0),(832,x,75,106,-113,0),
         (752,x,71,102,-107,0),(685,x,68,93,-103,0),(606,x,63,92,-92,0),(544,x,58,84,-86,0),
         (486,x,54,86,-90,0),(426,x,53,81,-87,0),(363,x,48,74,-83,0),(303,x,45,62,-79,0),
         (257,x,46,61,-74,0),(197,x,42,54,-66,0)]
    def crease(u,y,z,a,v):
        edit=(2.8*np.sin(.052*y+8.2*a)+2.9*np.cos(.044*y-11.4*a))
        edit*=.42+.87*g(y-520,77)+.65*g(y-283,65)
        u+=edit*np.sin(a);z+=edit*np.cos(a)
        y+=8*np.sin(a*3+.022*y)*g(y-492,92)
    ring(f,'Ida wool trouser leg',fit,w,lambda t:wool(t,np.array([.259,.218,.196])),
         29 if alt else 37,22 if alt else 17,
         shape=crease,density=1.22)


def boot(f,sample,j,q,alt):
    x=q*105
    foot='foot'+str(j)
    w=f.leg_weights(j)
    boots=[(278,x,45,66,-70,840),(260,x,52,72,-75,853),(221,x,47,64,-72,874),
           (181,x,45,65,-69,899),(143,x,47,81,-71,930),(109,x,49,105,-72,953),
           (81,x,54,125,-73,971),(54,x,59,153,-74,984),(33,x,60,169,-73,995),(20,x,59,171,-71,1002)]
    def paint(t):
        a,v=t.get('a'),t.get('v')
        c,s=np.cos(a),np.sin(a)
        xx=(300 if alt else 277)+q*105
        fr=sample(xx+23*s,np.clip(v,849,996))
        re=sample((1228 if alt else 1258)-q*112-21*s,np.clip(v,852,998))
        flank=sample((745 if alt else 754)+47*c,np.clip(v,854,1001))
        p=mix(mix(re,fr,fade(c,-.38,.68)),flank,.73*fade(abs(c),.75,.16))
        return .47*np.minimum(p,.48)+.53*leather(t,alt)
    def crease(u,y,z,a,v):
        bend=(3.4*np.sin(y*.197+np.sin(a*3)*1.2)+2.5*np.cos(y*.116+a*4))*g(y-198,68)
        u+=bend*np.sin(a);z+=bend*np.cos(a)
    ring(f,'Ida leather boot shaft',boots,w,paint,40,11,shape=crease,power=2.78,density=1.42)
    ring(f,'Ida boot sole',[(33,x,59,171,-73,0),(27,x,63,175,-76,0),(13,x,63,175,-75,0),
         (7,x,60,172,-74,0),(6,x,0,53,53,0)],foot,LOSS,45,6,power=3.22,density=1.29)
    for i,z in enumerate(np.linspace(-62,154,8 if alt else 10)):
        harness=59-6*(i==0 or z>148)
        path(f,'Ida boot tread',[(x-harness,10,z),(x+harness,10,z)],5.2,LOSS,foot,
             seg=6,n=4,up=(0,1,0),flat=.58)
    for y,r,z,b in [(238,49,65,-73),(187,47,71,-73),(140,48,80,-72)]:
        ring(f,'Ida boot harness',[(y+10,x,r,z,b,0),(y+6,x,r+4,z+5,b-3,0),
             (y-7,x,r+3,z+5,b-3,0),(y-10,x,r,z,b,0)],w,lambda t:leather(t,alt),
             29,8,power=2.56,density=1.19)
        buckle(f,'Ida boot brass buckle',(x+q*19,y,z+6),(12,10),w)
    if alt:
        toe=[(x-48,47),(x-31,60),(x+28,60),(x+49,46),(x+53,27),(x+27,22),
             (x-30,22),(x-52,28)]
        def depth(u,v):
            return 171-.0047*(u-x)**2-.43*(v-25)-.0034*(v-24)**2
        carving(f,'Ida boot brass toe shell',toe,depth,5,foot,lambda t:steel(t,np.array([.541,.430,.267])),
                4.2,34)
        path(f,'Ida boot brass cap seam',[(u,v,depth(u,v)+2) for u,v in toe[:5]],
             1.8,EDGE,foot,seg=7,n=32,up=(0,0,1))
    else:
        path(f,'Ida boot toe leather welt',[(x-52,41,118),(x-40,34,152),(x,30,167),
             (x+40,34,152),(x+52,41,118)],2.3,EDGE,foot,seg=7,n=41,up=(0,1,0),flat=.71)


def boots(f,ref,sample,alt):
    for j,q in enumerate((-1,1)):
        trousers(f,j,q,alt)
        boot(f,sample,j,q,alt)


def skirt(f,sample,alt,tails):
    coat(f,sample,alt,hung(f,tails,alt))
    for j,q in enumerate((-1,1)):
        panels(f,sample,j,q,alt)
