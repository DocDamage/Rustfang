"""Fit Teo's sewn GarmentCode panels, tailored cuffs and spectator loafers."""

import json
from math import pi, sin, cos

import numpy as np

import brocade
from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, surface, tube


def signed(v, power):
    return np.sign(v)*abs(v)**power


def fingers(side):
    paths = [
        [(113, 25, 449), (112, 29, 464), (110, 31, 476), (110, 33, 482)],
        [(120, 22, 454), (119, 24, 472), (116, 27, 484), (114, 28, 490)],
        [(127, 18, 453), (126, 19, 470), (122, 21, 482), (120, 24, 487)],
        [(133, 11, 450), (131, 13, 464), (128, 15, 474), (126, 17, 481)],
        [(113, 26, 427), (106, 33, 440), (100, 38, 452), (99, 39, 465)],
    ]
    return [[(side*x, d, y) for x, d, y in curve] for curve in paths]


def relief(mat, scale, depth, strength, stretch=(1, 1, 1)):
    tree = mat.node_tree
    coord = tree.nodes.new('ShaderNodeTexCoord')
    scale_vector = tree.nodes.new('ShaderNodeVectorMath')
    scale_vector.operation = 'MULTIPLY'
    scale_vector.inputs[1].default_value = stretch
    texture = tree.nodes.new('ShaderNodeTexNoise')
    texture.inputs['Scale'].default_value = scale
    texture.inputs['Detail'].default_value = 2.6
    bump = tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = strength
    bump.inputs['Distance'].default_value = depth
    for a, b in [(coord.outputs['Object'], scale_vector.inputs[0]), (scale_vector.outputs[0], texture.inputs['Vector']),
                 (texture.outputs['Fac'], bump.inputs['Height']),
                 (bump.outputs['Normal'], tree.nodes.get('Principled BSDF').inputs['Normal'])]:
        tree.links.new(a, b)


def from_cut(data, name, side):
    block = data['blocks'][name]
    panels = block['panels'][:2] if side==-1 else block['panels'][2:]
    cuts = [np.asarray(data['pattern']['panels'][p]['vertices'])[1:-1] for p in panels]
    height, x, d, aspect, arc = np.asarray(block['sections']).T
    radius = (cuts[0][:, 0]+cuts[1][:, 0])/(2*block['quarters']*data['cm']*arc)
    length = sum(cut[:, 1]-cut[-1, 1] for cut in cuts)
    measured = block['hem']-length/(2*data['cm'])
    assert np.allclose(height, measured)
    return np.c_[measured, x, d, radius, radius*aspect], block['power'], panels


def wrinkles(y, a, folds):
    wave = .52*np.sin(7*a+.045*y)+.43*np.cos(11*a-.031*y)
    for height, amplitude, tilt, radius in folds:
        t = (y-height+tilt*np.sin(a)+2.0*np.cos(2*a))/radius
        wave += amplitude*(.54*np.exp(-(t+.85)**2)-.74*np.exp(-(t-.1)**2))
    return wave


def pinstripe(grid, mat, angle, seed, swatch, name, wrap):
    x, d, y = np.moveaxis(grid, -1, 0)
    theta = angle+0*x
    rng = np.random.default_rng(seed)
    stripe = np.maximum(0, np.cos(34*theta+.11*np.sin(y*.025)))**22
    fiber = 1+.07*np.sin(theta*91+y*.17)+.03*np.cos(theta*116-y*.28)+rng.normal(0, .04, x.shape)
    color = np.array(mat.diffuse_color[:3])*fiber[..., None]
    color += stripe[..., None]*[.012, .013, .018]
    paint(name, color, *swatch, wrap)
    name['surfaceProfile'] = 'tweed'


