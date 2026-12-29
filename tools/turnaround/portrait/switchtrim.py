"""Racing belts, weighted coat panels and fastened shoulder kit."""
import numpy as np

from actor import chain
from kit import Grid, torus
from .boarhat import millimetres
from .cut import dye, lined, path, ring
from .hitchwork import bolt, buckle, carving, webbing
from .pigment import blend
from .sal import fade, g

LEATHER=dye(0x3b3234)
STEEL=dye(0xac9f94)
CORAL=dye(0xa74751)


def belts(f,sample,alt):
    def paint(t):
        a,v=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            col=sample(1234-18*s,378+10*v)
        else:
            col=sample(1228-34*s,412+14*v)
        line=.08*np.sin(t.u*276)**14*fade(abs(v-.5),.39,.49)
        return col*.82+line[...,None]
    for i in range(1 if alt else 2):
        y=1002-i*45
        def slant(x,y,z,a,row):
            y+=((15 if alt else 10)+i*11)*np.sin(a+.3)
        ring(f,'Nell waist belt',[(y+17,0,136+i*17,89+i*9,-101-i*11,0),
             (y+13,0,140+i*15,95+i*9,-106-i*11,.16),(y-11,0,141+i*17,95+i*11,-108-i*11,.84),
             (y-14,0,137+i*17,91+i*10,-102-i*11,1)],'hips',paint,52,6,power=2.46,shape=slant)
    if alt:
        for q in (-1,1):
            buckle(f,'Nell Phantom hip steel',(q*111,990+q*8,94),(14,11),'hips')
    else:
        buckle(f,'Nell cinch steel',(17,960,114),(20,14),'hips')
        buckle(f,'Nell back waist steel',(-22,974,-122),(17,13),'hips')
        for x in (-57,-36,64,89):
            bolt(f,'Nell hole eyelet',x,963,103,'hips',2.6)
        for q in (-1,1):
            for j in range(3):
                x=q*(72+27*j)
                z=99-.0019*x*x
                webbing(f,'Nell stitched belt loop',[(x,1026,z),(x,995,z+5),(x,957,z+2)],
                        5.8,'hips',LEATHER)


def flaps(f,sample,q):
    ctr=[(q*116,1009,75),(q*167,858,24),(q*199,691,-23),(q*195,496,-76)]
    names=['Nell hem '+str(q),'Nell hem tip '+str(q)]
    weight=chain(f,names,'hips',millimetres(f,[ctr[0],ctr[2],ctr[-1]]),'cloth',q,.86)
    u,v=np.meshgrid(np.linspace(-1,1,23),np.linspace(0,1,33))
    width=34*(1-v)+15*np.sin(np.pi*v)**.82
    x=q*(112+71*np.sin(np.pi*v*.63))+width*u
    y=1007-(481+47*u)*v
    z=77-156*v-20*u+14*np.sin(u*np.pi)*v
    if q<0:
        z-=27*fade(v,.05,.38)
    def weights(P,grid):
        source=P.copy()
        source[...,0]=q*.116
        source[...,2]=.075
        sway=fade(P[...,1],1.009,.832)*.76
        leg=f.skirt_weights(500,710,.74)(P,grid)
        out={name:w*(1-sway) for name,w in leg.items()}
        for n,w in weight(source,grid).items():
            out[n]=out.get(n,0)+sway*w
        return out
    def coat(t):
        u,v=t.get('u'),t.get('v')
        side=sample(705+33*u,411+275*v)
        outer=sample(283+q*(70+28*v)+17*u,421+257*v)
        return blend(side,outer,fade(u,-.2,.58)*.74)
    grid=Grid('Nell Phantom coat tail',np.stack([x,y,z],-1)*.001,bones=weights,paint=coat,
              attrs=dict(u=u,v=v),tags=('lining',),density=1.58,flip=q<0)
    f.add(grid)
    lined(f,grid,0x8b4247,3.0)
    path(f,'Nell coat tail stitched welt',grid.P[:,-1]*1000,1.9,CORAL,weights,
         seg=7,n=31,up=(1,0,0),flat=.77)


def pouch(f,sample):
    def case(u,v):
        return -77-.00092*(u+153)**2-.00015*(v-840)**2
    p=[(-177,907),(-127,912),(-114,884),(-116,805),(-140,783),(-173,792),(-186,822)]
    carving(f,'Nell tool pouch leather',p,case,22,'hips',LEATHER,rise=5,segments=25)
    flap=[(-175,914),(-130,916),(-121,892),(-125,863),(-145,847),(-174,861)]
    front=lambda x,y:case(x,y)+16
    carving(f,'Nell pouch flap',flap,front,20,'hips',dye(0x51423f),rise=3,segments=23)
    bolt(f,'Nell pouch snap',-145,869,front(-145,869)+11,'hips',3.6)

    sway=chain(f,['Nell checker tape','Nell tape tip'],'hips',
               millimetres(f,[(-106,952,99),(-152,810,102),(-165,653,81)]),'cloth',-1,.92)
    u,v=np.meshgrid(np.linspace(-1,1,19),np.linspace(0,1,29))
    x=-91-58*v+(16+3*v)*u
    y=949-244*v-13*u*v
    z=105+14*np.sin(np.pi*v)+3*u-24*v*v
    def paint(t):
        return sample(293-44*t.v+10*t.get('u'),478+113*t.v)
    grid=Grid('Nell checker belt tab',np.stack([x,y,z],-1)*.001,bones=sway,paint=paint,
              attrs=dict(u=u),tags=('lining',),density=1.59)
    f.add(grid)
    lined(f,grid,0x72343d,2.6)
    f.add(torus('Nell D ring steel',[-.097,.943,.104],[.1,.15,1.],.011,.0025,seg=23,sides=7,
                bones='hips',paint=STEEL,crease=107))


def wing(f,sample):
    # Small permanently attached flex-aero shoulder deflector, held by two webbing straps.
    p=[(146,1397),(183,1415),(245,1456),(265,1456),(252,1420),(230,1370),
       (206,1338),(183,1335),(155,1352)]
    def form(x,y):
        return 76-.0046*(x-185)**2+.29*(y-1380)
    bones=lambda P,grid:{'clavicle1':.78,'arm1':.22}
    def painted(t):
        x,y=np.moveaxis(t.get('px'),-1,0)
        stripe=.82*fade(abs(y-1390-.55*(x-180)),10.2,8.3)
        stripe=np.maximum(stripe,.89*fade(abs(y-1412-.55*(x-180)),8.7,7.3))
        source=sample(379+(x-200)*.30,205-(y-1400)*.21)
        carbon=np.array([.224,.195,.238])+(.02*np.sin(x*.67+y*.61)**8)[...,None]
        return blend(carbon,source,stripe)
    carving(f,'Nell Phantom shoulder deflector',p,form,6,bones,painted,rise=5,segments=31)
    for x,y in ((163,1388),(181,1351),(238,1424)):
        bolt(f,'Nell wing steel',x,y,form(x,y)+9,bones,3.1)
    webbing(f,'Nell wing mounting strap',[(165,1350,58),(170,1378,44),(177,1382,18),
            (180,1375,-17),(184,1352,-40)],7,bones,LEATHER)


def accessories(f,sample,alt):
    belts(f,sample,alt)
    if alt:
        for q in (-1,1):
            flaps(f,sample,q)
        wing(f,sample)
    else:
        pouch(f,sample)
