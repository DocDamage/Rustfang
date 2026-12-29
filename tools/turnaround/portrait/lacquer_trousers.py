"""Turned-up pinstripe pants, divided pleats, loafers and strapped work boots."""
import numpy as np

from .cut import dye, mix, path, ring
from .hitchwork import carving
from .lacquer_material import BLACK, GRAPHITE, canvas, cloth, pinstripe, skin
from .sal import fade, g

LEATHER=dye(0x362b2a)
EDGE=dye(0x9b6548)
RUBBER=dye(0x211b20)
METAL=dye(0x9e8f7b)


def seat(f,sample,alt):
    def paint(t):
        s=np.sin(t.get('a'))
        v=t.get('v')
        front=sample(353+62*s,v)
        back=sample(1200-61*s,v-5)
        base=mix(back,front,fade(np.cos(t.get('a')),-.30,.70))
        base=base*.25+(GRAPHITE if alt else BLACK)*.75
        return cloth(t,base) if alt else pinstripe(t,base,20,.5)
    ring(f,'Leon tailored trousers seat',[(1135,0,114,96,-93,407),(1103,0,126,96,-99,425),
         (1063,0,137,103,-109,453),(1012,0,138,105,-110,481),(966,0,135,97,-108,515),
         (923,0,113,84,-95,540),(892,0,105,76,-78,558),(854,0,63,43,-65,572),
         (830,0,0,-6,-6,581)],f.trunk_weights(),paint,39,15,power=2.23,density=1.29)


def leg(f,sample,ref,j,q,alt):
    w=f.leg_weights(j)
    x=q*91

    def paint(t):
        a,v=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        d=np.interp(v,[466,527,655,775,889],[50,57,68,75,81])
        if alt:
            x=356+q*(d+5)+32*s
            front=sample(x,np.clip(v,470,820))
            rear=sample(1190-q*(d+9)-29*s,np.clip(v,471,818))
            side=sample(793+24*c,np.clip(v,505,819))
            color=mix(mix(rear,front,fade(c,-.37,.69)),side,.66*fade(abs(c),.77,.08))
            return cloth(t,color)
        front=sample(347+q*d+14*s,np.maximum(v,578))
        rear=sample(1203-q*(d+11)-13*s,np.maximum(v,572))
        side=sample(788+17*c,np.clip(v+4,497,883))
        projection=mix(mix(rear,front,fade(c,-.44,.70)),side,.27*fade(abs(c),.74,.14))
        grain=np.minimum(projection,.35+.38*fade(v,751,894)[...,None])
        col=mix(BLACK,grain,.42+.36*fade(v,751,890))
        return pinstripe(t,col,17,.7)

    def fitting(u,y,z,a,v):
        if alt:
            fold=8.4*np.sin(5*a+.013*y)+4.6*np.sin(10*a-.004*y)
            fold*=fade(y,1073,901)*fade(y,249,289)
            taper=12*fade(y,348,277)
            y+=taper*np.sin(a*3+.33)
        else:
            fold=3.4*np.sin(6*a+.047*y)+2.0*np.cos(9*a-.008*y)+1.5*np.sin(14*a+.036*y)
            fold*=.44+.98*g(y-573,117)+.63*g(y-317,105)
            z+=5.6*g(np.sin(a),.163)*fade(np.cos(a),.21,.94)
        u+=fold*np.sin(a)
        z+=fold*np.cos(a)
        y+=7*np.sin(a*3+.02*y)*g(y-410,193)
    if alt:
        table=[(1060,x,61,100,-112,466),(1013,x,66,109,-114,491),(935,x,77,113,-112,515),
               (849,x,83,109,-110,544),(759,x,84,111,-106,586),(653,x,83,109,-106,635),
               (562,x,85,115,-110,690),(447,x+7*q,85,112,-113,737),(351,x+8*q,87,114,-108,792),
               (294,x+8*q,85,110,-106,817),(283,x+8*q,57,72,-70,827),(237,x+5*q,52,65,-67,850),
               (206,x+3*q,32,45,-52,881)]
    else:
        table=[(1035,x,66,107,-113,466),(983,x,70,106,-109,495),(912,x,72,100,-101,532),
               (838,x,68,96,-95,580),(757,x,61,87,-91,620),(674,x,55,84,-83,660),
               (597,x,51,80,-71,704),(545,x,49,76,-65,744),(491,x,47,71,-69,779),
               (433,x,49,66,-77,800),(362,x,47,57,-78,832),(292,x,44,51,-70,856),
               (220,x,39,50,-62,887),(177,x,38,47,-55,910),(145,x,33,45,-53,924)]
    name='Leon articulated hakama pleat' if alt else 'Leon pinstriped trousers'
    pants=ring(f,name,table,w,paint,43,17,shape=fitting,density=1.38)
    if alt:
        path(f,'Leon pleated hem roll',pants.P[-1]*1000,1.68,lambda t:cloth(t,GRAPHITE),w,
             seg=7,n=41,flat=.57,up=(0,1,0))
    else:
        def cuff(t):
            a=t.get('a')
            cx=266 if q<0 else 415
            front=sample(cx+23*np.sin(a),t.get('v'))
            rear=sample(1200-q*111-18*np.sin(a),t.get('v')-2)
            return canvas(t,mix(rear,front,fade(np.cos(a),-.51,.53)))
        lap=ring(f,'Leon turned trouser canvas cuff',[(229,x,40,52,-62,882),(225,x,44,56,-66,885),
                 (188,x,43,53,-62,904),(157,x,40,52,-58,926),(148,x,35,47,-54,929)],
                 w,cuff,39,7,power=2.12,density=1.22)
        path(f,'Leon trouser cuff seam',lap.P[-2]*1000,1.45,lambda t:cloth(t,np.array([.57,.46,.34])),
             w,seg=6,n=38,flat=.64,up=(0,1,0))
        ring(f,'Leon bare ankle',[(165,x,30,42,-45,0),(140,x,27,40,-41,0),(115,x,28,38,-40,0),
             (91,x,27,42,-39,0)],w,lambda t:skin(t,ref,True),30,8,density=1.08)


