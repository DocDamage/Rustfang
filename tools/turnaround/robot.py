"""What the machines share: faceted plates, the frame under a robot's armour, wheels, and where the garage's panels go.

Armour is modelled on its bone and lies in the vehicle in miniature: the whole robot on its back, head to the nose.
"""
from mathutils import Matrix
from mathutils.geometry import delaunay_2d_cdt
from machine import *

NATIVE = json.loads((Path(__file__).resolve().parent/'machines/native.json').read_text())
PAIRED = {'upperArm', 'foreArm', 'hand', 'thigh', 'calf', 'foot'}
WHEN = dict(chest=.04, pelvis=.08, head=.14, upperArm=.08, foreArm=.12, hand=.14, thigh=.14, calf=.18, foot=.24)
ON = {'z': lambda u, v, d: (u, v, d), 'x': lambda u, v, d: (d, v, u), 'y': lambda u, v, d: (u, d, v)}


def angles(M):
    """XYZ euler of a rotation matrix, as three.js reads it."""
    if abs(M[0, 2]) > .999999: return [math.atan2(M[2, 1], M[1, 1]), math.copysign(math.pi/2, M[0, 2]), 0.]
    return [float(a) for a in (math.atan2(-M[1, 2], M[2, 2]), math.asin(max(-1, min(1, M[0, 2]))), math.atan2(-M[0, 1], M[0, 0]))]


# ---- plates ------------------------------------------------------------------------------------------------------------
def sym(half):
    """A closed outline from its left half, top to bottom."""
    return list(half)+[(-x, *p) for x, *p in half[::-1] if abs(x) > 1e-6]


def both(points): return [*points, *[(-x, *p) for x, *p in points if abs(x) > 1e-6]]


def facet(outline, ridges=(), thick=.05, axis='z', face=1, bevel=.007, angle=16):
    """A folded plate. `outline` and every chain in `ridges` are (u, v, depth): 'z' takes x, y; 'x' takes z, y; 'y' takes x, z."""
    P, E = [tuple(map(float, p)) for p in outline], []
    n = len(P)
    for chain in ridges:
        k = len(P); P += [tuple(map(float, p)) for p in chain]; E += [(k+i, k+i+1) for i in range(len(chain)-1)]
    flat, _, tris, whose, *_ = delaunay_2d_cdt([Vector(p[:2]) for p in P], E, [list(range(n))], 1, 1e-5); D = []
    for i, p in enumerate(flat): D.append(P[whose[i][0]][2] if whose[i] else np.interp(0, [0], [np.mean([q[2] for q in P])]))
    at = ON[axis]; front = [at(p.x, p.y, d) for p, d in zip(flat, D)]; back = [at(p.x, p.y, d-face*thick) for p, d in zip(flat, D)]; k = len(front); edges = {}
    for t in tris:
        for a, b in zip(t, (*t[1:], t[0])): edges.setdefault((min(a, b), max(a, b)), []).append((a, b))
    F = [list(t) for t in tris]+[[k+i for i in t[::-1]] for t in tris]+[[a, b, k+b, k+a] for e in edges.values() if len(e) == 1 for a, b in e]
    return Solid.of(front+back, F).bevel(bevel, angle)


def cuff(rows, wall=.045, bevel=.012, c=.06):
    """An open sleeve down a limb: (y, x0, x1, z0, z1) from the top."""
    return loft([rect(x0, x1, z0, z1, y, c) for y, x0, x1, z0, z1 in rows], 0, hollow=wall).bevel(bevel, 26)


def block(rows, bevel=.012, c=.05):
    return loft([rect(x0, x1, z0, z1, y, c) for y, x0, x1, z0, z1 in rows], bevel)


def disc(r, w, c, axis='x', seg=18, lip=.02):
    """A round boss `w` either side of its centre."""
    return lathe([(0, -w), (r-lip, -w), (r, -w+lip), (r, w-lip), (r-lip, w), (0, w)], c, axis, seg)


def ring(r0, r1, w, c, axis='x', seg=24): return lathe([(r0, -w), (r1, -w), (r1, w), (r0, w)], c, axis, seg)


def piston(a, b, r, body='iron', rod_='chrome', k=.55):
    a, b = np.array(a, float), np.array(b, float); m = a+(b-a)*k; return {body: [rod(a, m, r, seg=12, bevel=r*.18)], rod_: [rod(m-(b-a)*.04, b, r*.55, seg=10)]}


def bolts(points, r=.018, h=.014, axis='z', face=1): return [lathe([(0, 0), (r, 0), (r*.8, face*h), (0, face*h)], p, axis, 6) for p in points]


def merge(*maps):
    out = {}
    for m in maps:
        for k, v in m.items(): out.setdefault(k, []).extend(v)
    return out


