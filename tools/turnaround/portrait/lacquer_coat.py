"""V-neck layers, neck fit, sleeve caps and open lapels on Leon's two coats."""
import numpy as np

from kit import Grid, orient
from .cut import dye, lined, mix, path, ring
from .hitchwork import bolt, carving
from .lacquer_hands import hands
from .lacquer_material import BLACK, GRAPHITE, canvas, cloth, pinstripe, skin
from .sal import fade, g

EDGE=dye(0x9c5c3a)
SUIT=dye(0x2c2427)
STEEL=dye(0xbcb09f)


def throat(f,ref):
    trunk=f.trunk_weights()
    def weights(p,grid):
        y=p[...,1]
        high=fade(y,1.576,1.637)*.90
        low=fade(y,1.512,1.573)
        state=trunk(p,grid)
        return {**{k:v*(1-low) for k,v in state.items()},'neck':state['neck']*(1-low)+low*(1-high),
                'face':low*high}
    def anatomy(x,y,z,a,v):
        front=fade(np.cos(a),.12,.77)
        line=abs(x)-38-(y-1515)*.20
        z+=front*(6.5*g(line,10)*g(y-1570,52)+3.4*g(x-2,13)*g(y-1545,17))
        z-=front*5.7*g(x,17)*g(y-1493,25)
        y+=5.3*np.sin(a*2)*g(y-1493,65)-14*fade(y,1491,1653)
    return ring(f,'Leon neck',[(1653,0,43,73,-70,0),(1634,0,51,76,-68,0),(1611,0,54,79,-69,0),
         (1587,0,53,84,-65,0),(1565,0,54,83,-68,0),(1542,0,60,84,-67,0),
         (1519,0,73,91,-71,0),(1491,0,92,115,-77,0),(1458,0,99,116,-72,0),
         (1405,0,110,100,-74,0)],weights,lambda t:skin(t,ref),45,10,shape=anatomy,density=1.48)


