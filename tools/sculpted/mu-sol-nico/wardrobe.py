"""Drape the GarmentCode cuts and build Nico's hands, jewelry and Derby shoes."""

from math import cos, pi, sin
import json

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, tube
from portrait import bump
from printwork import shirt


def fingers(side):
    paths = [
        [(139, 30, 465), (135, 35, 478), (130, 38, 485), (126, 38, 488)],
        [(147, 28, 470), (145, 31, 486), (139, 35, 495), (135, 36, 500)],
        [(155, 24, 469), (154, 27, 485), (148, 30, 495), (143, 34, 502)],
        [(162, 18, 466), (160, 21, 482), (156, 23, 491), (150, 26, 496)],
        [(139, 23, 441), (132, 32, 450), (124, 34, 464), (120, 36, 476)],
    ]
    return [[(side*x, d, y) for x, d, y in row] for row in paths]


def garment_rows(data, name, side):
    block = data['blocks'][name]
    panels = block['panels']['left' if side>0 else 'right']
    pieces = [np.array(data['pattern']['panels'][p]['vertices'])[1:-1] for p in panels]
    y, x, d, aspect, arc = np.asarray(block['rows']).T
    width = (pieces[0][:, 0]+pieces[1][:, 0])/(2*block['quarters']*data['cm']*arc)
    heights = block['hem']-sum(piece[:, 1]-piece[-1, 1] for piece in pieces)/(2*data['cm'])
    assert np.allclose(y, heights), name
    return np.c_[y, x, d, width, width*aspect], block['power'], panels


def signed(value, power):
    return np.sign(value)*abs(value)**power


def wrinkles(h, a, folds, minor):
    wave = minor*(.58*np.sin(8*a+.037*h)+.48*np.cos(13*a-.024*h)+.31*np.sin(21*a+.032*h))
    for height, strength, tilt, breadth in folds:
        offset = (h-height+tilt*np.sin(a)+3*np.cos(3*a+h*.029))/breadth
        wave += strength*(.61*np.exp(-(offset-1)**2)-.89*np.exp(-(offset+.19)**2))
    return wave


def hem_ring(name, grid, mat, part, size=.47):
    tube(name, np.r_[grid, grid[:1]], size, mat, part, 7, closed=True)


def weave(obj, mat, height, width, swatch, seed, profile):
    rng = np.random.default_rng(seed)
    row, col = np.mgrid[:height, :width]
    threads = (.062*np.sin(2.8*col+.44*row)+.048*np.cos(2.41*row-.29*col)+
               .039*np.sin(.38*col+.13*np.sin(row*.19))+.042*np.cos(.15*col+.04*row))
    wear = .045*np.cos(.13*row+.049*col)+rng.normal(0, .042, (height, width))
    color = (1+wear+threads)[..., None]*np.asarray(mat.diffuse_color[:3])
    paint(obj, color, *swatch)
    obj['surfaceProfile'] = profile


