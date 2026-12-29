"""Hair and hats, grown off a person's own skull. Directions from the middle of the head: th from the crown down (0 to pi),
ph round it (0 in front, positive to their left). Thickness in millimetres."""
import numpy as np
from mathutils import Vector
from body import loft
from fit import ln, shade
from frame import lay, lin
from kit import cap, ell, ramp, si, spline, ss, su, tube

TH, PH = np.linspace(0, np.pi, 91), np.linspace(-np.pi, np.pi, 181)
# where the hair starts: (round from the front, down from the crown)
LINES = {'man': [(0, 1.02), (.35, 1.02), (.62, 1.08), (.86, 1.34), (1.05, 1.55), (1.22, 2.02), (1.40, 2.06), (1.55, 1.78), (1.85, 1.90), (2.10, 2.30), (2.45, 2.52), (3.15, 2.58)], 'back': [(0, .86), (.35, .82), (.62, .80), (.86, 1.22), (1.05, 1.50), (1.22, 1.98), (1.40, 2.02), (1.55, 1.78), (1.85, 1.90), (2.10, 2.30), (2.45, 2.52), (3.15, 2.58)],
         'woman': [(0, 1.08), (.40, 1.10), (.72, 1.24), (.95, 1.55), (1.20, 1.95), (1.40, 2.04), (1.55, 1.90), (1.80, 1.98), (2.05, 2.36), (2.40, 2.56), (3.15, 2.62)], 'ring': [(0, .1), (1.0, .2), (1.18, 1.40), (1.30, 1.98), (1.42, 2.02), (1.55, 1.78), (1.85, 1.90), (2.10, 2.30), (2.45, 2.52), (3.15, 2.58)]}
way = lambda th, ph: np.stack([np.sin(ph)*np.sin(th), np.cos(ph)*np.sin(th), np.cos(th)], -1)


class Scalp:
    """The skull of one head, seen from its middle."""
    def __init__(s, head):
        s.head, s.b = head, head.fig; k = head.k; ex, ez = head.m[0], head.m[1]; s.k = k; s.eye = np.array([k*ex, head.fore+k*2, head.top+k*ez]); s.c = np.array([0, head.fore-k*68, s.eye[2]+36*k]); s.rng = np.random.default_rng(s.b.seed+7); t = head.tree(); G = np.zeros((91, 181))
        for i, a in enumerate(TH):
            for j, q in enumerate(way(np.full(181, a), PH)): h = t.ray_cast(Vector(s.c), Vector(q))[0]; G[i, j] = (h-Vector(s.c)).length if h else 118*k
        M = G.copy()
        for di in range(-3, 4):
            for dj in range(-6, 7): M = np.minimum(M, np.roll(G, (di, dj), (0, 1)))
        ear = np.exp(-((np.abs(PH)[None]-1.72)/.34)**4-((TH[:, None]-2.05)/.42)**4); s.G = G*(1-ear)+M*ear
        s.hair_meshes = []
    def press(s, edge, lift):
        """Ease the finished hair under a brim or band, including flyaway tips.
        edge measures signed distance from the fabric in mm (negative inside).
        Compress the outer layers progressively so the locks retain their relief."""
        units = np.array([1000., -1000., 1000.])
        for mesh in s.hair_meshes:
            xyz = np.empty(len(mesh.vertices)*3, 'f4')
            mesh.vertices.foreach_get('co', xyz)
            p = xyz.reshape(-1, 3)*units
            r, th, ph = s.around(p.T)
            gap = edge(th, ph)
            room = np.maximum(lift-1.5, 1.5)
            depth = np.maximum(r-s.skull(th, ph)-room*.62, 0)
            squeeze = depth-room*.38*np.tanh(depth/(room*.38))
            p -= (p-s.c)*(squeeze*ramp(gap, 21, 1)/r)[:, None]
            mesh.vertices.foreach_set('co', (p/units).astype('f4').ravel())
            mesh.update()
    def skull(s, th, ph):
        i = np.clip(np.asarray(th)/np.pi*90, 0, 89.999); j = np.clip((np.asarray(ph)+np.pi)/(2*np.pi)*180, 0, 179.999); a, b = i.astype(int), j.astype(int); u, v = i-a, j-b; G = s.G; return (G[a, b]*(1-v)+G[a, b+1]*v)*(1-u)+(G[a+1, b]*(1-v)+G[a+1, b+1]*v)*u
    def around(s, P): x, f, z = (P[i]-s.c[i] for i in range(3)); r = np.sqrt(x*x+f*f+z*z)+1e-6; return r, np.arccos(np.clip(z/r, -1, 1)), np.arctan2(x, f)
    def at(s, th, ph, up=0.): return s.c+way(th, ph)*(s.skull(th, ph)+up)[..., None]
    def ear(s): return np.array([79*s.k, s.eye[1]-98*s.k, s.eye[2]-14*s.k])


