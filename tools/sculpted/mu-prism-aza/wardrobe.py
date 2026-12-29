"""Fit GarmentCode panels to the sculpt and build Aza's stage hardware."""

import json
from math import pi

import numpy as np

from mesh import SCALE, TAU, ball, material, net, paint, section, shell, spline, tube

BODY = [
    (120, 0, -5, 18, 23), (143, 0, -7, 20, 23),
    (157, 0, -7, 24, 24), (174, 0, -8, 54, 35),
    (193, 0, -7, 83, 45), (212, 0, 0, 73, 47),
    (233, 0, 5, 66, 47), (256, 0, 0, 60, 44),
    (279, 0, -2, 52, 40), (301, 0, -2, 54, 40),
]


def draft_rows(draft, name, side=1):
    cut = draft['cuts'][name]
    panel = draft['pattern']['panels'][cut['panels'][0]]
    widths = [vertex[0] for vertex in panel['vertices'][1:-1]]
    count = len(cut['panels'])
    rows = []
    for (y, x, d, ratio), width in zip(cut['sections'], widths):
        a = np.linspace(0, TAU, 361)
        perimeter = np.hypot(np.diff(np.cos(a)), np.diff(ratio*np.sin(a))).sum()
        radius = count*width/(100*SCALE*perimeter)
        rows.append([y, side*x, d, radius, radius*ratio])
    return rows