def shirt_body(data, cotton, edge, buttons, button_hole):
    rows, power, panels = garment_rows(data, 'Camp shirt', 1)
    a = np.arange(496)[None, :]*TAU/496
    u = np.linspace(0, 1, 264)[:, None]
    h = rows[0, 0]+u*(rows[-1, 0]-rows[0, 0])
    front = np.maximum(0, np.cos(a))
    neck = 94*front**13
    h = h+neck*(1-u)**8+(7*np.sin(a)**2+2.5*np.maximum(0, -np.cos(a)))*(1-u)**8
    wave = wrinkles(h, a, [(198, 2.7, -12, 8), (251, 2.9, 18, 9), (319, 3.7, -21, 11),
                           (375, 3.72, 13, 8), (420, 2.7, 10, 6)], 1.16)
    _, d, w, f = np.moveaxis(spline(rows, h), -1, 0)
    x = (w+wave)*signed(np.sin(a), power)
    d = d+(f+wave)*signed(np.cos(a), power)
    d += 1.49*np.exp(-((x-5)/4.3)**6)*front*(.75+.25*u)
    h = h+.42*wave+1.8*u**5*np.cos(6*a)+1.38*u**4*np.sin(13*a)
    grid = np.stack([x, d, h], -1)
    shirt_body = net('Camp shirt', grid, cotton, 'body', True, False)
    shirt_body['cutPanels'] = ', '.join([*panels, *data['blocks']['Camp shirt']['panels']['right']])
    shirt_body.modifiers.new('Turned cotton edges', 'SOLIDIFY').thickness = .0022
    paint(shirt_body, shirt(grid, np.broadcast_to(np.cos(a)>0, x.shape), 20), 15, 383)
    shirt_body['surfaceProfile'] = 'shirt'

    def chest(x0, y0):
        indices = np.arange(0, 124) if x0>=0 else np.arange(495, 371, -1)
        section = grid[:, indices]
        curve = np.array([[np.interp(abs(x0), abs(row[:, 0]), row[:, i]) for i in (0, 1, 2)] for row in section])
        return np.array([x0, np.interp(y0, curve[:, 2], curve[:, 1]), y0])

    # Fine topstitch, the open collar and four pearl-colored buttons.
    for sign in (-1, 1):
        path = np.array([chest(5+sign*3.4, y) for y in np.linspace(235, 444, 100)])
        tube('Placket topstitch', path+[0, .33, 0], .23, edge, 'body', 6)
    for y in (237, 285, 339, 383):
        x0, d0, y0 = chest(5.2, y)
        ball('Cream button', (x0, d0+1.6, y0), (2.7, 1.43, 3.2), buttons, 'body', 20)
        for t in (-.64, .64):
            ball('Button hole', (x0+t, d0+2.97, y0), (.36, .18, .46), button_hole, 'body', 9)
    for s in (-1, 1):
        controls = [(s*.1, -42, 135.7), (s*28, -29, 138.8), (s*39, -2, 145), (s*39, 31, 154),
                    (s*34, 54, 166), (s*25, 68, 184), (s*10, chest(s*10, 217)[1]+1.1, 217)]
        fold = guide(controls, 62)
        top = guide([(s*.1, -51, 147), (s*41, -43, 150), (s*49, -13, 155),
                     (s*53, 29, 166), (s*58, 62, 185), (s*40, 70, 177.4),
                     (s*12, chest(s*12, 216)[1]+1, 217.2)], 62)
        w = np.linspace(0, 1, 17)[:, None, None]
        layer = fold[None]+w*(top-fold)[None]+np.sin(pi*w)*[0, 1.9, 1.1]
        collar = net('Camp collar', layer, cotton, 'neck', False)
        collar['cutPanels'] = f'Camp collar {"left" if s>0 else "right"}'
        collar.modifiers.new('Rolled collar backing', 'SOLIDIFY').thickness = .0027
        tube('Collar topstitch', top+[0, .53, .14], .34, edge, 'neck', 7)
    hem_ring('Cotton double-turned hem', grid[-2]+np.array([0, 0, -.54]), edge, 'body', .4)


def short_sleeve(data, sign, cotton, binding):
    rows, power, panels = garment_rows(data, 'Short sleeve', sign)
    u = np.linspace(0, 1, 106)[:, None]
    a = np.arange(156)[None, :]*TAU/156
    h = rows[0, 0]+u*(rows[-1, 0]-rows[0, 0])
    wave = wrinkles(h, a, [(218, 2.4, -7, 7), (251, 2.35, 13, 8), (270, 1.46, 6, 9)], .72)
    x, d, w, f = np.moveaxis(spline(rows, h), -1, 0)
    x = x+(w+wave)*signed(np.sin(a), power)
    d = d+(f+wave)*signed(np.cos(a), power)
    h = h-11*u**4*np.sin(a)+3.15*(1-u)**3*np.cos(a)+.34*wave
    grid = np.stack([sign*x, d, h], -1)
    sleeve = net('Short sleeve', grid, cotton, 'sleeve', True, False)
    sleeve['cutPanels'] = ', '.join([*panels, f'Printed sleeve facing {"left" if sign>0 else "right"}'])
    sleeve.modifiers.new('Turned sleeve facing', 'SOLIDIFY').thickness = .0029
    paint(sleeve, shirt(grid, np.broadcast_to(np.cos(a)>0, x.shape), 60+sign, sign), 532 if sign>0 else 714, 386)
    sleeve['surfaceProfile'] = 'shirt'
    hem_ring('Sleeve facing topstitch', grid[-4], binding, 'sleeve', .31)


