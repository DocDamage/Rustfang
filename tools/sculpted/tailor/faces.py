"""Heads for everyone, each from one of the fourteen sculpted ones on the shelf, with the person's own features, colouring,
brows, lashes, beard and glasses. Features are placed by landmarks (eyes, nose, mouth, chin), so they fit every head.
Shelf millimetres: x to their left, y back, z up from the crown."""
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from face import open_air, ribbon, spline
from field import Field
from frame import ROOT, lay, lin
from kit import finish, ramp, solid, tube

# eye across and up, tip and foot of the nose, line of the mouth, chin, middle of the neck
MARKS = {'Man 0': (32.9, -110.7, -144, -160, -182, -216, 92), 'Man 1': (29.3, -109.8, -153, -165, -182, -218, 86), 'Man 2': (29.3, -102.8, -143, -156, -176, -212, 92), 'Man 3': (29.3, -112.6, -151, -165, -187, -218, 88), 'Man 4': (29.3, -108.1, -150, -163, -183, -214, 90), 'Man 5': (29.3, -112.8, -158, -171, -189, -216, 84), 'Man 6': (29.3, -114.2, -161, -172, -189, -218, 82),
         'Woman 0': (32.9, -107, -138, -152, -175, -212, 91), 'Woman 1': (28.8, -106.2, -138, -149, -166, -203, 84), 'Woman 2': (28.8, -113.2, -141, -159, -176, -208, 86), 'Woman 3': (27.7, -95.9, -131, -142, -160, -190, 88), 'Woman 4': (28.6, -102.5, -135, -148, -165, -200, 88), 'Woman 5': (28.7, -106.2, -138, -152, -168, -204, 88), 'Woman 6': (28.8, -108.3, -144, -153, -170, -208, 84)}
SAME = MARKS['Man 2']
TONES = {'pale': ('E8B48E', 'D98A6E', 'B97B5A', '8C5140', 'C27A6A'), 'fair': ('DEA377', 'CC7A58', 'AA6B47', '7D4632', 'B56C5A'), 'tan': ('D39569', 'C97553', 'A2633B', '7A4630', 'A9634C'), 'gold': ('DCA470', 'CB7C52', 'A97044', '7A4A30', 'B0695A'), 'olive': ('C98650', 'BC6A42', '94572F', '643722', '9E5C46'), 'brown': ('A5673C', '9A5232', '734222', '4B2716', '85483A'), 'dark': ('7D4A2B', '7A3F28', '573019', '351A0F', '6E3A30'), 'deep': ('5C3521', '5E2F20', '3E2114', '26120B', '55302A')}
INK = lin('17100F')


def painted_eye(c, radius, gap, colour):
    """Tilt the painted gaze to the opening of the finished lids, keeping the globe seated."""
    centre = gap[np.abs(gap[:, 0]-abs(c[0])) < 4]
    if not len(centre):
        centre = gap
    bottom, top = np.median(centre[:, 1:], axis=0)
    pitch = np.arcsin(np.clip(((bottom+top)/2+.25-c[2])/radius, -.32, .32))
    size = min(6.7, .56*radius, max(5.9, (top-bottom)*.54))
    n = 72
    t = np.repeat(np.pi*np.linspace(0, 1, n+1)**1.35, n)
    angle = np.tile(np.arange(n)*2*np.pi/n, n+1)
    x, y, z = np.sin(t)*np.cos(angle), -np.cos(t), np.sin(t)*np.sin(angle)
    V = c+radius*np.column_stack((x, y*np.cos(pitch)+z*np.sin(pitch), z*np.cos(pitch)-y*np.sin(pitch)))
    i = np.arange(n*n)
    j = i+1-n*(i%n == n-1)
    F = np.column_stack((i, j, j+n, i+n)).tolist()
    # A shaded sclera, limbal ring, radial iris detail and a pair of fixed light reflections.
    C = lin('F1E9DF')*(1-.26*ramp(z, .07, .54)-.16*ramp(abs(x), .47, .9))[:, None]
    d = t/np.arcsin(size/radius)
    lay(C, INK*.55, ramp(d, 1.06, .96))
    grain = .09*np.sin(23*angle+2*d)+.07*np.cos(17*angle-d)
    iris = (lin(colour)+lin('251C13'))*(1.62-.93*ramp(z, -.32, .32)+grain)[:, None]
    lay(C, iris, ramp(d, .91, .79))
    lay(C, INK*.32, ramp(d, .51, .41))
    u, v = x*radius/size, z*radius/size
    lay(C, 'FFFEF8', ramp(np.hypot(u+.30, v-.24), .26, .13))
    lay(C, 'D5EBFF', .5*ramp(np.hypot(u-.32, v+.35), .16, .045))
    return V, F, np.clip(C, 0, 1)


