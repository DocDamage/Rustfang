"""Heavy chef's jackets, bristled arms, quilted mitts and brass heat guards."""
import numpy as np

from kit import Grid, limb_weights, torus
from .boarhat import brass
from .cut import dye, lined, path, ring
from .hitchwork import bolt, carving
from .sal import fade, g

PINK=dye(0x9f2249)
DARK=dye(0x3b2f2c)


def throat(f,ref):
    weights=limb_weights([('face',1.666,.042),('neck',1.559,.038),('chest',None,0)])
    def paint(t):
        a,row=t.get('a'),t.get('v')
        x=np.sin(a)
        front=ref(391+209*x,row+49*abs(x))
        side=ref(1263-123*np.cos(a),row+12)
        return side+(front-side)*fade(np.cos(a),.11,.91)[...,None]
    def cloth(x,y,z,a,row):
        c=fade(np.cos(a),.17,.84)
        crest=10*g(abs(x)-35-.48*(1600-y),19)*g(y-1550,75)
        z+=c*(crest-15*g(x,42)*g(y-1465,57))
    ring(f,'Gino throat',[(1802,0,1,-51,-53,676),(1779,0,66,-5,-99,713),(1742,0,103,37,-122,747),
        (1669,0,115,75,-127,798),(1619,0,120,97,-139,842),(1569,0,133,117,-148,884),
        (1501,0,173,141,-154,930),(1424,0,219,163,-162,979),(1361,0,213,165,-154,994)],
        weights,paint,52,13,shape=cloth,density=1.35)


