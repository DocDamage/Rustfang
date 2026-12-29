"""Olive steel field helmet and wool peaked cap, fitted clear of Ida's eyelids."""
import numpy as np
from kit import Grid, orient, torus
from .cut import dye, lined, mix, path, ring
from .hitchwork import carving
from .sal import fade, g

BRASS=dye(0xb09561)
RIVET=dye(0x867453)
IRON=dye(0x514e43)
RUBBER=dye(0x302c2b)


def face_part(f,g):
    g.section='face'
    return g


def helmet_shape(f,sample):
    a,v=np.meshgrid(np.linspace(-np.pi,np.pi,71),np.linspace(0,1,29))
    s,c=np.sin(a),np.cos(a)
    cut=1590+(13+11*g(s,.51))*fade(c,-.10,.94)-5*fade(c,.2,-.91)
    h=cut+(1748-cut)*np.sin(v*np.pi/2)**.83
    r=np.cos(v*np.pi/2)**.81
    x=(114+9*g(v-.34,.28))*r*s
    z=-9+(124+13*fade(c,.30,-.78))*r*c
    h+=2.1*r*np.sin(a*2+1.7)*fade(v,0,.75)
    def paint(t):
        a,v=t.get('a'),t.get('v')
        c,s=np.cos(a),np.sin(a)
        front=sample(231+11*np.sin(3*a+2*v),59+18*v)
        rear=sample(1252-31*s,43+21*(1-v))
        tone=mix(rear,front,fade(c,.01,.89))
        tone=.55*np.array([.299,.289,.224])+.45*np.minimum(tone,.53)
        grit=.87+.16*np.sin(a*96+v*162)**10+.09*np.cos(a*31-v*48)**6-.07*g(v-.157,.038)
        return tone*grit[...,None]
    bowl=f.add(orient(Grid('Ida field helmet steel',np.stack([x,h,z],-1)*.001,wrap=True,section='face',
                           bones='face',attrs={'a':a,'v':v},paint=paint,density=1.46,crease=139)))
    u,a=np.meshgrid(np.linspace(0,1,12),np.linspace(-np.pi,np.pi,71),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    cut=1590+(13+11*g(s,.51))*fade(c,-.10,.94)-5*fade(c,.2,-.91)
    # The rolled front remains high. It rolls down across the temples and around the nape.
    dip=4.6+22*fade(c,.80,.10)+8*fade(c,.14,-.80)
    x=(114+32*u-3*u*u)*s
    y=cut-dip*u+3*(1-u)
    z=-9+(124+13*fade(c,.30,-.78)+u*(22+13*fade(c,0,.83)))*c
    brim=f.add(orient(Grid('Ida field helmet steel brim',np.stack([x,y,z],-1)*.001,
                           wrap=True,section='face',bones='face',paint=paint,
                           attrs={'a':a,'v':.25+.17*u},tags=('lining',),density=1.42,crease=134)))
    lined(f,brim,0x39352f,3.1)
    face_part(f,path(f,'Ida helmet rim',brim.P[-1]*1000,2.4,IRON,'face',seg=8,n=70,up=(0,1,0),flat=.76))
    for k in (13,31,42,56):
        edge=bowl.P[:,k]*1000
        at=edge.copy()
        at[:,0]+=np.sign(at[:,0])*1.4
        at[:,2]+=np.sign(at[:,2])*1.7
        face_part(f,path(f,'Ida pressed helmet bead',at[:24],1.3,IRON,'face',
                         seg=6,n=28,up=(0,0,1),flat=.77))
    return bowl


def peak(f,sample):
    a,t=np.meshgrid(np.linspace(-np.pi,np.pi,67),np.linspace(0,1,30))
    s,c=np.sin(a),np.cos(a)
    end=fade(c,-.37,.94)
    height=1595+17*end
    stand=height+(108+30*end)*np.sin(t*np.pi/2)**.76
    dome=np.cos(t*np.pi/2)**.69
    shape=(101+20*g(t-.44,.30))*dome
    x=shape*s
    z=-7+((117+12*g(t-.45,.28)+20*end*g(t-.58,.29))*c)*dome+18*t*t
    stand+=17*g(t-.73,.18)*s*s
    def cloth(t):
        a,v=t.get('a'),t.get('t')
        s,c=np.sin(a),np.cos(a)
        fr=sample(251+9*np.sin(a*3+2*v),47+17*(1-v))
        back=sample(1221-55*s,32+21*(1-v))
        ref=mix(back,fr,fade(c,.14,.91))
        red=.66*np.array([.369,.146,.130])+.34*np.minimum(ref,.49)
        grain=.83+.17*np.sin(a*85+v*185)**8+.11*np.cos(a*32-v*57)**8
        return red*grain[...,None]
    cap=f.add(orient(Grid('Ida crimson wool cap crown',np.stack([x,stand,z],-1)*.001,
                          wrap=True,section='face',bones='face',paint=cloth,
                          attrs={'a':a,'t':t},density=1.42,crease=137)))
    band=ring(f,'Ida cap leather band',[(1632,0,101,117,-108,0),(1628,0,104,120,-111,0),
          (1616,0,103,122,-108,0),(1599,0,101,120,-104,0),(1595,0,99,118,-103,0)],
          'face',RUBBER,62,4,shape=lambda x,y,z,a,v:y.__iadd__(13*fade(np.cos(a),-.42,.95)))
    band.section='face'
    for row in (0,-1):
        face_part(f,path(f,'Ida cap seam',band.P[row]*1000,1.75,BRASS if row==0 else RUBBER,'face',
                         seg=7,n=49,up=(0,1,0)))
    v,a=np.meshgrid(np.linspace(0,1,19),np.linspace(-1.28,1.28,60),indexing='ij')
    c,s=np.cos(a),np.sin(a)
    x=(101+8*v)*s
    y=1610+7*c-12*v-3*v*v+2.7*np.cos(a*2)
    z=-7+(125+35*v)*c
    def brim_paint(t):
        a,v=t.get('a'),t.get('v')
        crease=.77+.12*g(v-.80,.16)+.11*g(a+.34,.38)
        worn=.89+.11*np.sin(a*87+v*201)**8+.08*np.cos(a*113-v*143)**10
        return (crease*worn)[...,None]*np.array([.141,.116,.106])
    bill=f.add(orient(Grid('Ida leather hat visor',np.stack([x,y,z],-1)*.001,section='face',bones='face',
                           paint=brim_paint,attrs={'a':a,'v':v},tags=('lining',),density=1.50,crease=142)))
    lined(f,bill,0x332b25,2.6)
    face_part(f,path(f,'Ida leather visor welt',bill.P[-1]*1000,1.78,RUBBER,'face',
                     seg=8,n=47,up=(0,1,0),flat=.65))
    a=np.linspace(-1.16,1.16,42)
    y=1631+5*np.cos(a)
    z=122*np.cos(a)-3
    for q in (0,1):
        points=np.stack((103*np.sin(a),y+q*2.2,z+2.4*q),-1)
        face_part(f,path(f,'Ida hat brass cord',points,1.65,BRASS,'face',
                         seg=7,n=40,up=(0,0,1),flat=.82))
    rim=cap.P[12]*1000
    face_part(f,path(f,'Ida crown cloth edge',rim,1.57,dye(0x694039),'face',seg=7,n=49,up=(0,1,0)))
    return cap


def fittings(f,hat,alt):
    center=1665 if alt else 1674
    shell=hat.P[:,np.cos(hat.attrs['a'][0])>.25]*1000

    def relief(x,y):
        x,y=np.broadcast_arrays(x,y)
        depths=[]
        for u,v in zip(x.flat,y.flat):
            row_y=np.array([np.interp(u,p[:,0],p[:,1]) for p in shell])
            row_z=np.array([np.interp(u,p[:,0],p[:,2]) for p in shell])
            depths.append(np.interp(v,row_y,row_z)-.65)
        return np.reshape(depths,x.shape)
    border=[(-32,center-6),(-28,center+16),(-16,center+26),(0,center+28),
            (19,center+23),(27,center+12),(29,center-6),(12,center-20),(-12,center-19)]
    face_part(f,carving(f,'Ida hat brass crest backing',border,relief,4.1,'face',RIVET,4,31))
    for q in (-1,1):
        for j in range(6):
            u=(j+.3)/6
            x=q*(12+16*np.sin(u*2.12))
            y=center-14+36*u
            trace=[(x-3*q,y-3,relief(x,y)+5),(x+2*q,y+2,relief(x,y)+7),
                   (x+5*q,y+6,relief(x,y)+6)]
            face_part(f,path(f,'Ida crest brass laurel leaf',trace,[1.1,2.64,.11],BRASS,'face',
                             seg=9,n=13,up=(0,0,1),flat=.49))
    if alt:
        for x in (-9.1,0,9.1):
            h=19 if x==0 else 14
            shape=[(x-3.6,center-5.8),(x-3.6,center+h),(x+3.6,center+h),(x+3.6,center-5.8)]
            face_part(f,carving(f,'Ida crest brass columns',shape,lambda x,y:relief(x,y)+6,2,
                                'face',BRASS,2,13))
    else:
        tank=[(-15,center-5),(-17,center+3),(-7,center+5),(-4,center+12),(5,center+12),
              (7,center+7),(18,center+6),(18,center+2),(7,center+2),(10,center-5)]
        face_part(f,carving(f,'Ida crest field tank brass',tank,lambda x,y:relief(x,y)+5,
                            2.1,'face',BRASS,3,29))
        for j in range(4):
            x=-9+5.6*j
            d=relief(x,center-6)
            face_part(f,path(f,'Ida crest brass roller',[(x,center-6,d+6),(x,center-6,d+9)],
                             2.65,RIVET,'face',seg=10,n=4,up=(0,1,0)))
    for q in (-1,1):
        x=(96 if alt else 116)*q
        y=1628 if alt else 1650
        z=52 if alt else 28
        if not alt:
            points=[(x-3*q,y-13,z-2),(x+2*q,y-3,z),(x+2*q,y+13,z),(x-4*q,y+16,z-2)]
            face_part(f,path(f,'Ida steel helmet mount',points,[8,10,11,8],RIVET,'face',
                             seg=11,n=17,up=(1,0,0),flat=.53))
        f.add(torus('Ida helmet brass screw',np.array([x,y,z])*.001,[q*.93,.19,.22],.0053,.00155,
                    seg=21,sides=7,bones='face',section='face',paint=BRASS,crease=111))


def hat(f,sample,alt):
    shell=(peak if alt else helmet_shape)(f,sample)
    fittings(f,shell,alt)