class Hair:
    """A head of hair: a combed mass with an edge, and locks lying in it.
    top/side/nape: thickness there; comb: 'back', 'side', 'front', 'down' or 'curl'; locks: how many, long, wide, wave."""
    def __init__(s, scalp, col='1A100C', line='man', top=26, side=10, nape=6, comb='back', part=1, locks=(140, 60, 8, 3), soft=.22, hang=None, edge=1., fringe=None, rough=1.1, sheen=.42, recede=0., hat=0., flare=0., over=0.):
        s.s, s.line, s.top, s.side, s.nape, s.comb, s.part, s.soft, s.rough, s.sheen, s.recede = scalp, np.array(LINES[line]).copy(), top, side, nape, comb, part, soft, rough, sheen, recede; s.col = lin(col); s.locks, s.hang, s.fringe = locks, hang, fringe
        s.dark = s.col*.39; s.light = s.col*1.48+.005; s.shine = s.col*1.22+np.array([.16, .138, .122])*(.19+.81*np.clip(s.col.mean()*4, 0, 1)); s.line[:, 1] *= edge; s.line[:4, 1] -= recede; s.rng = scalp.rng; s.hat, s.flare, s.over = hat, flare, over
    def rim(s, th, ph): return np.interp(np.abs(ph), *s.line.T)-th
    def depth(s, th, ph):
        a = np.abs(ph); e = s.rim(th, ph); high = ramp(th, 1.30, .72); back = ramp(a, 1.7, 2.3); t = s.top*high+(s.side*(1-back)+(s.side*.7+s.nape*.3)*back)*(1-high); t = t*(1-ramp(th, 1.6, 2.4)*back)+s.nape*ramp(th, 1.6, 2.4)*back
        if s.comb == 'side': t = t+s.top*.35*high*ramp(np.sin(ph)*s.part, .5, -.7)-s.top*.35*high*np.exp(-((np.sin(ph)*np.sin(th)*s.part-.42)/.05)**2)
        if s.comb == 'up': t = t+s.top*.5*ramp(np.cos(ph)*np.sin(th), .1, .8)*high
        if s.hat: t = np.minimum(t, -3+66*ramp(th, s.hl(ph)-.05, s.hl(ph)+.45))          # pressed flat under a hat
        return -5-12*ramp(e, -.03, -.16)+(5+t)*ramp(e, -.02, s.soft)**.75
    def flow(s, th, ph):
        """The way it is combed, along the head: (down from the crown, round)."""
        if s.comb == 'back': d = np.array([0, -1., -.15])
        elif s.comb == 'side': d = np.array([-s.part*1., .15, -.35])
        elif s.comb == 'front': d = np.array([.15*s.part, 1., -.3])
        elif s.comb == 'up': d = np.array([.2*s.part, -.7, .7])
        else: return None
        return d
    def strands(s, th, ph):
        """Fine lines, along the way it is combed; where it is cropped they run down and back."""
        close = 1-ramp(th, 1.30, .85) if s.side < 9 else 0.; a = np.abs(ph); crop = .55*np.sin((a+.5*th)*58+2*np.sin(a*9+th*7))*ramp(np.sin(th*31+a*17+1.5*np.sin(a*23)), -.7, .4); return s.combed(th, ph)*(1-close)+crop*close
    def combed(s, th, ph):
        if s.comb in ('back', 'up'): u = np.sin(ph)*np.sin(th); return np.sin(u*44+2.2*np.sin(th*3+ph)+1.2*np.sin(u*13))
        if s.comb == 'side': u = np.cos(ph)*np.sin(th); return np.sin(u*42+2*np.sin(ph*2+th)+1.2*np.sin(u*17))
        return np.sin(ph*30+2.6*np.sin(th*4.1)+1.4*np.sin(ph*5+th*3))*ramp(th, .15, .5)
    def outer(s, th, ph): return s.s.skull(th, ph)+s.depth(th, ph)
    def mass(s, P):
        r, th, ph = s.s.around(P); d = s.depth(th, ph); m = (r-s.s.skull(th, ph)-d-s.rough*s.strands(th, ph)*(d > 0)*np.clip(s.top/14, .15, 1))*.8
        if s.hang: m = su(m, s.curtain(P), 14)
        return m
    def curtain(s, P):
        """Hair that hangs past the ears: (how low in mm under the eyes, thickness, how far round it is open in front, flick)."""
        low, thick, gap, flick = s.hang; c, k = s.s.c, s.s.k; x, f, z = P[0], P[1]-c[1]+4*k, P[2]; e = s.s.eye[2]; t = np.clip((e+40*k-z)/(low+40*k), 0, 1.2); ph = np.arctan2(x, f); q = np.hypot(x/(88*k), f/(98*k)); out = 1+.09*np.sin(np.pi*np.clip(t, 0, 1))-flick*ramp(t, .72, 1.06)
        behind = ramp(np.abs(ph), 1.7, 2.6)*ramp(z, s.s.b.real(1560), s.s.b.real(1500)); d = np.abs((q-out)*90*k+thick*.2)-thick*.55*(1-.25*ramp(t, .7, 1)); wave = 1.3*np.sin(ph*23+1.5*np.sin(z*.05+ph*3))+1.6*np.sin(ph*9+z*.03)+.8*np.sin(ph*41+2*np.sin(z*.04)); d = d-wave*.5
        if low > 170: g = s.s.b.body(P)-14-s.hang_ease(z); d = np.minimum(d, 99); d = np.where(z < s.s.b.real(1500), si(np.abs(g)-thick*.5-wave*.4, (np.abs(x)-92*k+25*t)*.9, 14), d)
        open_ = (gap+.12*np.sin(t*3)-np.abs(ph))*80*k; lowest = e-low*k+(9+6*np.sin(ph*9+1.)+3*np.sin(ph*21))*np.clip(low/90, 0, 1); return si(si(d, np.maximum(lowest-z, z-e-34*k), 10), open_, 12)*.8
    def hang_ease(s, z): return 4.
    def paint(s, P, n):
        r, th, ph = s.s.around(P); g = s.strands(th, ph) if not s.hang else np.where(P[2] < s.s.eye[2], np.sin(ph*47+3*np.sin(ph*11)+1.5*np.sin(P[2]*.05+ph*3)), s.strands(th, ph)); w = .35+.65*ramp(g, -.2, .8)[:, None]; c = s.dark*(1-w)+s.col*w; hi = np.exp(-((n[:, 2]-.55)/.22)**2)*ramp(g, .3, 1.); lay(c, s.shine, .32*hi)
        if s.side < 6 and not s.hang: lay(c, s.s.head.tone[0], .10*ramp(s.depth(th, ph), 5.5, 3))
        if s.top < 9: e = s.rim(th, ph); skin = s.s.head.tone[0]; lay(c, skin, .55*ramp(e, .16, 0)*ramp(s.top, 9, 3))
        # Broken edges on cropped cuts, deeper shadow at the part and nape.
        rim = s.rim(th, ph)
        if not s.hang:
            fade = ramp(rim, .14, 0)*(.65+.35*np.sin(63*ph+9*th))
            lay(c, s.s.head.tone[0], (.06 if s.side >= 8 else .20)*fade)
        if s.comb == 'side':
            part = np.sin(ph)*np.sin(th)*s.part-.42
            c *= (1-.34*np.exp(-(part/.07)**2)*ramp(th, 1.25, .7))[:, None]
        return c*(.83+.17*ramp(th, 2.54, 1.6))[:, None]
    def lock(s, path, wide, lit, sharp=.62, lift=2.5):
        """One lock along points: broad, ridged, pointed at both ends, a streak of light where it bulges."""
        C = s.s; r, th, ph = C.around(np.asarray(path).T); n = len(r); p = C.c+way(th, ph)*np.maximum(r, C.skull(th, ph)+lift)[:, None]; t = np.linspace(0, 1, n); up = p-C.c; up /= np.linalg.norm(up, axis=1, keepdims=True); high = ramp(np.linalg.norm(p-C.c, axis=1)-s.outer(*C.around(p.T)[1:]), -3, 6)
        c = s.dark+(s.col*.6+s.light*.4-s.dark)*(ramp(t, 0, .2)*(.45+.55*high))[:, None]; w = (lit*high*np.exp(-((t-.45)/.28)**2))[:, None]*.5; colour = c*(1-w)+s.shine*w
        colour *= (.74+.32*lit+.11*ramp(t, .5, .96))[:, None]
        return p, wide*np.sin(np.pi*(t*.95+.045))**sharp*(1-.46*t), colour, up
    def laid(s):
        """Locks spread evenly over the head, each running the way it is combed."""
        n, long, wide, wave = s.locks; C, R, L = s.s, s.rng, []; d0 = s.flow(0, 0)
        for i in range(int(n*1.6)):
            th = np.arccos(1-2*(i+.5)/(n*1.6)*.92); ph = (i*2.399963+np.pi) % (2*np.pi)-np.pi; deep = float(s.depth(th, ph)); room = float(s.rim(th, ph))
            if deep < 5 or room < .10 or (s.hat and th < s.hl(ph)+.25): continue
            m = 22; q = []; a, b = th, ph; step = long*R.uniform(.75, 1.2)/m; k = R.uniform(0, 6.28); bend = R.normal(0, .22)
            for j in range(m):
                e = way(a, b); q.append(C.c+e*(s.outer(a, b)-1)); d = d0 if d0 is not None else np.array([e[0], e[1], -1.])*(1 if s.comb != 'curl' else 1); d = d-e*(d@e); side = np.cross(e, d); d = d/(np.linalg.norm(d)+1e-6)+side*(bend+.12*wave*np.cos(k+j*.55)); d /= np.linalg.norm(d)+1e-6; v = e+d*step/float(s.outer(a, b)); v /= np.linalg.norm(v); a, b = np.arccos(v[2]), np.arctan2(v[0], v[1])
                if s.rim(a, b) < .015-s.over*(1-.8*ramp(abs(b), 1.7, 2.3)) and not s.hang: break
            if len(q) < 9: continue
            q = np.array(q); u = np.linspace(0, 1, len(q)); e = q-C.c; q = q+e/np.linalg.norm(e, axis=1, keepdims=True)*(s.flare*R.uniform(.4, 1.2)*u**2)[:, None]; L.append(s.lock(q, wide*R.uniform(.75, 1.2)*np.clip(deep/10, .45, 1), R.uniform(.2, .9)))
        return L
    def drawn(s, th0, ph0, n=62, wide=10.5, loose=True):
        """Long strands combed from the hairline to where the hair is tied."""
        C, R, L = s.s, s.rng, []; goal = way(np.array(th0), np.array(ph0)); t = np.linspace(0, 1, 26)
        for ring, share in ((.05, 1.), (.34, .7), (.66, .45)):
            m = int(n*share)
            for i in range(m):
                ph = -np.pi+2*np.pi*(i+.5+R.uniform(-.2, .2))/m; th = float(np.interp(abs(ph), *s.line.T))-ring; e = way(np.array(th), np.array(ph)); w = np.arccos(np.clip(e@goal, -1, 1))
                if w < .30 or (s.hat and th < s.hl(ph)+.05): continue
                q = (np.sin((1-t)*w)[:, None]*e+np.sin(t*w)[:, None]*goal)/np.sin(w)+np.cross(goal, e)*(R.normal(0, .035)*np.sin(t*np.pi))[:, None]; q /= np.linalg.norm(q, axis=1, keepdims=True); a, b = np.arccos(q[:, 2]), np.arctan2(q[:, 0], q[:, 1]); d = np.maximum(s.depth(a, b), 1.5)
                L.append(s.lock(C.c+q*(C.skull(a, b)+d+.4+R.uniform(0, 1.6)-4*ramp(t, .12, 0))[:, None], wide*R.uniform(.75, 1.25)*(1-.35*t), R.uniform(.15, .75), .40, 1.5))
        if loose and s.top > 0 and not s.hat:                               # a strand or two left out at the temples
            k = C.k
            for sg in ((1, -1) if R.uniform() < .55 else (1,)):
                a0 = C.at(np.array(1.20), np.array(.74*sg), 4); low = R.uniform(24, 62)*k; z = np.array([0., 14, 44, 44+low])*k; q = spline(np.array([a0, a0+[7*sg, 1, -z[1]], a0+[11*sg, -6, -z[2]], a0+[(7+R.uniform(-3, 3))*sg, -10, -z[3]]]), 26); up = np.tile(np.array([sg*.75, .66, 0.]), (26, 1)); c = np.tile(s.col, (26, 1)); L.append((q, 6.5*np.sin(np.pi*np.clip(t*.93+.05, 0, 1))**.6*(1-.3*t), c, up))
        return L
    def hl(s, ph): return s.hat+.36*ramp(np.abs(ph), 1.0, 2.6)              # the edge of a hat sits lower behind
    def falls(s, n=46, wave=3., wide=1., full=.10):
        """The locks of hanging hair, side by side round the head."""
        wave = wave/8; low, thick, gap, flick = s.hang; C, k, R, L = s.s, s.s.k, s.rng, []
        for i in range(n):
            ph = gap+.02+(2*np.pi-2*gap-.04)*(i+.5)/n+R.normal(0, .03); ph = (ph+np.pi) % (2*np.pi)-np.pi; t = np.linspace(0, 1, 24); top = 30*k; z = C.eye[2]+top-(low+top/k+R.uniform(-8, 8))*k*t; g = np.clip((C.eye[2]+40*k-z)/(low+40*k), 0, 1.2); out = 1+full*np.sin(np.pi*np.clip(g, 0, 1))-flick*ramp(g, .72, 1.06)+.045*wave*np.sin(g*8.5+1.2*np.sin(ph*2)+R.uniform(-.5, .5)); off = (thick*.36+1.5)/90/k; a = ph+(.05+.07*wave)*np.sin(t*(4+2*wave)+1.3*np.sin(ph*3)+R.uniform(-.7, .7))+(gap*.06 if ph > 0 else -gap*.06)*np.sin(t*3)
            q = np.stack([np.sin(a)*88*k*(out+off), C.c[1]-4*k+np.cos(a)*98*k*(out+off), z], 1); u = np.linspace(.18, 1.22, 12); hub = np.array([s.part*24*k*(s.comb == 'side'), 0, 0])
            if s.hat: u = np.linspace(min(s.hl(ph)+.1, 1.24), 1.3, 5)
            head = np.stack([C.c+way(np.array(v), np.array(ph))*(s.outer(v, ph)+1.5) for v in u]); head = head+hub*(1-ramp(u, .2, 1.1))[:, None]
            # Round the transition into the hanging lengths at the temple.
            head[-2] = .72*head[-2]+.28*q[0]
            head[-1] = .42*head[-1]+.58*q[0]
            q = spline(np.vstack([head, q[1::3], q[-1]]), 40)
            # Keep flowing locks outside the nape where the skull is wider
            # than the ellipse used to lay out the hanging section.
            rad, theta, phi = C.around(q.T)
            excess = s.outer(theta, phi)+1.5-rad
            lift = .5*(excess+np.hypot(excess, 3))*ramp(theta, 2.1, 1.85)
            q += (q-C.c)*(lift/rad)[:, None]
            t = np.linspace(0, 1, 40); a = np.arctan2(q[:, 0], q[:, 1]-C.c[1]+4*k); up = np.stack([np.sin(a), np.cos(a), a*0], 1); lit = R.uniform(.2, .8); c = s.dark+(s.col*.65+s.light*.35-s.dark)*(.55+.45*R.uniform())*np.ones((40, 1)); w = (lit*(np.exp(-((t-.34)/.09)**2)+.7*np.exp(-((t-.72)/.1)**2)))[:, None]*.6; ph0 = R.uniform(0, 6.28); q = q+(np.cross(up, [0, 0, 1.])*np.sin(t*12+ph0)[:, None]+up*(.7*np.cos(t*12+ph0)+.5)[:, None])*(wave*ramp(t, .1, .5))[:, None]; colour = c*(1-w)+s.shine*w
            colour *= ((.62+.53*lit)*(.65+.35*ramp(t, .04, .28))+.12*ramp(t, .65, 1))[:, None]
            width = wide*R.uniform(8, 12)*k*46/n*np.sin(np.pi*(t*.86+.137))**.52
            L.append((q, width*(.55+.45*ramp(t, 0, .4)), colour, up))
        return L
    def spikes(s, spots, long, wide, lean=(0, 0, 0), curve=.25):
        """Tufts standing off the head at (th, ph) places."""
        L = []; C, R = s.s, s.rng
        for th, ph in spots:
            e = way(th, ph); p0 = C.c+e*(float(C.skull(th, ph))+max(float(s.depth(th, ph))*.35, 1)); d = e+np.array(lean)+R.normal(0, .10, 3); d /= np.linalg.norm(d); bend = np.cross(d, R.normal(size=3))*curve; t = np.linspace(0, 1, 14)[:, None]; g = long*R.uniform(.75, 1.2); q = p0+d*g*t+bend*g*t**2; tt = t[:, 0]
            c = s.dark+(s.col*.5+s.light*.5-s.dark)*ramp(tt, 0, .6)[:, None]; w = (.45*np.exp(-((tt-.62)/.2)**2))[:, None]; L.append((q, wide*R.uniform(.8, 1.15)*(1-tt)**.75+.35, c*(1-w)+s.shine*w, np.tile(e, (14, 1))))
        return L
    def curls(s, n, wide=6.4, wave=8., long=54, turns=1.5, low=2.3, keep=lambda th, ph: True):
        """Corkscrew locks all over, running along the head, half sunk: large for loose curls, small for tight ones."""
        L = []; C, R = s.s, s.rng
        for i in range(n):
            th = np.arccos(1-2*(i+.5)/n*.94); ph = (i*2.399963+np.pi) % (2*np.pi)-np.pi
            if float(s.depth(th, ph)) < 4 or th > low or s.hat and th < s.hl(ph)+.3 or float(s.rim(th, ph)) < .04 or not keep(th, ph): continue
            m = max(16, int(turns*14)); t = np.linspace(0, 1, m); a, b = th, ph; q = []; g = long*R.uniform(.8, 1.2)/m; aim = R.normal(0, .6)+(-.5 if ph < 0 else .5)*np.exp(-(th/.5)**2)
            for _ in t: d = way(a, b); r = max(float(s.outer(a, b)), float(C.skull(a, b))+3); q.append(C.c+d*r); a = min(a+np.cos(aim)*g/r, 2.6 if abs(b) < 1.7 else min(2.6, float(np.interp(abs(b), *s.line.T))+.12+.012*max(s.nape-10, 0))); b += np.sin(aim)*g/(r*max(np.sin(a), .3)); b = (b+np.pi) % (2*np.pi)-np.pi
            q = np.array(q); up = q-C.c; up /= np.linalg.norm(up, axis=1, keepdims=True); e = np.gradient(q, axis=0); e /= np.linalg.norm(e, axis=1, keepdims=True); side = np.cross(up, e); k = R.uniform(0, 6.28)+t*turns*2*np.pi*R.choice([-1, 1]); w = wave*R.uniform(.8, 1.2)*ramp(t, -.25, .3); L.append(s.lock(q+side*(np.cos(k)*w)[:, None]+up*(np.sin(k)*w*.75+w*.18-2)[:, None], wide*R.uniform(.8, 1.2), R.uniform(.2, .9)))
        return L
    def add(s, name, L, sides=8, flat=.48, ridge=.14, tris=5000):
        if not L: return L
        ob = s.s.b.rope(name, L, s.col, s.sheen, 0., 'head', tris, 1.25, sides=sides, flat=flat, ridge=ridge)
        s.s.hair_meshes.append(ob.data)
        return ob
    def make(s, extra=(), tris=5200, lay_locks=True):
        C = s.s; b, c, k = C.b, C.c, C.k; reach = s.top*1.6+16; low = c[2]-96*k if not s.hang else C.eye[2]-(s.hang[0]+14)*k; r = 104*k+reach; ob = b.add('Hair', s.mass, (-r, c[1]-r-14*(s.hang is not None), low), (r, c[1]+r, c[2]+122*k+reach), 2., s.paint, s.sheen, 0., 'hair' if s.hang and s.hang[0] > 130 else 'head', tris, 1.3)
        C.hair_meshes.append(ob.data)
        L = (s.laid() if lay_locks and s.locks and not s.hang else [])+(s.falls(56) if s.hang and s.hang[0] < 170 and lay_locks else [])+list(extra); s.add('Hair locks', L, 10 if len(L) < 260 else 8, tris=min(9000, 60*len(L)+400)); return s


