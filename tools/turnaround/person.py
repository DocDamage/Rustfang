"""Bodies, limbs, heads and hair for any driver. All numbers are pixels on that driver's sheet."""
import numpy as np
from kit import *
from actor import *
from actor import curve_rows, spread
from driver import *
import ink

def split(path):
    """[(x, y, half) or (label, x, y, half)] to an array and the row index of each label."""
    marks, rows = {}, []
    for r in path:
        if isinstance(r[0], str): marks[r[0]] = len(rows); r = r[1:]
        rows.append(r)
    return np.asarray(rows, 'f'), marks

class Person(Driver):
    # Limbs ---------------------------------------------------------------
    def follow(self, rows, step=5., level=False, find=True, loose=False):
        """Walks down a limb in one drawing, centring on it and measuring both edges. Rows are x, y, expected half width;
        `loose` takes them as they are, for limbs whose edges are lost in cloth."""
        p = curve(rows, 300); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))])
        s = np.linspace(0, d[-1], max(4, int(round(d[-1]/step))+1)); c = np.stack([np.interp(s, d, p[:, i]) for i in (0, 1)], 1); h = np.interp(s, d, p[:, 2])
        T = unit(np.gradient(c, axis=0)); n = np.tile([1., 0.], (len(s), 1)) if level else np.stack([T[:, 1], -T[:, 0]], 1)
        def edges():
            L = np.array([self.sheet.reach(q, -m, w*1.7) for q, m, w in zip(c, n, h)]); R = np.array([self.sheet.reach(q, m, w*1.7) for q, m, w in zip(c, n, h)])
            return L, R, L < h*1.6, R < h*1.6
        if find and not loose:
            L, R, a, b = edges(); move = np.where(a & b, (R-L)/2, np.where(a, h-L, np.where(b, R-h, 0))); move = np.clip(move, -h*.6, h*.6)
            pad = np.pad(move, 3, mode='edge'); move = np.convolve(pad, np.ones(7)/7, 'valid'); c = c+n*move[:, None]
        L, R, a, b = edges(); a, b = a & (not loose), b & (not loose); L, R = np.where(a, L-1.5, h), np.where(b, R-1.5, h)
        def calm(v):                            # no spikes where cloth or the other leg touches the limb
            v = np.clip(v, h*.55, h*1.4); pad = np.pad(v, 2, mode='edge'); return np.median(np.stack([pad[i:len(v)+i] for i in range(5)]), 0)
        L, R = calm(L), calm(R)
        return dict(s=s, c=c, n=n, L=np.maximum(L, 2.), R=np.maximum(R, 2.), h=h)
    def quad(self, rows, others, **kw):
        """The same limb in all four places: right and left in front, right and left behind. Only the first needs giving."""
        m = lambda r: np.column_stack([2*self.front-r[:, 0], r[:, 1:]]); b = lambda r: np.column_stack([self.back-(r[:, 0]-self.front), r[:, 1:]])
        fl = np.asarray(others.get('left', m(rows)), 'f'); br = np.asarray(others.get('back right', b(rows)), 'f'); bl = np.asarray(others.get('back left', b(fl)), 'f')
        return {(-1, 'front'): self.follow(rows, **kw), (1, 'front'): self.follow(fl, **kw), (-1, 'back'): self.follow(br, **kw), (1, 'back'): self.follow(bl, **kw)}
    def pose(self, trunk, arm, leg, neck, chin, crown, power=2.2, arm_x=None, leg_x=None, arm_side=None, leg_side=None, shoulder_col=None, face_col=None,
             chest=None, waist=None, hip=None, head_col=None, others=None, leg_others=None, toe=None, twin=(), loose=(), arm_top=None):
        """Measures the limbs and sets every joint. Arms and legs are drawn at a slant but modelled hanging straight. `arm_top`
        is the row they hang from where that is not the row they are drawn at: a beast's forelegs, worn as arms."""
        self.body = trunk if isinstance(trunk, Profile) else Profile(self, trunk, power); body = self.body; mid = lambda y: float((body.at(np.array([y]))[2]+body.at(np.array([y]))[3])[0]/2)
        self.arm_rows, A = split(arm); self.leg_rows, G = split(leg); self.arm_side, self.leg_side = arm_side, leg_side
        self.arm_art = self.quad(self.arm_rows, others or {}, loose='arm' in loose); self.leg_art = self.quad(self.leg_rows, leg_others or {}, level=True, loose='leg' in loose)
        for a, n in ((self.arm_art, 'arm'), (self.leg_art, 'leg')):        # `twin` limbs both use the drawing of the right one
            if n in twin:
                for v in ('front', 'back'): o = a[-1, v]; a[1, v] = dict(o, n=-o['n'], L=o['R'], R=o['L'])
        full = curve(self.arm_rows, 300); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(full[:, :2], axis=0).T))]); near = lambda i: d[np.argmin(np.hypot(*(full[:, :2]-self.arm_rows[i, :2]).T))]
        self.arm_top = float(self.arm_rows[0, 1] if arm_top is None else arm_top); row = {n: self.arm_top+float(near(i)) for n, i in A.items()}; self.arm_low = self.arm_top+float(d[-1])
        half = lambda y: float((body.at(np.array([y]))[1]-body.at(np.array([y]))[0])[0]/2); ah = float(self.arm_rows[A['elbow'], 2])
        self.arm_x = arm_x or max(abs(self.front-self.arm_rows[A['shoulder'], 0]), half(row['elbow'])+ah*.55); self.rows_ = row
        L = {n: float(self.leg_rows[i, 1]) for n, i in G.items()}; self.leg_x = leg_x or abs(self.front-self.leg_rows[G['hip'], 0])*.92; self.L = L
        crotch = float(body.t[-1, 0]); at = lambda f: neck+(crotch-neck)*f
        chest, waist, hip = chest or at(.42), waist or at(.634), hip or at(.78); self.J = dict(neck=neck, chest=chest, waist=waist, hip=hip, crotch=crotch)
        H = chin-crown; fc = face_col or mid(neck); sc = shoulder_col or mid(row['shoulder']); hc = head_col or fc; lc = self.leg_col = lambda y: float(self.leg_mid(y))
        ground = self.ground; toe = toe or lc(L['ankle'])-(ground-L['ankle'])*1.2
        core(self, hips=(0, hip, mid(hip)), spine=(0, waist, mid(waist)), chest=(0, chest, mid(chest)), neck=(0, neck, fc), face=(0, chin-.13*H, fc), jaw=(0, chin-.32*H, hc-4), chin=(0, chin-.05*H, hc-.42*H),
             crown=(0, crown, hc), shoulder=(self.arm_x, row['shoulder'], sc), elbow=(self.arm_x, row['elbow'], sc), wrist=(self.arm_x, row['wrist'], sc), hip=(self.leg_x, max(hip, L['hip']-2), mid(hip)),
             knee=(self.leg_x, L['knee'], lc(L['knee'])), ankle=(self.leg_x, L['ankle'], lc(L['ankle'])), toe=(self.leg_x, ground-10, toe))
        self.shoulder_col = sc; self.chin_, self.crown_ = chin, crown; self.pivot = chin
        return self
    def leg_mid(self, y):
        t = np.asarray(self.leg_side, 'f'); return np.interp(y, t[:, 0], (t[:, 1]+t[:, 2])/2)
    def trunk_weights(self):
        J, f = self.J, self; sh = self.rows_['shoulder']
        def weigh(P, g):
            y = P[..., 1]; w = limb_weights([('neck', f.Y(J['neck']), .03), ('chest', f.Y((J['chest']+J['waist'])/2-(J['waist']-J['chest'])*.35), .05), ('spine', f.Y(J['waist']+4), .035), ('hips', None, 0)])(P, g)
            x = np.abs(P[..., 0])/f.k; side = smooth((x-self.arm_x*.6)/(self.arm_x*.43))*smooth((f.Y(J['chest']*.6+sh*.4)-y)/-.09)
            for j, q in enumerate((-1, 1)): w[f'clavicle{j}'] = w['chest']*side*(P[..., 0]*q > 0)*.75
            w['chest'] = w['chest']*(1-.75*side); low = smooth((f.Y(J['hip']+(J['crotch']-J['hip'])*.25)-y)/.09)*.55*(x > 2)
            for j, q in enumerate((-1, 1)): w[f'leg{j}'] = w['hips']*low*(P[..., 0]*q > 0)
            w['hips'] = w['hips']*(1-low); return w
        return weigh
    def torso(self, paint=None, name='body', seg=34, step=5.5, heal=(), **kw):
        return self.closed(name, self.body, self.trunk_weights(), paint or self.art(side=False, heal=self.sleeves()+list(heal)), seg=seg, step=step, **kw)
    def sleeves(self, start=None, stop=None, grow=1., color=None):
        """Outlines of the drawn arms, to paint out of whatever lies behind them."""
        out = []; start = self.rows_['shoulder']-self.arm_top if start is None else start
        for (q, v), A in self.arm_art.items():
            m = (A['s'] >= start) & (A['s'] <= (stop or 1e9)); c, n = A['c'][m], A['n'][m]; L, R = A['L'][m][:, None]+grow, A['R'][m][:, None]+grow; out.append((v, np.vstack([c-n*L, (c+n*R)[::-1]]), *(() if color is None else (color,))))
        return out
    def neck(self, half, front, back, skin, top=None, low=None, paint=None):
        """The throat, from inside the skull down into the collar."""
        H = self.chin_-self.crown_; top = top or self.chin_-.34*H; low = low or self.J['neck']+.14*H; skin = hexed(skin); f = self; chin = self.chin_; w = limb_weights([('face', f.Y(chin-.1*H), .02), ('neck', f.Y(self.J['neck']+.05*H), .03), ('chest', None, 0)])
        def flesh(t):
            y = f.ground-t.P[..., 1]/f.k; x = np.abs(t.P[..., 0])/f.k; c = np.broadcast_to(skin, t.P.shape); c = ink.over(c, skin*.72, ink.cover(-(x-half*.62), 1.)*(t.N[..., 2] > -.3)*.8)
            return ink.over(c, INK, ink.cover(y-(chin+.075*H-x*.55), 1.)*(t.N[..., 2] > .05))
        mid = lambda y: float(self.middle('front', y)); ys = np.linspace(top, low, 7); return self.closed('throat', [(y, mid(y)-half*s, mid(y)+half*s, front, back) for y, s in zip(ys, np.linspace(.96, 1.06, 7))], w, paint or flesh, seg=20, step=6)
    def limb_columns(self, g, art, a, rows_of, name='front'):
        c, n, L, R = art['c'], art['n'], art['L'], art['R']; i = rows_of; at = np.arange(len(c)); f = lambda v: np.interp(i, at, v)
        cx, cy, nx, ny, l, r = f(c[:, 0]), f(c[:, 1]), f(n[:, 0]), f(n[:, 1]), f(L), f(R)
        u = spread(a, .4); off = np.where(u < 0, u*l[:, None], u*r[:, None])*.97
        g.attrs[name] = np.stack([cx[:, None]+nx[:, None]*off, cy[:, None]+ny[:, None]*off], -1).astype('f')
    def limb(self, name, q, arts, X, rows, depth, bones, paint, seg=20, power=2.2, cap=True, side=None, **kw):
        """`rows` the sheet row of every station, `depth` (front, back) columns there."""
        A = arts[q, 'front']; L, R = A['L'], A['R']; A['made'] = (X, np.array(rows, 'f'), *(np.array(v, 'f') for v in (L, R, *depth)), bones, side, power); n = len(rows); k = self.k; idx = np.arange(n, dtype='f'); f, b = depth
        rad = [[X, yy, l, r, u, v] for yy, l, r, u, v in zip(rows, L, R, f, b)]
        if cap:
            e = rad[0]; m = (e[4]+e[5])/2; h = (e[2]+e[3])/2; top = []
            for up, s in ((.42, .0), (.41, .32), (.33, .62), (.18, .86)): top.append([X, e[1]-h*up, e[2]*s, e[3]*s, m+(e[4]-m)*s, m+(e[5]-m)*s])
            rad = top+rad; idx = np.maximum(np.concatenate([[0]*4, idx]), 1.6)
        e = rad[-1]; m = (e[4]+e[5])/2; rad.append([X, e[1]+.2, 1e-3, 1e-3, m-1e-3, m+1e-3]); idx = np.concatenate([idx, idx[-1:]])
        P = [[x*k, self.Y(yy), self.Z((u+v)/2), l*k, r*k, (v-u)/2*k, (v-u)/2*k, power(yy) if callable(power) else power] for x, yy, l, r, u, v in rad]
        g = loft(name, P, seg, bones=bones, paint=paint, **kw); a = g.attrs['angle']
        self.limb_columns(g, A, fold(a), idx, 'front'); self.limb_columns(g, arts[q, 'back'], -fold(a), idx, 'back')
        z = np.stack([self.side-g.P[..., 2]/k, self.ground-g.P[..., 1]/k], -1) if side is None else side(a, idx, np.array([r[4] for r in rad]), np.array([r[5] for r in rad]))
        g.attrs['side'] = z.astype('f'); g.rows = np.array([r[1] for r in rad]); return self.add(g)
    def on_limb(self, limb, q, y, view='front'):
        """Station of a limb nearest a row of its drawing."""
        A = (self.arm_art if limb == 'arm' else self.leg_art)[q, 'front']; c = A['c'][:, 1]; return np.interp(y, np.maximum.accumulate(c+np.arange(len(c))*1e-4), np.arange(len(c)))
    def cuff(self, limb, q, top, bottom, out=4., flare=0., name='cuff', paint=None, soft=1.6, seg=20, **kw):
        """A raised band round a limb between two rows of the front drawing: boot tops, gloves, rolled sleeves, straps."""
        arts = self.arm_art if limb == 'arm' else self.leg_art; X, rows, L, R, F, B, bones, side, power = arts[q, 'front']['made']; at = np.arange(len(rows)); k = self.k
        lo, hi = self.on_limb(limb, q, top), self.on_limb(limb, q, bottom); n = max(3, int(round(hi-lo))+1); i = np.linspace(lo, hi, n); i = np.concatenate([i[:1], i[:1]+.05, i[1:-1], i[-1:]-.05, i[-1:]])
        o = np.linspace(out, out+flare, len(i)); o[0] = o[-1] = -soft; g = lambda v: np.interp(i, at, v); y, l, r, u, v = g(rows), g(L)+o, g(R)+o, g(F)-o, g(B)+o
        P = [[X*k, self.Y(a), self.Z((c+d)/2), b*k, e*k, (d-c)/2*k, (d-c)/2*k, power(a) if callable(power) else power] for a, b, e, c, d in zip(y, l, r, u, v)]
        m = loft(f'{name} {limb} {q}', P, seg, bones=bones, paint=paint or self.art(turn=54, side='lit' if limb == 'arm' else True), crease=48, **kw); a = m.attrs['angle']
        self.limb_columns(m, arts[q, 'front'], fold(a), i, 'front'); self.limb_columns(m, arts[q, 'back'], -fold(a), i, 'back')
        z = np.stack([self.side-m.P[..., 2]/k, self.ground-m.P[..., 1]/k], -1) if side is None else side(a, i, v, u)
        m.attrs['side'] = z.astype('f'); return self.add(m)
    def pad(self, name, limb, q, outline, lift=4., rise=1.5, paint=None, bevel=.82, **kw):
        """A raised piece cut from the front drawing of a limb: knee and elbow pads, holsters, pouches, spikes' plates."""
        art = (self.arm_art if limb == 'arm' else self.leg_art)[q, 'front']; X, rows, L, R, F, B, bones, _, power = art['made']; at = np.arange(len(rows)); k = self.k; o = np.asarray(outline, 'f')
        if len(o) == 4: o = np.vstack([a+(b-a)*np.linspace(.04, .96, 4)[:, None] for a, b in zip(o, np.roll(o, -1, 0))])
        def place(u, v, w):
            u, v = np.broadcast_arrays(np.asarray(u, 'f'), np.asarray(v, 'f')); i = np.interp(v, art['c'][:, 1]+at*1e-4, at); g = lambda t: np.interp(i, at, t)
            off = (u-g(art['c'][:, 0]))/np.maximum(np.abs(g(art['n'][:, 0])), .5)*np.sign(g(art['n'][:, 0])); h = np.where(off < 0, g(L), g(R)); e = np.clip(np.abs(off/h), 0, .97)
            z = (g(F)+g(B))/2-((g(B)-g(F))/2)*(1-e**2.2)**(1/2.2)-w; return np.stack([(X+off)*k, self.Y(g(rows)), self.Z(z)], -1)
        g = plate(f'{name} {q}', o, lift, place, bevel=bevel, rise=rise, bones=bones, paint=paint or (lambda t: self.look(t, 'px')), **{'crease': 32, **kw}); return self.add(g)
    def arm_weights(self, j):
        R, f = self.rows_, self; w = limb_weights([(f'arm{j}', f.Y(R['elbow']), .05), (f'hand{j}', f.Y(R['wrist']), .025), (f'wrist{j}', None, 0)]); sh = f.Y(R['shoulder']); reach = max(.05, abs(sh-f.Y(R['elbow']))*.3)
        def weigh(P, g):
            o = w(P, g); up = smooth((P[..., 1]-sh+reach*.7)/reach)*.42; o[f'clavicle{j}'] = o[f'arm{j}']*up; o[f'arm{j}'] = o[f'arm{j}']*(1-up)
            b = .65*(1-smooth(np.abs(P[..., 1]-f.Y(R['elbow']))/.06)); o[f'elbow{j}'] = o[f'arm{j}']*b+o[f'hand{j}']*b; o[f'arm{j}'] = o[f'arm{j}']*(1-b); o[f'hand{j}'] = o[f'hand{j}']*(1-b); return o
        return weigh
    def shoulder(self, q, h, d, color=None):
        """Fills the gap that opens at the armpit and shoulder when an arm lifts."""
        r = self.rows_['shoulder']; l, e, *_ = [float(v[0]) for v in self.body.at(np.array([r]))]; edge = (e-l)/2-6; x0, x1 = min(edge, self.arm_x-h*.4), self.arm_x+h*.35; j = 0 if q < 0 else 1
        i = int(np.argmin(np.abs(self.arm_art[q, 'front']['s']-(r-self.arm_top)))); cols = {v: self.arm_art[q, v]['c'][min(i, len(self.arm_art[q, v]['c'])-1)] for v in ('front', 'back')}
        def paint(t):
            x, y = np.abs(t.P[..., 0])/self.k-self.arm_x, self.ground-t.P[..., 1]/self.k-r; out = np.zeros(t.P.shape, 'f'); back = t.N[..., 2] < 0
            for v, m, s in (('front', ~back, q), ('back', back, -q)): out[m] = self.tone(self.sheet.sample(cols[v][0]+s*np.clip(x[m], -h*.8, h*.8), cols[v][1]+np.clip(y[m], -h*.5, h*2)))
            return out
        self.blob(f'shoulder {q}', (q*(x0+x1)/2, r+h*.12, self.shoulder_col), ((x1-x0)/2, h*.86, d*.84), lambda P, g: {f'clavicle{j}': np.full(P.shape[:2], .6), f'arm{j}': np.full(P.shape[:2], .4)}, paint if color is None else self.cloth(color), density=.8)
    def arms(self, deep=1., paint=None, sides=(-1, 1), power=2.2, seg=20, turn=52., joint=True, **kw):
        """`deep` is thickness over width, or [(fraction, value)...] down the arm; `joint` may be a colour for the shoulder."""
        for q in sides:
            A = self.arm_art[q, 'front']; s = A['s']/A['s'][-1]; rows = self.arm_top+(self.arm_low-self.arm_top)*s; j = 0 if q < 0 else 1
            d = (np.interp(s, *zip(*deep)) if not np.isscalar(deep) else deep)*(A['L']+A['R'])/2; z = self.shoulder_col; side = None
            if self.arm_side is not None and q == self.lit:
                S = self.follow(np.asarray(self.arm_side, 'f'), 5.); m = len(s)
                def side(a, idx, f, b, S=S, m=m):
                    i = idx/(m-1)*(len(S['c'])-1); at = np.arange(len(S['c'])); g = lambda v: np.interp(i, at, v)
                    u = spread(np.abs(a)-np.pi/2, .4); off = np.where(u < 0, u*g(S['L'])[:, None], u*g(S['R'])[:, None])*.97
                    return np.stack([g(S['c'][:, 0])[:, None]+g(S['n'][:, 0])[:, None]*off, g(S['c'][:, 1])[:, None]+g(S['n'][:, 1])[:, None]*off], -1)
            i = int(np.argmin(np.abs(s*(self.arm_low-self.arm_top)-(self.rows_['shoulder']-self.arm_top))))
            if joint is not False: self.shoulder(q, float(A['L'][i]+A['R'][i])/2, float(d[i]), None if joint is True else joint)
            p = paint(q) if callable(paint) and getattr(paint, 'per_side', False) else paint
            self.limb(('right ' if q < 0 else 'left ')+'arm', q, self.arm_art, q*self.arm_x, rows, (z-d, z+d), self.arm_weights(j), p or self.art(side='lit' if side else False, turn=turn), seg, power, side=side, **kw)
    def leg_weights(self, j):
        L, f = self.L, self; w = limb_weights([(f'leg{j}', f.Y(L['knee']), .06), (f'shin{j}', f.Y(L['ankle']), .035), (f'foot{j}', None, 0)]); hip = f.Y(L['hip'])
        def weigh(P, g):
            o = w(P, g); up = smooth((P[..., 1]-hip+.06)/.08)*.6; o['hips'] = o[f'leg{j}']*up; o[f'leg{j}'] = o[f'leg{j}']*(1-up)
            b = .7*(1-smooth(np.abs(P[..., 1]-f.Y(L['knee']))/.075)); o[f'knee{j}'] = (o[f'leg{j}']+o[f'shin{j}'])*b; o[f'leg{j}'] = o[f'leg{j}']*(1-b); o[f'shin{j}'] = o[f'shin{j}']*(1-b); return o
        return weigh
    def legs(self, paint=None, power=None, seg=22, turn=58., tuck=.9, side_find=True, side='both', sides=(-1, 1), **kw):
        """`leg_side` [(row, front, back)] bounds the leg in the side view; the drawn edge is used inside it."""
        t = np.asarray(self.leg_side, 'f'); crotch = self.J['crotch']; ankle = self.L['ankle']; power = power or (lambda y: 2.25+.5*float(smooth((y-ankle)/20)))
        for q in sides:
            A = self.leg_art[q, 'front']; rows = A['c'][:, 1].copy(); f, b = [np.interp(rows, t[:, 0], t[:, i]) for i in (1, 2)]
            if side_find:
                for i, y in enumerate(rows):
                    r = self.run('side', y, (f[i]+b[i])/2)
                    if r: f[i], b[i] = max(f[i], r[0]+1), min(b[i], r[1]-1)
            m = (f+b)/2; s = np.interp(rows, [rows[0], crotch+4, crotch+26], [tuck-.05, tuck, 1.]); f, b = m+(f-m)*s, m+(b-m)*s
            for v in ('L', 'R'): self.leg_art[q, 'front'][v] = A[v]*(s if (v == 'L') == (q < 0) else 1)
            j = 0 if q < 0 else 1; self.limb(('right ' if q < 0 else 'left ')+'leg', q, self.leg_art, q*self.leg_x, rows, (f, b), self.leg_weights(j), paint or self.art(turn=turn, side=side if side != 'both' else True), seg, power, cap=False, **kw)
    def skirt_weights(self, top, bottom, share=.55, tail=None, belt='hips'):
        """Cloth from the waist follows the hips, then each thigh; `tail` (weigh function) swings what hangs behind."""
        f = self; y0, y1 = f.Y(top), f.Y(bottom)
        def weigh(P, g):
            d = smooth((y0-P[..., 1])/(y0-y1)); x = P[..., 0]/(self.leg_x*f.k); right = smooth(.5-x*.5); out = {belt: 1-d*share}
            low = np.clip((f.Y(self.L['knee'])+.1-P[..., 1])/.2, 0, 1)*.5
            for j, w in ((0, right), (1, 1-right)): out[f'leg{j}'] = d*share*w*(1-low); out[f'shin{j}'] = d*share*w*low
            if tail is not None:
                z = P[..., 2]-np.mean(P[..., 2]); b = d*smooth((-z/f.k)/40)*.8; out = {n: w*(1-b) for n, w in out.items()}
                for n, w in tail(P, g).items(): out[n] = out.get(n, 0)+w*b
            return out
        return weigh
    def coat_weights(self, bottom, share=.55, tail=None):
        """One garment from the shoulders to below the belt."""
        up, low = self.trunk_weights(), self.skirt_weights(self.J['hip']-6, bottom, share, tail)
        def weigh(P, g):
            a, b = up(P, g), low(P, g); m = smooth((self.Y(self.J['waist'])-P[..., 1])/(self.k*30)); out = {n: w*(1-m) for n, w in a.items()}
            for n, w in b.items(): out[n] = out.get(n, 0)+w*m
            return out
        return weigh
    def cape_weights(self, arm=.35):
        """Capelets and shoulder cloth: chest in the middle, shoulders and a little arm at the sides."""
        f = self; base = self.trunk_weights()
        def weigh(P, g):
            x = np.abs(P[..., 0])/f.k; s = smooth((x-self.arm_x*.55)/(self.arm_x*.5)); out = {'chest': 1-s}
            for j, q in enumerate((-1, 1)): m = P[..., 0]*q > 0; out[f'clavicle{j}'] = s*(1-arm)*m; out[f'arm{j}'] = s*arm*m
            return out
        return weigh
    # Hands ---------------------------------------------------------------
    def hands(self, size=1., skin=0xe6b69f, glove=None, bare=.45, nail=None, claw=None, sides=(-1, 1), col=None, wide=1., paint=None):
        """Fists that hold a handle. `glove` leaves the fingertips bare from `bare` on; `claw` (length, colour) adds talons."""
        skin = hexed(skin); base = paint or self.cloth(skin if glove is None else hexed(glove), .72 if glove is None else .55, 7); dark = hexed(nail) if nail is not None else skin*.42
        def tips(t):
            a = t.get('along'); c = np.broadcast_to(skin, t.P.shape); c = ink.over(c, skin*.7, ink.cover(np.abs(a-.68)-.008, .012)); return ink.over(c, dark, (a > .88).astype('f'))
        grips = {}
        for q in (-1, 1):
            wrist = (self.arm_x, self.rows_['wrist'], (col or self.shoulder_col)-4*size)
            parts, grip = fist(self, q, wrist, 44*size, base, tips if (glove is not None and bare < 1) or nail is not None else None, finger=5.2*size*wide, span=16.5*size*wide, thick=9*size*wide, grip=11*size, bare=bare if glove is not None else .0)
            if glove is None and nail is not None:
                for g in parts[1:]: g.paint = lambda t: ink.over(base(t), dark, (t.get('along') > .87).astype('f'))
            grips[q] = grip
            if q in sides: self.add(*parts)
            if claw and q in sides:
                for g in parts[1:]:
                    P = g.P; tip = P[-3].mean(0); d = unit(tip-P[-6].mean(0)); r = np.linalg.norm(P[-5]-P[-5].mean(0), axis=1).max(); L = claw[0]*self.k; z = np.array([0, -.35, .25])
                    self.add(tube(g.name+' claw', [tip-d*r*.6, tip+d*L*.5+z*L*.18, tip+unit(d+z)*L], [r*.95, r*.62, r*.05], 7, n=8, bones='wrist0' if q < 0 else 'wrist1', paint=self.metal(claw[1], 1.12)))
        self.meta['grip'] = [[round(float(v), 5) for v in grips[q]] for q in (-1, 1)]
    # Head ----------------------------------------------------------------
    def axis_of_head(self, front, rear=None, roll=0., drop=0.):
        """Column of the face's middle in front, of the skull's behind, the tilt of the drawn head in degrees, and how many
        rows lower than in the side view the front one is drawn."""
        self.face_axis, self.face_rear, self.roll = front, self.back if rear is None else rear, np.radians(roll); self.drop = drop
    def level(self, x, y):
        """A pixel of the drawn, tilted face on the upright one."""
        x, y = np.asarray(x, 'f')-self.face_axis, np.asarray(y, 'f')-self.pivot-self.drop; c, s = np.cos(-self.roll), np.sin(-self.roll); return x*c-y*s+self.face_axis, x*s+y*c+self.pivot
    def head(self, rows, skin, eyes=(), mouth=None, area=None, side_area=None, bumps=(), heal=(), over=None, turn=64., seg=56, jaw=True, brow=8., back=None, density=2.6):
        """`rows` (row, half width, front, back[, power]). `eyes` [(x, y, half width, half height)] and `mouth` are where they are drawn;
        the drawing itself moves for expressions. `area` and `side_area` outline the drawn skin; the rest is plain."""
        f, k = self, self.k; skin = hexed(skin); prof = self.skull = Profile(self, [(r[0], self.face_axis-r[1], self.face_axis+r[1], r[2], r[3], *(r[4:5] or (2.15,))) for r in rows], axis=self.face_axis, rear=self.face_rear); self.bumps = bumps
        E = [(*self.level(x, y), w, h) for x, y, w, h in eyes]; lo, hi = prof.t[0, 0], prof.t[-1, 0]; marks = [np.linspace(lo, hi, 34), prof.t[:, 0]]
        for x, y, w, h in E: marks.append(np.arange(max(lo, y-h-brow-2), min(hi, y+h+4), 1.5))
        if mouth: my = float(self.level(mouth['x'][0], mouth['y'][0])[1]); marks.append(np.arange(max(lo, my-8), hi, 2.))
        ys = np.unique(np.concatenate(marks).round(1)); ys = np.array([y for i, y in enumerate(ys) if i == 0 or y-ys[i-1] > .7 or y == ys[-1]], 'f')
        u = np.linspace(-1, 1, seg+1); a = np.pi*(u*.6+.4*u**3); A, Y = np.meshgrid(a, ys)
        def surf(A, Y, dx=0.):
            P = prof.point(A, Y); x = P[..., 0]/k
            for b in bumps: P[..., 2] += b(x, Y)*(np.cos(A) > 0)*k
            P[..., 0] += dx*k; return P
        P = surf(A, Y); P[:, -1] = P[:, 0]; x = P[..., 0]/k+self.face_axis; front = np.cos(A) > .1; moves = {}
        def eyelids(open_, lift, inner=0., shift=0.):
            y = Y.copy(); dx = np.zeros_like(Y)
            for ex, ey, w, h in E:
                c = np.clip(1-((x-ex)/(w*1.35))**2, 0, 1)**.6*front; t, b = ey-h, ey+h; T = t-brow; nose = np.clip(.5-(x-ex)*np.sign(ex-self.face_axis+1e-3)/(2*w), 0, 1)
                new = b-(b-t)*open_; up = lift+inner*nose
                d = np.where(Y >= t, (b-Y)*(1-open_), (new-t)*np.clip((Y-T)/brow, 0, 1)+up*np.clip((Y-T+brow*.8)/brow, 0, 1)*np.clip((t+1-Y)/2, 0, 1))
                y += np.where(Y < b, d, 0)*c; dx += shift*np.exp(-((x-ex)/(w*.7))**2-((Y-ey)/(h*1.1))**2)*front
            return y, dx
        if E:
            for key, args in (('Blink', (.1, 0)), ('Focus', (.74, 1.6, 1.6)), ('Surprise', (1.3, -3.5)), ('Look', (1, 0, 0, 1.7))): moves[key] = eyelids(*args)
        if mouth:
            mx, myy = self.level(mouth['x'], mouth['y']); mx, myy = np.asarray(mx, 'f'), np.asarray(myy, 'f'); drop = mouth.get('drop', 10.); cx, hw = (mx[0]+mx[-1])/2, (mx[-1]-mx[0])/2
            hump = lambda x: np.clip(1-((x-cx)/(hw*1.02))**2, 0, 1)**.7; line = lambda x: np.interp(x, mx, myy); low = mouth.get('open')
            y = Y.copy(); wide = np.clip(1-((x-cx)/(hw*1.7))**2, 0, 1)*front; m = line(x)
            d = np.where(Y > m, drop*(.55+.45*hump(x)), 0)
            y = y+np.where(front, d, 0)*np.clip(1.15-(Y-m-(low or 0))/(hi-m+8)*.55, 0, 1)*wide; moves['Shout'] = (y, 0.)
        g = Grid('head', np.vstack([P[:1].mean(1, keepdims=True).repeat(seg+1, 1), P, P[-1:].mean(1, keepdims=True).repeat(seg+1, 1)]), wrap=True, section='face', density=density, crease=75)
        for key, (y, dx) in moves.items():
            if key == 'Shout': D = np.zeros_like(P); D[..., 1] = -(y-Y)*k       # the jaw drops as a whole
            else: D = surf(A, y, dx)-surf(A, Y)
            D[:, -1] = D[:, 0]; g.morph(key, np.vstack([D[:1].mean(1, keepdims=True).repeat(seg+1, 1), D, D[-1:].mean(1, keepdims=True).repeat(seg+1, 1)]))
        jy, jz = f.Y(self.chin_-.27*(self.chin_-self.crown_)), f.joints['jaw'][0][2]
        def bones(P, g):
            if not jaw: return {'face': np.ones(P.shape[:2])}
            w = smooth((jy-P[..., 1])/(16*k))*smooth((P[..., 2]-jz+4*k)/(20*k)); return {'face': 1-w, 'jaw': w}
        g.bones = self.head_bones = bones; full = np.vstack([A[:1], A, A[-1:]]); Yf = np.vstack([Y[:1], Y, Y[-1:]])
        only = {'back': [(0, 0), (1, 0), (1, 1)], '*': True}
        if area is not None: only['front'] = area
        if side_area is not None: only['side'] = side_area
        elif side_area is None: only['side'] = [(0, 0), (1, 0), (1, 1)]
        if back is not None: only['back'] = back
        def flesh(t, c):
            low_ = (t.N[..., 1] < -.62)*(t.P[..., 1] < f.Y(self.chin_-.3*(self.chin_-self.crown_))); near = np.abs(t.get('angle')) < 1.35; c = ink.over(c, skin*.6, low_.astype('f')); c = ink.over(c, INK, (low_*near).astype('f')); return over(t, c) if over else c
        g.paint = self.art(heal=heal, base=skin, over=flesh, turn=turn, only=only); self.dressed(g, prof, full, Yf, ease=.12); g.prof = prof; self.add(g)
        if mouth and not mouth.get('drawn'): self._mouth(mouth, mx, myy, drop, hump)
        return g
    def facing(self, col, row, hw, hh, rows):
        """An eye drawn in the side view, as the two (x, row, half width, half height) the head needs."""
        prof = Profile(self, [(r[0], -r[1], r[1], r[2], r[3], *(r[4:5] or (2.15,))) for r in rows], axis=0., rear=0.); _, h, a, b, p = [float(v[0]) for v in prof.at(np.array([row], 'f'))]
        x = lambda c: h*(1-min(abs((c-(a+b)/2)/((b-a)/2)), .99)**p)**(1/p); u, v = x(col-hw), x(col+hw); m, w = (u+v)/2, max(abs(v-u)/2, 2.5); c = np.cos(-self.roll); return [(self.face_axis+q*m, row+self.drop, w, hh) for q in (-1, 1)]
    def on_face(self, x, y, out):
        P = self.skull.lay('front', x, y, out)
        for b in self.bumps: P[..., 2] += b(np.asarray(x)-self.face_axis, y)*self.k
        return P
    def _mouth(self, m, mx, my, drop, hump):
        """Teeth, throat and tongue folded shut behind the drawn mouth line."""
        cols = 17; x = np.linspace(mx[0], mx[-1], cols); y = np.interp(x, mx, my); f = np.array([0, .06, .2, .34, .5, .7, .88, 1.])[:, None]; X = np.broadcast_to(x, (8, cols))
        rest = self.on_face(X, y+(f-.5)*.9, .5); opened = self.on_face(X, y-.4+f*(drop+m.get('open', 0)+1)*hump(x), .8); opened[..., 2] = np.maximum(opened[..., 2], rest[..., 2]-1.*self.k)
        teeth, inside, tongue = hexed(m.get('teeth', 0xf0e6dc)), hexed(m.get('inside', 0x35101a)), hexed(m.get('tongue', 0xb8444f)); fang, gap = m.get('fangs', 0), m.get('gap', 4.5)
        def paint(t):
            v = np.interp(t.v, np.linspace(0, 1, 8), f[:, 0]); px = t.u*(mx[-1]-mx[0]); saw = np.abs(np.modf(px/gap)[0]-.5)*2; c = np.broadcast_to(inside, t.P.shape); c = np.where((v > .55+.3*(t.u-.5)**2)[..., None], tongue, c)
            up, dn = (.32*saw if fang else .24), (.8+.2*(1-saw) if fang else .86); white = (v < up) | (v > dn); c = np.where(white[..., None], teeth, c)
            if not fang: c = ink.over(c, inside, ink.cover(saw-.1, .1)*white)
            return ink.over(c, INK, np.maximum(ink.cover(v-.035, .02), ink.cover(.965-v, .02)))
        g = Grid('mouth', rest, section='face', bones=self.head_bones, paint=paint, crease=180); g.size = lambda: ((mx[-1]-mx[0])*self.k*3, (drop+m.get('open', 0))*self.k*3); g.morph('Shout', opened-rest); self.add(g)
    def ear(self, outline, x, slant=.42, thick=4., both=True, paint=None, name='ear', **kw):
        """Ears cut from the side view, `x` pixels from the middle of the head at their front edge."""
        o = np.asarray(outline, 'f'); u0 = o[:, 0].min()
        for q in ((-1, 1) if both else (self.lit,)):
            def place(u, v, w, q=q): return np.stack([q*(x+(u-u0)*slant+w*.8)*self.k, self.Y(v), self.Z(u+w*.2)], -1)
            self.add(plate(f'{name} {q}', o, thick, place, bevel=.85, rise=-thick*.5, n=20, section='face', bones='face', density=2.2, crease=60,
                           paint=paint or (lambda t: ink.over(self.look(t, 'px'), INK, (t.get('ring') > .92).astype('f'))), **kw))
    def hoop(self, x, y, col, r, thick=1.3, color=0xe5d9d0, squash=1.2, sides=(-1, 1), bones='face', section='face', axis=(1, 0, .25)):
        for q in sides: self.add(torus(f'hoop {q} {len(self.grids)}', self.at(q*x, y, col), (axis[0], axis[1], axis[2]*q), r*self.k, thick*self.k, 18, 6, squash=squash, section=section, bones=bones, paint=self.metal(color, 1.1)))
    def goggles(self, x, y, col, r, deep=16., tilt=6., rim=0x3a353c, glass=0xb6d233, ring=None, sides=(-1, 1), bones='face', squash=1., spread=0.):
        """Round lenses standing off the head at (x from its middle, row, side column of the glass)."""
        glass = hexed(glass); shine = np.clip(glass*1.3+.2, 0, 1)
        def lens(t):
            p = (t.P-self.at(0, y, col))/self.k; s = p[..., 0]*.8+p[..., 1]; c = ink.over(np.broadcast_to(glass*.55, t.P.shape), glass, ink.cover(-(p[..., 1]*.8-p[..., 0]*.3+r*.25), 1.)); return ink.over(ink.over(c, shine, ink.cover(np.abs(np.modf(np.abs(s)/(r*.9))[0]-.5)*r-r*.11, .6)), INK, ink.cover(-(t.get('ring')-.93), .03))
        for q in sides:
            a, b = (q*x, y+tilt, col+deep), (q*(x+spread), y, col); self.drum(f'goggle {q}', a, b, [(0, r*.86), (.15, r), (.9, r), (1., r*.92)], bones, self.metal(rim, 1.3), 'face', squash=squash)
            e = (b[0]+(b[0]-a[0])*.09, b[1]-tilt*.09, b[2]-deep*.09); self.drum(f'lens {q}', b, e, [(-.2, r*.9), (.5, r*.86), (.9, r*.5)], bones, lens, 'face', squash=squash)
            if ring is not None: T = self.at(*b)-self.at(*a); self.add(torus(f'goggle ring {q}', self.at(*b), T, r*.98*self.k, r*.15*self.k, 20, 6, section='face', bones=bones, paint=self.metal(ring, 1.2)))
    # Hair ----------------------------------------------------------------
    def cap(self, hairline, out=3., paint=None, bones='face', name='hair cap', top=None, seg=48, step=5, **kw):
        """Hair lying on the skull, from the crown to `hairline` [(degrees, row), ...]."""
        t = self.skull.grown(out); lift = t.t.copy(); lift[:, 0] = np.where(lift[:, 0] < self.crown_+4, lift[:, 0]-out, lift[:, 0]); p = Profile(self, lift, axis=t.axis, rear=t.rear)
        g = self.drape(name, p, float(lift[0, 0]) if top is None else top, hairline, bones, seg=seg, step=step, section='face', paint=paint or self.art(turn=55), density=1.5, crease=70, **kw)
        g.P[0] = g.P[0].mean(0)+[0, 1.5*self.k, 0]; return g
    def strands(self, base, deep, light=None, dark=False):
        base, deep = hexed(base), hexed(deep); glow = np.clip(base*1.35+.08, 0, 1) if light is None else hexed(light)
        def make(seed):
            def paint(t):
                a, th = t.get('along'), t.get('angle'); s = np.sin(th); c = np.broadcast_to(deep if dark else base, t.P.shape); wave = .12*np.sin(a*7+seed)
                for off, w in (((-.38, .04), (.24, .05)) if seed % 2 else ((-.1, .045), (.5, .035))): c = ink.over(c, INK, ink.cover(np.abs(s-off-wave*(1+off))-w*np.sin(np.pi*np.clip((a-.06)/.86, 0, 1)), .035))
                c = ink.over(c, INK if dark else deep, ink.cover(-(s-.62-wave), .05)*.85); c = ink.over(c, deep*.9, ink.cover(-(a-.86+.05*np.cos(s*9)), .02)*.8)
                if not dark: c = ink.over(c, glow, ink.cover(np.abs(s+.12-wave)-.05, .03)*ink.cover(np.abs(a-.3)-.035, .012))
                return ink.over(c, INK, ink.cover(-(np.abs(s)-.93), .05)*.8)
            return paint
        return make
    def combed(self, base, deep, n=26, wave=.5, top=None):
        """Pen strokes running from the crown to the hairline, for caps of hair, fur and beards."""
        base, deep = hexed(base), hexed(deep)
        def paint(t):
            a = t.get('angle')/(2*np.pi)*n+wave*np.sin(t.v*5+t.get('angle')*3); i = np.floor(a+.5); h = np.modf(np.abs(np.sin(i*12.99+3.1)*43758.5))[0]; run = np.clip(1.2-np.abs(t.v-.35-h*.45)/(.22+.25*h), 0, 1)
            c = ink.over(np.broadcast_to(base, t.P.shape), deep, ink.cover(np.abs(a-i)-.2*run, .08)*(run > .02)); c = ink.over(c, np.clip(base*1.35+.06, 0, 1), ink.cover(np.abs(a-i-.32)-.07*run, .06)*(h > .6)*(t.v < .5))
            return ink.over(c, INK, ink.cover(np.abs(a-i+.18)-.05*run, .05)*(h < .55))
        return paint
    def lock(self, pts, widths, paint, bones='face', flat=.42, up=(0, .25, 1), seg=8, name='lock', section='face', n=None):
        """A tapering lock through (x from the face's middle, row, side column)."""
        i = len(self.grids); P = [self.at(*p) for p in pts]; w = list(widths)+[.3]*(len(pts)-len(widths))
        return self.add(tube(f'{name} {i}', P, np.asarray(w, 'f')*self.k, seg, flat=flat, up=up, n=n or max(7, 4*len(pts)), section=section, bones=bones, paint=paint(i) if paint.__code__.co_varnames[0] == 'seed' else paint, crease=75, density=1.1))
    def fur(self, name, ring, way, length, width, n, bones, paint, section='body', rows=1, jitter=.35, droop=.25, seg=5):
        """Tufts along a curve of (x, row, side column). `way` is (out, down): how much they stand off the middle and how much they hang."""
        p = curve([self.at(*q) for q in ring], 400); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); mid = p.mean(0); k = self.k; r = np.random.default_rng(len(self.grids)+7)
        for row in range(rows):
            for i in range(n):
                s = d[-1]*((i+.5+.5*(row % 2))/n % 1); c = np.array([np.interp(s, d, p[:, j]) for j in range(3)]); o = c-mid; o[1] = 0; o = unit(o); w = np.asarray(way(i/n, row) if callable(way) else way, 'f')
                dirn = unit(o*w[0]+np.array([0, -w[1], 0])+r.normal(0, jitter*.35, 3)); L = length*k*(1+r.uniform(-jitter, jitter)); c = c+np.array([0, -row*length*.45*k, 0])
                pts = [c-dirn*L*.15, c+dirn*L*.5, c+dirn*L+np.array([0, -droop*L, 0])]
                self.add(tube(f'{name} {row} {i}', pts, np.array([width*.9, width, .3])*k, seg, flat=.55, up=o, n=5, section=section, bones=bones, paint=paint(i) if paint.__code__.co_varnames[0] == 'seed' else paint, crease=75, density=.8))

def nose(top, tip, base, out, half=5., bridge=2.6):
    """A forward bump on the face: rows of its bridge, tip and base, and how far it stands out."""
    def bump(x, y): return np.interp(y, [top, top+(tip-top)*.45, tip-1, tip+(base-tip)*.35, base], [0, out*.42, out, out*.8, 0])*np.exp(-(x/np.interp(y, [top, tip, base], [bridge, half, half*1.2]))**2)
    return bump
def bulge(x0, y0, w, h, out, mirror=False):
    """A round swelling: cheeks, brows, lips, eye sockets."""
    def bump(x, y): u = np.abs(x) if mirror else x; return out*np.exp(-((u-x0)/w)**2-((y-y0)/h)**2)
    return bump
