"""Fog Index’s original facial surfaces, projected pigmentation and eyewear."""

import bpy
import numpy as np
from mesh import TAU, ball, freckles, guide, material, micro_relief, net, paint, spline, tube


HEAD = [
    (30, .4, -10, .7), (33, 17, -10, 22), (40, 27, -10, 31),
    (50, 32, -10, 35), (61, 33, -10, 36), (73, 32, -9, 36),
    (82, 32, -7, 35), (91, 31, -6, 35), (101, 30, -4, 33),
    (110, 28, -2, 29), (119, 25, 2, 26), (125, 18, 7, 20),
    (129, 9, 14, 11), (131, .7, 18, 2),
]


def front_depth(x, y):
    width, center, radius = np.moveaxis(spline(HEAD, y), -1, 0)
    front = np.maximum(.002, 1 - (x / width) ** 2)
    ax = np.abs(x)

    def oval(px, py, wx, wy):
        return np.exp(-((ax - px) / wx) ** 2 - ((y - py) / wy) ** 2)

    relief = (4.6 * oval(20, 88, 10, 12) - 5.0 * oval(13.4, 76.6, 8.5, 4.9)
              + 4.1 * oval(14, 69, 12, 4.9) + 2.1 * oval(4, 73, 5, 10)
              + 8.3 * oval(0, 86, 4.0, 12.8) + 9.1 * oval(0, 94, 5.1, 5.8)
              + 3.3 * oval(4.4, 96, 2.6, 3.4) + 1.7 * oval(6, 104, 9, 7.0)
              - 1.9 * oval(0, 115, 8.7, 2.5) + 5.0 * oval(0, 123, 12, 5.0)
              + 2.6 * oval(23, 112, 7, 7) - .78 * oval(0, 101, 1.0, 4.0))
    return center + radius * front ** .43 + relief * front ** .36


def sample_photo(reference, grid, skin):
    image = bpy.data.images.load(str(reference.resolve()), check_existing=True)
    width, height = image.size
    values = np.empty(width * height * 4, 'f')
    image.pixels.foreach_get(values)
    pixels = values.reshape(height, width, 4)
    x, depth, y = np.moveaxis(grid, -1, 0)
    px = (666 + x * 8.1) * width / 1312
    py = np.interp(y, [48, 60, 68, 76, 95, 107, 119, 129, 131],
                   [282, 354, 434, 488, 638, 744, 810, 888, 907]) * height / 1199
    py = np.clip(height - py - 1, 0, height - 1.001)
    px = np.clip(px, 0, width - 1.001)
    ix, iy = px.astype(int), py.astype(int)
    u, v = (px - ix)[..., None], (py - iy)[..., None]
    photo = ((pixels[iy, ix, :3] * (1-u) + pixels[iy, ix+1, :3] * u) * (1-v)
             + (pixels[iy+1, ix, :3] * (1-u) + pixels[iy+1, ix+1, :3] * u) * v)
    cheek = pixels[int(height*.505):int(height*.525), int(width*.594):int(width*.621), :3].mean((0, 1))
    photo *= np.asarray(skin.diffuse_color[:3]) / np.maximum(.02, cheek)
    edge = np.clip((y-57)/8, 0, 1) * np.clip((132-y)/6, 0, 1)
    fringe = np.clip((x + 14) / 12 + (y - 66) / 20, 0, 1)
    eyes = np.exp(-((abs(x)-13.1)/8.6)**8-((y-76)/3.3)**8)
    lips = np.exp(-(x/10.5)**8-((y-107.5)/3.8)**8)
    blend = (edge * fringe * np.clip((depth-5)/19, 0, 1)
             * np.clip((31-abs(x))/7, 0, 1) * (1-.97*eyes) * (1-.82*lips))
    pigment = freckles(grid, skin, 61659, .21)
    return pigment * (1-blend[..., None]) + photo * blend[..., None]


