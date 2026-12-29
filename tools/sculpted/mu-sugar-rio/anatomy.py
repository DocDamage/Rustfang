"""Rio's chest, neck, playing arms and tapered finger surfaces."""

import numpy as np

from mesh import TAU, ellipsoid, net, path, pipe, rings, shell
from rig import FINGERS


TORSO = [(100.3,0,-.95,14.2,9.6),(107,0,-.77,14.4,9.38),(113.2,0,-1.06,14.0,8.92),
         (120,0,-1.53,14.11,8.49),(128.7,0,-2.03,15.05,9.28),(136,0,-2.26,17.52,9.65),
         (142.6,0,-1.96,19.29,10.69),(149.8,0,-2.21,19.59,10.23),
         (154.26,0,-2.32,14.6,7.17),(156.48,0,-2.29,8.28,5.42),(158.11,0,-2.15,3.67,4.1)]
ARM = [(97,28.51,4.04,2.88,2.32),(101,28.3,2.98,2.75,2.8),(106,28.0,1.95,3.5,3.37),
       (111.6,27.91,1.21,4.0,4.01),(117.85,27.0,.2,4.61,4.37),
       (124.8,26.21,-.54,3.86,4.00),(129.88,25.67,-.66,3.93,4.29),
       (136.28,24.48,-.65,4.64,4.83),(143.4,22.74,-.96,5.25,5.65),
       (149.97,21.8,-1.25,5.12,5.44),(154.46,20.12,-1.62,3.60,4.12),(156.4,18.2,-1.74,.47,.6)]


def bump(x,z,cx,cz,w,h):
    return np.exp(-((x-cx)/w)**2-((z-cz)/h)**2)


def torso_surface(z,a):
    q=rings(TORSO,z,a,power=.92)
    x,d,height=np.moveaxis(q,-1,0)
    lateral=abs(x)
    front=np.maximum(np.cos(a),0)
    pec=2.02*bump(lateral,height,7.3,141.6,6.5,4.38)
    crease=-.99*bump(lateral,height,8.9,136.0,7.1,.98)
    sternum=-.83*bump(x,height,0,139.6,1.22,5.96)
    clavicle=.74*bump(lateral,height-.19*lateral,6.04,148.18,6.8,1.27)
    stomach=sum(1.1*bump(lateral,height,c,z0,3.2,2.58) for c,z0 in [(3.2,130.9),(3.43,124.2),(4.05,117.2)])
    linea=-.49*bump(x,height,0,123,.93,11.91)
    navel=-.92*bump(x,height,.12,112.75,.66,.96)+.32*bump(x,height,.08,111.92,1.27,.54)
    oblique=.86*bump(lateral,height,10.96,119.4,2.7,8.2)
    q[...,1]+=front**1.1*(pec+crease+sternum+clavicle+stomach+linea+navel+oblique)
    q[...,1]-=np.maximum(-np.cos(a),0)*(1.3*bump(lateral,height,7.6,143.16,5.7,7.2)
                                        -.49*bump(x,height,0,133.63,1.7,12))
    return q


def arm_surface(z,a):
    q=rings(ARM,z,a,power=.94)
    front=np.maximum(np.cos(a),0)
    q[...,1]+=front*(.67*bump(a,z,.19,137.2,.65,6.6)-.27*bump(a,z,-.22,128.6,.29,2.0))
    q[...,1]+=front*.46*bump(a+.037*(z-112),z,-.32,112.5,.42,7.76)
    q[...,0]+=.38*np.sin(a)*bump(a,z,1.22,146.27,.73,4.42)
    return q


def build(m):
    a=np.linspace(-np.pi,np.pi,127,endpoint=False)[None,:]
    z=np.linspace(TORSO[0][0],TORSO[-1][0],114)[:,None]
    net('Sternum, clavicles, chest and abdomen',torso_surface(z,a),m['skin'],'torso',caps=True)
    neck=[(145.6,0,-2.1,8.3,6.7),(151.1,0,-2.13,6.17,5.94),(154.4,0,-1.88,4.97,5.22),
          (159.8,0,-1.65,4.44,4.90),(163.7,0,-1.12,4.93,4.76),(165.97,0,-1.02,5.94,4.48)]
    q=rings(neck,np.linspace(145.6,165.97,48)[:,None],np.linspace(-np.pi,np.pi,81,endpoint=False)[None,:])
    x,d,z=np.moveaxis(q,-1,0)
    q[...,1]+=np.clip(d*.6,0,1)*(1.02*bump(abs(x),z,2.0+.124*(z-152),156.4,.67,6.5)
                                 +.65*bump(x,z,0,157.8,1.12,1.21))
    net('Sternocleidomastoid and laryngeal planes',q,m['skin'],'neck',caps=True)
    for side in (-1,1):
        z=np.linspace(ARM[0][0],ARM[-1][0],86)[:,None]
        q=arm_surface(z,a)
        q[...,0]*=side
        net('Deltoid, biceps, elbow and forearm',q,m['skin'],'arm',caps=True,reverse=side<0)
        for j in range(4):
            t=np.linspace(0,1,37)
            z=100.7+21.1*t+1.86*j
            angle=-.49+.32*j+.17*np.sin(7*t+j)
            q=arm_surface(z,angle)
            q[:,0]*=side
            q[:,1]+=.014
            pipe('Subcutaneous forearm vein',q,.013+.049*np.sin(np.pi*t)**.81,m['skin'],'arm',sides=6)
        palm=[(88,29.9,5.20,1.86,1.51),(89.75,29.92,4.92,3.19,1.84),
              (92.6,29.62,4.64,3.55,2.28),(95.72,29.05,4.3,3.23,2.57),
              (98.8,28.52,3.77,2.97,2.55),(101.0,28.28,3.01,2.75,2.8)]
        shell('Thenar pad and tapered palm',palm,m['skin'],'hand',side=side,steps=38,sides=55,power=.81)
        for i,(name,points) in enumerate(FINGERS.items()):
            q=path([(x*side,d,z) for x,d,z in points],37)
            t=np.linspace(0,1,len(q))
            width=[.92,.98,.893,.748,1.12][i]
            radius=width*np.interp(t,[0,.2,.36,.51,.67,.8,.922,.978,1],
                                     [1,.94,.97,.77,.82,.74,.67,.43,.06])
            pipe('Knuckles, flexor pads and tip | '+name,q,radius,m['skin'],name,sides=11)
            point=q[-7]+[.18*side,-.54,.11]
            ellipsoid('Short translucent nail | '+name,point,(.58*width,.207,.72*width),m['nail'],name,sides=15)
