"""Grease-stained apron, functional pocket, and Inferno's recessed stove."""
import numpy as np

from actor import chain
from kit import Grid, torus
from .boarhat import brass, millimetres
from .cut import dye, lined, path, ring
from .hitchwork import bolt, buckle, carving, webbing
from .sal import fade, g

STEEL=dye(0xa7a39a)
IRON=dye(0x433630)


def apron_weights(base,tail,ties=False):
    def weigh(P,grid):
        x,y,z=np.moveaxis(P,-1,0)
        # The cloth links run down the apron. Measure height along that chain,
        # regardless of how far a panel wraps around Gino's waist.
        along=np.zeros_like(P)
        along[...,1]=np.minimum(y,1.086)
        along[...,2]=.296
        side=fade(abs(x),.14,.266)*fade(z,.282,.08)
        centre=fade(abs(x),.112,.035)*fade(y,.801,.566)
        sway=.76 if ties else .65*side+.12*centre
        mix=fade(y,1.086,.963)*sway
        weights={name:w*(1-mix) for name,w in base(P,grid).items()}
        for name,w in tail(along,grid).items():
            weights[name]=weights.get(name,0)+w*mix
        return weights
    return weigh


def panel(f,sample,alt,tail):
    if alt:
        tab=np.array([
          (1454,150,263,-103,.85,354),(1414,174,288,-113,1.06,376),
          (1350,220,311,-136,1.33,400),(1270,255,329,-167,1.60,444),
          (1186,288,330,-182,1.78,475),(1080,312,346,-198,1.92,523),
          (986,319,338,-212,1.99,570),(882,318,327,-225,2.08,619),
          (768,321,321,-232,2.11,686),(659,336,314,-239,2.16,742),(549,339,312,-248,2.22,780)])
    else:
        tab=np.array([
          (1113,274,324,-185,1.94,498),(1088,281,326,-189,2.02,510),(1039,291,328,-202,2.06,540),
          (965,298,332,-216,2.08,572),(876,301,329,-225,2.09,615),(784,307,325,-232,2.11,651),
          (697,318,321,-242,2.13,692),(624,326,317,-246,2.17,725),(560,333,310,-248,2.19,758)])
    r=np.linspace(0,len(tab)-1,52)
    y,w,fr,bk,reach,row=[np.interp(r,np.arange(len(tab)),a)[:,None] for a in tab.T]
    v=np.linspace(-1,1,73)[None]
    a=reach*v
    s,c=np.sin(a),np.cos(a)
    drape=(8*np.sin(a*7+.009*y)+4*np.sin(15*a-y*.021)+3*np.cos(23*a+y*.010))
    drape*=.38+fade(y,1160,654)
    y=y+fade(y,700,551)*((13 if alt else 4)*np.sin(a*9)+7*np.cos(a*5)+8*np.sin(a*29)*alt)
    y-=25*np.maximum(0,-c)*fade(y,879,559)
    x=(w+drape)*s
    z=.5*(fr+bk)+(.5*(fr-bk)+drape)*c
    z+=28*fade(y,1027,795)*fade(c,.34,.84)
    assert np.isfinite(x).all() and np.isfinite(z).all()

    def paint(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            scorch=fade(abs(s),.57,.84)*g(row-529,102)
            # Use the bib and skirt swatches on either side of the photographed stove.
            # Sample the worn grain beside the grate and its rivets.
            upper=sample(338+28*s+11*np.sin(4*a+row*.028),626+30*np.sin(row*.012+1.8*a))
            lower=sample(336+63*s,641+92*np.interp(row,[354,780],[0,1])+5*np.sin(4*a+row*.04))
            mix=fade(row,448,581)[...,None]
            fr=upper+(lower-upper)*mix
            fr*=.87+.22*fade(row,485,362)[...,None]
            flank=625+22*c+13*np.sin(2*a)
            side_top=sample(652+16*c,402+45*fade(row,351,488))
            side_base=sample(flank,630+98*np.interp(row,[354,780],[0,1])+4*np.sin(3*a))
            side=side_top+(side_base-side_top)*mix
            fr=fr+(side-fr)*fade(c,.28,-.31)[...,None]*.66
            crimson=np.array([.58,.261,.227])
            return fr+(crimson*.68-fr)*(.21*scorch)[...,None]
        ax=285+147*s
        fr=sample(ax,511+.901*(row-498)-4*np.sin(2*a)**2)
        side=sample(633-9*c,531+.813*(row-498))
        return fr+(side-fr)*fade(c,.40,-.35)[...,None]*.67

    weights=apron_weights(f.coat_weights(632,.92),tail)
    surface=Grid('Gino apron leather' if alt else 'Gino apron canvas',np.stack([x,y,z],-1)*.001,bones=weights,
                 attrs=dict(a=a,v=np.broadcast_to(row,a.shape)),tags=('lining',),paint=paint,density=1.72)
    f.add(surface)
    lined(f,surface,0x633731 if alt else 0x9c876d,4.5)
    welt=dye(0x6d3b34 if alt else 0xac9271)
    for i in (0,-1):
        path(f,'Gino apron welt',surface.P[:,i]*1000,3.2,welt,weights,n=54,seg=7,up=(1,0,0))
    path(f,'Gino apron hem',surface.P[-1]*1000,3.5,welt,weights,n=67,seg=7,up=(0,1,0))
    return weights


def knot(f,sample):
    bones=f.trunk_weights()
    for q in (-1,1):
        u,v=np.meshgrid(np.linspace(0,1,20),np.linspace(-1,1,17))
        x=q*(10+112*u+17*(1-v*v)*np.sin(u*np.pi))
        y=1108-43*u+v*(9+25*np.sin(np.pi*u))
        z=-217-(8+12*np.cos(np.pi*v))*np.sin(np.pi*u)
        def paint(t,q=q):
            return sample(1252+q*66*t.get('u'),465+49*t.get('u')-13*t.get('v'))
        grid=Grid('Gino tied apron loop',np.stack([x,y,z],-1)*.001,bones=bones,paint=paint,flip=q>0,
                  tags=('lining',),attrs=dict(u=u,v=v),density=1.25)
        f.add(grid)
        lined(f,grid,0x857158,4.4)
    ring(f,'Gino apron knot',[(1133,0,12,-210,-228,465),(1129,0,19,-204,-239,468),
         (1101,0,23,-200,-237,471),(1087,0,12,-211,-229,484)],bones,
         lambda t:sample(1252+9*np.sin(t.get('a')),t.get('v')),28,6,shape=None,density=1.32)


def ties(f,sample,tail,q,alt=False):
    v,u=np.meshgrid(np.linspace(0,1,24),np.linspace(-1,1,14),indexing='ij')
    wave=v*np.sin(9*v+5*u)
    if alt:
        x=q*(210+59*v)+u*(42+12*v)
        y=1103-494*v-34*u*v*v
        z=-181-57*v-13*np.cos(3*u)-9*wave
        source=1240+q*(93+32*v)+34*u
        start=478
    else:
        x=q*(23+19*v)+u*(10+14*v)
        y=1103-(244+32*q)*v-16*u*v*v
        z=-227-27*v-8*np.cos(3*u)-9*wave
        source=1250+q*(16+13*v)+11*u
        start=491
    def paint(t):
        return sample(t.get('source'),start+(252 if alt else 146)*t.v)
    tie=Grid('Gino apron tie',np.stack([x,y,z],-1)*.001,bones=tail,paint=paint,density=1.35,
             attrs=dict(source=source),tags=('lining',),flip=True)
    f.add(tie)
    lined(f,tie,0x764e40 if alt else 0x9b7d61,3.2)


def towel(f,sample,weights,alt):
    u,v=np.meshgrid(np.linspace(-1,1,24),np.linspace(0,1,31))
    x=-207+(29+26*v)*u-9*v
    y=(906 if alt else 1102)-292*v-33*u*v*v+13*np.sin(u*8+v*5)*v*v
    z=309+24*v-18*u+20*np.cos(u*7+v*1.6)
    def paint(t):
        x=161 if alt else 176
        return sample(x+30*t.get('u')-9*t.get('v'),(588 if alt else 504)+173*t.get('v'))
    grid=Grid('Gino shop towel',np.stack([x,y,z],-1)*.001,bones=weights,paint=paint,density=1.30,
              attrs=dict(u=u,v=v),tags=('lining',))
    f.add(grid)
    lined(f,grid,0x918068,2.8)


def kitchen_pocket(f,sample,weights):
    def z(x,y):
        return 326-.00065*x*x
    x=130
    verts=[(x-63,1011),(x+61,1012),(x+73,918),(x+58,895),(x-57,900),(x-67,924)]
    def paint(t):
        u,v=np.moveaxis(t.get('px'),-1,0)
        return sample(373+(u-130)*.62,515+(1017-v)*.57)
    carving(f,'Gino kitchen pocket',verts,z,12,weights,paint,rise=9,segments=27)
    p=[(x-63,1013,z(x-63,1013)+15),(x,1001,z(x,1001)+25),(x+60,1015,z(x+60,1015)+13)]
    path(f,'Gino stitched pocket seam',p,3.4,dye(0xaa8e6c),weights,n=20,seg=7,up=(0,1,0))
    for dx in (-54,52):
        bolt(f,'kitchen pocket',x+dx,1007,z(x+dx,1007)+14,weights,5)

    # Long utensil handles run behind the patch into the pocket, so they move with the same apron weights.
    path(f,'spatula handle steel',[(123,924,327),(128,995,333),(105,1068,341),(93,1125,342)],
         [5.4,6.4,6.4,7],STEEL,weights,n=20,seg=8,flat=.61,up=(0,0,1))
    carving(f,'spatula shoulder steel',[(58,1116),(68,1104),(125,1106),(133,1124),
            (126,1139),(64,1136)],lambda x,y:340+(.21*(x-97)),5.4,weights,STEEL,rise=2.7,segments=22)
    for i in range(4):
        x=63+i*19
        path(f,'spatula tine steel',[(x,1121,338),(x-8,1154,337),(x-15,1194,340)],6.2,
             STEEL,weights,n=10,seg=8,up=(0,0,1),flat=.45)
    path(f,'spatula crown steel',[(49,1193,340),(62,1199,342),(101,1205,346),(108,1198,349)],5.5,
         STEEL,weights,n=18,seg=8,up=(0,0,1),flat=.58)
    path(f,'ladle handle steel',[(156,945,327),(165,1007,334),(178,1060,340),(185,1104,344)],
         4.3,IRON,weights,n=14,seg=8,up=(0,0,1),flat=.71)
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,49),np.r_[0,np.linspace(.15,1,15),.99,.96])
    x=187+38*np.sin(a)*r
    y=1118+41*np.cos(a)*r
    z=339+20*r*r+6*np.sin(a)*r
    bowl=Grid('ladle bowl steel',np.stack([x,y,z],-1)*.001,bones=weights,wrap=True,paint=STEEL,
              tags=('lining',),crease=123,density=1.69)
    f.add(bowl)
    lined(f,bowl,0x777165,2.2)


