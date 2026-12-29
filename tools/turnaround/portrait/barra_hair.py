"""White swept hair follows the skull under both officer helmets."""
import numpy as np
from actor import chain
from kit import Grid, orient, tube
from .barra_face import profile, space
from .cut import mix
from .sal import fade, g


def pixels(f,points):
    return [(x/(1000*f.k),f.ground-y/(1000*f.k),f.side-z/(1000*f.k)) for x,y,z in points]


def scalp(f,ref,alt):
    a,r=np.meshgrid(np.linspace(-np.pi,np.pi,71),np.linspace(0,1,33))
    s,c=np.sin(a),np.cos(a)
    u=abs(a)
    ends=np.interp(u,[0,.49,.82,1.13,1.40,1.54,1.78,2.15,2.53,np.pi],
                   [270,280,326,407,449,436,469,563,606,625])
    if alt:
        ends-=22*g(u-.55,.48)
    y=151+(ends-151)*r**.80
    w,lo,hi=profile(np.maximum(y,154))
    tuft=(3+6*g(y-313,156)+3.1*np.sin(a*14+r*9)+1.9*np.sin(a*22-r*11))*fade(r,1,.62)
    x=(w+4+tuft)*s*fade(y,151,189)
    d=.5*(lo+hi-(hi-lo)*c)-c*(11+tuft)
    d=1107+(d-1107)*fade(y,151,178)
    def grain(t):
        a,r,y=[t.get(name) for name in ('a','r','y')]
        c,s=np.cos(a),np.sin(a)
        front=ref(397+257*s,111+127*r+22*np.cos(a*4))
        rear=ref(1297+126*fade(c,.2,-.72)+28*np.cos(r*6+a*2),
                 np.clip(155+394*r+12*np.sin(r*7-a*3),150,625))
        tone=mix(rear,front,fade(c,.32,.94))
        line=87*a+19*r+3.2*np.sin(a*7-r*2)
        silver=.81+.16*np.sin(line)**11+.15*np.cos(line*1.53+r*16)**9
        darken=.95-.11*fade(r,.82,1)
        return (.70*tone+.30*np.array([.567,.532,.481]))*(silver*darken)[...,None]
    f.add(orient(Grid('Ida fitted hair scalp',space(x,y,d),wrap=True,section='face',bones='face',
                      attrs={'a':a,'r':r,'y':y},paint=grain,density=1.18,crease=147)))


def strands(ref,seed,q):
    def dye(t):
        a,v=t.get('angle'),t.get('along')
        x=1330+64*np.sin(a+.2*seed)+30*np.cos(a*2+v*3)
        y=434+149*v+21*np.sin(a*2+v+seed)
        source=ref(np.clip(x,1304,1509),np.clip(y,419,657))
        pigment=np.array([.687,.652,.598])
        tone=mix(pigment,source,.37+.26*fade(v,.12,.46))
        flow=29*a+8.7*v+seed*3.9
        tone*=((.86+.134*np.cos(flow)**7+.11*np.sin(flow*1.73-v)**9)*(.80+.23*v))[...,None]
        return tone
    return dye


def sections(f,ref,alt):
    for q in (-1,1):
        main=np.array([(q*64,1609,53),(q*76,1578,40),(q*87,1555,9),
                      (q*87,1543,-27),(q*81,1530,-57),(q*68,1520,-85)],float)
        main[:,1]+=(q>0)*np.array([0,3,7,6,2,-3])
        if alt:
            main[:,2]-=5
        pilot=np.array([main[0],main[2],main[-1]])
        bones=chain(f,[f'hair root {q}',f'hair sweep {q}'],'face',pixels(f,pilot),'hair',q,.51)

        def lock(name,points,radii,i,flat=.63,seg=8,n=28):
            f.add(tube(name,points*.001,np.asarray(radii)*.001,seg=seg,n=n,flat=flat,up=(.09,0,1),
                       bones=bones,section='face',paint=strands(ref,i,q),crease=146,density=1.13))

        lock('Ida hair temple wave',main,[9,13,14,12,8,.25],1.1,flat=.71,seg=14,n=44)
        for i in range(12):
            a=i*2.39996+.17*q
            p=main.copy()
            p[:,0]+=q*np.sin(a)*np.array([4,5,8,9,8,7])
            p[:,1]+=np.cos(a)*np.array([6,7,7,8,12,14])
            p[:,2]+=np.sin(a-.81)*np.array([6,8,10,10,11,12])
            p[-1,0]-=q*12*fade(i,7,13)
            p[-1,2]-=9*fade(i,4,11)
            radius=np.array([3.7,5.3,6.4,6.1,4.5,.19])*(.76+.23*np.sin(a*2.3))
            lock('Ida hair backed curl',p,radius,a)
        for i in range(3):
            p=main.copy()
            p[:,-1]-=np.array([14,22,26,33,24,11])+3.1*i
            p[:,0]-=q*np.array([4,11,20,30,33,39])
            p[:,1]-=np.array([1,1,8,9,14,15])-3.9*i
            lock('Ida hair nape curl',p,[7,8,9,8,6,.20],i+1.76,.67)
        for i in range(3):
            p=main+np.array([q*(4+i*1.3),-4+i*3.2,5+i*1.8])
            p[-1,2]-=i*3
            lock('Ida hair flyaway',p,[.46,.75,.62,.61,.47,.07],i+1.8,.77,seg=6,n=24)


def hair(f,ref,alt):
    scalp(f,ref,alt)
    sections(f,ref,alt)
