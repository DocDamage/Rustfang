"""Articulated-looking three-digit gauntlets and opposed talons, fitted to both tool sockets."""
import numpy as np

from kit import tube
from .cut import mix, path, ring
from .kite_trim import BRASS, DARK, LEATHER, STEEL, material, stud, textile
from .muck_surface import noise
from .sal import fade, g


def curved_knuckle(f,name,world,points,radii,bones,alt):
    p = np.array([world(*pt) for pt in points])*.001
    armor = DARK*.85 if alt else LEATHER*.62
    tan = np.array([.351,.312,.263] if alt else [.514,.359,.206])

    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        a = t.get('along')
        c = np.cos(t.get('angle'))
        opening = fade(a,.45,.58) if not alt else fade(a,.69,.82)
        scales = fade(np.sin(a*78+1.6*c*c),.36,.84)*fade(c,-.55,.82)
        plates = tan*(.88-.23*scales+.16*noise(x,y,z,.43))[...,None]
        return mix(textile(t,armor,.54),plates,opening)

    f.add(tube(name+' finger',p,np.array(radii)*.001,14,n=17,flat=.83,twist=.28,
               bones=bones,paint=paint,crease=102,density=.99))
    d = p[-1]-p[-2]
    d /= max(np.linalg.norm(d),1.e-9)
    s = float(np.sign(world(1,0,0)[0]-world(0,0,0)[0]))
    tip = np.vstack([p[-2]*.14+p[-1]*.86,p[-1]+d*.007,p[-1]+d*.014+[s*.005,-.004,.005],
                    p[-1]+d*.018+[s*.009,-.006,.009]])
    f.add(tube(name+' claw',tip,np.array([.0051,.0046,.0026,.00037]),10,n=13,flat=.68,
               bones=bones,paint=material(np.array([.113,.095,.078])),crease=97,density=.92))


def hands(f,alt):
    grips = []
    for j,side in enumerate((-1,1)):
        bone = f'wrist{j}'
        wrist = f.joints[bone][0]*1000

        def world(u,h,z,side=side,wrist=wrist):
            return wrist+np.array([side*u,h,z])

        gy,gz = (-52,22) if j==0 else (-91,15)
        grip = world(-12,gy,gz)
        basis = [(12,0,24,24,-25,0),(0,2,27,28,-29,.13),(-26,7,28,32,-28,.41),
                 (-50,11,28,31,-25,.68),(-70,15,24,26,-19,.83),(-85,18,8,13,-9,1)]
        rows = [(wrist[1]+h,wrist[0]+side*u,w,wrist[2]+z,wrist[2]+back,v)
                for h,u,w,z,back,v in basis]
        ring(f,'Kite glove palm',rows,bone,material(DARK*.83 if alt else LEATHER*.68),29,5,power=2.53,density=1.04)
        for i in range(3):
            if j==0:
                y = -62-17*i
                z = 21-3*i
                p = [(31,y+2,z-12),(27,y+4,z+1),(10,y+3,z+12),
                     (-8,y+1,z+10),(-25,y-1,z+1),(-33,y-2,z-14)]
            else:
                z = 37-20*i
                p = [(33,-57,z-2),(35,-73,z),(20,-96,z+1),(-1,-108,z+1.5),
                     (-24,-111,z+1.5),(-32,-95,z+1.8)]
            n = np.array([7.9,9.2,9.0,7.2,5.4,3.8])*(1-.12*abs(1-i))
            curved_knuckle(f,'Kite glove',world,p,n,bone,alt)
            p0 = world(*p[1])+[side*(6.3-.5*i),1,0]
            if alt:
                stud(f,'Kite brass knuckle',p0,4.8,bone,BRASS,axis=(side,0,0))
        if j==0:
            thumb = [(8,-8,9),(-13,-24,20),(-27,-35,19),(-34,-51,6),(-36,-61,-8),(-30,-72,-12)]
        else:
            thumb = [(8,-18,24),(-17,-34,34),(-33,-47,35),(-41,-68,29),(-37,-82,18),(-26,-90,9)]
        curved_knuckle(f,'Kite opposed digit',world,thumb,[11.7,10.8,9.1,7.3,6.5,3.9],bone,alt)
        for z in (-16,16):
            marks = [world(19,0,z),world(27,-18,z-1),world(34,-38,z-2),world(34,-53,z-4)]
            path(f,'Kite glove saddle seam',marks,[1.5,1.7,1.5,.84],material(STEEL*.49),bone,n=12,seg=7)
        grips.append([round(float(p)*.001,6) for p in grip])
    f.meta['grip'] = grips