class Head:
    def __init__(self, fig, shelf, tone='olive', k=1.05, eyes='4A2C18', brow='17100D', features=(), age=0., female=None, lips=None, blush=0., smile=0., brows=None, lashes=None, freckles=0, crown=None, open=.8):
        self.open = open
        self.fig, self.shelf, self.k, self.age, self.smile, self.blush, self.freckles = fig, shelf, k, age, smile, blush, freckles; self.m = MARKS[shelf]; self.female = shelf[0] == 'W' if female is None else female; self.eyes, self.brow = eyes, brow; self.features = features
        self.tone = [lin(h) for h in (TONES[tone] if isinstance(tone, str) else tone)]; self.top = crown or fig.chin-k*self.m[5]; self.mid = fig.mid; self.fore = fig.mid+k*self.m[6]; self.neck = fig.nr; self.brows = brows; self.lashes = self.female if lashes is None else lashes; self.lips = lin(lips) if lips else self.tone[4]; self._plain = self._bare = self._tree = None

    def same(self, P):
        """A point of this head as it would lie on Man 2, where features are drawn."""
        x, y, z = P; m, s = self.m, SAME; return x*s[0]/m[0], y, np.interp(z, (-300, m[5], m[4], m[3], m[2], m[1], m[1]+18, 0, 50), (-300+m[5]-s[5]*1.+(s[5]-m[5])*2, s[5], s[4], s[3], s[2], s[1], s[1]+18, 0, 50))
    def shaped(self, P):
        x, y, z = P.T.astype(float).copy(); s = np.where(x < 0, -1., 1.); a = np.abs(x); front = ramp(y, 40, 0); u, _, h = self.same((a, y, z))
        def bump(cx, cz, wx, wz): return np.exp(-((u-cx)/wx)**2-((h-cz)/wz)**2)*front
        z = z+(self.smile+.42)*6.2*bump(27, -177, 10, 9)-self.smile*1.2*bump(0, -178, 9, 6); a = a+self.smile*2.2*bump(26, -177, 9, 8); lids = self.open*np.exp(-((u-29.3)/15)**2)*front; z = z+lids*(2.1*np.exp(-((h+97.5)/4.5)**2)-.9*np.exp(-((h+108.5)/4.5)**2)); w = bump(48, -132, 13, 12); y = y-self.smile*1.5*w
        if not self.shelf.endswith(' 0'):
            z += lids*(1.75*np.exp(-((h+100)/4.6)**2)-.7*np.exp(-((h+108)/4.5)**2))
        for (cx, cz, wx, wz), (dx, dy, dz) in self.features:              # (middle and size of the place), (out, forward, up)
            w = bump(cx, cz, wx, wz)*(1 if cx else 1); a = a+dx*w*(1 if cx else ramp(u, 0, wx)); y = y-dy*w; z = z+dz*w
        return np.stack([s*a, y, z], 1)
    def placed(self, P, neck=True):
        x, y, z = np.asarray(P, float).T; h = z-(self.m[5]+212); x = self.k*x; f = self.fore-self.k*y; far = np.hypot(x, f-self.mid)+1e-6; w = ramp(h, -165, -230)*ramp(f-self.mid, 31, -24)+ramp(h, -212, -246)*ramp(f-self.mid, -24, 31); near = 1+(np.minimum(1, self.neck/far)-1)*w*neck
        return np.stack([x*near, (f-self.mid)*near+self.mid, self.top+self.k*z], 1)
    def unplaced(self, P): return np.asarray(P[0])/self.k, (self.fore-np.asarray(P[1]))/self.k, (np.asarray(P[2])-self.top)/self.k
    def plain(self):
        if self._plain is None:
            with bpy.data.libraries.load(str(ROOT/'art'/'heads'/'heads.blend')) as (a, b): b.objects = [self.shelf, self.shelf+' eyes']
            got = []
            for o in b.objects:
                bpy.context.scene.collection.objects.link(o); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); got.append((np.array([p.co[:] for p in me.vertices])*1000, [list(p.vertices) for p in me.polygons])); e.to_mesh_clear(); bpy.data.objects.remove(o)
            (v, f), (eye, _) = got; c = self.m[5]+212; mid = self.m[6]; keep = (v[:, 2] > c-298) & ((np.abs(v[:, 0]) < 78) | (v[:, 2] > c-192)) & ((v[:, 2] > c-230) | (np.hypot(v[:, 0], v[:, 1]-mid) < 80+24*(v[:, 1] > mid))); f = [q for q in f if keep[q].all()]
            lift = np.array([0, 0, -156.-self.m[3]]); f = open_air(v+lift, f); used = np.unique(np.concatenate([np.array(q) for q in f])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); self._plain = v[used], [[int(back[i]) for i in q] for q in f], eye
        return self._plain
    def tree(self):
        """The finished head in its place on the body."""
        if self._tree is None: v, f, e = self.plain(); self._tree = BVHTree.FromPolygons(self.placed(self.shaped(v)).tolist(), f)
        return self._tree
    def bare(self, P):
        if self._bare is None: v, f, e = self.plain(); self._bare = Field(self.shaped(v), f, 1.6, 40.)
        return self._bare(P)

    def skin(self, P, hairy=None):
        SKIN, WARM, SHADE, DEEP, _ = self.tone; x, y, z = self.same(P.T); a = np.abs(x); c = np.tile(SKIN, (len(P), 1)); on = y < 22
        lay(c, WARM, (.30+self.blush)*np.exp(-((a-44)/16)**2-((z+136)/14)**2)*on); lay(c, WARM, (.36+self.blush*.5)*np.exp(-(a/15)**2-((z+146)/11)**2)*on); lay(c, WARM, .30*(a > 76)*ramp(z, -92, -115)); lay(c, SHADE, .42*np.exp(-((a-29)/18)**2-((z+94)/5)**2)*on)
        lay(c, SHADE, (.26+.2*self.age)*np.exp(-((a-29)/13)**2-((z+117)/3)**2)*on); lay(c, SHADE, .30*np.exp(-((a-20)/3)**2-((z+148)/8)**2)*on); lay(c, DEEP, .80*np.exp(-((a-8)/5)**2-((z+155)/2.6)**2)*(y < -5))
        # Keep these glazes relative to the person's palette, including the deepest skin tones.
        def glaze(cx, cz, wx, wz):
            return np.exp(-((a-cx)/wx)**2-((z-cz)/wz)**2)*ramp(y, 39, 12)
        lay(c, SHADE, .24*glaze(58, -98, 16, 34)+.22*glaze(36, -171, 14, 18))
        lay(c, WARM, .31*glaze(43, -127, 18, 13)+.22*glaze(15, -106, 5, 6))
        lay(c, DEEP, .16*glaze(30, -96, 17, 5)+.20*glaze(0, -190, 14, 3))
        c *= (1+.105*glaze(0, -70, 31, 28)+.13*glaze(0, -129, 4, 17)
              +.12*glaze(42, -122, 12, 5)+.08*glaze(0, -198, 17, 6))[:, None]
        if self.age:                                       # lines: brow, beside the eyes, from the nose to the mouth
            for h, w in ((-52, .12), (-62, .16), (-72, .13)): lay(c, SHADE, self.age*w*2*np.exp(-((z-h-3*np.cos(a/17))/1.4)**2)*ramp(a, 42, 26)*on)
            lay(c, SHADE, self.age*.6*np.exp(-((a-(19+.62*(-150-z)))/2.)**2)*ramp(z, -146, -152)*ramp(z, -182, -172)*on)
            for k in (-5, 0, 5): lay(c, SHADE, self.age*.6*np.exp(-((z+103+k-.35*k*(a-52)/6)/1.)**2)*np.exp(-((a-54)/6)**2)*(y < 30))
        if self.freckles: r = np.random.default_rng(4); [lay(c, SHADE, .5*np.exp(-(((x-u)/1.1)**2+((z-w)/1.1)**2))*on) for u, w in zip(r.normal(0, 24, self.freckles), r.normal(-133, 8, self.freckles))]
        if self.female: top = np.interp(a, (0, 3, 7, 14, 21, 26.5), (-167.4, -166.4, -165.8, -168.4, -173.2, -177.6)); low = np.interp(a, (0, 8, 15, 21, 26.5), (-187.4, -186.8, -184.4, -181, -178)); m = (a < 27.5)*on*1.
        else: top = np.interp(a, (0, 5, 15, 26), (-168.5, -168, -170.5, -176)); low = np.interp(a, (0, 10, 18, 26), (-185, -184.5, -181.5, -178)); m = .80*(a < 27)*on
        lay(c, self.lips*.82, ramp(z, top+1.2, top-1.2)*ramp(z, -176.9, -176.1)*m)
        lay(c, self.lips, ramp(z, low-1.2, low+1.2)*ramp(z, -176.1, -176.9)*m)
        lay(c, self.lips*1.32, .68*glaze(4, -181, 10, 1.9)*m)
        lay(c, DEEP, .48*glaze(25, -177, 3, 2.3))
        lay(c, INK if self.female else DEEP, .47*np.exp(-((z+176)/1.05)**2)*ramp(a, 27, 23)*on)
        if hairy is not None: hairy(c, P)
        return c

    def thing(self, name, V, F, C, gloss, tris, detail, metal=0.): return self.fig.sheet(name, self.placed(V), F, C, gloss, metal, 'head', tris, detail)
    def onto(self, xz, lift, tree):
        r = []
        for x, z in xz: h = tree.ray_cast(Vector((x, -90, z)), Vector((0, 1, 0)))[0]; r.append((x, (h.y if h and h.y < 25 else 0)-lift, z))
        r = np.array(r); r[:, 1] = np.convolve(np.pad(r[:, 1], 3, 'edge'), np.ones(7)/7, 'valid'); return r
    def build(self, hairy=None):
        v, f, e = self.plain(); V = self.shaped(v); mine = BVHTree.FromPolygons(V.tolist(), f); self.thing('Head', V, f, self.skin(v, hairy), .36, 12000, 2.1); m = self.m; DEEP = self.tone[3]; q = m[0]/29.3
        for s, n in ((1, 'L'), (-1, 'R')):
            g = e[e[:, 0]*s > 0]; c = (g.min(0)+g.max(0))/2; rad = np.ptp(g[:, 0])/2; gap = []
            for x in np.linspace(m[0]-17, m[0]+18, 71):     # where the lids part
                z = np.arange(m[1]-14, m[1]+14, .25); eye = c[1]-np.sqrt(np.maximum(rad**2-(x-abs(c[0]))**2-(z-c[2])**2, 0)); see = []
                for zz, yy in zip(z, eye): h = mine.ray_cast(Vector((s*x, -90, zz)), Vector((0, 1, 0)))[0]; see.append(h is None or h.y > yy+.02 and yy < c[1])
                if any(see): gap.append((x, z[see].min(), z[see].max()))
            G = np.array(gap); sm = lambda k: np.convolve(np.pad(G[:, k], 4, 'edge'), np.ones(9)/9, 'valid'); t = np.linspace(0, 1, len(G)); L = self.lashes
            B, F, C = painted_eye(c, rad, G, self.eyes)
            self.thing('Eye '+n, B, F, C, .6, 350, 2.4)
            up = np.c_[s*G[:, 0], sm(2)+.45]
            if L: k = np.linspace(0, 1, 9)[1:, None]; up = np.vstack([up, up[-1]+k*[s*3.4, 1.6]]); t = np.linspace(0, 1, len(up))
            w = .08+(.36+(1.36 if L else .56)*np.sin(np.pi*t*.84))*ramp(t, 0, .19)*ramp(t, 1, .85)
            path = self.onto(up, .4, mine)
            globe = c[1]-np.sqrt(np.maximum(0, rad**2-(path[:, 0]-c[0])**2-(path[:, 2]-c[2])**2))
            path[:, 1] = np.minimum(path[:, 1], globe-.18)
            R, F = ribbon(path, w, w*.7)
            self.thing('Lids '+n, R, F, np.tile(INK if L else INK*.78+DEEP*.22, (len(R), 1)), .3, 280, 1.6)
            w = np.full(len(G), .32); R, F = ribbon(self.onto(np.c_[s*G[:, 0], sm(1)-.2], .1, mine), w, w); self.thing('Lids lower '+n, R, F, np.tile(DEEP, (len(R), 1)), .3, 160, 1.4)
            arch, thick, cross = (*(self.brows or (0., 1.)), 0.)[:3]; base = m[1]+(18.2 if self.female else 16.2); pts = [(-15.5, 1.1+cross), (-8.5, 1.5-arch*.1+cross*.6), (1, 1.9), (10.5, 2.4+arch), (18.5, -.8+arch*.4), (25, -6.2)] if self.female else [(-18, .5+cross), (-10.5, 1.4-arch*.2+cross*.6), (1, 1.2), (11, 1.8+arch), (19, -2.+arch*.4), (26, -8.)]
            b = spline([(m[0]+u*q, base+h) for u, h in pts], 44)
            t = np.linspace(0, 1, 44)
            w = (3.0 if self.female else 4.1)*thick*ramp(t, -.09, .14)*(1-t**(2.4 if self.female else 3))**.8+.16
            R, F = ribbon(self.onto(np.c_[b[:, 0]*s, b[:, 1]], .15, mine), w, .37+.32*w, 14)
            strands = 1+.13*np.sin(np.repeat(t, 14)*90-s*R[:, 2]*.82)
            self.thing('Brows '+n, R, F, lin(self.brow)*strands[:, None], .25, 250, 1.8)

    # ---- beards, trimmed to an edge
    def moved(self, ob):
        me = ob.data; V = np.array([p.co[:] for p in me.vertices])*[1000, -1000, 1000]; V = self.placed(V*[1, -1, 1], False)*[1, -1, 1]/1000; me.vertices.foreach_set('co', V.ravel()); me.update(); return ob
    def beard(self, grown, dark, light, deep=3.6, chin=2.6, tris=6000):
        """grown(points as on Man 2) is how far inside the trimmed edge a point lies."""
        dark, light = lin(dark), lin(light); comb = lambda P: (lambda x, y, z: np.sin(np.arctan2(x, 80-y)*150+2.4*np.sin(z*.16+np.arctan2(x, 80-y)*9)+1.5*np.sin(z*.37)))(*P)
        def fn(P): Q = (P[0], -P[1], P[2]); S = self.same(Q); g = grown(S); full = deep+chin*ramp(S[2], -196, -212)*ramp(np.abs(S[0]), 44, 20); return (self.bare(Q)+2.2-(full+2.2)*ramp(g, -1.6, 4.2)-.35*comb(Q)*ramp(g, 0, 4))*.85
        def paint(P, n): w = ramp(comb((P[0], -P[1], P[2])), .1, .95)[:, None]*.75; return dark*(1-w)+light*w
        low = self.m[5]-26-chin*3; self.fig.keep(self.moved(solid('Beard', fn, (-82, -78, low), (82, 60, -104), 1.15, paint, .22)), 'head', tris, 1.5)


