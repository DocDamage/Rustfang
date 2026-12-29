"""Nico's rounded portrait, salt-and-pepper beard, and woven Panama."""

from math import cos, pi, sin

import bpy
import numpy as np

from mesh import TAU, ball, guide, material, net, paint, spline, tube


HEAD = [(39, 14, -8, 25), (46, 32, -8, 38), (54, 38, -7, 41),
        (66, 38, -6, 42), (75, 37.5, -5, 41), (84, 38.5, -3, 40),
        (96, 39, -1, 39), (107, 37, 1, 40), (117, 33, 5, 39),
        (126, 27, 10, 36), (133, 21, 17, 30), (137, 11, 26, 20), (138, 2, 30, 13)]


def bump(mat, scale, depth, strength=.25, stretch=(1, 1, 1)):
    tree = mat.node_tree
    coordinates = tree.nodes.new('ShaderNodeTexCoord')
    mapping = tree.nodes.new('ShaderNodeVectorMath')
    mapping.operation = 'MULTIPLY'
    mapping.inputs[1].default_value = stretch
    noise = tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 2.4
    relief = tree.nodes.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value = strength
    relief.inputs['Distance'].default_value = depth
    tree.links.new(coordinates.outputs['Object'], mapping.inputs[0])
    tree.links.new(mapping.outputs[0], noise.inputs['Vector'])
    tree.links.new(noise.outputs['Fac'], relief.inputs['Height'])
    tree.links.new(relief.outputs[0], tree.nodes.get('Principled BSDF').inputs['Normal'])


