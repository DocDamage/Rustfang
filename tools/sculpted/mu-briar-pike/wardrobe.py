"""Fitted workwear, leather boots and articulated hands from Pike's elevations."""

from math import cos, pi, sin
import json

import numpy as np

from mesh import SCALE, TAU, ball, guide, linear, material, net, paint, shell, spline, tube


def signed(v, power):
    return np.sign(v)*np.abs(v)**power


def fingers(side):
    paths = [
        [(110, 25, 447), (109, 25, 462), (107, 24, 473), (104, 23, 479)],
        [(117, 22, 451), (114, 22, 469), (111, 21, 480), (107, 21, 487)],
        [(124, 17, 449), (121, 17, 466), (118, 17, 477), (113, 19, 483)],
        [(130, 11, 445), (128, 12, 459), (124, 13, 469), (120, 16, 474)],
        [(110, 25, 424), (103, 31, 438), (100, 33, 451), (100, 34, 464)],
    ]
    return [[(side*x, d, y) for x, d, y in line] for line in paths]


def bump(mat, scale, depth, strength=.25, stretch=(1, 1, 1)):
    tree = mat.node_tree
    obj = tree.nodes.new('ShaderNodeTexCoord')
    map_node = tree.nodes.new('ShaderNodeVectorMath')
    map_node.operation = 'MULTIPLY'
    map_node.inputs[1].default_value = stretch
    texture = tree.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value = scale
    texture.inputs['Detail'].default_value = 2.6
    relief = tree.nodes.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value = strength
    relief.inputs['Distance'].default_value = depth
    tree.links.new(obj.outputs['Object'], map_node.inputs[0])
    tree.links.new(map_node.outputs[0], texture.inputs['Vector'])
    tree.links.new(texture.outputs['Fac'], relief.inputs['Height'])
    tree.links.new(relief.outputs[0], tree.nodes.get('Principled BSDF').inputs['Normal'])


def fabric(obj, grid, mat, swatch, family, seed, wrap=True):
    height, width = grid.shape[:2]
    rng = np.random.default_rng(seed)
    r, c = np.mgrid[:height, :width]
    fiber = (np.sin(c*2.81+r*.9)+np.cos(c*.5-r*2.49))*.054
    slub = .022*np.sin(6*c + np.sin(r*.13))+.032*np.sin(c*.25+.24*np.sin(r*.2))
    if family == 'denim':
        fiber += .1*np.sin(c*.57+.42*np.sin(r*.19))
        fiber += .056*np.sin(c*.15+r*.064)
    elif family == 'tweed':
        fiber += .062*np.sin(r*2.3 + np.abs((c%13)-6)*.7)
    else:
        fiber *= .55
        slub *= .7
    grain = rng.normal(0, .044 if family != 'shirt' else .025, (height, width))
    wash = .043*np.sin(.12*c+.1*r)+.051*np.cos(.29*c+.24*r)
    shade = 1+fiber+slub+wash+grain
    rgb = shade[..., None]*np.array(mat.diffuse_color[:3])
    paint(obj, rgb, *swatch, wrap)
    obj['surfaceProfile'] = family


def from_cut(data, name, side):
    block = data['blocks'][name]
    panels = block['panels'][:2] if side == -1 else block['panels'][2:]
    cuts = [np.array(data['pattern']['panels'][p]['vertices'])[1:-1] for p in panels]
    y, x, d, aspect, arc = np.asarray(block['sections']).T
    radius = (cuts[0][:, 0]+cuts[1][:, 0])/(2*block['quarters']*data['cm']*arc)
    heights = [cut[:, 1]-cut[-1, 1] for cut in cuts]
    height = block['hem']-(heights[0]+heights[1])/(2*data['cm'])
    assert np.allclose(y, height)
    return np.c_[height, x, d, radius, radius*aspect], block['power'], panels


def fold_wave(y, theta, folds, base=1):
    wave = base*(.48*np.sin(7*theta+.041*y)+.44*np.sin(12*theta-.034*y))
    for center, strength, slope, breadth in folds:
        offset = (y-center+slope*np.sin(theta)+3*np.cos(3*theta+y*.025))/breadth
        wave += strength*(.69*np.exp(-(offset-.95)**2)-.91*np.exp(-(offset+.22)**2))
    return wave