def jacket(f,sample,alt):
    def paint(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            front=sample(269+34*s,np.interp(row,[213,340,463,636],[289,320,337,358]))
            side=sample(749-22*c,np.interp(row,[213,320,535,636],[237,284,377,417]))
            y=np.interp(row,[213,636],[0,1])
            collar=sample(1259-29*s,237+30*y)
            waist=sample(1259-18*s,362+68*y)
            back=collar+(waist-collar)*fade(row,268,370)[...,None]
        else:
            sr=np.interp(row,[213,340,463,636],[351,374,419,465])
            front=sample(235+54*s+8*np.sin(row*.04),sr)
            side=sample(705-28*c,np.interp(row,[213,320,535,636],[324,351,399,430]))
            back=sample(1263-98*s,np.interp(row,[213,335,519,636],[299,327,387,425]))
        middle=side+(front-side)*fade(c,-.09,.65)[...,None]
        return back+(middle-back)*fade(c,-.89,-.24)[...,None]

    def fold(x,y,z,a,row):
        c=fade(np.cos(a),.16,.98)
        swell=31*g(y-1130,147)*g(x,213)
        chest=14*g(abs(x)-112,128)*g(y-1434,121)
        tension=7*np.sin(y*.048+x*.017)*g(y-1089,101)+6*np.sin(y*.057-x*.027)*g(y-1290,166)
        z+=c*(swell+chest+tension)
        if not alt:
            y-=155*c*g(x,121)*fade(y,1452,1672)
        else:
            y-=89*c*g(x,103)*fade(y,1548,1702)

    ring(f,'Gino chef jacket',[(1707,0,134,98,-127,213),(1663,0,201,129,-156,235),
         (1607,0,261,166,-181,262),(1540,0,288,192,-199,292),
         (1454,0,302,218,-207,333),(1366,0,298,245,-218,374),
         (1258,0,303,267,-217,417),(1162,0,300,274,-218,463),
         (1064,0,280,262,-213,505),(985,0,266,239,-207,551),(909,0,249,222,-192,595),
         (847,0,221,187,-171,636)], f.trunk_weights(),paint,62,12,shape=fold,density=1.52)


def collar(f,sample,alt):
    v,a=np.meshgrid(np.linspace(0,1,15),np.linspace(.65,np.pi*2-.65,65),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    reach=fade(c,-.64,.76)
    x=(146+29*v+23*reach)*s
    y=1652-108*reach+v*(65+29*reach)+5*np.sin(a*3)
    if alt:
        y+=32*reach
    z=-23+(139+17*v)*c+(76+40*v)*reach
    def paint(t):
        a,v=t.get('a'),t.get('v')
        if alt:
            return sample(1258+39*np.sin(a),207-19*v)
        return sample(1234+44*np.sin(a),229-21*v)
    g=Grid('Gino stand collar',np.stack([x,y,z],-1)*.001,bones=f.trunk_weights(),
           attrs=dict(a=a,v=v),tags=('lining',),paint=paint,flip=True,density=1.37)
    f.add(g)
    lined(f,g,0x593040 if not alt else 0x332b28,4.6)
    path(f,'Gino collar welt',g.P[-1]*1000,3.3,PINK if not alt else DARK,g.bones,
         n=63,seg=7,up=(0,1,0))


def buttons(f,alt):
    bones=f.trunk_weights()
    for q in (-1,1):
        for i,y in enumerate((1439,1368,1297) if alt else (1404,1334)):
            x=q*(99+7*i)
            z=np.interp(y,[1297,1380,1439],[259,237,219])-.0007*x*x
            z+=25 if alt else 13
            dye_color=brass if alt else DARK
            f.add(torus('chef button',np.array([x,y,z+3])*.001,[0,0,1],.012,.0038,
                        seg=18,sides=7,bones=bones,paint=dye_color,crease=100))
            path(f,'button stud',[(x,y,z-5),(x,y,z+2)],11,dye_color,bones,n=4,seg=16,up=(0,1,0))


def sleeves(f,sample,alt):
    def gloves(t):
        if alt:
            return sample(57+14*np.sin(6*t.u),556+20*t.v)
        return sample(60+17*np.sin(6*t.u),569+39*t.v)

    f.hands(1.35,0xc1826b,glove=0x501f32 if not alt else 0x382e29,
            bare=1 if not alt else .69,wide=1.15,paint=gloves)
    for j,q in enumerate((-1,1)):
        weights=f.arm_weights(j)
        def cotton(t,q=q):
            a,row=t.get('a'),t.get('v')
            side=np.cos(a)
            if alt:
                loc=np.interp(row,[245,280,323,361,413],[115,114,96,89,101])
                cx=270+q*(270-loc)
                first=sample(cx+17*np.sin(a),np.interp(row,[245,300,360,413],[283,309,353,391]))
                edge=sample(786-22*side,np.interp(row,[245,300,360,413],[286,308,342,382]))
            else:
                outer=fade(q*np.sin(a),.04,.94)
                source=np.interp(row,[245,300,360,413],[270,299,338,371])
                first=sample(819-31*outer+6*side,source)
                edge=sample(811+19*np.sin(a),source+2)
            return first+(edge-first)*fade(abs(side),.74,.16)[...,None]*.68

        def wind(x,y,z,a,row):
            r=(6*np.sin(7*a+y*.054)+4*np.cos(13*a-y*.023))
            r*=.7+g(y-1293,85)
            x+=r*np.sin(a)
            z+=r*np.cos(a)
            y+=13*np.sin(a+.045*y)*g(y-1286,120)

        ring(f,'Gino sleeve canvas',[(1653,261*q,0,5,5,245),
             (1641,270*q,66,104,-71,253),(1602,303*q,101,137,-99,273),
             (1548,325*q,115,157,-116,300),(1454,333*q,100,148,-106,338),
             (1387,332*q,97,145,-99,364),(1345,332*q,106,152,-113,380),
             (1298,333*q,103,148,-113,398),(1279,333*q,88,135,-97,413),
             (1289,333*q,77,124,-87,413)],weights,cotton,42,13,shape=wind,density=1.38)

        def arm(t,q=q):
            a,row=t.get('a'),t.get('v')
            if alt:
                stops=[103,62,58] if q<0 else [442,469,478]
            else:
                stops=[107,60,59] if q<0 else [455,483,489]
            x=np.interp(row,[385,456,500],stops)+14*np.sin(a)
            return sample(x,np.clip(row,393,493))

        def sinew(x,y,z,a,row):
            r=4.9*np.sin(a*4-.009*y)*g(y-1131,85)
            z+=np.cos(a)*r
            x+=np.sin(a)*r

        ring(f,'Gino forearm skin',[(1318,q*332,77,128,-90,389),(1259,q*332,80,134,-94,408),
             (1198,q*332,82,129,-96,431),(1137,q*332,75,117,-86,455),
             (1062,q*332,65,100,-71,481),(1007,q*332,56,90,-60,499),
             (963,q*332,51,78,-56,504)],weights,arm,38,13,shape=sinew,density=1.3)

        def trim(t):
            return sample(65+19*np.sin(t.get('a')),np.clip(t.get('v'),497,538))
        ring(f,'Gino glove cuff',[(1034,q*332,56,95,-64,495),(1027,q*332,65,104,-70,500),
             (990,q*332,64,100,-67,519),(973,q*332,61,95,-66,528),
             (960,q*332,51,82,-55,536)],weights,trim,36,8,shape=wind,density=1.46)
        # Continue the glove through the hinge into the palm as the wrist rotates.
        ring(f,'Gino glove palm gusset',[(1002,q*332,51,83,-56,521),(984,q*332,50,85,-54,533),
             (967,q*332,45,79,-48,545),(950,q*332,39,72,-42,555),
             (931,q*332,34,68,-36,564),(901,q*332,28,65,-30,579),
             (883,q*332,24,62,-26,591)],weights,gloves,32,9,power=2.52,density=1.44)

        if alt and q>0:
            guard(f,weights)
        elif alt:
            bolt(f,'glove',q*332,1007,103,weights,11)


def guard(f,bones):
    x=332
    def z(u,v):
        return 119-.0035*(u-x)**2
    outline=[(x-70,1013),(x-68,1160),(x-48,1179),(x+57,1178),(x+69,1160),(x+67,1012)]
    carving(f,'forearm guard backing',outline,z,3,bones,DARK,rise=3,segments=28)
    for y in (1017,1165):
        path(f,'forearm guard brass rim',[(x-67,y,z(x-67,y)+7),(x,y+8,z(x,y)+9),
             (x+67,y,z(x+67,y)+7)],11,brass,bones,n=20,seg=8,flat=.5,up=(0,0,1))
        for d in (-53,-26,23,52):
            bolt(f,'forearm guard',x+d,y+5,z(x+d,y)+14,bones,5)
    for i in range(-2,3):
        u=x+27*i
        path(f,'forearm guard brass slat',[(u,1021,z(u,1021)+7),(u,1088,z(u,1088)+11),
             (u,1165,z(u,1165)+9)],6,brass,bones,n=12,seg=9,flat=.57)


def upper(f,sample,ref,alt):
    throat(f,ref)
    jacket(f,sample,alt)
    collar(f,sample,alt)
    buttons(f,alt)
    sleeves(f,sample,alt)
