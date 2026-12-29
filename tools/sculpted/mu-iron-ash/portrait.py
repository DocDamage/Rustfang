"""Ash's facial planes, dark eye makeup and side-swept scarlet hair."""

import numpy as np

from mesh import TAU, ball, frame, guide, material, net, paint, spline, surface, tube


SKULL = [
    (46, 1, -10, 4), (49, 15, -11, 20), (55, 28, -11, 33), (64, 36, -10, 43),
    (76, 39.1, -8, 46.1), (88, 39.8, -7, 47), (101, 38, -7, 45.5),
    (113, 37, -6, 43.5), (125, 35.2, -3, 40.7), (135, 32.8, -1, 37.2),
    (142, 27.7, 2.5, 34.7), (149, 21.2, 5.9, 29.8),
    (153, 16.0, 7.1, 25.0), (157, 10.0, 6.8, 21.9),
    (159.5, 3.8, 6.0, 16.4), (160.4,.9,5.8,12),
]


def bump(mat, scale, distance, strength, stretch=(1, 1, 1)):
    tree = mat.node_tree
    coord = tree.nodes.new('ShaderNodeTexCoord')
    mapping = tree.nodes.new('ShaderNodeVectorMath')
    mapping.operation = 'MULTIPLY'
    mapping.inputs[1].default_value = stretch
    noise = tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 2.5
    relief = tree.nodes.new('ShaderNodeBump')
    relief.inputs['Distance'].default_value = distance
    relief.inputs['Strength'].default_value = strength
    tree.links.new(coord.outputs['Object'], mapping.inputs[0])
    tree.links.new(mapping.outputs[0], noise.inputs['Vector'])
    tree.links.new(noise.outputs['Fac'], relief.inputs['Height'])
    tree.links.new(relief.outputs['Normal'], tree.nodes['Principled BSDF'].inputs['Normal'])


def skull(y, a):
    w, center, radius = np.moveaxis(spline(SKULL, y), -1, 0)
    x = w*np.sin(a)
    y = y + np.zeros_like(a)
    front = np.maximum(np.cos(a), 0)**.75
    u = abs(x)

    def plane(px, py, rx, ry):
        return front*np.exp(-((u-px)/rx)**2-((y-py)/ry)**2)

    d = center+radius*np.cos(a)
    d += 4.2*plane(17, 93, 12, 5)-4.2*plane(17, 103, 11, 5)
    d += 6.5*plane(25, 113, 10.8, 6.9)-3.45*plane(23.4, 130, 6.9, 8.8)
    d += 1.05*plane(25, 141, 8.5, 4.3)
    d += 6.8*plane(0, 101, 6.5, 9.7)+10.5*plane(0, 110, 5.4, 10.7)
    d += 12.8*plane(0, 118, 6.3, 5.2)+7.1*plane(5.9, 121, 4.6, 3.5)
    d -= 1.45*plane(4.2, 123.9, 2, 1.6)
    d += 3.8*plane(0, 132, 14, 7)+2.8*plane(0, 148.8, 15, 6.0)
    d -= .65*plane(0, 129, 1.3, 3.6)
    lip_x = x/13
    seam = 135+.48*lip_x*lip_x+.35*lip_x+.42*np.exp(-((u-4.1)/3.2)**2)
    lip_region = front*np.exp(-lip_x**6)
    cupids = 1.2*np.exp(-((u-3.6)/2.4)**2)
    d += lip_region*(1.47*np.exp(-((y-seam+1.31+.45*cupids)/1.62)**2)
                     +1.63*np.exp(-((y-seam-1.78)/1.97)**2)
                     -.55*np.exp(-((y-seam)/.51)**2))
    d -= .87*np.exp(-((y-107+.027*(u-16)**2)/.8)**2)*plane(17, 108, 9, 7)
    d += .08*np.sin(x*1.9+y*3.1)*np.cos(y*2.3)
    return x, d, y, plane, seam


