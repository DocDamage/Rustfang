"""Sculpt the heavy-soled boots, waist webbing and compact radio gear."""

from math import cos, pi, sin

import numpy as np

from mesh import TAU, ball, guide, net, shell, spline, tube
from wardrobe import box, buckle, facing, rim, signpow, stitching


def boots(side,m):
    base = 70.2
    rows = [(-47,10.5,818,840),(-40,21,797,839),(-27,28,782,839),(-11,30,786,838),
            (7,33,795,839),(27,36,803,840),(42,38,809,840),(58,35,815,839),
            (73,29,820,839),(80,16,826,838),(83,1.4,831,837)]
    p = np.linspace(-47,83,100)[:,None]
    a = np.arange(86)[None,:]*TAU/86
    w,hi,lo = np.moveaxis(spline(rows,p),-1,0)
    heel_to_toe = side*(base+.112*p+w*signpow(np.sin(a),.82))
    y = lo-(lo-hi)*np.maximum(0,np.cos(a))**.69+2.9*np.maximum(0,-np.cos(a))
    grid = np.stack([heel_to_toe,np.broadcast_to(p,y.shape),y],-1)
    net('Shaped work boot upper',grid,m['leather'],'boots')
    ankle = [(741,base,-4,27,27),(753,base,-5,28,28),(764,base,-4,29,28.5),(777,base,-4,26,28),
             (792,base,-3,25,27),(806,base,-1,27,28),(817,base,2,28,28)]
    ankle = [(y,side*x,d,w,r) for y,x,d,w,r in ankle]
    shell('Creased leather boot shaft',ankle,m['leather'],'boots',.89,2.5,52)
    t = np.arange(120)[None,:]*TAU/120
    h = np.linspace(832,851.6,22)[:,None]
    toe = np.maximum(0,np.cos(t))
    d = 18+67*signpow(np.cos(t),.9)
    w = (34.3+6*toe)*(1-.0073*(h-832))
    x = side*(base+.10*d+w*signpow(np.sin(t),.82))
    arch = 4.15*np.exp(-((d+2)/14)**2)
    y = h-4.0*toe**5-arch*(h-832)/20
    sole = np.stack(np.broadcast_arrays(x,d,y),-1)
    net('Deep rubber tread sole',sole,m['rubber'],'boots')
    rim('Oxidized welt binding',sole[4],m['stitch'],'boots',.87)
    rim('Layered sole lower edge',sole[8],m['seam'],'boots',.92)
    for k in range(0,120,5):
        q=sole[-1,k]
        tangent=sole[-1,(k+1)%120]-sole[-1,k]
        normal=np.array([-tangent[1],tangent[0],0])
        normal*=np.sign(np.dot(normal,q-[side*base,18,852]))
        normal/=np.linalg.norm(normal)
        q=q+normal*1.18+[0,0,-6.4]
        box('Separate tractor tread lug',q,(3.6,3.9,5.8),.9,m['rubber'],'boots')
        box('Tread shoulder wear',q+normal*.7+[0,0,-3.5],(3.1,3.6,.5),.48,m['seam'],'boots')
    for d0 in (40,45):
        i=np.argmin(abs(p[:,0]-d0))
        curve = grid[i,np.r_[np.arange(72,86),np.arange(15)]].copy()
        curve[:,2]-=1.18
        stitching('Toe cap twin needle seam',curve,m['stitch'],'boots',radius=.48)
    def lasted(d, angle, rise):
        width, upper, lower = np.moveaxis(spline(rows,d),-1,0)
        x = side*(base+.112*d+(width+rise*.24)*signpow(np.sin(angle),.82))
        y = lower-(lower-upper)*np.maximum(0,np.cos(angle))**.69-rise
        return np.stack(np.broadcast_arrays(x,d,y),-1)

    for d0, slant, offset in [(26,.30,-.14), (45,-.24,.23)]:
        angle = np.linspace(-1.19,1.19,65)
        v = np.linspace(-4.7,4.7,15)[:,None]
        shape = lasted(d0+v+slant*20*np.sin(angle),angle,1.8)
        facing('Crossed boot harness strap',shape,m['strap'],'boots',['Boot toe harness'],.0048)
        for edge in (1,-2):
            tube('Boot strap welt stitch',shape[edge]+[0,0,-.48],.38,m['stitch'],'boots',6)
        loop = guide([(-.215,-5.4),(-.22,4.2),(-.15,5.8),(.15,5.8),
                      (.22,4.2),(.22,-4.1),(.15,-5.4),(-.215,-5.4)],36)
        t = offset+loop[:,0]
        points = lasted(d0+loop[:,1]+slant*20*np.sin(t),t,4.2)
        tube('Boot harness cast buckle',points,1.25,m['brass'],'boots',8,closed=True)
        points = lasted(d0+np.linspace(-5.3,5.3,12)+slant*20*np.sin(offset),offset,4.7)
        tube('Boot harness buckle tongue',points,.69,m['gold'],'boots',7)
    heel = guide([(side*(base+14),-35,832),(side*(base+13),-34,815),
                  (side*(base+11),-28,791),(side*(base+11),-29,774)],39)
    for extent in (0,2.8):
        tube('Reinforced heel counter seam',heel+[side*extent,-.5,0],.46,m['stitch'],'boots',7)
    b = np.linspace(750,770,13)[:,None]
    t = np.arange(95)[None,:]*TAU/95
    x = side*(base+28.7*np.sin(t))
    d = -3+29.4*np.cos(t)
    shape=np.stack(np.broadcast_arrays(x,d,b),-1)
    facing('Ankle strap',shape,m['strap'],'boots',['Ankle strap'],.004,wrap=True)
    rim('Ankle strap double topstitch',shape[1],m['stitch'],'boots')
    rim('Ankle strap double topstitch',shape[-2],m['stitch'],'boots')
    buckle('Ankle bearing brass buckle',side*(base+9),27.3,760,8.5,9.2,m['brass'],'boots')


