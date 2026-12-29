"""Surface pigments and relief for Teo's satin-stitched copper suns and vines."""

import numpy as np

from mesh import TAU, guide, linear


def srgb(rgb):
    return linear(np.array(rgb)/255)


DARK = srgb((158, 64, 15))
ORANGE = srgb((226, 120, 28))
GOLD = srgb((248, 174, 67))
LIGHT = srgb((254, 211, 129))


class Threadwork:
    def __init__(self, x, y, cloth, seed):
        self.x, self.y = x, y
        rng = np.random.default_rng(seed)
        thread = .052*np.sin(1.8*x)+.045*np.sin(2.04*y)+.019*np.cos(.21*x+.64*y)
        grain = rng.normal(0, .048, x.shape)
        shade = 1+thread+grain+.07*np.cos(.045*x+.093*y)
        self.rgb = shade[..., None]*np.array(cloth.diffuse_color[:3])
        self.height = np.zeros_like(x)

    def mix(self, alpha, colour, height=.4):
        alpha = np.clip(alpha, 0, 1)
        weave = .92+.085*np.sin(self.x*4+self.y*1.6)+.067*np.cos(self.x*2.4-self.y*3.1)
        self.rgb = self.rgb*(1-alpha[..., None])+alpha[..., None]*colour*weave[..., None]
        self.height = np.maximum(self.height, height*alpha)

    def line(self, points, width, colour=GOLD, mask=1, height=.65):
        a, b = np.asarray(points)[:-1], np.asarray(points)[1:]
        valid = ((self.x >= a[:, 0].min()-width-2) & (self.x <= a[:, 0].max()+width+2) &
                 (self.y >= a[:, 1].min()-width-2) & (self.y <= a[:, 1].max()+width+2))
        x, y = self.x[valid], self.y[valid]
        dist = np.full(x.shape, 999.)
        for (ax, ay), (bx, by) in zip(a, b):
            dx, dy = bx-ax, by-ay
            t = np.clip(((x-ax)*dx+(y-ay)*dy)/max(dx*dx+dy*dy, 1e-8), 0, 1)
            dist = np.minimum(dist, np.hypot(x-ax-dx*t, y-ay-dy*t))
        alpha = np.zeros_like(self.x)
        alpha[valid] = np.clip((width-dist)/.9+.5, 0, 1)
        self.mix(alpha*mask, colour, height)

    def polygon(self, points, color, mask=1):
        v = np.asarray(points)
        a, b = v, np.roll(v, -1, axis=0)
        valid = ((self.x >= v[:, 0].min()) & (self.x <= v[:, 0].max()) &
                 (self.y >= v[:, 1].min()) & (self.y <= v[:, 1].max()))
        x, y = self.x[valid], self.y[valid]
        inside = np.zeros(x.shape, bool)
        for (ax, ay), (bx, by) in zip(a, b):
            if ay!=by:
                inside ^= ((y>=ay)!=(y>=by))&(x<(bx-ax)*(y-ay)/(by-ay)+ax)
        alpha = np.zeros_like(self.x)
        alpha[valid] = inside
        self.mix(alpha*mask, color)

    def sun(self, x, y, radius, max_ray, mask=1, phase=0):
        for j in range(16):
            angle = phase+j*TAU/16
            along = np.array([np.cos(angle), np.sin(angle)])
            across = np.array([-along[1], along[0]])
            center = np.array([x, y])
            length = max_ray*(1 if j%2==0 else .72)
            point = center+along*length+across*(1.6 if j%2==0 else -1.7)
            near = center+along*radius*.84
            mid = center+along*length*.66+across*.83
            v = [near-across*radius*.27, mid-across*radius*.12, point,
                 mid+across*radius*.11, near+across*radius*.27, near-across*radius*.27]
            self.polygon(v, ORANGE, mask)
            self.line(v, .79, DARK, mask, .47)
            self.line(v[1:3], .61, LIGHT, mask)
            self.line([near, mid, point], .52, GOLD, mask, .61)
        r = np.hypot(self.x-x, self.y-y)
        core = np.clip(radius-r+.5, 0, 1)*mask
        light = .75+.27*np.clip(1-r/radius, 0, 1)+.24*np.exp(-((self.x-x+radius*.31)**2+
                                                               (self.y-y+radius*.35)**2)/(radius*.66)**2)
        self.mix(core, light[..., None]*ORANGE, .76)
        self.mix(np.clip(1.7-abs(r-radius), 0, 1)*mask, DARK, .52)
        self.mix(np.clip(1.31-abs(r-(radius-2.1)), 0, 1)*mask, LIGHT, .89)
        self.mix(np.clip(.95-abs(r-(radius-4)), 0, 1)*mask, GOLD, .77)

    def leaf(self, a, b, width, mask):
        a, b = np.asarray(a), np.asarray(b)
        ortho = np.array([a[1]-b[1], b[0]-a[0]])
        ortho /= np.linalg.norm(ortho)
        w = ortho*width
        points = guide([a, a*.67+b*.33+w, a*.38+b*.62+w*.72, b,
                        a*.35+b*.65-w*.58, a*.71+b*.29-w*.73, a], 25)[:, :2]
        self.polygon(points, ORANGE, mask)
        self.line(points[:13], .69, GOLD, mask)
        self.line([a, a*.22+b*.78], .46, LIGHT, mask)

    def tendril(self, center, scale, turn, mask):
        t = np.linspace(0, 1, 27)
        angle = turn+t*TAU*.84
        radius = scale*(1-.91*t)
        points = np.c_[center[0]+radius*np.cos(angle),center[1]+radius*np.sin(angle)]
        self.line(points, 1.14, ORANGE, mask)
        self.line(points+[.34,-.32], .55, GOLD, mask)
        return points[0]

    def vine(self, controls, spread, mask=1):
        stem = guide(controls, 46)[:, :2]
        self.line(stem, 1.66, DARK, mask)
        self.line(stem+[.3,-.25], 1.19, GOLD, mask)
        for i, t in enumerate(np.linspace(.17, .91, 7)):
            idx = round(t*(len(stem)-1))
            p = stem[idx]
            along = stem[idx+1]-stem[idx-1]
            along /= np.linalg.norm(along)
            across = np.array([along[1], -along[0]])*(-1)**i
            size = spread*(.93+.14*np.sin(i*.8))
            if i%3==1:
                center = p+across*size*.71+along*size*.47
                foot = self.tendril(center, size*.39, np.arctan2(-along[1],-along[0]), mask)
                self.line([p, p*.52+foot*.48+along*.9, foot], .87, GOLD, mask)
            else:
                self.leaf(p, p+across*size+along*size*.54, size*.2, mask)
        self.leaf(stem[-3], stem[-1]+(stem[-1]-stem[-4])*1.55, spread*.24, mask)