def cloth(data, name, side, mat, profile, swatch):
    rows, power, panels = from_cut(data, name, side)
    top, hem = rows[0, 0], rows[-1, 0]
    wrap = name in ('Sleeve', 'Trousers')
    levels = 190 if name == 'Trousers' else 112 if name == 'Waistcoat' else 84
    width = 128 if name == 'Trousers' else 112 if name == 'Sleeve' else 96
    u = np.linspace(0, 1, levels)[:, None]
    a0 = (np.arange(width)/width if wrap else np.linspace(0, 1, width))[None, :]
    theta = a0*(TAU if wrap else pi)
    height = top+u*(hem-top)
    if name == 'Waistcoat':
        front_opening = np.interp(height, [141, 166, 191, 215, 236, 316, 330, 343],
                                 [31, 27, 19, 10, 1.4, 1.4, 2.5, 11.5])
        gap = np.arcsin(np.clip((front_opening/np.maximum(spline(rows, height)[..., 3], 1))**(1/power), 0, 1))
        theta = gap+(pi-gap)*a0
        height = height+np.clip((height-306)/35, 0, 1)**1.6*(
            15*np.exp(-((theta-.26)/.28)**2)-5*np.maximum(0, -np.cos(theta)))
    x, d, w, f = np.moveaxis(spline(rows, np.clip(height, top, hem)), -1, 0)
    folds = {
        'Shirt': [(192, 2, 18, 6), (232, 2, -17, 10)],
        'Waistcoat': [(222, 1.5, -18, 8), (297, 2.0, 13, 9), (320, 1.6, -14, 5)],
        'Sleeve': [(186, 2.6, -9, 7), (221, 3.3, 11, 5), (247, 3.9, -12, 7), (271, 4, 15, 6),
                   (293, 3.1, -12, 5), (306, 2.3, 13, 5)],
        'Trousers': [(402, 3.2, -22, 9), (427, 3.5, 21, 10), (460, 2.3, -21, 11),
                     (557, 3.3, -19, 9), (583, 3.0, 15, 7), (609, 6.1, -24, 7), (637, 4.7, 20, 8),
                     (680, 3.9, -22, 10), (738, 4.6, 21, 8), (759, 5.2, -22, 9),
                     (790, 6.4, 16, 6), (811, 6.8, -10, 5)],
    }[name]
    wave = fold_wave(height, theta, folds, 1.6 if name in ('Sleeve', 'Trousers') else 1)
    if name == 'Shirt':
        w = w*.77
        f = f-9
        height = height+34*np.maximum(0, np.cos(theta))**1.8*(1-u)**4
    elif name == 'Waistcoat':
        w = w-4*np.exp(-((height-186)/35)**2)*np.sin(theta)**8
    sine, cosine = signed(np.sin(theta), power), signed(np.cos(theta), power)
    local_x = x+(w+wave)*sine
    depth = d+(f+wave)*cosine
    if name == 'Trousers':
        blend = np.clip((height-393)/55, 0, 1)
        blend = blend*blend*(3-2*blend)
        hip_x = (x+w+wave)*np.maximum(0, sine)
        local_x = hip_x*(1-blend)+local_x*blend
        depth = (d+(f+.6*wave)*cosine)*(1-blend)+depth*blend
        height = height+3*np.clip((height-802)/24, 0, 1)*np.sin(theta+.55)
    grid = np.stack(np.broadcast_arrays(side*local_x, depth, height+.36*wave), -1)
    part = 'arm' if name == 'Sleeve' else 'legs' if name == 'Trousers' else 'body'
    obj = net(name, grid, mat, part, wrap)
    obj['cutPanels'] = ', '.join(panels)
    if name == 'Waistcoat':
        obj.modifiers.new('Felled lining', 'SOLIDIFY').thickness = .0026
    if swatch is not None:
        fabric(obj, grid, mat, swatch, profile, 45+side*9, wrap)
    return grid


def stitch_line(name, path, thread, part, radius=.47):
    tube(name, path, radius, thread, part, sides=6)


def patch(name, outline, fabric_mat, binding, part, center=None, project=None):
    outline = np.asarray(outline, dtype=float)
    center = np.asarray(center if center is not None else outline.mean(axis=0))
    grid = np.array([center+(outline-center)*t for t in np.linspace(.025, 1, 7)])
    if project:
        grid = np.array([[project(p[0], p[2]) for p in ring] for ring in grid])
        outline = grid[-1]
    obj = net(name, grid, fabric_mat, part, caps=False)
    obj.modifiers.new('Turned edge', 'SOLIDIFY').thickness = .0014
    tube(name+' edge', np.vstack([outline, outline[0]]), .79, binding, part, sides=7)