def tail(hair, at, points, wide, name='Tail', strands=9, wave=6, tie='B0342E', curl=9.):
    """A ponytail or loose lengths: from `at` through offsets, as a bundle of locks."""
    C = hair.s; R = hair.rng; base = spline(np.array(at)+np.array(points, float)*C.k, 40); t = np.linspace(0, 1, 40); L = []
    for i in range(strands):
        a, r = i*2.4, wide*np.sqrt((i+.4)/strands); g = np.sin(np.pi*np.clip(t*.8+.12, 0, 1)); off = np.stack([np.cos(a)*r+0*t, np.sin(a)*r+0*t, 0*t], 1)*g[:, None]; k = R.uniform(0, 6.28); w = np.stack([np.sin(t*curl+k), np.cos(t*curl+k), .4*np.sin(t*curl+k)], 1)*wave*ramp(t, .02, .4)[:, None]
        c = hair.dark+(hair.col*.55+hair.light*.45-hair.dark)*(.5+.5*np.sin(t*curl+k+1))[:, None]; L.append((base+off+w, wide*1.75/np.sqrt(strands)*R.uniform(.8, 1.15)*np.sin(np.pi*np.clip(t*.86+.12, 0, 1))**.6, c))
    C.b.rope(name, L, hair.col, hair.sheen, 0., 'head', 2600, 1.1, sides=10, ridge=.1)
    if tie: p = base[2]; C.b.add(name+' tie', lambda P: ell(P, p, (wide*.75, wide*.75, wide*.6)), p-wide*1.1, p+wide*1.1, 1.6, tie, .3, 0., 'head', 120, 1.)


