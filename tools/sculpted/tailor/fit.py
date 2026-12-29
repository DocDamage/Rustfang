"""One person standing ready to be dressed: a Figure with natural proportions for their height, their sizes off the drawing,
bare arms and legs off the shelf, and the measures every garment is cut from. Millimetres: x left, f forward, z up."""
import json
from pathlib import Path
import numpy as np
from body import loft
from clothes import rounds
from frame import BODIES, Figure, lay, lin
from kit import cap, ell, ramp, si, ss, su
from quick import solid
import frame
frame.solid = solid
SIZES = Path(__file__).with_name('sizes.json')
LEGS = {}


def shade(col): c = lin(col) if isinstance(col, str) else np.asarray(col); return c*.42, c*.80+np.array([.72, .74, .82])*.16+c*.06
def ln(d, w=1.5): return ramp(np.abs(d), w, w*.45)


class Body(Figure):
    """Figure, with everything it needs worked out from the person's own height and joints."""
    def __init__(self, who, body, skin='tan', wide=None, deep=None, crown=None, **k):
        import struct
        from frame import ROOT
        from faces import TONES
        from frame import standing
        like = standing(who); b = (ROOT/'assets'/'pedestrians'/f'{like}.rfp').read_bytes(); j = json.loads(b[8:8+struct.unpack('<I', b[4:8])[0]]); tall = crown or j['tall']*1000; self.size = json.loads(SIZES.read_text('utf8')).get(like, {}) if SIZES.exists() else {}
        self.tones = [lin(h) for h in (TONES[skin] if isinstance(skin, str) else skin)]; w = wide or 1.; w = (w,)*4 if np.isscalar(w) else w; d = deep or w; d = (d,)*4 if np.isscalar(d) else d
        super().__init__(who, body, tall*.452, tall*.568, j['joints'][2][1]*1000+26, wide=w, deep=d, **k); self.crown = tall; self._rows = self._arm = self._leg = None; self.seed = int(who[2:5])*4+ord(who[5])

    def edge(self, P, high): return self.flat(P[2])-high+.0016*self.flatx(np.abs(P[0]))**2*(high < 1530)-6*(high < 1530)-(P[1] < self.mid)*(1540-high)*(high < 1530)
    def fatten(self, much=True):
        """A real stomach on a heavy person, as deep as they are drawn (less the clothes), or `much` millimetres."""
        if not much: return
        zc = self.real(1105); w, bk, fr = self.ring(zc); q = self.size; goal = np.interp(1120*self.tall/1819, q['z'], q['front'])-34 if much is True and 'z' in q else fr+(40 if much is True else much)
        goal = float(np.clip(goal, fr+10, fr+max(52, 0 if much is True else much))); m = self.centre(zc)+30; deep = goal-m+2; side = w*.93; self.belly = (0, m, zc), (side, deep, 285*self.tall/1819); r = self._rows; k = np.clip(1-((r[:, 0]-zc)/self.belly[1][2])**2, 0, 1)**.5; r[:, 3] = np.maximum(r[:, 3], m+deep*k); r[:, 1] = np.maximum(r[:, 1], side*k); self._rows = r
    belly = None
    def body(self, P, raw=False):
        d = super().body(P, raw)
        if self.belly is None: return d
        c, r = self.belly; return su(d, np.clip(ell((P[0], np.where(P[1] < c[1], c[1]+(P[1]-c[1])*1.9, P[1]), P[2]), c, r), -60, 75), 70)
    # ---- how wide the body is
    def ring(self, z):
        """Half width, back and front of the bare body at a height."""
        if self._rows is None:
            v, _ = self.mesh(); Z = np.interp(v[:, 2], self.bz, self.pz); x = np.abs(v[:, 0])*np.interp(Z, self.pz, self.kx); f = np.interp(Z, self.pz, self.cp)+(v[:, 1]-np.interp(v[:, 2], self.bz, self.cb))*np.interp(Z, self.pz, self.kf); r = []
            for h in np.arange(self.crotch-20, self.S[2]+60, 20):
                m = np.abs(Z-h) < 9; q = np.sort(x[m]); g = np.flatnonzero(np.diff(q) > 12); w = q[g[0]] if len(g) and q[g[0]] > 70 else q[-1]; t = m & (x < 60); r.append((h, min(w, self.cut), f[t].min(), f[t].max()))
            r = np.array(r); low = r[:, 0] < self.S[2]-80; bad = np.r_[False, np.abs(np.diff(r[:, 1])) > 40] & low; r[bad, 1] = np.interp(r[bad, 0], r[~bad, 0], r[~bad, 1]); self._rows = r
        return [np.interp(z, self._rows[:, 0], self._rows[:, i]) for i in (1, 2, 3)]
    def foot(self): return self.tall/1819*(1.14 if self.sex == 'Man' else 1.03)
    def wellie(self): return 312*1.06*self.foot()/1.14
    def flatx(self, a): return np.interp(a, (0, self.nr, self.S[0]+22, 900), (0, 68, 224, 900))        # as wide as it would lie on the second officer
    def flatf(self, P): return P[1]-self.mid-20                                                         # how far in front of the neck

    def hips(self, seat=12, ease=22.):
        """The outline of worn trousers from crotch to belt, as rows for a loft; and its half width."""
        z0 = self.crotch-70; r0, r1, r2 = self.ring(self.crotch+50), self.ring(self.real(1033)), self.ring((self.crotch+self.belt)/2); side = max(r0[0]+seat+4, min(self.leg_line(z0)[0]+self.leg_r(z0)[0]+ease-24, np.median(self.size.get('half', [999])[:3]))); m = lambda r: (r[1]+r[2])/2; dp = lambda r: (r[2]-r[1])/2+seat; top = self.real(1033)
        return [(self.crotch-60, side-4, dp(r0)-6, m(r0), 0), (self.crotch+20, side, dp(r0), m(r0), 0), (self.crotch+80, side*.36+(r2[0]+seat)*.64, dp(r0), m(r0), 0), (top-30, r1[0]+seat-1, dp(r1)-2, m(r1), 0), (top+60, r1[0]+seat-10, dp(r1)-10, m(r1), 0)], side

    # ---- arms
    def arm_r(self, h):
        if self._arm is None: self._arm = self.limb()
        if not hasattr(self, '_armr'):
            q = self._arm[0]; d, g, _ = self.along(q.T); H = np.arange(20, self.run[5]+40, 20.); R = np.array([np.percentile(d[np.abs(g-k) < 14], 98) if (np.abs(g-k) < 14).any() else np.nan for k in H]); ok = ~np.isnan(R); R = np.interp(H, H[ok], R[ok]); R[H < 90] = np.interp(90, H, R); self._armr = H, np.convolve(np.pad(R, 1, 'edge'), np.ones(3)/3, 'valid')
        return np.interp(h, *self._armr)
    def arm_shape(self, h, ang):
        """The bare arm's own outline: how far its skin is from its middle, by place and angle."""
        if not hasattr(self, '_ring'):
            self.arm_r(0); q = self._arm[0]; d, g, a = self.along(q.T); H = np.arange(80, 300, 20.); G = np.full((len(H), 37), np.nan)
            for i, u in enumerate(H):
                for j in range(36): m = (np.abs(g-u) < 13) & (np.abs((a-(j*10-180)+180) % 360-180) < 9); G[i, j] = np.median(d[m]) if m.sum() > 1 else np.nan
            for j in range(36): c = G[:, j]; ok = ~np.isnan(c); G[:, j] = np.interp(H, H[ok], c[ok]) if ok.any() else np.nanmedian(G)
            G[:, 36] = G[:, 0]; self._ring = H, G
        H, G = self._ring; i = np.clip((h-H[0])/20, 0, len(H)-1.001); j = np.clip((ang+180)/10, 0, 35.999); a, b = i.astype(int), j.astype(int); u, v = i-a, j-b; return (G[a, b]*(1-v)+G[a, b+1]*v)*(1-u)+(G[a+1, b]*(1-v)+G[a+1, b+1]*v)*u
    def reach(self, where):
        """How far down the arm: a name, or a share between shoulder (0), elbow (1), wrist (2)."""
        w = {'short': .62, 'cap': .30, 'elbow': 1., 'rolled': 1.18, 'three': 1.45, 'long': 2.04, 'over': 2.16}.get(where, where); return float(np.interp(w, (0, 1, 2, 3), (0, self.run[3], self.run[5], self.run[6]+60)))
    def arms(self, sleeve=None, glove=None, tips=False, ink=None):
        """Bare arms and hands; what a sleeve hides is drawn in, so it never comes through."""
        if self._arm is None: self._arm = self.limb()
        q, f, t, elbow, palm, tip = self._arm; q = q.copy(); d, h, ang = self.along(q.T); SKIN, WARM, SHADE, DEEP, _ = self.tones; c = np.tile(SKIN, (len(q), 1)); M = np.stack([np.interp(h, self.run, self.arm[:, i]) for i in range(3)], 1)
        lay(c, WARM, .30*np.exp(-((t-tip+4)/24)**2)); lay(c, WARM, .30*np.exp(-((h-self.run[3])/26)**2)*(ang < 0)); lay(c, SHADE, .30*ramp(np.abs(h-self.run[3]), 9, 2)*(ang > 40)); lay(c, SHADE, .22*ramp(t, tip-30, tip-8)*ramp(t, tip+20, tip))
        if ink is not None: ink(c, h, ang, t)
        if glove:
            col, cuff, half = (*glove, 12, False)[:3] if isinstance(glove, tuple) and len(glove) != 2 else (*glove, False) if isinstance(glove, tuple) else (glove, 12, False); w0 = self.run[5]-cuff; on = h > w0; w = ramp(h, w0-3, w0+3); w = w*(1-ramp(t, tip+38, tip+42)) if half else w; from kit import ramp as _r; g = q-M; g = g/np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 8); c[:] = c*(1-w[:, None])+lin(col)*w[:, None]
            q = q+g*(3.2*w*ramp(t, tip+40, tip-10)+5*np.exp(-((h-w0-5)/6)**2)*on)[:, None]; dark, light = shade(col); lay(c, dark, .8*ln(h-w0-14, 2.)*on)
        if sleeve is None: h0 = float(np.percentile(h[h < np.percentile(h, 6)], 60)); g = q-M; g = g/np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 8); q = q-g*(5.*ramp(h, h0+58, h0+14))[:, None]          # runs in under the shoulder
        if sleeve is not None:
            k = ramp(h, sleeve-16, sleeve-52)*.42; q = M+(q-M)*(1-k)[:, None]
        V = np.concatenate([q, q*[-1, 1, 1]]); F = f+[[i+len(q) for i in k[::-1]] for k in f]; return self.sheet('Arms', V, F, np.concatenate([c, c]), .32 if not glove else .28, 0., 'arms', 4200, 1.2, True)

    # ---- legs
    def leg_line(self, z):
        T, N, F = self.T, self.N, self.F; kn = N[2]; return np.interp(z, (0, F[2]-60, F[2], kn, self.crotch), (F[0], F[0], F[0]-2, N[0], T[0]-4)), np.interp(z, (0, F[2], kn, self.crotch), (F[1]+4, F[1]+4, N[1]+14, self.cp[1]+4))
    def leg_rows(self):
        """Half width and depth of a bare leg by height, and the shelf's leg as rows of its middle."""
        if self._leg is None:
            v, f = self.mesh(); top = BODIES[self.name][0][0]; tall = v[:, 2].max(); m = (v[:, 0] > 0) & (v[:, 2] < top+30); zs = np.arange(20, top, 15.); r = []
            side = v[(v[:, 0] > 0) & (v[:, 0] < 260)]
            for z in zs:
                q = side[np.abs(side[:, 2]-z) < 9]; q = q if len(q) > 5 else side[np.argsort(np.abs(side[:, 2]-z))[:40]]; r.append(((q[:, 0].min()+q[:, 0].max())/2, (q[:, 1].min()+q[:, 1].max())/2, np.ptp(q[:, 0])/2, np.ptp(q[:, 1])/2))
            r = np.array(r); knee = .275*tall; self._leg = zs, r, (np.array([0, self.F[2]-70, self.N[2], self.crotch]), np.array([0, .045*tall, knee, top]))
        return self._leg
    def leg_r(self, z):
        zs, r, (pz, bz) = self.leg_rows(); s = np.interp(z, pz, bz); k = self.pz[1]/BODIES[self.name][0][0]; g = np.interp(z, (0, self.crotch*.5, self.crotch), (1.04, 1.02*self.kx[1]/k, self.kx[1]/k)); return np.interp(s, zs, r[:, 2])*k*g, np.interp(s, zs, r[:, 3])*k*g
    def bare_legs(self, top=None, shoe=60, paint=None):
        """Bare legs down into the shoes."""
        if getattr(self, 'legged', False): return
        self.legged = True; self.legpaint = paint; shoe = min(shoe, 170)
        v, f = self.mesh(); zs, r, (pz, bz) = self.leg_rows(); crotch = bz[-1]; keep = (v[:, 0] > 2) & (v[:, 2] < np.interp(top or self.crotch-4, pz, bz)) & (v[:, 2] > np.interp(shoe, pz, bz)); keep &= v[:, 0] < 340; f = [q for q in f if keep[q].all()]; used = np.unique(np.concatenate([np.array(q) for q in f])); back = np.full(len(v), -1); back[used] = np.arange(len(used)); f = [[int(back[i]) for i in q] for q in f]; p = v[used]
        z = np.interp(p[:, 2], bz, pz); cx, cf = self.leg_line(z); w, d = self.leg_r(z); at = lambda i: np.interp(p[:, 2], zs, r[:, i]); q = np.stack([cx+(p[:, 0]-at(0))*w/at(2), cf+(p[:, 1]-at(1))*d/at(3), z], 1); SKIN, WARM, SHADE, DEEP, _ = self.tones; c = np.tile(SKIN, (len(q), 1)); lay(c, WARM, .25*np.exp(-((z-self.N[2])/40)**2)*(q[:, 1] > cf)); lay(c, SHADE, .22*np.exp(-((z-self.N[2]+34)/9)**2)*(q[:, 1] > cf))
        t = getattr(self, 'trousers', None)
        if t is not None and t.hem < q[:, 2].max():                          # what is inside the trousers stays inside
            for _ in range(8): d = np.where(q[:, 2] > t.hem-14, t.front(q.T)+5, -1); r = np.hypot(q[:, 0]-cx, q[:, 1]-cf)+1e-6; m = np.clip(d, 0, 12)/r; q[:, 0] -= (q[:, 0]-cx)*m; q[:, 1] -= (q[:, 1]-cf)*m
        # Ease the cut edge of the bare ankle into the shoe. Keep the
        # original calf above the collar, including on the wider shelves.
        if shoe == 70:
            radius = np.hypot(q[:, 0]-cx, q[:, 1]-cf)
            inset = ramp(z, 124, 72)*np.maximum(1-22/np.maximum(radius, 1), 0)
            q[:, 0] -= (q[:, 0]-cx)*inset
            q[:, 1] -= (q[:, 1]-cf)*inset
        self.legmesh = q.copy(), f, cx, cf
        if paint: paint(c, q.T)
        V = np.concatenate([q, q*[-1, 1, 1]]); F = f+[[i+len(q) for i in k[::-1]] for k in f]; return self.sheet('Legs', V, F, np.concatenate([c, c]), .32, 0., 'legs', 4200, 1.05, True)
    def trap(self, e=0.):
        """How the neck widens into the shoulders."""
        zf, r = self.real, self.nr-8+e; return [(zf(1440), r+58, r+16, self.mid-8, 0), (zf(1488), r+32, r+17, self.mid-8, 0), (zf(1514), r+14, r+13, self.mid-5, 0), (zf(1540), r+9, r+6, self.mid-5, 0), (zf(1566), r+6, r+3, self.mid-5, 0)]
    face = None
    def throat(self, P, d):
        """The throat run into the lower edge of this very head, so that no step shows; d: the throat further down."""
        if self.face is None: return d
        if not hasattr(self, '_nape'):
            h = self.face; v = h.placed(h.shaped(h.plain()[0])); a = np.degrees(np.arctan2(v[:, 0], v[:, 1]-self.mid)); q = np.hypot(v[:, 0], v[:, 1]-self.mid); A = np.arange(-180, 181, 10.); lo, r = [], []
            for k in A: on = np.abs((a-k+180) % 360-180) < 9; z = v[on, 2]; m = np.percentile(z, 1); near = on & (v[:, 2] < m+9); lo.append(m); r.append(np.median(q[near]))
            s = lambda y: np.convolve(np.r_[y[-3:-1], y, y[1:3]], [.1, .2, .4, .2, .1], 'valid'); self._nape = A, s(np.array(lo)), s(np.array(r))
        A, lo, r = self._nape; a = np.degrees(np.arctan2(P[0], P[1]-self.mid)); L = np.interp(a, A, lo); R = np.interp(a, A, r)-.8-13*ramp(P[2], L-1, L+22); w = ramp(P[2], L-44, L-2); w = w*w*(3-2*w); return d*(1-w)+(np.hypot(P[0], P[1]-self.mid)-R)*w
    def shoulders(self, low=None):
        """Bare shoulders, for vests and dresses with straps: the torso run into the tops of the arms."""
        cut = self.real(low or 1290); SKIN, WARM, SHADE, _, _ = self.tones; r0 = self.nr-8; N0 = self.trap()
        def fn(P):
            d, h, ang = self.along(P, 3); r = self.arm_r(h)*np.interp(h, (-60, 0, 60), (.66, .84, .97)); w = ramp(h, 70, 150); r = r*(1-w)+self.arm_shape(h, ang)*w+.7-7*ramp(h, 222, 246); a = si(d-r, h-250, 6); t = np.maximum(self.body(P, True)+.5, (np.hypot(P[0], P[1]-self.mid)-(r0-24)-1.35*np.maximum(self.real(1530)-P[2], 0))*.62); t = np.maximum(t, np.maximum(cut-P[2], P[2]-self.real(1535))); return su(su(t, np.maximum(self.throat(P, loft(P, N0, 2.)), P[2]-self.real(1566)), 24), a, 36)
        def paint(P, n): z = self.flat(P[2]); a = self.flatx(np.abs(P[0])); c = np.tile(SKIN, (len(a), 1)); on = P[1] > self.mid; lay(c, SHADE, .34*ln(a-(8+.42*(z-1486)), 3.2)*on*(z > 1486)*(z < 1560)); lay(c, SHADE, .26*ln(z-1470-.16*a+.0006*a*a, 4)*on*(a > 18)*(a < 150)); return c
        self.bared = fn; x = self.arm[2][0]+90; return self.add('Shoulders', fn, (-x, self.S[1]-230, min(cut-4, self.S[2]-275)), (x, self.S[1]+260, self.real(1580)), 2.4, paint, .34, 0., 'throat', 2600, 1.)
    def neck(self, low=None, under=None):
        """Throat and what shows of the chest; under: (colour, flat height) of a shirt worn beneath."""
        self.necked = True
        zf = self.real; r = self.nr-7; P0 = [(zf(1440), r+6, r+2, self.mid+3, 0), (zf(1488), r+4, r+4, self.mid, 0), (zf(1514), r, r+1, self.mid-1, 0), *([(zf(1540), r+7, r+5, self.mid-4, 0), (zf(1566), r+4, r+2, self.mid-4, 0)] if under else [(zf(1532), r-4, r-3, self.mid-2, 0), (zf(1566), r-16, r-15, self.mid-4, 0)])]; cut = low or zf(1440); SKIN, _, SHADE, _, _ = self.tones
        def fn(P): g = np.maximum(self.body(P)+2, (np.hypot(P[0], P[1]-self.mid)-(r-24)-1.25*np.maximum(zf(1530)-P[2], 0))*.65); d = su(np.maximum(np.maximum(g, cut-P[2]), P[2]-zf(1540)), si(np.maximum(self.throat(P, loft(P, P0, 2.)), P[2]-zf(1566)), self.body(P)+8-80*ramp(P[2], zf(1452), zf(1492)), 8), 14); return d-4.5*ramp(self.edge(P, under[1]), 1, -1.5) if under else d
        def paint(P, n):
            x, f, z = P; c = np.tile(SKIN, (len(x), 1)); lay(c, SHADE, .16*ramp(np.abs(np.abs(x)-(6+.42*(self.flat(z)-1486))), 7., .5)*ramp(self.flat(z), 1535, 1510)*(f > self.mid+10)*(self.flat(z) > 1486)*(self.flat(z) < 1560))
            if under: e = self.edge(P, under[1]); dark, light = shade(under[0]); lay(c, lin(under[0]), ramp(e, .6, -.6)); lay(c, dark*.6, .8*ln(e+13, 1.4)); lay(c, dark, .5*ramp(np.sin(np.radians(self.turned(P)*36)), .3, 1)*(e < -1)*(e > -13))
            return c
        return self.add('Chest', fn, (-self.cut-10, self.mid-190, cut-4), (self.cut+10, self.mid+230, zf(1580)), 2.4, paint, .34, 0., 'throat', 600, .95)