# ---- wheels -------------------------------------------------------------------------------------------------------------
def tyre(c, r, w, hub='dish', lugs=24, rim=.62, tread=.05, twin=False, colors=('rubber', 'steel', 'iron', 'chrome'), holes=8):
    """A tyre with blocks across its tread. `twin` gives it a face on either side."""
    rub, met, low, shine = colors; h = w/2; out = {rub: [lathe([(r*rim, -h*.84), (r*(rim+.14), -h), (r*.9, -h*.94), (r*.97, -h*.66), (r*.97, h*.66), (r*.9, h*.94), (r*(rim+.14), h), (r*rim, h*.84)], c, 'x', 32)], met: [], low: [], shine: [], 'seam': []}
    for i in range(lugs):
        for k, x in enumerate((-1, 1)): out[rub].append(hull([(x*h*a, r*b, z*r*tread*d) for a, b, d in ((.05, 1., 1.5), (.62, 1., 1.5), (.05, .95, 1.7), (.62, .95, 1.7), (.94, .93, 1.2), (.97, .80, 1.)) for z in (-1, 1)], .004).turn((2*math.pi*(i+k*.5)/lugs, 0, 0)).move(*c))
    def side(f):
        S = lambda pr, col, seg=28: out[col].append(lathe([(a*r, f*b*h) for a, b in pr], c, 'x', seg))
        S([(rim-.05, .2), (rim+.03, .2), (rim+.03, .92), (rim-.01, .98), (rim-.05, .9)], shine if hub == 'spoke' else met); S([(0, .1), (rim, .1), (rim, .16), (0, .16)], 'seam')
        if hub == 'spoke':
            for i in range(5): out[met].append(hull([(f*h*x, r*y, z*r*q) for x, y, q in ((.80, .1, .09), (.62, rim, .10), (.2, .1, .13), (.2, rim, .15)) for z in (-1, 1)], .006).turn((2*math.pi*i/5, 0, 0)).move(*c))
            S([(0, .95), (.10, .92), (.15, .72), (.17, .2), (0, .2)], shine, 12)
        elif hub == 'saw': pass
        else:
            d = .55 if hub == 'dish' else .2; S([(0, d), (.24, d), (.30, .34), (rim-.08, .46), (rim-.02, .46), (rim-.02, .16), (0, .16)], met)
            S([(0, d+.34), (.10, d+.32), (.14, d+.18), (.14, d), (0, d)], low, 14)
            for i in range(holes): a = 2*math.pi*(i+.5)/holes; q = .44*r*(rim/.62); out['seam'].append(lathe([(0, 0), (r*.06, 0), (r*.06, f*h*.05), (0, f*h*.05)], (c[0]+f*h*.42, c[1]+q*math.cos(a), c[2]+q*math.sin(a)), 'x', 10))
            out[shine] += [lathe([(0, 0), (r*.032, 0), (r*.026, f*h*.14), (0, f*h*.14)], (c[0]+f*h*d*.98, c[1]+r*.185*math.cos(a), c[2]+r*.185*math.sin(a)), 'x', 6) for a in np.arange(6)*math.pi/3]
    side(1)
    if twin: side(-1)
    else: out['seam'].append(lathe([(0, -h*.6), (r*rim, -h*.6), (r*rim, -h*.4), (0, -h*.4)], c, 'x', 20))
    return {k: v for k, v in out.items() if v}


def sawblade(c, r, w, teeth=22, depth=.13, hook=.55, bore=0.):
    """A toothed disc, spun forward."""
    pts = []
    for i in range(teeth):
        for f, q in ((0, 1-depth), (.12, 1-depth*.9), (.12+hook*.8, 1.), (.12+hook, .985), (.98-hook*.18, 1-depth*.8)): a = 2*math.pi*(i+f)/teeth; pts.append((r*q*math.cos(a), r*q*math.sin(a)))
    s = prism(pts, -w/2, w/2, 'x', .003)
    if bore: s = s.cut(lathe([(0, -w), (bore, -w), (bore, w), (0, w)], (0, 0, 0), 'x', 24))
    return s.move(*c)


