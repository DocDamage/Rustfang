"""Leather palms, covered knuckles and uncovered fingertips molded around Jet's sockets."""
import numpy as np

from kit import tube
from .cut import mix, path, ring
from .jet_trim import INK, LEATHER, STEEL, dye, rivet, skin
from .sal import fade, g


def digit(f,name,world,pts,n,bone,alt):
    p = np.array([world(*point) for point in pts])*.001

    def paint(t):
        a = t.get('along')
        rim = np.cos(t.get('angle'))
        fingers = skin(t,alt)
        fingers *= (1-.17*(g(a-.68,.033)+g(a-.79,.025))*fade(rim,.21,.81))[...,None]
        nails = g(a-.925,.052)*fade(rim,.26,.83)
        fingers = mix(fingers,np.array([.453,.397,.403]),.65*nails)
        return mix(dye(LEATHER*.65)(t),fingers,fade(a,.55,.625))

    f.add(tube(name+' finger',p,np.array(n)*.001,15,n=24,flat=.82,
               bones=bone,paint=paint,crease=108,density=1.12,twist=.29))


def hands(f,alt):
    goals=[]
    for j,side in enumerate((-1,1)):
        bone = f'wrist{j}'
        wrist = f.joints[bone][0]*1000

        def world(u,h,z,wrist=wrist,side=side):
            return wrist+np.array([side*u,h,z])

        points = [(11,0,24,25,-24,0),(0,1,26,26,-28,.11),(-28,9,26.3,31,-27,.37),
                  (-52,12,27.4,28,-24,.65),(-72,15,22,24,-17,.85),(-83,17,8,12,-7,1)]
        rows = [(wrist[1]+h,wrist[0]+side*u,r,wrist[2]+z,wrist[2]+m,v) for h,u,r,z,m,v in points]
        ring(f,'Jet glove palm',rows,bone,dye(LEATHER*.73),29,5,power=2.52,density=1.07)
        gy,gz = (-52,22) if j==0 else (-89,12)
        goals.append([round(float(n)*.001,6) for n in world(-12,gy,gz)])
        for k in range(4):
            if j==0:
                y = -62-14.9*k
                z = 20-2.3*k
                hinge = [(31,y+2,z-11),(26,y+5,z+3),(12,y+3,z+9),
                         (-7,y+1,z+8),(-25,y-1,z+1),(-31,y-4,z-13)]
            else:
                z = 37-17*k
                hinge = [(31,-56-2*k,z-2),(34,-72-2*k,z),(19,-94-1.2*k,z+1.2),
                         (-2,-107-.7*k,z+1.5),(-23,-110,z+1.8),(-33,-94,z+2)]
            n = np.array([7.3,8.4,8.2,7.0,5.3,3.9])*(1-.11*abs(1.3-k))
            digit(f,'Jet curled',world,hinge,n,bone,alt)
            point = world(*hinge[1])+[side*(5.7-.4*k),1,0]
            rivet(f,'Jet knuckle plate',point,4.5,bone,axis=(side,.16,0),hue=STEEL*.86 if alt else STEEL)
        if j==0:
            thumb = [(4,-8,5),(-13,-25,18),(-28,-41,16),(-35,-54,7),(-36,-64,-1),(-33,-72,-6)]
        else:
            thumb = [(9,-20,23),(-13,-38,31),(-34,-48,33),(-39,-66,27),(-36,-80,16),(-25,-88,9)]
        digit(f,'Jet opposed',world,thumb,[10.9,11.0,9.0,7.3,6.3,4.2],bone,alt)
        for z in (-15,17):
            seam = [world(18,2,z),world(26,-17,z-1),world(35,-37,z-2),world(33,-54,z-3)]
            path(f,'Jet glove stitch',seam,[1.4,1.8,1.5,.73],dye(INK*1.5),bone,n=14,seg=7)
    f.meta['grip']=goals
