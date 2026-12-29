"""Aza's portrait, with individually swept cornrows and rope braids."""

from math import pi

import bpy
import numpy as np

from mesh import TAU, ball, frame, guide, linear, material, net, paint, spline, tube

SKULL = [
    (34, 0, -8, 5, 14), (44, -.5, -8, 24, 31),
    (57, 0, -6, 31, 37), (71, 0, -4, 33, 40),
    (83, 0, -4, 34, 40), (95, 0, -3, 33, 40),
    (106, 0, 0, 30, 38), (117, 0, 6, 26, 34),
    (127, 0, 13, 19, 30), (135, 0, 23, 11, 21),
    (138, 0, 27, 3, 10),
]


def build(reference, skin, silver):
    brown = material('Aza | sculpted ears', '935332', .59)
    umber = material('Aza | brow and shadow roots', '282024', .61)
    iris = material('Aza | chestnut iris', '513120', .23)
    pupil = material('Aza | pupils', '100e13', .19)
    sclera = material('Aza | almond sclera', 'bdaea4', .49)
    kohl = material('Aza | black kohl', '201328', .42)
    catchlight = material('Aza | eye glint', 'e6dcd1', .12)
    beard_dark = material('Aza | braid shadows', '827472', .47)
    pale = material('Aza | ivory synthetic hair', 'dfd5ca', .39)
    moon = material('Aza | pearl threads', 'f2e9e1', .38)
    pewter = material('Aza | cool silver threads', 'b7acac', .45)

    z = np.linspace(SKULL[0][0], SKULL[-1][0], 198)[:, None]
    angle = np.arange(288)[None, :]*TAU/288
    _, d, w, r = np.moveaxis(spline(SKULL, z), -1, 0)
    X = w*np.sign(np.sin(angle))*abs(np.sin(angle))**.91
    Z = z+0*angle
    facing = np.maximum(0, np.cos(angle))
    D = d+r*np.sign(np.cos(angle))*abs(np.cos(angle))**.93

    def feature(x, y, rx, ry):
        return np.exp(-((abs(X)-x)/rx)**2 - ((Z-y)/ry)**2)

    D += facing*(
        3.5*feature(17, 73, 11, 5)
        - 4.6*feature(17, 81, 8, 5)
        + 7.4*feature(1, 89, 4.5, 12)
        + 9.4*feature(0, 96, 6.1, 6.1)
        + 5.7*feature(6.7, 98, 3.4, 4.2)
        - 2.3*feature(0, 104, 5, 4)
        + 5.5*feature(22, 94, 8, 10)
        - 2.5*feature(23, 116, 7, 7)
        + 2.8*feature(0, 109, 11.5, 3.7)
        + 4.1*feature(0, 115, 10.4, 3.3)
        - 2.6*feature(0, 120, 12, 2.8)
        + 1.8*feature(0, 128, 12, 6.6)
    )
    obj = net('Portrait', np.stack([X, D, Z], -1), skin, 'head')
    image = bpy.data.images.load(str(reference))
    image.pack()
    image_width, image_height = image.size
    channels = np.empty(image_width*image_height*4, 'f')
    image.pixels.foreach_get(channels)
    photo = channels.reshape(image_height, image_width, 4)[::-1, :, :3]
    xi, yi = 242.8+X, Z
    i, j = xi.astype(int), yi.astype(int)
    projected = sum(photo[j+dy, i+dx] *
                    ((1-abs(xi-i-dx))*(1-abs(yi-j-dy)))[..., None]
                    for dx in range(2) for dy in range(2))
    projected = linear(projected)
    alpha = np.clip((facing-.29)*3.35, 0, 1)*np.clip((Z-44)/10, 0, 1)*np.clip((137-Z)/6, 0, 1)
    body_tone = np.asarray(skin.diffuse_color[:3])
    warmth = (.78+.22*facing)[..., None]*body_tone
    eye_skin = np.exp(-((abs(X)-17.6)/13.4)**6-((Z-82)/9.9)**6)
    eye_makeup = np.exp(-((abs(X)-18.5)/11)**4-((Z-78.1)/3.85)**2)
    makeup_tint = np.array([.089, .042, .067])
    eye_tone = warmth+(makeup_tint-warmth)*(.58*eye_makeup)[..., None]
    transferable = projected+(eye_tone-projected)*(.94*eye_skin)[..., None]
    shade = warmth+(transferable-warmth)*(.88*alpha[..., None])
    paint(obj, shade, 16, 148)

    # Use the same surface for both eyelids and the brow relief.
    def depth(x, y):
        iy = np.argmin(abs(Z[:, 0]-y))
        ix = np.argmin(abs(X[iy, :72]-abs(x)))
        return D[iy, ix]

    for side in [-1, 1]:
        ball('Helix', (side*32.6, -3.4, 99), (5.6, 8.7, 12), skin, 'head')
        ball('Concha', (side*36.9, -.3, 99.4), (1.4, 3.4, 6.8), brown, 'head', 16)
        ball('Tragus', (side*35.2, 4, 100.4), (2.1, 2.1, 3), skin, 'head', 14)
        t = np.linspace(0, 1, 32)
        x = 9.6+17.2*t
        top = 81.5-3.38*np.sin(pi*t)-1.15*t
        bottom = 81.5+1.07*np.sin(pi*t)-1.15*t
        aperture = np.linspace(0, 1, 11)[:, None]
        y = top+aperture*(bottom-top)
        offset = .11+1.78*np.sin(pi*t)*np.sin(pi*aperture)
        eye_surface = np.array([[depth(xx, yy) for xx, yy in zip(x, row)] for row in y])+offset
        points = np.stack([side*x+0*y, eye_surface, y], axis=-1)
        net('Sclera', points, sclera, 'head', wrap=False)
        iris_at = (side*19.1, depth(19.1, 79.9)+1.87, 79.9)
        ball('Iris', iris_at, (3.6, 1.49, 2.36), iris, 'head', 24)
        ball('Pupil', np.asarray(iris_at)+[0, 1.23, -.02], (1.66, .45, 1.59), pupil, 'head', 20)
        ball('Catchlight', np.asarray(iris_at)+[-.59, 1.57, -.72], (.45, .2, .39), catchlight, 'head', 12)
        wing = guide([tuple(points[0, -8]), tuple(points[0, -1]), (side*29.6, depth(29.6, 76.5)+.4, 76.5)], 18)
        tube('Liner', points[0]+[0, .42, -.1], .26+.68*np.sin(pi*t)**.65, kohl, 'head', 7)
        tube('Liner wing', wing+[0, .24, 0], np.linspace(.56, .13, len(wing)), kohl, 'head')
        x = 7.6+22.8*t
        y = 72.8-4.65*np.sin(pi*t)**.83-1.3*t
        tube('Brow', np.c_[side*x, [depth(xx, yy)+.47 for xx, yy in zip(x, y)], y],
             .26+1.4*(1-t)**.7*np.sin(pi*t)**.32, umber, 'head', 8)
        curve = np.linspace(0, TAU, 58)
        tube('Silver hoop', np.c_[side*(34.4+7.4*np.sin(curve)), 6+2.9*np.sin(curve), 114.8+12.1*np.cos(curve)],
             1.76, silver, 'head', 10, closed=True)
        ball('Earring post', (side*34.8, 6.5, 104.7), (1.9, 2.4, 2.2), silver, 'head', 12)

    angles = np.arange(112)[None, :]*TAU/112
    hairline = 49.5+35*(1-np.cos(angles))+.8*np.cos(9*angles)
    fall = np.linspace(0, 1, 51)[:, None]
    z = 32.8+fall*(hairline-32.8)
    _, d, w, r = np.moveaxis(spline(SKULL, np.clip(z, 34, 134)), -1, 0)
    sweep = angles+.25*fall**2
    scalpx = (w+1.08)*np.sign(np.sin(sweep))*abs(np.sin(sweep))**.92
    scalpd = d+(r+1.58)*np.sign(np.cos(sweep))*abs(np.cos(sweep))**.93
    net('Roots', np.stack([scalpx, scalpd, z], -1), umber, 'head')
    for col in range(0, len(angles[0]), 4):
        cord = np.stack([scalpx[:, col], scalpd[:, col], z[:, col]], -1)
        cord = guide([tuple(q) for q in cord[::5]]+[(2, -28, 28)], 62)[::-1]
        thread = np.linspace(0, 1, len(cord))
        tube('Cornrow shadow', cord, 1.48*np.sin(pi*thread)**.48+.11, beard_dark, 'head', 8, 67)
        tube('Cornrow', cord+[0, -.32, -.48], 1.16*np.sin(pi*thread)**.52+.08, pale, 'head', 9, 67)

    rng = np.random.default_rng(59532)
    for number in range(21):
        ring = number*2.399963
        radial = (number/20)**.57
        x = radial*np.cos(ring)
        d = radial*np.sin(ring)
        end = rng.uniform(0, 1)
        route = guide([
            (2+8*x, -28+7*d, 32+4*d), (7+15*x, -45+12*d, 20-3*d),
            (19+15*x, -58+15*d, 37+6*x), (32+20*x, -66+16*d, 70+5*x),
            (40+19*x, -72+19*d, 120+6*d), (49+19*x, -75+21*d, 182+10*x),
            (57+20*x, -71+19*d, 257+8*x), (63+19*x, -64+15*d, 325+7*x),
            (62+26*x, -60+14*d, 378+43*end),
        ], 152)
        t = np.linspace(0, 1, len(route))
        route += np.c_[2.4*np.sin(13*t+ring), 1.8*np.sin(17*t+ring), 0*t]*t[:, None]
        axis, across = frame(route)
        radius = (3.45+.81*radial)*np.clip(1-.92*t**5, .05, 1)
        tube('Braid core', route, radius*.75, beard_dark, 'mane', 8)
        for strand, mat in enumerate((pale, moon, pewter)):
            twist = TAU*(t*(17+3*end)+strand/3+end)
            cord = route+(.59*radius)[:, None]*(np.cos(twist)[:, None]*axis+np.sin(twist)[:, None]*across)
            tube('Braid', cord, radius*.6, mat, 'mane', 7, 65)
