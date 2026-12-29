"""Furrowed portrait, two dry-paint tears and the bound double beard."""

from math import pi

import numpy as np

from mesh import TAU, ball, frame, guide, material, net, paint, shell, spline, surface, tube


def bump(mat, scale, depth, strength, stretch=(1, 1, 1)):
    tree = mat.node_tree
    coord = tree.nodes.new('ShaderNodeTexCoord')
    axis = tree.nodes.new('ShaderNodeVectorMath')
    axis.operation = 'MULTIPLY'
    axis.inputs[1].default_value = stretch
    texture = tree.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value = scale
    texture.inputs['Detail'].default_value = 2.3
    relief = tree.nodes.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value = strength
    relief.inputs['Distance'].default_value = depth
    tree.links.new(coord.outputs['Object'], axis.inputs[0])
    tree.links.new(axis.outputs[0], texture.inputs['Vector'])
    tree.links.new(texture.outputs['Fac'], relief.inputs['Height'])
    tree.links.new(relief.outputs[0], tree.nodes.get('Principled BSDF').inputs['Normal'])


def strands(name, bundle, mat, part='head', sides=4):
    """Join separately styled strands into one object for grooming and skinning."""
    points, faces = [], []
    angle = np.arange(sides)*TAU/sides
    for path, radius in bundle:
        u, v = frame(path)
        wind = u[:, None]*np.sin(angle)[None, :, None]+v[:, None]*np.cos(angle)[None, :, None]
        vertices = path[:, None]+radius[:, None, None]*wind
        base = len(points)
        points.extend(vertices.reshape(-1, 3))
        for i in range(len(path)-1):
            for j in range(sides):
                a, b = base+i*sides+j, base+i*sides+(j+1)%sides
                faces.append((a, b, b+sides, a+sides))
    return surface(name, points, faces, mat, part)