def waist(m):
    a = np.arange(146)[None,:]*TAU/146
    h = np.linspace(325,350,17)[:,None]
    x = (75.7-(h-325)*.10)*signpow(np.sin(a),.81)
    d = 5+(58-(h-325)*.08)*signpow(np.cos(a),.92)
    y = h+1.58*np.sin(3*a)+.9*np.cos(a)
    grid = np.stack([x,d,y],-1)
    facing('Leather equipment belt',grid,m['strap'],'waist',['Waist reinforcement'],.006,wrap=True)
    for row in (2,-3):
        rim('Belt golden edge stitch',grid[row],m['stitch'],'waist',.43)
    buckle('Rectangular center belt buckle',1,65,336,13.1,11.4,m['gold'],'waist')
    for k in range(6,146,7):
        q = grid[8,k]
        ball('Belt eyelet brass rim',q+[.95*sin(k*TAU/146),1.3*cos(k*TAU/146),0],
             (1.85,1.08,1.85),m['bronze'],'waist',11)
    for k in (8,26,52,66,82,99,123,138):
        strip = grid[:,k-2:k+3]+[2.6*sin(k*TAU/146),2.6*cos(k*TAU/146),0]
        facing('Belt keeper',strip,m['seam'],'waist',['Belt keeper'],.0051)
    for side in (1,-1):
        for rear in (False,True):
            if rear and side==1:
                continue
            z = -1 if rear else 1
            for k in range(3 if side<0 else 2):
                length = 398+k*(13 if side<0 else 11)
                path=guide([(side*(16+k*4),z*64,348),(side*(28+k*6),z*72,368+k*.9),
                            (side*(56+k*4),z*63,length),(side*(76+k*3),z*47,length-5),
                            (side*(84+k*2),z*30,373+k*4),(side*71,z*(35+k*4),351)],64)
                if side>0:
                    path[:,0] = 41+path[:,0]*.59
                tube('Olive patch cable loop',path,2.25+(k%2)*.22,m['cord'],'cable',12,twist=2)
                for q in (path[:7],path[-8:]):
                    tube('Cable jack body',q,3.0,m['bronze'],'waist',10)
    for x,d,y,back in [(-46,58,359,False),(-54,-51,353,True),(66,-35,372,True)]:
        side = -1 if back else 1
        box('Shaped leather signal pack',(x,d,y),(11.5,8.6,24),2.2,m['leather'],'waist')
        box('Inset signal pack door',(x,d+side*8.5,y+1),(9.7,2.2,20.4),1.15,m['brass'],'waist')
        box('Enamel signal pack face',(x,d+side*11.1,y+1),(8.2,1.1,18.9),1.1,m['black'],'waist')
        box('Signal meter amber glass',(x,d+side*13.1,y-9),(6.25,1.08,5.1),.6,
            m['olive'] if back else m['tape'],'waist')
        for j in range(5):
            tube('Signal pack scale ticks',[(x-4.8+j*2.45,d+side*14.1,y-7),
                                           (x-4.8+j*2.45,d+side*14.1,y-9-j*.63)],.39,m['cord'],'waist',5)
        for j in range(3):
            ball('Signal pack socket',(x-4.8+j*4.65,d+side*12.9,y+7),
                 (1.45,1.23,1.45),m['brass'],'waist',10)
        tube('Lead input strain relief',[(x-2,d,y-20),(x-3,d,y-28),(x-7,d,y-32)],1.45,m['cord'],'waist',8)


def build(m):
    waist(m)
    for side in (1,-1):
        boots(side,m)


