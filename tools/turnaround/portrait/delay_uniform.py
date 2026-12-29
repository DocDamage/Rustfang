"""Layered train uniforms, standing collars and inherited pocket watches."""
import numpy as np
from kit import Grid,orient,torus
from .barra_material import body_depth,leather,lining,steel,wool
from .cut import dye,mix,path,ring
from .delay_hat import badge
from .delay_hair import pixels
from .hitchwork import bolt,buckle,carving
from .sal import fade,g
from actor import chain

RED=np.array([.410,.176,.188])
BLUE=np.array([.258,.310,.356])
BRASS=np.array([.570,.433,.252])
DARK=np.array([.242,.200,.214])
CREAM=np.array([.664,.588,.488])
EDGE=dye(0xad8c60)
OIL=dye(0x433626)


def textile(sample,alt,section):
    base=BLUE if alt else RED
    stops={'trunk':(275,1237,258,327),'sleeve':(391,1370,296,407),'skirt':(354,1306,580,731)}
    front,rear,y0,y1=stops[section]
    def paint(t):
        a,v=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        swatch=sample(front+11*s+7*np.sin(3*a+4*v),y0+(y1-y0)*v)
        shaded=sample(rear-22*s,y0+(y1-y0)*v)
        source=mix(shaded,swatch,fade(c,-.72,.79))
        dye0=.78*base+.22*np.minimum(source,.62)
        shade=1+.025*np.cos(11*a+v*19)+.021*np.cos(25*a-v*14)
        if section=='sleeve':
            solid=sample(350+9*np.sin(a*2.3+v),284+15*v)
            dye0=.93*base+.07*np.minimum(solid,.59)
        return wool(t,dye0,shade)
    return paint


def torso(f,sample,alt):
    rows=[(1635,0,56,47,-77,0),(1607,0,86,65,-81,.04),(1578,0,112,81,-92,.11),
          (1543,0,148,106,-103,.19),(1510,0,155,124,-109,.25),(1472,0,145,135,-111,.34),
          (1427,0,137,130,-108,.44),(1383,0,125,125,-106,.52),(1343,0,114,119,-100,.60),
          (1296,0,106,111,-98,.67),(1250,0,102,109,-96,.77),(1196,0,108,113,-100,.81),
          (1149,0,117,113,-104,.88),(1109,0,133,120,-113,.94),(1067,0,141,119,-121,1)]
    def fit(x,y,z,a,v):
        s,c=np.sin(a),np.cos(a)
        z+=10*g(abs(x)-61,61)*g(y-1466,52)*fade(c,.23,.89)
        z-=5*g(x,30)*g(y-1435,60)*fade(c,.23,.89)
        y-=fade(y,1561,1635)*fade(c,.19,.94)*(23+30*g(x,71))
        # The coat is cut back over a continuous, high-waisted pair of trousers.
        y+=fade(y,1191,1067)*fade(c,-.14,.89)*(101-10*g(x,32))
        wrinkles=(4*np.sin(a*13-.035*y)+2.8*np.cos(a*19+y*.028))*g(y-1189,93)
        x+=wrinkles*s;z+=wrinkles*c
    return ring(f,'Della wool fitted upper coat',rows,f.trunk_weights(),textile(sample,alt,'trunk'),
                49,14,power=2.20,shape=fit,density=1.39)


