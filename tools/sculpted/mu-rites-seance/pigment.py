"""Canvas pigments and the moth and moon printed across the sewn back."""

import numpy as np

from mesh import guide, linear, paint


def pigment(hex_colour):
    return linear(np.array(list(bytes.fromhex(hex_colour)))/255)


def polygon(x, y, points):
    inside = np.zeros(x.shape, dtype=bool)
    for (a, b), (c, d) in zip(points, np.roll(points, -1, axis=0)):
        if b != d:
            inside ^= ((b > y) != (d > y)) & (x < a+(y-b)*(c-a)/(d-b))
    return inside


def moth(rgb, x, y, back):
    ochre = pigment('c4ae86')
    dark = pigment('302922')
    age = pigment('908065')

    def fill(points, shade):
        rgb[polygon(x, y, points)&back] = shade

    def line(controls, radius, shade):
        path = guide(controls, 26)
        for a, b in zip(path, path[1:]):
            direction = b-a
            t = np.clip(((x-a[0])*direction[0]+(y-a[1])*direction[1])/np.dot(direction, direction), 0, 1)
            rgb[((x-a[0]-t*direction[0])**2+(y-a[1]-t*direction[1])**2<radius**2)&back] = shade

    ellipse = np.hypot(x/18.6, (y-167)/17.5)
    offset = np.hypot((x+1.6)/14.6, (y-161)/15.2)
    rgb[(ellipse<1)&(offset>1)&back] = ochre
    for a, b, r in [(0, 145, 2), (31, 164, 2.5), (-31, 164, 2.5),
                    (46, 167, 3.6), (-46, 167, 3.6), (58, 175, 2.7), (-58, 175, 2.7)]:
        fill([(a, b-r), (a+r, b+.16*r), (a, b+r), (a-r, b+.21*r)], ochre)

    upper = [(5, 205), (18, 198), (43, 190), (65, 187), (80, 191), (85, 198),
             (80, 208), (66, 218), (52, 222), (41, 221), (25, 218), (7, 212), (5, 205)]
    lower = [(7, 214), (22, 215), (35, 223), (52, 232), (55, 239), (47, 244), (33, 243),
             (23, 239), (16, 231), (7, 214)]
    for side in (1, -1):
        def bend(points):
            return [(side*a, b+(side<0)*.4*np.sin(a*.2)) for a, b in points]

        for wing in (lower, upper):
            fill(guide(bend(wing), 55), ochre)
        line(bend([(11, 211), (29, 206), (58, 199), (79, 197)]), 1.15, dark)
        line(bend([(18, 212), (39, 211), (61, 209), (73, 202)]), 1.1, age)
        line(bend([(12, 211), (31, 201), (57, 193), (76, 193)]), .88, dark)
        line(bend([(15, 215), (34, 219), (58, 217), (71, 211)]), .8, dark)
        line(bend([(20, 221), (33, 229), (46, 238)]), .95, dark)
        line(bend([(15, 221), (24, 232), (32, 240)]), .8, dark)
        line(bend([(23, 220), (38, 225), (49, 233)]), .77, age)
        line(bend([(6, 196), (15, 190), (19, 183), (18, 179)]), .66, ochre)
        line(bend([(6, 223), (12, 238), (15, 251)]), .62, ochre)
        line(bend([(7, 219), (17, 227), (24, 250)]), .62, ochre)

    fill(guide([(0, 189), (7, 192), (10, 203), (8, 219), (9, 235), (6, 250),
                (2, 269), (0, 281), (-4, 266), (-7, 249), (-9, 234),
                (-8, 218), (-10, 204), (-7, 193), (0, 189)], 55), ochre)
    for h, w in [(225, 8), (231, 8), (239, 7), (246, 6), (253, 5), (260, 4), (269, 3)]:
        line([(-w, h-1), (0, h+1), (w, h-1)], .9, dark)
    left_eye = np.hypot((x+3.5)/2.5, (y-200)/3.6)
    right_eye = np.hypot((x-3.1)/2.4, (y-200)/3.5)
    rgb[((left_eye<1)|(right_eye<1))&back] = dark
    fill([(-2, 207), (2, 207), (0, 204)], dark)
    line([(-5, 210), (0, 214), (5, 210)], .9, dark)
    line([(-.5, 218), (0, 241), (0, 266)], .55, age)


def fabric(obj, grid, mat, swatch, seed, profile='canvas', artwork=None, wrap=True):
    rows, columns = np.mgrid[:grid.shape[0], :grid.shape[1]]
    x, d, y = np.moveaxis(grid, -1, 0)
    rng = np.random.default_rng(seed)
    wind = .19*np.sin(.11*y+d*.08)+.15*np.cos(.35*x+.24*y+.42*d)
    weave = .055*np.cos(2.5*rows+.41*columns)+.064*np.sin(2.75*columns-.39*rows)
    cloud = .072*np.sin(.21*x-.082*y+.43*np.sin(.91*d))+.085*np.sin(.24*d-.32*y+.53*np.sin(x*.6))
    multiplier = 1+wind+weave+cloud+rng.normal(0, .065, x.shape)
    rgb = np.broadcast_to(mat.diffuse_color[:3], (*x.shape, 3)).copy()
    if artwork:
        artwork(rgb, x, y)
    dust = (.0052 if profile != 'reflective' else .009)*np.maximum(0, wind+cloud-.03)
    rgb = rgb*multiplier[..., None]+dust[..., None]*np.array([1.0, .59, .27])
    paint(obj, rgb, *swatch, wrap=wrap)
    obj['surfaceProfile'] = profile
