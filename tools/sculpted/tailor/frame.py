"""A person to be dressed: the game's joints for them, and a sculpted body off the shelf that is fitted to those joints and
to the widths in their drawing. Millimetres: x to their left, f forward, z up."""
import json
import struct
from pathlib import Path
import bpy
import numpy as np
from arms import between
from field import Field
from kit import finish, ramp, si, solid, spline, su, tube

ROOT = Path(__file__).resolve().parents[3]
SHELF = ROOT/'art'/'bodies'/'bodies.blend'
# where each body on the shelf has its crotch, waist, shoulder joint and the foot of its neck, and how far forward its middle is there
BODIES = {'Man 0': ((762, 1047, 1343, 1450), (13, 34, -6, 12)), 'Man 1 slim': ((830, 1059, 1385, 1487), (18, 37, 10, 20)), 'Man 2 strong': ((858, 1165, 1425, 1525), (32, 24, 20, 30)), 'Man 3 heavy': ((823, 1060, 1390, 1495), (18, 31, 6, 20)), 'Man 4 old': ((829, 1092, 1355, 1455), (22, 34, 0, 22)),
          'Woman 0': ((759, 1040, 1310, 1410), (1, 52, 5, 15)), 'Woman 1 slim': ((742, 1006, 1275, 1375), (25, 53, 10, 20)), 'Woman 2 strong': ((761, 1032, 1310, 1410), (0, 55, 15, 18)), 'Woman 3 heavy': ((746, 1060, 1290, 1390), (40, 76, 15, 18)), 'Woman 4 old': ((732, 1028, 1245, 1345), (26, 55, 35, 45))}
# the arms come from the two finest bodies: size, where the arm starts, which way it runs, its middle on the shelf, wrist, fingers
LIMBS = {'Man': ('Man 0', 1.058, (180, 0, 1421), (.42, -.05, -.90), [(0, (179, -4, 1415)), (120, (221, -8, 1308)), (200, (264, -5, 1240)), (280, (305, -3, 1170)), (360, (337, 18, 1096)), (440, (369, 36, 1021)), (520, (398, 62, 943)), (600, (428, 88, 867)), (680, (452, 108, 792)), (760, (472, 124, 716))], 360, 540, 652, (.20, .10, -.97)),
         'Woman': ('Woman 0', 1., (166, 0, 1310), (.42, .12, -.90), [(0, (180, -7, 1315)), (120, (203, -18, 1191)), (210, (224, -24, 1101)), (320, (270, -15, 1001)), (400, (308, 1, 932)), (480, (341, 25, 862)), (560, (374, 58, 795)), (680, (420, 88, 690))], 320, 492, 596, (.24, .17, -.955))}
lin = lambda h: np.asarray(h, float) if not isinstance(h, str) else np.array([(lambda c: c/12.92 if c < .04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2], 16)/255) for i in (0, 2, 4)])


def lay(c, col, w): c[:] = c*(1-w[:, None])+(lin(col) if isinstance(col, str) else col)*w[:, None]


def dense(name):
    """A shelf body with its own smoothing applied."""
    with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = [name]
    o = b.objects[0]; bpy.context.scene.collection.objects.link(o); got = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = got.to_mesh()
    v, f = np.array([p.co[:] for p in me.vertices])*[1000, -1000, 1000], [list(p.vertices) for p in me.polygons]; got.to_mesh_clear(); bpy.data.objects.remove(o); return v, f


# Drawn sitting in a wheelchair or on a scooter: they take the height of somebody standing with the same build.
SEATED = {'rf214a': 'rf216a', 'rf214b': 'rf218b', 'rf214c': 'rf218c', 'rf214d': 'rf216d', 'rf215a': 'rf209c', 'rf215b': 'rf216d', 'rf215c': 'rf213c', 'rf215d': 'rf212d',
          'rf355a': 'rf348a', 'rf355b': 'rf349d', 'rf355c': 'rf353c', 'rf355d': 'rf358b'}   # inside a mascot suit there is an ordinary person
