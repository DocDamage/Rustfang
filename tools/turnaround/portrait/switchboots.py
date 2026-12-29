"""Fitted cordura trousers and leather boots with flexible ankle cuffs."""
import numpy as np

from .cut import dye, path, ring
from .hitchwork import bolt, buckle, carving
from .pigment import blend
from .sal import fade, g

RUBBER=dye(0x332b2d)
CORD=dye(0x302a2a)
LEATHER=dye(0x3d3030)
STEEL=dye(0xa1978d)


def waist(f,sample,alt):
    def paint(t):
        s,c=np.sin(t.get('a')),np.cos(t.get('a'))
        row=t.get('v')
        y=np.interp(row,[407,479,542],[425,467,491])
        if alt:
            front=sample(282+40*s,y)
            back=sample(1231-37*s,y-4)
        else:
            # Pick the twill just below the belt, keeping the metalwork on the actual belt.
            front=sample(369+23*s,501+24*np.interp(row,[407,542],[0,1]))
            back=sample(1195-23*s,498+21*np.interp(row,[407,542],[0,1]))
        return blend(back,front,fade(c,-.39,.60))
    ring(f,'Nell trousers seat',[(1036,0,128,78,-87,407),(1008,0,139,85,-101,423),
         (977,0,153,94,-113,443),(942,0,164,97,-123,462),(901,0,166,94,-121,479),
         (860,0,155,75,-112,502),(820,0,125,68,-94,518),(785,0,72,57,-72,536),
         (765,0,0,-5,-5,542)],f.trunk_weights(),paint,48,9,power=2.26,density=1.54)


def trouser(f,sample,j,q,alt):
    x=q*92
    weights=f.leg_weights(j)
    def paint(t):
        a,row=t.get('a'),t.get('v')
        c,s=np.cos(a),np.sin(a)
        blend_y=np.interp(row,[465,500,572,661,712,796,864],[501,527,578,657,722,789,849])
        if alt:
            front_mid=282+q*np.interp(blend_y,[501,590,730,849],[50,59,69,83])
            rear_mid=1231-q*np.interp(blend_y,[501,590,730,849],[47,62,75,88])
            front=sample(front_mid+15*s,blend_y)
            back=sample(rear_mid-14*s,blend_y-4)
            flank=sample(729+14*c,blend_y)
        else:
            # Use cloth alongside the steel pad so the pad appears only where it is mounted.
            src=np.interp(row,[465,520,640,671,727,791,862],[505,530,628,644,773,798,863])
            front_mid=342+q*np.interp(blend_y,[501,590,730,849],[57,74,84,100])
            rear_mid=1229-q*np.interp(blend_y,[501,590,730,849],[67,77,85,97])
            front=sample(front_mid+16*s,src)
            back=sample(rear_mid-14*s,blend_y)
            flank=sample(769+13*c,src)
        color=blend(back,front,fade(c,-.47,.67))
        color=blend(color,flank,.61*fade(abs(c),.81,.13))
        stripe=fade(q*s,.85,.98)*fade(row,467,508)
        strip=sample((347 if alt else 434)+4*np.sin(a*11),560+26*np.sin(row*.012))
        if alt:
            strip=.31*strip+.69*np.array([.63,.25,.235])
        if not alt:
            strip=.35*strip+.65*np.array([.48,.23,.23])
        return blend(color,strip,stripe*.76)

    def creases(x,y,z,a,row):
        fold=3.8*np.sin(a*7+y*.052)+2.7*np.sin(12*a-y*.084)
        fold*=.42+1.55*g(y-530,80)+1.05*g(y-317,109)
        x+=fold*np.sin(a)
        z+=fold*np.cos(a)
        y+=6*np.sin(a*3+y*.02)*g(y-410,204)
    ring(f,'Nell articulated trouser',[(931,q*88,70,100,-117,465),(879,q*89,74,100,-112,490),
         (817,q*92,76,94,-102,520),(747,q*95,70,91,-94,565),(674,q*94,62,86,-82,612),
         (598,x,56,78,-70,653),(558,x,52,80,-64,674),(519,x,49,78,-65,704),
         (468,x,47,64,-76,746),(410,x,50,60,-80,775),(356,x,47,56,-77,804),
         (298,x,43,51,-67,835),(225,x,39,45,-58,862),(182,x,33,42,-51,879)],
         weights,paint,46,11,shape=creases,density=1.51)
    if not alt:
        knee(f,x,'knee'+str(j),weights)