def jacket(x, d, y, theta, cloth, seed):
    work = Threadwork(x, y, cloth, seed)
    front = np.cos(theta)>.03
    back = np.cos(theta)<-.03
    work.sun(0, 218, 29, 70, back, np.pi/2)
    side = -1 if x.mean()<0 else 1
    work.vine([(side*47, 305), (side*54, 292), (side*52, 275), (side*51, 254),
               (side*59, 233), (side*60, 212), (side*64, 188), (side*58, 173)], 15, front)
    curl = work.tendril((side*13, 294), 9, 1.1 if side==1 else 2.05, back)
    work.vine([curl, (side*27, 303), (side*41, 298), (side*59, 289),
               (side*66, 276), (side*64, 263)], 9, back)
    return work


def sleeve(theta, y, cloth, seed):
    arc = (theta-np.pi/2)*31.5
    work = Threadwork(arc, y, cloth, seed)
    work.sun(-1, 244, 19.8, 42.8, 1, np.pi/2)
    work.vine([(-39, 391), (-28, 384), (-13, 386), (0, 374), (2, 354), (7, 337)], 12)
    work.vine([(41, 392), (36, 381), (26, 376), (22, 356), (18, 349)], 8.5)
    work.tendril((-18, 393), 9, 3.6, 1)
    return work