def shoes(f,sample,j,q,alt):
    x=q*91
    foot='foot'+str(j)
    w=f.leg_weights(j)
    tab=[(112,x,34,47,-54,945),(88,x,38,68,-58,958),(61,x,42,104,-61,972),
         (41,x,46,142,-60,982),(29,x,45,160,-59,993),(16,x,44,164,-59,1002)]
    if alt:
        tab=[(224,x,32,45,-53,860),(190,x,34,48,-54,891),(145,x,36,51,-55,925),(119,x,35,52,-56,941)]+tab
    def leather(t):
        a,v=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        front=sample(345+q*75+17*s,np.clip(v,962,998))
        side=sample((791 if alt else 751)+34*c,np.clip(v,954,1001))
        back=sample(1198-q*102-13*s,v)
        shade=mix(back,front,fade(c,-.56,.67))
        shade=mix(shade,side,fade(abs(c),.93,.27)*.74)
        grain=.88+.13*np.cos(a*21-v*.33)**10
        base=np.array([.182,.151,.148])
        return (base*.59+np.minimum(shade,.39)*.41)*grain[...,None]
    ring(f,'Leon leather shoe upper',tab,w,leather,39,9,power=2.57,density=1.41)
    ring(f,'Leon flexible leather sole',[(25,x,44,162,-61,0),(20,x,46,165,-64,0),
         (13,x,47,166,-63,0),(7,x,43,162,-61,0),(6,x,0,49,49,0)],
         foot,RUBBER,37,6,power=3.0,density=1.29)
    ring(f,'Leon wooden heel',[(30,x,39,7,-64,0),(22,x,37,7,-61,0),(7,x,34,4,-61,0),
         (4,x,31,4,-60,0),(3,x,0,-25,-25,0)],foot,LEATHER,31,7,power=3.16)
    path(f,'Leon sewn toe welt',[(x-41,31,87),(x-43,22,124),(x-38,19,154),
         (x,19,166),(x+38,18,154),(x+43,22,124),(x+41,31,87)],1.8,EDGE,foot,seg=7,n=36,up=(0,1,0))
    if alt:
        for i in range(4):
            v=i*24
            ring(f,'Leon boot cloth wrap',[(213-v,x,33,47,-54,0),(209-v,x,35,49,-56,0),
                 (192-v,x,35,48,-55,0),(190-v,x,32,46,-53,0)],w,
                 lambda t:cloth(t,BLACK*.92),30,7,power=2.28)
        for i in range(2):
            z=i*24
            path(f,'Leon copper boot strap',[(x-34,75,69+z),(x-27,93,58+z),(x,105,45+z),
                 (x+27,110,29+z),(x+35,118,24+z)],5.2,EDGE,w,seg=10,n=29,up=(0,0,1),flat=.34)
    else:
        def front(a,b):
            return 133-.012*(a-x)**2-.91*(b-45)
        outline=[(x-31,43),(x-29,53),(x-25,57),(x+22,57),(x+29,52),(x+33,43),
                 (x+28,38),(x-26,38)]
        carving(f,'Leon polished loafer brass insert',outline,front,2.9,foot,EDGE,3.4,26)
        path(f,'Leon boot doubled stitch',[(x-35,58,99),(x,72,91),(x+35,58,99)],
             1.8,METAL,foot,seg=7,n=19,up=(0,0,1))


def lower(f,sample,ref,alt):
    seat(f,sample,alt)
    for j,q in enumerate((-1,1)):
        leg(f,sample,ref,j,q,alt)
        shoes(f,sample,j,q,alt)