def neck(f,body,alt):
    w=body.bones

    def throat_bind(P,grid):
        y=P[...,1]
        lift=fade(y,1.610,1.696)
        to_head=fade(y,1.668,1.725)*.94
        weights={key:value*(1-lift) for key,value in w(P,grid).items()}
        weights['neck']+=lift*(1-to_head)
        weights['face']=lift*to_head
        return weights

    ring(f,'Della blackened neck housing',[(1749,0,29,48,-46,0),(1719,0,33,56,-52,0),
         (1697,0,38,59,-56,0),(1678,0,40,60,-63,0),(1657,0,49,67,-67,0),(1627,0,62,74,-75,0),
         (1595,0,73,81,-82,0)],throat_bind,lambda t:steel(t,DARK*.83),43,9,density=1.24)
    color=lambda t:steel(t,BRASS)
    for j in range(5):
        y=1708-17.9*j
        r=[37,40,44,54,61][j]
        z=[61,65,70,76,79][j]
        b=[-57,-62,-67,-73,-77][j]
        ring(f,'Della neck brass bearing',[(y+3,0,r,z,b,0),(y+1,0,r+2.2,z+2.8,b-2.5,0),
             (y-2,0,r+2.7,z+3.5,b-2.9,0),(y-5,0,r,z+.4,b-.3,0)],throat_bind,color,29,6,density=1.20)
    for q in (-1,1):
        for m in (0,1):
            lever=[(q*(28+8*m),1714,46-13*m),(q*(27+10*m),1684,56-15*m),
                   (q*(37+10*m),1658,63-17*m),(q*(48+8*m),1625,62-16*m)]
            path(f,'Della neck brass stay',lever,[3.2,4.7,4.2,2.2],color,throat_bind,
                 seg=9,n=29,up=(0,0,1),flat=.72)
        center=np.array([28*q,1689,61])*.001
        f.add(torus('Della neck brass crown wheel',center,[.45*q,.12,.89],.0116,.00185,
                    seg=28,sides=9,bones=throat_bind,paint=color,crease=120))

    a,u=np.meshgrid(np.linspace(.46,np.pi*2-.46,57),np.linspace(0,1,17))
    s,c=np.sin(a),np.cos(a)
    open_=fade(c,.11,.95)
    x=(86-23*u+17*open_)*s
    z=2+(95-18*u+18*open_)*c
    y=1569+u*(116 if alt else 106)-open_*(14+34*u)
    if alt:
        y+=7.2*u*fade(c,.81,-.66)
    p=np.stack([x,y,z],-1)
    paint=lambda t:wool(t,(BLUE if alt else RED)*.91)
    panel=f.add(orient(Grid('Della standing wool collar',p*.001,bones=w,paint=paint,tags=('lining',),density=1.46)))
    lining(f,panel,0x302e37 if alt else 0x38272f,5.1)
    path(f,'Della collar outer piping',p[-1],2.47,EDGE,w,seg=8,n=54,up=(0,1,0),flat=.63)
    for i in (0,-1):
        path(f,'Della collar facing seam',p[:,i],2.11,EDGE,w,seg=7,n=20,up=(0,0,1),flat=.61)


def trim(f,body,sample,alt):
    w=body.bones
    depth=lambda x,y:body_depth(body,x,y)+2.9
    center=BLUE if alt else RED
    linen=[(-42,1618),(-33,1587),(-42,1548),(-26,1513),(-12,1494),(14,1487),(31,1515),
           (39,1540),(32,1579),(43,1620),(14,1611),(-11,1605)]
    def pleats(t):
        x=t.P[...,0]*1000
        shade=1-.16*np.cos(x*.337+t.v*8)**8+.09*np.cos(x*.16-t.v*5.1)
        return wool(t,CREAM*.93,shade)
    carving(f,'Della cream pinned cravat',linen,depth,8.9,w,pleats,5.9,44)
    for i in range(5):
        x=-26+12.4*i
        p=[(x*.70,1585),(x*.91,1550),(x*1.1-3,1515+1.4*abs(x))]
        path(f,'Della folded cravat pleat',[(s,y,depth(s,y)+11) for s,y in p],[1.8,2.14,.4],
             lambda t:wool(t,CREAM),w,seg=7,n=20,up=(0,0,1),flat=.59)
    badge(f,EDGE,(0,1583,float(depth(0,1583))+16),scope='body',weight=w,scale=.56)
    points=[(-68,1586),(-123,1530),(-112,1495),(-94,1501),(-111,1450),(-67,1404),(-15,1368),
            (-19,1420),(-51,1473),(-54,1504),(-42,1547)]
    for side in (-1,1):
        p=[(-x*side,y-17*alt*(side>0)) for x,y in points]
        if alt:
            p=[(x*(1.18 if y>1460 else 1.10),y-20*fade(y,1500,1367)) for x,y in p]
        if side==1:p=p[::-1]
        dye0=lambda t:wool(t,center*.85+.11*np.minimum(sample(283+17*t.u,226+14*t.v),.52),1+.18*g(t.v-.57,.19))
        carving(f,'Della folded jacket lapel',p,depth,7.6 if alt else 6.0,w,dye0,5.7 if alt else 4.2,45)
        path(f,'Della lapel bound edge',[(x,y,depth(x,y)+(6.4 if alt else 5.1)) for x,y in p+[p[0]]],
             2.25 if alt else 1.9,EDGE,w,
             seg=7,n=48,up=(0,0,1),flat=.70)
    vest=[(-33,1443),(-52,1348),(-50,1249),(-45,1179),(0,1147),(43,1177),(51,1257),(46,1354),(31,1440)]
    def waistcoat(t):
        x=t.P[...,0]*1000
        return wool(t,DARK,1+.22*g(np.sin(x*.277+t.v*2.1),.193))
    if not alt:
        carving(f,'Della pinstripe waistcoat',vest,depth,3.5,w,waistcoat,2.4,45)
    for side in (-1,1):
        for i,y in enumerate((1354,1298,1242,1185)):
            x=side*(34 if not alt else 65-3*i)
            z=float(depth(x,y))+5.5
            bolt(f,'Della brass jacket button',x,y,z,w,(7.2 if alt else 5.6)+.63*(i==0))

    style=0x29252b if alt else 0x463031
    ring(f,'Della leather waisted belt',[(1208,0,111,115,-103,0),(1203,0,115,119,-106,0),
         (1184,0,117,122,-107,0),(1176,0,115,119,-105,0)],w,dye(style),59,6,density=1.34,power=2.31)
    buckle(f,'Della brass belt buckle',(0,1190,122),(19,16),w)
    z=float(body_depth(body,0,1490,rear=True))-5
    badge(f,EDGE,(0,1490,z),scope='body',weight=w,scale=1.44 if alt else 1.76,back=True)
    if not alt:
        p=[(-35,1526),(-30,1554),(-11,1558),(-10,1576),(14,1576),(15,1556),(30,1550),(33,1526)]
        carving(f,'Della embroidered stack mark',p,lambda x,y:body_depth(body,x,y,rear=True)-3,
                -1.5,w,lambda t:wool(t,BRASS),-1.5,29)
    watch(f,body,alt)


