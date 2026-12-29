"""Sewn sleeves, wrist closures and moving shoulder fits."""
import numpy as np
from .barra_material import CREAM,GILT,MAROON,OLIVE,leather,lining,skin,wool
from .cut import dye, mix, path, ring
from .hitchwork import bolt, carving
from .sal import fade, g

BRASS=dye(0xa08456)
TRIM=dye(0xa58c61)


def sleeve_bind(f,j):
    arm=f.arm_weights(j)
    def bind(P,grid):
        x,y,_=np.moveaxis(P,-1,0)
        stay=fade(abs(x),.238,.144)*fade(y,1.272,1.409)*.91
        return {**{k:v*(1-stay) for k,v in arm(P,grid).items()},'chest':stay}
    return bind


def command_stripes(f,shell,j,q):
    w=shell.bones
    x=q*208
    deep=shell.P*1000
    s=deep[::-1,deep.shape[1]//2]
    def z(a,b):
        y=np.interp(b,s[:,1],s[:,2])
        return y-.0043*(a-x)**2+3.6
    for i in range(2):
        y=1009+i*20
        p=[(x-31,y+12),(x-26,y+14),(x,y+1),(x+26,y+14),(x+31,y+12),(x+30,y+4),
           (x,y-11),(x-27,y+2)]
        carving(f,'Ida woven sleeve chevron',p,z,2.1,w,lambda t:wool(t,GILT),rise=1.8,segments=28)


def sleeves(f,ref,sample,alt):
    finished=[]
    for j,q in enumerate((-1,1)):
        x=q*208
        hold=sleeve_bind(f,j)
        w=f.arm_weights(j)

        def tailor(u,y,z,a,v):
            r=(2.2*np.sin(a*10+y*.063)+2.1*np.cos(a*8-y*.081))
            r*=.41+.87*g(y-1153,60)+1.04*g(y-1054,60)
            fold=y-1145-15*np.sin(a-1.1*q)
            r+=8*g(fold,13)-5*g(fold-21,11)+4*g(y-1246-12*np.cos(a*2.1),16)
            if not alt:
                r*=fade(y,1136,1178)
            u+=r*np.sin(a);z+=r*np.cos(a)
            y+=7*np.sin(a*3)*g(y-1155,74)

        def paint(t):
            a,r=t.get('a'),t.get('v')
            c,s=np.cos(a),np.sin(a)
            if alt:
                at=300+q*np.interp(r,[0,.25,.55,1],[110,133,161,183])
                fr=sample(at+13*s,np.interp(r,[0,.4,.78,1],[206,303,407,487]))
                side=sample(734+23*c,np.interp(r,[0,.39,.74,1],[197,279,399,480]))
                p=mix(side,fr,fade(c,-.36,.66))
                return wool(t,MAROON*.47+.53*np.minimum(p,.57))
            at=275+q*(124+34*r)
            fr=sample(at+13*s,np.interp(r,[0,.5,1],[209,296,375]))
            side=sample(781+21*c,np.interp(r,[0,.45,1],[207,276,380]))
            p=mix(side,fr,fade(c,-.34,.68))
            return wool(t,OLIVE*.68+.32*np.minimum(p,.53))

        cap=[(1413,x-73*q,0,14,14,0),(1405,x-57*q,29,58,-29,.02),
             (1392,x-34*q,50,79,-50,.07),(1373,x-15*q,59,88,-56,.12),
             (1343,x-4*q,59,95,-63,.19),(1304,x,57,92,-66,.26),
             (1263,x+3*q,55,88,-63,.34),(1218,x+3*q,51,84,-59,.42),
             (1173,x+2*q,47,79,-53,.51)]
        if alt:
            cut=[(1134,x,48,80,-49,.61),(1096,x,48,79,-48,.69),(1050,x,43,73,-44,.78),
                 (1005,x,40,67,-37,.87),(955,x,39,64,-38,.97),(941,x,38,62,-36,1)]
            skin_rows=[(967,x,34,54,-27,0),(950,x,30,52,-23,0),(929,x,29,46,-17,0),
                       (907,x,27,44,-17,0)]
        else:
            cut=[(1150,x,46,75,-44,.65),(1123,x,43,69,-39,.78),(1101,x,40,65,-35,.90)]
            skin_rows=[(1122,x,39,69,-39,0),(1093,x,43,73,-36,0),(1060,x,43,70,-35,0),
                       (1025,x,38,65,-30,0),(985,x,33,59,-26,0),(948,x,29,49,-22,0),
                       (928,x,26,44,-16,0),(909,x,21,37,-13,0),(902,x,0,14,14,0)]

        outer=ring(f,'Ida coat sleeve',cap+cut,hold,paint,38,14,shape=tailor,density=1.37)
        finished.append((q,outer,hold))
        last=outer.P[-9:].copy()
        last[...,0]=x*.001+(last[...,0]-x*.001)*.991
        last[...,1]+=.0007
        from kit import Grid
        facing=f.add(Grid('Ida sleeve inner facing',last,wrap=True,bones=hold,paint=dye(0x3f322b),
                          flip=outer.flip,tags=('lining',),density=.73))
        lining(f,facing,0x3a3029,4.7)
        def armskin(u,y,z,a,v):
            c=np.cos(a)
            z+=6*fade(c,.0,.89)*g(y-1055,54)
            z-=4.2*g(y-1117+.1*(u-x),16)*fade(c,.23,.88)
            u+=2.6*np.sin(a)*g(y-1050,61)
        ring(f,'Ida bare forearm',skin_rows,w,lambda t:skin(t,ref,True),33,13,
             shape=armskin,density=1.34)
        if alt:
            path(f,'Ida gold cuff braid',outer.P[-2]*1000,2.8,TRIM,w,seg=7,n=42,up=(0,1,0))
            command_stripes(f,outer,j,q)
        else:
            def make(t):
                a,v=t.get('a'),t.get('v')
                p=sample(87+9*np.sin(a) if q<0 else 468+9*np.sin(a),385+9*np.cos(a*2+v*.08))
                return wool(t,np.minimum(p,.61)*.31+.69*CREAM,.85+.15*g(v-392,18))
            cuff=ring(f,'Ida thick turned sleeve cuff',[(1162,x,48,78,-49,364),
                     (1153,x,55,86,-54,371),(1117,x,53,83,-52,397),(1092,x,47,75,-45,415),
                     (1087,x,44,70,-42,419)],w,make,42,7,power=2.24,density=1.39)
            path(f,'Ida rolled sleeve stitch',cuff.P[-2]*1000,2.0,TRIM,w,seg=7,n=42,up=(0,1,0))
            glove=ring(f,'Ida leather glove cuff strap',[(966,x,30,53,-24,0),(960,x,36,61,-29,0),
                      (939,x,34,57,-27,0),(921,x,33,54,-25,0),(913,x,32,50,-23,0)],
                      w,leather,38,6,power=2.52,density=1.36)
            path(f,'Ida glove cuff edge',glove.P[2]*1000,1.6,TRIM,w,seg=7,n=34,up=(0,1,0))
            bolt(f,'Ida glove brass rivet',x+q*12,947,61,w,3.4)
    return finished