def trousers(data, sign, linen, cuff_material, seam):
    rows, power, panels = garment_rows(data, 'Pleated linen', sign)
    u = np.linspace(0, 1, 193)[:, None]
    a = np.arange(196)[None, :]*TAU/196
    h = rows[0, 0]+u*(rows[-1, 0]-rows[0, 0])
    x, d, w, f = np.moveaxis(spline(rows, h), -1, 0)
    taper = (1-u)**1.38
    waves = wrinkles(h, a, [(472, 1.69, -18, 11), (505, 2.5, -28, 17), (546, 2.09, 26, 18),
                            (609, 2.43, 27, 17), (660, 1.85, 29, 23),
                            (731, 2.52, -27, 16), (775, 4.15, -13, 9)], 1.10)
    waves += (.96+1.17*np.sin(pi*u))*np.sin(5.5*a+.36*np.sin(h*.03)+2.2*u)
    sine, cosine = signed(np.sin(a), power), signed(np.cos(a), power)
    fold = np.exp(-((sine-.08)/.086)**2)-.77*np.exp(-((sine-.213)/.08)**2)
    fold += .93*np.exp(-((sine+.39)/.051)**2)-.82*np.exp(-((sine+.30)/.063)**2)
    waves += 8.5*taper*fold*np.maximum(0, cosine)
    crotch = np.clip((h-464)/57, 0, 1)
    crotch = crotch*crotch*(3-2*crotch)
    xp = x+(w+waves)*sine
    hip = (x+w+waves)*np.maximum(0, sine)
    xp = xp*crotch+hip*(1-crotch)
    xp = np.maximum(xp, 0)
    depth = d+(f+waves)*cosine
    height = h+.33*waves+3.2*u**6*np.cos(a+.58)
    grid = np.stack([sign*xp, depth, height], -1)
    obj = net('Pleated linen', grid, linen, 'legs', True, False)
    obj['cutPanels'] = ', '.join(panels)
    weave(obj, linen, *grid.shape[:2], (528 if sign>0 else 746, 527), 174+sign, 'linen')
    outside = grid[16:-1, 49]
    tube('Trouser outseam', outside+[sign*.24, 0, 0], .3, seam, 'legs', 6)
    band = grid[-17:].copy()
    band[..., 0] += sign*(.96+2.7*np.sin(a))
    band[..., 1] += 2.4*np.cos(a)
    band[..., 2] += 1.7*np.sin(a)+.9*np.cos(3*a)
    cuff = net('Linen turn-up', band, cuff_material, 'legs', True, False)
    cuff['cutPanels'] = f'Trouser turn-up {"left" if sign>0 else "right"}'
    cuff.modifiers.new('Folded linen allowance', 'SOLIDIFY').thickness = .0031
    hem_ring('Trouser cuff fold', band[-1], seam, 'legs', .49)
    hem_ring('Trouser cuff stitch', band[4], seam, 'legs', .28)


def arms(sign, skin, nail, joint, hair):
    rows = [(217, 128, 4, 16, 23), (246, 135, 6, 24, 27), (274, 139, 8, 26, 27),
            (304, 145, 10, 25, 25), (324, 146, 11, 24, 22), (350, 150, 13, 25, 24),
            (372, 151, 15, 25, 23), (399, 150, 16, 21, 18), (423, 150, 18, 17, 14),
            (442, 149, 20, 15, 12)]
    h, a = np.linspace(217, 442, 164)[:, None], np.arange(126)[None, :]*TAU/126
    grid = section(rows, h, a, .94, .37)
    grid[..., 0] *= sign
    obj = net('Tanned forearm', grid, skin, 'arm')
    seed = np.random.default_rng(591+sign)
    vein = np.exp(-((h-380)/36)**2)*np.sin(4*a+.089*h+np.sin(h*.08))
    redden = np.exp(-((h-321)/17)**2)*np.maximum(0, np.cos(a))
    tone = 1+seed.normal(0, .042, vein.shape)+.069*np.cos(3*a+.056*h)-.063*vein
    rgb = tone[..., None]*np.asarray(skin.diffuse_color[:3])+redden[..., None]*[.035, -.016, -.015]
    paint(obj, rgb, 16 if sign>0 else 163, 671)
    for i in range(120):
        row = seed.integers(49, 155)
        col = seed.integers(0, 126)
        base = grid[row, col]
        turn = grid[row+4, (col+2+int(i%3))%126]
        radial = np.array([sign*sin(a[0, col]), cos(a[0, col]), 0])
        path = guide([base, .55*base+.45*turn+radial*.75, turn+radial*.32], 8)
        tube('Forearm hair', path, np.linspace(.119, .029, 8), hair, 'arm', 5)

    palm = [(421, 150, 18, 16.3, 14), (431, 149, 20, 17.3, 14.3), (444, 149, 23, 19, 13.6),
            (456, 151, 25, 17.2, 12), (466, 151, 26, 15, 9.8), (472, 151, 26, 11.8, 6.7)]
    palm = [(y, sign*x, d, w, r) for y, x, d, w, r in palm]
    shell('Palm', palm, skin, 'hands', .92, .29, 44)
    digit_names = ('Index', 'Middle', 'Ring', 'Little', 'Thumb')
    for i, (name, controls) in enumerate(zip(digit_names, fingers(sign))):
        t = np.linspace(0, 1, 37)
        path = guide(controls, len(t))
        thick = (1+.078*np.cos(4*pi*t))*np.interp(t, [0, .22, .59, .89, 1], [5.25, 4.8, 3.75, 3.18, 1.15])
        thick *= (.98, 1.04, 1, .86, 1.03)[i]
        tube(name+' phalanges', path, thick, skin, 'hands', 14)
        px, pd, py = path[-5]
        ball(name+' nail', (px, pd+thick[-5]*.82, py-.19), (2.42, .92, 3.14), nail, 'hands', 16)
        for at in (11, 24):
            px, pd, py = path[at]
            line = guide([(px-thick[at]*.7, pd+thick[at]*.59, py+.44),
                          (px, pd+thick[at]*.92, py-.13),
                          (px+thick[at]*.6, pd+thick[at]*.69, py+.33)], 9)
            tube(name+' knuckle crease', line, .24, joint, 'hands', 6)