CHEEK = np.radians((0, 13, 17, 24, 32, 42, 54, 65, 74, 80, 88)), (-195, -194, -172, -168, -174, -176, -168, -153, -136, -118, -110)
def moustache(P): x, y, z = P; a = np.abs(x); return np.where(y < 12, np.minimum(4.6-np.abs(z-np.interp(a, (0, 5, 15, 24, 30), (-161.5, -160.5, -162.5, -169, -180))), 32-a), -9.)
def walrus(P): x, y, z = P; a = np.abs(x); return np.where(y < 16, np.minimum(8.5*(1-.35*ramp(a, 24, 42))-np.abs(z-np.interp(a, (0, 6, 18, 32, 42), (-165, -163, -167, -176, -186)))*.9, 44-a), -9.)
def soul(P): x, y, z = P; return np.where(y < 12, np.minimum(6.5-np.abs(x), np.minimum(-188-z, z+199)), -9.)
def jaw(P): x, y, z = P; th = np.arctan2(np.abs(x), 80-y); return np.minimum(np.minimum(np.interp(th, *CHEEK)-z, z-np.interp(y, (-10, 22, 48, 66), (-224, -222, -205, -182))), np.interp(z, (-190, -160, -120), (60, 66, 71))-y)*.8
def chin(P): x, y, z = P; a = np.abs(x); return np.minimum(np.minimum(np.interp(a, (0, 14, 22), (-196, -198, -206))-z, z+223), np.minimum(23-a, 26-y))*.8
def full(P): return np.maximum(np.maximum(jaw(P), moustache(P)), soul(P))
def goatee(P): return np.maximum(np.maximum(chin(P), moustache(P)), soul(P))
