"""Cairn's deltoids, forearms and articulated finger surfaces."""

import numpy as np

from mesh import TAU, ellipsoid, net, path, pipe, rings, shell
from rig import FINGERS


ARM = [(108.3,35.44,5.4,4.5,4.4),(114,35.57,4.66,5.2,4.95),(119,35.49,3.68,5.9,5.7),
       (126.4,35.31,1.86,7.04,6.8),(132.6,34.65,.49,7.58,7.6),(138.5,33.83,.1,7.05,6.96),
       (145.75,32.1,-.73,8.37,8.33),(152.13,30.52,-1.1,10.15,9.13),
       (158.2,28.5,-1.37,9.78,9.16),(163.7,26.9,-1.63,7.97,8.05),
       (168.9,24.02,-2.1,4.78,5.21),(171.3,21.6,-2.19,.45,.53)]


def arm_surface(z,a):
    q = rings(ARM,z,a,power=.94)
    front = np.maximum(np.cos(a),0)
    rear = np.maximum(-np.cos(a),0)
    q[...,1] += 1.27*front*np.exp(-((a-.48)/.62)**2-((z-151.8)/9.2)**2)
    q[...,1] -= .65*front*np.exp(-((a-.82)/.22)**2-((z-146.2)/6.7)**2)
    q[...,1] += .84*front*np.exp(-((a+.24+.023*(z-135))/.30)**2-((z-128.2)/11.5)**2)
    q[...,1] -= .46*rear*np.exp(-((z-157.1)/8.4)**2)
    q[...,0] -= .32*np.exp(-((z-144.5)/5.9)**2)*np.sin(a)**2
    return q


def build(m):
    neck = [(154.2,0,-1.6,13.9,11.55),(162,0,-1.8,12.5,10.3),(168,0,-1.6,10.3,9.8),
            (174.1,0,-1.85,8.63,8.48),(178.6,0,-2.07,7.0,6.2),(180.4,0,-2.05,5.83,5.0)]
    q = rings(neck,np.linspace(neck[0][0],neck[-1][0],45)[:,None],np.arange(72)[None,:]*TAU/72-np.pi)
    x,d,z = np.moveaxis(q,-1,0)
    sternomastoid = 1.22*np.exp(-((abs(x)-(4.54+(z-168)*.31))/.9)**2-((z-168.1)/8.3)**2)
    q[...,1]+=sternomastoid*(d>0)
    net('Trapezius, neck and sternomastoid',q,m['skin'],'neck',caps=True)
    for side in [-1,1]:
        z=np.linspace(ARM[0][0],ARM[-1][0],86)[:,None]
        angle=np.arange(96)[None,:]*TAU/96-np.pi
        q=arm_surface(z,angle)
        q[...,0]*=side
        net('Anatomical deltoid, biceps and forearm',q,m['arm'],'arm',caps=True,reverse=side<0)
        for i in range(5):
            t=np.linspace(0,1,38)
            z=115.2+21.5*t+1.31*i
            a=.19+.30*i+.19*np.sin(t*6.3+i*.66)
            q=arm_surface(z,a)
            q[:,0]=side*(q[:,0]+.025*np.sin(a))
            q[:,1]+=.025*np.cos(a)
            pipe('Subcutaneous hand and forearm veins',q,.021+.109*np.sin(np.pi*t)**.95,m['skin'],'arm',sides=6)
        palm = [(97.1,36.47,7.7,1.89,1.81),(98.2,36.57,7.44,3.65,2.72),
                (100.7,36.21,7.3,4.23,3.21),(104.5,35.5,6.47,4.36,3.64),
                (107.6,35.51,5.92,4.48,4.18),(110.9,35.42,5.0,4.69,4.55),(112.6,35.44,4.66,4.65,4.5)]
        shell('Palm with thenar pad',palm,m['skin'],'hand',side=side,steps=39,sides=45,power=.82)
        for i,(name,landmarks) in enumerate(FINGERS.items()):
            q = path([(side*x,d,z) for x,d,z in landmarks],37)
            t = np.linspace(0,1,len(q))
            width=(1.26-.09*min(i,3))*(1 if name!='thumb' else 1.20)
            radius=width*np.interp(t,[0,.20,.36,.53,.67,.84,.95,1],[1,.87,.91,.77,.77,.70,.52,.051])
            pipe('Articulated '+name,q,radius,m['skin'],name,sides=12)
            d=q[-7]
            ellipsoid('Rounded nail plate',d+np.array([side*.39,-.61,.21]),
                      (.58*width,.33,.79*width),m['nail'],name,sides=15)
