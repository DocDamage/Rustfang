"""Sculpted waves link to the cropped cap. The Ronin tie and loose curl have their own chains."""
import numpy as np

from kit import Grid, orient, torus, tube
from actor import chain
from .cut import dye, mix
from .lacquer_face import profile, space
from .sal import fade, g


def sheet_points(f,points):
    return [(x/(1000*f.k),f.ground-y/(1000*f.k),f.side-z/(1000*f.k)) for x,y,z in points]


def scalp(f,ref,alt):
    a,t=np.meshgrid(np.linspace(-np.pi,np.pi,97),np.linspace(0,1,46))
    turn=abs(a)
    side=np.interp(turn,[0,.43,.83,1.07,1.29,1.49,1.72,1.98,2.39,2.78,np.pi],
                   [271,277,309,412,469,417,398,488,599,656,672])
    if alt:
        side-=g(turn,.71)*28
    hairline=side+6.2*np.sin(7*a)+2.6*np.sin(21*a)
    y=166+(hairline-166)*t**.82
    c,s=np.cos(a),np.sin(a)
    w,lo,hi=profile(np.maximum(177,y))
    swell=5+13*g(y-229,102)+6*g(turn-1.6,.62)
    swell*=fade(t,1,.66)*fade(y,166,219)
    swell+=(2.3+2.8*np.sin(11*a+5*t)+1.38*np.sin(27*a-8*t))*fade(t,1,.70)
    x=(w+7+swell)*s*fade(y,166,199)
    d=.5*(lo+hi-(hi-lo)*c)-(9+swell)*c
    d=1131+(d-1131)*fade(y,166,197)
    p=space(x,y,d)

    def paint(tx):
        th,t,h,d=[tx.get(k) for k in ('a','t','h','d')]
        c,s=np.cos(th),np.sin(th)
        y=47+187*t
        src=ref(417+np.clip(s*255,-273,263)+24*np.sin(t*3.1),y)
        back=ref(np.clip(1307+75*(1-c)+30*np.sin(th+t),1292,1456),
                 np.clip(191+254*t+.19*h,240,577))
        field=mix(back,src,fade(c,.27,.84))
        fine=th*(71+64*t)+29*t+2.7*np.sin(th*6)
        fiber=.87+.11*np.sin(fine)**6+.067*np.cos(fine*2.31+9*t)**6
        salt=fade(abs(s),.52,.87)*fade(t,.39,.94)
        salt*=.20+.62*np.sin(81*th+37*t+2*np.sin(th*9))**10
        ink=np.array([.157,.131,.121]) if alt else np.array([.153,.124,.113])
        pigment=ink+(field-ink)*(.40 if alt else .63)
        return mix(pigment*fiber[...,None],np.array([.427,.395,.362]),salt*.68)

    f.add(orient(Grid('Leon hair scalp',p,wrap=True,section='face',bones='face',
                      attrs=dict(a=a,t=t,h=y,d=d),density=1.21,crease=151,paint=paint)))


def fibres(ref,phase,copper=False):
    def paint(t):
        a,v=t.get('angle'),t.get('along')
        r=.74+.13*np.sin(19*a+phase+4.7*v)**6+.14*np.cos(36*a+3.4*v+phase)**4
        color=np.array([.164,.138,.128])
        source=ref(203+58*np.cos(a+.67*phase)+43*np.sin(v*4+phase),106+71*v+20*np.sin(a+v))
        base=mix(color,source,(.28+.49*g(v-.49,.46)))
        if copper:
            source=ref(472+33*np.sin(v*2.81)+14*np.sin(a+phase),47+103*v)
            glow=np.array([.477,.246,.146])*.67+source*.33
            lobe=fade(np.cos(a+.62+phase*.19),.78,.95)*fade(v,.19,.39)*fade(v,.98,.76)
            base=mix(base,glow,lobe*min(1.,float(copper)))
        return base*(r*(1-.24*fade(v,.18,0)))[...,None]
    return paint


def lock(f,ref,name,knots,radii,bones,phase,flat=.7,copper=False,seg=10,n=37):
    f.add(tube('Leon hair '+name,np.array(knots)*.001,np.array(radii)*.001,seg=seg,
               n=n,flat=flat,up=(0,0,1),bones=bones,section='face',paint=fibres(ref,phase,copper),
               crease=149,density=1.16))