def head(skin, brass):
    inner = material('Dirge | warm shadows and inner ear', '64392e', .72)
    rim = material('Dirge | warm eyelids', '885342', .68)
    mouth = material('Dirge | dry lower lip', '855342', .65)
    dark = material('Dirge | nasal and lip creases', '36231e', .61)
    white = material('Dirge | warm sclera', '817064', .5, coat=.055)
    iris = material('Dirge | umber iris', '654633', .35, coat=.15)
    pupil = material('Dirge | deep pupil', '231717', .25, coat=.16)
    catch = material('Dirge | catchlight', 'f7e9cc', .32)
    brow = material('Dirge | brow and stubble', '312622', .76)
    rng = np.random.default_rng(6122)
    h = np.linspace(16.9, 127, 240)[:, None]
    angle = np.arange(384)[None, :]*TAU/384
    landmarks = [
        (16.9, .2, -10, .4), (19, 11.7, -10, 17), (23, 19.7, -10, 24.4),
        (31, 26.3, -10, 31.2), (43, 30.1, -9, 35.7), (54, 30.4, -7.6, 36.2),
        (64, 31, -5.1, 36.5), (75, 30.1, -4, 36.2), (87, 27.7, -1, 35.4),
        (100, 23.7, 3, 32.8), (110, 18.4, 5, 29.8), (120, 13, 1, 23.8), (127, .2, -4, 6),
    ]
    width, center, radius = np.moveaxis(spline(landmarks, h), -1, 0)
    x, y = width*np.sin(angle), h+0*angle
    d = center+radius*np.cos(angle)
    front = np.maximum(0, np.cos(angle))**.72
    u = np.abs(x)

    def ridge(px, py, dx, dy):
        return front*np.exp(-((u-px)/dx)**2-((y-py)/dy)**2)

    d += 5.1*ridge(15.7, 46.9, 11.4, 3.7)-2.8*ridge(15.7, 55.2, 9, 4.3)
    d += 4.9*ridge(23, 64.5, 9.1, 6.1)+3.3*ridge(24, 82, 8.3, 9.1)
    d += 7.9*ridge(0, 51, 5.5, 10.3)+11.3*ridge(0, 61.2, 5.3, 10.1)
    d += 11.8*ridge(0, 67.4, 7.88, 4.51)+7.3*ridge(7, 70.6, 3.3, 3.5)
    d += 2.6*ridge(0, 74.5, 4, 3.1)+4.2*ridge(0, 94, 12, 5.3)
    lip = y-(82.8+.015*(u-1.8)**2+.26*np.exp(-(u/2.7)**2))
    muzzle = front*np.exp(-(u/15.2)**6)
    d += muzzle*(1.5*np.exp(-((lip+1.8)/1.12)**2)+2.71*np.exp(-((lip-2.1)/1.55)**2)
                 -1.9*np.exp(-(lip/.5)**2))
    cheek_fold = (u-8.6)-(y-70)*.51
    folds = np.exp(-(cheek_fold/.94)**2)*ridge(13, 77, 9.2, 9)
    for i in range(3):
        trace = y-(35.9+i*3.1+.009*x*x+.42*np.sin(.68*x+i))
        folds += .64*np.exp(-(trace/.56)**2)*ridge(0, 39, 22, 7)
        dart = y-(53.8+(.14*i-.19)*(u-21)+i*1.1)
        folds += .31*np.exp(-(dart/.47)**2)*ridge(25, 56.7, 6, 7)
    d -= .79*folds
    d -= .92*np.exp(-((u-4.1-.062*(y-39))/.91)**2)*ridge(4, 42, 5, 8)
    d += .085*np.sin(4.40*x+2.34*y)*np.cos(2.47*y-2.1*x)

    portrait = net('Portrait', np.stack([x, d, y], -1), skin, 'head')
    middle = (1-.16*ridge(15.2, 54.4, 9.25, 4.5)-.15*folds-.09*ridge(24.5, 74, 8.1, 9))
    freckles = (rng.random(x.shape)>.939)*rng.uniform(.026, .22, x.shape)
    mottling = .09*np.sin(.62*x+.25*y)*np.cos(.17*x-.43*y)+rng.normal(0,.041,x.shape)-freckles
    color = (middle+mottling)[..., None]*np.array(skin.diffuse_color[:3])
    color += ridge(18.2, 62, 8, 9)[..., None]*[.032, -.007, -.003]
    brow_pigment=np.exp(-((y-(47.5+.017*(u-17)**2))/.78)**2)*ridge(16,48,10,3)
    color *= 1-.5*brow_pigment[...,None]
    top_line = 8.2+.115*(y-25)+.32*np.sin(y*.75)
    lower_line = 15.8+.063*(y-57)+.56*np.cos(y*.42)
    fleck = .8+.15*rng.random(x.shape)+.12*np.sin(y*2.25+x*3)
    top = np.clip((2.2-np.abs(u-top_line)+(fleck-.91)*1.9)*1.74, 0, 1)
    top *= np.clip((y-24)/3.5,0,1)*np.clip((49.8-y)/3.4,0,1)
    lower = np.clip((1.95-np.abs(u-lower_line)+(fleck-.91)*2.1)*1.61, 0, 1)
    lower *= np.clip((y-55.7)/2.5,0,1)*np.clip((78+3*(x>0)-y)/9.1,0,1)
    plaster = (top+lower)*front**1.75*fleck
    color = color*(1-plaster[...,None])+plaster[...,None]*[.81,.64,.48]
    paint(portrait, color, 15, 230)

    front_x = np.concatenate([x[:, -94:], x[:, :95]], axis=1)
    front_d = np.concatenate([d[:, -94:], d[:, :95]], axis=1)

    def point(px, py, lift=0):
        row = np.clip((py-16.9)*239/(127-16.9),0,238.999)
        i = int(row)
        t = row-i
        deps = (np.interp(px, front_x[j], front_d[j]) for j in (i, i+1))
        a, b = deps
        return px, (1-t)*a+t*b+lift, py

    for side in (-1, 1):
        ear = (side*30.4,-.2,73.2+side*.4)
        ball('Ear', ear, (6.3,8.6,12.5), skin, 'head')
        ball('Concha', (side*33.9,5.7,74.7), (3.9,2.4,6.2), inner, 'head')
        tube('Ear outer helix',guide([(side*29,4.6,61.2),(side*34,5,64.2),(side*36.1,5.6,71.4),
                                    (side*35.2,5.9,78.9),(side*32,7,84.8),(side*29.1,8,82.1)]),
             1.33,skin,'head',8)
        tube('Ear antihelix',guide([(side*30.4,7.7,68.1),(side*33.2,7.95,72.3),(side*32.2,8.1,77.6),
                                  (side*29.7,9.4,79.4)]),.78,rim,'head',7)
        hoop = np.linspace(0, TAU, 36, endpoint=False)
        band = np.stack([side*(34.8+.94*np.cos(hoop)), 5.1+4.08*np.cos(hoop), 85+5.4*np.sin(hoop)],-1)
        tube('Hammered gold ear hoop',band,1.01,brass,'head',8,closed=True)

        x0, y0 = side*15.4, 54.65+side*.12
        t = np.linspace(-1,1,42)
        xline = x0+side*7.42*t
        depth = point(x0,y0)[1]
        arch = np.maximum(0,1-t*t)**.87
        upper = y0+.52*t-2.51*arch
        lower = y0+.52*t+1.98*arch
        depths = np.array([point(xi,y0)[1] for xi in xline])
        depthline = depths+2.33*arch
        eye = np.stack([xline,depthline,(upper+lower)*.5],-1)
        blend = np.linspace(0,1,13)[:,None]
        lid_opening = np.broadcast_to(eye[None],(len(blend),*eye.shape)).copy()
        lid_opening[:,:,2] = upper+blend*(lower-upper)
        lid_opening[:,:,1] += .76*np.sin(pi*blend)*arch
        net('Sclera',lid_opening,white,'head',wrap=False)
        ix = x0+.31
        center_depth = depth+3.18
        ball('Iris', (ix,center_depth,y0-.12),(2.65,.42,2.13),iris,'head',24)
        ball('Pupil', (ix,center_depth+.4,y0-.13),(1.19,.22,1.23),pupil,'head',18)
        ball('Catchlight', (ix-.52,center_depth+.63,y0-.72),(.4,.15,.33),catch,'head',12)
        for name, boundary, material_ in [('Upper eyelid',upper,rim),('Lower eyelid',lower,rim)]:
            tube(name,np.stack([xline,depthline+.01,boundary],-1),.28+.28*arch,material_,'head',8)
        tube('Upper lash',np.stack([xline,depthline+.24,upper+.15],-1),.17+.09*arch,dark,'head',6)
        hairs = []
        for i in range(54):
            q = rng.uniform(6,25.2)
            yb = 47.5+.017*(q-17)**2+rng.uniform(-.9,.94)
            path = guide([point(side*q,yb,.69),point(side*(q+.94),yb-1.09,1),
                          point(side*(q+2.1),yb-1.29,.45)],8)
            hairs.append((path, np.linspace(.113,.024,len(path))))
        strands('Brow hairs',hairs,brow)
        nose = np.asarray(point(side*6.25,71.35,.44))
        ball('Nostril', nose, (2.31,.68,1.02), dark, 'head', 20)
        tube('Nasal wing crease',guide([point(side*9.1,68,.27),point(side*9.42,70,.33),
                                       point(side*8.2,72.4,.34)],20),.35,inner,'head',7)

    mouth_curve = [(q, 82.8+.015*(abs(q)-1.8)**2+.26*np.exp(-(q/2.7)**2)) for q in np.linspace(-13,13,45)]
    tube('Lower lip',np.array([point(q, m+1.5,.2) for q,m in mouth_curve]),.59,mouth,'head',8)
    tube('Closed mouth',np.array([point(q,m,.45) for q,m in mouth_curve]),.36,dark,'head',7)
    shell('Neck under beard',[(88,0,-3,25,30),(105,0,-5,26,34),(132,0,-3,35,42),
                             (154,0,0,43,48)],skin,'neck',.89,1.9,sides=60)
    return point