def underlayer(f,sample,alt):
    neck=[(1545,0,59,70,-75,154),(1530,0,73,78,-79,170),(1510,0,99,85,-85,195),
          (1476,0,129,107,-91,223),(1432,0,152,121,-89,254),(1387,0,152,128,-86,283),
          (1340,0,144,124,-80,303),(1284,0,137,115,-81,340),(1237,0,126,109,-80,369),
          (1183,0,120,102,-83,386),(1138,0,119,97,-85,410),(1103,0,124,95,-89,436)]
    def wrinkled(x,y,z,a,v):
        c=np.cos(a)
        e=2.5*np.sin(a*11-y*.051)+1.5*np.sin(a*16+y*.038)
        z+=e*c+g(abs(x)-83,76)*g(y-1390,78)*fade(c,.11,.79)*6.
        upper=fade(y,1432,1546)*fade(c,.27,.92)
        if alt:
            upper*=.28+.72*g(x,47)
        y-=upper*(58 if alt else 44)
    def paint(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            y=np.interp(row,[154,230,322,435],[164,222,299,353])
            x=350+48*s
            fwd=sample(x,y)
            rear=sample(1202-66*s,np.clip(y+6,161,333))
            return cloth(t,mix(rear,fwd,fade(c,.05,.75)))
        y=np.interp(row,[154,229,298,435],[160,214,260,289])
        x=340+25*s+14*np.sign(s)*fade(abs(s),.33,.79)
        fwd=sample(np.clip(x,309,375),y)
        neutral=sample(336+15*np.sin(row*.021+a*1.7),231+18*np.cos(a))
        shirt=canvas(t,mix(neutral,fwd,fade(c,.18,.8)))
        return mix(shirt,BLACK*.91,fade(row,313,386)*fade(abs(s)+.21,.50,.86))
    ring(f,'Leon wrap shirt' if alt else 'Leon poplin shirt',neck,f.trunk_weights(),paint,49,13,
         shape=wrinkled,density=1.24)


def suit_shell(f,sample,alt,cloth_chain):
    w=f.trunk_weights()
    if alt:
        stations=[(1540,62,81,-89,70,134),(1518,85,99,-96,71,157),(1491,137,119,-109,83,181),
                  (1444,172,132,-110,93,208),(1395,170,139,-109,92,244),(1342,161,136,-105,92,271),
                  (1271,149,121,-99,87,309),(1211,144,115,-103,89,332)]
    else:
        stations=[(1534,73,84,-87,68,155),(1524,100,98,-99,76,174),(1498,144,123,-108,76,201),
                  (1465,166,136,-110,72,228),(1423,170,140,-110,64,252),(1379,165,142,-106,52,281),
                  (1334,156,133,-102,38,308),(1286,147,127,-94,20,333),(1242,137,119,-91,12,360),
                  (1184,128,112,-93,10,388),(1134,134,110,-99,12,416),(1071,155,108,-112,14,448),
                  (1008,164,112,-119,10,472),(958,169,111,-115,10,491)]
    tab=np.array(stations,float)
    r=np.linspace(0,len(tab)-1,55 if not alt else 41)
    y,wid,front,rear,gap,row=[np.interp(r,np.arange(len(tab)),k)[:,None] for k in tab.T]
    u=np.linspace(0,1,67)[None]
    start=np.arcsin(np.clip(gap/wid,.05,.975))
    angle=start*(1-2*u)+2*np.pi*u
    c,s=np.cos(angle),np.sin(angle)
    fold=(2.9*np.sin(angle*9+y*.037)+2.1*np.cos(angle*13-y*.029))*fade(y,1520,1211)
    hem=fade(y,1160,960) if not alt else fade(y,1320,1211)
    x=(wid+fold)*s
    z=(front+rear)*.5+(.5*(front-rear)+fold)*c+8*g(u-.99,.064)
    h=y+5*np.sin(angle*8+y*.034)+hem*(21*np.sin(angle+.31)+15*c+10*np.sin(angle*3))
    h+=fade(y,1410,1534)*8*c
    if not alt:
        # The off-centre zip closes one facing over the other, while the two tails diverge.
        closed=fade(y,1313,1249)
        x-=closed*18*c
        x+=15*fade(y,1170,958)*np.sin(angle*2-.4)
        z+=closed*6*fade(c,.6,.93)
        h+=hem*(25*np.sin(angle*2+1)-9*np.sin(angle*5))
        coat_fit=f.coat_weights(f.ground-940/(1000*f.k),.36)
        def hem_weights(P,grid):
            let_go=fade(P[...,1],1.158,.979)
            move=let_go*fade(P[...,2],.021,-.092)*.78
            weight=coat_fit(P,grid)
            free=cloth_chain(P,grid)
            return {key:weight.get(key,0)*(1-move)+free.get(key,0)*move for key in sorted(weight.keys()|free.keys())}
    else:
        hem_weights=w

    def paint(t):
        a,v=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            fwd=sample(np.where(s<0,290-12*abs(s),420+13*s),np.clip(v+12,142,330))
            side=sample(817+18*c,np.clip(v-4,166,325))
            back=sample(1207-np.sin(a)*np.interp(v,[134,183,231,279,332],[38,79,85,91,91]),
                        np.interp(v,[134,186,232,282,332],[145,198,250,299,340]))
            color=mix(mix(side,back,fade(c,-.22,-.80)),fwd,fade(c,.20,.74))
            return cloth(t,color)
        fwd=sample(np.where(s<0,261-13*abs(s),392+7*s),np.clip(v,211,436))
        back=sample(1198-83*s,np.clip(v+9,195,488))
        shade=mix(back,fwd,fade(c,-.30,.61))
        tone=BLACK+.19*(np.minimum(shade,.31)-BLACK)
        return pinstripe(t,tone,26,.35)
    coat=f.add(Grid('Leon ronin overcoat' if alt else 'Leon fitted suit',np.stack([x,h,z],-1)*.001,
                    bones=hem_weights,paint=paint,attrs={'a':angle,'v':np.broadcast_to(row,angle.shape)},
                    tags=('lining',),density=1.46))
    lined(f,coat,0x342926 if alt else 0x562e24,4.0)
    for j in (0,-1):
        path(f,'Leon lapel piping',coat.P[:,j]*1000,1.85,EDGE,hem_weights,
             seg=6,n=61,up=(0,0,1),flat=.78)
    path(f,'Leon hem binding',coat.P[-1]*1000,2.15,EDGE,hem_weights,seg=7,n=72,up=(0,1,0))
    return coat


def facings(f,coat,sample,alt):
    w=f.trunk_weights()
    if not alt:
        shapes=[[(-60,1526),(-105,1530),(-158,1501),(-133,1477),(-81,1487),(-126,1431),(-17,1328),
                 (-38,1456)],[(58,1529),(116,1530),(145,1509),(111,1490),(131,1475),(92,1421),
                 (6,1323),(33,1463)]]
        def depth(x,y):
            u=(y-1390)/125
            return 154-19*u*u-.0014*x*x
        for q,outline in zip((-1,1),shapes):
            if q<0:
                def paint(t):
                    return canvas(t,sample(287+22*t.u,226+19*t.v),.41)
            else:
                def paint(t):
                    y=t.P[...,1]*1000
                    return cloth(t,BLACK,.93+.11*t.u*np.cos(t.v*120-y*.62)**8)
            carving(f,'Leon folded peak lapel',outline,depth,5,w,paint,5,34)
            path(f,'Leon rolled lapel binding',[(x,y,depth(x,y)+4) for x,y in outline+[outline[0]]],
                 1.85,EDGE,w,seg=7,n=50,up=(0,0,1))
        edge=coat.P[:,0]*1000
        edge=edge[(edge[:,1]>1029)&(edge[:,1]<1322)].copy()
        edge[:,2]+=3.2
        def metal(t):
            u=t.get('along')
            return np.array([.43,.38,.32])*(.80+.22*np.cos(u*169)**8)[...,None]
        path(f,'Leon zipper brass track',edge,2.1,metal,coat.bones,seg=7,n=57,up=(0,0,1))
        x,y,z=edge[1]
        path(f,'Leon zipper brass pull',[(x-3,y,z),(x+4,y-4,z+4),(x+6,y-16,z+5),
             (x,y-18,z+3),(x-3,y,z)],1.7,STEEL,coat.bones,seg=7,n=18,up=(0,0,1))
        for x,y,z in [(34,1325,146),(59,1255,135),(60,1204,123)]:
            bolt(f,'Leon jacket brass button',x,y,z,w,5.0)
        pocket=[(66,1424),(116,1437),(130,1411),(65,1406)]
        carving(f,'Leon pocket welt',pocket,lambda x,y:150-.0016*x*x,4,w,SUIT,3,20)
        path(f,'Leon copper pocket edge',[(x,y,156-.0016*x*x) for x,y in pocket[:3]],
             1.7,EDGE,w,seg=6,n=18,up=(0,0,1))
    else:
        for q in (-1,1):
            line=[(q*52,1513,88),(q*58,1464,106),(q*34,1407,122),(-q*16,1337,139),
                  (-q*67,1261,123)]
            path(f,'Leon pressed wrap seam',line,[3,6,6,6,2],
                 lambda t:cloth(t,GRAPHITE*.82),w,seg=10,n=29,up=(0,0,1),flat=.21)


def collar(f,sample,alt):
    r,a=np.meshgrid(np.linspace(0,1,16),np.linspace(.57,2*np.pi-.57,64),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    flare=(88 if alt else 114)
    point=fade(c,.27,.93)
    x=(64+r*(10 if alt else 21)+19*point*r)*s
    z=-4+(71+5*r)*c+((32 if alt else 50)*r+14)*point
    y=1504+(79 if alt else 71)*r-(39+18*r)*point
    if not alt:
        y+=16*r*np.sin(a*2)
        x+=r*29*np.sign(s)*point
        z+=r*.22*flare*point
        # The copper facing laps over the front of the collar on this side.
        z-=14.5*fade(-s,.10,.30)*fade(c,.44,.81)*(.68+.32*r)
    def paint(t):
        a,u=t.get('a'),t.get('r')
        base=sample((786+32*np.sin(a)) if alt else (1198-70*np.sin(a)),169-18*u if alt else 185-26*u)
        return cloth(t,(GRAPHITE if alt else BLACK)*.65+np.minimum(base,.34)*.35)
    part=f.add(orient(Grid('Leon stand collar',np.stack([x,y,z],-1)*.001,bones=f.trunk_weights(),
                           attrs={'a':a,'r':r},paint=paint,tags=('lining',),density=1.22)))
    lined(f,part,0x372b26 if alt else 0x9a5636,3.4)
    path(f,'Leon upper collar welt',part.P[-1]*1000,2.0,EDGE,part.bones,seg=7,n=45,up=(0,1,0))
    for q,edge in ((1,0),(-1,-1)):
        start=part.P[-1,edge]*1000
        end=(q*(64 if alt else 76),1471 if alt else 1497,105 if alt else 121)
        seam=[start,.62*start+.38*np.array(end)+[2*q,1,5 if alt else 1.5],end]
        path(f,'Leon collar into lapel',seam,[3.5,4.1,1.9 if alt else .35],EDGE,part.bones,
             seg=8,n=14,up=(0,0,1),flat=.56)


def upper(f,sample,ref,alt,cloth_chain):
    neck=throat(f,ref)
    underlayer(f,sample,alt)
    coat=suit_shell(f,sample,alt,cloth_chain)
    facings(f,coat,sample,alt)
    collar(f,sample,alt)
    from .lacquer_sleeves import sleeves
    sleeves(f,sample,ref,alt)
    hands(f,ref,alt)
    return neck
