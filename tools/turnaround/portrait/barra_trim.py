"""Attached service ribbons, waist hardware and stitched ammunition pouches."""
import numpy as np
from kit import Grid, orient, torus
from .barra_material import GILT,body_depth,leather,lining,wool
from .cut import dye, path, ring
from .hitchwork import bolt,buckle,carving
from .sal import fade, g

BRASS=dye(0xb09a67)
CORD=dye(0x9e7f46)
COLOR=[0x654e72,0x7d6162,0xb59668,0x5d7a7e,0x75433e,0x77604e,0x9a8871]


def ribbons(f,shell,alt):
    w=shell.bones
    def fit(x,y):
        return body_depth(shell,x,y)+7.2
    row_centers=[(111,1304,48),(112,1284,48)] if alt else [(110,1302,40),(114,1286,44)]
    for x,y,half in row_centers:
        mount=[(x-half,y-7),(x-half,y+9),(x-half+4,y+11),(x+half,y+8),(x+half,y-9)]
        carving(f,'Ida medal mounting rail brass',mount,fit,3.1,w,BRASS,2.5,24)
        swatch=[(x-half+1.5,y-6),(x-half+1.4,y+7),(x+half-1.2,y+6),(x+half-1.5,y-7)]
        def ribbon(t,x=x,half=half):
            a=t.get('px')[...,0]
            count=(a-x+half)*7/(2*half)
            stripe=np.minimum(count.astype(int),6)
            color=np.array([dye(k)(t) for k in COLOR])
            pigment=color[(stripe+(2 if alt else 0))%7]
            fold=g(count-np.rint(count),.045)
            return wool(t,pigment,.94-.28*fold)
        carving(f,'Ida drawn service ribbons',swatch,lambda x,y:fit(x,y)+2.7,
                2.4,w,ribbon,1.8,38)
    medals=[(76,1253,11),(106,1247,12),(135,1243,9)] if alt else [(108,1258,9),(136,1230,10)]
    for i,(x,y,r) in enumerate(medals):
        att=y+26
        ribbon=[(x-5,att),(x+5,att),(x+5.6,y+12),(x,y+8),(x-4.8,y+13)]
        if not alt:
            ribbon=[(u+3.4,v+2) for u,v in ribbon]
        carving(f,'Ida hanging medal ribbon',ribbon,fit,3.1,w,
                lambda t,i=i:wool(t,dye(COLOR[(i*2+1)%7])(t)),2.4,22)
        center=np.array([x,y,float(fit(x,y))+4.2])
        shape=[]
        for j in range(31):
            a=np.pi*2*j/31
            R=r*(1-.09*(j%3))
            shape.append((x+R*np.sin(a),y+R*np.cos(a)))
        carving(f,'Ida cast brass service medal',shape,lambda x,y:fit(x,y)+2.6,
                4.4,w,BRASS,2.4,31)
        f.add(torus('Ida medallion brass outer rim',center*.001,[.15,.01,.98],(r-2.4)*.001,.0009,
                    seg=23,sides=7,bones=w,paint=BRASS,crease=123))
        for j in (-1,0,1):
            a=center+np.array([2.8*j,-1.9,2.1])
            path(f,'Ida medal brass bars',[a,a+[0,5.4-abs(j),.1]],.84,BRASS,
                 w,seg=6,n=5,up=(0,0,1))
        path(f,'Ida medal brass hanger',[center+[0,r-1.4,-.7],center+[0,r+3,0]],1.48,
             BRASS,w,seg=8,n=7,up=(0,0,1))


def braid(f,body):
    w=body.bones
    for k in range(2):
        trail=[(-128,1374),(-113,1343),(-105,1319-10*k),(-88,1301-12*k),
               (-68,1314-9*k),(-52,1338-4*k),(-40,1363)]
        points=np.array([(x,y,float(body_depth(body,x,y))+9+2.9*g(y-1316,44)) for x,y in trail])
        def pigment(t):
            a,v=t.get('angle'),t.get('along')
            slot=g(np.sin(5*a+118*v),.28)
            return wool(t,GILT,.88-.24*slot+.16*np.cos(3*a+43*v)**6)
        path(f,'Ida braided brass cord',points,[2.8,3.4,3.9,4.0,3.5,3.1,2.3],
             pigment,w,seg=10,n=40,up=(0,0,1),flat=.72)
    for x,y in ((-127,1374),(-40,1363)):
        bolt(f,'Ida braid brass anchor',x,y,float(body_depth(body,x,y))+8,w,3.4)


