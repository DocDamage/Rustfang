"""Pigments for Nico's mustard cotton, cut across the palm and sunrise artwork."""

from math import cos, pi, sin

import numpy as np

from mesh import guide, linear


def pigment(rgb):
    return linear(np.array(list(bytes.fromhex(rgb)))/255)


def lay(rgb, x, y, points, colour):
    p = np.asarray(points)
    box = ((x>=p[:, 0].min()-.64)&(x<=p[:, 0].max()+.64)&
           (y>=p[:, 1].min()-.64)&(y<=p[:, 1].max()+.64))
    indices = np.flatnonzero(box)
    px, py = x[indices], y[indices]
    covered = np.zeros(px.shape)
    edges = [(a, b, c, d) for (a, b), (c, d) in zip(p, np.roll(p, -1, axis=0)) if b != d]
    for sx, sy in [(-.48, -.42), (.48, -.42), (-.48, .42), (.48, .42)]:
        clip_x, clip_y = px+sx, py+sy
        inside = np.zeros(clip_x.shape, dtype=bool)
        for a, b, c, d in edges:
            within = (b > clip_y) != (d > clip_y)
            inside ^= within & (clip_x < a+(clip_y-b)*(c-a)/(d-b))
        covered += inside
    alpha = .25*covered[..., None]
    rgb[indices] += alpha*(colour-rgb[indices])


def palm(rgb, x, y, ox, oy, scale, side, seed):
    rng = np.random.default_rng(seed)
    shades = list(map(pigment, ('153d33', '1d4c3c', '205641', '184735', '315b3b', '2a5641')))

    def stamp(points, color):
        pts = np.asarray(points)*[side*scale, scale]+[ox, oy]
        lay(rgb, x, y, pts, color)

    stem = guide([(0, 0), (-7, 14), (-11, 37), (-5, 82), (12, 108)], 25)
    stem_width = np.linspace(1.15, 4.3, len(stem))
    stamp(np.r_[stem+np.c_[stem_width, 0*stem_width], (stem-np.c_[stem_width, 0*stem_width])[::-1]], shades[0])
    stamp(np.r_[stem+np.c_[.2*stem_width, 0*stem_width], stem[::-1]], shades[4])

    blades = [(-25, -44, -7, -37, 6.9), (-51, -31, -26, -32, 8.1),
              (-72, -11, -44, -28, 9.4), (-86, 8, -53, -19, 11.8),
              (-81, 32, -53, -6, 10.6), (-71, 60, -43, 2, 11.4),
              (-49, 81, -36, 10, 9.45), (-18, 83, -26, 17, 8.2),
              (21, 48, 14, 10, 7.4), (33, 16, 25, -13, 7.9),
              (35, -20, 22, -27, 7.4), (13, -43, 11, -36, 6.75)]
    for i, (ex, ey, mx, my, widest) in enumerate(blades):
        core = guide([(0, 0), (mx*.57, my*.55), (mx, my), (.76*ex+.24*mx, .71*ey+.29*my), (ex, ey)], 34)
        t = np.linspace(0, 1, len(core))
        tangent = np.gradient(core, axis=0)
        tangent /= np.linalg.norm(tangent, axis=1)[:, None]
        cross = tangent[:, ::-1]*[-1, 1]
        width = widest*np.sin(pi*t)**.84*(.38+.79*t)
        cut = np.where(np.arange(len(t))%5==4, .76, 1)
        outer = core+cross*(width*cut)[:, None]
        inner = core-cross*(width*(.76+.24*rng.random(len(t))))[:, None]+(width*.41)[:, None]*tangent
        stamp(np.r_[outer, inner[::-1]], shades[i%len(shades)])
        widths = .39+np.sin(pi*t)*.45
        stamp(np.r_[core+cross*widths[:, None], core[::-1]], shades[4])
        for leaf in (9, 14, 19, 24, 28):
            ray = core[leaf-1]+cross[leaf-1]*.31
            stamp([ray, core[leaf+1]+cross[leaf+1]*width[leaf+1]*.73, core[leaf]+cross[leaf]*.71],
                  shades[i%3+3])


def sun(rgb, x, y, cy):
    border, orange, gold, cream = map(pigment, ('7f2816', 'b74718', 'df7723', 'e7b476'))
    for j, axis in enumerate(np.linspace(pi*.04, pi*.96, 13)):
        width = .082 if j%2 else .076
        radius = 139 if j==6 else 122 if j%2==0 else 95
        vertices = [(r*cos(a), cy-r*sin(a)) for r, a in [(46, axis-width), (radius, axis), (46, axis+width)]]
        lay(rgb, x, y, vertices, border)
        vertices = [(r*cos(a), cy-r*sin(a)) for r, a in [(47, axis-.64*width), (radius-8, axis), (47, axis+.64*width)]]
        lay(rgb, x, y, vertices, gold)
        lay(rgb, x, y, [vertices[0], vertices[1], (47*cos(axis), cy-47*sin(axis))], cream)
    r = np.hypot(x, y-cy)
    rgb[r<=53] = border
    rgb[r<=51] = cream
    rgb[r<=47.4] = orange
    inner = r<=44
    variation = .55+.27*np.cos(x[inner]*.091+(y[inner]-cy)*.18)+.17*np.cos((y[inner]-cy)*.13)
    rgb[inner] = orange+(gold-orange)*variation[:, None]


def shirt(grid, front, seed, sleeve=0):
    x, _, y = grid.reshape(-1, 3).T
    rng = np.random.default_rng(seed)
    rgb = np.broadcast_to(pigment('da8e0e'), (len(x), 3)).copy()
    # The original printed cut puts the paired palms above a rising sun at each hem.
    for orientation in (False, True):
        select = front.ravel()==orientation
        xx, yy = x[select], y[select]
        bitmap = rgb[select].copy()
        if sleeve:
            palm(bitmap, xx, yy, sleeve*115, 234 if orientation else 242, .91, sleeve, seed+5)
            hem_v = grid.reshape(-1, 3)[select, 2] -(279-.31*(abs(xx)-136))
            edge = (hem_v>-23) & (hem_v<-9)
            bitmap[edge] = pigment('d39b32')
            motif = edge & (abs(np.sin(abs(xx)*.185)) > .39) & (np.cos(hem_v*.23-2.6*np.sin(abs(xx)*.185))>.35)
            bitmap[motif] = pigment('255940')
            bitmap[(hem_v>-9) & (hem_v<-7)] = pigment('a68530')
        else:
            for s in (-1, 1):
                palm(bitmap, xx, yy, s*(94 if orientation else 97), 225+(2 if orientation else -9),
                     1.02, s, seed+s+7)
                palm(bitmap, xx, yy, s*112, 399, .62, s, seed+s+18)
            sun(bitmap, xx, yy, 450 if orientation else 455)
        rgb[select] = bitmap
    r, c = np.indices(grid.shape[:2])
    weave = (1+.07*np.sin(r*2.82+c*.45)+.054*np.cos(c*2.6-r*.49)+.071*np.sin(x.reshape(r.shape)*.17+y.reshape(r.shape)*.045)
             +.057*np.sin(c*.17+r*.13)+rng.normal(0, .045, r.shape))
    return rgb.reshape(*r.shape, 3)*weave[..., None]