def build(skin):
    warm = material('Ash | shaded skin', 'a66e53', .64, finish=190)
    lid = material('Ash | lash line', '302420', .55, finish=126)
    brow = material('Ash | dark brown brow', '362824', .72, finish=126)
    burgundy = material('Ash | inner lip', '56322d', .62, finish=190)
    nostril = material('Ash | nostril shadow', '56362b', .72, finish=190)
    pewter = material('Ash | earring pewter', '8e8680', .30, .78)
    oxide = material('Ash | ear stud recess', '443c36', .43, .76)
    eye = material('Ash | moist eye surface', 'b9a79a', .36, coat=.19, finish=254)
    bump(skin, 740, .00034, .23)
    rng = np.random.default_rng(539)
    height = np.linspace(SKULL[0][0], SKULL[-1][0], 193)[:, None]
    angles = np.arange(284)[None, :]*TAU/284
    x, d, y, plane, seam = skull(height, angles)
    portrait = net('Ash portrait', np.stack([x, d, y], axis=-1), skin, 'head')
    portrait['surfaceProfile'] = 'skin'
    base = np.array(skin.diffuse_color[:3])
    field = .031*np.sin(x*.45+y*.39)+.042*np.cos(x*.39-y*.42)*np.sin(y*.21+x*.26)
    field += rng.normal(0,.025,x.shape)
    freckles = (rng.random(x.shape)<.085)*plane(22,115,18,10)*rng.uniform(.04,.16,x.shape)
    field -= freckles
    cheeks = plane(24, 119, 11.2, 11.0)+.48*plane(0, 120, 12, 6)
    tint = (1+field-.10*plane(13, 148, 15, 11))[..., None]*base
    tint += cheeks[..., None]*[.040, -.017, -.024]
    tint -= plane(28,134,9,7)[...,None]*[.017,.006,.009]
    kohl = .69*plane(17, 101, 11.4, 4.7)+.41*plane(19, 108, 9.5, 3.1)
    tint *= (1-kohl)[..., None]
    lip_width = np.maximum(.5,2.77-.068*abs(x))
    lip = np.exp(-(x/12.7)**8)*np.exp(-((y-seam-.27)/lip_width)**4)*np.maximum(np.cos(angles),0)
    tint += lip[..., None]*.67*(np.array([.26,.072,.057])-tint)
    paint(portrait, tint, 8, 170)

    mid_x = np.concatenate([x[:, -71:], x[:, :72]], axis=1)
    mid_d = np.concatenate([d[:, -71:], d[:, :72]], axis=1)

    def face(px, py, lift=0):
        index = np.clip((py-SKULL[0][0])/(SKULL[-1][0]-SKULL[0][0])*(len(x)-1), 0, len(x)-1.001)
        row = int(index)
        weight = index-row
        depth = (1-weight)*np.interp(px,mid_x[row],mid_d[row])+weight*np.interp(px,mid_x[row+1],mid_d[row+1])
        return np.array([px, depth+lift, py])

    profiles = np.linspace(-1, 1, 81)
    cross = np.linspace(-1, 1, 29)
    for side in (-1, 1):
        ear_x, ear_d, ear_y = side*38.0, -3.0, 111.6
        ball('Auricle', (ear_x,ear_d,ear_y), (6.4,9.7,14.4), skin, 'head', 32)
        ball('Concha', (side*41.9,ear_d+4.43,ear_y+1), (2.5,4.55,7.5), warm, 'head', 20)
        top = guide([(35.9,-1.9,100),(40.9,-4.0,98),(44.4,-5.7,102),(44.7,-7,110),
                     (43.6,-7.4,117),(40.9,-4.2,124.1),(37.4,.4,124.0)], 33)
        top[:, 0] *= side
        tube('Folded helix', top, np.linspace(1.23,1.01,len(top)), skin, 'head', 10)
        path = guide([(41.7,-4,104),(42.8,-3,108),(42.1,-1.1,114),(41.8,.4,118)], 22)
        path[:, 0] *= side
        tube('Antihelix', path, .85, skin, 'head', 8)
        ball('Tragus', (side*39.5,5.38,113.25), (2.14,2.51,3.2), skin, 'head', 18)
        ball('Recessed nostril', face(side*5.03, 123.2, -.32), (1.91,.52,.78), nostril, 'head', 19)
        if side == 1:
            angle = np.linspace(0, TAU, 29)
            path = np.array([side*40.1,-.7,125.3])+np.stack(
                [side*1.1*np.sin(angle),1.9*np.sin(angle),3.9*np.cos(angle)], axis=1)
            tube('Sleeper earring', path, .69, pewter, 'head', 10)
            ball('Ear stud', (side*43.5,-5.35,116.8), (1.25,1.63,1.58), oxide, 'head', 10)
            ball('Ear stud face', (side*44.5,-5.2,116.7), (.8,1.06,.98), pewter, 'head', 10)

        def aperture(t, v, offset=0):
            px = side*(16.3+9.55*t)
            height = 102.6-.95*t+.25*side
            height += (1-t*t)**.75*(2.83*v-.36)
            depth = .45+3.66*(1-t*t)*(1-v*v)+offset
            return face(px, height, depth)

        locations = np.array([[aperture(t,v) for t in profiles] for v in cross])
        eyeball = net('Moist eye aperture', locations, eye, 'head', wrap=False)
        eyeball['surfaceProfile'] = 'eye'
        pupil_x = side*16.3+.22
        pupil_y = 102.28+.25*side
        dx, dy = locations[..., 0]-pupil_x, locations[..., 2]-pupil_y
        rad = np.hypot(dx, dy)
        iris_angle = np.arctan2(dy, dx)
        base = np.tile(np.array([.45,.37,.31]), (*rad.shape,1))
        base *= (.79+.21*(1-np.abs(profiles)**2))[None, :, None]
        iris = (.84+.18*np.cos(21*iris_angle+rad)+.12*np.sin(33*iris_angle-rad))
        mask = np.clip((3.49-rad)*6,0,1)
        pigment = np.array([.13,.076,.035])*iris[...,None]
        pigment *= np.clip((3.6-rad)*1.92, .28, 1)[...,None]
        pigment *= (1-.89*np.clip((1.56-rad)*8,0,1))[...,None]
        base = base*(1-mask[...,None])+pigment*mask[...,None]
        catch = np.exp(-((dx+.88)/.29)**2-((dy+1.05)/.31)**2)
        base += catch[...,None]*[.54,.49,.42]
        paint(eyeball,base,300,170 if side<0 else 210,wrap=False)
        for upper in (-1, 1):
            t = np.linspace(-1,1,55)
            path = np.array([aperture(t_,upper,-.04) for t_ in t])
            thickness = .10+(.75 if upper<0 else .54)*np.sqrt(1-t*t)
            tube('Eyelid roll', path, thickness, warm, 'head', 9)
            if upper < 0:
                tube('Kohl lash', path+[0,.34,.4], thickness*.72, lid, 'head', 7)
        t = np.linspace(0,1,36)
        ridge = np.array([face(side*(6.25+22.3*u),96.3-3.3*np.sin(u*2.8)-.58*u,.38) for u in t])
        tube('Brow ridge', ridge, 1.13-.7*t, brow, 'head', 8)
        for n in range(35):
            u = (n+.5)/35
            xx = side*(6.5+21.6*u)
            yy = 96.9-3.3*np.sin(u*2.8)-.58*u+rng.uniform(-.65,.55)
            wisps = guide([face(xx,yy,.15),face(xx+side*1.1,yy-.86,.48),
                           face(xx+side*2.8,yy-.66+.45*u,.23)], 5)
            tube('Individual brow hair', wisps, np.linspace(.18,.05,5), brow, 'head', 5)

    ts = np.linspace(-1, 1, 59)
    slit = np.array([face(t*12.5,135+.48*t*t+.35*t+.42*np.exp(-((abs(t)*12.5-4.1)/3.2)**2),.07)
                     for t in ts])
    tube('Closed lip line', slit, .045+.18*(1-ts*ts)**.8, burgundy, 'head', 8)
    hair()