def swoop(f,ref):
    root=np.array([(51,1744,-27),(43,1766,40),(14,1801,79),(-39,1801,105),
                   (-81,1778,108),(-94,1778,97),(-95,1805,87)],float)
    bones=chain(f,['crest wave','crest ends'],'face',sheet_points(f,[root[1],root[3],root[-1]]),'hair',-1,.6)
    lock(f,ref,'quiff foundation',root,[22,26,29,25,16,10,.3],bones,.6,.79,copper=.17,seg=22,n=48)
    for j in range(15):
        a=j*2.39996
        p=root.copy()
        p[:,0]+=np.sin(a)*np.array([10,19,23,19,12,7,9])
        p[:,1]+=np.cos(a)*np.array([8,21,21,19,13,9,7])
        p[:,2]+=np.cos(a+1.035)*np.array([17,27,28,24,15,9,7])
        r=np.array([8,12,14,12,8,3.7,.12])*(.71+.23*np.sin(a*.61))
        lock(f,ref,'swept strand',p,r,bones,a,.68,copper=.75 if j in (4,9,12) else .0,seg=9,n=36)

    copper=np.array([(42,1765,-5),(46,1791,43),(26,1821,75),(2,1820,104),
                     (-29,1804,123),(-48,1785,120),(-61,1780,111)],float)
    lock(f,ref,'copper ribbon',copper,[4,7,8.6,8.5,6.7,4.8,.2],bones,2.6,.57,copper=.89,seg=12,n=43)
    for j in range(5):
        a=j*1.772
        p=copper.copy()
        p+=np.array([5*np.sin(a),5*np.cos(a),2.4+1.7*np.sin(a)])
        p[-2:,1]+=np.sin(a)*2.1
        lock(f,ref,'copper spun fibre',p,[.47,1.2,1.8,1.9,1.35,.71,.09],
             bones,a,.63,copper=.65,seg=7,n=33)



def ronin(f,ref):
    root=np.array([(38,1765,29),(18,1795,48),(-24,1813,87),(-60,1793,120),
                   (-80,1757,131),(-76,1735,119),(-66,1746,114)],float)
    curl=chain(f,['ronin curl','curl tips'],'face',sheet_points(f,[root[1],root[3],root[6]]),'hair',-1,.68)
    lock(f,ref,'ronin curl core',root,[17,19,22,16,11,7,.2],curl,.8,.76,seg=16,n=48)
    for i in range(10):
        a=i*2.39996
        p=root.copy()
        p[:,0]+=np.sin(a)*np.array([9,11,13,14,8,11,17])
        p[:,1]+=np.sin(a+.83)*np.array([8,13,15,15,11,5,14])
        p[:,2]+=np.cos(a+.33)*np.array([10,13,15,12,10,7,11])
        p[-1]+=[8*np.sin(a),6*np.cos(a),4*np.sin(a+.63)]
        r=np.array([5,7.5,8,7,4.5,2.7,.12])*(.87+.13*np.sin(a))
        lock(f,ref,'loose curl fibre',p,r,curl,a,.54,seg=8,n=31)

    main=np.array([(4,1731,-86),(9,1713,-112),(16,1691,-139),(30,1653,-158),
                   (25,1594,-181),(5,1557,-186),(-1,1549,-174)],float)
    ties=chain(f,['ronin tie','ronin pony','ronin ends'],'face',
               sheet_points(f,[main[0],main[1],main[3],main[-1]]),'hair',1,.82)
    lock(f,ref,'tied tail core',main,[14,13,24,24,18,10,.4],ties,.9,.84,seg=16,n=45)
    for i in range(18):
        a=i*2.39996
        p=main.copy()
        p[:,0]+=np.sin(a)*np.array([5,7,15,20,14,13,12])
        p[:,1]+=np.sin(a+.57)*np.array([5,7,11,12,15,14,12])
        p[:,2]+=np.cos(a)*np.array([6,7,14,21,18,12,14])
        r=np.array([3.7,3.9,8.8,9.1,7,4.2,.12])*(.86+.14*np.sin(a*2.1))
        lock(f,ref,'pony fibre',p,r,ties,a,.66,seg=8,n=32)
    for i in range(4):
        at=main[1]+[.3*i,1.8*i,2.1*i]
        f.add(torus('Leon hair tie',at*.001,[.10,.55,.83],.013,.0019,seg=21,sides=6,
                    bones=ties,section='face',paint=dye(0xb5a080),crease=107))


def hair(f,ref,alt):
    scalp(f,ref,alt)
    (ronin if alt else swoop)(f,ref)
