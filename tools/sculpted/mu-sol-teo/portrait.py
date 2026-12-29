"""Teo's clean-shaven jaw, dark waved quiff, and curled pencil moustache."""

from math import cos, pi, sin

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, spline, tube


SKULL = [
    (24, 1, -10, 3), (31, 23, -12, 28), (42, 33, -12, 37),
    (52, 37, -9, 43), (64, 36, -7, 44), (75, 34.4, -4, 42),
    (85, 34, -1, 43), (96, 32.5, 4, 40), (107, 28, 8, 35),
    (116, 23, 14, 30), (123, 16, 22, 23), (128, 7, 29, 12), (129, 1, 32, 7),
]


def build(skin):
    shadow = material('Teo | red-brown skin crease', '8c4a36', .65)
    lids = material('Teo | sienna eyelids', 'aa6a4e', .65)
    lower_lip = material('Teo | muted terra cotta lips', '9e5d50', .63, coat=.08)
    lash = material('Teo | lash and nostril', '34231e', .52)
    sclera = material('Teo | soft ivory sclera', '9e8a76', .47, coat=.18)
    iris = material('Teo | dark brown iris', '38251f', .39, coat=.17)
    pupil = material('Teo | pupil', '180f0c', .32, coat=.16)
    shine = material('Teo | corneal reflection', 'd4c5b3', .32, coat=.15)
    ebony = material('Teo | near-black hair roots', '211713', .71)
    walnut = material('Teo | walnut lock ridges', '30211a', .68)
    glint = material('Teo | warm hair fiber', '483121', .69)
    gold = material('Teo | gold ear hoops', 'c58d42', .32, .8)
    for pigment in (ebony, walnut, glint, iris, pupil):
        pigment.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value = .21
    rng = np.random.default_rng(32107)

    rows, sides = 215, 256
    h = np.linspace(24, 129, rows)[:, None]
    a = (np.arange(sides)*TAU/sides)[None, :]
    w, dc, dr = np.moveaxis(spline(SKULL, h), -1, 0)
    x = w*np.sin(a)
    y = h+0*a
    u = abs(x)
    d = dc+dr*np.cos(a)
    f = np.maximum(0, np.cos(a))**.45

    def lobe(px, py, sx, sy):
        return f*np.exp(-((u-px)/sx)**2-((y-py)/sy)**2)

    orbital_rim = lobe(16, 67.8, 12, 5.3)
    eye_hollow = lobe(16, 76.1, 10.1, 4.6)
    cheek = lobe(21, 85, 12, 8.7)
    jaw = lobe(24, 110, 7.4, 8.5)
    lips = lobe(0, 107.5, 12.6, 4.1)
    d += 4.1*orbital_rim-3.6*eye_hollow+4.6*cheek-.8*lobe(27, 99, 6.5, 6.8)+1.6*jaw
    d += 4.1*lobe(0, 119, 15, 7.7)+2.1*lobe(0, 103, 11.3, 9.7)
    d += (6.2*lobe(0, 75, 5.25, 11.6)+7.93*lobe(0, 83.8, 4.75, 10.3)
          +9.6*lobe(0, 90, 6.2, 5.0)+6*lobe(5.3, 93.1, 4.34, 3.25))
    d += 1.6*lobe(2.5, 98.6, 1.7, 4.5)-1.0*lobe(0, 99.2, 1.2, 3.3)
    line = y-(106+.61*np.cos(u*.52)-.10*u)
    d += lips*(2.1*np.exp(-((line+1.65)/1.65)**2)+2.65*np.exp(-((line-2.0)/1.8)**2)
               -1.8*np.exp(-(line/.39)**2))
    d -= 1.3*lobe(16.1, 102, 1, 5.9)
    d += .10*np.sin(x*3.11+y*5.14)*np.sin(y*5.73)*f

    face = net('Portrait', np.stack([x, d, y], -1), skin, 'head')
    skin_rgb = np.asarray(skin.diffuse_color[:3])
    tone = 1+.065*cheek-.29*eye_hollow-.10*jaw+.029*orbital_rim
    tone += .021*np.cos(x*.46-y*.55)*f+rng.normal(0, .023, x.shape)
    colors = tone[..., None]*skin_rgb+cheek[..., None]*[.046, -.005, -.01]
    colors += lobe(0, 90.7, 6.9, 4.1)[..., None]*[.06, -.004, -.005]
    colors += lobe(17, 115, 11, 7)[..., None]*[-.026, -.012, -.005]
    colors += lobe(0, 109, 11.5, 2.9)[..., None]*[.03, -.028, -.018]
    paint(face, colors, 10, 130)

    half = sides//4
    xx = np.c_[x[:, -half:], x[:, :half+1]]
    dd = np.c_[d[:, -half:], d[:, :half+1]]

    def point(px, py, lift=0):
        r = np.clip((py-24)*(rows-1)/105, 0, rows-1.001)
        i = int(r)
        u = r-i
        depth = np.interp(px, xx[i], dd[i])*(1-u)+np.interp(px, xx[i+1], dd[i+1])*u
        return (px, depth+lift, py)

    neck = [
        (101, 0, -11, 22, 26), (119, 0, -9, 24, 29), (138, 0, -6, 25, 32),
        (155, 0, -4, 29, 36), (179, 0, -3, 40, 44),
        (204, 0, -2, 57, 48), (235, 0, 0, 61, 52),
    ]
    h = np.linspace(101, 235, 103)[:, None]
    a = (np.arange(110)*TAU/110)[None, :]
    _, d, w, r = np.moveaxis(spline(neck, h), -1, 0)
    x = w*np.sin(a)
    tendon = np.exp(-((abs(x)-np.interp(h, [101, 132, 159, 190, 234], [12, 20, 13, 4, 12]))/2.1)**2)
    tendon *= np.exp(-((h-151)/32)**2)*np.maximum(0, np.cos(a))
    depth = d+r*np.cos(a)+2.2*tendon+2.3*np.exp(-(x/3.3)**2-((h-147)/8)**2)*np.maximum(0, np.cos(a))
    skin_neck = net('Sternomastoid', np.stack(np.broadcast_arrays(x, depth, h), -1), skin, 'neck')
    paint(skin_neck, (1+.075*tendon+rng.normal(0, .021, tendon.shape))[..., None]*skin_rgb, 284, 130)

    t_eye = np.linspace(-1, 1, 52)
    for s in (-1, 1):
        ball('Ear lobe', (s*34.6, -8.5, 90.5), (5.5, 8.4, 12.7), skin, 'head', 28)
        ball('Ear bowl', (s*37, -2.2, 91.8), (3.1, 2.4, 8.2), shadow, 'head', 22)
        tube('Ear helix', guide([(s*33, -2.4, 79.4), (s*38.4, -3.8, 77.8),
                                 (s*41.1, -3.1, 85), (s*40, -1, 95.8),
                                 (s*35.6, -2, 103)]), np.linspace(1.3, .87, 38), skin, 'head')
        tube('Ear antihelix', guide([(s*36.6, .4, 83), (s*37.6, 1.1, 88),
                                     (s*36.1, 1.4, 91), (s*37.3, 1.0, 95.5)]), .74, lids, 'head')
        ball('Tragus', (s*33.8, .2, 91), (2.3, 2.7, 3.5), skin, 'head')
        th = np.linspace(0, TAU*1.025, 32)
        hoop = np.c_[s*(36.6+1.9*np.cos(th)), -2.8+2.2*np.cos(th), 105.6+3.7*np.sin(th)]
        tube('Ear hoop', hoop, .82, gold, 'head', 10)

        def eye(t, v):
            px = s*(16.8+8.65*t)
            py = 75.3-.29*t-(1-t*t)*(3.03*v+.26)
            return point(px, py, .31+1.78*(1-v*v)*(1-t*t))

        net('Sclera', np.array([[eye(t, v) for t in t_eye] for v in np.linspace(-1, 1, 17)]),
            sclera, 'head', wrap=False)
        cx, _, cy = eye(-.033*s, .06)

        def irid(px, py, lift):
            t = (s*px-16.8)/8.65
            v = ((75.3-.29*t-py)/(1-t*t)-.26)/3.03
            return point(px, py, .31+1.78*(1-np.clip(v, -.99, .99)**2)*(1-t*t)+lift)

        for name, radius, lift, mat in [('Iris rim', 3.66, .13, lash), ('Iris', 3.26, .19, iris),
                                        ('Pupil', 1.74, .29, pupil)]:
            grid = np.array([[irid(cx+r*cos(t), cy+.83*r*sin(t), lift)
                              for t in np.arange(40)*TAU/40] for r in np.linspace(.02, radius, 8)])
            net(name, grid, mat, 'head', caps=False)
        ball('Catchlight', irid(cx-.77, cy-.66, .53), (.29, .22, .25), shine, 'head', 12)
        for v in (-1, 1):
            lid = np.array([eye(t, v) for t in t_eye])
            tube('Eyelid margin', lid, .38+.18*(1-t_eye*t_eye), lids, 'head', 9)
            if v == 1:
                tube('Upper lash line', lid+[0, .32, .15], .18+.24*(1-t_eye*t_eye), lash, 'head', 8)
                crease = [point(px, py-2.5*(1-t*t)+.1, .18) for t, (px, _, py) in zip(t_eye, lid)]
                tube('Upper eyelid fold', crease, .06+.09*(1-t_eye*t_eye), shadow, 'head', 7)
        brow = [point(s*(15.5+11.5*t), 65.3+2.13*t*t+.6*t, .25) for t in t_eye]
        width = np.interp(t_eye, [-1, -.87, -.45, .12, .55, 1], [.22, 1.2, 1.62, 1.62, .91, .05])
        tube('Brow', brow, width, ebony, 'head', 12)
        for t in np.linspace(0, 1, 31):
            px = s*(4.1+22*t)
            py = 65.25+2.47*(2*t-1)**2+.6*(2*t-1)
            strand = guide([point(px, py+.8, .33), point(px+s*.64, py-.46, 1.35),
                            point(px+s*1.5, py-1.32, .27)], 12)
            tube('Brow fiber', strand, np.linspace(.17, .04, 12), walnut, 'head', 6)

        ball('Nostril', point(s*4.78, 95.3, .17), (1.76, .79, .59), lash, 'head', 18)
        q = np.linspace(0, 1, 43)
        lipline = [point(s*u*13.2, 106+.61*cos(u*13.2*.52)-1.32*u, .34) for u in q]
        tube('Lip seam', lipline, .36*(1-.85*q**3), shadow, 'head', 8)
        lower = [point(s*u*11.8, 108.8-1.59*u*u, .47) for u in q]
        tube('Lower lip', lower, .57*(1-.92*q**2), lower_lip, 'head', 10)

    def lock(name, controls, sizes, accent, bias, fine=7):
        path = guide(controls, 45)
        t = np.linspace(0, 1, len(path))
        tangent = np.gradient(path, axis=0)
        tangent /= np.linalg.norm(tangent, axis=1)[:, None]
        radial = path-np.array([0, -11, 51])
        if bias is not None:
            radial = .19*radial+np.array(bias)*18
        across = np.cross(tangent, radial)
        across /= np.linalg.norm(across, axis=1)[:, None]
        out = np.cross(across, tangent)
        width = np.interp(t, np.linspace(0, 1, len(sizes)), sizes)
        angle = (np.arange(20)*TAU/20)[None, :]
        ridge = width[:, None]*(1+.051*np.sin(10*angle+t[:,None]*4)+.05*np.sin(2*angle+t[:,None]*11))
        grid = path[:, None]+ridge[..., None]*(np.cos(angle)[..., None]*across[:, None]+
                                                .46*np.sin(angle)[..., None]*out[:, None])
        net(name, grid, accent, 'head')
        for i, offset in enumerate(np.linspace(-.85, .85, fine)):
            wave = offset+.06*np.sin(t*9+i)
            strand = path+width[:, None]*(wave[:, None]*across+
                                         (.472*np.sqrt(1-wave*wave))[:, None]*out)
            w = (.13+.06*cos(i*2.3))*(.34+.66*np.sin(pi*t)**.54)
            tube(name+' fiber', strand, w, glint if i%4==0 else walnut, 'head', 6)

    a = (np.arange(162)*TAU/162)[None, :]
    t = np.linspace(0, 1, 73)[:, None]
    outward = abs(np.arctan2(np.sin(a), np.cos(a)))
    hairline = np.interp(outward, [0, .34, .6, .85, 1.03, 1.24, 1.48, 1.85, 2.2, pi],
                          [36, 37, 42, 50, 57, 68, 80, 92, 105, 111])
    h = 22+t*(hairline-22)
    w, d, f = np.moveaxis(spline(SKULL,np.clip(h, 24, 128)), -1, 0)
    fullness = (2.2+2.4*np.sin(pi*t)+.33*np.cos(51*a+t*7))*np.interp(h,[24,46,84,114],[1,1,.36,.19])
    cap = np.stack([(w+fullness)*np.sin(a), d+(f+fullness)*np.cos(a), h], -1)
    net('Hair foundation', cap, ebony, 'head', caps=False)

    forelock = [
        ([(25, 8, 39), (23, 23, 25), (11, 30, 23), (-3, 31, 25),
          (-15, 34, 31), (-18, 37, 43), (-12, 43, 47), (-9, 43, 47)], [1, 6, 8, 8, 7, 6, 3, .12]),
        ([(19, 16, 29), (12, 23, 21), (-2, 25, 17), (-19, 31, 24),
          (-29, 34, 37), (-28, 38, 50), (-21, 40, 55), (-16, 42, 51)], [1, 5, 6, 7, 7.1, 6, 3.1, .12]),
        ([(5, 11, 23), (-13, 17, 20), (-27, 23, 26), (-36, 25, 39),
          (-36, 28, 50), (-29, 31, 56), (-27, 32, 52)], [.5, 6, 7.7, 7.7, 5.1, 2.6, .13]),
        ([(-22, 6, 32), (-31, 15, 33), (-41, 21, 44), (-40, 24, 53),
          (-34, 26, 56), (-32, 28, 52)], [.7, 5.5, 5.2, 4.2, 2.3, .1]),
        ([(18, 9, 33), (28, 13, 37), (37, 9, 44), (39, 7, 51),
          (38, 7, 62), (33, 9, 72)], [1.7, 5, 6.6, 7.2, 4, .1]),
        ([(19, 4, 35), (26, 3, 34), (37, 1, 39), (43, -1, 46),
          (42, -5, 53), (36, -9, 63)], [1, 5.5, 7.4, 6.1, 3.9, .1]),
    ]
    for i, (controls, width) in enumerate(forelock):
        lock('Swept quiff lock', controls, width, walnut if i in (1, 4) else ebony, (0, 1, -.4), 11)

    for i in range(25):
        angle = .69+(TAU-1.38)*i/24
        t = np.linspace(0, 1, 8)
        limit = 54+24*sin(angle/2)
        y = 22+t*(limit-22)+7*np.sin(4*t+i*.62)*np.sin(pi*t)
        a = angle+.24*np.sin(7*t+i*.49)*(1-.45*t)
        w, d, f = np.moveaxis(spline(SKULL,np.clip(y, 24, 128)), -1, 0)
        full = 2.6+3.8*np.sin(pi*t)+1.31*np.cos(11*t+i*.72)
        controls = np.c_[(w+full)*np.sin(a), d+(f+full)*np.cos(a), y]
        lock('Tapered crown wave', controls, [.9, 4.8, 5.7, 5.3, 4.9, 2.7, .1],
             walnut if i%5==0 else ebony, None, 6)

    for s in (-1, 1):
        lock('Temple sideburn', [(s*36, 12, 59), (s*36, 9, 68), (s*35, 5, 76),
                                (s*34, 2, 84)], [2.8, 2.8, 2.2, .1], ebony, (s*.45, 1, 0), 6)
        controls = [(s*x, d, h) for x, d, h in map(lambda xy: point(*xy),
                    [(.46, 98.2, .41), (5.2, 98.9, .82), (10.2, 100.7, 1.2),
                     (14.6, 101.9, 1.02), (17, 102.1, .89), (18, 101.4, .6),
                     (18.42, 100.2, .4)])]
        lock('Curled pencil moustache', controls, [.26, 1.26, 1.66, 1.52, 1.19, .62, .07],
             ebony, (0, 1, -.1), 10)
