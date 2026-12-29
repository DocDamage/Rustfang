"""RF117A's rolled fringe, set curls, rose and drop earrings."""
import numpy as np
from frame import lin
from tops import Hair


def style(b, C):
    base = Hair(C, '1D1820', line='back', top=17, side=10, nape=15,
                comb='back', locks=(98, 58, 9, 1), rough=.65, sheen=.35)
    # Leave a clear arch from temple to lobe and build the length behind it.
    base.line = np.array([(0, .99), (.7, 1.04), (1.15, 1.47), (1.4, 1.63),
                          (1.76, 1.57), (2., 1.75), (2.35, 2.42), (3.15, 2.62)])
    base.make()
    k = C.k
    origin = np.array([0., C.c[1], C.eye[2]])
    locks = []

    def lock(path, radius, strength=1.):
        t = np.linspace(0., 1., len(path))
        color = lin('241D27') * (.56+.52*np.sin(np.pi*t))[:, None]*strength
        locks.append((origin+k*path, k*radius, color))

    # A high asymmetric barrel above the forehead. Each hank coils back
    # around the transverse axis and ends tucked inside the roll.
    t = np.linspace(0., 1., 54)
    for j, offset in enumerate(np.linspace(-43, 45, 13)):
        angle = -1.68 + 3.45*np.pi*t
        r = (27-20*t**1.7)*(1-.19*(offset/45)**2)
        x = offset+14*t-9
        y = 48+r*np.cos(angle)-.006*x*x
        z = 102+r*np.sin(angle)-.009*x*x+.10*x
        lock(np.c_[x,y,z], (10-4*t)*(.78+.22*np.sin(np.pi*t)), .82+.11*(j%3))

    # The smaller side roll is wound from the temple towards the crown.
    for j in range(7):
        angle = -.9+3.2*np.pi*t
        r = 21-16*t**1.8
        lock(np.c_[-63+r*np.cos(angle), 42-7*j-10*t,
                   68+r*np.sin(angle)+1.5*j], 8.5-3*t)

    # Two staggered rows of pin curls with their ends folded beneath the nape.
    # Separate neighbouring coils in depth so the ends read from either side.
    for row in range(2):
        for j, phi in enumerate(np.linspace(2.15, 2*np.pi-2.15, 9-row)):
            axis = np.array([np.sin(phi), np.cos(phi), 0.])
            across = np.array([np.cos(phi), -np.sin(phi), 0.])
            angle = t*np.pi*3.25+.46*j+row*1.2
            wave = np.sin(np.pi*t)**.6
            depth = 76+wave*(33+row*6)+15*np.cos(angle)*wave
            cross = 19*np.sin(angle)*wave
            path = depth[:,None]*axis+cross[:,None]*across
            path[:,1] -= 17+row*9
            path[:,2] = 41-58*row-101*t+6*np.cos(j*2)+4*np.cos(angle)
            lock(path, 10+12*wave, .84+.1*(j%4))
    b.rope('Victory rolls and set curls', locks, base.col, .39, 0., 'head',
           7200, 1.25, sides=12, ridge=.065)

    # A layered rosette on her left temple. The petals cup toward the centre.
    centre = C.at(np.array(1.23), np.array(1.28), 23)
    normal = np.array([.80,.60,0.])
    tangent = np.array([-.60,.80,0.])
    petals = []
    for ring, count in enumerate((8, 6, 4, 2)):
        s = np.linspace(0.,1.,18)
        for j in range(count):
            a = (j+ring*.37+1.28*s)*2*np.pi/count
            r = (31-9*ring)*(1-.24*np.cos(2*np.pi*s))
            path = centre+k*((r*np.cos(a))[:,None]*tangent +
                             (r*np.sin(a))[:,None]*[0,0,1]+
                             (ring*4+4*np.sin(np.pi*s))[:,None]*normal)
            shade = lin('D71C28')*(.42+.63*np.sin(np.pi*s))[:,None]
            petals.append((path, k*(3+4*np.sin(np.pi*s)), shade))
    b.rope('Silk rose', petals, 'D71C28', .28, 0., 'head', 1400, 1.3, sides=9)

    drops = []
    a = np.linspace(0., 2*np.pi, 45)
    for side in (-1,1):
        lobe = C.ear()+k*np.array([1, 5, -20])
        lobe[0] *= side
        u = 14*np.sin(a)*(1-.45*np.cos(a))
        loop = np.c_[side*(.73*u+3), .68*u, 22*np.cos(a)-27]
        drops.append((lobe+k*loop, 3.3*k))
        drops.append((lobe+k*np.array([[0,0,6],[side*2,0,0],[side*3,0,-7]]),
                      k*np.array([4.,7.,4.])))
    b.rope('Gold teardrops', drops, 'F2B442', .74, .85, 'head', 650, 1.2, sides=10)


    # Lift the chin around the skull base, blending into the stationary neck.
    import bpy
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH' or obj.get('hang') != 'head':
            continue
        vertices = obj.data.vertices
        xyz = np.empty(3*len(vertices), dtype='f4')
        vertices.foreach_get('co',xyz)
        x,y,z = xyz.reshape(-1,3).T
        z0 = C.eye[2]*.001-.078
        a = -.145*np.clip((z-z0+.066)/.075,0,1)
        v,w = y+C.c[1]*.001,z-z0
        y[:] = v*np.cos(a)-w*np.sin(a)-C.c[1]*.001
        z[:] = v*np.sin(a)+w*np.cos(a)+z0
        vertices.foreach_set('co',xyz)
        obj.data.update()
