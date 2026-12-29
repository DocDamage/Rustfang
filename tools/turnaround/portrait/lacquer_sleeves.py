"""Sleeve heads, rolled cuffs and articulating copper lamellae."""
import numpy as np

from kit import Grid, orient
from .cut import dye, lined, mix, path, ring
from .lacquer_material import BLACK, GRAPHITE, canvas, cloth, pinstripe, skin
from .sal import fade, g

COPPER=dye(0x986345)
SILVER=dye(0xb7a48e)


def shoulder_weight(f,j):
    arm=f.arm_weights(j)

    def weigh(P,grid):
        x,y,_=np.moveaxis(P,-1,0)
        attach=fade(abs(x),.218,.148)*fade(y,1.398,1.502)*.78
        return {**{k:v*(1-attach) for k,v in arm(P,grid).items()},'chest':attach}
    return weigh


def sleeves(f,sample,ref,alt):
    for j,q in enumerate((-1,1)):
        x=q*181
        arm=f.arm_weights(j)
        fit=shoulder_weight(f,j)

        def paint(t):
            a,v=t.get('a'),t.get('v')
            c,s=np.cos(a),np.sin(a)
            if alt:
                xx=np.interp(v,[173,236,306,388],[93,108,128,145])
                fwd=sample(349+q*xx+17*s,np.clip(v+8,178,379))
                side=sample(769+31*c,np.interp(v,[173,230,298,388],[191,247,304,395]))
                base=mix(side,fwd,fade(c,-.38,.75))
                mark=fade(abs(s),.45,.83)*fade(v,274,298)*fade(v,379,342)
                dim=np.minimum(base,.33)
                return cloth(t,mix(GRAPHITE*.67+.33*dim,base,.76*mark))
            xx=np.interp(v,[195,235,329,458],[113,122,142,166])
            fwd=sample(338+q*xx+9*s,np.clip(v+4,225,468))
            back=sample(1202-q*xx-11*s,np.clip(v+11,228,468))
            texture=mix(back,fwd,fade(c,-.55,.66))
            return pinstripe(t,BLACK*.76+np.minimum(texture,.27)*.24,13,.68)

        def tailoring(u,y,z,a,v):
            wrinkle=(2.9*np.cos(8*a+y*.068)+1.68*np.sin(13*a-y*.082))
            wrinkle*=.41+.75*g(y-1263,57)+(1.13 if alt else .29)*g(y-1157,68)
            u+=wrinkle*np.sin(a)
            z+=wrinkle*np.cos(a)
            y+=8*np.sin(a*3+1.1)*g(y-(1174 if alt else 1084),55)

        cap=[(1521,x-70*q,0,4,4,176),(1511,x-56*q,24,41,-27,182),(1497,x-27*q,41,65,-44,194),
             (1473,x-11*q,52,74,-57,212),(1434,x-3*q,52,76,-57,247),(1382,x,46,70,-53,275)]
        if alt:
            cut=[(1333,x,43,66,-42,302),(1280,x,44,68,-42,327),(1234,x,52,71,-46,349),
                 (1195,x,60,77,-51,367),(1153,x,66,83,-55,388)]
            cuff=[]
            skin_rows=[(1211,x,43,69,-40,0),(1183,x,40,65,-38,0),(1140,x,42,65,-33,0),
                       (1094,x,35,57,-26,0),(1046,x,28,45,-21,0),(1012,x,24,43,-17,0),(995,x,22,40,-16,0),
                       (980,x,18,35,-11,0),(967,x,0,11,11,0)]
        else:
            cut=[(1335,x,41,69,-48,305),(1280,x,37,62,-44,334),(1244,x,36,64,-40,364),
                 (1198,x,41,66,-36,391),(1135,x,37,59,-32,424),(1072,x,33,49,-29,459),
                 (1043,x,32,47,-28,476)]
            cuff=[(1067,x,33,51,-28,449),(1061,x,38,55,-31,453),(1040,x,38,54,-31,463),
                  (1020,x,36,51,-28,474),(1009,x,32,48,-26,487)]
            skin_rows=[(1027,x,26,44,-22,0),(1001,x,24,44,-20,0),(981,x,22,42,-16,0),
                       (959,x,22,37,-14,0)]
        sleeve=ring(f,'Leon lined jacket sleeve',cap+cut,fit,paint,37,15,shape=tailoring,density=1.43)
        end=sleeve.P[-13:].copy()
        end[...,1]+=.00025
        end[...,0]=x*.001+(end[...,0]-x*.001)*.999
        liner=f.add(Grid('Leon sleeve facing',end,bones=fit,paint=dye(0x372e2b),
                         wrap=True,flip=sleeve.flip,tags=('lining',)))
        lined(f,liner,0x372e2b,3.1 if alt else 2.5)
        path(f,'Leon sewn sleeve edge',sleeve.P[-1]*1000,1.68,lambda t:cloth(t,BLACK),fit,
             seg=6,n=42,up=(0,1,0))
        ring(f,'Leon bare forearm',skin_rows,arm,lambda t:skin(t,ref,True),34,12,density=1.26)
        if alt:
            wraps(f,x,arm,sample)
            cuff=ring(f,'Leon glove leather cuff',[(1011,x,24,43,-19,0),(1008,x,27,47,-21,1),
                 (998,x,26,46,-20,2),(980,x,25,44,-19,3),(968,x,23,42,-16,4),(962,x,21,38,-14,5)],
                 arm,lambda t:cloth(t,GRAPHITE*.78),30,5,power=2.49,density=1.2)
            path(f,'Leon stitched glove cuff edge',cuff.P[3]*1000,1.3,lambda t:cloth(t,GRAPHITE*.92),arm,
                 seg=6,n=32,up=(0,1,0),flat=.53)
            lamellae(f,q,sleeve,fit,sample)
        else:
            def turned(t):
                a,v=t.get('a'),t.get('v')
                u=161+12*np.sin(a) if q<0 else 509+11*np.sin(a)
                return canvas(t,sample(u,np.clip(v,459,486)))
            roll=ring(f,'Leon rolled shirt cuff',cuff,arm,turned,39,5,power=2.33,density=1.19)
            path(f,'Leon turned cuff seam',roll.P[-1]*1000,1.54,lambda t:canvas(t,np.array([.62,.51,.39])),
                 arm,seg=6,n=36,up=(0,1,0))
            for y,z in [(1126,60),(1106,57),(1087,55)]:
                path(f,'Leon sleeve brass button',[(x+q*15,y,z-3),(x+q*15,y,z+2)],3.8,SILVER,
                     arm,seg=10,n=4,up=(0,1,0))
            ring(f,'Leon wrist brass bangle',[(996,x,23,43,-18,0),(992,x,27,46,-22,0),
                 (987,x,27,46,-22,0),(983,x,23,43,-18,0)],arm,SILVER,31,3,power=2.78)


