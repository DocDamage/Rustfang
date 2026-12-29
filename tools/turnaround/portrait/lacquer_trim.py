"""Leon carries paint in his costume as well as his tools."""
import numpy as np

from kit import Grid, curve, orient, torus, unit
from .cut import dye, lined, mix, path, ring
from .hitchwork import bolt, buckle
from .lacquer_hair import sheet_points
from .lacquer_material import CANVAS, canvas, cloth
from .sal import fade

STEEL=dye(0xb2a79b)
COPPER=dye(0xa67650)
LEATHER=dye(0x39302e)


def suit_fittings(f,neck):
    w=f.trunk_weights()
    steel=0xb1a585
    # The clip anchors to the band. The lower link lands back on the side pocket welt.
    belt=ring(f,'Leon waist leather belt',[(1164,0,123,106,-89,0),(1158,0,128,112,-94,1),
              (1137,0,132,112,-96,2),(1131,0,127,108,-94,3)],w,LEATHER,49,7,power=2.26)
    for q in (-1,1):
        buckle(f,'Leon rectangular belt buckle',(q*109,1147,73),(15,12),w)
        p=belt.P[1]*1000
        if q>0:
            p+=np.array([0,2,0])
        path(f,'Leon waist belt seam',p,1.35,LEATHER if q<0 else COPPER,w,seg=6,n=48,up=(0,1,0))
    for x,y in [(-63,1148),(64,1147)]:
        bolt(f,'Leon rear belt brass stud',x,y,-90,w,4.4)  # covered rear shanks
    links1=[(118,1134,70),(124,1090,94),(134,1051,99),(148,1040,70),(152,1057,40)]
    links2=[(114,1135,74),(127,1060,102),(142,1010,101),(157,1001,65),(153,1056,37)]
    chain=f.coat_weights(f.ground-1003/(1000*f.k),.5,None)
    for i,p in enumerate((links1,links2)):
        f.links('Leon wallet chain '+str(i),sheet_points(f,p),4.5/(1000*f.k),chain,steel,gap=1.34)
    # Locate the necklace along the same sculpted neck used by the rider rig.
    surface=neck.P*1000
    a=neck.attrs['a'][0]
    picks=np.linspace(0,len(a)-1,33,dtype=int)
    points=[]
    for i in picks:
        line=surface[:,i]
        y=1519-27*fade(np.cos(a[i]),-.28,.95)
        at=np.array([np.interp(y,line[::-1,1],line[::-1,j]) for j in range(3)])
        offset=4.8*np.array([np.sin(a[i]),.01,np.cos(a[i])])
        points.append(at+offset)
    travel=curve(np.asarray(points)*.001,230)
    length=np.r_[0,np.cumsum(np.linalg.norm(np.diff(travel,axis=0),axis=1))]
    target=np.linspace(0,length[-1],46)[:-1]
    p=np.stack([np.interp(target,length,a) for a in travel.T],-1)
    for j,origin in enumerate(p):
        tangent=unit(p[(j+1)%len(p)]-p[j-1])
        normal=unit(np.cross(tangent,[0,1,0]))
        if j%2:
            normal=unit(np.cross(normal,tangent))
        radius=.54*length[-1]/len(p)
        f.add(torus('Leon necklace chain',origin,normal,radius,.00078,seg=9,sides=5,ref=tangent,
                    squash=.74,bones=neck.bones,paint=STEEL,crease=112,density=.48))



