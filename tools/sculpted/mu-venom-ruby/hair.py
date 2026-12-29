"""Shag-cut auburn hair built as layered tapered locks and fine crest strands."""

import numpy as np

from mesh import TAU, guide, material, net, paint, spline, tube


def build():
    roots = [material(f'Ruby | shaded auburn {i+1}',c,.72,finish=126)
             for i,c in enumerate(['351412','481a17','481c19','59231e'])]
    fibers = [material(f'Ruby | dyed burgundy fiber {i+1}',c,.75,finish=126)
              for i,c in enumerate(['541c19','682821','6d2823','84392e','56251f','68221f'])]
    for mat in roots+fibers:
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.15
    rng = np.random.default_rng(71637)
    depth = [
        (15,.1,-15,.12),(19,17,-14,21),(24,28,-13,31),(33,39,-12,40),
        (47,48,-14,48),(62,51,-18,53),(78,53,-22,57),(102,54,-28,58),
        (133,62,-36,57),(162,64,-44,54),(184,60,-47,49),(215,49,-51,44),
        (242,42,-55,37),(285,27,-60,24),(313,10,-62,13),
    ]

    def scalp(a,t,lift=0):
        sector = np.abs(np.angle(np.exp(1j*a)))
        ends = np.interp(sector,[0,.21,.48,.69,.86,1.06,1.27,1.52,1.89,2.3,2.65,np.pi],
                         [52,47,55,65,90,135,173,203,215,183,165,154])
        y = 15+t*(ends-15)
        w,d,r = np.moveaxis(spline(depth,y),-1,0)
        ripple = (1.6*np.sin(a*17+.10*y)+.9*np.cos(a*27-.136*y))*np.sin(t*np.pi/2)+lift
        return np.stack([(w+ripple)*np.sin(a),d+(r+ripple)*np.cos(a),y],-1)

    a = np.arange(235)[None,:]*TAU/235
    t = np.linspace(0,1,114)[:,None]
    grid = scalp(a,t)
    cap=net('Deep auburn undercoat',grid,roots[0],'hair',caps=False)
    cap['surfaceProfile']='hair'
    shade=.19*np.sin(a*38+grid[...,2]*.27)+.09*np.cos(a*56-grid[...,2]*.46)
    paint(cap,np.asarray(roots[1].diffuse_color[:3])*(1+shade[...,None]),763,355)

    def lock(path,radius,mat,direction,strands,phase):
        path[:,2] = np.maximum(path[:,2],15.05)
        t = np.linspace(0,1,len(path))
        along = np.gradient(path,axis=0)
        along /= np.linalg.norm(along,axis=1)[:,None]
        across = np.cross(along,direction)
        across /= np.maximum(.000001,np.linalg.norm(across,axis=1)[:,None])
        normal = np.cross(across,along)
        angle = np.arange(11)[None,:]*TAU/11
        ripple = (1+.145*np.sin(angle*4+t[:,None]*11+phase))*radius[:,None]
        net('Feathered burgundy lock',path[:,None]+ripple[...,None]*(
            np.cos(angle)[...,None]*across[:,None]+.38*np.sin(angle)[...,None]*normal[:,None]),
            mat,'hair')
        for k,u in enumerate(np.linspace(-.86,.86,strands)):
            twist=u+.052*np.sin(17*t+phase+k)
            front=.405*np.sqrt(np.maximum(.02,1-twist**2))
            filament = path+radius[:,None]*(twist[:,None]*across+front[:,None]*normal)
            filament[:,2] = np.maximum(filament[:,2],15.05)
            r = (.082+.104*rng.random())*(.24+.76*np.sin(np.pi*t)**.58)
            tube('Auburn directional fiber',filament,r,fibers[(k+int(phase))%len(fibers)],'hair',5)

    for layer,n in enumerate((25,32,37)):
        for i in range(n):
            a0=.78+(TAU-1.56)*(i+.28*layer+rng.uniform(.03,.65))/n
            angle=np.abs(np.angle(np.exp(1j*a0)))
            start=rng.uniform(18.4,45)+layer*5
            finish=np.interp(angle,[.78,1.10,1.52,1.9,2.34,2.9,np.pi],[112,157,208,235,215,184,169])
            end=finish+rng.uniform(-23,23)-layer*15
            t=np.linspace(0,1,50)
            y=start+t*(end-start)
            w,d,r=spline(depth,y).T
            phase=rng.uniform(0,TAU)
            wave=phase+t*rng.uniform(13.,28.)
            h=np.sin(np.pi*t)**.65
            a=a0+.124*np.sin(wave)*h+.092*np.cos(t*3.9+phase)
            out=(rng.uniform(3.2,6.4)*np.cos(wave)+layer*2.25+1.6)*h
            path=np.c_[(w+out)*np.sin(a),d+(r+out)*np.cos(a),y+1.66*h*np.sin(wave-.45)]
            radius=rng.uniform(1.9,4.2)*np.sin(np.pi*(.085+.915*t))**.67+.038
            lock(path,radius,roots[i%len(roots)] if layer==0 else fibers[(i+layer)%len(fibers)],
                 [np.sin(a0),np.cos(a0),-.16],0 if layer==0 else 4,phase)

    # A side-swept crown with different locks across the forehead rather than a
    # mirrored fringe. Short curved tips clear the eyes and cheekbones.
    bangs = [
        [(-1,3,30),(-16,11,20),(-23,27,23),(-14,38,41),(-13,38,59),(-19,32,74)],
        [(0,7,31),(15,13,17),(27,25,23),(25,30,41),(19,32,56),(25,26,77)],
        [(3,-7,26),(9,3,17),(18,25,20),(12,40,38),(8,38,54),(12,33,71)],
        [(-9,-7,27),(-23,14,17),(-34,25,28),(-28,33,47),(-30,30,68),(-43,25,89)],
        [(12,-10,27),(28,-3,23),(36,12,30),(34,34,44),(31,26,65),(45,20,97)],
        [(-6,1,27),(-18,19,24),(-14,34,36),(-7,41,46),(-4,39,60),(-8,34,73)],
        [(4,-13,21),(18,-18,15),(29,-7,28),(43,10,33),(52,-5,47),(44,-12,80)],
        [(-4,-14,26),(-23,-12,18),(-31,-9,23),(-47,4,40),(-52,-8,54),(-42,-16,82)],
        [(3,19,31),(9,30,34),(5,41,43),(.4,42,51),(3,34,64),(6,29,71)],
    ]
    for i,curve in enumerate(bangs):
        for k in range(5):
            path=guide(curve,50)
            u=np.linspace(0,1,len(path))
            phase=rng.uniform(0,TAU)
            h=np.sin(np.pi*u)**.66
            wave=phase+u*rng.uniform(9,15)
            path += np.c_[((k-2)*1.51+1.25*np.sin(wave))*h,
                          ((k-2)*.89+1.75*np.cos(wave))*h,
                          ((k-2)*1.06+.78*np.sin(wave))*h]
            radius=(.95+.88*rng.random())*np.sin(np.pi*(.08+.92*u))**.72+.05
            lock(path,radius,fibers[(i+k+1)%len(fibers)],[0,.84,-.49],4,phase)

    # Closely spaced staggered curls and root sweeps close the part from the
    # crown down to the finer bangs without exposing the scalp surface.
    for i in range(183):
        a0=-np.pi+(i+.4*rng.random())*TAU/183
        t=np.linspace(0,1,45)
        phase=rng.uniform(0,TAU)
        sway=.15*np.sin(t*rng.uniform(7,13)+phase)
        direction=-1 if a0<.11 else 1
        u=rng.uniform(.045,.25)+t*rng.uniform(.46,.68)
        a=a0+direction*.41*np.sin(t*1.68)+sway
        puff=(1.2+2.18*np.cos(t*rng.uniform(6.8,10.2)+phase))*np.sin(t*np.pi)
        path=scalp(a,u,1.66+puff)
        path[:,2]-=2.62*np.sin(t*np.pi)*np.maximum(0,np.cos(t*8+phase))
        radii=.03+rng.uniform(.80,2.42)*np.sin(t*np.pi)**.74
        lock(path,radii,fibers[i%len(fibers)],[np.sin(a0),.72*np.cos(a0),-.56],3,phase)

    # Light-breaking strands follow longer side locks with open tips.
    for i in range(81):
        a0=rng.uniform(.68,TAU-.68)
        t=np.linspace(0,1,42)
        phase=rng.uniform(0,TAU)
        path=scalp(a0+.16*np.sin(t*19+phase),rng.uniform(.23,.37)+t*.73,
                   2.6+4.45*np.cos(t*rng.uniform(18,27)+phase))
        path[:,0]+=np.sin(a0)*4.04*t**2
        path[:,2]=np.maximum(path[:,2],15.19)
        tube('Individual flyaway',path,.022+(.11+.046*rng.random())*np.sin(np.pi*t)**.64,
             fibers[i%len(fibers)],'hair',5)
