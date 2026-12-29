"""Turns the measurements into a body: six tubes of rings with one shared layout, so the whole crowd draws in one call.

Every pedestrian has the same rings, columns, triangles and paint layout (LAYOUT). What differs is where the points are,
how they hang on the bones, and what is painted on them."""
import numpy as np
from feet import near_legs
from hands import find
from measure import median, smooth
from upper_body import arm_surface, head_surface

#            rings, columns, and the box in the 512 x 256 atlas: left, top, width, height
LAYOUT = [('trunk', 24, 24, (0, 0, 208, 256)), ('head', 24, 24, (208, 0, 208, 84)),
          ('armL', 13, 10, (416, 0, 96, 128)), ('armR', 13, 10, (416, 128, 96, 128)),
          ('legL', 16, 12, (208, 84, 104, 172)), ('legR', 16, 12, (312, 84, 104, 172))]
ATLAS = (512, 256)
BONES = ['hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR']
HIPS, CHEST, HEAD = 0, 1, 2
METRES = 1.77/404                                      # a pixel of the sheets


def level(v, r=9):
    """Takes off whatever sticks out for fewer than `2*r` rows: sleeves and fingertips that touch the body."""
    slide = np.lib.stride_tricks.sliding_window_view
    low = slide(np.pad(v, r, mode='reflect'), 2*r+1).min(1)
    return slide(np.pad(low, r, mode='edge'), 2*r+1).max(1)


def pick_rows(channels, count, ends=1):
    """The rows that hold the outline best: starts with both ends and keeps adding where the drawing is furthest off."""
    c = np.stack(channels).astype('f8'); n = c.shape[1]; at = np.arange(n); rows = [0, n-1]
    if ends: rows += [ends, n-1-ends]
    while len(set(rows)) < min(count, n):
        have = np.unique(rows); err = np.zeros(n)
        for q in c: err = np.maximum(err, np.abs(q-np.interp(at, have, q[have])))
        gap = np.abs(at[:, None]-have[None]).min(1)
        err = (err+.012*gap)*(gap > 1)                 # with nothing to choose, even spacing
        rows.append(int(np.argmax(err)))
    return np.unique(rows)


def ring(a, b, n, cols, tail=None, nose=0., dense=240):
    """Points round a super-ellipse, evenly spaced from the middle of the front. `tail` is (half width, how far back, n,
    where its middle is) of a pack or hair carried behind."""
    t = np.arange(dense)/dense*2*np.pi; s, c = np.sin(t), np.cos(t)
    x, z = np.sign(s)*np.abs(s)**(2/n)*a, np.sign(c)*np.abs(c)**(2/n)*b
    if tail is not None and tail[1] > b+1:
        w, back, m, mid = tail; ang = np.arctan2(x, -z); r = np.hypot(x, z)
        # A box behind: its far face, its sides, and rounded corners between them.
        dx, dz = np.sin(ang), np.cos(ang); lim = np.where(dx > 0, w+mid, w-mid)
        with np.errstate(divide='ignore', invalid='ignore'):
            far = np.where(dz > .02, (np.abs(dz)/back)**m+(np.abs(dx)/np.maximum(lim, 2))**m, np.inf)**(-1/m)
        out = np.maximum(r, np.where(dz > .02, far, 0)); x, z = out*dx, -out*dz
    if nose: z = z+nose*np.exp(-(x/4.6)**2)*(z > 0)
    step = np.hypot(np.diff(np.r_[x, x[0]]), np.diff(np.r_[z, z[0]])); far = np.r_[0, np.cumsum(step)]
    at = np.linspace(0, far[-1], cols+1)
    return np.interp(at, far, np.r_[x, x[0]]), np.interp(at, far, np.r_[z, z[0]])