def stove(f,sample):
    # A recessed firebox under an iron grille. The belly never intersects the front of the rails.
    bones='hips'
    def depth(x,y):
        return 352-.0011*x*x-.015*abs(y-989)
    outline=[(-155,931),(-148,992),(-149,1033),(-126,1064),(-77,1081),(0,1094),
             (78,1081),(125,1064),(150,1030),(154,985),(153,930),(118,913),(-112,913)]
    def coal(t):
        x,y=np.moveaxis(t.get('px'),-1,0)
        u=272+x*.39
        v=489+(1085-y)*.48
        return sample(u,v)
    carving(f,'firebox dark iron',outline,depth,13,bones,coal,segments=39,rise=3)
    for high in (False,True):
        u=np.linspace(-1,1,37)
        x=151*u
        y=1084-52*u*u if high else 920+13*u*u
        z=depth(x,y)+23
        path(f,'oven brass border',np.stack([x,y,z],-1),10.6,brass,bones,n=37,seg=10,flat=.62)
        for d in [-132,-91,-48,0,48,91,132]:
            h=(1084-52*(d/151)**2) if high else (920+13*(d/151)**2)
            bolt(f,'oven brass',d,h,depth(d,h)+30,bones,5.4)
    for i in range(-4,5):
        x=i*32
        lo=931+12*(x/151)**2
        hi=1077-51*(x/151)**2
        path(f,'oven grille brass bar',[(x,lo,depth(x,lo)+23),(x,(hi+lo)/2,depth(x,(hi+lo)/2)+28),
             (x,hi,depth(x,hi)+22)],6.3,brass,bones,n=18,seg=9,flat=.64)