def mouth_and_ears(skin):
    lip = material('Fog | natural muted lip', 'a56759', .55, finish=190)
    dry = material('Fog | vermilion fold', '895245', .59, finish=190)
    shadow = material('Fog | lip closure and nostrils', '643b2d', .71, finish=190)
    ear = material('Fog | skin in pinna shadow', '99604c', .65, finish=190)
    metal = material('Fog | brushed earring silver', 'adb2b3', .27, .84)
    u = np.linspace(-1, 1, 46)
    x = .19 + 10.7*u
    line = 107.3 + .43*u**2 - .22*np.cos(TAU*u) + .16*u
    for sign, thickness, mat in [(-1, 2.9, dry), (1, 3.38, lip)]:
        t = np.linspace(0, 1, 15)[:, None]
        y = line + sign*t*thickness*(1-u*u)**.82
        bulge = (1-t*t)*(.55 + .72*np.sin(np.pi*t))*(1-u*u)**.71
        d = front_depth(x, y) + bulge
        net('Upper lip' if sign < 0 else 'Lower lip', np.stack([x+0*t, d, y], -1), mat, 'head', wrap=False)
    tube('Fine lip closure', np.c_[x, front_depth(x, line)+.57*(1-u*u)**.72, line], .06+.15*(1-u*u), shadow, 'head')
    for side in (-1, 1):
        nose_x, nose_y = side*4.27, 96.1
        ball('Nostril orifice', (nose_x, front_depth(nose_x, nose_y)+.12, nose_y), (1.41,.32,.62), shadow, 'head', 18)
        ball('Sculpted angular pinna', (side*31.7, -5.4, 97), (6.0,7.2,12.7), skin, 'head', 32)
        angle = np.linspace(-1.42, 4.62, 49)
        rim = np.c_[side*(35.5+1.23*np.cos(angle)-.59*np.sin(angle)), -5+5.01*np.cos(angle), 96.2+10.45*np.sin(angle)]
        tube('Pinna helix', rim, .93+.33*np.sin(np.linspace(0,np.pi,len(angle))), skin, 'head', 11)
        ball('Ear concha', (side*36.2, -2.3, 99), (1.15,2.65,4.71), ear, 'head', 20)
        ball('Pinna tragus', (side*35.9, .44, 99.2), (1.51,1.61,1.92), skin, 'head', 18)
        for k in range(3 if side == 1 else 2):
            a = np.linspace(.12, TAU+.12, 38)
            hoop = np.c_[side*(36.6+k*1.05+(2.45-.14*k)*np.sin(a)),
                         -1.5-3.01*k+(1.42+.12*k)*np.sin(a), 108.8-4.57*k-(4.19-.35*k)*np.cos(a)]
            tube('Silver ear piercing', hoop, .87-.12*k, metal, 'head', 10, closed=True)


def eyewear():
    black = material('Fog | injected graphite glasses', '252827', .27, .19, .26)
    nickel = material('Fog | nickel eyewear hinge', 'a5a7a5', .24, .68)
    lens = material('Fog | charcoal optical lens', '2d3230', .19, .29, .32, finish=254)
    for side in (-1, 1):
        # The lens follows the forehead toward the temples, with rounded corners.
        a = np.linspace(0, TAU, 96)
        contour_x = side*(17.15 + 13.7*np.sign(np.cos(a))*abs(np.cos(a))**.58)
        contour_y = 77.4 + 6.4*np.sign(np.sin(a))*abs(np.sin(a))**.62 - .07*(abs(contour_x)-17)
        t = np.linspace(.003, 1, 23)[:, None]
        x = side*17.15 + t*(contour_x-side*17.15)
        y = 77.4 + t*(contour_y-77.4)
        d = 38.5 - .015*x*x + .28*np.cos(np.pi*t/2)
        net('Smoke lens with curved base', np.stack([x, d, y], -1), lens, 'head', caps=False)
        tube('Slim rounded graphite frame', np.c_[contour_x, d[-1], contour_y], 1.24, black, 'head', 12, closed=True)
        hinge = guide([(side*30,24.5,75.9),(side*34.6,13.3,77.4),(side*35.5,2.4,81.3),
                       (side*34.4,-10.1,84.5),(side*34.9,-13.7,89.2)], 31)
        tube('Eyewear temple and ear tip', hinge, np.linspace(1.92,1.28,len(hinge)), black, 'head', 12)
        ball('Metal temple hinge detail', (side*31.2,23.1,76), (2.24,1.39,.74), nickel, 'head', 12)
    tube('Raised nose bridge', guide([(-4.9,38.0,75.1),(0,41.0,73.1),(4.9,38.0,75.1)], 31), 1.37, black, 'head', 13)


def build(skin, reference):
    y = np.linspace(HEAD[0][0], HEAD[-1][0], 230)[:, None]
    a = np.arange(472)[None, :]*TAU/472
    width, center, radius = np.moveaxis(spline(HEAD, y), -1, 0)
    x = width * np.sin(a)
    depth = np.where(np.cos(a)>=0, front_depth(x, y), center+radius*np.cos(a))
    grid = np.stack((x, depth, y+0*a), -1)
    face = net('Fog Index portrait surface', grid, skin, 'head')
    face['surfaceProfile'] = 'skin'
    face['lod'] = 11700
    paint(face, sample_photo(reference, grid, skin), 16, 142)
    mouth_and_ears(skin)
    eyewear()