def wraps(f,x,w,sample):
    for i in range(4):
        y=1039-i*10
        def shape(u,y,z,a,v):
            y+=3.1*np.sin(a+.87*i)+.91*np.cos(a*5)
        def paint(t):
            a,v=t.get('a'),t.get('v')
            return canvas(t,sample(790+8*np.sin(a),452+i*3+v*3))
        ring(f,'Leon wrist canvas binding',[(y+7,x,27,47,-23,0),(y+5,x,30,50,-26,.3),
             (y-4,x,29,50,-26,.7),(y-7,x,26,46,-22,1)],w,paint,29,4,shape=shape)


def lamellae(f,q,sleeve,fit,sample):
    u,v=np.meshgrid(np.linspace(-1,1,31),np.linspace(0,1,13))
    stations=sleeve.P.astype(float)*1000
    columns=sleeve.attrs['a'][0]
    for i in range(4):
        arc=q*np.pi*.5+u*(1.12-.039*i-.062*v)
        h=1506-21.5*i-26*v-6*u*u+2.4*np.sin(u*q*np.pi/2)
        at=np.interp(arc,columns,np.arange(len(columns)))
        weight=at%1.
        left=np.minimum(len(columns)-2,np.floor(at).astype(int))
        p=np.empty(arc.shape+(3,))
        for r,j in np.ndindex(arc.shape):
            k=left[r,j]
            band=(1-weight[r,j])*stations[:,k]+weight[r,j]*stations[:,k+1]
            for axis in range(3):
                p[r,j,axis]=np.interp(h[r,j],band[::-1,1],band[::-1,axis])
        normal=np.stack([np.sin(arc),.13+.19*g(v,.32),np.cos(arc)],-1)
        p+=(4.4+4.8*v+1.4*g(abs(u)-.80,.25))[...,None]*normal

        def paint(t,i=i):
            arc,drop=t.get('a'),t.get('s')
            sample_color=sample(768+23*arc,np.clip(178+i*19+12*drop+5*arc*arc,174,250))
            wear=.84+.18*g(drop-.92,.09)+.12*np.cos(54*arc-11*drop)**10
            core=np.array([.554,.321,.207])
            field=mix(core,np.minimum(sample_color,.82),.48+.17*g(abs(arc)-.82,.24))
            return cloth(t,field,wear)

        part=f.add(orient(Grid('Leon lamella brass',p*.001,bones=fit,paint=paint,flip=q>0,
                               attrs={'a':u,'s':v},tags=('lining',),density=1.25)))
        lined(f,part,0x653f2c,3.0)
        path(f,'Leon rolled plate brass rim',p[-1],1.66,COPPER,fit,seg=6,n=32,up=(1,1,0))
        for k in (7,-8):
            at=p[5,k]
            n=normal[5,k]
            path(f,'Leon lamella brass screw',at+np.array([-2.4,.6,2.1,3.1])[:,None]*n,
                 [3.2,3.6,2.9,.1],SILVER,fit,seg=8,n=5,up=(0,0,1))
