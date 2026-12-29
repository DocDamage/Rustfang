"""Sewn cuffs, exposed wrist clockwork, opposed grips and treaded boots."""
import numpy as np
from kit import Grid,loft,orient,torus,tube
from .barra_material import leather,lining,steel,wool
from .barra_shoulders import conform
from .cut import dye,mix,path,ring
from .delay_uniform import BLUE,BRASS,DARK,EDGE,RED,textile
from .hitchwork import bolt,buckle
from .sal import fade,g

STEEL=dye(0x615349)
RUBBER=dye(0x32292c)


def arm_bind(f,j):
    w=f.arm_weights(j)
    def bind(P,grid):
        x,y,_=np.moveaxis(P,-1,0)
        ease=fade(abs(x),.193,.101)*fade(y,1.464,1.604)*.93
        return {**{name:value*(1-ease) for name,value in w(P,grid).items()},'chest':ease}
    return bind


def sleeves(f,sample,alt):
    for j,q in enumerate((-1,1)):
        x=q*173
        w=arm_bind(f,j)
        arm=f.arm_weights(j)
        rows=[(1616,x-54*q,0,8,8,0),(1603,x-44*q,32,45,-33,.03),
              (1589,x-27*q,44,66,-47,.08),(1572,x-12*q,53,75,-55,.13),
              (1535,x-3*q,51,76,-62,.19),(1497,x,48,75,-64,.27),(1454,x+2*q,43,70,-57,.33),
              (1401,x+2*q,40,65,-49,.41),(1351,x+1*q,37,62,-44,.48),(1307,x,37,60,-43,.62),
              (1264,x,37,59,-39,.66),(1222,x,37,58,-37,.72),(1172,x,38,56,-37,.80),
              (1121,x,37,55,-36,.92),(1109,x,34,51,-32,.99)]
        def fit(u,y,z,a,v):
            rd=(1.9*np.cos(5.1*a+.038*y)+1.4*np.sin(a*7-.034*y))*fade(y,1593,1460)
            rd+=6.8*g(y-1357-18*np.cos(a-.61*q),13)-3.8*g(y-1332+11*np.sin(a),13)
            u+=rd*np.sin(a);z+=rd*np.cos(a)
        sleeve=ring(f,'Della tailored coat sleeve',rows,w,textile(sample,alt,'sleeve'),34,14,
                    shape=fit,density=1.30)
        side=(sleeve.P.shape[1]//2)+(7 if q>0 else -7)
        seam=sleeve.P[4:-6,side]*1000
        seam[:,0]+=1.3*q
        seam[:,2]+=1.4
        path(f,'Della stitched upper sleeve seam',seam,1.45,
             lambda t:wool(t,(BLUE if alt else RED)*.77),w,seg=7,n=37,up=(0,0,1),flat=.65)
        if alt:
            pauldrons(f,sleeve,w,q)
        else:
            stripes(f,sleeve,w,q)
        cuff_rows=[(1197,x,34,55,-37,0),(1189,x,47,67,-50,.10),(1171,x,51,73,-57,.23),
                   (1132,x,50,71,-56,.66),(1105,x,45,62,-52,.92),(1095,x,42,58,-48,1)]
        color=(BLUE if alt else RED)*.81
        cuff=ring(f,'Della folded wool cuff',cuff_rows,arm,lambda t:wool(t,color),34,10,power=2.21,density=1.47)
        lining(f,cuff,0x362e31,6.1)
        for k in (2,-2):
            path(f,'Della cuff piping',cuff.P[k]*1000,2.3,EDGE,arm,seg=7,n=44,up=(0,1,0),flat=.72)
        for k in range(2 if alt else 1):
            bolt(f,'Della cuff brass rivet',x+q*(8+15*k),1134+18*k,72-3*k,arm,5.7)

        wrist(f,j,q,x,alt)
        glove(f,j,q,alt)


def stripes(f,outer,bones,q):
    for j in range(4):
        a=np.linspace(.13,1.95,30)*q
        y=1466+j*17+5.9*np.sin(a*q*2)
        p=conform(outer,a[None],y[None])[0]
        p[:,0]+=1.6*np.sin(a);p[:,2]+=1.6*np.cos(a)
        path(f,'Della stitched wheel shoulder stripe',p,1.8,EDGE,bones,seg=7,n=28,up=(0,0,1),flat=.68)


def pauldrons(f,outer,bones,q):
    a,u=np.meshgrid(np.linspace(-.42,2.94,25),np.linspace(0,1,9))
    for i in range(3):
        s=(a+(.11-.06*i))*q
        y=1605-i*31-41*u+12*g(a-.99,.64)-7.9*u*u*np.sin(a)**2
        p=conform(outer,s,y)
        normal=np.stack([np.sin(s),.64-.14*i+0*u,np.cos(s)],-1)
        shell=8.5+2.2*i+8.7*g(u-.65,.42)
        p+=normal*shell[...,None]
        color=lambda t:steel(t,BRASS*.94)
        plate=f.add(orient(Grid('Della shoulder brass scale',p*.001,bones=bones,paint=color,
                                tags=('lining',),density=1.42,crease=114)))
        lining(f,plate,0x49372e,4.0)
        path(f,'Della shoulder brass hem',p[-1],1.96,EDGE,bones,seg=7,n=31,up=(1,0,0),flat=.73)
        at=p[8,9]
        trace=at+normal[8,9]*np.array([-.3,1.5,3.2,4.3])[:,None]
        path(f,'Della shoulder brass screw',trace,[4.8,4.8,3.8,.3],EDGE,bones,seg=7,n=4,up=(0,1,0))


def wrist(f,j,q,x,alt):
    w=f.arm_weights(j)
    ring(f,'Della wrist dark chassis',[(1114,x,28,42,-27,0),(1090,x,27,42,-26,0),(1065,x,24,40,-23,0),
         (1039,x,23,38,-23,0)],w,lambda t:steel(t,DARK*.90),43,8,density=1.23)
    for idx,y in enumerate((1101,1073,1046)):
        r=29-idx*2.1
        ring(f,'Della wrist brass socket',[(y+6,x,r,48,-31,0),(y+3,x,r+2,50,-32,0),
             (y-3,x,r+2.3,50,-32,0),(y-6,x,r,47,-31,0)],w,
             lambda t:steel(t,BRASS if alt else BRASS*.87),36,6,density=1.31)
    for j0 in range(6):
        a=j0*np.pi/3
        p=np.array([x+29*np.sin(a),1089,11+31*np.cos(a)])
        trace=p+np.array([[0,-47,0],[0,-16,0],[0,21,0]])
        path(f,'Della brass wrist stay',trace,[2.1,3.72,2.3],EDGE if j0%2 else STEEL,w,
             seg=7,n=10,up=(0,0,1),flat=.75)
    center=np.array([x+q*12,1073,47])
    f.add(torus('Della brass wrist pinion',center*.001,[q*.31,.06,.947],.012,.0021,
                seg=32,sides=8,bones=w,paint=EDGE,crease=109))


def glove(f,j,q,alt):
    joint='wrist'+str(j)
    pivot=np.asarray(f.joints[joint][0])

    def p(x,y,z):
        return pivot+np.asarray([q*.91*x,-y*.965,z*.97])*.001

    palm0=[(0,-17,0,24,27),(0,0,0,23,27),(0,18,2,21,26),(0,39,-1,21,27),
           (1,53,-3,20,26),(1,66,-9 if j==0 else 0,16,23),(1,78,-15 if j==0 else 0,11,16),
           (1,91,-15 if j==0 else 0,0,0)]
    def dye0(t):
        angle,v=t.get('angle'),t.v
        stitch=.15*g(np.sin(angle+.38),.083)*np.sin(v*123)**12*fade(v,.1,.25)
        return leather(t,alt)*(.83+.14*g(v-.35,.24)+stitch)[...,None]
    rows=[[*p(x,y,z),r*.001,r*.001,d*.001,d*.001,2.36] for x,y,z,r,d in palm0]
    f.add(loft('Della leather glove palm',rows,33,bones=joint,paint=dye0,density=1.50,crease=136))

    def finger(points,width):
        def paint(t):
            v,a=t.get('along'),t.get('angle')
            joints=.15*g(v-.39,.034)+.13*g(v-.70,.026)
            fade0=.87+.13*np.cos(a-.28)-joints
            return leather(t,alt)*fade0[...,None]
        f.add(tube('Della glove finger lamination',np.array([p(*at) for at in points]),np.array(width)*.001,
                   seg=12,n=22,up=(0,1,0),bones=joint,paint=paint,density=1.36,crease=129))

    if j==0:
        finger([(12,54,12),(13,66,22),(10,73,38),(2,76,46),(-8,78,44)],[7.9,7.6,6.8,5.8,3.4])
        for i,(y,r) in enumerate([(83,7.84),(102,7.15),(119,6.74)]):
            angles=np.radians([-48,-12,28,61,100,138,174])
            u=np.array([22.1,27.6,27.3,26.2,21.0,18.3,14.7])-i*.85
            curve=np.stack([-16+u*np.cos(angles),y+np.linspace(-5,4,len(u)),-14-i*4+u*np.sin(angles)],-1)
            finger(np.vstack([[9,61+i*10,-10],curve]),r*np.array([.88,.95,1,.98,.89,.79,.66,.47]))
        finger([(-11,26,-8),(-24,43,-13),(-34,57,-15),(-38,70,-6),(-32,84,6)],
               [9.6,9.1,8.4,7.0,4.3])
        grab=(-15,70,10)
    else:
        for i,(z,r) in enumerate(((28,8.43),(10,8.26),(-9,7.89),(-26,6.44))):
            a=np.radians([42,4,-35,-71,-112,-151,-184,-203])
            span=26.2-i*.59
            curve=np.stack([-10+span*np.cos(a),78-span*np.sin(a)+np.sin(i)*2,z+2.3*np.sin(a+i)],-1)
            finger(curve,r*np.array([.85,.97,1,.96,.90,.75,.65,.45]))
        finger([(-11,27,15),(-24,47,29),(-35,61,32),(-37,79,24),(-28,89,16)],
               [9.5,9.0,8.1,7.2,4.4])
        grab=(-9,79,0)
    for z in (-12,10,27):
        stitch=[p(x,y,z+i) for i,(x,y) in enumerate(((9,22),(15,38),(12,53),(11,61)))]
        path(f,'Della glove back stitching',np.asarray(stitch)*1000,.92,dye(0x6e5a55),joint,
             seg=6,n=17,up=(0,0,1),flat=.70)
    f.meta.setdefault('grip',[]).append(p(*grab).round(5).tolist())


def footwear(f,sample,alt):
    def trouser_paint(t):
        a=t.get('a')
        x=t.P[...,0]*1000
        line=g(np.sin(x*.283+.68*np.sin(a)),.126)
        return wool(t,DARK,.92+.22*line)

    def hip_fit(x,y,z,a,v):
        center=g(x,41)*fade(np.cos(a),.23,.89)
        y-=10*fade(y,1123,1046)*center
        z-=7*fade(y,1129,1046)*center

    # The waist and fly bridge the paired legs under the open jacket panels.
    ring(f,'Della pinstripe high waist',[(1199,0,101,107,-96,0),(1187,0,103,109,-99,0),
         (1168,0,112,112,-102,0),(1133,0,118,115,-106,0),(1093,0,132,116,-109,0),
         (1069,0,133,110,-105,0),(1046,0,130,99,-104,0)],'hips',trouser_paint,34,17,
         power=2.16,shape=hip_fit,density=1.28)
    path(f,'Della trouser fly seam',[(-1,1181,110),(-2,1145,115),(0,1108,117),(3,1081,111)],
         1.08,lambda t:wool(t,DARK*.85),'hips',seg=6,n=21,up=(0,0,1),flat=.66)
    for j,q in enumerate((-1,1)):
        x=q*76
        w=f.leg_weights(j)
        pants=[(1104,x,50,92,-96,0),(1080,x,53,95,-97,.042),(1051,x,62,103,-101,.10),(994,x,58,98,-95,.18),
               (895,x,54,85,-90,.26),(812,x,50,76,-81,.35),(730,x,46,70,-78,.45),
               (657,x,43,66,-72,.51),(586,x,43,59,-67,.57),(541,x,41,59,-61,.61),
               (485,x,39,59,-62,.67),(412,x,36,54,-60,.77),(351,x,35,52,-57,.85),
               (277,x,36,50,-54,.94),(218,x,37,51,-58,1)]
        def crease(u,y,z,a,v):
            bunch=.74*g(y-544,108)+.81*g(y-275,93)+.49
            rad=(2.8*np.sin(.078*y+7.4*a)+3.4*np.cos(.061*y-8.2*a))*bunch
            u+=rad*np.sin(a);z+=rad*np.cos(a)
        def pinstripe(t):
            a,v=t.get('a'),t.get('v')
            p=sample(223+q*(38+3*np.sin(a)),491+356*v)
            x=t.P[...,0]*1000
            stripe=g(np.sin(x*.283+.68*np.sin(a)),.126)
            legline=g(np.sin(a*15.4+.12*np.sin(6*a+9*v)),.155)
            join=fade(t.P[...,1],1.090,.970)
            pattern=stripe*(1-join)+legline*join
            return wool(t,.96*DARK+.04*np.minimum(p,.50),.92+.22*pattern)
        ring(f,'Della pinstripe trouser leg',pants,w,pinstripe,31,18,power=2.15,shape=crease,density=1.40)
        boot(f,j,x,w,alt)


def boot(f,j,x,w,alt):
    foot='foot'+str(j)
    cuts=[(267,x,38,57,-58,0),(244,x,40,59,-57,0),(214,x,39,54,-57,0),(182,x,37,55,-56,0),
          (146,x,39,61,-58,0),(118,x,44,89,-63,0),(82,x,48,123,-69,0),
          (49,x,51,148,-70,0),(23,x,51,156,-72,0)]
    def wrinkles(u,y,z,a,v):
        beat=g(y-172,66)*(3.5*np.cos(y*.20+a*2.8)+2.2*np.sin(y*.105-a*6.2))
        u+=beat*np.sin(a);z+=beat*np.cos(a)
    ring(f,'Della leather railway boot',cuts,w,lambda t:leather(t,alt)*.84,40,12,power=2.65,
         shape=wrinkles,density=1.47)
    ring(f,'Della railway boot sole',[(31,x,51,156,-71,0),(25,x,56,158,-75,0),(14,x,56,159,-74,0),
         (6,x,54,157,-72,0),(5,x,0,51,51,0)],foot,RUBBER,45,7,power=3.2,density=1.31)
    for z in np.linspace(-64,145,9):
        path(f,'Della railway boot tread',[(x-48,7,z),(x+48,7,z+1)],5.1,RUBBER,foot,
             seg=6,n=4,up=(0,1,0),flat=.72)
    for i,(y,r,z) in enumerate(((236,43,61),(187,41,58),(140,42,76),(92,45,115))):
        color=lambda t:leather(t,alt)*.86
        ring(f,'Della leather boot harness',[(y+8,x,r,z,-65,0),(y+5,x,r+2,z+4,-67,0),
             (y-6,x,r+1,z+7,-66,0),(y-8,x,r,z+4,-65,0)],w,color,34,6,power=2.29,density=1.19)
        if not alt or i==0:buckle(f,'Della boot brass buckle',(x+12,y,z+7),(9,7),w)
    if alt:
        side=np.sign(x)
        f.add(torus('Della boot brass wheel',(np.array([x+side*42,134,27]))*.001,[side*.95,.08,.30],.015,.0028,
                    seg=33,sides=8,bones=w,paint=EDGE,crease=112))
    path(f,'Della boot toe leather seam',[(x-48,44,120),(x-31,34,150),(x,30,157),
         (x+31,34,150),(x+48,44,120)],2.12,RUBBER,foot,seg=7,n=33,up=(0,1,0),flat=.61)
