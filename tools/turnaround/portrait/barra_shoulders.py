"""Quilted field mantle and fitted asymmetrical track shoulder."""
import numpy as np
from kit import Grid, orient, torus
from .barra_material import CREAM,GILT,MAROON,OLIVE,TREAD,lining,steel,wool
from .cut import dye, mix, path
from .hitchwork import bolt
from .sal import fade, g

TRIM=dye(0xa48b61)
STEEL=dye(0x8c8173)
GILT_PAINT=dye(0xab8a58)
RUBBER=dye(0x302923)


def mantle(f,sample):
    v,a=np.meshgrid(np.linspace(0,1,28),np.linspace(.28,2*np.pi-.28,69),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    far=fade(abs(s),.30,.96)
    front=fade(c,-.45,.88)
    seam=g(np.sin(a*8.03+.28*v),.116)
    puff=(1-seam)*(10.5*np.sin(v*np.pi)**.7+4.2*v)+4.5*g(v-.83,.19)
    x=(81+160*v*(.69+.31*far)+.76*puff)*s
    y=1418-74*v-42*front*v+19*far*np.sin(v*np.pi)-13*v*abs(s)**2
    y+=puff-15*g(v-.98,.16)*np.cos(a*3)
    z=(2+127*v+102*(1-v))*c+11*front*v
    z+=c*puff*.61
    def bind(P,grid):
        x,y,z=np.moveaxis(P,-1,0)
        across=fade(abs(x),.126,.231)
        shoulder=.17+.32*fade(y,1.315,1.409)
        arm=.57*across*fade(y,1.432,1.298)
        clavicle=shoulder*across*(1-arm)
        return {'chest':1-arm-clavicle,'clavicle0':clavicle*(x<0),'clavicle1':clavicle*(x>=0),
                'arm0':arm*(x<0),'arm1':arm*(x>=0)}

    def paint(t):
        a,v,seam=[t.get(k) for k in ('a','v','seam')]
        s,c=np.sin(a),np.cos(a)
        fr=sample(171+13*np.sin(a*2+v),233+27*v)
        ba=sample(1250-79*s,199+79*v)
        side=sample(761-16*c,232+42*v)
        cloth=mix(mix(side,fr,fade(c,.18,.71)),ba,fade(c,-.24,-.84))
        cloth=OLIVE*.73+.27*np.minimum(cloth,.57)
        shade=.84+.24*np.cos(v*2.50)+.08*c-.17*seam
        return wool(t,cloth,shade)
    p=np.stack([x,y,z],-1)
    outer=f.add(orient(Grid('Ida quilted mantle',p*.001,bones=bind,paint=paint,
                           attrs={'a':a,'v':v,'seam':seam},tags=('lining',),density=1.39)))
    lining(f,outer,0x4e4736,7.2)
    path(f,'Ida mantle khaki welt',p[-1],3.4,TRIM,bind,seg=7,n=55,up=(0,1,0),flat=.66)
    for j in (0,-1):
        path(f,'Ida mantle edge stitch',p[:,j],2.5,TRIM,bind,seg=6,n=32,up=(0,0,1),flat=.58)
    for j in range(4,p.shape[1]-3,10):
        line=p[3:-2,j].copy()
        line[:,1]+=1.4
        path(f,'Ida mantle quilt seam',line,1.17,lambda t:wool(t,OLIVE*.91),bind,
             seg=5,n=19,up=(0,0,1),flat=.60)


def conform(sleeve,x,y):
    columns=sleeve.attrs['a'][0]
    old=sleeve.P.astype(float)*1000
    where=np.interp(x,columns,np.arange(len(columns)))
    i=np.minimum(np.floor(where).astype(int),len(columns)-2)
    s=where-i
    o=np.empty(x.shape+(3,))
    for r,j in np.ndindex(x.shape):
        at=old[:,i[r,j]]*(1-s[r,j])+old[:,i[r,j]+1]*s[r,j]
        for k in range(3):
            o[r,j,k]=np.interp(y[r,j],at[::-1,1],at[::-1,k])
    return o


def track(f,sample,sleeve,bind):
    u,v=np.meshgrid(np.linspace(-1,1,21),np.linspace(0,1,9))
    wheel_positions=[]
    for i in range(7):
        a=-np.pi*.51+u*(1.08-.09*abs(v-.5))
        y=1407-30.2*i-33.4*v-7.2*u*u+3.9*u
        p=conform(sleeve,a,y)
        n=np.stack([np.sin(a),(.32-.039*i)+0*v,np.cos(a)],-1)
        rise=8.0+5.1*g(v-.46,.39)+2.4*abs(u)**2
        p+=n*rise[...,None]
        def paint(t,i=i):
            a,v=t.get('a'),t.get('v')
            texture=sample(671+37*v,190+19*i+19*a)
            base=mix(TREAD,np.minimum(texture,.63),.27+.23*g(v-.85,.16))
            steel0=steel(t,base)
            return mix(steel0,np.array([.25,.20,.16]),g(v-.002,.062)*.48)
        shoe=f.add(orient(Grid('Ida articulated track shoe',p*.001,bones=bind,paint=paint,
                               attrs={'a':u,'v':v},tags=('lining',),density=1.33)))
        lining(f,shoe,0x4a3a31,4.7)
        path(f,'Ida track brass hinge',p[-1],2.55,STEEL,bind,seg=7,n=23,up=(1,1,0),flat=.89)
        for j in (5,-6):
            at=p[-3,j]
            axis=n[-3,j]
            path(f,'Ida track hinge lug steel',at+np.array([-5,-.5,3,4.8])[:,None]*axis,
                 [4.5,6.2,6.0,2.5],STEEL,bind,seg=8,n=4,up=(1,0,0))
        if i in (0,2,4,6):
            anchor=p[6,-1].copy()
            anchor[0]+=7
            anchor[2]-=2
            wheel_positions.append(anchor)
    for at in wheel_positions:
        at=at*.001
        axis=np.array([-.31,.07,.94])
        f.add(torus('Ida track roller',at,axis,.0145,.0046,seg=27,sides=8,
                    paint=RUBBER,bones=bind,crease=110))
        f.add(torus('Ida roller steel rim',at+axis*.0033,axis,.0110,.0021,seg=24,sides=7,
                    paint=STEEL,bones=bind,crease=109))
        p=at*1000
        bolt(f,'Ida roller brass nut',p[0]-1.2,p[1],p[2]+7,bind,4.8)


def epaulette(f,outer,bones):
    a,v=np.meshgrid(np.linspace(.26,2.84,31),np.linspace(0,1,15))
    row=1400-43*v+5*g(a-.87,.42)
    p=conform(outer,a,row)
    p+=np.stack([np.sin(a),.69+0*a,np.cos(a)],-1)*(3.6+1.1*v)[...,None]
    grid=f.add(orient(Grid('Ida padded ribbon epaulette',p*.001,bones=bones,paint=lambda t:wool(t,MAROON),
                           tags=('lining',),density=1.16)))
    lining(f,grid,0x4b362b,4.)
    for j in (0,-1):
        path(f,'Ida epaulette gold edge',p[j],3.9,GILT_PAINT,bones,seg=8,n=30,up=(1,0,0))
    for i in range(3):
        x,y,z=p[3+i,-1]
        trace=[(x,y,z),(x+18,y-23,z+18),(x+29,y-51,z+19),(x+25,y-74-i*10,z+16),
               (x+15,y-65-i*10,z+4),(x-3,y-22,z-7)]
        path(f,'Ida braided epaulette cords',trace,[3.0,4.2,4.1,4.4,3.4,1.1],GILT_PAINT,
             bones,seg=9,n=29,up=(0,0,1))


def shoulders(f,sample,sleeves,alt):
    if alt:
        track(f,sample,sleeves[0][1],sleeves[0][2])
        epaulette(f,sleeves[1][1],sleeves[1][2])
    else:
        mantle(f,sample)