def knee(f,x,plate,weights):
    def shell(u,v):
        return 86-.0048*(u-x)**2-.0009*(v-551)**2
    outline=[(x-39,579),(x-29,611),(x+22,615),(x+37,589),(x+33,544),
             (x+16,509),(x-10,508),(x-32,536)]
    carving(f,'Nell knee pad backing',outline,shell,4,plate,LEATHER,rise=3,segments=26)
    slim=[(x+.88*(u-x),550+.90*(v-550)) for u,v in outline]
    def brushed(t):
        u,v=np.moveaxis(t.get('px'),-1,0)
        scrape=.66+.28*fade(np.sin(.14*u+.058*v)+np.sin(.34*u-.17*v)*.55,-.91,.76)
        shine=.058*np.sin(.48*u+.056*v)**10
        return (scrape+shine)[...,None]*np.array([.65,.585,.548])
    carving(f,'Nell steel knee plate',slim,lambda u,v:shell(u,v)+7,4,plate,brushed,rise=6,segments=28)
    for dx,y in ((-22,587),(18,595),(-14,532),(16,530)):
        bolt(f,'Nell kneepad steel',x+dx,y,shell(x+dx,y)+12,plate,3.1)
    for y in (591,534):
        ring(f,'Nell kneepad strap',[(y+6,x,51,74,-68,2),(y+2,x,55,78,-74,3),
             (y-7,x,54,79,-73,5),(y-8,x,50,72,-64,6)],weights,LEATHER,33,6,power=2.47)


def boot(f,sample,j,q,alt):
    x=q*92
    weights=f.leg_weights(j)
    sole='foot'+str(j)
    def leather(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        front=sample((282 if alt else 341)+q*(80 if alt else 98)+20*s,row)
        rear=sample((1231 if alt else 1228)-q*99-21*s,row)
        flank=sample((752 if alt else 771)+20*c,np.minimum(row+3,1002))
        return blend(blend(rear,front,fade(c,-.38,.67)),flank,.61*fade(abs(c),.73,.08))
    ring(f,'Nell boot upper',[(252,x,36,56,-61,858),(241,x,44,64,-67,872),
         (196,x,43,63,-62,898),(153,x,42,59,-57,925),(113,x,41,73,-58,944),
         (78,x,44,110,-61,963),(53,x,49,149,-61,982),(36,x,51,166,-59,993),
         (26,x,51,167,-58,1001)],weights,leather,46,9,power=2.68,density=1.59)
    ring(f,'Nell rubber boot sole',[(34,x,51,168,-60,0),(28,x,54,171,-62,0),
         (14,x,55,172,-63,0),(7,x,52,170,-60,0),(6,x,0,50,50,0)],
         sole,RUBBER,43,5,power=3.3,density=1.37)
    for n in range(9):
        z=-52+25.2*n
        half=46 if n in (0,8) else 51
        path(f,'Nell boot tread',[(x-half,12,z),(x+half,12,z)],4.6,RUBBER,
             sole,seg=6,n=4,up=(0,1,0),flat=.61)
    for y,z,w in [(219,64,43),(151,66,43)]:
        ring(f,'Nell buckled boot strap',[(y+9,x,w,z,-62,0),(y+7,x,w+3,z+4,-66,0),
             (y-8,x,w+2,z+4,-65,0),(y-10,x,w,z,-61,0)],weights,LEATHER,34,6,power=2.46)
        buckle(f,'Nell boot steel',(x+q*13,y,z+7),(10,7),weights)
    for k in range(3):
        z=103+k*13
        path(f,'Nell boot instep seam',[(x-32,60-k*4,z),(x,65-k*4,z+4),(x+32,62-k*4,z)],
             1.55,CORD,weights,seg=6,n=18,up=(0,1,0),flat=.69)


def lower(f,sample,alt):
    waist(f,sample,alt)
    for j,q in enumerate((-1,1)):
        trouser(f,sample,j,q,alt)
        boot(f,sample,j,q,alt)