def cloth(data, name, side, mat, swatch, seed):
    rows, power, panels = from_cut(data, name, side)
    top, hem = rows[0, 0], rows[-1, 0]
    wrap = name in ('Sleeve', 'Trousers')
    height = {'Shirt':89, 'Jacket':185, 'Sleeve':209, 'Trousers':209}[name]
    width = {'Shirt':88, 'Jacket':185, 'Sleeve':210, 'Trousers':216}[name]
    y = np.linspace(top, hem, height)[:, None]
    u = (np.arange(width)/width if wrap else np.linspace(0, 1, width))[None, :]
    x, d, w, f = np.moveaxis(spline(rows, y), -1, 0)
    if wrap:
        a = u*TAU
    else:
        g = np.interp(y, [top, 145, 171, 198, 231, 269, hem],
                     [22, 26, 21, 12, .65, .45, .38] if name=='Shirt' else [19, 29, 55, 49, 40, 31, 36])
        opening = np.arcsin(np.clip((g/w)**(1/power), 0, .97))
        a = opening+(pi-opening)*u
    folds = {
        'Shirt': [(173, 1.1, 19, 6), (221, 2.7, 19, 8), (251, 2.4, -16, 6), (288, 3, 9.8, 6)],
        'Jacket': [(209, .98, -9, 8), (236, 1.6, 16, 7), (275, 2.4, -17, 8), (307, 1.5, 6, 4)],
        'Sleeve': [(221, 2.0, 10, 9), (288, 2.5, -10, 6), (311, 3.7, 7, 8),
                   (341, 2.8, -10, 6), (385, 2.1, 12, 6)],
        'Trousers': [(398, 3, -14, 12), (452, 2.1, 25, 12), (527, 2.2, 23, 11),
                     (591, 2.5, -18, 11), (649, 2.1, 19, 8), (742, 3.7, -14, 6),
                     (763, 5.1, 15, 7), (782, 2.6, -7, 4)],
    }[name]
    wave = wrinkles(y, a, folds)
    sx, sz = signed(np.sin(a), power), signed(np.cos(a), power)
    if name=='Trousers':
        blend = np.clip((y-421)/65, 0, 1)
        blend = blend*blend*(3-2*blend)
        yoke_x = (x+w+wave)*np.maximum(0, sx)
        leg_x = x+(w+wave)*sx
        px = (1-blend)*yoke_x+blend*leg_x
        pleat = np.exp(-((y-378)/48)**2)*(2.45*np.cos(11*a)+1.1*np.sin(16*a))
        depth = d+(f+wave+.9*pleat)*sz
    else:
        px, depth = x+(w+wave)*sx, d+(f+wave)*sz
        if name=='Jacket':
            # Crop runs level at the waist, and the shoulder seam lifts away from the armhole.
            y = y+4.65*np.sin(a)**8*np.exp(-((y-172)/24)**2)
    grid = np.stack(np.broadcast_arrays(side*px, depth, y+.22*wave), -1)
    part = {'Shirt':'body', 'Jacket':'body', 'Sleeve':'arm', 'Trousers':'legs'}[name]
    if name=='Jacket':
        paintwork = brocade.jacket(*np.moveaxis(grid,-1,0), a, mat, seed)
        grid[..., 1] += paintwork.height*np.cos(a)
    elif name=='Sleeve':
        paintwork = brocade.sleeve(a+0*y, grid[..., 2], mat, seed)
        grid[..., 0] += side*paintwork.height*np.sin(a)
        grid[..., 1] += paintwork.height*np.cos(a)
    if name=='Trousers':
        # Below the fly the two inseams join around each leg. Above it,
        # only the outward half on each side spans the sewn seat and rise.
        first_open_row = int(np.searchsorted(y[:, 0], 419))
        faces = []
        for i in range(height-1):
            finish = width//2 if i<first_open_row else width
            for j in range(finish):
                right = (j+1)%width
                faces.append((i*width+j, i*width+right, (i+1)*width+right, (i+1)*width+j))
        obj = surface(name, grid, faces, mat, part)
    else:
        obj = net(name, grid, mat, part, wrap, caps=False)
    obj['cutPanels'] = ', '.join(panels)
    if name in ('Jacket', 'Sleeve'):
        paint(obj, paintwork.rgb, *swatch, wrap)
        obj['surfaceProfile'] = 'tweed'
    elif name=='Trousers':
        pinstripe(grid, mat, a, seed, swatch, obj, wrap)
    if name in ('Jacket', 'Shirt'):
        obj.modifiers.new('Felled facing', 'SOLIDIFY').thickness = .0017
    return grid