def build(skin):
    bark = material('Nico | warm skin folds', '8b5540', .68)
    flush = material('Nico | lid pigment', 'a3634b', .62)
    lips = material('Nico | lower lip', 'a16655', .61)
    shadow = material('Nico | lash and nostril', '442b25', .54)
    white = material('Nico | sclera', 'ac9988', .46, coat=.048)
    iris = material('Nico | brown iris', '554036', .37, coat=.12)
    pupil = material('Nico | pupil', '221814', .36, coat=.14)
    shine = material('Nico | catchlight', 'f9e7c1', .41)
    hair = material('Nico | dark curling hair', '2f2621', .63)
    brown = material('Nico | dark brown hair', '453730', .64)
    roots = material('Nico | pepper beard foundation', '53463e', .78)
    grey = material('Nico | ash whiskers', '82786c', .75)
    pewter = material('Nico | pewter moustache and beard', '67594c', .76)
    silver = material('Nico | grey beard highlights', 'aa9e8e', .76)
    teeth = material('Nico | warm ivory tooth enamel', 'ab8a78', .57)
    for mat in (hair, brown, roots, grey, pewter, silver):
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value = .24
    bump(skin, 595, .00022, .25, (1, 1, 1.13))

    h = np.linspace(39, 138, 236)[:, None]
    a = np.arange(320)[None, :]*TAU/320
    width, center, radius = np.moveaxis(spline(HEAD, h), -1, 0)
    x, y = width*np.sin(a), h+0*a
    d = center+radius*np.cos(a)
    front = np.maximum(0, np.cos(a))**.72
    u = abs(x)
    rng = np.random.default_rng(2146)

    def region(at_x, at_y, width_x, width_y):
        return front*np.exp(-((u-at_x)/width_x)**2-((y-at_y)/width_y)**2)

    # Brow boss, narrowing eye sockets, broad malar pads and the forward set bridge.
    d += 4.3*region(15.3, 65.9, 10.2, 4.6)-3.17*region(16, 75.2, 10.8, 4.4)
    d += 6.4*region(22.5, 83.4, 11.8, 7.8)+3.5*region(23, 97, 14, 9)
    d += 7.9*region(0, 69.5, 6.6, 13)+11.6*region(0, 78.1, 4.95, 9.4)
    d += 12.4*region(0, 88.4, 7.5, 4.62)+8.4*region(7.2, 91.9, 4.93, 3.65)
    d += 2.4*region(0, 96, 3.4, 4)-1.1*region(0, 99.4, 1.7, 2.55)
    d += 7.4*region(0, 123.6, 15, 9)-1.6*region(0, 114.5, 10.5, 2.9)
    mouth_y = 106.5 - .0106*u*u + .24*np.exp(-(u/2.6)**2)
    line = y-mouth_y
    edge = front*np.exp(-(u/18.8)**6)
    d += edge*(1.9*np.exp(-((line+1.7)/1.55)**2)+2.5*np.exp(-((line-2.4)/1.95)**2)
               -2.23*np.exp(-(line/.6)**2))
    fold = u-(8.8+.58*(y-91))
    smile = front*np.exp(-((y-102)/13)**4)
    d -= 1.64*np.exp(-(fold/1.32)**2)*smile
    d += .87*np.exp(-((fold-2)/1.9)**2)*smile
    lid_folds = np.zeros_like(x)
    for i, height in enumerate((70.7, 79, 81.9)):
        trace = y-(height+((u-15.4)/9.2)**2*(-2.05 if i else 2.23))
        lid_folds += np.exp(-(trace/.69)**2)*region(18, height, 8.4, 6.5)*(.4 if i==2 else .73)
    for j in range(3):
        trace = y-(75.3+(j-1.2)*(u-23)*.35)
        lid_folds += .37*np.exp(-(trace/.56)**2)*region(26.8, 75.2, 4.4, 6.7)
    d -= .58*lid_folds
    for j in range(3):
        crease = y-(56+2.7*j+.014*u*u+.26*np.cos(x*.48+j))
        d -= .42*np.exp(-(crease/.49)**2)*np.exp(-(u/(23-j))**4)*front
    d += .11*np.sin(4.92*x+1.51*y)*np.sin(2.7*y)*front

    obj = net('Portrait', np.stack([x, d, y], -1), skin, 'head')
    shadowed = (1-.12*region(14.8, 75.8, 10.5, 4.4)-.076*region(19, 80.4, 11, 2.64)-.107*lid_folds
                -.105*smile*np.exp(-(fold/1.27)**2)-.21*edge*np.exp(-(line/.64)**2))
    noise = (.06*np.sin(x*.61+y*.31)*np.cos(x*.37-y*.21)+.028*np.sin(y*1.59+x*1.23)
             +rng.normal(0, .035, x.shape))*front
    pores = (rng.random(x.shape)>.936)*rng.uniform(.021, .14, x.shape)*front
    tint = np.asarray(skin.diffuse_color[:3])*(shadowed+noise-pores)[..., None]
    tint += region(21, 86, 9.3, 7.7)[..., None]*[.043, -.012, -.008]
    tint += region(0, 88.6, 7.7, 5.4)[..., None]*[.036, -.009, -.006]
    paint(obj, tint, 14, 122)

    lookup_x = np.concatenate([x[:, -80:], x[:, :81]], axis=1)
    lookup_d = np.concatenate([d[:, -80:], d[:, :81]], axis=1)

    def point(px, py, lift=0):
        row = np.clip((py-39)*235/99, 0, 234.999)
        i = int(row)
        f = row-i
        depth = np.interp(px, lookup_x[i], lookup_d[i])*(1-f)+np.interp(px, lookup_x[i+1], lookup_d[i+1])*f
        return (px, depth+lift, py)

    for s in (-1, 1):
        ball('Ear', (s*38, -1, 98), (7.5, 10.1, 15.6), skin, 'head', 28)
        ball('Concha', (s*41, 6.4, 99.5), (4.46, 3.3, 8.1), bark, 'head', 18)
        tube('Helix', guide([(s*37.1, 5, 84.1), (s*43.4, 4.8, 86.2), (s*44.4, 4.3, 95),
                              (s*42.4, 7.4, 104.3), (s*38.4, 6.7, 110.3)]), 1.2, skin, 'head', 9)
        tube('Antihelix', guide([(s*38.9, 7.1, 89), (s*41, 7.4, 94), (s*39.8, 8.4, 99),
                                  (s*41.3, 6.5, 104)]), .91, flush, 'head', 8)
        ball('Tragus', (s*37.7, 8.8, 97.6), (2.1, 2.5, 3.1), skin, 'head', 16)
        ball('Nostril', point(s*6.25, 93.1, -.25), (2.45, .86, 1.31), shadow, 'head', 18)

        def eye(t, v, lift=0):
            px = s*(15.6+8.42*t)
            py = 75.1+.08*s+.08*t-(1-t*t)*(2.72*v+.23)
            return point(px, py, .36+1.96*(1-v*v)*(1-t*t)+lift)

        t = np.linspace(-1, 1, 49)
        net('Sclera', np.array([[eye(ti, v) for ti in t] for v in np.linspace(-1, 1, 16)]),
            white, 'head', False)
        for label, mat, radius, lift in [('Iris', iris, 1, .11), ('Pupil', pupil, .54, .22)]:
            grid = [[eye(-.068+r*.375*cos(a0), .081+r*.89*sin(a0), lift)
                     for a0 in np.linspace(0, TAU, 42, endpoint=False)]
                    for r in np.linspace(.009, radius, 10)]
            net(label, np.asarray(grid), mat, 'head', True, False)
        ball('Catchlight', eye(-.18, .4, .44), (.37, .23, .31), shine, 'head', 14)
        for v in (-1, 1):
            path = np.array([eye(ti, v) for ti in t])
            tube('Lid margin', path-[0, .12, 0], .41+.26*(1-t*t), flush if v==1 else skin, 'head', 9)
            if v == 1:
                tube('Lash line', path+[0, .21, .33], .09+.26*(1-t*t), shadow, 'head', 8)
        brow = np.asarray([point(s*(15+10.65*v), 67.1+3.25*v*v+.58*v+.38*s, .85) for v in t])
        tube('Brow roll', brow-[0, .46, 0], .13+1.16*(1-t*t), hair, 'head', 11)
        for i in range(28):
            v = i/27
            bx = s*(5.8+19.5*v)
            by = 67.1+2.77*(2*v-1)**2+.53*s
            path = guide([point(bx, by+1.7, .94), point(bx+s*.56, by-.32, 1.45),
                          point(bx+s*1.71, by-1.83+1.85*v, .96)], 9)
            tube('Brow hair', path, np.linspace(.24, .06, 9), grey if i%9==0 else brown, 'head', 5)
        q = np.linspace(0, 1, 48)
        def smile_line(v):
            x0 = s*v*19.5
            return x0, 106.5-.0106*x0*x0+.24*np.exp(-(x0/2.6)**2)+.11*s*v

        trace = [point(*smile_line(v), .42) for v in q]
        tube('Smile line', trace, .85-.74*q*q, shadow, 'head', 10)
        tooth_line = [(x0, d0+.67, y0-.15) for x0, d0, y0 in trace[3:24]]
        tube('Smile enamel', tooth_line, .35, teeth, 'head', 8)
        ribbon = []
        for w in np.linspace(0, 1, 16):
            ribbon.append([point(x0, y0+.45+w*(3.8-3.5*v**2), .27+1.02*sin(pi*w)*(1-v**2))
                           for v, (x0, y0) in zip(q, [smile_line(v) for v in q])])
        net('Lower lip', np.asarray(ribbon), lips, 'head', False)

    # Beard cap follows the cheeks and wraps the lower jaw. The lip is left exposed.
    phase = np.linspace(-1.67, 1.67, 246)[None, :]
    blend = np.linspace(0, 1, 100)[:, None]
    beard_start = np.interp(abs(phase), [0, .31, .58, .8, 1, 1.36, 1.67],
                            [110.8, 111.3, 109.4, 102.5, 96.4, 88.9, 90.5])
    beard_end = np.interp(abs(phase), [0, .45, .73, 1, 1.29, 1.67],
                          [139, 139.2, 136.8, 132.1, 123.5, 112.4])
    bh = beard_start+(beard_end-beard_start)*blend
    bw, bc, br = np.moveaxis(spline(HEAD, np.minimum(137.9, bh)), -1, 0)
    raise_beard = np.sin(pi*blend)**.66*(2.6+2.2*np.maximum(0, np.cos(phase*1.2)))
    bx = (bw+raise_beard+blend*2.6)*np.sin(phase)
    bd = bc+(br+raise_beard)*np.cos(phase)
    bd += 3.4*np.exp(-(phase/.82)**2)*np.exp(-((bh-125)/10.4)**2)
    grid = np.stack([bx, bd, bh], -1)
    obj = net('Beard foundation', grid, roots, 'head', False)
    mineral = (.27+.25*blend+.16*np.sin(21*phase+17*blend)+.084*np.cos(63*phase+5*blend)
               -.36*np.exp(-(phase/.16)**2-(blend/.23)**2)+rng.normal(0, .1, bx.shape))
    colours = np.asarray(roots.diffuse_color[:3])+(np.asarray(silver.diffuse_color[:3])-
                                                  np.asarray(roots.diffuse_color[:3]))*mineral[..., None]
    paint(obj, colours, 505, 125, False)
    for i in range(460):
        col = rng.integers(8, 238)
        row = rng.integers(2, 83)
        tail = min(98, row+rng.integers(7, 31))
        c2 = int(np.clip(col+rng.integers(-4, 5), 2, 243))
        path = guide([grid[row, col]+[0, .12, 0], grid[(row+tail)//2, (col+c2)//2]+[0, .42, .05],
                      grid[tail, c2]+[.31*sin(i), .17, .31]], 10)
        tube('Beard whisker', path, np.linspace(rng.uniform(.11, .23), .033, 10),
             (pewter, silver, grey, grey, brown)[i%5], 'head', 5)

    for s in (-1, 1):
        q = np.linspace(0, 1, 39)
        def moustache(v, w, extra=0):
            x0 = s*(.05+20.1*v+2.7*w*v)
            y0 = 101.5-2.7*sin(pi*v)+8.1*v**5+.28*s+(w-.5)*(3.3+4.1*sin(pi*v)**.71)
            return point(x0, y0, .28+1.5*sin(pi*w)*(.5+.5*sin(pi*v))+extra)

        grid = np.array([[moustache(v, w) for v in q] for w in np.linspace(0, 1, 18)])
        net('Pepper moustache', grid, roots, 'head', False)
        for i in range(160):
            v = rng.uniform(.035, .93)
            t = rng.uniform(.03, .41)
            begin = moustache(v, t, .1)
            mid = moustache(v+.015, t+.27, .35)
            end = moustache(v+.044, t+.51, .21)
            tube('Moustache whisker', guide([begin, mid, end], 9), np.linspace(.124, .039, 9),
                 (brown, pewter, grey, brown, silver, grey)[i%6], 'head', 5)

    angles = np.arange(153)[None, :]*TAU/153
    lift = np.linspace(0, 1, 61)[:, None]
    hairline = np.interp(abs(np.arctan2(np.sin(angles), np.cos(angles))),
                         [0, .45, .72, 1.04, 1.55, 1.87, 2.26, pi], [58, 59, 65, 79, 97, 110, 124, 125])
    hh = 41+lift*(hairline-41)
    hw, hc, hr = np.moveaxis(spline(HEAD, hh), -1, 0)
    ridge = (2.5+.66*np.sin(32*angles+8*lift)+.62*np.cos(49*angles-3.7*lift))*np.sin(lift*pi/2)
    hair_grid = np.stack([(hw+ridge)*np.sin(angles), hc+(hr+ridge)*np.cos(angles), hh], -1)
    net('Curl foundation', hair_grid, hair, 'head', True, False)
    for i in range(163):
        side_angle = rng.uniform(.95, TAU-.95)
        col = int(side_angle*153/TAU)
        row = rng.integers(19, 61)
        cx, cd, cy = hair_grid[row, col]
        r = rng.uniform(1.6, 4.2)
        t = np.linspace(.1, 4.65, 20)
        side = np.array([cos(side_angle), -sin(side_angle), 0])
        outward = np.array([sin(side_angle), cos(side_angle), 0])
        radius = r*(1-.12*t)
        curl = (np.array([cx, cd, cy])+radius[:, None]*(np.sin(t)[:, None]*side+np.cos(t)[:, None]*[0, 0, 1])
                +r*(.15+.34*np.sin(t*.52))[:, None]*outward)
        tube('Nape curl', curl, np.linspace(r*.45, .18, len(curl)), (hair, hair, brown, hair, brown)[i%5], 'head', 7)

    for item in bpy.context.scene.objects:
        if item.get('part') == 'head':
            for vertex in item.data.vertices:
                vertex.co.x *= 1.105

    neck = [(111, 27, -5, 29), (124, 29, -7, 33), (137, 34, -5, 37), (151, 39, -1, 43),
            (170, 49, 2, 49), (198, 58, 7, 65), (232, 63, 11, 75)]
    h = np.linspace(111, 232, 124)[:, None]
    a = np.arange(126)[None, :]*TAU/126
    w, c, r = np.moveaxis(spline(neck, h), -1, 0)
    nx = w*np.sin(a)
    nd = c+r*np.cos(a)
    tendon = np.maximum(0, np.cos(a))*np.exp(-((abs(nx)-(.2*(198-h)+11))/4.2)**2-((h-151)/31)**2)
    nd += 2.22*tendon
    obj = net('Thick neck and collar opening', np.stack([nx, nd, h+0*a], -1), skin, 'neck')
    grain = 1+.055*tendon+rng.normal(0, .035, nx.shape)
    paint(obj, grain[..., None]*np.asarray(skin.diffuse_color[:3]), 354, 122)
    for i in range(84):
        y0 = rng.uniform(176, 224)
        x0 = rng.normal(0, 11)*(1.2-.011*(y0-176))
        if abs(x0) > (231-y0)*.51:
            continue
        width, center, radius = spline(neck, y0)
        d0 = center+radius*np.sqrt(max(0, 1-(x0/width)**2))
        s = 1 if x0 < 0 else -1
        tube('Chest curl', guide([(x0, d0-.04, y0), (x0+s*.9, d0+1.53, y0+1.12),
                                  (x0+s*1.71, d0+1.21, y0+3.2)], 8),
             np.linspace(.14, .04, 8), brown, 'neck', 5)

    hat()


def hat():
    straw = material('Nico | woven ivory Panama', 'd9bd8b', .71)
    binding = material('Nico | brim binding', 'dcc69b', .68)
    ribbon = material('Nico | bottle green grosgrain', '1d4141', .48)
    piping = material('Nico | ribbon piping', '183737', .5)
    bump(straw, 811, .00034, .34, (1, 1.3, 1))
    bump(ribbon, 650, .00017, .27, (1, 1, 1.9))
    a = np.arange(192)[None, :]*TAU/192
    skew = -8.3*np.sin(a)-3.8*np.cos(a)
    crown = [(16, 18, -4, 22), (18, 28, -5, 33), (24, 34, -6, 42), (35, 39, -6, 46),
             (43, 43, -5, 49), (52, 45, -3, 51), (61, 46, -3, 52)]
    h = np.linspace(16, 61, 108)[:, None]
    w, c, r = np.moveaxis(spline(crown, h), -1, 0)
    taper = (1-(h-16)/48)**1.34
    pinch = 4.3*taper*np.exp(-((np.sin(a)**2-.39)/.27)**2)*np.maximum(0, np.cos(a))
    ridges = .142*np.cos(46*a+.29*h)+.108*np.cos(58*a-.57*h)
    crown_grid = np.stack([(w-pinch+ridges)*np.sin(a)-2, c+(r+ridges)*np.cos(a),
                           h+skew+5.5*taper*np.cos(2*a)], -1)
    obj = net('Panama crown', crown_grid, straw, 'head')
    fibre = 1+.045*np.cos(67*a-2.7*h)+.038*np.sin(88*a+3.42*h)+.068*np.sin(a+1.34)
    paint(obj, fibre[..., None]*np.asarray(straw.diffuse_color[:3]), 776, 122)
    obj['surfaceProfile'] = 'straw'

    u = np.linspace(0, 1, 56)[:, None]
    arch = 61+skew+(-3.8*np.cos(a)+2.2*np.sin(2*a)+1.7*np.cos(3*a))*u*u
    brim_grid = np.stack([(45+22*u)*np.sin(a)-2, -3+(51+18*u)*np.cos(a), arch], -1)
    obj = net('Panama brim', brim_grid, straw, 'head', True, False)
    obj.modifiers.new('Woven brim backing', 'SOLIDIFY').thickness = .0021
    fibre = 1+.051*np.cos(87*a-119*u)+.049*np.sin(78*a+184*u)+.045*np.sin(a)
    paint(obj, fibre[..., None]*np.asarray(straw.diffuse_color[:3]), 776, 245)
    obj['surfaceProfile'] = 'straw'
    tube('Rolled brim braid', np.r_[brim_grid[-1], brim_grid[-1, :1]], .69, binding, 'head', 8, closed=True)
    h = np.linspace(49.4, 60.8, 19)[:, None]
    w, c, r = np.moveaxis(spline(crown, h), -1, 0)
    band = np.stack([(w+.86)*np.sin(a)-2, c+(r+.86)*np.cos(a), h+skew], -1)
    net('Grosgrain band', band, ribbon, 'head', True, False)
    for edge in (band[0], band[-1]):
        tube('Grosgrain edge', np.r_[edge, edge[:1]], .35, piping, 'head', 7, closed=True)
    path = guide([(35, -27, 52), (38, -25, 46), (42, -21, 52), (35, -27, 57)], 31)
    tube('Grosgrain tuck', path, np.linspace(.1, 1.3, 31), ribbon, 'head', 8)