def build(pattern_file, skin, silver, pearl, sole):
    dress = material('Aza | cobalt coated stretch satin', '203db5', .295, .25, .37)
    bound = material('Aza | cobalt binding', '19266d', .38, .12)
    modesty = material('Aza | matte ink mesh inset', '161921', .63)
    chrome = material('Aza | brushed platinum', 'b1a8ad', .31, .73)
    gunmetal = material('Aza | boot welt', '4e4954', .54, .27)
    foil = material('Aza | opal laser foil', 'd2cadc', .29, .45, .35)
    gem = material('Aza | ruby prism', 'd12777', .23, .37, .53)
    draft = json.loads(pattern_file.read_text())
    blue = np.asarray(dress.diffuse_color[:3])

    def bust(points, angle, amount):
        x, d, y = np.moveaxis(points, -1, 0)
        return points+np.stack([
            0*x, amount*np.exp(-((y-221)/32)**2 - ((abs(x)-35)/28)**2)*np.maximum(0, np.cos(angle)),
            0*x,
        ], axis=-1)

    body_h = np.linspace(BODY[0][0], 239, 60)[:, None]
    body_a = np.arange(96)[None, :]*TAU/96
    net('Neck and shoulders', bust(section(BODY, body_h, body_a), body_a, 8.3), skin, 'body')
    # Armholes rise from the side seam, while the two front edges make the tapered plunge.
    bodice = draft_rows(draft, 'Halter')
    v = np.linspace(0, 1, 206)[:, None]
    u = np.linspace(0, 1, 200)[None, :]
    straight = 153+v*(316-153)
    plunge = np.asarray(draft['cuts']['Halter']['details']['plungeWidths'])
    cut_width = np.interp(straight, [153, 175, 201, 226, 253, 283], plunge)
    opening = np.arcsin(np.clip(cut_width/spline(bodice, straight)[..., 2], 0, .98))
    a = opening+u*(TAU-2*opening)
    armhole = 62*np.sin(a)**10
    y = straight+(1-v)**2*armhole
    p = bust(section(bodice, y, a, folds=.75), a, 13.8)
    # Push the racerback over the shoulder blades and leave the deltoids free.
    _, back_center, shoulder_width, back_depth = np.moveaxis(spline(BODY, np.clip(y, 120, 301)), -1, 0)
    back_edge = back_center-back_depth*np.sqrt(np.maximum(0, 1-(p[..., 0]/shoulder_width)**2))
    blade_fit = np.maximum(0, p[..., 1]-back_edge+2.6)
    back_mask = np.clip(-np.cos(a)*5, 0, 1)*np.clip((248-y)/12, 0, 1)
    p[..., 1] -= blade_fit * back_mask
    obj = net('Halter satin', p, dress, 'uniform', wrap=False)
    scatter = (.08*np.cos(4*a+.055*y)+.025*np.sin(80*a+.53*y))[..., None]
    paint(obj, blue*(1+scatter), 332, 148, wrap=False)
    for column in (0, -1):
        pipe = p[:171:2, column]+[0, .7, 0]
        tube('Plunge binding', pipe, .90, pearl, 'uniform', 8)
    for side in [-1, 1]:
        col = 29 if side > 0 else 170
        curve = p[11::3, col]+[side*.56, .34, 0]
        tube('Bodice princess piping', curve, 1.05, pearl, 'uniform', 8)
    row = p[0, 5:-5]
    separated = row[::2].copy()
    separated[:, 1] += .8*np.cos(a[0, 5:-5:2])
    tube('Armhole piping', separated, .9, pearl, 'uniform', 8)
    y = np.linspace(210, 285, 32)[:, None]
    u = np.linspace(-1, 1, 34)[None, :]
    width = np.interp(y, [210, 226, 253, 283], [24, 20, 14, .5])
    x = width*u
    a = np.arcsin(x/spline(bodice, y)[..., 2])
    p = bust(section(bodice, y, a), a, 12.15)
    p[:, :, 2] += 3.9*(1-u*u)*np.exp(-((y-212)/10)**2)
    net('Plunge opaque mesh', p, modesty, 'uniform', wrap=False)

    shell('High collar', [(144, 0, -7, 21.5, 24.5), (150, 0, -7, 23, 26),
                          (168, 0, -6, 27, 28)], dress, 'body', .92)
    collar = [(144, 0, -7, 21.5, 24.5), (150, 0, -7, 23, 26), (168, 0, -6, 27, 28)]
    for y in (145, 166.8):
        a = np.linspace(0, TAU, 52)
        trim = section(collar, y, a, .92)+np.c_[.64*np.sin(a), .64*np.cos(a), 0*a]
        tube('Collar edging', trim, 1.1, pearl, 'body', closed=True)

    def heart(name, p, width, height, mat, radius, part):
        t = np.linspace(0, TAU, 74)
        x = np.sin(t)**3
        y = -(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))/16
        path = np.asarray(p)+np.c_[width*x, 1.9*np.cos(2*t), height*y]
        tube(name, path, radius, mat, part, 13, closed=True)
        return path

    little = heart('Collar crest setting', (0, 20, 157), 8.8, 8.4, silver, 1.18, 'body')
    points = np.r_[little[:-1]+[0, .2, 0], [[0, 25, 158]]]
    triangles = np.array([(i, (i+1)%(len(points)-1), len(points)-1) for i in range(len(points)-1)])
    from mesh import surface
    surface('Heart-cut pink crystal', points, triangles, gem, 'body')

    hip_rows = draft_rows(draft, 'Hip')
    flares = draft_rows(draft, 'Flare')
    belt_rows = [(301, 0, -3, 59.5, 45), (305, 0, -3, 60.5, 46),
                 (318, 0, -4, 63.7, 47.4), (329, 0, -4, 67.7, 50.5)]
    shell('Silver waist belt', belt_rows, chrome, 'uniform', .91, .14)
    for y in (304, 326):
        a = np.linspace(0, TAU, 80)
        tube('Fine parallel belt welt', section(belt_rows, y, a, .91)+[0, .28, 0],
             .8, pearl, 'uniform', 7, closed=True)
    for y, index in [(310, 1.2), (322, 1.14)]:
        for i in np.r_[np.linspace(.4, 2.9, 8), np.linspace(-2.9, -.4, 8)]:
            p = section(belt_rows, y, i, .91)+[index*np.sin(i), index*np.cos(i), 0]
            ball('Belt rivet', p, (1.7, 1.3, 1.7), silver, 'uniform', 12)
    heart('Open heart buckle', (0, 47, 325), 23, 22, silver, 5.2, 'uniform')
    heart('Heart buckle inset ridge', (0, 51.6, 325), 23, 22, pearl, 1.55, 'uniform')

    for side in (1, -1):
        y = np.linspace(324, 821.7, 415)[:, None]
        a = np.arange(180)[None, :]*TAU/180
        rows = [[yy, side*xx, d, w, f] for yy, xx, d, w, f in flares]
        p = section(rows, np.maximum(y, rows[0][0]), side*a, .94)
        delta = np.clip((442-y)/39, 0, 1)
        delta = delta*delta*(3-2*delta)
        # The inside leg seam closes along centre front and centre back through the rise.
        hip_a = np.interp(a, [0, pi/2, pi, 3.77, 5.65, TAU], [.53, pi/2, 2.61, pi, 0, .53])
        hip = section(hip_rows, np.clip(y, 303, 439), side*hip_a, .94)
        hip[..., 0] *= (a<3.77)|(a>5.65)
        p = (1-delta[..., None])*p+delta[..., None]*hip
        active_fold = np.exp(-((y-559)/45)**2)+.45*np.exp(-((y-422)/60)**2)
        fold = (1.05*np.sin(.247*y+6.8*np.sin(a))+.69*np.cos(.121*y+4*a))*active_fold
        flare = np.clip((y-578)/241, 0, 1)
        drape = flare*(2.8*np.sin(8*a+.012*y)+1.8*np.cos(5*a-.015*y))
        p += np.stack([side*(fold+drape)*np.sin(a), (fold+drape)*np.cos(a), .6*fold+.9*drape], -1)
        opal_span = draft['cuts']['Flare']['details']['insertArc']
        tip = draft['cuts']['Flare']['details']['insertTip']
        opal_width = opal_span*np.clip((y-tip)/(822-tip), 0, 1)**.84
        opal_at = .57+.15*flare
        rear_at = 2.61-.15*flare
        insert_near = abs(a-opal_at)
        insert_far = abs(a-rear_at)
        insert = (y >= tip)&((insert_near < opal_width*.53)|(insert_far < opal_width*.48))
        piping = (np.minimum(abs(insert_near-opal_width*.53), abs(insert_far-opal_width*.48)) < .027)&(y > tip)
        piping |= (y <= tip)&((insert_near < .027)|(insert_far < .027))
        vals = blue*(1+.12*np.sin(8*a+.11*y)[..., None]+.035*np.sin(68*a+.48*y)[..., None])
        chroma = .48+.49*np.sin(10.4*a-.11*y+2.6*np.sin(7*a+.04*y))
        tiles = .5+.5*np.sin(27*a+.103*y)*np.sin(19*a-.022*y)
        opal = np.stack([
            .43+.55*chroma, .39+.53*(1-chroma*tiles), .55+.42*tiles,
        ], axis=-1)
        colors = np.where(insert[..., None], opal, vals)
        colors = np.where(piping[..., None], [.76, .75, .78], colors)
        obj = net('Flared leg', p, dress, 'legs')
        paint(obj, colors, 558 if side == 1 else 780, 148)
        obj.data.materials.append(foil)
        # Assign reflective foil only within panel seams. Preserve the painted base in both finishes.
        quad = insert[:-1]&insert[1:]&np.roll(insert[:-1], -1, axis=1)&np.roll(insert[1:], -1, axis=1)
        obj.data.polygons.foreach_set('material_index', np.r_[quad.flatten(), [0, 0]].astype(int))
        painted_foil = foil.copy()
        obj.data.materials[1] = painted_foil
        n = painted_foil.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name = 'Complexion'
        painted_foil.node_tree.links.new(n.outputs['Color'], painted_foil.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
        for edge in (opal_at, rear_at):
            for bound_side in (-1, 1):
                column = np.minimum(179, np.rint((edge+bound_side*opal_width*.51)[:, 0]*180/TAU).astype(int))
                indices = np.r_[np.arange(0, 414, 2), 414]
                if bound_side < 0:
                    indices = indices[y[indices, 0] > tip+14]
                position = p[indices, column[indices]]+np.c_[side*1.1*np.sin(edge[indices, 0]), 1.1*np.cos(edge[indices, 0]), 0*indices]
                tube('Silver godet piping', position, .68, pearl, 'legs', 7)
        tube('Stitched flare hem', np.r_[p[-1], p[-1, :1]][::2]+[0, 0, 1.2], 1.65, bound, 'legs', closed=True)

    build_arms(skin, silver, pearl, foil)
    for side in (-1, 1):
        x = side*101
        shell('Ankle boot', [(782, x, -8, 28, 33), (797, x, -10, 30, 32),
                            (818, x, -3, 28, 36), (836, x, 15, 31, 57),
                            (850, x, 18, 33, 62)], chrome, 'boots', .63, .5)
        shell('Wide squared toe', [(835, x, 40, 25, 39), (843, x, 45, 32, 43),
                                   (852, x, 45, 32, 43)], pearl, 'boots', .62)
        shell('Thin boot sole', [(847, x, 22, 33, 64), (853, x, 23, 35, 64),
                                 (859.8, x, 25, 34, 62)], sole, 'boots', .6)
        shell('Squared dance heel', [(826, x, -32, 23, 20), (851, x, -31, 23, 20),
                                     (860.7, x, -31, 24, 22)], gunmetal, 'boots', .48)
        angle = np.linspace(-.93, .93, 34)
        tube('Toe cap seam', np.c_[x+28*np.sin(angle), 44+43*np.cos(angle),
                                   841+5*abs(np.sin(angle))], .77, silver, 'boots')


def arm_rows(side):
    return [(175, side*55, -9, 3, 8), (183, side*73.5, -7, 15, 20),
            (189, side*84, -6, 21, 25),
            (207, side*89, -3, 24, 28), (233, side*94, -3, 23, 27),
            (260, side*102, -2, 18, 23), (286, side*110, -1, 17, 21),
            (316, side*121, 1, 15, 19), (337, side*128, 2, 17, 20),
            (365, side*136, 4, 15, 18), (400, side*146, 7, 12, 15),
            (427, side*150, 10, 10.8, 14), (440, side*152, 10, 10.5, 13)]


def fingers(side):
    points = []
    for index, (d, y, length) in enumerate([(20, 467, 28), (12, 469, 33),
                                            (4, 468, 30), (-4, 466, 24)]):
        points.append([(side*(152+index*1.8+2.3*np.sin(pi*t)-6.3*t*t), d+2.5*t, y+length*t)
                       for t in (0, .42, .76, 1)])
    points.append([(side*x, d, y) for x, d, y in [(147, 19, 449), (143, 23, 460),
                                                  (141, 26, 471), (142, 26, 480)]])
    return points


def build_arms(skin, silver, pearl, foil):
    nail = material('Aza | plum lacquer', '784157', .28, .13)
    skin_rgb = np.asarray(skin.diffuse_color[:3])
    for side in (-1, 1):
        rows = arm_rows(side)
        y = np.linspace(rows[0][0], rows[-1][0], 183)[:, None]
        a = np.arange(92)[None, :]*TAU/92
        p = section(rows, y, a, .97)
        flex = np.exp(-((y-321)/15)**2)
        p[..., 1] += 1.25*flex*np.cos(a-.8)
        arm = net('Deltoid and arm', p, skin, 'arm')
        mottling = .036*np.cos(4.1*y+.4*p[..., 0])+.022*np.sin(2.3*y)*np.cos(24*a)
        colour = skin_rgb*(.90+.12*np.cos(a)+.045*np.cos(3*a)+mottling)[..., None]
        paint(arm, colour, 16 if side == -1 else 131, 378)
        band = [(235, side*95, -3, 23, 27), (239, side*96, -3, 24, 28),
                (253, side*100, -2, 22, 25), (257, side*101, -2, 20, 24)]
        shell('Upper arm silver bangle', band, silver, 'arm', .92, levels=20)
        wrist = [(371, side*138, 5, 18, 21), (376, side*139, 5, 20, 22),
                 (397, side*145, 7, 19, 21), (417, side*150, 9, 17, 20),
                 (428, side*152, 10, 16, 19)]
        yy = np.linspace(371, 428, 56)[:, None]
        aa = np.arange(80)[None, :]*TAU/80
        cuff = net('Iridescent cuff', section(wrist, yy, aa, .76), foil, 'arm')
        c = np.sin(4*aa+.082*yy)
        tint = np.stack([.63+.30*c, .72+.21*np.cos(3*aa+.056*yy), .83+.12*np.sin(5*aa+.031*yy)], -1)
        paint(cuff, tint, 16 if side == -1 else 118, 590)
        for z in (375, 423):
            delta = side*(139 if z == 375 else 151)
            d = 5 if z == 375 else 10
            w = 21 if z == 375 else 18.6
            shell('Machined cuff rim', [(z-4, delta, d, w-1, w),
                                        (z-2, delta, d, w, w+1),
                                        (z+3, delta, d, w, w+1),
                                        (z+4, delta, d, w-1, w)], silver, 'arm', .8, sides=48)
        shell('Dark cuff lining', [(420, side*151, 9, 14, 17), (427, side*152, 10, 15.5, 19),
                                  (429.4, side*152, 10, 15, 18)], nail, 'arm', .83, sides=40)
        for angle in (0.26, 1.31, 2.37, 3.41, 4.46, 5.50):
            path = section(wrist, np.linspace(379, 420, 20), angle, .76)
            path += [np.sin(angle)*.5, np.cos(angle)*.5, 0]
            tube('Cuff rib', path, .83, pearl, 'arm')
        shell('Palm', [(427, side*151, 10, 10.4, 12.9), (444, side*154, 9, 12.4, 16.3),
                       (460, side*155, 8, 13, 18.4), (468, side*154, 8, 10.8, 15)],
              skin, 'hands', .79)
        for j, (name, control) in enumerate(zip(('index', 'middle', 'ring', 'little', 'thumb'), fingers(side))):
            route = np.asarray(control)
            path = spline([(t, *p) for t, p in zip((0, .42, .76, 1), route)], np.linspace(0, 1, 23))
            width = np.linspace(5.4 if j == 4 else 4.45-j*.22, 3.63 if j == 4 else 2.82-j*.19, len(path))
            tube(name, path, width, skin, 'hands', 12)
            x, d, y = path[-2]
            ball(name+' nail', (x+side*(2.3 if j == 4 else 2.7), d+.8, y-2.5),
                 (.85, 2.05, 3.1), nail, 'hands', 14)
