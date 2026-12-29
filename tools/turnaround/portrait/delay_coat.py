"""Long lined train-coat panels with split hinges that clear the legs."""
import numpy as np
from actor import chain
from kit import Grid, orient, torus
from .barra_material import lining,steel,wool
from .cut import dye,path
from .delay_hair import pixels
from .delay_uniform import BLUE,BRASS,EDGE,RED,textile
from .sal import fade,g


def hang(f,alt):
    torso=f.trunk_weights()
    walkers=[f.leg_weights(0),f.leg_weights(1)]
    tail={}
    for q in (-1,1):
        links=[f'Della tail {q} {i}' for i in range(3)]
        p=[(q*111,1130,-106),(q*149,917,-123),(q*172,640,-143),(q*197,384 if alt else 259,-154)]
        tail[q]=chain(f,links,'hips',pixels(f,p),'cloth',q,.66 if alt else .83)

    def bind(P,grid):
        x,y,z=np.moveaxis(P,-1,0)
        gait=.82*fade(y,1.076,.733)*fade(z,-.106,-.012)*fade(abs(x),.036,.107)
        swing=.79*fade(y,1.143,.456)*(1-.86*fade(z,-.103,-.019))
        weights={name:value*(1-gait-swing) for name,value in torso(P,grid).items()}
        cross=fade(x,-.057,.057)
        for k,(side,share) in enumerate(((-1,1-cross),(1,cross))):
            for name,value in walkers[k](P,grid).items():
                weights[name]=weights.get(name,0)+value*share*gait
            for name,value in tail[side](P,grid).items():
                weights[name]=weights.get(name,0)+value*share*swing
        return weights
    return bind


def garment(f,sample,alt):
    bones=hang(f,alt)
    if alt:
        bottom=390
    else:
        bottom=261
    rows=[(1191,111,119,-108,.28,0),(1158,116,123,-120,.31,.04),(1111,129,128,-126,.35,.10),
          (1057,149,135,-139,.37,.18),(990,163,138,-144,.40,.26),(919,177,144,-151,.45,.34),
          (821,192,155,-165,.52,.45),(736,203,158,-177,.61,.55),(642,212,153,-189,.70,.65),
          (530,223,153,-192,.84,.77),(424,228,143,-194,.90,.87),(bottom,233,136,-186,1.05,1)]
    t=np.linspace(0,len(rows)-1,41)
    y,r,front,back,vent,v=[np.interp(t,np.arange(len(rows)),col)[:,None] for col in np.asarray(rows).T]
    for side in (-1,1):
        u=np.linspace(0,1,35)[None]
        rear=fade(y,749,bottom)*(.18 if alt else .12)
        a=side*(vent*(1-u)+(np.pi-rear)*u)
        s,c=np.sin(a),np.cos(a)
        folds=(5.3*np.sin(13*a+.017*y)+4.2*np.cos(23*a-.013*y))*fade(y,1155,755)
        folds+=7.2*g(u-.09,.051)*fade(y,1130,750)
        x=(r+folds)*s
        z=(front+back)/2+((front-back)/2+folds)*c
        # Let the coat sit behind the relaxed gun hand while leaving room over the high hip.
        rest=g(y-1018,113)*g(abs(a)-1.55,.37)
        z-=54*rest
        z+=13*fade(c,.31,.87)*g(y-1060,103)
        x+=side*7*g(y-1087,75)*g(abs(a)-1.10,.33)
        h=y+fade(y,639,bottom)*(20*s*s+41*np.cos(3.14*a+.25)+18*np.sin(a*6.8))
        if alt:
            sail=fade(y,770,bottom)*g(u-.245,.24)
            h+=105*fade(y,688,bottom)*g(u-.86,.36)-35*sail
            x+=side*37*sail
            z+=19*sail
        else:
            h+=44*fade(y,589,bottom)*g(u-.23,.34)
        p=np.stack([x,h,z],-1)
        paint=textile(sample,alt,'skirt')
        panel=f.add(orient(Grid('Della lined tail of conductors coat',p*.001,bones=bones,paint=paint,
                                attrs={'a':a,'v':np.broadcast_to(v,a.shape)},tags=('lining',),density=1.38)))
        lining(f,panel,0x31323c if alt else 0x49323d,6.0)
        for j in (0,-1):
            path(f,'Della split tail piping',p[:,j],2.45,EDGE,bones,seg=7,n=47,up=(0,0,1),flat=.72)
        path(f,'Della stitched coat hem',p[-1],2.39,EDGE,bones,seg=7,n=48,up=(0,1,0),flat=.71)
        if alt:
            strakes(f,p,bones)
        else:
            embroidery(f,p,bones,side)


def embroidery(f,p,bones,side):
    top,bottom=p[-9].copy(),p[-4].copy()
    top[:,0]+=4*np.sign(top[:,0]);bottom[:,0]+=4*np.sign(bottom[:,0])
    top[:,2]+=2;bottom[:,2]+=2
    for y in (top,bottom):
        path(f,'Della woven track rail',y[1:-1],2.4,EDGE,bones,seg=7,n=56,up=(0,1,0),flat=.56)
    for j in range(3,34,4):
        path(f,'Della woven track tie',[top[j],bottom[j]],3.1,EDGE,bones,
             seg=7,n=8,up=(0,0,1),flat=.48)
    color=lambda t:wool(t,RED*.89)
    for j in (12,22,31):
        path(f,'Della quilted side seam',p[4:-5,j],1.1,color,bones,seg=6,n=32,up=(0,0,1),flat=.73)


def strakes(f,fabric,bones):
    for j in (8,):
        area=fabric[13:,j-5:j+6].copy()
        center=area[:,5]
        edge=area[:,10]-area[:,0]

        def on_plate(around,height,shift=0.):
            rows=np.arange(len(center))
            p=np.stack([np.interp(height,rows,c) for c in center.T],-1)
            tangent=np.stack([np.interp(height,rows,c) for c in edge.T],-1)
            normal=p[..., [0,2]].copy()
            normal/=np.maximum(1,np.linalg.norm(normal,axis=-1,keepdims=True))
            p+=tangent*around[...,None]*fade(height,len(rows)-.9,len(rows)*.72)[...,None]
            p[...,0]+=normal[...,0]*(4.1+shift)
            p[...,2]+=normal[...,1]*(4.1+shift)
            return p

        color=lambda t:steel(t,BRASS*.96)
        a,u=np.meshgrid(np.linspace(-np.pi,np.pi,27),np.linspace(0,1,7))
        c,s=np.cos(a),np.sin(a)
        for k in range(3):
            center0=4.67+9.33*k
            out=.48/np.maximum(abs(s),abs(c))
            r=out*u+(1-u)*.22
            p=on_plate(s*r,center0+19.44*c*r,2.15)
            face=f.add(orient(Grid('Della perforated brass toe strake',p*.001,wrap=True,bones=bones,
                                   paint=color,tags=('lining',),density=1.22,crease=116)))
            lining(f,face,0x49372b,2.8)
            path(f,'Della hole brass rolled lip',p[0],.99,EDGE,bones,seg=6,n=38,up=(0,0,1),flat=.72)
            for sign in (-1,1):
                at=on_plate(np.asarray(sign*.35),np.asarray(center0-2.4),1.5)
                n=np.array([at[0],0,at[2]])
                n/=np.linalg.norm(n)
                f.add(torus('Della strake brass rivet',at*.001,n,.00218,.00103,
                            seg=14,sides=6,bones=bones,paint=EDGE,crease=112))