def bun(hair, at, size=36, turns=2.6, name='Bun'):
    """Hair wound into a knot at the back of the head."""
    C = hair.s; R = hair.rng; at = np.array(at); out = at-C.c; out /= np.linalg.norm(out); u = np.cross(out, [0, 0, 1.]); u /= np.linalg.norm(u); v = np.cross(u, out); mid = at+out*size*.45; L = []; n = 60; t = np.linspace(0, 1, n)
    for i in range(16):
        k = i*2.4; a = k+t*2*np.pi*turns*.42; tilt = R.uniform(-.2, 1.0); rad = size*(np.cos(tilt)+0*t); q = mid+u*(np.cos(a)*rad)[:, None]+v*(np.sin(a)*rad)[:, None]+out*(size*.75*np.sin(tilt)+3*np.sin(a*2+k))[:, None]; e = q-mid; e /= np.linalg.norm(e, axis=1, keepdims=True)
        c = hair.dark+(hair.col*.6+hair.light*.4-hair.dark)*(.55+.45*np.sin(a*1.5+k))[:, None]; L.append((q, size*.24*np.sin(np.pi*np.clip(t*.86+.07, 0, 1))**.5, c, e))
    C.b.rope(name+' locks', L, hair.col, hair.sheen, 0., 'head', 2400, 1.1, sides=8, flat=.6, ridge=.1); s = size*1.05; C.b.add(name, lambda P: np.linalg.norm(np.stack([P[j]-mid[j] for j in range(3)]), axis=0)-size*.97, mid-s-3, mid+s+3, 2., hair.dark*.8+hair.col*.2, hair.sheen, 0., 'head', 300, 1.)