def ribbon(name, path, widths, mat, part):
    points = guide(path, 48)
    w = np.interp(np.linspace(0, 1, len(points)), np.linspace(0, 1, len(widths)), widths)
    tangent = np.gradient(points[:, [0, 2]], axis=0)
    tangent /= np.linalg.norm(tangent, axis=1)[:, None]
    a = np.linspace(-1, 1, 18)[None, :]
    p = points[:, None]+np.stack(np.broadcast_arrays(tangent[:, 1, None]*w[:, None]*a,
          -.22*w[:, None]*a*a+1.5*(1-a*a), -tangent[:, 0, None]*w[:, None]*a), -1)
    obj = net(name, p, mat, part, wrap=False)
    obj.modifiers.new('Turned twill underside', 'SOLIDIFY').thickness = .0017
    return obj, p


def bind(name, grid, mat, part, width):
    tube(name, grid, width, mat, part, sides=8)


def ring(rows, y, colour, part, label, width):
    pts = section(rows, y, np.linspace(0, TAU, 88), .87)
    bind(label, pts, colour, part, width)


def hands(side, skin, veins, nail):
    rows = [(405, 125, 8, 13.4, 13.8), (420, 125, 11, 13.2, 13.1),
            (434, 124, 14, 14.8, 13.8), (446, 123, 15, 15.8, 12.0),
            (454, 123, 15, 11.7, 8.0)]
    shell('Palm', [(y, x*side, d, w, f) for y, x, d, w, f in rows], skin, 'hands', .83, .32, 44)
    for i, (name, controls) in enumerate(zip(('Index', 'Middle', 'Ring', 'Little', 'Thumb'), fingers(side))):
        path = guide(controls, 33)
        u = np.linspace(0, 1, len(path))
        scale = [1, 1.04, .96, .81, 1.16][i]
        radius = scale*np.interp(u, [0, .24, .36, .49, .65, .77, .9, .981, 1],
                                   [5.6, 5.05, 5.36, 4.51, 4.74, 4.18, 4.14, 3.41, 1.23])
        tube(name, path, radius, skin, 'hands', 14)
        ball(name+' nail', path[-6]+[0, 3.45*scale, .3], (3*scale, 1.05, 3.8),
             nail, 'hands', 16)
        if i<4:
            band = guide([(side*(119+i*1.8), 23, 420),
                          (controls[0][0], controls[0][1]+4.0, 438),
                          (controls[1][0], controls[1][1]+4.8, controls[1][2]-1)])
            bind(name+' tendon', band, veins, 'hands', np.linspace(.49, .1, len(band)))


def shoes(side, skin, cream, leather, edge, stitching, gold):
    x = side*74
    shell('Bare ankle', [(781, x, -7, 16, 17), (803, x, -7, 16, 17),
                         (819, x, -7, 16, 19), (825, x, -4, 17, 24)], skin, 'boots', sides=36)
    heel = [(841, x, -24, 27, 25), (848, x, -25, 25, 24), (858, x, -25, 24, 23)]
    sole = [(844, x+3*side, 17, 31, 66.5), (848, x+3*side, 17, 32, 67.3),
            (853, x+3*side, 17, 30.3, 66)]
    shell('Loafer heel', heel, edge, 'boots', .63)
    shell('Loafer welt', sole, edge, 'boots', .67, sides=66)
    upper = [(813, x, -12, 17, 18), (817, x, -11, 19, 20), (823, x+side, -5, 21, 32),
             (829, x+2*side, 6, 25, 45), (840, x+3*side, 17, 30, 63),
             (846, x+3*side, 17, 31, 66)]
    surface_y = np.linspace(813, 846, 89)[:, None]
    angle = np.arange(116)[None, :]*TAU/116
    grid = section(upper, surface_y, angle, .70, .27)
    base = net('Spectator loafer', grid, cream, 'boots', caps=False)
    # A painted leather inlay shares the underlying loft, keeping its curved edges flush.
    phase = np.arctan2(np.sin(angle), np.cos(angle))
    toe_edge = 23+52*np.sin(abs(phase)*.62)**1.65
    toe = np.clip((grid[..., 1]-toe_edge)/2+.45, 0, 1)
    heel_edge = -23+5*np.cos(angle*4)
    heel_mask = np.clip((heel_edge-grid[..., 1])/1.5+.45, 0, 1)
    shade = np.maximum(toe, heel_mask)
    rgba = (1-shade[..., None])*np.asarray(cream.diffuse_color[:3])+shade[..., None]*np.asarray(leather.diffuse_color[:3])
    rgba *= (1+.075*np.sin(grid[..., 2]*.51)+.088*np.cos(angle*5))[..., None]
    paint(base, rgba, 590+int(side>0)*131, 590)
    for mask in (toe, heel_mask):
        points = []
        for j in range(angle.shape[1]):
            column = mask[:, j]
            if column.min()<.4 and column.max()>.6:
                idx = np.argmin(abs(column-.5))
                p = grid[idx, j]
                points.append(p+[.57*np.sin(angle[0,j]), .57*np.cos(angle[0,j]), -.19])
        points = np.asarray(points)
        if len(points)>4:
            angle_of = np.unwrap(np.arctan2(points[:, 0]-x, points[:, 1]-5))
            for piece in np.split(points[np.argsort(angle_of)], np.flatnonzero(np.linalg.norm(
                                       np.diff(points[np.argsort(angle_of)], axis=0), axis=1)>11)+1):
                if len(piece)>3:
                    bind('Loafer leather inlay stitch', piece, stitching, 'boots', .43)
    ring(sole, 847, stitching, 'boots', 'Saddle-stitched welt', .62)
    saddle = [(x-side*17, 22.5, 824), (x-side*8, 34, 828), (x+side*5, 37, 829), (x+side*17, 30.6, 832)]
    _, strip = ribbon('Cream saddle band', saddle, [2.1, 3.1, 3.4, .8], cream, 'boots')
    bind('Saddle edge', strip[:, 1], stitching, 'boots', .37)
    phase = np.linspace(0, TAU*1.04, 30)
    for t in (-1, 1):
        curve = np.c_[x+side*t*7+4.8*np.cos(phase), 41+t*2+2.15*np.sin(phase), 825.9+t*.8+1.9*np.sin(phase)]
        bind('Brass horsebit ring', curve, gold, 'boots', 1.16)
    bind('Brass horsebit bar', guide([(x-4, 42.9, 826.3), (x, 44, 824.7), (x+4, 43.2, 826.3)]),
         gold, 'boots', .9)


