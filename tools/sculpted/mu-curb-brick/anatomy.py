"""Brick's sculpted neck, arm contours, open palms and embedded tattoos."""

import numpy as np

from mesh import TAU, ball, linear, material, net, paint, shell, spline, tube


ARM = [
    (137, 94, -7, 3, 20), (144, 100, -7, 19, 30), (153, 112, -7, 27, 37),
    (169, 123, -8, 29, 41),
    (186, 130, -8, 28, 43), (205, 133, -8, 29, 40), (224, 136, -6, 31, 37),
    (245, 140, -4, 31, 35), (262, 144, -2, 30, 32), (282, 146, 1, 28, 30),
    (302, 151, 6, 29, 34), (321, 156, 10, 30, 35), (341, 159, 15, 29, 33),
    (363, 160, 19, 26, 29), (384, 161, 23, 22, 24), (406, 161, 29, 21, 21),
    (422, 158, 34, 19, 20),
]

DIGITS = ('Index', 'Middle', 'Ring', 'Little', 'Thumb')
HAND = [
    [(147, 51, 448),(143, 54, 465),(141, 55, 479),(144, 53, 489)],
    [(156, 46, 453),(154, 49, 473),(150, 50, 490),(149, 55, 500)],
    [(166, 40, 453),(165, 43, 474),(161, 45, 491),(157, 49, 500)],
    [(175, 34, 452),(175, 36, 469),(171, 39, 482),(167, 43, 490)],
    [(143, 45, 432),(136, 47, 442),(131, 43, 455),(129, 49, 471)],
]


def fingers(side):
    return [[(side*x, d, y) for x, d, y in digit] for digit in HAND]


def gaussian(x, y, at_x, at_y, rx, ry):
    return np.exp(-((x-at_x)/rx)**2-((y-at_y)/ry)**2)


def polygon(x, y, points):
    hit = np.zeros(np.broadcast_shapes(x.shape, y.shape), dtype=bool)
    for i, (a, b) in enumerate(points):
        c, d = points[i-1]
        if abs(d-b) > 1.e-6:
            hit ^= ((b > y) != (d > y)) & (x < (c-a)*(y-b)/(d-b)+a)
    return hit


def arm_grid(y, a, side=1, lift=0):
    x, depth, width, radius = np.moveaxis(spline(ARM, y), -1, 0)
    front, out = np.cos(a), np.sin(a)
    # Deltoid, biceps and brachioradialis have independent shoulders in cross section.
    bi = 5.1*np.exp(-((y-224)/34)**2)*np.maximum(front, 0)**2.6
    tri = 3.8*np.exp(-((y-221)/37)**2)*np.maximum(-front,0)**2
    delt = 8.4*np.exp(-((y-173)/26)**2)*np.maximum(out,0)**1.35
    brachio = 5.65*np.exp(-((y-309)/28)**2)*np.maximum(.72*front+.69*out,0)**2.5
    ext = 2.9*np.exp(-((y-331)/36)**2)*np.maximum(.7*out-.72*front,0)**3
    groove = 1.8*np.exp(-((y-269)/15)**2)*np.exp(-((a-.51)/.51)**2)
    motion = .64*np.sin(y*.11+3*a)+.26*np.cos(y*.44-8*a)
    swell = bi+tri+delt+brachio+ext-groove+motion
    skin_y = y+.98*np.sin(a+.5)*np.exp(-((y-279)/39)**2)
    return np.stack(np.broadcast_arrays(side*(x+(width+swell+lift)*out),
                                        depth+(radius+swell+lift)*front,
                                        skin_y),axis=-1)


def make_ink(a, y, side):
    arc = (a+np.pi) % TAU - np.pi
    outside = (a-1.52+np.pi) % TAU - np.pi
    xx = outside*35
    v = y-177
    phase = np.arctan2(v, xx)
    rho = np.hypot(xx, v)
    tooth = np.cos(phase*11)>.18
    gear = (rho>12.7) & (rho<(25.9+4.8*tooth))
    gear |= polygon(xx, y, [(-21,213),(-36,237),(-15,232),(-26,259),
                             (26,219),(8,221),(19,201),(-14,219),(-5,207)])
    flame_polys = [
        [(-22,154),(-30,176),(-20,192),(-29,208),(-27,218),(-12,201),(-9,190),(-22,180),(-15,166)],
        [(-9,152),(-14,176),(-1,189),(-13,205),(-5,229),(5,213),(2,202),(12,190),(0,178),(0,163),(13,154)],
        [(20,156),(9,171),(16,185),(9,190),(8,206),(18,221),(18,203),(30,190),(21,176),(27,161)],
    ]
    front_x = arc*36
    flames = np.logical_or.reduce([polygon(front_x+7*side,y,p) for p in flame_polys])
    checker_angle = (arc+(.43 if side<0 else -2.1))*32
    checker_y = y-(318 if side<0 else 255)
    row, column = (checker_y+.19*checker_angle)/14.2, (checker_angle-.20*checker_y)/14.0
    checkers = ((np.floor(row)+np.floor(column))%2 == 0) & (abs(column)<2.2) & (abs(row)<2.15)

    strikes = np.zeros(np.broadcast_shapes(xx.shape,y.shape),bool)
    for i in range(3):
        strikes |= polygon(front_x+i*16, y-i*7, [(-14,302),(-2,319),(-8,335),(1,351),(8,370),
                                                 (11,354),(5,337),(12,326),(3,317),(-1,326)])
    bands = (abs(y-251-.36*xx)<4.8) | (abs(y-264-.39*xx)<4.2)
    bands &= (xx>1)&(xx<56)
    return gear | (flames & (abs(arc)<.92)) | checkers | (strikes if side>0 else bands)


