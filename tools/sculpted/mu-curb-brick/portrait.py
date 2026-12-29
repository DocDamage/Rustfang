"""Brick's shaved head, copper beard and weathered shop goggles."""

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, spline, tube


CRANIUM = [
    (16.6, .4, -9, 4), (19, 12, -9, 16), (24, 22, -9, 26),
    (32, 30, -8, 35), (42, 35, -8, 41), (53, 36.5, -7, 45),
    (63, 36, -6, 45), (73, 35, -5, 44), (85, 36, -3, 43),
    (96, 34, -2, 41), (104, 31, 0, 40), (111, 23, 7, 35),
    (117, 14, 11, 29), (121, 3, 11, 21),
]


def bump(mat, frequency, distance, strength=.3, stretch=(1, 1, 1)):
    tree = mat.node_tree
    coord = tree.nodes.new('ShaderNodeTexCoord')
    mapping = tree.nodes.new('ShaderNodeVectorMath')
    mapping.operation = 'MULTIPLY'
    mapping.inputs[1].default_value = stretch
    noise = tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = frequency
    noise.inputs['Detail'].default_value = 2.8
    bump_node = tree.nodes.new('ShaderNodeBump')
    bump_node.inputs['Strength'].default_value = strength
    bump_node.inputs['Distance'].default_value = distance
    tree.links.new(coord.outputs['Object'], mapping.inputs[0])
    tree.links.new(mapping.outputs[0], noise.inputs['Vector'])
    tree.links.new(noise.outputs['Fac'], bump_node.inputs['Height'])
    tree.links.new(bump_node.outputs[0], tree.nodes.get('Principled BSDF').inputs['Normal'])


