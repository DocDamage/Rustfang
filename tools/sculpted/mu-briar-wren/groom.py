"""Shape the parted, finger-waved crown and two braids from explicit strand paths."""
from math import pi

import numpy as np

from face import face
from geometry import cubic, ellipsoid, grid, material, tube


def sweep(name, path, radius, depth, mat, rig, facets=9):
    # A flat ribbon section keeps the visible divisions in each braid compact.
    tangent = np.gradient(path,axis=0)
    tangent /= np.linalg.norm(tangent,axis=1)[:,None]
    outward = np.cross(tangent,np.array([0,1,0]))
    outward /= np.linalg.norm(outward,axis=1)[:,None]
    across = np.cross(outward,tangent)
    a = np.arange(facets)[None,:,None]*2*pi/facets
    radius = np.broadcast_to(radius,(len(path),))[:,None,None]
    points = path[:,None]+radius*(outward[:,None]*np.cos(a)+depth*across[:,None]*np.sin(a))
    return grid(name,points,mat,rig,wrap=True,caps=True)


def sculpt_hair():
    roots = material('Soft black roots','1c1715',.64,kind=126,grain=.036)
    hair = [material(f'Wren hair strand {i}',color,.60,kind=126,grain=.035,coat=.025)
            for i,color in enumerate(['27201d','2c2521','221c19','302723','251e1a'])]
    for mat in [roots,*hair]:
        mat.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .29
    leather = material('Marigold braid ties','b77329',.71,grain=.065)
    leather_edge = material('Worn marigold tie edge','d49341',.74,grain=.045)

    def cap(u,a):
        u,a = np.broadcast_arrays(u,a)
        front = np.cos(a)
        end = 1.588+.113*np.clip(front,0,1)**.95-.060*np.clip(-front,0,1)
        end += .0040*np.sin(4*a)-.006*np.cos(7*a)*(1-front**2)+.0024*np.sin(13*a)*front**2
        h = 1.731+u*(end-1.731)
        p = face(h,a)
        waves = .0023*np.sin(7*a+7.7*u)+.0014*np.sin(12*a-9*u)
        s = .006+(.009+waves)*np.sin(u*pi*.79)
        p[...,0] += s*np.sin(a)
        p[...,1] += (s+.012*np.clip(-front,0,1))*front
        p[...,2] += .011*(1-u)**1.15
        return p

    t = np.linspace(.001,1,46)[:,None]
    a = np.arange(112)[None,:]*2*pi/112
    grid('Center-parted hair cap',cap(t,a),roots,'head',wrap=True,caps=True,reverse=True)

    u = np.linspace(0,1,45)
    for s in (-1,1):
        # Temple sweeps run out of the part first, then follow the crown toward the nape.
        for i in range(31):
            f = i/30
            a = s*(.05+2.99*f+(1.48-.90*f)*np.sin(pi*u*.47)+.12*np.sin(3*pi*u+f*7))
            q = cap(.016+.979*u+.010*np.sin(i*2.1)*np.sin(pi*u),a)
            q[:,0] += s*(.0003+.0017*np.sin(pi*u))
            q[:,1] += .0012*np.cos(a)
            q[:,2] += .0009
            sweep('Crown swept lock',q,(.0010+.0029*np.sin(pi*u)**.52)*(1-.66*u**10),
                  .41,hair[(i*3+1)%5],'head',7)
            for j in (-1,1):
                line = q.copy()
                line[:,0] += j*.0018
                line[:,2] += .0011
                tube('Crown fly strand',line,.00034*(.45+.55*np.sin(pi*u)),hair[(i+j)%5],'head',5)
        for i in range(8):
            f = i/7
            q = cubic([
                [0,s*(.002+.014*f),.035-.018*f,1.732-.004*f],
                [.23,s*(.030+.025*f),.066-.035*f,1.702+.007*f],
                [.42,s*(.048+.029*f),.072-.039*f,1.678+.006*f],
                [.66,s*(.072+.012*f),.047-.038*f,1.643+.005*f],
                [1,s*(.074+.011*f),.018-.037*f,1.608+.015*f]],u)
            sweep('Parted forehead wave',q,(.0012+.0047*np.sin(pi*u)**.66)*(1-.81*u**7),
                  .51,hair[(i+s)%5],'head',8)
        for i in range(4):
            q = cubic([
                [0,s*(.034+.004*i),.047-.006*i,1.703+.003*i],
                [.24,s*(.063+.004*i),.057-.007*i,1.668+.002*i],
                [.43,s*(.066+.004*i),.035-.006*i,1.639],
                [.62,s*(.083+.003*i),.023-.007*i,1.620+.002*i],
                [.76,s*(.073+.004*i),.025-.006*i,1.599+.002*i],
                [1,s*(.089+.005*i),.005-.005*i,1.567+.003*i]],u)
            tube('Temple face-framing wave',q,(.0018-.00021*i)*(1-.87*u**2),hair[(i+2)%5],'head',7)

        # Each strand changes which face of the braid it crosses. Keep all three paths
        # continuous from the back of the crown over the shoulder and down the front.
        u = np.linspace(0,1,135)
        center = cubic([
            [0,s*.045,-.078,1.651],[.15,s*.060,-.076,1.594],
            [.31,s*.068,-.063,1.534],[.45,s*.078,.001,1.471],
            [.55,s*.082,.063,1.416],[.68,s*.087,.100,1.354],
            [.81,s*.091,.107,1.291],[1,s*.096,.096,1.213]],u)
        radius = (.014-.004*u+.005*np.sin(pi*u))*(1-.32*u**7)
        tube('Braid root and core',center,radius*.79,roots,'hair',12)
        for strand in range(3):
            phi = 11.2*pi*u+strand*2*pi/3+.16*s
            path = center+np.c_[1.00*radius*np.sin(phi),
                                .64*radius*np.sin(2*phi+.55),
                                .18*radius*np.cos(phi)]
            sweep('Interlaced braid lock',path,radius*.70,.68,hair[(strand+s)%5],'hair',11)
            for j in range(9):
                x = (j-4)*.153
                q = path+np.c_[radius*x,.0064*np.sqrt(1-x*x)+.0012*np.sin(phi+j*.25),
                               radius*(j-4)*.057]
                tube('Long braid filaments',q,radius*.030,hair[(strand+j)%5],'hair',5)
        center = center[-1]
        a = np.linspace(0,2*pi,25)
        for j in range(4):
            loop = center+np.c_[.011*np.sin(a),.010*np.cos(a),.0028*j+.0012*np.sin(a+.5*j)]
            tube('Wrapped braid tie',loop,.00215,leather if j%2 else leather_edge,'hair',7)
        u = np.linspace(0,1,21)
        for j in range(5):
            q = center+np.c_[(j-2)*.0028+s*(j-2)*.0032*u**1.5,
                            .009-.015*u+.0028*np.sin(2.6*u+j),
                            -(.143+.014*np.sin(j*2.2))*u+.007*np.sin(j)]
            sweep('Braid tie leather tails',q,.0020*(1-.35*u**4),.40,
                  leather if j%2 else leather_edge,'hair',7)