def build(skin):
    hands_shade = material('Brick | calloused knuckle and crease', '9e6452', .66)
    nail = material('Brick | worn fingernails', 'ab7962', .47)
    arm_fuzz = material('Brick | fine arm hair', '8c5941', .84)
    rng = np.random.default_rng(10341)
    neck = [(98,0,-8,27,36),(109,0,-10,33,38),(123,0,-10,38,42),(136,0,-8,44,49),
            (147,0,-5,54,55),(164,0,-3,65,64),(183,0,-2,78,69)]
    shell('Neck and trapezius', neck, skin, 'neck', .93, 0, 100, 41)
    pectorals = [(128,0,-7,48,48),(136,0,-6,73,51),(146,0,-5,95,58),
                 (155,0,-4,106,63),(171,0,-4,114,72),(194,0,-3,113,78),
                 (218,0,-1,105,81),(244,0,4,95,80)]
    shell('Shoulder and chest core', pectorals, skin, 'body', .96, .19, 130, 65)
    for side in (-1,1):
        y = np.linspace(ARM[0][0], ARM[-1][0], 226)[:, None]
        a = np.arange(282)[None, :]*TAU/282
        # Reverse the left texture parameter so its vertices keep outward-facing surface normals.
        obj = net('Tattooed arm', arm_grid(y, a, side), skin, 'arm')
        warmth = .050*np.sin(y*.165-a*13)*np.cos(y*.21+a*19)
        warmth += .026*np.sin(y*.31+a*26)+.032*np.sin(y*.72+a*29)
        warmth += rng.normal(0,.037,(len(y),a.size))
        tone = 1+warmth-.098*np.exp(-((y-271)/13)**2)*np.maximum(np.cos(a),0)
        tint = tone[...,None]*np.array(skin.diffuse_color[:3])
        ink = make_ink(a+.006*np.sin(y*.19), y+.37*np.sin(a*22), side)
        ink_rgb = linear(np.array([.25,.219,.195]))
        density = (.77+.07*np.sin(y*.31+22*a)*np.sin(y*.179-9*a)
                   +rng.uniform(-.07,.1, tint.shape[:2]))
        tint += (ink*density)[...,None]*(ink_rgb-tint)
        paint(obj, tint, 426 if side<0 else 718, 153)
        obj['surfaceProfile'] = 'skin'
        for i in range(185):
            yy = rng.uniform(213,382)
            aa = rng.uniform(.05,2.9)
            p = np.linspace(0,1,4)
            path = arm_grid(yy+p*rng.uniform(2.9,7.2), aa+p*.028, side, .16+.35*np.sin(p*np.pi))
            tube('Forearm hair', path, np.linspace(.18,.044,4), arm_fuzz, 'arm', 5)

        def mirror(rows):
            return [(y, side*x, d, w, r) for y,x,d,w,r in rows]

        palm_rows = [(403,161,29,20,21),(421,159,32,19,18),(434,157,35,22,17),
                     (445,157,37,22,18),(454,158,41,21,16),(461,159,41,15,13)]
        shell('Palm', mirror(palm_rows), skin, 'hands', .84, 0, 45, 36)
        for i, digit in enumerate(fingers(side)):
            y = np.linspace(digit[0][-1], digit[-1][-1], 24)
            lengths = [(p[-1], p[0], p[1]) for p in digit]
            xy = spline(lengths, y)
            if i==4:
                thick = 7.6-2.8*np.linspace(0,1,len(y))
            else:
                thick = (6.95-i*.17)-1.6*np.linspace(0,1,len(y))
            t = np.linspace(0,1,len(y))
            thick -= np.clip((t-.88)/.12,0,1)**2*(thick[-1]-.95)
            thick += .58*np.sin(t*10*np.pi)**2*(1-t)
            path = np.c_[xy,y]
            tube(DIGITS[i], path, thick, skin, 'hands', 16)
            n = path[-4]+[side*1.5, -thick[-4]*.79, -.2]
            ball(DIGITS[i]+' nail', n, (3.13,1.19,4.52), nail, 'hands', 15)
            crease = np.stack([path[9]+[side*j,thick[9]-.067*j*j,1.18*(j/4)**2] for j in np.linspace(-4,4,9)])
            tube(DIGITS[i]+' knuckle', crease, .23, hands_shade, 'hands', 6)