def hair():
    palette = [
        material('Ash | almost black roots', '221619', .87, finish=126),
        material('Ash | black cherry', '420f19', .68, finish=126),
        material('Ash | oxblood', '58121a', .64, finish=126),
        material('Ash | garnet', '741823', .63, finish=126),
        material('Ash | scarlet', '91222b', .59, finish=126),
        material('Ash | red strands', '9a303a', .62, finish=126),
    ]
    rng = np.random.default_rng(6976)
    longitude = np.arange(145)[None,:]*TAU/145
    t = np.linspace(0, 1, 48)[:, None]
    edge = 83+61*((1-np.cos(longitude))/2)**.87-12*np.exp(-((longitude-1.38)/.49)**2)
    yy = 45.6+(edge-45.6)*t
    width, core, radius = np.moveaxis(spline(SKULL, yy),-1,0)
    shallow = .81+.35*np.cos(41*longitude+12*t)
    crown = yy-11.5*np.exp(-((yy-55)/13)**2)*np.sin(t*np.pi)**.68
    points = np.stack([(width+shallow)*np.sin(longitude),core+(radius+shallow)*np.cos(longitude),crown], axis=-1)
    cap = net('Dark close-cut scalp',points,palette[0],'head',caps=False)
    cap['surfaceProfile'] = 'hair'
    pigment = .83+.23*np.cos(longitude*68+12*t)+rng.normal(0,.13,points.shape[:2])
    auburn = np.array(palette[1].diffuse_color[:3])*.34+np.array(palette[0].diffuse_color[:3])*.66
    paint(cap,pigment[...,None]*auburn,394,170)

    def lock(points, radius, pigment, number, strands=5):
        points = np.array(points,dtype=float)
        x,d,y = points[0]
        w,mid,r = spline(SKULL,y)
        ray = np.hypot(x/(w+.9),(d-mid)/(r+.9))
        inset = min(1, .824/ray) if ray > 0 else 1
        points[0,:2] = x*inset, mid+(d-mid)*inset
        path = guide(points, 24)
        side, up = frame(path)
        phase = np.linspace(0,1,len(path))
        breadth = radius*np.interp(phase,[0,.12,.38,.65,.80,1],[.012,.63,.94,.62,.34,.006])
        arc = np.arange(10)*TAU/10
        grid = path[:,None]+breadth[:,None,None]*(side[:,None]*np.cos(arc)[None,:,None]
                                                    +.55*up[:,None]*np.sin(arc)[None,:,None])
        blade = net('Tapered scarlet lock',grid,palette[pigment],'head',caps=False)
        blade['surfaceProfile'] = 'hair'
        # The fan of fine fibers stays inside the silhouette until its last third.
        for i in range(strands):
            angle = TAU*(i+.35)/strands+rng.uniform(-.14,.14)
            waving = angle+.13*np.sin(phase*4.5+number)
            relief = breadth*(1.01+.045*np.sin(phase*3.7+angle))
            p = path+relief[:,None]*(side*np.cos(waving)[:,None]+up*.55*np.sin(waving)[:,None])
            p[-6:] += phase[-6:,None]**5*rng.uniform(-1.6,1.6,3)
            m = palette[np.clip(pigment+(1 if i%3 != 0 else -1),0,5)]
            tube('Scarlet fiber',p[::2],rng.uniform(.18,.44)*(1-.92*phase[::2])+.05,m,'head',5)

    # Chopped lower layers radiate behind the ears and gather into a pointed nape.
    for i in range(65):
        a = rng.uniform(1.93,5.75)
        h = rng.uniform(64,105)
        w,c,r = spline(SKULL,h)
        root = np.array([(w+1.9)*np.sin(a), c+(r+1.8)*np.cos(a),h])
        outward = np.array([np.sin(a),np.cos(a),0])
        turn = np.array([np.cos(a),-np.sin(a),0])
        reach = rng.uniform(8,26)
        drop = rng.uniform(22,43)
        points = [root,root+5*outward+2*turn+[0,0,drop*.22],
                  root+.78*reach*outward+5*turn+[0,0,drop*.63],
                  root+reach*outward+rng.uniform(6,15)*turn+[0,0,drop]]
        lock(points,rng.uniform(2.9,6.8),rng.integers(0,3),i,4)

    # Root direction curls from the right part across the crown and into the fringe.
    for i in range(49):
        t = i/48
        root = np.array([23-17*t+rng.uniform(-4,4), 23-50*t+rng.uniform(-6,5), 65-15*t])
        h = 36-13*np.sin(t*2.06)+rng.uniform(-4,6)
        apex = np.array([5-20*t, 42-41*t, h])
        q = np.array([-30-rng.uniform(2,15), 42-46*t, 57-15*t+rng.uniform(-8,8)])
        tip = np.array([-67-rng.uniform(-11,12), 52-82*t+rng.uniform(-6,14), 89-38*t+rng.uniform(-9,16)])
        lock([root,apex,q,tip],rng.uniform(3.6,6.4),rng.integers(2,5),i+70,6)

    for i in range(20):
        t = i/19
        root = np.array([14-14*t,34+6*t,58+12*t])+rng.uniform(-3.5,3.5,3)
        arch = np.array([-9-17*t,49+6*t,54+12*t])+rng.uniform(-2.4,2.4,3)
        kink = np.array([-26-12*t,56+4*t,77+15*t])+rng.uniform(-2,2,3)
        tip = np.array([-38-19*t,57-7*t,134-24*t])+rng.uniform(-8,7,3)
        lock([root,arch,kink,tip],rng.uniform(2.8,5.6),rng.integers(2,5),130+i,6)

    for i in range(18):
        t = i/17
        root = np.array([13-20*t,23-36*t,62-4*t])
        wave = np.array([-5-15*t,37-34*t,42-4*t])+rng.uniform(-1.2,1.2,3)
        body = np.array([-27-11*t,44-32*t,53-7*t])+rng.uniform(-1.4,1.4,3)
        tip = np.array([-38-12*t,46-37*t,77-17*t])+rng.uniform(-2.5,2.5,3)
        lock([root,wave,body,tip],rng.uniform(2.1,4.0),rng.integers(1,4),148+i,4)

    for i in range(27):
        t=i/26
        root=np.array([20+13*t,21-4*t,80-16*t])+rng.uniform(-1.35,1.35,3)
        wave=np.array([20+15*t,35-8*t,65-12*t])+rng.uniform(-1.3,1.3,3)
        body=np.array([10+30*t,43-24*t,56-6*t])+rng.uniform(-1.3,1.3,3)
        tip=np.array([5+34*t,43-33*t,53-6*t])+rng.uniform(-1,1,3)
        lock([root,wave,body,tip],rng.uniform(1.1,2.25),rng.integers(1,4),204+i,3)

    # The open temple has a tight undercut under the longer wind-swept top.
    for i in range(180):
        a = rng.uniform(-.34,1.91)
        stop = 83+61*((1-np.cos(a))/2)**.87-12*np.exp(-((a-1.38)/.49)**2)
        heights = np.linspace(stop-rng.uniform(10,30),stop+rng.uniform(-1.8,2.2),9)
        t = np.linspace(0,1,len(heights))
        angles = a+.24*t-.09*np.sin(t*np.pi)
        w,d,r = np.moveaxis(spline(SKULL,heights),-1,0)
        swell = .77+.74*np.sin(t*np.pi)
        path = np.c_[(w+swell)*np.sin(angles),d+(r+swell)*np.cos(angles),heights]
        tube('Temple taper hairs',path,rng.uniform(.26,.72)*(1-.91*t),palette[i%3],
             'head',5)

    # Escaping upper and rear wisps turn different ways, with a visible undercut on the open side.
    for i in range(38):
        a = rng.uniform(-.19,4.72)
        root = np.array([23*np.sin(a),-11+26*np.cos(a),57+rng.uniform(-4,16)])
        outward = np.array([np.sin(a), np.cos(a),0])
        tangent = np.array([np.cos(a),-np.sin(a),0])
        lift = rng.uniform(12,31)
        tip = root+rng.uniform(26,48)*outward+rng.uniform(8,18)*tangent+[0,0,rng.uniform(-lift,12)]
        elbow = root+14*outward+3*tangent+[0,0,-lift*.5]
        mid = root+27*outward+6*tangent+[0,0,-lift*.73]
        lock([root,elbow,mid,tip],rng.uniform(2.2,4.6),rng.integers(1,4),155+i,5)

    lock([(8,-13,53),(0,-15,33),(-7,-15,22),(-19,-15,16)],3.5,3,172)
