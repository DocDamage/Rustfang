"""Reads one body off its four figures: outlines of head, trunk, arms and legs row by row, and where the joints are.

Everything is in sheet pixels. `x` runs to the drawing's right (their left) from the middle of the body, `y` down the
page, and `z` forward from the middle of the thighs."""
import numpy as np
from page import grow, label


def runs(row, least=3):
    edge = np.flatnonzero(np.diff(np.r_[0, row.astype('i1'), 0]))
    return [(a, b) for a, b in edge.reshape(-1, 2) if b-a >= least]


def smooth(v, r=2):
    v = np.asarray(v, 'f8'); k = np.hanning(2*r+3)[1:-1]
    return np.convolve(np.pad(v, r, mode='edge'), k/k.sum(), 'valid')


def median(v, r=3):
    pad = np.pad(np.asarray(v, 'f8'), r, mode='edge')
    return np.median(np.lib.stride_tricks.sliding_window_view(pad, 2*r+1), axis=1)


def patch(v, good):
    """Fills in rows that could not be read from those that could."""
    at = np.arange(len(v)); good = np.asarray(good, bool)
    return np.interp(at, at[good], np.asarray(v, 'f8')[good]) if good.any() else np.asarray(v, 'f8')


class Body:
    def __init__(self, page, fix=None):
        self.page, self.fix = page, fix or {}
        self.g = g = page.ground
        front, right, left, back = page.masks
        for m in page.masks:                                # the rule under the title runs past the tops of heads
            on = np.flatnonzero(m[39:43].any(0))
            if len(on): m[:39, :on[0]] = m[:39, on[-1]+1:] = False
        self.top = min(int(np.flatnonzero(front[:g].sum(1) > 4)[0]), g-250)
        self.tall = g-self.top
        self.ys = np.arange(self.top, g)
        self._middle(front, back)
        self._sides(right, left)
        self._trace()
        self._arms(front)
        self._legs(front)
        self._trunk(front)
        self._neck()
        self._joints()

    def row(self, part):
        """How far down the body a fraction of its height is."""
        return int(round(self.top+self.tall*part))

    def _scale(self, m):
        """The four drawings are not quite as tall as each other: how tall this one is beside the front."""
        first = np.flatnonzero(m.sum(1) > 6)[0]
        return float(np.clip((self.g-first)/self.tall, .94, 1.04))

    def at(self, y, k):
        """The row of a drawing `k` times as tall that shows what row `y` of the front does."""
        return self.g-(self.g-y)*k

    def _extent(self, m, k=1.):
        n = len(self.ys); lo, hi = np.zeros(n), np.zeros(n); ok = np.zeros(n, bool)
        for i, y in enumerate(self.ys):
            on = np.flatnonzero(m[int(min(self.at(y+.5, k), self.g-1))])
            if len(on) > 2: lo[i], hi[i], ok[i] = on[0], on[-1]+1, True
        lo, hi = patch(lo, ok), patch(hi, ok); k = n-9        # the floor line runs on past their soles
        lo[k:] = np.maximum(lo[k:], lo[k-4:k].min()-2); hi[k:] = np.minimum(hi[k:], hi[k-4:k].max()+2)
        return lo, hi

    def _middle(self, front, back):
        lo, hi = self._extent(front); mid = (lo+hi)/2
        a, b = int(self.tall*.03), int(self.tall*.42)
        self.cx = self.fix.get('cx', float(np.median(mid[a:b])))
        self.outer = (lo-self.cx, hi-self.cx)
        self.kb = self._scale(back); blo, bhi = self._extent(back, self.kb)
        # Seen from behind the outline is the same one, mirrored.
        span = slice(int(self.tall*.05), int(self.tall*.95))
        self.cb = float(np.median(np.r_[(bhi+(lo-self.cx))[span], (blo+(hi-self.cx))[span]]))

    def _sides(self, right, left):
        page = self.page
        for m in (right, left): m[:37] = False
        self.k2, self.k3 = self._scale(right), self._scale(left)
        a, b = self._extent(right, self.k2); c, d = self._extent(left, self.k3)
        thigh = slice(int(self.tall*.6), int(self.tall*.75))
        self.c2 = float(np.median(((a+b)/2)[thigh]))
        # The other profile is the same outline facing the other way.
        span = slice(int(self.tall*.1), int(self.tall*.97))
        self.c3 = float(np.median(np.r_[(d+(a-self.c2))[span], (c+(b-self.c2))[span]]))
        z1, z2 = np.stack([(a-self.c2)/self.k2, (self.c3-d)/self.k3]), np.stack([(b-self.c2)/self.k2, (self.c3-c)/self.k3])
        self.zb, self.zf = smooth(z1.mean(0), 1), smooth(z2.mean(0), 1)

    def _trace(self):
        """Outline rows given by hand, where a braid, hood, hose or microphone beside the neck is not part of it."""
        told = self.fix.get('trace', {})
        for key, name in (('front', 'outer'), ('side', None)):
            if key not in told: continue
            y, a, b = np.array(told[key], 'f8').T; on = (self.ys >= y[0]) & (self.ys <= y[-1])
            lo, hi = (v.copy() for v in (self.outer if name else (self.zb, self.zf)))
            lo[on], hi[on] = np.interp(self.ys[on], y, a), np.interp(self.ys[on], y, b)
            if name: self.outer = (lo, hi)
            else: self.zb, self.zf = lo, hi

    def _arms(self, front):
        """An arm is whatever stands apart from the trunk by a strip of paper, on up to the shoulder."""
        cx, ys, n = self.cx, self.ys, len(self.ys); self.arms = {}
        a, b = int(self.tall*.2), int(self.tall*.66)
        for side in (-1, 1):
            outer, inner, trunk = np.zeros(n), np.zeros(n), np.zeros(n); apart = np.zeros(n, bool)
            for i in range(a, b):
                found = [(p-cx, q-cx) if side > 0 else (cx-q, cx-p) for p, q in runs(front[ys[i]])]
                found = sorted(found)
                if side < 0: found = sorted(found)
                if not found: continue
                last = found[-1]
                body = [r for r in found[:-1] if r[1] > 0]
                outer[i] = last[1]
                if last[0] > 12 and body and last[1]-last[0] < 75:
                    inner[i], trunk[i], apart[i] = last[0], body[-1][1], True
                    # Fingers and thumb read as several strips.
                    for r in reversed(body):
                        if inner[i]-r[1] < 9 and r[0] > trunk[i]*.0+self._half(i)*1.02 and i > int(self.tall*.42):
                            inner[i] = r[0]; rest = [q for q in body if q[1] < r[0]]
                            if rest: trunk[i] = rest[-1][1]
                        else: break
            if 'arms' in self.fix:                          # drawn against the coat, with no paper between
                rows, near, far = np.array(self.fix['arms'], 'f8').T; on = (ys >= rows[0]) & (ys <= rows[-1])
                edge = self.outer[1] if side > 0 else -self.outer[0]
                outer, inner, trunk, apart = edge.copy(), np.interp(ys, rows, near), np.interp(ys, rows, far), on
            self.arms[side] = dict(outer=outer, inner=inner, trunk=trunk, apart=self._longest(apart, a, b))

    def _half(self, i):
        lo, hi = self.outer
        return min(-lo[i], hi[i])*.62

    def _longest(self, m, a, b):
        """The main stretch, forgiving short breaks where a cuff or a bag touches."""
        part = m.copy(); on = np.flatnonzero(part)
        if not len(on): return part
        groups = np.split(on, np.flatnonzero(np.diff(on) > 26)+1); best = max(groups, key=len)
        out = np.zeros_like(part); out[best[0]:best[-1]+1] = part[best[0]:best[-1]+1]
        return out

    def _legs(self, front):
        """Legs start where the paper between them does."""
        cx, ys, n = self.cx, self.ys, len(self.ys); gap = np.zeros(n, bool); left = np.zeros(n); right = np.zeros(n)
        for i in range(int(self.tall*.42), n):
            row = runs(front[ys[i]], 2)
            before = [r for r in row if (r[0]+r[1])/2 < cx]; after = [r for r in row if (r[0]+r[1])/2 >= cx]
            if not before or not after: continue
            p, q = before[-1][1], after[0][0]
            if q-p >= 2 and abs((p+q)/2-cx) < 26: gap[i], left[i], right[i] = True, p-cx, q-cx
        i = n-12
        while i > 0 and gap[i-6:i+1].any(): i -= 1
        self.fork = self.fix.get('fork', int(ys[min(i+1, n-14)]))
        k = n-12; left[k:] = np.minimum(left[k:], left[k-6:k].max()+3)       # nor is a shadow on the floor a shoe
        right[k:] = np.maximum(right[k:], right[k-6:k].min()-3)
        k = self.fork-self.top; ok = gap.copy(); ok[:k] = False
        self.inner = (patch(np.where(ok, left, 0), ok) if ok[k:].any() else np.zeros(n),
                      patch(np.where(ok, right, 0), ok) if ok[k:].any() else np.zeros(n))

    def _trunk(self, front):
        n = len(self.ys); lo, hi = self.outer; self.pits, self.hands = {}, {}; edges = {}
        for side in (-1, 1):
            arm = self.arms[side]; edge = hi if side > 0 else -lo; on = np.flatnonzero(arm['apart'])
            if len(on) < 6: self.pits[side] = self.hands[side] = None; edges[side] = edge.copy(); continue
            pit, end = on[0], on[-1]
            t = edge.copy(); ok = arm['apart'].copy(); t[pit:end+1] = patch(arm['trunk'], ok)[pit:end+1]
            k = min(end+8, n-1); t[end-2:k+1] = np.linspace(t[end-3], edge[k], k-end+3)      # past the fingertips
            self.pits[side], self.hands[side] = pit, end; edges[side] = t
        for side in (-1, 1):                                # one arm lost against a bag: take the other's word for it
            if self.pits[side] is None:
                other = -side
                if self.pits[other] is None: raise ValueError('no arms found')
                self.pits[side], self.hands[side] = self.pits[other], self.hands[other]
                self.arms[side].update({k: self.arms[other][k].copy() for k in ('inner', 'trunk', 'apart')})
                t = edges[side]; a, b = self.pits[side], self.hands[side]+1; t[a:b] = edges[other][a:b]
        # Where a hand touches a bag, the last visible gap can be at the
        # elbow. Both palms on a turnaround hang level, even in that case.
        left, right = self.hands.values()
        if 'hands' in self.fix or min(left,right) < .52*self.tall or abs(left-right) > .055*self.tall:
            stop = self.fix.get('hands', self.row(.61)) - self.top
            for side in (-1,1):
                old = self.hands[side]
                edge = hi if side > 0 else -lo
                # Clear the tips before reading the first unobstructed row.
                after = stop+8
                if old < stop:
                    at = np.arange(old-3, after)
                    edges[side][at] = np.interp(at, [old-3, after], [edges[side][old-3], edge[after]])
                elif old > stop:
                    # A stripe or pocket on the thigh can look like more
                    # fingers. Restore the actual leg below the hand.
                    edges[side][stop:after] = np.linspace(edges[side][stop-1], edge[after], after-stop)
                    edges[side][after:] = edge[after:]
                self.hands[side] = stop
        if 'bag' in self.fix:
            y, reach = np.array(self.fix['bag']).T
            rows = (self.ys >= y[0]) & (self.ys <= y[-1])
            edges[self.fix.get('bag_side', -1)][rows] = np.interp(self.ys[rows], y, reach)
        self.edges = edges
        # A coat or skirt ends lower down, where the outline steps in on both sides.
        self.hem, self.step = self.fork, 0
        sides = [median(edges[k], 2) for k in (-1, 1)]
        for i in range(max(self.fork-self.top-8, int(self.tall*.5)), int(self.tall*.93)):
            step = min(min(e[i-8:i-3])/max(max(e[i+3:i+9]), 1)-1 for e in sides)
            if step > .1 and step > self.step: self.step, self.hem = step, int(self.ys[i])
        self.hem = self.fix.get('hem', self.hem)

    def _neck(self):
        """Under the chin, where the profile falls back to the throat."""
        lo, hi = self.outer; wide = smooth(hi-lo, 1); zf = smooth(self.zf, 1); a, b = int(self.tall*.125), int(self.tall*.2)
        fall = [zf[i-5]-zf[i+4] for i in range(a, b)]; i = a+int(np.argmax(fall))
        self.chin = max(fall) > 5
        if not self.chin: i = a+int(np.argmin(wide[a:b]))
        self.neck = self.fix.get('neck', int(self.ys[i])+2)

    def _trim_hands(self):
        """Ends an arm at its fingers where a hem, sash or pocket hangs on below them. Leaves gloves alone: only an arm
        that shows skin and then stops showing it is cut."""
        y = self.neck-int(self.tall*.05); x = int(self.cx); rgb = self.page.rgb
        tone = np.median(rgb[y-6:y+6, x-9:x+10].reshape(-1, 3), axis=0); hue = tone/max(tone.sum(), 1e-3)
        cut = {}
        for side in (-1, 1):
            arm, end = self.arms[side], self.hands[side]; rows = np.arange(end-int(self.tall*.17), end+1); skin = []
            for i in rows:
                a, b = sorted((self.cx+side*arm['inner'][i], self.cx+side*arm['outer'][i])); q = rgb[self.ys[i], int(a)+1:int(b)]
                light = q.sum(1)/max(tone.sum(), 1e-3); near = np.abs(q/np.maximum(q.sum(1, keepdims=True), 1e-3)-hue).max(1) < .055
                skin.append(len(q) > 2 and (near & (light > .3) & (light < 1.6)).mean() > .45)
            on = np.flatnonzero(skin)
            if len(on) > self.tall*.05 and len(rows)-1-on[-1] >= self.tall*.035: cut[side] = int(rows[on[-1]])+1
        if len(cut) == 2: self.hands.update(cut)              # a hem hangs on both sides; one alone is a misread

    def _joints(self):
        """Shoulders sit inside the sleeve, hips above the fork, elbows and knees about half way."""
        lo, hi = self.outer; T = self.top; self.limbs = {}
        if 'hands' not in self.fix and 'arms' not in self.fix:
            self._trim_hands()
        n = self.neck-T
        for side in (-1, 1):
            arm, edge = self.arms[side], (hi if side > 0 else -lo)
            pit, end = self.pits[side], self.hands[side]
            on = arm['apart']; k = np.flatnonzero(on); width = patch(np.where(on, arm['outer']-arm['inner'], 0), on)
            sleeve = float(np.median(width[k[:max(len(k)//4, 6)]])); sleeve = np.clip(sleeve, 18, 46)
            # The shoulder is where the outline has stopped going out and starts going down.
            reach = edge[pit]; tip = n
            for i in range(n, pit):
                if edge[i+4]-edge[i] < 5.5 and edge[i] > reach*.6: tip = i; break
            # Loose hair and packs can satisfy the shoulder test up at the neck.
            tip = int(np.clip(tip, n+self.tall*.038, n+self.tall*.105))
            broad = min(sleeve*1.12, edge[tip+8]*.52)
            at = np.arange(len(edge)); w = np.interp(at, [tip+6, max(pit, tip+7), pit+9], [broad, max(width[pit], broad*.8), width[min(pit+9, end)]])
            inner = np.where(at >= pit+9, edge-width, edge-w); inner = np.where((at > end), edge, inner)
            inner[:tip+6] = np.minimum(inner[tip+6]-(tip+6-at[:tip+6])*.12, edge[:tip+6]+0)
            # A bag or hair behind an arm may obscure both of its edges.
            # Follow the visible forearm without moving the bag with it.
            if side in self.fix.get('span', {}):
                y, inside, outside = np.array(self.fix['span'][side]).T
                use = (self.ys >= y[0]) & (self.ys <= y[-1])
                edge = edge.copy()
                inner[use] = np.interp(self.ys[use], y, inside)
                edge[use] = np.interp(self.ys[use], y, outside)
            first = tip-3
            # A sleeve touching a long jacket can hide the gap down to
            # the wrist. Keep it out of the upper leg as well as the coat.
            until = min(pit, end)
            self.edges[side][tip+12:until] = np.minimum(self.edges[side][tip+12:until], inner[tip+12:until]+4)
            self.limbs[side] = dict(tip=tip, first=first, end=end, pit=pit, outer=edge, inner=inner, sleeve=broad,
                                    joint=(float(edge[tip+8]-broad*.55), T+tip+8+int(broad*.18)))
            self.limbs[side]['palm'] = self._palm(side, inner, edge, end)
        found = [arm['palm'] for arm in self.limbs.values() if arm['palm'] is not None]
        for arm in self.limbs.values():                     # both hands hang alike
            e = arm['end']-8; arm['palm'] = float(np.mean(found)) if found else (self.zb[e]+self.zf[e])/2+10

    def _palm(self, side, inner, outer, end):
        """Where the hand hangs in the profile, by its colour in the front drawing."""
        rgb = self.page.rgb; seen = []
        for i in range(end-18, end-4):
            a, b = sorted((self.cx+side*(inner[i]+3), self.cx+side*(outer[i]-3)))
            if b-a > 2: seen.append(rgb[self.ys[i], int(a):int(b)+1])
        if not seen: return None
        tone = np.median(np.concatenate(seen), axis=0); c, k, way = (self.c3, self.k3, -1) if side > 0 else (self.c2, self.k2, 1)
        y0, y1 = (int(self.at(self.ys[end+q], k)) for q in (-24, -4)); z = np.arange(-45, 46); x = np.rint(c+way*z*k).astype(int)
        box = rgb[y0:y1, x]
        near = (np.abs(box-tone).max(2) < .17).mean(0)
        kernel = np.ones(15)/15
        if self.fix.get('hue'):
            # On cream and grey garments brightness alone can favour the
            # jacket. Require a distinct patch the width of a palm.
            light = box.sum(2)/max(tone.sum(), 1e-3)
            hue = np.abs(box/np.maximum(box.sum(2, keepdims=True), 1e-3)-tone/max(tone.sum(), 1e-3)).max(2)
            skin = ((hue < .04) & (light > .6) & (light < 1.35)).mean(0)
            if np.convolve(skin, kernel, 'same').max() > .5 and skin.mean() < .45:
                near = skin
        mass = np.convolve(near, kernel, 'same')
        mid = (self.zb[end-8]+self.zf[end-8])/2; mass = mass*(np.abs(z-mid) < 26)
        best = int(np.argmax(mass)); return float(z[best]) if mass[best] > .27 else None

    def slivers(self):
        """Paper showing between locks of hair, and between sleeve and side above where the gap was found."""
        page = self.page; out = np.zeros(page.solid.shape, bool)
        if page.pale: return out
        off = np.abs(page.rgb-page.paper).max(2); like = off < .085; y = self.neck+int(self.tall*.05)
        locks = label((off[:y] < .06) & page.solid[:y]); size = np.bincount(locks.ravel()); size[0] = 0
        for i in np.flatnonzero((size > 2) & (size < 700)):
            m = locks == i; rim = grow(m, 3) & ~grow(m, 1)
            if (off[:y][rim] < .16).mean() < .2: out[:y] |= m       # with ink all round, not the shine on a hat
        out[:y] |= grow(out[:y], 2) & (off[:y] < .32)
        for side in (-1, 1):
            arm = self.limbs[side]
            for i in range(max(arm['tip']+12, arm['pit']-45), min(arm['pit']+6, arm['end'])):
                for x, y in ((self.cx+side*arm['inner'][i], self.ys[i]), (self.cb-side*arm['inner'][i], int(self.at(self.ys[i], self.kb)))):
                    a = int(x)-11; out[y, a:a+23] = like[y, a:a+23]
        return out