def watch(f,body,alt):
    a=np.array([66,1312,126]) if alt else np.array([76,1193,124])
    b=np.array([-42,1184,121]) if alt else np.array([-68,1208,111])
    center=np.array([66,1086 if alt else 1065,133])
    joint=np.array([62,1131,145])
    swing=chain(f,['Della watch shackle','Della watch case'],'spine',pixels(f,[a,joint,center]),'cloth',1,.40)
    u=np.linspace(0,1,25)
    for i,t in enumerate(u):
        p=a*(1-t)+b*t+np.array([6,-88,27])*np.sin(np.pi*t)
        axis=[.23,.28,.95] if i%2 else [.86,.25,.39]
        f.add(torus('Della pocket watch brass loop',p*.001,axis,.0049,.00125,seg=17,sides=7,
                    squash=.71,bones=body.bones,paint=EDGE,crease=115))
    for i,t in enumerate(np.linspace(0,1,15)):
        p=(1-t)*a+t*(center+[0,26,0])+[5*np.sin(np.pi*t),0,7*np.sin(np.pi*t)]
        axis=[.17,.23,.96] if i%2 else [.95,.18,.24]
        f.add(torus('Della hanging watch brass chain',p*.001,axis,.0048,.00131,seg=17,sides=7,
                    squash=.73,bones=swing,paint=EDGE,crease=113))
    x,y,z=center
    color=lambda t:steel(t,BRASS)
    path(f,'Della watch brass case',[(x,y,z-11),(x,y,z+1),(x,y,z+5),(x,y,z+7)],
         [21.5,24.2,24.5,21.],color,swing,seg=42,n=11,up=(0,1,0))
    path(f,'Della watch enamel face',[(x,y,z+6),(x,y,z+8)],20.0,lambda t:wool(t,CREAM),swing,
         seg=36,n=5,up=(0,1,0))
    f.add(torus('Della watch brass bezel',(center+np.array([0,0,8]))*.001,[0,0,1],.0211,.00175,
                seg=43,sides=7,bones=swing,paint=EDGE,crease=115))
    for i in range(12):
        a=i*np.pi/6
        p=[(x+r*np.sin(a),y+r*np.cos(a),z+8.9) for r in (17.1,19.1)]
        path(f,'Della watch index',p,.58 if i%3 else 1.,OIL,swing,seg=5,n=4,up=(0,0,1))
    for dx,dy in ((-7,3),(5,13),(-8,-10)):
        path(f,'Della watch brass hand',[(x,y,z+10),(x+dx,y+dy,z+10)],.73,OIL,swing,
             seg=5,n=4,up=(0,0,1),flat=.54)


def upper(f,sample,alt):
    body=torso(f,sample,alt)
    neck(f,body,alt)
    trim(f,body,sample,alt)