def build(pattern, skin):
    data = json.loads(pattern.read_text(encoding='utf-8-sig'))
    cream = material('Teo | open ivory shirt', 'decaab', .82)
    cream_edge = material('Teo | ivory rolled edge', 'cbb596', .83)
    velvet = material('Teo | deep petrol velvet', '16352f', .84)
    facing = material('Teo | turned lapel velvet', '1c4136', .8)
    welt = material('Teo | ochre embroidered piping', 'd18733', .69)
    light_thread = material('Teo | highlight stitch', 'e8b769', .73)
    wool = material('Teo | plum charcoal wool', '242333', .9)
    band = material('Teo | waist twill', '242331', .88)
    pick = material('Teo | dark topstitch', '423c49', .85)
    brass = material('Teo | antique brass buttons', 'bf833d', .33, .74)
    brass_dark = material('Teo | dark stamped brass', '875126', .54, .62)
    sole = material('Teo | stacked leather', '35251e', .8)
    leather = material('Teo | burnished cognac calf', '734a34', .42, coat=.26)
    shoe_cream = material('Teo | ivory calf', 'd8c5a7', .47, coat=.16)
    veins = material('Teo | warm hand tendons', 'b17856', .65)
    nail = material('Teo | satin fingernails', 'c58d75', .48, coat=.09)
    for mat, freq, depth, strength, stretch in [
        (skin, 640, .00027, .20, (1, 1, 1)), (cream, 440, .00028, .29, (1,1,.7)),
        (velvet, 475, .00047, .32, (1,1,.87)), (wool, 491, .00043, .36, (1,1,.62)),
        (leather, 421, .00038, .24, (1,1,.8)), (shoe_cream, 512, .00025, .23, (1,1,.8)),
    ]:
        relief(mat, freq, depth, strength, stretch)

    waist = [(285, 0, 1, 65, 46.3), (293, 0, 1, 67, 48), (317, 0, 1, 66, 47),
             (331, 0, 1, 71, 46.6), (342, 0, -1, 74, 47.7)]
    waist_obj = shell('Double-breasted waist facing', waist, band, 'body', .81, .35, 76)
    waist_obj['cutPanels'] = 'Double-breasted waist'
    for y in (289.5, 318, 333.7, 340):
        ring(waist, y, pick, 'body', 'Waistband topstitch', .55)
    for side, laterality in ((-1, 'left'), (1, 'right')):
        i = int(side>0)
        shirt = cloth(data, 'Shirt', side, cream, None, 12+i)
        jacket = cloth(data, 'Jacket', side, velvet, (10+i*198, 365), 16+i)
        sleeve = cloth(data, 'Sleeve', side, velvet, (408+i*225, 365), 28+i)
        pants = cloth(data, 'Trousers', side, wool, (10+i*228, 590), 40+i)
        bind('Jacket collar piping', jacket[:, 0]+[0, .72, 0], welt, 'body', 1.04)
        bind('Jacket hem piping', jacket[-2]+[0, 0, .27], welt, 'body', 1.15)
        bind('Jacket hem highlight', jacket[-4]+[0, .24, .05], light_thread, 'body', .53)
        bind('Collar break piping', jacket[1]+[0, 0, -.54], welt, 'body', .97)
        bind('Shirt placket', shirt[32:, 0]+[0, .36, .05], cream_edge, 'body', .59)
        cuff = [(407, side*126, 7.7, 15.9, 15.9), (412, side*125.8, 8, 16.8, 17.0),
                (415, side*125.5, 8.5, 16.4, 16.8), (419, side*125, 9, 15, 16)]
        obj = shell('Ivory shirt cuff', cuff, cream, 'arm', .86, .27, 64)
        obj['cutPanels'] = 'Ivory cuff '+laterality
        ring(cuff, 417, cream_edge, 'arm', 'Under-cuff finish', .54)
        for idx in (-7, -14):
            bind('Cuff embroidered band', np.vstack([sleeve[idx], sleeve[idx, 0]]), welt, 'arm', .98)
        for y in (391, 402):
            ball('Sleeve brass button', (side*144.2, 11, y), (1.38, 1.93, 2.15), brass, 'arm', 14)

        turnup = [(763, side*73, -7.3, 31, 29.3), (769, side*73, -7.3, 32.7, 29.3),
                  (782, side*74.2, -7, 31, 29.1), (793, side*74.2, -7, 29.2, 27.4)]
        y = np.linspace(763, 793, 46)[:, None]
        a = (np.arange(164)*TAU/164)[None, :]
        grid = section(turnup, y, a, .84, .67)
        obj = net('Folded trouser cuff', grid, wool, 'legs', caps=False)
        obj['cutPanels'] = 'Turnup '+laterality
        pinstripe(grid, wool, a, 51+i, (10+i*180, 821), obj, True)
        for y in (768, 790):
            ring(turnup, y, pick, 'legs', 'Turnup sewing', .56)
        bind('Trouser outer seam', pants[7:, pants.shape[1]//4]+[side*.42, 0, 0], pick, 'legs', .51)
        for x in (side*23,):
            for y in (297, 313, 331):
                d = 1+47.5*np.sqrt(1-(x/67)**2)
                ball('Double waist brass button', (x, d+1.4, y), (3.6, 2.0, 3.8), brass, 'body', 20)
                ball('Button stamped eye', (x, d+3.24, y), (.87, .38, .89), brass_dark, 'body', 14)
        shoes(side, skin, shoe_cream, leather, sole, cream_edge, brass)
        hands(side, skin, veins, nail)

        collar, leaf = ribbon('Open ivory collar', [(side*3, -36, 129), (side*25, -18, 143),
              (side*27, 13, 146), (side*37, 37, 156), (side*52, 43, 174)],
              [5.3, 7.6, 10.5, 11.2, .3], cream, 'body')
        collar['cutPanels'] = 'Spread collar '+laterality
        bind('Ivory collar facing edge', leaf[:, 2 if side==1 else -3], cream_edge, 'body', .49)
        lapel, leaf = ribbon('Copper-bound lapel', [(side*28, -21, 143), (side*37, 6, 152),
              (side*52, 34, 171), (side*47, 44, 199), (side*42, 48, 222)],
              [3.7, 6.2, 6.9, 5.1, .38], facing, 'body')
        lapel['cutPanels'] = 'Bound lapel '+laterality
        bind('Lapel flat brass cord', leaf[:, 2 if side==1 else -3], welt, 'body', .87)

    for y in (247, 263, 278):
        ball('Ivory shirt button', (2.35, 49.8-.06*(y-247), y), (1.9, 1.0, 2.2), cream_edge, 'body', 16)