def beard(brass, dark_brass, point):
    palette = [material('Dirge | beard charcoal', '312925', .75),
               material('Dirge | beard smoke', '584b40', .72),
               material('Dirge | beard ash', '8a8071', .69),
               material('Dirge | beard silver', 'b2a691', .71),
               material('Dirge | beard pale tips', 'c2b6a0', .74)]
    for mat in palette:
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value = .26
    rng = np.random.default_rng(881)
    landmarks=[(81,18,25,10),(89,25,27,13),(101,29,32,15),(114,30,39,14),
               (131,27,47,13),(145,24,50,12),(159,20,55,9),(170,14,58,5),(179,1,58,.7)]
    h=np.linspace(81,160,124)[:,None]
    a=np.arange(208)[None,:]*TAU/208
    w,c,r=np.moveaxis(spline(landmarks,h),-1,0)
    f=.53*np.sin(51*a-h*.1)+.47*np.sin(25*a+.032*h)+.35*np.cos(73*a+.019*h)
    tail=np.clip((h-142)/18,0,1)
    x=(w+f)*np.sin(a)*(1-.78*tail**2)
    d=c+((r+f)*(1-.94*tail**2)-4.3)*np.cos(a)
    y=h+np.exp(-((h-81)/19)**2)*(9.7*np.maximum(0,np.cos(a))**4-5.5*np.sin(a)**4)
    root=net('Beard root mass',np.stack([x,d,y],-1),palette[0],'head')
    grey=(.31+.23*np.sin(44*a+.1*h)+.16*np.cos(111*a-.075*h)+.17*np.cos(23*a+.072*h))
    grey+=.26*np.exp(-((y-125)/33)**2)*np.sin(a*21+.025*h)**2
    colors=np.asarray(palette[0].diffuse_color[:3])+np.maximum(0,grey)[...,None]*[.10,.078,.057]
    paint(root,colors,691,511)
    strands_by_color = [[] for _ in palette]
    for side in (-1, 1):
        # Rooted sideburns trail along the jaw and blend into the two lighter braids.
        for i in range(510):
            start_x = rng.uniform(3, 29.9)
            start_h = rng.uniform(77, 106)+(30-start_x)*.39
            end_h = rng.uniform(121, 179)+4*(i%4==0)
            t = np.linspace(0,1,23)
            rate = rng.uniform(2.5,5.2)
            phase = rng.uniform(0,TAU)
            end_x = side*(start_x*.58+rng.uniform(2.2,7.4))
            d0 = point(side*min(start_x,26.8),start_h)[1]+rng.uniform(-.8,5.2)
            d1 = rng.uniform(57,68)+.073*(end_h-137)
            xx = (1-t)*side*start_x+t*end_x+np.sin(TAU*rate*t+phase)*np.sin(pi*t)*rng.uniform(.55,1.75)
            yy = start_h+(end_h-start_h)*t
            dd = d0*(1-t)+t*d1+np.sin(pi*t)*rng.uniform(3,14)+1.38*np.sin(19*t+phase)*np.sin(pi*t)
            fw,fc,fr=np.moveaxis(spline(landmarks,np.clip(yy,81,179)),-1,0)
            exposed=fc+fr*np.sqrt(np.maximum(0,1-(xx/fw)**2))
            dd=np.maximum(dd,exposed+np.sin(pi*t)**.65*rng.uniform(.3,3.4))
            color = rng.choice(len(palette),p=(.4,.32,.21,.063,.007))
            radius = rng.uniform(.12,.37)*(1-t*.92)
            strands_by_color[color].append((np.c_[xx,dd,yy],radius))
        # The two upper lip wings interleave with the cheek hair.
        for i in range(122):
            q = rng.uniform(.5,15)
            y = rng.uniform(74.4,79.4)
            start = point(side*q,y,rng.uniform(.51,1.7))
            length = rng.uniform(3.8,8.4)+q*.53
            path = guide([start, (side*(q+2.5),start[1]+2.3,y+2.1),
                          (side*(q+length*.63),start[1]+5,y+length)],14)
            col = rng.choice(4,p=(.75,.21,.037,.003))
            strands_by_color[col].append((path,np.linspace(.27,.045,len(path))))

        # Braids follow three plaited bundles and funnel into metal cuffs. Long
        # outer wisps bridge the dark root to the grey lengths behind the rings.
        def braid_axis(t):
            return np.stack([side*(11.4+4.6*np.sin(pi*t*.74)+.89*np.sin(8.5*t)),
                             56.5+14.6*t+3.35*np.sin(pi*t), 102.5+85*t], -1)

        def braid(t, n):
            amount = 8.6*(1-.54*t)*(1-.3*np.maximum(0,(t-.76)/.24))
            phase = TAU*3.48*t+n*TAU/3
            return braid_axis(t)+np.stack([.56*amount*np.sin(phase),.49*amount*np.cos(phase),0*t],-1)

        t = np.linspace(0,1,97)
        for n in range(3):
            path = braid(t,n)
            tube('Beard plait foundation',path,3.83*(1-.54*t),palette[1], 'head',11,15)
            for i in range(150):
                start, stop = rng.uniform(0,.27), rng.uniform(.81,1)
                keep = np.linspace(start,stop,56)
                p = braid(keep,n)
                a = rng.uniform(0,TAU)+rng.uniform(-.89,.89)*keep
                spread = rng.uniform(.7,1.13)*5.6*(1-.54*keep)
                p[:,0] += spread*np.cos(a)+.43*np.sin(46*keep+a)
                p[:,1] += spread*np.sin(a)+.41*np.cos(61*keep+a)
                col = rng.choice(5,p=(.05,.17,.34,.34,.1))
                strands_by_color[col].append((p,np.linspace(.29,.10,len(p))))
        center = braid_axis(np.asarray(1.0))
        for j in (0,2.6,8.4,11):
            a = np.linspace(0, TAU, 46, endpoint=False)
            ring = center+[0,0,j-4]+np.stack([6.4*np.sin(a),5.5*np.cos(a),0*a],-1)
            tube('Beard binding rim', ring,.95 if j in (0,11) else .56,brass,'head',8,closed=True)
        shell('Beard binding', [(center[2]-4,center[0],center[1],5.7,5.1),
                               (center[2]+7,center[0],center[1],5.7,5.1)],
              dark_brass,'head',sides=38)
        for j in range(108):
            a = rng.uniform(0,TAU)
            reach = rng.uniform(12,20)
            t = np.linspace(0,1,23)
            r = rng.uniform(1.22,5.8)*(.66+.69*np.sin(pi*t*.8))*(1-.78*t**3)
            path = center+np.c_[r*np.sin(a+t*.9)+side*t*.95,r*np.cos(a+t*.9)-t*3.1,5+reach*t]
            col = rng.choice(5,p=(.02,.14,.37,.34,.13))
            strands_by_color[col].append((path,np.linspace(.25,.045,len(path))))
    for i, bundle in enumerate(strands_by_color):
        # Share the same groom design between studio and game. Keep the
        # distributed primary fibres in game, with the finer fill in Blender.
        primary, fill = [], []
        for strand, (path, radius) in enumerate(bundle):
            if strand%5 in (0,2):
                primary.append((path,radius*1.08))
            else:
                fill.append((path,radius))
        strands('Beard groom '+str(i+1),primary,palette[i],sides=4)
        strands('Beard studio fill '+str(i+1),fill,palette[i],sides=4)['studioOnly'] = True


def build(skin):
    brass = material('Dirge | hammered yellow brass', 'b89153', .46, .74)
    patina = material('Dirge | binding patina', '715038', .59, .53)
    bump(skin, 850, .00025, .29, (1,1,1.3))
    point = head(skin, brass)
    beard(brass, patina, point)
