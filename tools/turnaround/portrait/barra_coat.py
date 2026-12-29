"""The field trench and siege dress are fitted to one continuous neck and torso."""
import numpy as np
from kit import Grid, curve, orient
from .barra_hands import hands
from .barra_material import CREAM,GILT,MAROON,OLIVE,body_depth,lining,skin,wool
from .cut import dye, mix, path, ring
from .hitchwork import bolt, carving
from .sal import fade, g

TRIM=dye(0xa28b62)
BRASS=dye(0xb79d66)
VIOLET=np.array([.334,.192,.205])


def throat(f,ref):
    body=f.trunk_weights()
    def bind(P,grid):
        y=P[...,1]
        high=fade(y,1.420,1.505)*.99
        low=fade(y,1.357,1.421)
        trunk=body(P,grid)
        w={k:a*(1-low) for k,a in trunk.items()}
        w['neck']+=low*(1-high)
        w['face']=low*high
        return w
    def fit(x,y,z,a,v):
        c=np.cos(a)
        muscles=g(abs(x)-50-(y-1383)*.19,11)
        z+= fade(c,.06,.75)*(muscles*g(y-1427,57)*7.6+3.7*g(x,19)*g(y-1419,15))
        z+=4*g(y-1377+.11*abs(x),8)*fade(c,.42,.90)
    shape=curve([(1532,0,45,50,-46,0),(1510,0,53,61,-51,0),(1490,0,59,69,-62,0),
                 (1466,0,62,77,-76,0),(1445,0,63,82,-81,0),(1425,0,67,82,-83,0),
                 (1405,0,73,84,-86,0),(1385,0,91,97,-90,0),(1354,0,106,104,-91,0),
                 (1326,0,120,111,-97,0)],24)
    return ring(f,'Ida bare neck',shape,bind,lambda t:skin(t,ref),68,14,shape=fit,density=1.26)


def torso(f,sample,alt):
    rows=[(1421,0,72,68,-88,0),(1406,0,94,82,-95,.05),(1386,0,133,102,-104,.12),
          (1362,0,165,120,-111,.18),(1325,0,178,140,-117,.23),(1292,0,178,153,-119,.31),
          (1254,0,173,156,-118,.39),(1208,0,165,143,-115,.48),(1159,0,157,130,-112,.54),
          (1114,0,149,125,-112,.63),(1071,0,149,120,-113,.73),
          (1025,0,154,119,-113,.82),(984,0,159,120,-120,.91),(938,0,167,121,-126,1)]
    def fit(x,y,z,a,v):
        c=np.cos(a)
        rad=(3.6*np.sin(a*13+y*.033)+2.8*np.cos(a*9-y*.027))*fade(y,1408,1201)
        x+=rad*np.sin(a);z+=rad*c
        z+=14*g(abs(x)-77,81)*g(y-1273,95)*fade(c,.22,.93)-5*g(x,24)*g(y-1284,73)*fade(c,.35,1)
        y-=fade(y,1355,1420)*fade(c,.18,.9)*(32+41*g(x,63))
        z+=4.9*g(y-1127+np.sin(a*3+1)*36,20)*fade(abs(c),.1,.86)

    def paint(t):
        a,v=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            front=sample(358+13*np.sin(a*2+2*v),345+38*v)
            side=sample(793+14*c,235+66*v)
            back=sample(1226-100*s,182+174*v)
            front=mix(side,front,fade(c,.48,.93))
            front=MAROON*.76+np.minimum(front,.52)*.24
            tone=mix(front,back,fade(c,-.3,-.86))
            rear=fade(c,-.39,-.89)*fade(v,.05,.28)*fade(v,.91,.78)
            return wool(t,mix(np.maximum(tone,MAROON*.75),back,.35*rear))
        front=sample(297+16*np.sin(a*2+3*v),343+25*v)
        side=sample(776+13*c,263+70*v)
        rear=sample(1252-61*s,257+83*v)
        base=mix(mix(side,front,fade(c,.44,.91)),rear,fade(c,-.27,-.86))
        wrinkled=1+.07*g(v-.83+.13*np.cos(a*3),.087)-.07*g(v-.93+.11*np.cos(a*3),.095)
        return wool(t,OLIVE*.75+np.minimum(base,.55)*.25,wrinkled)
    return ring(f,'Ida fitted cavalry coat',rows,f.trunk_weights(),paint,55,13,
                shape=fit,power=2.16,density=1.51)