def ribbon(name, stations, radii, mat, part, twist=0):
    path = guide(stations, 56)
    t = np.linspace(0, 1, len(path))
    w = np.interp(t, np.linspace(0, 1, len(radii)), radii)
    tangent = np.gradient(path[:, [0, 2]], axis=0)
    tangent /= np.maximum(.001, np.linalg.norm(tangent, axis=1)[:, None])
    along = np.linspace(-1, 1, 21)
    p = path[:, None, :] + np.stack(np.broadcast_arrays(
        tangent[:, 1, None]*w[:, None]*along,
        w[:, None]*(.27*(1-along**2)+twist*along*np.sin(7*t[:, None])),
        -tangent[:, 0, None]*w[:, None]*along,
    ), -1)
    obj = net(name, p, mat, part, wrap=False)
    obj.modifiers.new('Rolled cloth', 'SOLIDIFY').thickness = .0027
    return p


def chain(name, stations, links, gold, part, project=None):
    path = guide(stations, 130)
    if project:
        path = np.array([project(x, y) for x, _, y in path])
    lengths = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    samples = np.linspace(0, lengths[-1], links)
    centers = np.stack([np.interp(samples, lengths, path[:, i]) for i in range(3)], -1)
    tangents = np.gradient(centers, axis=0)
    tangents /= np.linalg.norm(tangents, axis=1)[:, None]
    phase = np.linspace(0, TAU, 16)
    size = lengths[-1]/(links-1)
    for i, (p, t) in enumerate(zip(centers, tangents)):
        outward = np.array([0, 1, 0])
        perpendicular = np.cross(t, outward)
        perpendicular /= np.linalg.norm(perpendicular)
        normal = np.cross(perpendicular, t)
        angle = .23+i*pi*.49
        axis = cos(angle)*perpendicular+sin(angle)*normal
        curve = p+size*(.65*np.cos(phase)[:, None]*t+.30*np.sin(phase)[:, None]*axis)
        tube(name, curve, max(.48, size*.13), gold, part, sides=7)


def boot(side, leather, outsole, welt, thread):
    x = 75*side
    shell('Western boot shaft', [
        (786, x, -6, 27, 34), (805, x, -7, 31, 37), (820, x, 4, 29, 48),
        (834, x+3*side, 18, 29, 64), (845, x+6*side, 25, 32, 70),
        (850, x+6*side, 24, 32, 69),
    ], leather, 'boots', .8, 1.25, 56)
    shell('Rolled leather outsole', [
        (845, x+6*side, 25, 32, 70), (849, x+6*side, 25, 33, 72),
        (854, x+6*side, 25, 33, 70), (856, x+6*side, 25, 31.4, 68),
    ], outsole, 'boots', .81)
    shell('Stacked heel', [
        (836, x, -25, 26, 23), (847, x, -28, 25, 22), (853, x, -27, 24, 23),
        (858, x, -27, 23, 22),
    ], outsole, 'boots', .6)
    tube('Contrast boot welt', [(x+6*side+33*signed(sin(t), .83), 25+70*signed(cos(t), .83),
                                849-1.6*cos(t)) for t in np.linspace(0, TAU, 62)], .85, welt, 'boots')
    for k in range(3):
        stitch_line('Toe box stitching', guide([
            (x+side*(2+k*5), 81-3*k, 839), (x+side*(7+k*5), 70-4*k, 833),
            (x+side*(8+k*5), 53-3*k, 827), (x+side*(4+k*5), 37-2*k, 824),
        ]), thread, 'boots', .56)


def hands(side, skin, veins, nail):
    rows = [(410, 118, 13, 10.8, 12.5), (420, 119, 15, 12.2, 13), (433, 120, 17, 12.9, 13.7),
            (447, 120, 17, 13.2, 12.1), (454, 120, 17, 8, 8)]
    shell('Palm', [(y, side*x, d, w, f) for y, x, d, w, f in rows], skin, 'hands', .82, .4, 32)
    for i, (name, path) in enumerate(zip(('Index', 'Middle', 'Ring', 'Little', 'Thumb'), fingers(side))):
        pts = guide(path, 26)
        t = np.linspace(0, 1, len(pts))
        scales = [1, 1.02, .93, .78, 1.12]
        size = np.interp(t, [0, .24, .34, .43, .66, .73, .90, .98, 1],
                         [5.9, 5.22, 5.62, 4.76, 4.84, 4.35, 4.25, 3.5, 1.1])*scales[i]
        tube(name, pts, size, skin, 'hands', 12)
        ball(name+' nail', pts[-5]+[side*.7, 3.5*scales[i], 1.1], (3.3*scales[i], 1.18, 3.65),
             nail, 'hands', 14)
        if name != 'Thumb':
            tube(name+' extensor', guide([(side*(116+i*2), 30, 420),
                                          (path[0][0], path[0][1]+7, 439),
                                          (path[1][0], path[1][1]+4.3, path[1][2]-2)]),
                 np.linspace(.63, .16, 38), veins, 'hands', 6)