def braid(hair, at, points, wide=17, turns=9, name='Braid', tie='3A3438'):
    """A plait: three strands going over and under."""
    C = hair.s; n = 110; base = spline(np.array(at)+np.array(points, float)*C.k, n); t = np.linspace(0, 1, n); e = np.gradient(base, axis=0); e /= np.linalg.norm(e, axis=1, keepdims=True); u = np.cross(e, [0, 1., 0]); u /= np.linalg.norm(u, axis=1, keepdims=True)+1e-6; v = np.cross(e, u); g = wide*(1-.45*t); L = []
    for i in range(3): p = t*turns*2*np.pi+i*2*np.pi/3; q = base+u*(np.sin(p)*g*.62)[:, None]+v*(np.sin(2*p)*g*.34)[:, None]; c = hair.dark+(hair.col*.6+hair.light*.4-hair.dark)*(.5+.5*np.sin(2*p+1))[:, None]; L.append((q, g*.52*ramp(t, -.1, .04)*(1-ramp(t, .93, 1.02)*.6), c))
    C.b.rope(name, L, hair.col, hair.sheen, 0., 'hair', 2800, 1.1, sides=9, ridge=.08); p = base[-5]; C.b.add(name+' tie', lambda P: ell(P, p, (wide*.5, wide*.5, wide*.45)), p-wide*.7, p+wide*.7, 1.5, tie, .3, 0., 'head', 100, 1.)


# ---- hats
def crown(C, lift, thl, high=0., name='Cap', col='B8322E', gloss=.22, pattern=None, squash=0., tris=2200, seams=True):
    """A cloth cap close to the head, down to thl(ph)."""
    c0 = lin(col); dark, light = shade(col); b = C.b; r0 = 104*C.k+lift+12
    C.press(lambda th, ph: (th-thl(ph))*96*C.k, lift)
    def shell(P): r, th, ph = C.around(P); up = high*ramp(th, 1.25, .1); return (r-C.skull(th, ph)-lift-up)*.85, th, ph
    def fn(P): d, th, ph = shell(P); return si(np.maximum(d, -9-d), (th-thl(ph))*96*C.k, 3)
    def paint(P, n):
        d, th, ph = shell(P); c = np.tile(c0, (len(d), 1)); pattern and pattern(c, th, ph); lay(c, light, .30*ramp(n[:, 2], .5, 1)); lay(c, dark, .7*ramp(d, -3.5, -5.5))
        if seams: lay(c, dark*.6, .75*ln(((ph/np.pi*3+.5) % 1-.5)*np.sin(th)*92, 1.2)*(th > .06)); lay(c, dark*.6, .7*ln((th-thl(ph)+.13)*96, 1.2))
        return c
    b.add(name, fn, (-r0, C.c[1]-r0-8, C.c[2]-60*C.k), (r0, C.c[1]+r0, C.c[2]+118*C.k+lift+high+8), 2., paint, gloss, 0., 'head', tris, 1.3); return shell