def apron(f,sample,alt):
    tail=chain(f,['apron0','apron1','apron2'],'hips',millimetres(f,[(0,1086,296),(0,941,313),
               (0,780,315),(0,581,303)]),'cloth',1,.87)
    weights=panel(f,sample,alt,tail)
    straps(f,sample,alt)
    towel(f,sample,weights,alt)
    tie_weights=apron_weights(f.skirt_weights(424,690,.62),tail,ties=True)
    for q in (-1,1):
        ties(f,sample,tie_weights,q,alt)
    if alt:
        stove(f,sample)
    else:
        knot(f,sample)
        kitchen_pocket(f,sample,weights)


def straps(f,sample,alt):
    bones=f.trunk_weights()
    if alt:
        leather=dye(0x813f35)
        for q in (-1,1):
            p=[(q*182,1667,-109),(q*174,1676,-19),(q*163,1638,111),
               (q*155,1564,166),(q*159,1453,220),(q*174,1341,269),(q*193,1252,294)]
            webbing(f,'furnace apron strap leather',p,23,bones,leather)
            for y,z,x in [(1493,203,156),(1350,269,172),(1259,292,192)]:
                buckle(f,'furnace apron',(q*x,y,z+9),(23,17),bones)
            webbing(f,'furnace cross-back strap leather',[(q*179,1666,-99),(q*144,1587,-182),
                    (q*63,1462,-212),(-q*66,1323,-230),(-q*177,1131,-224)],27,bones,leather)
        plate=carving(f,'back harness brass',[(-43,1457),(43,1457),(43,1399),(-43,1399)],
                      lambda x,y:238,8,bones,brass,rise=3)
        plate.P[...,2]*=-1
        plate.flip=not plate.flip
        for x in (-34,34):
            for y in (1407,1449):
                pin=bolt(f,'back harness brass',x,y,248,bones,4.8)
                pin.P[...,2]*=-1
                pin.flip=not pin.flip
        ring(f,'Gino waist belt leather',[(1135,0,309,339,-226,455),(1131,0,319,349,-234,459),
             (1080,0,320,349,-235,478),(1074,0,311,344,-227,485)],
             'hips',lambda t:sample(1256+22*np.sin(t.get('a')),467+.35*(t.get('v')-459)),48,9,power=2.39)
        for q in (-1,1):
            bolt(f,'Gino waist',q*208,1104,304,'hips',10)
        return
    ring(f,'Gino apron sash',[(1131,0,275,327,-212,498),(1127,0,289,341,-220,501),
         (1091,0,293,342,-222,514),(1083,0,278,332,-210,526)],
         'hips',lambda t:sample(268+34*np.sin(t.get('a')),t.get('v')),53,9,power=2.19,density=1.27)
