"""Opposed bare stone thumbs and four individually bent quarry-worker fingers."""
import numpy as np

from kit import tube
from .cut import mix, ring
from .grade_stone import skin
from .sal import fade, g


def digit(f,name,world,points,radii,bone,ref,alt):
    p = np.array([world(*point) for point in points])*.001

    def paint(t):
        along,angle = t.get('along'),t.get('angle')
        rock = skin(ref,t,alt)
        nail_side = fade(np.cos(angle),.31,.82)
        nail = .77*g(along-.91,.064)*nail_side
        bruised = .29*(g(along-.35,.032)+g(along-.66,.034))*fade(np.cos(angle),-.38,.85)
        color = mix(rock,rock*.52,bruised)
        return mix(color,np.array([.359,.300,.268])+.17*rock,nail)

    f.add(tube(name,p,np.array(radii)*.001,14,n=21,flat=.81,bones=bone,paint=paint,
               crease=109,density=1.17,twist=.21))


def hands(f,ref,alt):
    goals = []
    for j,side in enumerate((-1,1)):
        bone = f'wrist{j}'
        wrist = f.joints[bone][0]*1000

        def world(u,h,z):
            return wrist+np.array([side*u,h,z])

        stations = [(22,0,36,35,-34,0),(5,1,34,33,-32,.12),(-24,7,35,32,-32,.34),
                    (-47,11,34,34,-31,.58),(-69,15,29,31,-22,.78),(-83,15,23,24,-16,.91),
                    (-91,16,2,7,-6,1.)]
        x,y,z = wrist
        rows = [(y+h,x+side*u,w,z+front,z+rear,v) for h,u,w,front,rear,v in stations]
        ring(f,'Grade palm stone',rows,bone,lambda t: skin(ref,t,alt),34,6,power=2.61,density=1.22)
        gy,gz = (-55,20) if j==0 else (-97,13)
        goals.append([round(float(n)*.001,6) for n in world(-12,gy,gz)])
        for k in range(4):
            if j==0:
                y = -61-15.4*k
                z = 22.5-2.9*k
                path = [(34,y+2,z-12),(30,y+5,z+4),(14,y+4,z+10),(-7,y+1,z+9),
                        (-24,y-1,z+1),(-32,y-7,z-12)]
            else:
                z = 42-18.6*k
                path = [(34,-57-2*k,z-4),(36,-77-2*k,z),(22,-101-k,z+1),
                        (-4,-113,z+1.5),(-26,-115,z+2),(-39,-102,z+2)]
            radius = np.array([8.7,10.5,8.9,8.0,6.9,4.1])*(1-.14*abs(1.19-k))
            digit(f,'Grade folded finger',world,path,radius,bone,ref,alt)
        if j==0:
            thumb = [(8,-7,6),(-16,-24,20),(-31,-44,18),(-38,-57,8),(-35,-69,-2),(-31,-77,-8)]
        else:
            thumb = [(7,-20,28),(-13,-40,34),(-35,-50,34),(-40,-71,31),(-41,-84,16),(-28,-95,9)]
        digit(f,'Grade opposed thumb',world,thumb,[13.5,12.4,11.2,8.3,7.2,5.1],bone,ref,alt)
    f.meta['grip'] = goals