def visor(C, z, col, long=74, wide=68, back=False, drop=.0032, dip=18, name='Peak', gloss=.25, lift=12, thick=4, under=None):
    """The peak of a cap: a curved tongue out of its edge."""
    k = C.k; f0 = (C.c[1]+C.skull(np.array(1.2), np.array(0.))*np.sin(1.2)) if not back else C.c[1]-C.skull(np.array(1.75), np.array(3.1)); s = -1 if back else 1; c0 = lin(col); u0 = lin(under) if under else c0*.6
    def fn(P): x, f, g = P[0], (P[1]-f0)*s, P[2]-z; o = np.sqrt((x/(wide*k))**2+(np.maximum(f+14, 0)/((long+14)*k))**2+1e-6); top = g+drop*x*x+dip*np.clip(f/long, 0, 1.3)**2; return si(np.maximum((o-1)*wide*.8, -26-f), np.abs(top)-thick/2, 2)
    C.b.add(name, fn, (-wide*k-6, min(f0-34*s, f0+(long*k+8)*s), z-drop*wide**2*1.1-dip*1.8-9), (wide*k+6, max(f0-34*s, f0+(long*k+8)*s), z+9), 1.6, lambda P, n: np.where((n[:, 2] > -.2)[:, None], c0, u0), gloss, 0., 'head', 460, 1.3)


def baseball(C, col='B8322E', peak=None, back=False, logo=None, high=16, lift=14):
    edge = (lambda ph: np.interp(np.abs(ph), (0, .8, 1.5, 2.2, 3.15), (1.13, 1.22, 1.50, 1.78, 1.86))) if not back else (lambda ph: np.interp(np.abs(ph), (0, .8, 1.5, 2.2, 3.15), (1.06, 1.16, 1.50, 1.72, 1.76)))
    def mark(c, th, ph):
        if logo and not back: r = np.hypot((ph)*86, (th-.78)*96); lay(c, lin(logo), ramp(r, 20, 19)); lay(c, lin(col)*.5, .9*ln(r-13, 2))
    crown(C, lift, edge, high, 'Cap', col, pattern=mark); th = 1.10 if not back else 1.74; r = C.skull(np.array(th), np.array(0. if not back else 3.1))+lift; z = C.c[2]+r*np.cos(th)+(3 if not back else 2); visor(C, z, peak or col, back=back, dip=18 if not back else 8)
    p = C.at(np.array(0.), np.array(0.), lift+high); C.b.add('Cap button', lambda P: ell(P, p, (7, 7, 4)), p-[9, 9, 6], p+[9, 9, 6], 1.3, col, .3, 0., 'head', 60, 1.)


def beanie(C, col='4A5A78', high=26, lift=11, cuff=True, bobble=None):
    crown(C, lift, lambda ph: np.interp(np.abs(ph), (0, 1.5, 3.15), (1.12, 1.52, 1.86)), high, 'Beanie', col, .15, lambda c, th, ph: lay(c, lin(col)*.45, .5*ramp(np.sin(ph*44), .2, .95)), tris=2400, seams=False)
    if cuff: band(C, 1.0, col, 12, lift+5, name='Beanie cuff', ribs=44)
    if bobble: p = C.at(np.array(0.), np.array(0.), lift+high+16); C.b.add('Bobble', lambda P: ell(P, p, (22, 22, 20))-2*np.sin(P[0]*.5)*np.sin(P[1]*.5)*np.sin(P[2]*.5), p-30, p+30, 1.8, bobble, .15, 0., 'head', 300, 1.)


def band(C, th0, col, half=11, lift=8, name='Band', ribs=0, slope=.28, thick=4., gloss=.2):
    """Something tied or worn round the head."""
    c0 = lin(col); mid = lambda ph: th0+slope*(1-np.cos(ph)); r0 = 106*C.k+lift+10
    C.press(lambda th, ph: np.abs(th-mid(ph))*95*C.k-half, lift)
    def fn(P): r, th, ph = C.around(P); return si(np.abs(r-C.skull(th, ph)-lift)-thick, np.abs(th-mid(ph))*95*C.k-half, 3)*.9
    C.b.add(name, fn, (-r0, C.c[1]-r0-8, C.c[2]-75*C.k), (r0, C.c[1]+r0, C.c[2]+90*C.k), 1.8, lambda P, n: (lambda ph: c0*(1-.55*ramp(np.sin(ph*ribs), .2, .95)[:, None]*(ribs > 0)))(np.arctan2(P[0]-C.c[0], P[1]-C.c[1])), gloss, 0., 'head', 900, 1.2)


def kepi(C, col='7E2A34', trim='D9A93A', high=50, peak=None, pattern=None, wide=1.04, name='Pillbox hat'):
    """A short drum of a hat, with braid round its foot; with a peak it is an engine driver's or porter's cap."""
    k, b = C.k, C.b; c0 = lin(col); dark, light = shade(col); r1 = 1.12 if peak else 1.0; zb = C.c[2]+C.skull(np.array(r1), np.array(0.))*np.cos(r1); cy = C.c[1]-6*k; tilt = .16
    def at(P): x, f = P[0], P[1]-cy; return np.sqrt((x/(94*k))**2+(f/(108*k))**2+1e-9), (P[2]-zb-tilt*(f-70*k))/k
    def fn(P): r, g = at(P); w = wide+.02*np.sin(np.clip(g/high, 0, 1)*np.pi); return np.maximum(si((r-w)*78*k, (g-high-4*(1-r*r))*k, 12*k), np.maximum((-18-g)*k, -((r-w+.09)*92*k+np.maximum(g-6, 0)*9)))
    def paint(P, n):
        r, g = at(P); c = np.tile(c0, (len(r), 1)); pattern and pattern(c, P, b); lay(c, light, .3*ramp(n[:, 2], .5, 1)); lay(c, dark*.6, .7*ln(r-.93, .012)*(n[:, 2] > .4)); lay(c, dark*.6, .7*ln(g-high*.30, 1.2))
        if trim: lay(c, lin(trim), ramp(np.abs(g+9)-6, .8, -.8)); lay(c, lin(trim), ramp(np.abs(g-high+9)-3, .8, -.8)*(n[:, 2] < .6))
        return c
    b.add(name, fn, (-130*k, cy-140*k, zb-60*k), (130*k, cy+140*k, zb+(high+44)*k), 2.2, paint, .22, 0., 'head', 2200, 1.25); peak and visor(C, zb-14*k, peak, long=54, wide=72, dip=20, name='Cap visor')