def sash(f,sample,tails):
    w=f.trunk_weights()
    def decal(t):
        u,v=t.get('u'),t.get('v')
        p=sample(416-116*v+17*u,200+166*v+10*u)
        paint=CANVAS*.55+p*.45
        return canvas(t,paint,.64)
    u,v=np.meshgrid(np.linspace(-1,1,25),np.linspace(0,1,47))
    centers=np.interp(v,[0,.21,.40,.59,.79,1],[92,86,60,8,-49,-111])
    x=centers+(14+15*np.sin(v*2.32))*u
    y=1503-351*v+31*u*np.sin(v*np.pi)
    z=np.interp(v,[0,.19,.36,.55,.73,1],[92,123,147,159,145,89])
    z+=(7*np.cos(4.6*u-.84)+3*np.sin(u*14+v*11))*np.sin(v*np.pi)
    p=np.stack([x,y,z],-1)*.001
    piece=f.add(orient(Grid('Leon canvas cross sash',p,bones=w,paint=decal,tags=('lining',),
                            attrs={'u':u,'v':v},density=1.45)))
    lined(f,piece,0x87735a,3.2)
    path(f,'Leon woven sash edge',p[:,-1]*1000,1.43,lambda t:cloth(t,CANVAS),w,seg=7,n=44,up=(0,0,1))
    for j in (0,1):
        def shade(t,j=j):
            a=t.get('a')
            paint=sample(1200-68*np.sin(a),374+22*j+8*np.sin(a))
            return canvas(t,paint*.59+CANVAS*.41)
        def fold(x,y,z,a,v,j=j):
            y+=24*np.sin(a+.45+2.2*j)+6*np.sin(a*2)
            r=2*np.sin(y*.17+a*11)
            x+=r*np.sin(a);z+=r*np.cos(a)
        y=1158-19*j
        ring(f,'Leon sash waist overlap',[(y+11,0,123,110,-100,0),(y+7,0,132,117,-106,1),
             (y-8,0,133,118,-107,2),(y-13,0,125,111,-101,3)],w,shade,55,6,
             power=2.31,shape=fold,density=1.30)
    for q in (-1,1):
        knot=[(-113,1158,89),(-126,1085,105),(-145,1003,119),(-154,909,124),(-160,824,118),
              (-173,756+(45 if q>0 else 0),119)]
        knot=np.asarray(knot,float)+np.array([9*q,-14*q,5*q])
        def streamer(t):
            v=t.get('along')
            a=t.get('angle')
            proj=sample(263+14*np.sin(a)+7*np.sin(v*3),494+137*v)
            return canvas(t,CANVAS*.44+proj*.56,.78)
        path(f,'Leon weighted canvas sash end',knot,[24,29,36,32,23,7],streamer,tails,
             seg=21,n=52,up=(0,0,1),flat=.18)
    by=1137
    f.add(torus('Leon sash buckle bronze',np.array([-12,by,127])*.001,[0,0,1],.019,.00345,
                seg=36,sides=8,bones='spine',paint=COPPER,crease=110))
    for q in (-1,1):
        p=[(-12+q*12,by-16,127),(-15+q*8,by-36,140),(-17+q*13,by-67,142),
           (-19+q*13,by-103-11*q,132)]
        path(f,'Leon leather cord sash tassel',p,[2.8,3.1,3.2,6.3],COPPER,'hips',
             seg=9,n=24,up=(0,0,1),flat=.55)
        for i in range(5):
            x,y,z=p[-1]
            path(f,'Leon tassel thread',[(x+i*1.6-3,y+6,z),(x+i*1.7-3,y-15,z+2)],
                 .58,COPPER,'hips',seg=5,n=5,up=(0,0,1))


def paint_tin(f,sample):
    h='hips'
    path(f,'Leon paint pot belt loop',[(-104,1150,109),(-130,1122,110),(-145,1084,111),
         (-153,1054,110),(-152,1042,111)],9,LEATHER,h,seg=9,n=24,up=(0,0,1),flat=.37)
    cx=-148
    def paint(t):
        a,y=t.get('a'),t.get('v')
        pot=sample(275+15*np.sin(a),y)*.82
        return canvas(t,pot,.51)
    ring(f,'Leon paint tin steel wall',[(1058,cx,27,131,80,452),(1053,cx,29,134,79,457),
         (1033,cx,28,133,80,473),(999,cx,26,131,81,500),(976,cx,25,131,83,517),
         (972,cx,0,107,107,519)],h,paint,39,8,density=1.36)
    for y,r in [(1057,30),(975,28)]:
        ring(f,'Leon paint tin brass rim',[(y+4,cx,r-3,132,82,0),(y+1,cx,r,136,78,0),
             (y-3,cx,r,135,79,0),(y-6,cx,r-3,133,82,0)],h,STEEL,36,4)
    path(f,'Leon paint tin wire handle',[(cx-25,1047,107),(cx-20,1073,106),(cx,1084,106),
         (cx+18,1074,107),(cx+24,1046,106)],1.65,STEEL,h,seg=8,n=22,up=(0,0,1))
    path(f,'Leon brush handle',[(cx+9,1040,110),(cx+13,1079,111),(cx+20,1111,114)],3.1,
         COPPER,h,seg=9,n=19,up=(0,0,1),flat=.88)


def trim(f,sample,alt,tails,neck):
    if alt:
        sash(f,sample,tails)
        paint_tin(f,sample)
    else:
        suit_fittings(f,neck)