def jewelry(skin, gold, gold_high, ivory, dark):
    def links(label, controls, count, size, part):
        path = guide(controls, count)
        t = np.linspace(0, TAU, 14)
        tangent = np.gradient(path, axis=0)
        tangent /= np.linalg.norm(tangent, axis=1)[:, None]
        for i, p in enumerate(path):
            along = tangent[i]
            across = np.cross(along, [0, 1, 0] if i%2 else [0, 0, 1])
            across /= max(.001, np.linalg.norm(across))
            link = p+size*(1.31*np.cos(t)[:, None]*along+.65*np.sin(t)[:, None]*across)
            tube(label, link, size*.27, gold if i%3 else gold_high, part, 6, closed=True)

    links('Neck chain', [(-34, -17, 147), (-32, 34, 168), (-22, 56, 177), (0, 69.3, 185),
                         (20, 58, 177), (32, 34, 167), (34, -17, 147)], 49, 1.65, 'neck')
    t = np.arange(30)*TAU/30
    ring = np.stack([-150+18.1*np.sin(t), 18+14.3*np.cos(t), 425-3.1*np.sin(t)], -1)
    links('Gold curb bracelet', np.r_[ring, ring[:1]], 30, 2.41, 'arm')

    a = np.arange(112)[None, :]*TAU/112
    u = np.linspace(-4.7, 4.7, 7)[:, None]
    strap = np.stack([150+(17.5+.23*np.cos(u))*np.sin(a), 18+14.7*np.cos(a)+0*u,
                      424+u+2.8*np.sin(a)], -1)
    band = net('Gold watch band', strap, gold, 'arm', True, False)
    band.modifiers.new('Metal wrist links', 'SOLIDIFY').thickness = .002
    for i in range(0, 112, 6):
        tube('Watch link division', strap[:, i], .34, dark, 'arm', 7)
    ball('Watch case', (152, 32.6, 421.7), (10.4, 4.6, 11.8), gold, 'arm', 29)
    ball('Watch bezel', (152, 35.2, 421.5), (9.5, 2.5, 10.8), gold_high, 'arm', 28)
    ball('Ivory watch dial', (152, 36.6, 421.5), (7.8, .98, 9.1), ivory, 'arm', 25)
    for k in range(12):
        a = k*TAU/12
        ball('Watch minute marker', (152+6.79*sin(a), 37.52, 421.5+7.81*cos(a)), (.42, .16, .55), dark, 'arm', 8)
    tube('Watch hour hand', [(152, 37.6, 421.5), (149.7, 37.6, 418.7)], .41, dark, 'arm', 8)
    tube('Watch minute hand', [(152, 37.64, 421.5), (155.9, 37.64, 418.1)], .31, dark, 'arm', 8)


