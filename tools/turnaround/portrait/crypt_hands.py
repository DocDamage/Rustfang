"""Fists fitted separately to Tombhaul's pistol backstrap and its centered maul shaft."""
import numpy as np

from kit import tube
from .crypt_material import CALICO, LEATHER, STEEL, cloth, flesh, iron
from .cut import mix, ring
from .sal import fade, g


def hands(f, alt):
    grips = []
    for j, sign in enumerate((-1,1)):
        wrist = f.joints[f'wrist{j}'][0]*1000
        bone = f'wrist{j}'
        part = 'right' if j==0 else 'left'

        def world(u, h, z, wrist=wrist, sign=sign):
            return np.array([wrist[0]+sign*u, wrist[1]+h, wrist[2]+z])

        base = flesh(alt)
        hue = LEATHER*.75 if not alt else LEATHER*1.21

        def glove(t, hue=hue):
            return cloth(t, hue, .25, .84)

        if j==0:
            paper = [(-7, 29, 37, -31, 0), (15, 42, 47, -45, 0), (0, 39, 44, -43, .17),
                     (-34, 33, 43, -45, .33), (-62, 33, 37, -42, .54), (-92, 30, 28, -40, .75),
                     (-122, 25, 20, -35, .91), (-143, 9, 4, -21, 1), (-148, .1, -8, -8, 1)]
            zenith = [0, 0, 3, 11, 17, 22, 23, 23, 23]
            grip = world(-17, -52, 25)
        else:
            paper = [(-7, 32, 37, -32, 0), (15, 42, 46, -44, 0), (0, 41, 44, -45, .17),
                     (-34, 42, 51, -45, .38), (-63, 46, 55, -44, .59), (-83, 45, 56, -43, .77),
                     (-106, 37, 49, -42, .92), (-115, 17, 34, -30, .99), (-121, .1, 0, 0, 1)]
            zenith = [0, 0, 0, 2, 9, 17, 19, 11, 13]
            grip = world(-17, -124, 4.5)

        paper = paper[1:]
        rows = [(wrist[1]+h, wrist[0]+sign*u, radius, wrist[2]+forward, wrist[2]+back, v)
                for (h,radius,forward,back,v),u in zip(paper,zenith[1:])]

        def palm(xx, yy, zz, a, v):
            q = g(v-.56,.25)*g(np.sin(a)*sign-.55,.48)
            xx += sign*(6*q-2.4*np.sin(a*6)*g(v-.66,.19))
            zz -= 3.4*g(zz-wrist[2]-21,.19)*g(v-.85,.25)

        ring(f, part+' hand glove leather', rows,bone,glove,37,6,power=2.24,shape=palm,density=1.15)
        for k in range(4):
            if j==0:
                y = -73-19.8*k
                z = 31-4.0*k
                bends = [(40, y+3, z-14),(34, y+7, z+5),(18, y+4, z+14),(-2, y+1, z+15),
                         (-24, y-3, z+2),(-31, y-5,z-18),(-28, y-7,z-27)]
            else:
                z = 37-22.1*k
                y = -91-1.6*k
                bends = [(40,y,z),(40,y-21,z),(27,y-41,z+.8), (7,y-53,z+1.5),
                         (-16,y-53,z+2),(-34,y-45,z+4),(-38,y-32,z+4.5),(-31,y-26,z+5)]
            size = [11.7,12.1,11.6,9.5][k]
            if j==0:
                size *= .85
            taper = np.interp(np.arange(len(bends)),[0,1,2,3,len(bends)-2,len(bends)-1],
                              [1.02,1.09,.91,1.03,.73,.41])
            digit(f, part+' finger '+str(k), bends, size*taper, world,bone,base,glove,.33+.035*k)
            if not alt:
                u,y,z = bends[1]
                lug = np.array([world(u,y,z)+[sign*size*.90,0,0],
                                world(u,y+1.5,z+1.6)+[sign*size*1.22,0,0]])
                f.add(tube(part+' knuckle stud',lug*.001,[.0059,.0046],8,n=4,bones=bone,
                           paint=lambda t: iron(t, STEEL*.84),density=.75,up=(0,1,0)))
        if j==0:
            thumb = [(9,-12,-1),(-17,-27,9),(-39,-46,11),(-40,-64,3),(-35,-81,0),(-30,-89,2)]
            radii = np.array([17,16.4,13.0,12.8,10.8,5.0])
        else:
            thumb = [(-15,-31,28),(-38,-57,35),(-48,-83,43),(-45,-109,43),(-29,-120,42),(-16,-119,39)]
            radii = np.array([20,18.2,15,13.5,10.7,5.5])
        digit(f, part+' thumb', thumb,radii,world,bone,base,glove,.43)
        for z in (-21, 25):
            seam = np.array([world(34,-6,z),world(44,-28,z-3),world(54,-53,z-3),world(50,-76,z-1)])
            f.add(tube(part+' glove seam',seam*.001,[.0026,.0026,.0024,.0012],6,n=15,bones=bone,
                       paint=lambda t: cloth(t,CALICO*.37,.53,.48),density=.72,up=(0,1,0)))
        grips.append([round(float(p)*.001,6) for p in grip])
    f.meta['grip']=grips


def digit(f, name, points, radii, world, bones, skin, glove, opening):
    path = np.asarray([world(*p) for p in points])*.001

    def paint(t):
        a = t.get('along')
        surface = mix(glove(t),skin(t),fade(a,opening-.02,opening+.03))
        across = np.cos(t.get('angle'))
        cuticle = fade(a,.76,.89)*fade(a,.989,.95)*fade(across,.22,.84)
        surface = mix(surface,np.array([.44,.349,.311]),.58*cuticle)
        crease = (g(a-.54,.026)+.72*g(a-.735,.023))*fade(across,.15,.83)
        return surface*(1-.222*crease[...,None])

    f.add(tube(name,path,radii*.001,11,n=28,up=(0,0,1),twist=.27,
               flat=.79,bones=bones,paint=paint,density=1.12,crease=105))
