"""Dove's body surface, traced in centimetres from the front and side elevations."""
import numpy as np

from mesh import ellipsoid, net, path, pipe, rings, shell
from rig import FINGERS

TORSO = [(114.6,0,-1.0,15.25,8.93),(119,0,-1.2,14.27,8.02),(124,0,-1.55,13.73,7.7),
         (129,0,-1.75,14.54,8.12),(135,0,-1.87,15.98,8.55),(141,0,-1.84,16.31,8.37),
         (146,0,-1.65,17.81,7.23),(150.5,0,-1.72,18.34,6.47),(153.2,0,-1.54,13.45,5.77),
         (155.1,0,-1.44,7.69,5.12),(156.75,0,-1.34,5.01,4.64),(159.9,0,-1.27,4.34,4.51),
         (163.78,0,-1.62,4.88,4.48),(166.0,0,-1.79,5.45,4.26)]
ARM = [(100.2,33.39,5.27,2.12,2.1),(104.7,32.37,4.35,2.28,2.32),
       (110.5,30.35,3.2,2.79,2.84),(116.4,27.94,2.14,3.62,3.35),(121.4,25.65,1.21,3.58,3.6),
       (125.6,24.38,.48,3.23,3.58),(130.3,23.05,-.45,3.39,3.85),(135.5,21.64,-.97,4.01,4.26),
       (141.7,20.75,-1.22,4.43,4.75),(147.5,20.20,-1.57,4.55,4.71),
       (151.15,17.91,-1.73,4.17,4.02),(154.3,15.20,-1.77,2.73,2.28),(155,13.9,-1.55,.29,.31)]

def bump(x,z,cx,cz,w,h):
    return np.exp(-((x-cx)/w)**2-((z-cz)/h)**2)

def torso_surface(z,a):
    p=rings(TORSO,z,a,power=.91)
    x,d,z=np.moveaxis(p,-1,0)
    front=np.maximum(0,np.cos(a))
    lateral=np.abs(x)
    breast=4.38*bump(lateral,z,7.40,139.34,5.3,5.17)
    lower=-.78*bump(lateral,z,8.0,133.86,5.2,1.47)
    center=-.53*bump(lateral,z,0,142.2,1.83,5.76)
    collar=.89*bump(lateral,z-.112*lateral,7.82,149.12,6.7,.82)
    pit=-.59*bump(lateral,z,0,152.3,1.43,1.56)
    rib=.62*bump(lateral,z,10.13,132.09,4.87,6.83)
    tendon=.51*bump(lateral,z,2.18+.148*(z-155),157.82,.77,4.76)
    p[...,1]+=front**.75*(breast+lower+center+collar+pit+rib+tendon)
    p[...,1]-=np.maximum(-np.cos(a),0)**1.2*(1.13*bump(lateral,z,7.9,145.17,4.31,6.21)
                                           -.44*bump(lateral,z,0,139.27,1.35,6.71))
    return p

def arm_surface(z,a):
    p=rings(ARM,z,a,power=.94)
    x,d,z=np.moveaxis(p,-1,0)
    p[...,1]+=np.maximum(0,np.cos(a))*(.58*bump(x,z,20,138.5,4,5.14)+.36*bump(x,z,30,115.3,3,6.91))
    p[...,1]-=np.maximum(0,-np.cos(a))*.67*bump(x,z,24.25,126.1,3.3,2.3)
    return p

def build(m):
    a=np.linspace(-np.pi,np.pi,116,endpoint=False)[None,:]
    z=np.linspace(TORSO[0][0],TORSO[-1][0],140)[:,None]
    net('Continuous neck, clavicles, sternum and ribcage',torso_surface(z,a),m['skin'],'torso',caps=True)
    for side in (-1,1):
        z=np.linspace(ARM[0][0],ARM[-1][0],88)[:,None]
        q=arm_surface(z,a)
        q[...,0]*=side
        net('Deltoid, biceps, elbow and tapering forearm',q,m['skin'],'arm',caps=True,reverse=side<0)
        palm=[(91.2,34.55,6.3,1.89,1.30),(92.65,34.69,6.0,2.58,1.52),
              (95.34,34.37,5.7,2.9,1.88),(98.5,33.88,5.42,2.65,2.04),
              (101.5,33.15,5.0,2.19,2.11),(104.7,32.37,4.35,2.28,2.29)]
        shell('Thenar mound, knuckles and palm',palm,m['skin'],'hand',side=side,steps=40,sides=54,power=.83)
        for i,(name,points) in enumerate(FINGERS.items()):
            q=path([(x*side,d,z) for x,d,z in points],38)
            t=np.linspace(0,1,len(q))
            w=[.76,.808,.735,.61,.87][i]
            radius=w*np.interp(t,[0,.24,.36,.48,.63,.76,.90,.96,1],[.94,.91,.96,.72,.79,.68,.67,.44,.065])
            pipe('Joint creases and flexor pads | '+name,q,radius,m['skin'],name,sides=12)
            tip=q[-6]+[.058*side,-.48,.12]
            ellipsoid('Rounded lacquered nail | '+name,tip,(.57*w,.18,.72*w),m['nail'],name,sides=15)

