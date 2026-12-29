"""Lean artist's hands. Uncovered nails and callused knuckles are separate from the wraps."""
import numpy as np

from kit import loft, tube, torus
from .cut import dye
from .lacquer_material import GRAPHITE, cloth, skin, soot
from .sal import fade, g

SILVER=dye(0xa8a399)


def digit(f,ref,name,hand,points,width,bones,alt,cut,ring=False):
    P=np.array([hand(*p) for p in points])
    radii=np.array(width)*.001

    def paint(t):
        a,v=t.get('angle'),t.get('along')
        base=skin(t,ref,True)
        skin_fold=.93+.071*np.cos(a+.39)+.045*np.cos(73*v+1.5*a)**5
        nail=fade(v,.80,.94)*fade(np.cos(a-.19),.34,.89)*fade(v,1,.96)
        base=base*skin_fold[...,None]
        enamel=.68*base+.32*np.array([.60,.403,.340])
        base+=(enamel-base)*nail[...,None]
        dry=soot(t)*fade(v,.59,.91)*.29
        base+=(np.array([.63,.394,.289])-base)*dry[...,None]
        if alt:
            glove=cloth(t,GRAPHITE*.72,.85+.12*np.cos(3*a-.21))
            glove+=.035*(g(v-cut+.022,.015)*np.sin(21*a)**10)[...,None]
            base=glove+(base-glove)*fade(v,cut-.004,cut+.047)[...,None]
        return base
    tag='glove finger' if alt else 'finger'
    f.add(tube('Leon '+tag+' '+name,P,radii,seg=12,n=22,up=(0,1,0),bones=bones,paint=paint,
               crease=122,density=1.25))
    if ring and not alt:
        i=2
        axis=P[i+1]-P[i-1]
        for n in (0,1):
            center=P[i]+axis*n*.025
            f.add(torus('Leon finger brass ring',center,axis,radii[i]*1.02,.00145-.00034*n,
                        seg=16,sides=7,bones=bones,paint=SILVER,crease=104))


def pistol(f,ref,hand,bones,alt):
    digit(f,ref,'index',hand,[(12,56,9),(13,64,24),(8,71,38),(-1,76,43),(-9,79,38)],
          [8.6,8.5,7.5,5.8,3.2],bones,alt,.61,True)
    for i,(y,shift,r) in enumerate([(88,-1,8.9),(105,-4,8.2),(120,-7,6.9)]):
        a=np.radians([-36,-8,29,64,97,135,166])
        rr=np.array([21.6,28.8,25.8,24.2,22.3,19.8,15.9])
        wrap=np.stack([-15+rr*np.cos(a),y+np.linspace(-4,2,len(a)),
                       -12+shift+rr*np.sin(a)],-1)
        root=np.array([[7+i*.69,64+9.5*i,-12-1.4*i]])
        points=np.vstack([root,wrap])
        width=np.array([.86,.97,1.,.99,.96,.86,.73,.45])*r
        digit(f,ref,str(i),hand,points,width,bones,alt,.63+.018*i,ring=i==1)
    digit(f,ref,'thumb',hand,[(-13,33,-10),(-29,47,-15),(-36,59,-16),(-38,72,-10),(-33,83,1)],
          [12.2,11.5,9.6,7.5,4.2],bones,alt,.71)


def melee(f,ref,hand,bones,alt):
    for i,(span,r,cross) in enumerate([(25.5,8.7,27.2),(25.4,8.8,8.6),(24.,8.0,-10.2),(22.1,6.85,-27.2)]):
        shift=(0,2.5,1.7,-2.4)[i]
        a=np.radians([39,0,-36,-78,-116,-151,-179,-205])
        points=np.stack([-10+span*np.cos(a),79-span*np.sin(a)+shift,
                         cross+1.55*np.sin(a+i)],-1)
        width=np.array([.91,1,.99,.99,.94,.81,.65,.41])*r
        digit(f,ref,str(i),hand,points,width,bones,alt,.64-.018*i,ring=i in (0,2))
    digit(f,ref,'thumb',hand,[(-12,27,20),(-24,45,31),(-36,63,31),(-37,82,22),(-27,89,13)],
          [12.6,11.6,9.8,7.9,4.6],bones,alt,.70)


def hands(f,ref,alt):
    grips=[]
    for j,q in enumerate((-1,1)):
        bone='wrist'+str(j)
        wrist=np.asarray(f.joints[bone][0],float)

        def hand(x,y,z):
            return wrist+np.array([q*x,-y,z])*.001

        def palm_paint(t):
            a,v=t.get('angle'),t.v
            if not alt:
                shade=.90+.15*np.sin(a-.38)+.11*g(v-.59,.26)
                shadow=.062*g(v-.45+.16*np.cos(a*2),.018)
                tendon=.058*np.cos(a*5+v)**9*g(v-.42,.27)
                return skin(t,ref,True)*(shade+tendon-shadow)[...,None]
            seam=fade(abs(np.sin(a+.43)),.984,.999)*fade(v,.2,.42)*fade(v,.91,.80)
            stitch=.062*np.sin(83*v)**12*fade(np.cos(4*a),.79,.98)
            strain=.89+.15*fade(v,.27,.84)-.18*seam+stitch
            return cloth(t,GRAPHITE*.75,strain)

        if j==0:
            zones=[(0,-17,1,23,27),(0,-2,2,21,26),(1,18,2,21,26),(1,40,-2,21,27),
                   (1,57,-7,20,23),(0,71,-13,15,18),(0,89,-16,13,12),(0,98,-17,7,7),(0,105,-17,0,0)]
            socket=(-15,68,11)
        else:
            zones=[(0,-17,1,23,27),(0,0,3,22,26),(0,15,2,19,27),(1,31,2,22,33),(5,48,1,23,36),
                   (5,63,-1,19,33),(3,74,-1,12,22),(2,80,0,0,0)]
            socket=(-10,79,1)
        rows=[[*hand(x,y,z),r*.001,r*.001,d*.001,d*.001,2.52] for x,y,z,r,d in zones]
        f.add(loft('Leon '+('glove ' if alt else '')+'palm',rows,33,bones=bone,
                   paint=palm_paint,crease=114,density=1.25))
        (pistol if j==0 else melee)(f,ref,hand,bone,alt)
        grips.append(hand(*socket).round(5).tolist())
    f.meta['grip']=grips
