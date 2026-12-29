"""A faded undercut and asymmetric, hand-guided silver spikes."""

import numpy as np
from mesh import TAU, frame, guide, material, micro_relief, net, paint, spline, tube
from portrait import HEAD, front_depth


def build():
    root = material('Fog | shaved warm black roots', '372f28', .69, finish=126)
    base = material('Fog | pale ash silver', 'b1ada4', .58, finish=126)
    fiber = [material(f'Fog | silver strand {i}', c, .55, finish=126) for i, c in enumerate(
        ['e8e3da', 'e1dbc9', 'b9b6b0', 'a8a59e', 'c9c4ba', '7d796f'])]
    micro_relief(root, 1600, .00012, .46)
    rng = np.random.default_rng(199007)
    a = np.arange(158)[None, :] * TAU / 158
    t = np.linspace(0, 1, 84)[:, None]
    sector = abs(np.angle(np.exp(1j*a)))
    nape = np.interp(sector, [0,.43,.9,1.21,1.51,1.77,2.35,np.pi], [54,56,60,65,82,91,112,117])
    y = 30 + t*(nape-30)
    width, center, radius = np.moveaxis(spline(HEAD, y), -1, 0)
    ridge = (.65+.22*np.cos(a*123+y*1.8))*(.21+.79*np.sin(np.pi*t/2))
    x = (width+ridge)*np.sin(a)
    depth = center+(radius+ridge)*np.cos(a)
    depth = np.where(np.cos(a)>0, np.maximum(depth, front_depth(x, y)+.34), depth)
    points = np.stack([x,depth, y-.28*np.cos(a*19)*t**4], -1)
    scalp = net('Faded undercut', points, root, 'head', caps=False)
    scalp['surfaceProfile'] = 'hair'
    scalp['lod'] = 2220
    shade = (np.random.default_rng(1969).normal(0,.17,y.shape) + .024*np.sin(a*121+y*.56) +
             .034*np.cos(a*39+y*.43) + .67*np.clip((t-.70)*3.1, 0, 1)**1.45)
    paint(scalp,np.asarray(root.diffuse_color[:3])*(1+shade[...,None]),534,142)

    # Each guide starts under its neighboring lock and ends in a free, curved tip.
    sweep = [
        [(14,-16,37),(12,-14,22),(4,-13,19),(-10,-6,18),(-24,2,15)],
        [(20,-10,39),(15,-4,24),(4,3,20),(-14,8,22),(-26,11,15)],
        [(18,1,40),(14,7,25),(2,12,23),(-16,15,29),(-39,19,28)],
        [(13,11,44),(12,20,31),(4,26,28),(-15,31,33),(-45,30,37)],
        [(15,14,47),(10,23,37),(-7,29,34),(-23,28,40),(-49,25,43)],
        [(13,18,50),(6,29,41),(-9,35,41),(-28,34,53),(-47,28,56)],
        [(10,22,53),(1,34,42),(-13,39,45),(-26,37,57),(-43,31,63)],
        [(8,23,55),(-2,35,46),(-15,42,48),(-22,40,64),(-37,33,74)],
        [(8,20,55),(1,34,48),(-8,41,51),(-15,39,66),(-29,32,79)],
        [(9,19,51),(9,34,45),(4,41,50),(-6,42,64),(-14,36,72)],
        [(18,-2,42),(26,3,36),(35,11,44),(39,17,49),(44,13,53)],
        [(14,-14,39),(23,-12,26),(31,-6,31),(39,-8,38),(44,-2,39)],
        [(11,-17,38),(19,-25,24),(29,-26,26),(40,-26,32),(47,-23,29)],
        [(9,-20,39),(14,-33,25),(23,-45,31),(32,-46,37),(37,-48,42)],
    ]
    u = np.linspace(0, 1, 35)

    def lock(guide_points, breadth, index, strands):
        path = guide(guide_points, len(u))
        path[:,2] = np.maximum(path[:,2], 13.12)
        axis, normal = frame(path)
        # A gently rolled ribbon groups the fine fibers into a grafted hair lock.
        angle = np.arange(12)[None,:]*TAU/12
        radius = .037 + breadth*np.sin(np.pi*(.12+.88*u))**.82
        radius *= 1+.14*np.sin(u*7.1+index*2.2)
        phase = index * .61
        surface = path[:,None] + radius[:,None,None]*(
            np.cos(angle)[...,None]*axis[:,None] + .58*np.sin(angle)[...,None]*normal[:,None])
        surface[...,2] = np.maximum(13.01, surface[...,2])
        lock_surface = net('Silver crest lock', surface, base if index%4 else fiber[2], 'head')
        lock_surface['lod'] = 160
        for i, side in enumerate(np.linspace(-.87,.87,strands)):
            curl = (side + .052*np.sin(u*10+phase+i*.48))*radius
            height = .61*np.sqrt(np.maximum(.06, 1-side*side))*radius
            fiber_path = path + curl[:,None]*axis + ((-1 if i%3==0 else 1)*height)[:,None]*normal
            fiber_path[...,2] = np.maximum(13.05, fiber_path[...,2])
            strand = tube('Bound fine silver fiber', fiber_path,
                          .04 + rng.uniform(.05,.18)*np.sin(np.pi*u)**.64, fiber[(i+index)%len(fiber)], 'head', 5)
            strand['lod'] = 26

    for i, points in enumerate(sweep):
        for sub in range(5):
            drift = rng.normal(0,1.27,(len(points),3)) + [0, (sub-2)*1.8, (sub-2)*.96]
            lock(np.asarray(points)+drift, rng.uniform(.92,2.94), 5*i+sub, 8)

    # Back of the crown radiates out from a soft whorl over the cropped nape.
    for i in range(106):
        a = rng.uniform(.88, TAU-.91)
        start = rng.uniform(29.5,48)
        end = np.interp(abs(np.angle(np.exp(1j*a))), [0,1.05,1.55,2.1,2.6,np.pi],
                        [48,53,62,68,77,82]) + rng.uniform(-9,5)
        y = start + u*(end-start) - rng.uniform(1.2,8.2)*np.sin(np.pi*u)
        theta = a + rng.uniform(-.55,.51)*np.sin(np.pi*u*.8) + .16*u
        w, d, r = spline(HEAD, np.maximum(30,y)).T
        lift = 1.29 + rng.uniform(4,11)*np.sin(np.pi*(.12+.82*u)) + 5*u*u
        points = np.c_[(w+lift)*np.sin(theta), d+(r+lift)*np.cos(theta), y]
        lock(points[::5], rng.uniform(1.14,3.32), i+78, 3)

    # Highest flyaway fixes the measured crest without adding height to the skull.
    path = guide([(4,-5,30),(3,-8,22),(-3,-9,18),(-11,-5,16),(-19,2,13.02)], 30)
    path[:,2] = np.maximum(path[:,2], 13.02)
    tube('Single crown flyaway', path, np.linspace(.16,.024,len(path)), fiber[0], 'head', 5)