class Shape:
    def __init__(self, body):
        self.b = body; self.fix = body.fix; self.parts = {}
        self._landmarks(); self._behind()
        self.parts['head'], self.head_surface = head_surface(self, ring, pick_rows)
        self._trunk()
        for name, side in (('L', 1), ('R', -1)): self._arm(name, side); self._leg(name, side)
        self._bones(); self._weights()

    def _landmarks(self):
        b, T = self.b, self.b.top
        near = b.hem-b.fork
        self.coat = b.step > .1 and near < b.tall*.058
        if 'coat' in self.fix: self.coat = self.fix['coat']
        self.end = (b.hem if self.coat else b.fork)-T          # last row of the trunk
        self.hip = min(self.end-int(b.tall*.1), int(b.tall*.535)) if self.coat else b.fork-T-int(b.tall*.085)
        self.neck = b.neck-T
        self.palm = max(b.hands.values())+4
        self.zb, self.zf = b.zb.copy(), b.zf.copy()
        self.near = near_legs(b)

    def _behind(self):
        """Hair, packs and cases carried behind: splits the back of the profile into the body's own and what it carries."""
        b = self.b; n = len(b.ys); self.tail = np.zeros((n, 4)); self.tail[:, 2] = 2.2; self.back = back = self.zb.copy()
        wide = smooth(b.outer[1]-b.outer[0], 1); neck = self.neck
        pack = self.fix.get('pack')                    # rows from and to, half width, squareness, middle
        if pack:
            y0, y1, half, square, mid = pack; i0, i1 = y0-b.top, y1-b.top
            lower = float(self.zb[i1+5:i1+9].mean()); i = np.arange(neck-4, i1+5)
            upper = float(min(self.zf[neck-2]-b.tall*.105, lower+6)); t = (i-i[0])/(len(i)-1)
            line = upper+(lower-upper)*t-6*np.sin(np.pi*np.minimum(t*1.3, 1))
            back[i] = np.maximum(self.zb[i], line)
            on = i[(i >= i0-2) & (self.zb[i] < line-2)]
            part = np.clip((on-i0)/max(i1-i0, 1), 0, 1); run = lambda v: np.interp(part, [0, 1], np.broadcast_to(v, 2))
            self.tail[on] = np.c_[run(half), -self.zb[on], np.full(len(on), square), run(mid)]
        else:
            zb = smooth(self.zb, 1); last = 0
            for i in range(neck+12, int(b.tall*.56)):
                jump = zb[i+5]-zb[i-4]; ahead = self.zf[i-4]-self.zf[i+5]
                if jump > 8 and ahead < 4 and jump > last: last, stop = jump, i
            if last and self.fix.get('hair', True):
                base = float(zb[stop+5:stop+9].mean()); i = np.arange(neck-4, stop+5); t = (i-i[0])/(len(i)-1)
                line = base+3-5*np.sin(np.pi*np.minimum(t*1.2, 1))
                if (line-zb[i]).mean() > 5:
                    back[i] = np.maximum(self.zb[i], line); thick = line-zb[i]; on = i[thick > 2]
                    half = np.clip(thick[thick > 2]*.75, 9, 26); half = smooth(np.maximum(half, np.median(half)*.8), 3)
                    self.tail[on] = np.c_[half, -self.zb[on], np.full(len(on), 2.2), np.full(len(on), self.fix.get('swing', 0))]
        # A tail of hair behind the head.
        wide = 2*np.minimum(-b.outer[0], b.outer[1]); i = np.arange(0, neck)       # it may swing out to one side in front
        face = float(np.median(wide[int(neck*.35):int(neck*.85)]))
        deep = self.zf[i]-self.zb[i]; long = deep > np.maximum(1.42*np.maximum(wide[i], face*.8), face*1.35)
        if long.sum() > 8 and self.fix.get('hair', True):
            k = i[long]; lo, hi = max(k[0]-4, 0), min(k[-1]+5, neck); k = np.arange(lo, hi)
            skull = np.median(self.zf[int(neck*.45):int(neck*.85)])-face*1.17
            line = np.maximum(self.zb[k], skull); depth = line-self.zb[k]
            half = np.clip(.5*min(len(k), depth.max()*1.3), 9, face*.52)*np.clip(depth/max(depth.max()*.5, 1), .5, 1)
            back[k] = line; on = depth > 1
            # A bun that stands above the crown is no wider than it looks from the front.
            lo, hi = b.outer[0][k], b.outer[1][k]; room = (hi-lo)/2+1; slim = half > room
            half = np.where(slim, room, half); middle = np.where(slim, (lo+hi)/2, self.fix.get('swing', 0))
            self.tail[k[on]] = np.c_[half[on], -self.zb[k[on]], np.full(on.sum(), 2.2), middle[on]]

    def _tube(self, name, rows, xl, xr, zb, zf, square, tail=None, nose=None, caps=(True, True), extra=()):
        """`rows` are rows of the page from the body's top. The first and last rings close to points."""
        _, rings, cols, _ = next(p for p in LAYOUT if p[0] == name)
        inner = rings-sum(caps)
        channels = [xl, xr, zb, zf]+([tail[:, 0], tail[:, 1]] if tail is not None else [])+list(extra)
        keep = pick_rows(channels, inner); y = rows[keep].astype('f8')
        P = np.zeros((rings, cols+1, 3)); k0 = 1 if caps[0] else 0
        for j, r in enumerate(keep):
            a, c = max((xr[r]-xl[r])/2, .8), (xr[r]+xl[r])/2; d, e = max((zf[r]-zb[r])/2, .8), (zf[r]+zb[r])/2
            q = None
            if tail is not None and tail[r, 0] > 0: q = (tail[r, 0], tail[r, 1]+e, tail[r, 2], tail[r, 3]-c)
            sq = square[r] if np.ndim(square) else square
            x, z = ring(a, d, sq, cols, q, 0 if nose is None else nose[r])
            P[k0+j] = np.c_[x+c, np.full(cols+1, y[j]), z+e]
        if caps[0]: P[0] = P[1].mean(0)+[0, -min(1.2, a), 0]; P[0, :, 1] = y[0]-.6
        if caps[1]: P[-1] = P[-2][:-1].mean(0); P[-1, :, 1] = y[-1]+.6
        self.parts[name] = P
        return keep

    def _trunk(self):
        b = self.b; first = self.neck-2; i = np.arange(first, self.end+1); edge = {}
        for side in (-1, 1):
            e = b.edges[side].copy(); arm = b.limbs[side]; tip = arm['tip']
            at = np.arange(len(e)); under = np.minimum(e, arm['inner']+4); t = np.clip((at-tip)/12, 0, 1)
            e = np.where(at < arm['pit']+2, e*(1-t)+under*t, e)          # the shoulder runs on into the sleeve
            e[tip+20:self.end+1] = level(e[tip+20:self.end+1])
            # Keep the top of the sleeve on its own bone. Carry the chest
            # into the shoulder joint, without a second pointed shoulder.
            shoulder = arm['joint'][0]
            overlap = np.clip(arm['sleeve']*.14, 3, 6)
            limit = shoulder + overlap + np.maximum(0, at-tip-22)*.45
            edge[side] = smooth(np.minimum(e, limit), 3)
            if not self.coat:                            # flared trousers start as wide as the legs under them
                t = np.clip((at-self.end+b.tall*.09)/(b.tall*.09), 0, 1); t = t*t*(3-2*t)
                edge[side] += np.clip(smooth(b.edges[side], 1)-edge[side], 0, b.tall*.05)*t
        lo, hi = -edge[-1][i], edge[1][i]
        throat_ring = self.head_surface[first]
        # Room round the throat. Below the shoulders it must not hold anybody in, however broad.
        collar = np.clip((i-first)/10., 0., 1.); free = np.maximum(i-first-30, 0)*1.
        lo = np.maximum(lo, throat_ring[:,0].min()*.83-45*collar-free)
        hi = np.minimum(hi, throat_ring[:,0].max()*.83+45*collar+free)
        zb, zf = smooth(self.back, 2)[i], smooth(self.zf, 2)[i]
        # The chin overhangs the chest in profile; the collar does not start out there.
        throat = float(np.min(self.zf[self.neck-1:self.neck+9])); q = min(8, len(i)-1)
        zf[:q] = np.minimum(zf[:q], np.linspace(throat, max(zf[q], throat), q))
        zb = np.maximum(zb, throat_ring[:,2].min()+3-40*collar-free)
        zf = np.minimum(zf, throat_ring[:,2].max()-3+40*collar+free)
        self._tube('trunk', i, lo, hi, zb, zf, 2.45, self.tail[i])

    def _hands(self):
        """Both hands as the side drawings show them. One that is lost against the clothes is a copy of the other."""
        if not hasattr(self, 'hands'):
            self.hands = h = {side: find(self.b, side) for side in (1, -1)}
            for side in h:
                if h[side] is None and h[-side]: h[side] = dict(h[-side], gone=np.zeros_like(h[-side]['gone']))
        return self.hands

    def _arm(self, name, side):
        arm = self.b.limbs[side]
        x, y = arm['joint']
        y -= self.b.top
        z = (self.back[y]+self.zf[y])/2-1.5
        seen = self._hands()[side]
        points, profile, hand = arm_surface(self.b, side, z, seen)
        self.parts['arm'+name] = points
        setattr(self, 'arm'+name, dict(joint=(side*x, y, z), hand=hand, profile=profile, seen=seen))

    def _leg(self, name, side):
        b = self.b; n = len(b.ys); k = side > 0; gap = smooth(b.inner[1 if k else 0], 1)*side
        out = smooth(b.edges[side], 1); seen = self.end+3 if self.coat else self.end
        seen = max(seen, b.fork-b.top+1) if not self.coat else seen
        top = self.hip-int(b.tall*.02); i = np.arange(top, n)
        inner, outer, zb, zf = (np.interp(i, np.arange(n), q) for q in (gap, out, smooth(self.zb, 1), smooth(self.zf-self.near[side][0], 1)))
        hid = i < seen; q = seen+2-top; t = np.clip((i-top)/max(seen-top, 1), 0, 1)
        if self.coat:                                   # out of sight under the cloth
            legw = max(outer[q]-max(inner[q], 1), 14); axis = b.tall*.048
            mid = (outer[q]+max(inner[q], 1))/2; c = axis+(mid-axis)*t
            inner = np.where(hid, c-legw*.46, inner); outer = np.where(hid, c+legw*.46, outer)
            zm, zd = (zf[q]+zb[q])/2, (zf[q]-zb[q])/2*.92; zc = zm*t+(1-t)*(self.zb[top]+self.zf[top])/2
            zb, zf = np.where(hid, zc-zd, zb), np.where(hid, zc+zd, zf)
        else:
            inner = np.where(hid, np.maximum(inner[q]*t, .6), inner)
            shy = np.clip((seen-i)/5, 0, 1); outer = outer-shy*2.6; zb, zf = zb+shy*2.4, zf-shy*2.4
        inner = np.maximum(inner, .4); outer = np.maximum(outer, inner+5)
        xl, xr = (inner, outer) if k else (-outer, -inner)
        shoe = np.clip((i-(n-b.tall*.075))/6, 0, 1)
        self._tube('leg'+name, i, xl, xr, zb, zf, 2.25+.35*shoe)
        ankle = n-int(b.tall*.09)-top; self.__dict__['leg'+name] = dict(
            joint=(side*max(float((inner[8]+outer[8])/2), 6), self.hip, float((zb[8]+zf[8])/2)),
            ankle=(side*float((inner[ankle]+outer[ankle])/2), n-int(b.tall*.09), float((zb[ankle]+zf[ankle])/2)))

    def _bones(self):
        b = self.b; self.joints = J = {}; mid = lambda i: float((self.back[i]+self.zf[i])/2)
        J['hips'] = J['chest'] = (0, self.hip, mid(self.hip)); n = self.neck+3
        J['head'] = (0, n, float(self.back[n]+min(self.zf[n]-self.back[n], b.tall*.13)*.45))
        for s in 'LR':
            arm, leg = getattr(self, 'arm'+s), getattr(self, 'leg'+s)
            J['arm'+s] = arm['joint']; J['fore'+s] = tuple(np.array(arm['joint'])*.53+np.array(arm['hand'])*.47)
            J['thigh'+s] = leg['joint']; J['shin'+s] = tuple(np.array(leg['joint'])*.47+np.array(leg['ankle'])*.53)

    def _weights(self):
        ramp = lambda v, a, b: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
        J, tall = self.joints, self.b.tall; self.pulls = {}
        for name, P in self.parts.items():
            y, x = P[..., 1], P[..., 0]; W = np.zeros(P.shape[:2]+(len(BONES),))
            if name == 'head':
                h = ramp(y, self.neck+8, self.neck-3); W[..., HEAD], W[..., CHEST] = h, 1-h
            elif name == 'trunk':
                up = ramp(y, self.hip+2, self.hip-tall*.13); W[..., CHEST] = up; W[..., HIPS] = 1-up
                low = ramp(y, self.hip, max(self.end, self.hip+tall*.09))*(.78 if self.coat else .96)
                left = ramp(x, -9, 9)
                for s, part in (('L', left), ('R', 1-left)): W[..., BONES.index('thigh'+s)] = low*part*(1-up)
                W[..., HIPS] *= 1-low
            elif name[:3] == 'arm':
                s = name[3]; e = J['fore'+s][1]; j = J['arm'+s][1]
                bend = ramp(y, e-19, e+19)
                hold = .55*ramp(y, j+13, j-17)
                W[..., BONES.index('arm'+s)] = (1-bend)*(1-hold); W[..., BONES.index('fore'+s)] = bend; W[..., CHEST] = hold*(1-bend)
            else:
                s = name[3]; k = J['shin'+s][1]; bend = ramp(y, k-11, k+11)*self._slack(P); hold = .35*ramp(y, self.hip+4, self.hip-10)
                W[..., BONES.index('thigh'+s)] = (1-bend)*(1-hold); W[..., BONES.index('shin'+s)] = bend; W[..., HIPS] = hold*(1-bend)
            self.pulls[name] = W

    def _slack(self, P):
        """How closely each ring of a leg follows the shin. Wide cloth hangs from the thigh; the shoe in it does not."""
        y = P[:, 0, 1]; deep = np.ptp(P[..., 2], axis=1); cloth = y < self.b.tall*.9
        slim = self.b.tall*.075; wide = np.clip((deep/slim-1.25)/.9, 0, 1)*cloth
        return (1-.45*wide)[:, None]

    def normals(self, name):
        """Smooth across the seam and over the caps."""
        P = self.parts[name]; right = np.roll(P[:, :-1], -1, 1)-np.roll(P[:, :-1], 1, 1)
        down = np.empty_like(P[:, :-1]); down[1:-1] = P[2:, :-1]-P[:-2, :-1]; down[0] = P[1, :-1]-P[0, :-1]; down[-1] = P[-1, :-1]-P[-2, :-1]
        n = np.cross(right, down)
        size = np.linalg.norm(n, axis=2, keepdims=True); n = np.where(size > 1e-6, n/np.maximum(size, 1e-6), 0)
        out = (P[:, :-1]-P[:, :-1].mean(1, keepdims=True)); flip = np.sign((n*out).sum((1, 2)))
        n *= np.where(flip == 0, 1, flip)[:, None, None]
        n[0], n[-1] = [0, -1, 0], [0, 1, 0]
        return np.concatenate([n, n[:, :1]], 1)