def peaked(C, col='2C2C44', peak='1A181C', badge='F0B93A', strip='1D1B22'):
    """An officer's cap: a wide flat top over a band, a shiny visor and a badge."""
    k, b = C.k, C.b; c0 = lin(col); dark, light = shade(col); r1 = 1.08; zb = C.c[2]+C.skull(np.array(r1), np.array(0.))*np.cos(r1); tilt = .20; cy = C.c[1]-6*k
    def frame(P): x, f = P[0], P[1]-cy; return x, f, P[2]-zb-tilt*(f-70*k)
    def fn(P):
        x, f, g = frame(P); r = np.sqrt((x/(94*k))**2+(f/(108*k))**2+1e-9); t = np.clip(g/(62*k), -.6, 1); w = np.interp(g/k, (-20, 24, 32, 56, 66), (1.02, 1.03, 1.10, 1.32, 1.28))+.05*ramp(f, 0, 90)*ramp(g, 20, 50); top = 68*k+16*k*ramp(f, -40, 90)-.0010*(x*x); return np.maximum(si((r-w)*92*k*.85, g-top, 14), np.maximum(-18*k-g, -(((r-w+.09)*92*k)+0*g+np.maximum(g-6, 0)*9)))
    def paint(P, n): x, f, g = frame(P); c = np.tile(c0, (len(x), 1)); lay(c, light, .32*ramp(n[:, 2], .5, 1)); lay(c, lin(strip), ramp(g/k, 27, 25)); lay(c, dark*.6, .8*ln(g/k-31, 1.6)); r = np.sqrt((x/(94*k))**2+(f/(108*k))**2); lay(c, dark*.6, .7*ln((r-1.20)*92, 1.3)*(n[:, 2] > .4)); return c
    b.add('Cap', fn, (-150*k, cy-168*k, zb-75*k), (150*k, cy+178*k, zb+128*k), 2.2, paint, .25, 0., 'head', 2600, 1.25); visor(C, zb-14*k, peak, long=50, wide=72, dip=16, drop=.0030, gloss=.75, name='Cap visor'); f = cy+110*k*1.06
    bx = np.array([0, cy+100*k*1.22, zb+36*k+tilt*50*k])
    def star(P): x, f, g = P[0], P[1]-bx[1], P[2]-bx[2]; r = np.hypot(x, g); a = np.arctan2(x, g); return si(r-23-4*np.cos(a*6), np.abs(f)-6, 2)*.8
    if badge is None: return
    b.add('Cap badge', star, bx-[32, 14, 32], bx+[32, 14, 32], 1.2, lambda P, n: (lambda c, r: (lay(c, lin('8A5A14'), .8*ln(r-11, 1.5)), c)[1])(np.tile(lin(badge), (len(P[0]), 1)), np.hypot(P[0], P[2]-bx[2])), .75, 1., 'head', 300, 1.8)
    b.rope('Cap cord', [(spline([(s*x*k, cy+y*k, zb+z*k) for x, y, z in ((92, 34, -2), (66, 84, 6), (0, 112, 10))], 24), 3.2) for s in (1, -1)], badge, .7, 1., 'head', 200, 1., sides=6)


def brimmed(C, col='8A6A45', ribbon='3A2A20', wide=62, high=62, curl=10, pinch=10, lift=16, gloss=.2, name='Hat', th0=1.10, slope=.18):
    """A hat with a brim all round."""
    k, b = C.k, C.b; c0 = lin(col); dark, light = shade(col); z0 = C.c[2]+C.skull(np.array(th0), np.array(0.))*np.cos(th0); cy = C.c[1]-4*k; ax, af = 86*k+lift, 102*k+lift
    def frame(P): x, f = P[0], P[1]-cy; return x, f, P[2]-z0-slope*(f-ax)
    def fn(P):
        x, f, g = frame(P); r = np.sqrt((x/ax)**2+(f/af)**2+1e-9); top = high*k+34*k-pinch*np.exp(-(x/16)**2)*ramp(np.abs(f), 95, 40)-.0022*f*f*.6; body = si((r-1+.10*np.clip(g/(high*k), 0, 1.5))*ax, g-top, 16); body = np.maximum(body, -6-g); o = (r-1)*ax; bend = curl*np.clip(o/wide, 0, 1)**2*((.3+.7*np.abs(np.sin(np.arctan2(x, f)))) if curl > 0 else 1.); brim = si(np.abs(g-bend+2)-2.4, o-wide, 2); hole = np.maximum(o+8+.10*np.clip(g/(high*k), 0, 1.5)*ax, g-high*k*.6); return ss(np.minimum(su(body, brim, 7), 99), hole, 2)
    def paint(P, n): x, f, g = frame(P); r = np.sqrt((x/ax)**2+(f/af)**2); c = np.tile(c0, (len(x), 1)); lay(c, light, .3*ramp(n[:, 2], .5, 1)); lay(c, dark, .55*(n[:, 2] < -.4)); lay(c, lin(ribbon), ramp(g, 24*k, 22*k)*ramp(g, 1, 3)*((r-1)*ax < 6)) if ribbon else None; return c
    e = wide+8; b.add(name, fn, (-ax-e, cy-af-e, z0-60*k), (ax+e, cy+af+e, z0+(high+60)*k), 2.4, paint, gloss, 0., 'head', 3000, 1.3)