def standing(who): return SEATED.get(who, who)


def straight(J, hands):
    """An arm drawn bent across the body takes the length of the other one, which hangs."""
    low = int(hands[1][1] < hands[0][1])
    if abs(hands[0][1]-hands[1][1]) < .09: return hands
    a, b = (5, 3) if low else (3, 5); J[b:b+2] = J[a:a+2]*[-1, 1, 1]; h = hands[low]; return [h, [-h[0], h[1], h[2]]]


class Figure:
    def __init__(self, who, body, crotch, belt, chin, waist=None, wide=(1, 1, 1, 1), deep=(1, 1, 1, 1), hand=1.06, built=1., skin='C98650', neck=None):
        self.who, self.name = who, body; self.sex = body.split()[0]; b = (ROOT/'assets'/'pedestrians'/f'{standing(who)}.rfp').read_bytes(); n = struct.unpack('<I', b[4:8])[0]; j = json.loads(b[8:8+n]); self.tall = j['tall']*1000
        J = np.array(j['joints'])*1000; j['hands'] = straight(J, j['hands']); pair = lambda a, b: np.array([(abs(a[0])+abs(b[0]))/2, (a[2]+b[2])/2, (a[1]+b[1])/2]); self.S, self.E, self.T, self.N = pair(J[3], J[5]), pair(J[4], J[6]), pair(J[7], J[9]), pair(J[8], J[10])
        self.H, self.F = pair(*np.array(j['hands'])*1000), pair(*np.array(j['feet'])*1000); self.head = np.array([0, J[2][2], J[2][1]]); self.crotch, self.belt, self.chin = crotch, belt, chin; self.waist = waist or belt+60; self.skin = skin
        over = self.chin-self.S[2]-162*self.tall/1819; self.chin -= .45*max(over, 0); self.S[2] += .55*max(over, 0)          # a neck of natural length
        self.head[2] = self.chin-30; bz, bc = BODIES[body]; self.pz = np.array([0, crotch, self.waist, self.S[2], self.S[2]+98, self.S[2]+220.]); self.bz = np.array([0, *bz, bz[3]+122.]); k = self.S[2]/bz[2]; self.nr = neck or (66 if self.sex == 'Man' else 55); self.mid = self.head[1]+16; gap = self.S[1]-4-self.mid; gap = gap-np.clip(gap, -14, 8); self.mid += gap*.5; self.S[1] -= gap*.5; top = self.S[1]+8          # head over shoulders
        self.kx = k*np.array([wide[0], *wide, wide[3]]); self.kf = k*np.array([deep[0], *deep, deep[3]]); low = self.T[1]-4; self.cp = np.array([low, low, low+(top-low)*(self.waist-crotch)/(self.S[2]-crotch), top, self.mid, self.mid]); self.cb = np.array([bc[0], *bc, bc[3]])
        self.cut = self.S[0]-14; self.hand, self.built = hand, built; self._soft = self._raw = self._mesh = None; self.arm = self.arm_line(); self.run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(self.arm, axis=0), axis=1))]; self.legs = None

    # ---- torso
    def mesh(self):
        if self._mesh is None: self._mesh = dense(self.name)
        return self._mesh
    def centre(self, z): return np.interp(z, self.pz, self.cp)
    def body(self, P, raw=False):
        """Distance to the sculpted body in its place; without raw, minus the hollows cloth does not follow."""
        if raw and self._raw is None: self._raw = Field(*self.mesh(), 3., 60.)
        if not raw and self._soft is None: self._soft = Field(*self.mesh(), 4., 70.).blurred(10)
        x, f, z = (np.asarray(v) for v in P); kx, kf = np.interp(z, self.pz, self.kx), np.interp(z, self.pz, self.kf); g = self._raw if raw else self._soft
        d = g((x/kx, np.interp(z, self.pz, self.cb)+(f-np.interp(z, self.pz, self.cp))/kf, np.interp(z, self.pz, self.bz)))*np.minimum(kx, kf); return si(d, np.abs(x)-self.cut, 36)
    def turned(self, P): return np.degrees(np.arctan2(P[1]-self.centre(P[2]), P[0]))
    def flat(self, z):
        """Heights as they lie on the second patrol officer, for whom folds and pockets were first drawn."""
        return np.interp(z, (0, self.crotch, self.belt, self.S[2], self.head[2], self.head[2]+255), (0, 823, 1033, 1437, 1564, 1819))
    def real(self, z): return np.interp(z, (0, 823, 1033, 1437, 1564, 1819), (0, self.crotch, self.belt, self.S[2], self.head[2], self.head[2]+255))

    # ---- arms
    def arm_line(self):
        S, E, H = self.S+[-8, 1, -8], self.E+[13, -4, 8], None; W = self.E+.36*(self.H-self.E)+[32, 0, 0]; H = self.E+.93*(self.H-self.E)+[28, -8, 0]; self.elbow = E; return np.array([S, S+(E-S)/3+[2, 0, 0], S+(E-S)*2/3+[2, 0, 0], E, (E+W)/2, W, H])
    def along(self, P, upto=6):
        """Distance to the middle of an arm, how far down it, and the angle round it (0 outside, 90 in front)."""
        M = (np.abs(P[0]), P[1], P[2]); best = np.full(np.shape(P[0]), 1e9); h, ang = best*0, best*0
        for i in range(upto):
            a, b = self.arm[i], self.arm[i+1]; e = b-a; L = np.linalg.norm(e); e = e/L; q = [M[k]-a[k] for k in range(3)]; t = sum(q[k]*e[k] for k in range(3)); u = np.clip(t, 0, L if i < upto-1 else 1e9); w = [q[k]-u*e[k] for k in range(3)]
            d = np.sqrt(sum(k*k for k in w)); n = d < best; best = np.where(n, d, best); h = np.where(n, self.run[i]+(t if i == 0 else u), h); ang = np.where(n, np.degrees(np.arctan2(w[1], w[0]*.92+w[2]*.38)), ang)
        return best, h, ang
    def limb(self):
        """Points, faces, places down the arm and colours of the left arm, bent to the joints, its fingers relaxed."""
        name, size, start, axis, shelf, elbow, palm, tip, fall = LIMBS[self.sex]; axis, fall, start = (np.array(v, float) for v in (axis, fall, start)); axis /= np.linalg.norm(axis); fall /= np.linalg.norm(fall)
        v, f = dense(name); v = v*size; g = np.interp(v[:, 2], (700, 850, 950, 1150, 1280, 1340) if self.sex == 'Man' else (650, 800, 900, 1100, 1200, 1260), (300, 280, 240, 190, 185, 170) if self.sex == 'Man' else (250, 240, 215, 165, 165, 150)); keep = (v[:, 0] > g) & (v[:, 2] < (1290 if self.sex == 'Man' else 1236))
        f = [q for q in f if keep[q].all()]; used = np.unique(np.concatenate([np.array(q) for q in f])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); f = [[int(back[i]) for i in q] for q in f]; P = v[used]; t = (P-start)@axis; end = shelf[-1][0]
        S, E, W, H = self.arm[0], self.arm[3], self.arm[5], self.arm[6]; stations = [s[0] for s in shelf]; mine = [S+(E-S)*s/elbow if s <= elbow else E+(W-E)*(s-elbow)/(palm-20-elbow) if s <= palm-20 else W+(H-W)*(s-palm+20)/(end-palm+20) for s in stations]
        T = np.linspace(0, end, 381); k = np.interp(T, stations, np.arange(len(stations))); A, B = spline([s[1] for s in shelf], 3601), spline(mine, 3601); j = np.clip(k/(len(stations)-1)*3600, 0, 3600).astype(int); A, B = A[j], B[j]
        smooth = lambda M: np.stack([np.convolve(np.pad(M[:, i], 14, 'edge'), np.ones(29)/29, 'valid') for i in range(3)], 1); B = smooth(B); D = lambda M: (lambda q: q/np.linalg.norm(q, axis=1, keepdims=True))(smooth(np.gradient(M, axis=0)))
        at = np.clip(t, 0, palm); pick = lambda M: np.stack([np.interp(at, T, M[:, i]) for i in range(3)], 1); a, b, da, db = pick(A), pick(B), pick(D(A)), pick(D(B)); hand = ramp(t, palm-60, palm+20)[:, None]; db = db*(1-hand)+fall*hand; da, db = (q/np.linalg.norm(q, axis=1, keepdims=True) for q in (da, db))
        thick = np.interp(t, (0, .62*elbow, .9*elbow, 1.18*elbow, palm-20, palm+60), (1.04*self.built, 1.05*self.built, 1.02*self.built**.6, 1.04*self.built, 1.03*self.built**.4, self.hand))[:, None]; q = P-a; lengthways = np.einsum('ij,ij->i', q, da)[:, None]*da
        q = b+np.einsum('ijk,ik->ij', between(da, db), lengthways*(1+(thick-1)*hand)+(q-lengthways)*thick); return self.relaxed(q, t, f, tip, fall), f, t, elbow, palm, tip
    def relaxed(self, q, t, f, tip_at, fall):
        up = np.arange(len(q)); tip = t > tip_at
        def top(i):
            while up[i] != i: up[i] = up[up[i]]; i = up[i]
            return i
        for k in f:
            for a, b in zip(k, k[1:]+k[:1]):
                if tip[a] and tip[b]: up[top(a)] = top(b)
        side = np.array([0, 1., 0]); side -= fall*(side@fall); side /= np.linalg.norm(side); palm = np.cross(side, fall); palm *= -np.sign(palm[0]); root = np.array([top(i) if tip[i] else -1 for i in range(len(q))]); out = q.copy()
        for r in [r for r in np.unique(root[tip]) if (root == r).sum() > 120]:
            m = root == r; p = q[m]; s = (p-p[0])@fall; s -= s.min(); g = [p[(s >= a) & (s <= a+9)].mean(0) for a in (0, s.max()-12)]; d = g[1]-g[0]; lean = (d@side)/(d@fall); soft = s*s/(s+9); out[m] = p-side*(lean*.84*soft)[:, None]+palm*(s*s*.0031)[:, None]
        return out

    # ---- keeping what was made
    def keep(self, ob, hang, tris, detail): ob['hang'], ob['tris'], ob['detail'] = hang, tris, detail; return ob
    def add(self, name, fn, lo, hi, step, paint, gloss=.22, metal=0., hang='chest', tris=500, detail=1.1, wall=0.): return self.keep(solid(name, fn, lo, hi, step, lin(paint) if isinstance(paint, str) else paint, gloss, metal, **({'wall': wall} if wall else {})), hang, tris, detail)
    def rope(self, name, L, paint, gloss=.35, metal=0., hang='chest', tris=500, detail=.9, **k): return self.keep(tube(name, L, lin(paint) if isinstance(paint, str) else paint, gloss, metal, **k), hang, tris, detail)
    def sheet(self, name, V, F, C, gloss, metal=0., hang='head', tris=500, detail=1.5, open_end=False):
        me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], [list(q) for q in F]); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); finish(ob, V, lambda P, n: C, gloss, metal)
        if open_end:                                       # open at one end, so which side is out has to be measured
            me.calc_loop_triangles(); P = np.array([p.co[:] for p in me.vertices]); T = np.array([k.vertices[:] for k in me.loop_triangles]); T = T[P[T[:, 0], 0] > 0]; P = P-P[T].mean((0, 1))
            if np.einsum('ij,ij->i', P[T[:, 0]], np.cross(P[T[:, 1]], P[T[:, 2]])).sum() < 0: me.flip_normals()
        return self.keep(ob, hang, tris, detail)