def build(pattern_path, skin):
    data = json.loads(pattern_path.read_text())
    cream = material('Pike | unbleached cotton', 'c5ad8f', .85)
    cream_light = material('Pike | collar facing', 'c7ad88', .86)
    cream_dark = material('Pike | cotton binding', 'a38666', .84)
    rust = material('Pike | madder wool herringbone', '70362d', .86)
    rust_dark = material('Pike | waistcoat facing', '603228', .71)
    rust_stitch = material('Pike | red-brown stop stitch', '995842', .83)
    jean = material('Pike | umber warp denim', '3d342f', .92)
    jean_welt = material('Pike | selvedge', '3e342c', .9)
    ochre = material('Pike | tobacco seam thread', '7d583c', .85)
    olive = material('Pike | olive neckerchief', '39402a', .87)
    olive_dark = material('Pike | olive piping', '2c3120', .9)
    gold = material('Pike | aged brass', 'b68b4d', .33, .75, .12)
    gold_dark = material('Pike | brass stamped recess', '775530', .5, .51)
    leather = material('Pike | chestnut boot leather', '6d432a', .66, coat=.05)
    outsole = material('Pike | stacked boot heels', '4d3123', .74)
    veins = material('Pike | hand tendon tint', 'a76d51', .62)
    nail = material('Pike | worn nails', 'c28a69', .49, coat=.04)
    for mat, scale, depth, stretch in [
        (cream, 460, .00032, (1, 1, .68)), (cream_light, 510, .00031, (1, 1, .8)),
        (rust, 430, .0007, (1, 1, 1.16)), (jean, 482, .00044, (1, 1, .55)),
        (olive, 690, .00032, (1, 1, 1)), (leather, 360, .00042, (1, 1, .76)),
    ]:
        bump(mat, scale, depth, .36, stretch)

    inset_rows = [(151, 8, 35), (163, 24, 43), (181, 32, 48), (197, 29, 48.5),
                  (216, 20, 47), (236, 12, 47.5), (246, 5, 46)]
    h = np.linspace(151, 246, 49)[:, None]
    a = np.linspace(-1, 1, 47)[None, :]
    w, d = np.moveaxis(spline(inset_rows, h), -1, 0)
    inset = np.stack(np.broadcast_arrays(w*a, d-4.1*a*a+.55*np.cos(7*a+.049*h), h), -1)
    net('Shirt placket inset', inset, cream, 'body', False)
    tube('Washed shirt placket binding', inset[:, len(inset[0])//2]+[0, .44, 0], .53, cream_dark, 'body')

    vest_surfaces = {}
    trouser_surfaces = {}
    for i, side in enumerate((-1, 1)):
        cloth(data, 'Shirt', side, cream, 'shirt', None)
        vest = cloth(data, 'Waistcoat', side, rust, 'tweed', (275+i*115, 376))
        sleeve = cloth(data, 'Sleeve', side, cream, 'shirt', (12+i*132, 376))
        trouser = cloth(data, 'Trousers', side, jean, 'denim', (514+i*152, 376))
        vest_surfaces[side] = vest
        trouser_surfaces[side] = trouser
        for col in (0, -1):
            tube('Waistcoat edge', vest[:, col], 1.23, rust_dark, 'body', 8)
        tube('Waistcoat hem binding', vest[-1], 1.4, rust_dark, 'body', 8)
        stitch_line('Waistcoat top stitch', vest[:, 2]+[0, .55, 0], rust_stitch, 'body', .44)
        stitch_line('Waistcoat shoulder seam', vest[10, 29:70]+[0, 0, -1.3], rust_stitch, 'body', .61)

        def from_vest(x, y, back=False):
            row = vest[np.clip(round((y-141)/202*(len(vest)-1)), 0, len(vest)-1)]
            r = row[len(row)//2:] if back else row[:len(row)//2]
            ip = np.argsort(r[:, 0])
            return (x*side, np.interp(x*side, r[ip, 0], r[ip, 1])+(-1.7 if back else 1.7), y)

        outline = [from_vest(x, y) for x, y in [(35, 298), (64, 299), (65, 307), (35, 306)]]
        patch('Waistcoat pocket welt', outline, rust_dark, rust_stitch, 'body')
        cuff_rows = [(291, 110, 2, 23, 22), (299, 110, 3, 28, 27), (307, 111, 4, 29, 28),
                     (314, 112, 5, 25, 26), (321, 112, 5, 27, 26), (328, 112, 6, 23, 23),
                     (335, 113, 7, 19, 19)]
        cuff = shell('Rolled sleeve cuff', [(y, side*x, d, w, f) for y, x, d, w, f in cuff_rows],
                     cream_light, 'arm', 1, 1.92, 60)
        cuff['cutPanels'] = 'Cuff '+('left' if side==-1 else 'right')
        tube('Cuff turnover', [(side*(111+27*sin(a)), 4+27*cos(a), 310+6*cos(a*.99)+3*sin(2*a))
                               for a in np.linspace(0, TAU, 55)], 1, cream_dark, 'arm')
        stitch_line('Shoulder sleeve seam', sleeve[11, :85]+[0, 0, -.65], cream_dark, 'arm', .64)

        for col in (31, 33):
            stitch_line('Felled outseam', trouser[5:, col]+[side*.65, 0, 0], ochre, 'legs', .66)
        for idx in (-3, -2):
            stitch_line('Trouser hem topstitch', np.vstack([trouser[idx], trouser[idx, :1]]), ochre, 'legs', .48)
        front_pocket = guide([(side*40, 0, 346), (side*40, 0, 361), (side*50, 0, 367),
                              (side*66, 0, 367), (side*77, 0, 364)])
        front_pocket = np.array([cloth_depth(trouser, p[0], p[2], 1.04) for p in front_pocket])
        stitch_line('Western pocket opening', front_pocket, jean_welt, 'legs', .91)
        stitch_line('Pocket saddle stitch', front_pocket+[0, .46, 1.3], ochre, 'legs', .51)
        back_outline = [(side*x, d, y) for x, d, y in [(23, -61, 367), (61, -55, 368),
                        (67, -57, 417), (49, -66, 430), (26, -67, 418)]]
        patch('Back denim pocket', back_outline, jean_welt, ochre, 'legs', (side*45, -64, 401),
              project=lambda x, y: cloth_depth(trouser, x, y, -1.25))
        arcuate = [cloth_depth(trouser, x, y, -1.7) for x, _, y in guide([(side*27, -64, 393),
                    (side*44, -66, 400), (side*65, -60, 394)])]
        stitch_line('Rear pocket arcuate', arcuate, ochre, 'legs', .5)
        boot(side, leather, outsole, cream_dark, ochre)

        arm = [(303, 109, 2, 16, 16), (323, 112, 4, 19, 20), (343, 119, 6, 19, 21),
               (364, 120, 9, 16, 19), (387, 119, 11, 13, 16), (406, 119, 12, 12, 14),
               (420, 119, 15, 12, 14), (425, 119, 15, 11, 13)]
        h = np.linspace(303, 425, 92)[:, None]
        a = (np.arange(112)*TAU/112)[None, :]
        x, d, w, f = np.moveaxis(spline(arm, h), -1, 0)
        flex = np.exp(-((h-365)/52)**2)*(.54*np.cos(4*a+.068*h)+.34*np.sin(7*a-.084*h))
        p = np.stack(np.broadcast_arrays(side*(x+(w+flex)*np.sin(a)), d+(f+flex)*np.cos(a), h), -1)
        obj = net('Weathered forearm', p, skin, 'arm')
        ink = np.sin(8*a+.053*h+1.2*np.sin(h*.037))
        tint = (1+.049*np.sin(3*a)+.035*ink+.026*np.sin(9*a-.09*h)
                +np.random.default_rng(4+i).normal(0, .041, (92, 112)))
        paint(obj, tint[:, :, None]*np.asarray(skin.diffuse_color[:3]), 344+i*132, 118)
        hands(side, skin, veins, nail)

        leaf = ribbon('Pointed shirt collar', [(side*3, -28, 130), (side*24, -11, 125),
                                               (side*26, 24, 138), (side*44, 41, 164)],
                      [5.4, 7.5, 10.9, .25], cream_light, 'body', .25)
        stitch_line('Collar facing seam', leaf[:, 1], cream_dark, 'body', .55)
        ribbon('Neckerchief neck wrap', [(0, 47, 169), (side*17, 42, 156), (side*29, 10, 143),
                                         (side*25, -27, 130), (0, -39, 132)], [4, 7.4, 7, 6, 6],
               olive, 'body', .22)
        tail = ribbon('Front neckerchief tail', [(side*2, 53, 171), (side*10, 56, 187),
                                                (side*14, 61, 209), (side*(13 if side==1 else 30), 58, 227)],
                      [4, 9.2, 7, .4], olive, 'body', .25)
        stitch_line('Neckerchief folded edge', tail[:, 3], olive_dark, 'body', .45)
        tail = ribbon('Rear neckerchief tail', [(side*2, -40, 134), (side*8, -52, 151),
                                               (side*11, -58, 172), (side*11, -57, 199 if side==-1 else 179)],
                      [4, 7, 7, .3], olive, 'body', .3)
        stitch_line('Neckerchief folded edge', tail[:, 3], olive_dark, 'body', .45)
    ball('Neckerchief knot', (0, 52, 169), (7.3, 6.1, 8.3), olive_dark, 'body')
    ball('Rear scarf knot', (0, -40, 132), (7.8, 6, 8.1), olive_dark, 'body')
    for y in (245, 264, 283, 302, 322):
        d = cloth_depth(vest_surfaces[1], 5, y, 1.65)[1]
        ball('Stamped brass button', (5, d, y), (4.2, 2, 4.3), gold, 'body', 18)
        ball('Button stamped center', (5, d+1.9, y), (.9, .5, .88), gold_dark, 'body', 12)
    for x, y in [(49, 261), (-27, 277), (6, 299), (5, 320)]:
        d = cloth_depth(vest_surfaces[1 if x>0 else -1], x, y, 2.5)[1]
        ball('Brass watch anchor', (x, d, y), (3.7, 2.2, 4.1), gold, 'body', 18)
    def vest_depth(x, y):
        return cloth_depth(vest_surfaces[1 if x>0 else -1], x, y, 3.2)

    chain('Vest watch chain', [(49, 49, 264), (40, 53, 297), (29, 56, 310), (15, 57, 307),
                               (7, 55, 299)], 22, gold, 'body', project=vest_depth)
    chain('Vest watch chain', [(-26, 55, 279), (-24, 57, 313), (-16, 57, 334), (-4, 56, 330),
                               (4, 55, 319)], 22, gold, 'body', project=vest_depth)
    chain('Trouser watch chain', [(-33, 51, 350), (-42, 51, 386), (-56, 44, 424),
                                  (-72, 32, 443), (-85, 18, 438), (-85, 18, 417)], 23, gold, 'legs',
          project=lambda x, y: cloth_depth(trouser_surfaces[-1], x, y, 3.2))
    strap = ribbon('Waistcoat back belt', [(-69, -30, 300), (-35, -54, 301), (0, -56, 302),
                                          (34, -54, 301), (68, -31, 299)],
                   [4.1, 4.7, 5.4, 4.7, 4.1], rust_dark, 'body')
    stitch_line('Back belt edge', strap[:, 2], rust_stitch, 'body', .64)
    phase = np.linspace(0, TAU, 43)
    tube('Back buckle', np.c_[7*signed(np.cos(phase), .4), np.full_like(phase, -59),
                              301+6*signed(np.sin(phase), .4)], 1.12, gold, 'body')
    tube('Back buckle tongue', [(-6, -60, 303), (0, -60, 302), (4, -60, 301)], .78, gold, 'body')
    fly = [cloth_depth(trouser_surfaces[1], x, y, .9)
           for x, _, y in guide([(4, 51, 346), (4, 53, 376), (4, 55, 402), (1, 54, 417)])]
    stitch_line('Fly welt', fly, jean_welt, 'legs', .89)


def cloth_depth(grid, x, y, offset):
    """Trace sewn decoration directly along the fitted garment."""
    mid = grid.shape[1]//2
    output = []
    for row in grid:
        if len(row) == 128:
            section = row[:mid//2+1] if offset>0 else row[mid//2:mid+1]
        else:
            section = row[:mid+1] if offset>0 else row[mid:]
        idx = np.argsort(section[:, 0])
        output.append([np.interp(x, section[idx, 0], section[idx, axis]) for axis in (1, 2)])
    d, heights = np.asarray(output).T
    return (x, np.interp(y, heights, d)+offset, y)