def shoe(side, leather, polish, sole_mat, welt, laces):
    def local(x, d, y):
        return np.array([side*(81+x+.095*d), d, y])

    # Last shaped heel-to-toe from the side and frontal silhouette, on a separate welt.
    rows = [(-42, 13, 831, 842), (-36, 26, 812, 841), (-22, 31, 808, 841),
            (0, 34, 803, 841), (21, 37, 810, 841), (37, 40, 820, 842),
            (57, 37, 826, 841), (70, 28, 829, 839), (80, 11, 834, 838), (82, .5, 836, 837)]
    depths = np.linspace(-42, 82, 70)
    a = np.arange(74)[None, :]*TAU/74
    width, top, lower = np.moveaxis(spline(rows, depths[:, None]), -1, 0)
    gx = width*signed(np.sin(a), .86)
    c = np.cos(a)
    y = lower-(lower-top)*np.maximum(0, c)**.78+2.9*np.maximum(0, -c)
    d = np.broadcast_to(depths[:, None], gx.shape)
    grid = np.stack([side*(81+gx+.095*d), d, y], -1)
    net('Derby leather upper', grid, leather, 'boots')

    p = np.arange(106)[None, :]*TAU/106
    h = np.linspace(837, 851.2, 19)[:, None]
    width = (32.8+3.7*np.maximum(np.cos(p), 0))*(1-.008*(h-837))
    d = 18+64*signed(np.cos(p), .83)
    nose = 3*np.maximum(0, np.cos(p))**4
    x = side*(81+width*signed(np.sin(p), .91)+.095*d)
    instep = 2.25*np.exp(-((d+4)/16)**2)*(h-837)/14.2
    sole = np.stack(np.broadcast_arrays(x, d, h-nose-instep), -1)
    net('Stacked leather sole', sole, sole_mat, 'boots')
    hem_ring('Double stitched welt', sole[3], welt, 'boots', .92)
    for i in range(0, 106, 2):
        j = (i+1)%106
        tube('Welt stitch', [sole[3, i]+[0, 0, -.87], sole[3, j]+[0, 0, -.82]], .29, laces, 'boots', 5)
    path = [local(v, 45-.009*v*v, 820.9+.0104*v*v) for v in np.linspace(-34, 34, 34)]
    tube('Toe-cap seam', path, .55, polish, 'boots', 7)
    for s in (-1, 1):
        path = [local(s*x, d, y) for x, d, y in [(13, -26, 810), (17, -11, 807), (22, 7, 813),
                                                    (29, 23, 821), (34, 38, 828)]]
        tube('Derby quarter seam', guide(path, 36), .65, polish, 'boots', 8)
    for i, (d0, y0) in enumerate([(11, 807.2), (19, 809.2), (27, 811.5), (35, 814.5)]):
        x = 8+i*.86
        for s in (-1, 1):
            ball('Dark eyelet', local(s*x, d0, y0+.65), (2.1, 2.22, .65), polish, 'boots', 13)
        path = [local(-x, d0, y0), local(-.9, d0+1.7, y0-2.06), local(x, d0, y0)]
        tube('Derby lace', guide(path, 19), .82, laces, 'boots', 8)
    for s in (-1, 1):
        path = [(0, 12, 806.7), (s*7.5, 9, 803.1), (s*12, 6, 806.3), (s*8, 5, 806.6), (0, 12, 806.7)]
        tube('Lace bow', guide([local(*q) for q in path], 27), .8, laces, 'boots', 8)


def build(pattern, skin):
    data = json.loads(pattern.read_text())
    cotton = material('Nico | mustard camp cotton', 'da8e0e', .72)
    binding = material('Nico | ochre hem thread', 'ae741d', .69)
    pearl = material('Nico | cream buttons and watch dial', 'e7d5b0', .31, coat=.23)
    dark = material('Nico | watch marking and button holes', '5d4432', .57)
    linen = material('Nico | ivory flax linen', 'd0bb99', .78)
    cuff = material('Nico | linen turn-ups', 'd8c6a8', .78)
    flax = material('Nico | flax topstitch', 'c1a37a', .74)
    nail = material('Nico | warm nails', 'a87461', .53, coat=.08)
    knuckle = material('Nico | knuckle folds', '8b5540', .74)
    arm_hair = material('Nico | arm hair', '5e4334', .71)
    gold = material('Nico | gold jewelry', 'b7904d', .29, .66)
    gold_high = material('Nico | polished gold facets', 'f2d189', .29, .77)
    calf = material('Nico | chestnut calfskin', '69412d', .38, coat=.27)
    polish = material('Nico | dark leather edge', '4d2c20', .48)
    sole = material('Nico | heel and leather sole', '362720', .61)
    welt = material('Nico | leather welt', '694632', .57)
    laces = material('Nico | waxed chestnut lace', '82553b', .59)
    for mat, scale, depth, strength, stretch in [(cotton, 518, .00025, .34, (1, 1, 1.35)),
                                               (linen, 442, .00032, .34, (1, 1, 1.4)),
                                               (cuff, 442, .00032, .34, (1, 1, 1.4)),
                                               (calf, 408, .00026, .26, (1, 1, .9))]:
        bump(mat, scale, depth, strength, stretch)
    shirt_body(data, cotton, binding, pearl, dark)
    for sign in (-1, 1):
        short_sleeve(data, sign, cotton, binding)
        trousers(data, sign, linen, cuff, flax)
        arms(sign, skin, nail, knuckle, arm_hair)
        shoe(sign, calf, polish, sole, welt, laces)
    jewelry(skin, gold, gold_high, pearl, dark)