def helmet(C, col='E0A030', kind='site', stripe=None, gloss=.6):
    """A hard shell: 'site' with a ridge and short peak, 'fire' with a wide brim behind, 'bike' with vents."""
    k, b = C.k, C.b; c0 = lin(col); dark, light = shade(col); lift = 20 if kind != 'bike' else 24; edge = lambda ph: np.interp(np.abs(ph), (0, .8, 1.5, 2.2, 3.15), (1.10, 1.18, 1.42, 1.62, 1.70) if kind != 'fire' else (1.20, 1.24, 1.36, 1.48, 1.52)); tall = 30 if kind == 'fire' else 14; r0 = 104*k+lift+70
    C.press(lambda th, ph: (th-edge(ph))*96*k-4, lift)
    def fn(P):
        r, th, ph = C.around(P); u = np.sin(ph)*np.sin(th); v = np.cos(ph)*np.sin(th); rib = (5*np.exp(-(u/.10)**2)+(4*np.exp(-(v/.09)**2) if kind == 'fire' else 0))*ramp(th, 1.25, 1.0) if kind not in ('bike', 'skate') else 0; d = (r-C.skull(th, ph)-lift-tall*ramp(th, 1.25, .3)-rib)*.85; d = np.maximum(d, -11-d)
        if kind == 'bike': d = np.maximum(d, -np.maximum(np.maximum(np.abs(((u*3.2+.5) % 1)-.5)*28-5.5, np.abs(th-.62)*92-34), -6-d))
        d = si(d, (th-edge(ph))*96*k, 4); o = (th-edge(ph))*96*k
        if kind == 'skate': d = np.maximum(d, -np.maximum(np.hypot((np.abs(ph)-.55)*np.sin(th)*96, (th-.62)*96)-6, -5-d))
        if kind not in ('bike', 'skate'): w = (np.interp(np.abs(ph), (0, .7, 1.2, 3.15), (44, 20, 8, 8)) if kind == 'site' else np.interp(np.abs(ph), (0, .8, 1.6, 2.4, 3.15), (40, 28, 26, 58, 74)))*k; q = r-C.skull(np.minimum(th, edge(ph)), ph)-lift; d = su(d, si(np.abs(o-1+.18*q)-3, np.maximum(q-w, -4-q), 3)*.85, 8)
        return d
    def paint(P, n): r, th, ph = C.around(P); c = np.tile(c0, (len(r), 1)); lay(c, light, .35*ramp(n[:, 2], .5, 1)); stripe and lay(c, lin(stripe), ramp(np.abs(th-.93), .125, .115)*(np.abs((np.abs(ph) % 1.2)-.75) < .23)); lay(c, dark*.6, .8*ramp(r-C.skull(th, ph)-lift, -7, -10)); return c
    b.add('Helmet', fn, (-r0, C.c[1]-r0-10, C.c[2]-62*k), (r0, C.c[1]+r0, C.c[2]+168*k+lift), 2.3, paint, gloss, 0., 'head', 3200, 1.3)


def front_badge(C, col='D9CFC0', edge='8A3A2A', z=66, size=(22, 28), out=0.):
    """The plate on the front of a fire helmet."""
    k = C.k; p = C.at(np.array(.86), np.array(0.), 52+out); w, h = size; from body import poly; q = lambda P: poly(P[0]/w, (P[2]-p[2])/h, [(-1, .7), (-.5, .8), (0, 1.1), (.5, .8), (1, .7), (.9, -.5), (0, -1), (-.9, -.5)])*min(w, h)
    C.b.add('Helmet badge', lambda P: si(np.abs(P[1]-p[1]+.45*(P[2]-p[2]))*.9-4, q(P), 2), p-[w+5, 26, h*1.2+5], p+[w+5, 26, h*1.2+5], 1.4, lambda P, n: (lambda c: (lay(c, lin(edge), ramp(np.abs(q(P)+4), 2.2, 1)), lay(c, lin(edge), ramp(np.abs(np.abs(P[2]-p[2])-6)-2, 1, 0)*(np.abs(P[0]) < w*.55)), c)[2])(np.tile(lin(col), (len(P[0]), 1))), .5, 0., 'head', 240, 1.6)


def scarf_round_head(C, col='3A6EA5', pattern=None, low=210):
    """A headscarf: round the face, over the hair and down on the shoulders."""
    b, k = C.b, C.k; c0 = lin(col); dark, light = shade(col); face_ = lambda P: np.sqrt((P[0]/(62*k))**2+((P[2]-C.eye[2]+22*k)/(86*k))**2)-1; e = C.eye
    def fn(P):
        r, th, ph = C.around(P); dome = (r-C.skull(np.minimum(th, 1.9), ph)-13-6*ramp(th, .9, .2))*.85; dome = np.maximum(dome, e[2]-70*k-P[2]); m = b.mid; neck = loft(P, [(e[2]-low*k, 128*k, 112*k, m-6, 0), (e[2]-170*k, 104*k, 98*k, m-2, 0), (e[2]-120*k, 82*k, 88*k, m+8, 0), (e[2]-50*k, 88*k, 96*k, C.c[1]-6, 0)], 2.1); a = np.arctan2(P[0], P[1]-m); d = su(dome, neck, 26)-3*np.sin(P[2]*.10+a*2.2+1.2*np.sin(a*3))*ramp(P[2], e[2]-70*k, e[2]-120*k); return ss(d, np.maximum(face_(P)*62*k, C.c[1]+30*k-P[1]), 5)
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); pattern and pattern(c, P); a = np.arctan2(P[0], P[1]-b.mid); lay(c, light, .32*ramp(n[:, 2], .3, .9)); lay(c, dark, .6*ramp(np.sin(P[2]*.10+a*2.2+1.2*np.sin(a*3)), -.35, -.95)*(P[2] < e[2]-75*k)); lay(c, dark, .6*ramp(face_(P)*62*k, 1, -3)); return c
    r0 = 140*k; b.add('Headscarf', fn, (-r0, C.c[1]-r0, e[2]-low*k-6), (r0, C.c[1]+r0, C.c[2]+136*k), 2.3, paint, .18, 0., 'hair', 5200, 1.25)


def sun_visor(C, col='8A3A4E', peak=None):
    """A peak on a band, open on top."""
    band(C, 1.16, col, 11, 26, name='Visor band', slope=.16); r = C.skull(np.array(1.24), np.array(0.))+20; visor(C, C.c[2]+r*np.cos(1.24)+6, peak or col, long=88, wide=76, dip=34)
