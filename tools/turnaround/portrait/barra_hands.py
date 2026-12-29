"""Reinforced gun grip and four independent knuckles around the melee handle."""
import numpy as np
from kit import loft, tube
from .barra_material import leather, skin
from .cut import dye, mix, path
from .sal import fade, g


def finger(f,ref,hand,p,w,bone,alt,end=.66):
    P=np.array([hand(*u) for u in p])
    radius=np.asarray(w)*.001

    def paint(t):
        a,v=t.get('angle'),t.get('along')
        base=skin(t,ref,True)
        fold=1.0-.13*g(v-.44,.044)-.083*g(v-.71,.039)+.051*np.cos(a+.56)
        nail=fade(v,.81,.96)*fade(np.cos(a-.27),.43,.91)*fade(v,1,.98)
        base=mix(base*fold[...,None],np.array([.679,.489,.396]),nail*.76)
        if alt:
            return base
        glove=leather(t)
        seam=.15*g(v-end+.019,.021)*np.cos(20*a)**14
        return mix(glove*(1+seam[...,None]),base,fade(v,end-.014,end+.059))
    name='Ida finger' if alt else 'Ida glove finger'
    f.add(tube(name,P,radius,seg=13,n=24,bones=bone,up=(0,1,0),paint=paint,crease=123,density=1.32))


def pistol(f,ref,hand,bone,alt):
    finger(f,ref,hand,[(13,61,9),(13,69,25),(6,75,38),(-4,77,43),(-13,81,39)],
           [9.5,8.8,8.1,6.4,3.7],bone,alt,.61)
    for i,(y,offset,r) in enumerate([(89,-.5,9.4),(107,-4,8.65),(124,-7,7.32)]):
        a=np.radians([-44,-12,24,57,96,133,164])
        span=np.array([21.5,29.7,27.9,24.2,23.2,20.1,16.2])
        curve=np.stack([-15+span*np.cos(a),y+np.linspace(-3,3,len(a)),-13+offset+span*np.sin(a)],-1)
        p=np.vstack([[8+i*.4,65+10.4*i,-12-2*i],curve])
        r=r*np.array([.88,.91,.99,1,.99,.92,.75,.51])
        finger(f,ref,hand,p,r,bone,alt,.69-i*.026)
    finger(f,ref,hand,[(-14,34,-11),(-28,46,-15),(-35,59,-17),(-39,72,-9),(-33,81,4)],
           [13,12,10,8,4.9],bone,alt,.70)


def melee(f,ref,hand,bone,alt):
    for i,(span,r,z) in enumerate([(26.1,9.05,29.0),(25.7,9.2,10.3),(24.2,8.35,-9.8),(23.6,7.1,-28.4)]):
        a=np.radians([39,2,-35,-74,-112,-149,-181,-202])
        y=79-span*np.sin(a)+[0,2,1,-2][i]
        points=np.stack([-10+span*np.cos(a),y,z+1.9*np.sin(a+i)],-1)
        r=r*np.array([.87,.97,1,.94,.87,.81,.66,.47])
        finger(f,ref,hand,points,r,bone,alt,.64+i*.022)
    finger(f,ref,hand,[(-14,28,20),(-26,44,32),(-38,62,32),(-38,81,23),(-29,89,14)],
           [13.3,11.9,10.1,8.2,4.9],bone,alt,.66)


def hands(f,ref,alt):
    roots=[]
    for i,q in enumerate((-1,1)):
        bone='wrist'+str(i)
        start=np.asarray(f.joints[bone][0],float)
        def hand(x,y,z):
            return start+np.asarray([q*x,-y,z])*.001
        if i==0:
            rows=[(0,-15,1,29,32),(0,0,3,27,31),(1,19,2,23,28),(2,41,-3,23,29),
                  (2,57,-8,22,24),(1,72,-14,17,19),(0,91,-16,14,15),(0,106,-17,7,7),(0,113,-17,0,0)]
            grip=(-15,68,11)
        else:
            rows=[(0,-15,2,29,32),(0,1,2,27,31),(0,15,2,23,29),(1,33,1,24,33),
                  (3,48,0,25,36),(3,64,-1,22,34),(2,76,-1,14,23),(2,86,0,0,0)]
            grip=(-10,79,1)
        def palm(t):
            a,v=t.get('angle'),t.v
            if alt:
                sine=.82+.29*g(v-.53,.38)+.055*np.cos(a*5+v*.43)**6
                junction=.061*g(v-.46+np.sin(a)*.16,.020)
                return skin(t,ref,True)*(sine-junction)[...,None]
            seam=fade(abs(np.sin(a+.32)),.979,.997)*fade(v,.14,.32)*fade(v,.93,.83)
            stitch=.079*np.sin(v*112)**14*(1-.62*seam)*fade(np.cos(a*4),.81,.99)
            molding=.933+.13*g(v-.35,.22)*g(np.cos(a+.23)-.83,.31)-.18*seam
            return leather(t)*(molding+stitch)[...,None]
        mesh=[[*hand(x,y,z),r*.001,r*.001,d*.001,d*.001,2.53] for x,y,z,r,d in rows]
        f.add(loft('Ida palm' if alt else 'Ida glove palm',mesh,36,section='body',bones=bone,
                   paint=palm,crease=115,density=1.35))
        (pistol if i==0 else melee)(f,ref,hand,bone,alt)
        if not alt:
            strip=[hand(-15,14,20),hand(-13,35,26),hand(-10,51,29),hand(-8,61,26)]
            path(f,'Ida glove sewn seam',np.array(strip)*1000,1.32,dye(0x725648),bone,
                 seg=7,n=17,up=(0,0,1),flat=.49)
        roots.append(hand(*grip).round(5).tolist())
    f.meta['grip']=roots