def build(skin):
    fold = material('Brick | warm creases', '9b624e', .68)
    rose = material('Brick | lid and ear', 'aa6653', .62)
    lips = material('Brick | chapped lip', '995948', .59)
    umber = material('Brick | lash and nostril', '513023', .57)
    white = material('Brick | sclera', 'c0ae9e', .45)
    iris = material('Brick | slate iris', '596061', .39, coat=.19)
    pupil = material('Brick | pupil', '241a16', .37, coat=.16)
    glint = material('Brick | eye catchlight', 'ede5d7', .34)
    beard = material('Brick | dark copper beard roots', '643618', .88)
    copper = material('Brick | burnished copper whiskers', '975326', .8)
    ginger = material('Brick | ginger whiskers', 'ac6432', .82)
    flax = material('Brick | pale copper whiskers', 'c28141', .78)
    dark_hair = material('Brick | dark copper whiskers', '713e25', .8)
    goggle_rubber = material('Brick | black goggle housings', '262321', .46)
    goggle_leather = material('Brick | goggle strap', '342820', .68)
    black = material('Brick | blackened steel', '403b35', .39, .65)
    bronze = material('Brick | brushed yellow brass', 'a98b56', .36, .74)
    amber = material('Brick | amber polycarbonate', 'cb8916', .20, .59, .37)
    gold = material('Brick | gold lens reflection', 'e6ab36', .26, .63)
    bump(skin, 780, .00034, .28)
    bump(beard, 486, .0013, .48, (2, 1.6, .52))
    bump(goggle_leather, 403, .00062, .42)
    rng = np.random.default_rng(4522)

    height = np.linspace(CRANIUM[0][0], CRANIUM[-1][0], 196)[:, None]
    angle = np.arange(288)[None, :]*TAU/288
    width, center, radius = np.moveaxis(spline(CRANIUM, height), -1, 0)
    x = width*np.sin(angle)
    y = height+0*angle
    depth = center+radius*np.cos(angle)
    front = np.maximum(np.cos(angle), 0)**.65
    u = abs(x)

    def raised(cx, cy, rx, ry):
        return front*np.exp(-((u-cx)/rx)**2-((y-cy)/ry)**2)

    # Broad supraorbital ridge, taut eyelids, wide nose, cheek mass and long mandible.
    depth += 5.3*raised(15.8, 49.4, 11.5, 4.8)-4.5*raised(16.8, 56.7, 9.5, 4.1)
    depth += 5.3*raised(22.7, 65.6, 10.6, 6.7)+3.8*raised(25, 78.5, 10.4, 10.2)
    depth += 7.4*raised(0, 54.8, 7.25, 12.5)+8.3*raised(0, 64.5, 5.85, 7.5)
    depth += 10.8*raised(0, 69.1, 8.35, 4.98)+7.1*raised(7.4, 72.9, 5.18, 4.24)
    depth += 2.3*raised(0, 78.5, 4, 4.2)+3.8*raised(0, 101, 17, 9)
    mouth = 82.8+.008*u*u+1.6*np.exp(-((u-13)/3.4)**2)
    line = y-mouth
    opening = front*np.exp(-(u/13.2)**6)
    depth += opening*(1.25*np.exp(-((line-2.1)/1.18)**2)-1.8*np.exp(-(line/.49)**2))
    groove = (u-8.64)-.51*(y-73)
    depth -= 1.5*np.exp(-(groove/1.1)**2)*raised(14, 81, 10, 7)
    lid_crease = y-(61.35-.032*(u-16)**2+.13*(u-16))
    depth -= .90*np.exp(-(lid_crease/.65)**2)*raised(16, 60, 10, 6)
    for i in range(3):
        brow_crease = y-(40.8+i*2.1+.017*u*u+.38*np.sin(x*.41+i))
        depth -= .42*np.exp(-(brow_crease/.55)**2)*front*np.exp(-(u/27)**6)
    depth += .10*np.sin(4.2*x+1.8*y)*np.cos(2.3*y)

    obj = net('Portrait', np.stack([x, depth, y], axis=-1), skin, 'head')
    grime = (.032*np.cos(x*.48+y*.95)*np.sin(x*.91-y*.64)
             +.062*np.sin(x*.31+y*.38)*np.sin(y*.10-x*.10)
             +rng.normal(0, .039, x.shape))
    complexion = 1+grime-.17*raised(17, 55, 10, 5)-.075*raised(18, 60.8, 12, 2.8)
    tint = complexion[..., None]*np.array(skin.diffuse_color[:3])
    tint += raised(19, 66, 12, 8)[..., None]*[.051, -.018, -.009]
    tint += raised(0, 72, 12, 6)[..., None]*[.044, -.017, -.005]
    shadow = np.clip((46-y)/22, 0, .54)*(1-.64*front)
    tint -= shadow[..., None]*[.042, .042, .026]
    freckles = (rng.random(x.shape)>.953)*rng.uniform(.025, .106, x.shape)
    tint *= (1-freckles)[..., None]
    paint(obj, tint, 8, 153)

    lookup_x = np.concatenate([x[:, -72:], x[:, :73]], axis=1)
    lookup_depth = np.concatenate([depth[:, -72:], depth[:, :73]], axis=1)

    def face(px, py, lift=0):
        row = np.clip((py-CRANIUM[0][0])/(CRANIUM[-1][0]-CRANIUM[0][0])*195, 0, 194.999)
        index = int(row)
        f = row-index
        d = np.interp(px, lookup_x[index], lookup_depth[index])*(1-f)
        d += np.interp(px, lookup_x[index+1], lookup_depth[index+1])*f
        return np.array([px, d+lift, py])

    for side in (-1, 1):
        ball('Ear', (side*36.7, -3.6, 78.7), (6.1, 9.2, 13.7), skin, 'head', 28)
        ball('Concha', (side*39.7, 2.9, 79.5), (3.6, 3.8, 7.7), fold, 'head')
        tube('Helix', guide([(side*35.5, -1, 66.4), (side*40.2, 1.3, 69),
                             (side*42.3, .4, 76), (side*41.2, 1.5, 83),
                             (side*37.8, 4.7, 89.2)]), 1.15, skin, 'head')
        tube('Antihelix', guide([(side*37.3, 4.5, 70.5), (side*39.4, 4.7, 75),
                                 (side*38.2, 5.4, 80), (side*40, 4.9, 83)]), .85, rose, 'head')
        ball('Tragus', (side*36.6, 5.4, 79.6), (1.8, 2.5, 2.9), skin, 'head')
        a = np.linspace(0, TAU, 36)
        for n, (mat, wide, lift) in enumerate([(black, 4.8, .3), (bronze, 4.2, 1.55)]):
            path = np.array([side*(39+lift), 2.4+.47*lift, 88.6])+np.stack(
                [side*-.56*wide*np.cos(a), .74*wide*np.cos(a), 5.7*np.sin(a)], axis=1)
            tube('Gauge rim', path, 1.42-.66*n, mat, 'head', 10)
        ball('Gauge well', (side*39.3, 3.27, 88.6), (2.7, 3.8, 4.9), umber, 'head')
        ball('Nostril', face(side*5.73, 73.14, -.35), (2.34, .62, .98), umber, 'head')

        def eye(t, v, lift=0):
            px = side*(15.65+9.45*t)
            py = 55.55-.41*t+v
            return face(px, py, lift)

        ts = np.linspace(-1, 1, 32)
        cols = np.linspace(-1, 1, 10)
        def aperture(t, v):
            return (1-t*t)**.80*(1.77*v-.29)
        sclera = np.stack([[eye(t, aperture(t, v), .79+1.73*(1-t*t)*(1-v*v))
                             for t in ts] for v in cols])
        net('Sclera', sclera, white, 'head', wrap=False)
        center = eye(.075, -.25, 2.38)
        ball('Iris', center, (2.79, .74, 1.76), iris, 'head', 26)
        ball('Pupil', center+[0, .63, 0], (1.23, .31, 1.08), pupil, 'head', 20)
        ball('Catchlight', center+[-.62, .94, -.42], (.35, .1, .31), glint, 'head', 13)
        for v in (-1, 1):
            lid_path = np.array([eye(t, aperture(t, v), .68) for t in ts])
            rad = .23+(.6 if v<0 else .78)*np.sqrt(1-ts*ts)
            tube('Upper lid' if v<0 else 'Lower lid', lid_path, rad, rose if v>0 else skin, 'head')
            if v<0:
                tube('Lash line', lid_path+[0, .36, .55], rad*.37, umber, 'head', 7)
        eyebrow = np.array([face(side*(6.7+22.8*t),49.14-2.1*np.sin(t*np.pi)-.3*t,.28)
                            for t in np.linspace(0,1,28)])
        tube('Brow ridge hairs',eyebrow,np.linspace(1.08,.48,28),dark_hair,'head',8)
        for n in range(55):
            t = (n+.4)/55
            cx = side*(6.8+22.6*t)
            cy = 50.4-2.2*np.sin(t*np.pi)-.2*t+rng.uniform(-.9,.65)
            path = guide([face(cx, cy, .11),
                          face(cx+side*1.2, cy-.57, .47),
                          face(cx+side*2.65, cy-.52+.55*t, .23)], 6)
            tube('Brow hair', path, [.13,.18,.19,.18,.13,.05], dark_hair if n%4 else copper, 'head', 5)

    ts = np.linspace(-1, 1, 48)
    mouth_path = np.array([face(t*12.9, 82.8+.008*(t*12.9)**2+1.6*np.exp(-((abs(t*12.9)-13)/3.4)**2)+.22,
                                .26+.27*(1-t*t)) for t in ts])
    tube('Lip seam', mouth_path, .13+.5*(1-ts*ts), umber, 'head')
    tube('Chapped lower lip', mouth_path+[0, .23, 1.57], .17+.86*(1-ts*ts), lips, 'head')

    def beard_point(a, v):
        # Beard outline starts high at the sideburn, bows out at the chin, and tapers under the jaw.
        aa = abs(a)
        top = 89.6 - 14*aa**1.55 + 2.25*np.exp(-((aa-.23)/.19)**2)
        bottom = 116.5 - 18.5*aa**2.4
        py = top + (bottom-top)*v
        px = (34.5 + 3.2*np.sin(np.pi*v)-7.5*v**3)*a
        hair_depth = 1.8+12.5*np.sin(np.pi*v)**.72*(1-.49*aa)+2.2*(1-aa)
        q = face(px, py, hair_depth)
        q[1] -= 6.3*max(0, (v-.72)/.28)**1.7
        return q

    a_vals = np.linspace(-1.05, 1.05, 102)
    v_vals = np.linspace(0, 1, 72)
    beard_grid = np.stack([[beard_point(a, v) for a in a_vals] for v in v_vals])
    fringe = net('Copper beard foundation', beard_grid, beard, 'head', wrap=False)
    fringe.modifiers.new('Beard backing', 'SOLIDIFY').thickness = .00088
    pigments = np.array(beard.diffuse_color[:3])
    root_color = pigments*(.96+.31*np.sin(a_vals*14)[None, :]*np.sin(v_vals[:, None]*8)
                           +rng.uniform(-.31,.35, (len(v_vals),len(a_vals))))[...,None]
    root_color += np.sin(v_vals[:,None,None]*np.pi)*[.050,.017,.002]
    paint(fringe, root_color, 312, 155, wrap=False)
    fringe['surfaceProfile'] = 'hair'
    strand = (dark_hair, copper, ginger, flax)
    for n in range(688):
        a, v = rng.uniform(-1.045, 1.045), rng.uniform(.012,.953)
        amount = rng.uniform(.13,.38)
        t = np.linspace(0, 1, 6)
        path = np.stack([beard_point(a+.021*np.sin(h*2.3+n)*(1-v), min(1,v+amount*h)) for h in t])
        path[:, 1] += .62*np.sin(t*np.pi)+rng.uniform(.18, 1.24)
        path[:, 2] += rng.uniform(.6,3.0)*t*np.clip((v+amount-.85)*5, 0, 1)
        tube('Beard whisker', path, rng.uniform(.18,.53)*(1-t*.92), strand[rng.choice(4, p=[.18,.41,.30,.11])], 'head', 5)

    for side in (-1, 1):
        moustache_rows = np.linspace(0, 1, 8)
        moustache_width = np.linspace(0, 1, 34)
        def moustache(u, v, lift=0):
            px = side*(.72+15.2*u)
            py = 76.1+6.5*u*u+v*(4.8-2.7*u)
            return face(px, py, 1.42+np.sin(np.pi*v)*(3.5-1.5*u)+lift)
        net('Copper moustache', np.stack([[moustache(u,v) for u in moustache_width] for v in moustache_rows]),
            beard, 'head', wrap=False)
        for n in range(75):
            u, v = rng.uniform(.002,.99),rng.uniform(.012,.65)
            t = np.linspace(0,1,6)
            path = np.stack([moustache(min(1,u+h*.19),min(1.14,v+h*.5),.71) for h in t])
            tube('Moustache whisker', path, rng.uniform(.13,.37)*(1-t*.89), strand[1+(n%3)], 'head', 5)

    def strap_around(y_shift, lift=0):
        a = np.linspace(0, TAU, 144)
        y = 42+27*(1-np.cos(a))/2+y_shift
        width, mid, radius = spline(CRANIUM, y).T
        return np.stack([(width+lift)*np.sin(a),mid+(radius+lift)*np.cos(a),y],axis=1)

    goggle_strap = net('Goggle strap', np.stack([strap_around(z, 1.3) for z in np.linspace(-5, 5, 7)]),
                      goggle_leather, 'head', caps=False)
    goggle_strap.modifiers.new('Leather thickness','SOLIDIFY').thickness = .0016
    tube('Goggle strap seam', strap_around(-4,2),.49,black,'head')
    tube('Goggle strap seam', strap_around(4,2),.49,black,'head')
    tube('Goggle rear buckle', guide([(-7,-49,63),(7,-49,63),(7,-50,75),(-7,-50,75),(-7,-49,63)],42),
         1.12, bronze, 'head')

    for side in (-1, 1):
        center = np.array([side*17.6, 31.8, 31.5])
        axis = np.array([side*.31,.78,-.543])
        horiz = np.array([.93,-side*.371,0])
        vert = np.cross(horiz, axis)
        a = np.linspace(0,TAU,62,endpoint=False)
        def rim(r, step):
            return center+axis*step+(np.cos(a)[:,None]*horiz*15.35+np.sin(a)[:,None]*vert*11.81)*r
        stack = [(1.04,-4.8),(1.13,-2),(1.12,2.8),(1.04,4.15),(.98,4.24)]
        housing = net('Goggle rubber housing', np.stack([rim(*row) for row in stack]), goggle_rubber, 'head')
        ring = net('Goggle brass bezel', np.stack([rim(r,d) for r,d in [(1.006,3.7),(1.028,4.45),
                                                                         (1.018,5.25),(.96,5.45),(.91,4.9)]]),
                   bronze, 'head', caps=False)
        glass = net('Amber lens', np.stack([rim(r,d) for r,d in [(.91,4.85),(.81,5.55),
                                                                    (.61,6.10),(.33,6.43),(.025,6.52)]]),
                    amber, 'head')
        radius = 14.1
        t = np.linspace(-.8, .91, 24)
        reflection = center+axis*6.24+(-.31+t*.16)[:,None]*horiz*radius+(t*.45-.46)[:,None]*vert*10
        tube('Amber lens reflection', reflection, .49*np.sin(np.linspace(.05,3.04,len(t)))+.10, gold,'head',6)
        for j in (-1,1):
            ball('Bezel screw', center+axis*5.34+horiz*(j*15.1), (1.12,.88,1.02),black,'head',12)
    tube('Goggle nose bridge', guide([(-8,39.5,38),(-4.5,42,39.7),(0,43,40.1),
                                      (4.5,42,39.7),(8,39.5,38)]),2.6,goggle_rubber,'head',12)