def facings(f,body,sample,alt):
    weights=body.bones
    def contact(x,y):
        return body_depth(body,x,y)+3.4
    shirt=[(-60,1406),(-56,1381),(-39,1344),(3,1288),(30,1335),(52,1390),(52,1410),
           (20,1398),(0,1390),(-22,1396)]
    if alt:
        def paint(t):
            sample0=sample(296+27*t.u,176+39*t.v)
            return wool(t,CREAM*.48+np.minimum(sample0,.76)*.52)
        carving(f,'Ida folded cream blouse',shirt,contact,4.7,weights,paint,3.2,30)
        for q in (-1,1):
            seam=[(q*34,1405),(q*49,1392),(q*35,1363),(q*20,1342),(q*6,1306)]
            path(f,'Ida blouse seam',[(x,y,contact(x,y)+1) for x,y in seam],1.85,
                 lambda t:wool(t,CREAM*.82),weights,seg=7,n=27,up=(0,0,1),flat=.67)
    else:
        scarf=[(1430,0,69,89,-85,160),(1422,0,74,91,-89,169),(1404,0,82,97,-91,178),
               (1381,0,87,106,-96,192),(1357,0,90,114,-94,205),(1334,0,79,111,-81,214)]
        def fold(x,y,z,a,v):
            drop=fade(np.cos(a),.13,.87)
            y-=26*drop*g(x,90)
            z+=3.4*np.sin(y*.25+3.8*a)+2.8*np.cos(y*.12-a*6)
        def dye(t):
            a,v=t.get('a'),t.get('v')
            p=sample(276+30*np.sin(a),v)
            return wool(t,.61*VIOLET+.39*np.minimum(p,.57))
        ring(f,'Ida plum scarf',scarf,weights,dye,58,6,shape=fold,density=1.48)
    lapels=[
        [(-93,1412),(-127,1387),(-112,1353),(-85,1359),(-100,1329),(-86,1304),
          (-16,1232),(5,1271),(-41,1314),(-61,1361),(-58,1400)],
        [(80,1418),(125,1381),(114,1353),(86,1360),(93,1333),(17,1253),(-3,1266),
          (38,1328),(58,1363),(51,1400)]]
    for q,points in zip((-1,1),lapels):
        def paint(t):
            center=MAROON if alt else OLIVE
            high=sample((349 if alt else 304)+16*t.u,336+34*t.v)
            return wool(t,center*.74+np.minimum(high,.55)*.26,1.0+.12*g(t.v-.55,.25))
        carving(f,'Ida rolled facing',points,contact,5.5,weights,paint,6.2,37)
        p=[(x,y,contact(x,y)+4) for x,y in points+[points[0]]]
        path(f,'Ida lapel woven welt',p,2.75,TRIM,weights,seg=7,n=34,up=(0,0,1),flat=.56)

    if alt:
        sockets=[(-69,1274),(-53,1205),(-35,1135)]
    else:
        sockets=[(q*w,y) for q in (-1,1) for w,y in [(59,1269),(54,1194),(51,1118),(53,976)]]
    for x,y in sockets:
        bolt(f,'Ida coat brass button',x,y,float(contact(x,y))+1.8,weights,6.65)


def collar(f,body,sample,alt):
    v,a=np.meshgrid(np.linspace(0,1,14),np.linspace(.58,2*np.pi-.58,59),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    front=fade(c,.14,.89)
    x=(85+13*v+8*front)*s
    y=1380+(76 if alt else 62)*v-28*front*(1-.21*v)
    z=3+(91+12*v)*c+21*front*(1-v)
    z-=14*front*fade(v,.32,1)*fade(abs(s),.36,.77)
    def paint(t):
        a,v=t.get('a'),t.get('v')
        color=MAROON if alt else OLIVE
        p=sample((1190 if alt else 1253)-42*np.sin(a),np.clip(187-29*v,133,190))
        return wool(t,color*.63+np.minimum(p,.53)*.37)
    face=f.add(orient(Grid('Ida stand collar',np.stack([x,y,z],-1)*.001,bones=body.bones,
                           attrs={'a':a,'v':v},paint=paint,tags=('lining',),density=1.41)))
    lining(f,face,0x493431 if alt else 0x4b4636,5.0)
    path(f,'Ida standing collar seam',face.P[-1]*1000,2.75,TRIM,body.bones,seg=8,n=51,up=(0,1,0))
    for j in (0,-1):
        p=face.P[:,j]*1000
        path(f,'Ida collar lapel branch',p,1.86,TRIM,body.bones,seg=7,n=17,up=(0,0,1),flat=.62)


def upper(f,ref,sample,alt):
    from .barra_sleeves import sleeves
    from .barra_trim import trim
    from .barra_shoulders import shoulders
    throat(f,ref)
    coat=torso(f,sample,alt)
    facings(f,coat,sample,alt)
    collar(f,coat,sample,alt)
    fitted=sleeves(f,ref,sample,alt)
    shoulders(f,sample,fitted,alt)
    hands(f,ref,alt)
    trim(f,coat,sample,alt)