def diagonal(f,body):
    v,u=np.meshgrid(np.linspace(0,1,43),np.linspace(-1,1,12),indexing='ij')
    h=1393-365*v
    x=-144+251*v+9*np.sin(v*np.pi)+15*u
    y=h+7.1*u
    z=body_depth(body,x,y)+9+1.8*np.cos(u*2.4)
    strip=f.add(orient(Grid('Ida diagonal leather harness',np.stack([x,y,z],-1)*.001,
                            bones=body.bones,paint=lambda t:leather(t,True),
                            attrs={'u':u,'v':v},tags=('lining',),density=1.28)))
    lining(f,strip,0x492e29,5.4)
    for j in (0,-1):
        path(f,'Ida harness sewn edge',strip.P[:,j]*1000,1.58,lambda t:leather(t,True),
             body.bones,seg=7,n=43,up=(0,0,1),flat=.63)
    for v in (.55,.91):
        i=int(v*(x.shape[0]-1))
        # The buckle turns with the strap's local surface.
        a=strip.P[i,strip.P.shape[1]//2]*1000
        p=np.array([a+[-13,10,1],a+[-4,17,1],a+[15,-2,2],a+[6,-14,1],a+[-13,10,1]])
        path(f,'Ida square belt brass ring',p,2.36,BRASS,body.bones,seg=8,n=17,up=(0,0,1))
        path(f,'Ida belt brass tongue',[a+[-6,7,3],a+[6,-4,4]],1.6,BRASS,body.bones,
             seg=7,n=8,up=(0,0,1))


def waist(f,body,sample,alt):
    w=f.trunk_weights()
    fit=[(1070,0,151,119,-114,0),(1062,0,158,126,-121,1),(1043,0,160,128,-125,2),
         (1012,0,159,128,-126,3),(1005,0,153,123,-119,4)]
    band=ring(f,'Ida wide leather waist belt',fit,w,lambda t:leather(t,alt),61,7,power=2.25,density=1.36)
    for i in (2,-3):
        path(f,'Ida waist lockstitch',band.P[i]*1000,1.48,dye(0x846e54),w,
             seg=7,n=56,up=(0,1,0),flat=.53)
    buckle(f,'Ida broad waist brass buckle',(6 if alt else -4,1038,132),(24,19),w)
    for q in (-1,1):
        x=118*q
        cx=x+(6 if alt else 0)
        pos=[(cx-29,1012),(cx+26,1011),(cx+31,984),(cx+34,930),(cx+23,910),
             (cx-27,912),(cx-35,939),(cx-35,983)]
        def depth(x,y,cx=cx):
            return 93-.004*(x-cx)**2+6*g(y-960,36)
        carving(f,'Ida leather equipment pouch',pos,depth,23,'hips',lambda t:leather(t,alt),11,29)
        flap=[(cx-27,1019),(cx+24,1015),(cx+29,1005),(cx+30,973),(cx+8,966),
              (cx-17,973),(cx-30,974)]
        carving(f,'Ida folded leather pouch flap',flap,lambda x,y:depth(x,y)+22,3.6,
                'hips',lambda t:leather(t,alt),5.2,28)
        p=[(x,y,depth(x,y)+25) for x,y in flap[:]]
        path(f,'Ida sewn pouch edge',p,1.26,dye(0xa18a69),'hips',seg=6,n=29,up=(0,0,1))
        buckle(f,'Ida pouch brass clasp',(cx-5,969,123),(7,9),'hips')
        if alt:
            path(f,'Ida scabbard leather loop',[(cx,1009,109),(cx+21*q,966,111),(cx+18*q,924,105)],
                 6.1,lambda t:leather(t,True),'hips',seg=10,n=26,up=(0,0,1),flat=.40)


def trim(f,body,sample,alt):
    ribbons(f,body,alt)
    waist(f,body,sample,alt)
    if alt:
        diagonal(f,body)
    else:
        braid(f,body)