# ---- the robot ----------------------------------------------------------------------------------------------------------
class Robot(Machine):
    """`den` is where the miniature robot lies in the vehicle: x, y, z and its scale. `px` measures the drawn robot."""
    def __init__(self, id, art, den, px=None, rig=None, shift=0., **meta):
        if rig: meta['rig'] = rig
        if shift: meta['shift'] = [shift, 0, 0]
        super().__init__(id, art, **meta); n = NATIVE[id.removesuffix('-alt')]; R = {**n['rig'], **(rig or {})}; self.shift = np.array([shift, 0, 0]); self.n, self.R, self.den = n, R, den; H = R['hipHeight']; chest = np.array([0, H+R['waist']+R['chestRise'], 0.]); hip = np.array([0, H, 0.])
        self.root = {'chest': chest, 'pelvis': hip, 'head': chest+R['neck']}; low = np.array(R['hipJoint'])+hip
        self.root.update(thigh=low, calf=low-[0, R['thigh'], 0], foot=np.array([low[0], R['ankle'], 0]))
        for s in 'LR': a = R['arms'][s]; q = chest+a['shoulder']; self.root.update({'upperArm'+s: q, 'foreArm'+s: q-[0, a['upper'], 0], 'hand'+s: q-[0, a['upper']+a['fore'], 0]})
        self.views, self.skin = {}, []
        if px: self._look(**px)

    def _look(self, K, f, s, b, chest, pelvis, head, arm=None, sarm=None, leg=None, sleg=None, headK=None):
        """Pixels: a metre, the three centre columns, three rows, and shoulder/elbow/wrist and hip/knee/ankle seen from the front and the side."""
        R = self.R
        for bone, row, k in (('chest', chest, K), ('pelvis', pelvis, K), ('head', head, headK or K)): v = (row, 0, -k, 0); self.views[bone] = {'f': View((0, 0, 1), (f, k, 0, 0), v), 'b': View((0, 0, -1), (b, -k, 0, 0), v), 's': View((1, 0, 0), (s, 0, 0, -k), v)}
        for joints, side, bones, L in ((arm, sarm, ('upperArm', 'foreArm'), (R['arms']['L']['upper'], R['arms']['L']['fore'])), (leg, sleg, ('thigh', 'calf'), (R['thigh'], R['calf']))):
            for i, bone in enumerate(bones):
                w = {}
                if joints: w['f'] = joints[i:i+2]; w['b'] = [(b-(u-f), v) for u, v in w['f']]
                if side: w['s'] = side[i:i+2]
                self.views[bone] = bone_views(L[i], K, **w)
        if leg: (u, v), q = leg[2], sleg[2][0] if sleg else s; r = (v, 0, -K, 0); self.views['foot'] = {'f': View((0, 0, 1), (u, K, 0, 0), r), 'b': View((0, 0, -1), (b-(u-f), -K, 0, 0), r), 's': View((1, 0, 0), (q, 0, 0, -K), r)}

    def on(self, bone, name, at=(0, 0, 0), side='', delay=None, t=None, lie=None, views=None, **extra):
        """Starts a piece of armour in the space of its bone. `side` makes it for one arm or leg only."""
        d = self.den; t = t or d[3]; key = bone+side if bone+side in self.root else bone+'L' if bone+'L' in self.root else bone; q = self.root[key]+at; flip = -1 if side == 'R' and key == bone else 1
        car = lie or dict(p=[d[0]+t*q[0]*flip, d[1]-t*q[2], d[2]+t*(q[1]-self.root['pelvis'][1])], r=[UP, 0, 0])
        return self.part(name+side, views or self.views.get(bone, {}), at, car, bone+side, dict(p=[float(v) for v in at]), mirror=bone in PAIRED and not side, delay=WHEN[bone] if delay is None else delay, tuck=t, **extra)

    def keep(self, name, views=None, at=None, fold=None, seat=None, **over):
        """Starts a part the older machine moves in a way of its own, modelled where it sits on the vehicle. `seat` is a point
        of the vehicle and the one on the bone where it goes."""
        n = {**self.n['moving'][name], **over}; mirror = n.pop('mirror', False)
        if 'on' in n: h = self.parts[n['on']]; q = h['origin']+n['at']['p']; self.part(name, views or {}, q, q, h['info']['bone'], q, mirror=mirror, **{k: v for k, v in n.items() if k not in ('car', 'bone', 'bot', 'delay')}); return self
        car, bone, bot = n.pop('car'), n.pop('bone'), dict(n.pop('bot')); q = np.array(car['p'], float)-self.shift if at is None else np.array(at, float); M = euler(car.get('r', (0, 0, 0))).T
        turn = lambda pose: {**pose, 'r': angles(euler(pose.get('r', (0, 0, 0)))@M)}
        if n.get('gear'): n['gear'] = turn(n['gear'])
        else: n.pop('gear', None)
        if 'bot' not in over: bot = turn(bot)         # a place given by hand is for the part as it is modelled
        if seat: bot['p'] = self._seat(q, seat, bot.get('r'), fold)
        return self.part(name, views or {}, q, q.tolist(), bone, bot, fold, mirror, **n)

    def _seat(self, q, seat, r, fold): return (np.array(seat[1], float)-(fold or 1)*euler(r or (0, 0, 0))@(np.array(seat[0], float)-q)).tolist()

    def panel(self, name, views, bone, on_car, on_bone, r=None, fold=None, mirror=True, delay=None, **extra):
        """Starts a panel of the vehicle: this point of it lands on that point of the bone, turned by `r`."""
        return self.part(name, views or {}, on_car, on_car, bone, dict(p=list(on_bone), **({'r': list(r)} if r else {})), fold, mirror, delay=WHEN[bone.rstrip('LR')] if delay is None else delay, **extra)

    # ---- what is under the armour
    def frame(self, arm=1., leg=1., body=1., steel='steel', iron='iron', dark='dark', fist='steel', skip=()):
        """Ribs, spine, joints, pistons and fists, as thick as asked."""
        R = self.R; S, U, F = (R['arms']['L'][k] for k in ('shoulder', 'upper', 'fore')); cr, wa, hx = R['chestRise'], R['waist'], R['hipJoint'][0]; N = R['neck']; w = .62*S[0]*body; T, C, A = R['thigh'], R['calf'], R['ankle']; do = lambda n: n not in skip
        if do('ribcage'):
            top = max(S[1]+.12, N[1]-.12); m = self.on('chest', 'ribcage'); m.add(dark, hull([(x*sx, y, z) for sx in (1, -1) for x, y, z in ((w*.8, top, -.18), (w*.7, top-.04, .12), (w, S[1]-.1, .22*body), (w, S[1]-.1, -.24*body), (w*.62, -cr*.42, .20*body), (w*.62, -cr*.42, -.2*body))], .025))
            m.add(iron, rod((w*.8, S[1], S[2]), (S[0]-.10*arm, S[1], S[2]), .11*arm, seg=14), both=True); m.add(steel, *[box((w*.86, y, .0), (.12, .05, .44*body), .01) for y in np.linspace(S[1]-.28, -cr*.28, 3)], both=True)
        if do('neck'): m = self.on('chest', 'neck'); a = np.array([0, max(S[1], N[1]-.42), N[2]*.55-.02]); b = np.array(N)+[0, .06, -.03]; m.add(dark, rod(a, b, .11, .095, 12)); m.add(steel, *[ring(.09, .125, .018, a+(b-a)*k, 'y', 14) for k in (.35, .62, .86)]); m.add(iron, *[rod(a+[x, 0, .06], b+[x*.7, -.02, .05], .022, seg=8) for x in (-.11, .11)])
        if do('spine'):
            m = self.on('chest', 'spine', (0, -cr*.6, 0)); y1, y0 = -cr*.30, -(cr+wa*.55); q = max(.8, body); m.add(dark, block([(y1, -w*.55, w*.55, -.17*q, .16*q), ((y0+y1)/2, -w*.42, w*.42, -.14*q, .13*q), (y0, -w*.48, w*.48, -.16*q, .14*q)], .012))
            for i in range(3): a = y1+(y0-y1)*(i+.12)/3; b = y1+(y0-y1)*(i+.86)/3; k = w*(.40-.04*i); m.add(steel, hull([(sx*x, y, z) for sx in (1, -1) for x, y, z in ((k, a, .15*q), (k*.86, b, .13*q), (k*1.2, a, .04), (k*1.05, b, .04), (k*.5, a-.01, .205*q), (k*.42, b+.01, .185*q))], .010), box((0, (a+b)/2, -.17*q), (.18, abs(b-a), .10), .014))
            for p in (piston((w*.62, y1+.02, .06), (w*.40, y0-.02, .08), .045), piston((w*.62, y1+.02, -.12), (w*.42, y0-.02, -.10), .04)): m.add('', p, both=True)
        if do('hips'):
            m = self.on('pelvis', 'hips'); m.add(dark, hull([(sx*x, y, z) for sx in (1, -1) for x, y, z in ((hx*.72, .16, .15*body), (hx*.8, -.02, .16*body), (hx*.35, -.30, .10), (hx*.72, .16, -.17*body), (hx*.8, -.02, -.18*body), (hx*.35, -.30, -.11))], .02))
            m.add(iron, rod((-hx, R['hipJoint'][1], 0), (hx, R['hipJoint'][1], 0), .085*leg, seg=12)); m.add(steel, box((0, .10, 0), (hx*1.7, .10, .36*body), .02))
        if do('upperArmCore'):
            m = self.on('upperArm', 'upperArmCore'); r = arm; m.add(iron, disc(.17*r, .15*r, (0, 0, 0))); m.add(steel, disc(.10*r, .175*r, (0, 0, 0), seg=12)); m.add(dark, block([(-.08, -.11*r, .11*r, -.12*r, .12*r), (-U*.6, -.10*r, .10*r, -.10*r, .10*r), (-U+.06, -.07*r, .07*r, -.08*r, .08*r)]))
            for z in (-1, 1): m.add('', piston((0, -U*.18, z*.12*r), (0, -U*.86, z*.09*r), .05*r, steel))
            m.add(iron, disc(.115*r, .125*r, (0, -U, 0))); m.add(steel, disc(.06*r, .145*r, (0, -U, 0), seg=12))
        if do('foreArmCore'):
            m = self.on('foreArm', 'foreArmCore'); r = arm; m.add(dark, block([(-.02, -.08*r, .08*r, -.09*r, .09*r), (-F*.35, -.12*r, .12*r, -.13*r, .13*r), (-F*.84, -.085*r, .085*r, -.095*r, .095*r)])); m.add(iron, lathe([(0, -F-.02), (.085*r, -F-.02), (.10*r, -F+.03), (.10*r, -F+.10), (0, -F+.12)], (0, 0, 0), 'y', 14)); m.add(steel, ring(.09*r, .118*r, .016, (0, -F+.07, 0), 'y', 16))
            for x in (-1, 1): m.add('', piston((x*.06*r, -.10, -.14*r), (x*.05*r, -F*.88, -.09*r), .034*r, steel))
        if do('fist'): self.fist('hand', 'fist', arm, fist, iron)
        if do('thighCore'):
            m = self.on('thigh', 'thighCore'); r = leg; m.add(iron, disc(.16*r, .15*r, (0, 0, 0))); m.add(dark, block([(.02, -.11*r, .11*r, -.12*r, .12*r), (-T*.35, -.14*r, .14*r, -.15*r, .14*r), (-T*.9, -.10*r, .10*r, -.11*r, .11*r)]))
            for x in (-1, 1): m.add('', piston((x*.09*r, -T*.22, -.15*r), (x*.07*r, -T*.92, -.10*r), .045*r, steel))
            m.add(iron, disc(.14*r, .15*r, (0, -T, 0))); m.add(steel, disc(.075*r, .175*r, (0, -T, 0), seg=14)); m.add(steel, box((0, -T*.72, .12*r), (.14*r, T*.34, .07*r), .014))
        if do('calfCore'):
            m = self.on('calf', 'calfCore'); r = leg; m.add(dark, block([(-.05, -.09*r, .09*r, -.10*r, .10*r), (-C*.3, -.12*r, .12*r, -.14*r, .11*r), (-C*.92, -.075*r, .075*r, -.085*r, .085*r)])); m.add(iron, disc(.115*r, .14*r, (0, -C, 0))); m.add(steel, disc(.06*r, .16*r, (0, -C, 0), seg=12))
            for x in (-1, 1): m.add('', piston((x*.075*r, -C*.18, -.15*r), (x*.06*r, -C*.9, -.10*r), .042*r, steel))
            m.add(steel, *[box((0, -C*k, -.15*r), (.20*r, .035, .06*r), .008) for k in (.34, .52, .70)])

    def fist(self, bone, name, k=1., steel='steel', iron='iron', side='', **extra):
        """A half-closed hand with jointed fingers."""
        m = self.on(bone, name, side=side, **extra); s = -1 if side == 'R' else 1; put = lambda c, *q: m.add(c, *([a.flipped() for a in q] if s < 0 else q)); put(iron, lathe([(0, -.05*k), (.075*k, -.05*k), (.075*k, .03*k), (0, .03*k)], (0, 0, 0), 'y', 12))
        put(iron, box((0, -.15*k, 0), (.11*k, .20*k, .26*k), .02*k)); put(steel, hull([(x*k, y*k, z*k) for x, y, z in ((.05, -.03, -.12), (.05, -.03, .12), (.085, -.06, -.11), (.085, -.06, .11), (.10, -.24, -.14), (.10, -.24, .14), (.05, -.26, -.14), (.05, -.26, .14))], .010*k))
        for i, z in enumerate((-.105, -.035, .035, .105)):
            z *= k; q = (.0, .02, .015, -.01)[i]*k; a, b, c, d = np.array([.055*k, -.255*k, z]), np.array([.035*k, -.36*k-q, z]), np.array([-.055*k, -.39*k-q, z]), np.array([-.105*k, -.30*k-q, z])
            for u, v, e, col in ((a, b, .060, steel), (b, c, .054, steel), (c, d, .048, iron)): g = Vector((0, 1, 0)).rotation_difference(Vector(v-u)).to_matrix(); f = box((0, 0, 0), (e*k, np.linalg.norm(v-u)*1.06, .058*k), .010*k); [setattr(p, 'co', g@p.co+Vector((u+v)/2)) for p in f.bm.verts]; put(col, f.tidy())
        for u, v, e in (((.02, -.09, .14), (-.05, -.19, .185), .062), ((-.05, -.19, .185), (-.12, -.29, .13), .052)): put(steel, rod(np.array(u)*k, np.array(v)*k, e*k*.55, seg=8, bevel=.006*k))

    def rolls_up(self, shell, R=None, size=None):
        """Gives every part a place in the ball it can roll up into: `shell` covers the outside, from the middle to the caps, and the rest hides."""
        R = R or self.R['hipHeight']*.86; size = size or R*.84; slots = [(20, a) for a in range(0, 360, 45)]+[(56, a+22) for a in range(0, 360, 60)]+[(90, 0)]; spare = list(shell)
        for name, p in self.parts.items():
            i = p['info']; o = p['origin']; C = np.concatenate([s.triangles()[0] for _, s, _, _, _ in p['pieces']]); lo, hi = C.min(0), C.max(0); c, d = (lo+hi)/2, hi-lo
            if name in spare:
                side, rnd = (math.radians(v) for v in slots[spare.index(name)]); n = np.array([math.sin(side), math.cos(side)*math.cos(rnd), math.cos(side)*math.sin(rnd)]); ax = int(np.argmin(d)); s = 1. if (c-(0, 1.4, 0) if p['tuck'] == 1 else c)[ax] >= 0 else -1.; k = size/max(d)
                j = [a for a in range(3) if a != ax][0]; ahead = np.array([0, -math.sin(rnd), math.cos(rnd)]); M = np.zeros((3, 3)); M[:, ax] = n*s; M[:, j] = ahead; o3 = 3-ax-j; M[:, o3] = np.cross(M[:, (o3+1) % 3], M[:, (o3+2) % 3]); q = n*R-M@((c-o)*k)-n*k*d[ax]/2; i['gear'] = dict(p=q.tolist(), r=angles(M), bone='pelvis'); i['rolled'] = float(k/p['tuck'])
            else: k = min(i.get('fold', 1)*p['tuck'], R*1.15/np.linalg.norm(d)); i['gear'] = dict(p=(-(c-o)*k).tolist(), r=[0, 0, 0], bone='pelvis'); i['rolled'] = float(k/p['tuck'])
            i.setdefault('fold', 1)

    # ---- places for the garage's plates, stickers and bare ribs
    def plates(self, *wanted):
        """(part, 'side' | 'top' | 'front' | 'back'), the best place first."""
        way = {'side': (0, 1), 'top': (1, 1), 'front': (2, 1), 'back': (2, -1)}; rows = [self._flat(name, *way[w]) for name, w in wanted]; return [r for r in rows if r]

    def _flat(self, name, ax, face, cell=.03):
        p = self.parts[name]; best = None; C = np.concatenate([(lambda P, T: P[T]-p['origin'])(*s.triangles()) for c, s, _, g, _ in p['pieces'] if not g and c != 'seam']); n = np.cross(C[:, 1]-C[:, 0], C[:, 2]-C[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); keep = n[:, ax]*face > .45; lo, hi = C.reshape(-1, 3).min(0), C.reshape(-1, 3).max(0); size = (hi-lo)/2; box_ = dict(on=name, c=((lo+hi)/2).round(4).tolist(), s=size.round(4).tolist(), flat=ax, single=not p['mirror'])
        if not keep.any(): return None
        C = C[keep]; a, b = [(2, 1), (0, 2), (0, 1)][ax]; cell = max(cell, float(max(hi[a]-lo[a], hi[b]-lo[b]))/36); o = np.array([lo[a], lo[b]]); W, H = int((hi[a]-lo[a])/cell)+2, int((hi[b]-lo[b])/cell)+2; Z = np.full((H, W), -9.); q = np.array([(i/14, j/14) for i in range(15) for j in range(15-i)]); pts = (C[:, None, 0]*(1-q.sum(1))[None, :, None]+C[:, None, 1]*q[None, :, :1]+C[:, None, 2]*q[None, :, 1:]).reshape(-1, 3); ij = ((pts[:, [a, b]]-o)/cell).astype(int); np.maximum.at(Z, (ij[:, 1], ij[:, 0]), pts[:, ax]*face)
        for _ in range(2): Z = np.where(Z > -8, Z, np.max([np.roll(Z, s, x) for s in (1, -1) for x in (0, 1)], 0))
        for w in range(max(5, int(.17/cell)), W+1, 2):
            for h in range(max(4, int(.14/cell)), H+1, 2):
                if best and w*h <= best[0]: continue
                for j in range(0, H-h+1, 2):
                    for i in range(0, W-w+1, 2):
                        R = Z[j:j+h, i:i+w]
                        if (R < -8).mean() > .02: continue
                        gy, gx = np.mgrid[0:h, 0:w]; ok = R > -8; A = np.stack([gx[ok]*cell, gy[ok]*cell, np.ones(ok.sum())], 1); c, *_ = np.linalg.lstsq(A, R[ok], rcond=None); e = R[ok]-A@c
                        if e.std() < .014 and abs(e).max() < .045 and np.hypot(c[0], c[1]) < .9 and (not best or w*h > best[0]): best = (w*h, i, j, w, h, c, e.max())
        if not best: return box_ | dict(p=None)
        _, i, j, w, h, c, up = best; u0, v0 = o[0]+(i+w/2)*cell, o[1]+(j+h/2)*cell; d = c[0]*(w-1)/2*cell+c[1]*(h-1)/2*cell+c[2]; n = np.zeros(3); n[ax], n[a], n[b] = face, -c[0], -c[1]; n /= np.linalg.norm(n); at = np.zeros(3); at[ax], at[a], at[b] = d*face, u0, v0
        y = np.zeros(3); y[b] = -1. if ax == 1 else 1.; y -= n*(y@n); y /= np.linalg.norm(y); M = np.stack([np.cross(y, n), y, n], 1); return box_ | dict(p=(at+n*(up+.012)).round(4).tolist(), r=[round(v, 4) for v in angles(M)], w=round(w*cell*.94, 3), h=round(h*cell*.94, 3))

    def _cloud(self, bone=None, cell=.05):
        """Points all over the vehicle, or over everything that ends up on one bone."""
        out = []
        for p in self.parts.values():
            i = p['info']; name = i.get('bone', '').rstrip('LR')
            if (bone and name != bone) or (not bone and p['tuck'] != 1): continue
            for c, s, _, g, _ in p['pieces']:
                P, T = s.triangles(); C = P[T]
                if bone: C = (C-p['origin'])*(i.get('fold', 1)*p['tuck'])@euler(i['bot'].get('r', (0, 0, 0))).T+i['bot']['p']
                k = np.clip(np.ceil(np.linalg.norm(C-np.roll(C, 1, 1), axis=2).max(1)/cell).astype(int), 1, 24)
                for n in np.unique(k): w = np.array([(a, b, n-a-b) for a in range(n+1) for b in range(n+1-a)])/n; q = np.einsum('ab,tbc->tac', w, C[k == n]).reshape(-1, 3); out.append(q)
                if p['mirror'] and (not bone or bone not in PAIRED): out += [q*[-1, 1, 1] for q in out[-len(np.unique(k)):]]
        return np.concatenate(out)

    @staticmethod
    def _surface(pts, ax, sign, at, half):
        o = [i for i in range(3) if i != ax]; near = np.all(np.abs(pts[:, o]-np.array(at)[o]) < np.array(half)[o], 1); return float((pts[near, ax]*sign).max()) if near.any() else None

    def _rest(self, pts, c, half, ax, sign, sink):
        """Slides a box in or out along one axis until it sits on what is under it, edging inwards if nothing is."""
        mid = np.median(pts, 0); c = np.array(c, float); half = np.array(half, float)
        for _ in range(30):
            top = self._surface(pts, ax, sign, c, np.maximum(half*.6, .06))
            if top is not None and top*sign*0+top > mid[ax]*sign: c[ax] = sign*(top+half[ax]*(1-sink)); return c
            step = mid-c; step[ax] = 0; c += step/max(np.linalg.norm(step), 1e-6)*.08
        return c

    def seats(self, fixed):
        """Moves whatever the garage bolts on until it touches the new shape. `fixed` has the places set by hand."""
        n, clouds = self.n, {}; cloud = lambda b=None: clouds.setdefault(b, self._cloud(b)+(0 if b else self.shift)); signs = {}
        for u in n.get('signs', []):
            own = {}; fix = fixed.get('signs', {}).get(u['name']) or {}; size = fix.get('k', 1)
            if size != 1: own['k'] = size
            for key, reach, pts in (('car', 'carBox', cloud()), ('bot', 'botBox', cloud(u['bone'].rstrip('LR')))):
                pose = {**u[key], **fixed.get('signs', {}).get(u['name'], {}).get(key, {})}; lo, hi = (np.array(v)*size for v in u[reach]); p = np.array(pose['p'], float); c = p+(lo+hi)/2; half = (hi-lo)/2
                if key in fixed.get('signs', {}).get(u['name'], {}): own[key] = pose; continue
                if key == 'car': ax = 0 if abs(p[0]) > .45 else 2 if abs(p[2]) > 1.9 else 1
                else: b = u['bone'].rstrip('LR'); ax = {'head': 1 if p[1] > .3 and abs(p[2]) < .3 else 2, 'pelvis': 2, 'chest': 2}.get(b, 0)
                if key == 'bot' and ax == 2 and abs(p[2]) < .2: ax = 0
                sign = 1 if ax == 1 or p[ax] > 0 else -1; q = self._rest(pts, c, half, ax, sign, .22); own[key] = {**pose, 'p': (q-(lo+hi)/2).round(4).tolist()}
            signs[u['name']] = own; signs[u['name'][:-4]+'Shear'] = {k: v for k, v in own.items() if k != 'k'}
        g = json.loads(json.dumps(n['mounts'])); top = lambda pts, x, z, r=.13: self._surface(pts, 1, 1, (x, 0, z), (r, 9, r)); car = cloud()
        def lift(slot, key, y): p = g[slot][key]['p']; p[1] = round(y+.0, 4) if y is not None else p[1]
        lift('junk', 'car', top(car, g['junk']['car']['p'][0], g['junk']['car']['p'][2])); head = cloud('head'); lift('junk', 'bot', top(head, 0, g['junk']['bot']['p'][2]))
        x, _, z = g['guns']['car']['p']; lift('guns', 'car', top(car, x, z)); x, _, z = g['guns']['bot']['p']; arm = cloud('upperArm')+self.R['arms']['L']['shoulder']; lift('guns', 'bot', top(np.concatenate([cloud('chest'), arm]), x, z))
        x, _, z = g['engine']['car']['p']; y = top(car, x, z, .2); lift('engine', 'car', None if y is None else y-.06); p = g['engine']['bot']['p']; back = self._surface(cloud('chest'), 2, -1, (p[0], p[1], 0), (.2, .25, 9)); p[2] = round(-(back-.05), 4) if back else p[2]
        for k in ('inner', 'outer'): p = g['front']['car'][k]['p']; f = self._surface(car, 2, 1, (p[0], p[1], 0), (.15, .15, 9)); p[2] = round(f, 4) if f and f > 0 else p[2]
        return {k: g[k] for k in ('junk', 'guns', 'engine', 'front')} | {k: v for k, v in fixed.items() if k != 'signs'} | {'signs': {**signs, **{k: v for k, v in fixed.get('signs', {}).items() if v is None or k not in signs}}}

    def finish(self, out, plates, colors, **mounts):
        """Writes the file, with the garage's places worked out."""
        rows = self.plates(*plates); flat = [r for r in rows if r['p']]; one = lambda r, *keys: {k: r[k] for k in ('on', *keys)} | ({'single': True} if r['single'] else {})
        self.meta['mounts'] = dict(panels=[one(r, 'p', 'r', 'w', 'h') for r in flat], skins=[one(r, 'c', 's', 'flat') for r in rows[:5]], decals=[one(r, 'p', 'r', 'w', 'h') for r in flat if min(r['w'], r['h']) > .2][:2]) | self.seats(mounts)
        self.meta['colors'] = colors; print('plates', *[f"{r['on']}:{r['w']}x{r['h']}" if r['p'] else r['on']+':none' for r in rows]); self.write(out); return self


def paint(hex, shine=.2, wear=.55, skin='scuffs'): return dict(hex=hex, shine=shine, wear=wear, skin=skin)


METAL = dict(steel=paint(0x8d857d, .35, .7, 'machined'), iron=paint(0x5b5450, .25, .7, 'cast'), dark=paint(0x2d282b, .1, .4, 'works'), chrome=paint(0xc3b9ad, .7, .5, 'polish'))


def turned(*rs):
    """One euler for turning by each of these in order, about the axes of the space it ends up in."""
    M = np.eye(3)
    for r in rs: M = euler(r)@M
    return angles(M)


def nozzle(r):
    """What a jet comes out of, open to +Z, and the glow in it."""
    return [lathe([(r*.55, -r*1.2), (r*.8, -r), (r, 0), (r*1.05, r*.5), (r*.86, r*.5), (r*.6, -r*.4)], (0, 0, 0), 'z', 16)], [lathe([(0, -r*.5), (r*.66, -r*.5), (r*.66, -r*.35), (0, -r*.3)], (0, 0, 0), 'z', 12)]


def jets(m, name, r, car, bone, bot, steel='iron', **extra):
    a, b = nozzle(r); mirror = extra.pop('mirror', True); m.part(name, {}, (0, 0, 0), car, bone, bot, mirror=mirror, delay=extra.pop('delay', .16), **extra).add(steel, a); m.add('ember', b, glow=True)


def cross(c, h, w, t=.03, d=.016, axis='z', face=1):
    """A budded cross."""
    at = {'z': lambda u, v, k: (c[0]+u, c[1]+v, c[2]+face*k), 'x': lambda u, v, k: (c[0]+face*k, c[1]+v, c[2]+u)}[axis]; bar = lambda pts: hull([at(u, v, k) for u, v in pts for k in (-.004, d)], .002); y = h*.18; b = t*1.5
    return [bar([(-t*.5, -h*.5), (t*.5, -h*.5), (t*.45, h*.5), (-t*.45, h*.5)]), bar([(-w*.5, y-t*.45), (w*.5, y-t*.45), (w*.5, y+t*.45), (-w*.5, y+t*.45)])]+[bar([(u-b, v), (u, v-b*1.5), (u+b, v), (u, v+b*1.5)]) for u, v in ((-w*.5, y), (w*.5, y), (0, h*.5), (0, -h*.5))]


def spire(c, h, r=.03): return lathe([(0, 0), (r, 0), (r*1.1, h*.10), (r*.5, h*.18), (r*.6, h*.42), (r*1.05, h*.50), (r*.5, h*.60), (r*.75, h*.70), (0, h)], c, 'y', 8)
