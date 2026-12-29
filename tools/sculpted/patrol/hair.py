"""Her hair, grown off the sculpted skull: a solid crop that hugs the head, thick on top, behind and on her right, close at
her left temple and tapering to the nape, with corkscrew curls lying in it, a sweep over her right brow and loose loops."""
from kit import *
import face
from face import SKIN, SHADE, DEEP
E0 = 1565.
DARK, MID, LIGHT, SHEEN = map(hexa, ('0B0607', '1A0E0B', '29160F', '6E4738'))
C0 = np.array([0, 2, E0+38.])
rng = np.random.default_rng(11)
TH, PH = np.linspace(0, np.pi, 91), np.linspace(-np.pi, np.pi, 181)
LINE = np.array([(0, 1.30), (.45, 1.33), (.72, 1.50), (.95, 1.76), (1.2, 2.04), (1.40, 2.12), (1.55, 1.97), (1.8, 2.02), (2.05, 2.46), (2.4, 2.66), (3.15, 2.72)])
_skull = None


def way(th, ph): return np.stack([np.sin(ph)*np.sin(th), np.cos(ph)*np.sin(th), np.cos(th)], -1)       # ph 0 in front, a quarter to her left


def grid(G, th, ph):
    i = np.clip(np.asarray(th)/np.pi*90, 0, 89.999); j = np.clip((np.asarray(ph)+np.pi)/(2*np.pi)*180, 0, 179.999); a, b = i.astype(int), j.astype(int); u, v = i-a, j-b
    return (G[a, b]*(1-v)+G[a, b+1]*v)*(1-u)+(G[a+1, b]*(1-v)+G[a+1, b+1]*v)*u


def skull(th, ph):
    """How far out her skin is in a direction, without the ears."""
    global _skull
    if _skull is None:
        from mathutils import Vector
        t = face.tree(); G = np.zeros((91, 181))
        for i, a in enumerate(TH):
            for j, b in enumerate(PH): h = t.ray_cast(Vector(C0), Vector(way(a, b)))[0]; G[i, j] = (h-Vector(C0)).length if h else 120
        M = G.copy()
        for di in range(-3, 4):
            for dj in range(-6, 7): M = np.minimum(M, np.roll(G, (di, dj), (0, 1)))
        ear = np.exp(-((np.abs(PH)[None]-1.72)/.34)**4-((TH[:, None]-2.05)/.42)**4); G = G*(1-ear)+M*ear; _skull = G
    return grid(_skull, th, ph)


def depth(th, ph):
    """How thick the hair is there; under nothing past her hairline."""
    a = np.abs(ph); edge = np.interp(a, *LINE.T)-th; top = 37+5*np.cos(ph-2.4)*ramp(th, 0, .8)
    crop = ramp(ph, .30, .62)*ramp(ph, 2.15, 1.75)*ramp(th, .95, 1.25); nape = ramp(a, 1.7, 2.2)*ramp(th, 1.62, 2.25); right = ramp(-ph, .5, .9)*ramp(-ph, 2., 1.6)*ramp(th, 1.9, 1.5)
    v = top*(1-crop)*(1-.74*nape)+6.5*crop+(-4)*right*(1-crop); soft = .16+.30*ramp(a, .55, 1.0)*(1-crop)-.16*ramp(a, 1.8, 2.3); return -5-14*ramp(edge, -.03, -.16)+(5+v)*ramp(edge, -.02, soft)**.75


def around(P):
    x, f, z = (P[i]-C0[i] for i in range(3)); r = np.sqrt(x*x+f*f+z*z)+1e-6; return r, np.arccos(np.clip(z/r, -1, 1)), np.arctan2(x, f)


def out(th, ph): return skull(th, ph)+depth(th, ph)


def strands(th, ph):
    """Combing: strokes that run from her crown outwards, wandering a little."""
    return np.sin(ph*34+3.*np.sin(th*4.1)+1.4*np.sin(ph*5+th*3))*ramp(th, .25, .6)


def mass(P): r, th, ph = around(P); return (r-out(th, ph)-1.1*strands(th, ph)*(depth(th, ph) > 0))*.8


def mass_c(P, n): r, th, ph = around(P); w = ramp(strands(th, ph), .1, .95)[:, None]; return DARK*(1-w)+MID*w


def lay(path, wide, lit, base):
    """One lock along points: broad, ridged, pointed at both ends, a streak of light where it bulges."""
    r, th, ph = around(np.asarray(path).T); n = len(r); p = C0+way(th, ph)*np.maximum(r, skull(th, ph)+2.5)[:, None]; t = np.linspace(0, 1, n); up = p-C0; up /= np.linalg.norm(up, axis=1, keepdims=True); e = np.gradient(p, axis=0); bend = np.linalg.norm(np.gradient(e/np.linalg.norm(e, axis=1, keepdims=True), axis=0), axis=1)
    high = ramp(np.linalg.norm(p-C0, axis=1)-out(*around(p.T)[1:]), -3, 6); c = DARK+(base-DARK)*(ramp(t, 0, .2)*(.35+.65*high))[:, None]; w = (lit*high**2*np.exp(-((t-.45)/.30)**2))[:, None]*.55
    return p, wide*np.sin(np.pi*np.clip(t*.92+.05, 0, 1))**.62*(1-.38*t), c*(1-w)+SHEEN*w, up


def curl(th, ph, long, wide, wave, turns, aim):
    """A corkscrew that starts in the hair and runs along it, half sunk."""
    n = max(18, int(turns*15)); t = np.linspace(0, 1, n); a, b = th, ph; q = []; step = long/n
    for k in t:
        d = way(a, b); r = max(float(out(a, b)), float(skull(a, b))+3.5); q.append(C0+d*r); a = min(a+np.cos(aim)*step/r, 2.45); b += np.sin(aim)*step/(r*max(np.sin(a), .3)); b = (b+np.pi) % (2*np.pi)-np.pi
    q = np.array(q); up = q-C0; up /= np.linalg.norm(up, axis=1, keepdims=True); e = np.gradient(q, axis=0); e /= np.linalg.norm(e, axis=1, keepdims=True); side = np.cross(up, e); k = rng.uniform(0, 6.28); g = k+t*turns*2*np.pi*rng.choice([-1, 1]); grow = ramp(t, -.25, .3)
    return q+side*(np.cos(g)*wave*grow)[:, None]+up*((np.sin(g)*wave*.75+wave*.18)*grow-2)[:, None]


def hair():
    solid('Hair mass', mass, (-125, -150, E0-112), (125, 125, E0+165), 1.6, mass_c, .42); L = []; n = 330
    for i in range(n):                                     # evenly spread over the head
        th = np.arccos(1-2*(i+.5)/n*.86); ph = (i*2.399963+np.pi) % (2*np.pi)-np.pi; deep = float(depth(th, ph))
        if deep < 11 or th > 2.2: continue
        front = abs(ph) < .95 and th > .55
        if front: continue
        aim = rng.normal(0, .55)+(-.5 if ph < 0 else .5)*np.exp(-(th/.5)**2); big = rng.random()
        L.append(lay(curl(th, ph, rng.uniform(44, 66), rng.uniform(5.4, 8.4), rng.uniform(6.5, 10), rng.uniform(1.1, 1.8), aim), rng.uniform(5.4, 7.8), rng.uniform(.3, 1), LIGHT if big > .55 else MID))
    def sweep(pts, wide, lit=.6, base=MID*.65+LIGHT*.35, n=60, wave=7.6):
        q = spline(np.array(pts, float), n)+[0, 12, E0]; r, th, ph = around(q.T); d = way(th, ph); q = C0+d*np.maximum(r, skull(th, ph)+4)[:, None]; t = np.linspace(0, 1, n); e = np.gradient(q, axis=0); e /= np.linalg.norm(e, axis=1, keepdims=True); side = np.cross(d, e)
        for off, m in ((-1.05, .50), (-.35, .56), (.35, .56), (1.05, .50)):
            k = rng.uniform(0, 6.28); s = off*wide*1.15*(1-.72*t)+wave*np.sin(t*15+k)*(.30+.70*t); L.append(lay(q+side*s[:, None]+d*(wave*.65*np.cos(t*15+k)+(1.5 if off > 0 else 0))[:, None], wide*m, lit*rng.uniform(.6, 1.1), base if abs(off) < .5 else MID))
    # the sweep: from a parting over her left eye, up, over, and down across her right brow
    sweep([(26, 70, 98), (8, 92, 104), (-14, 106, 92), (-33, 108, 70), (-42, 103, 48), (-38, 100, 34), (-28, 103, 33)], 9.5)
    sweep([(24, 62, 106), (0, 86, 114), (-28, 100, 102), (-52, 96, 76), (-64, 86, 50), (-66, 80, 30), (-58, 86, 22)], 10.5, 1.)
    sweep([(18, 48, 114), (-12, 74, 124), (-44, 86, 110), (-70, 78, 80), (-84, 62, 50), (-88, 48, 24), (-82, 52, 10)], 11, .8)
    sweep([(10, 32, 122), (-26, 56, 130), (-60, 64, 110), (-86, 50, 76), (-98, 32, 42), (-100, 20, 14), (-93, 24, 0)], 11, .9)
    sweep([(28, 76, 90), (16, 97, 92), (0, 108, 80), (-14, 109, 62), (-18, 105, 50), (-10, 106, 47)], 7, .7)
    # her left: short curls standing up from the parting
    sweep([(26, 66, 100), (36, 84, 104), (48, 92, 94), (56, 90, 80), (52, 92, 72)], 7.5, .8); sweep([(24, 50, 112), (42, 68, 116), (60, 74, 104), (70, 68, 86), (66, 72, 76)], 8.5, .7); sweep([(20, 32, 122), (46, 46, 124), (70, 48, 108), (84, 38, 84), (80, 42, 72)], 9, .8)
    sweep([(27, 78, 86), (32, 94, 88), (40, 99, 82), (45, 97, 73), (40, 99, 70)], 5.5, .6)
    for ph, th, long in ((-1.12, 1.40, 40), (-1.32, 1.42, 38), (-1.62, 1.40, 36), (-1.90, 1.56, 40), (-1.02, 1.20, 50), (-1.28, 1.18, 56), (-1.55, 1.22, 56)):          # hanging by her right ear
        L.append(lay(curl(th, ph, long, 7, 6.8, 1.6, rng.normal(0, .2))+np.outer(np.linspace(0, 1, 24)**2, (-3, 0, -6)), rng.uniform(5.6, 7), .8, LIGHT))
    tube('Locks', L, MID, .45, sides=14, flat=.62, ridge=.11); R = []
    for i in range(64):                                    # loops that stand off the edge
        th, ph = np.arccos(rng.uniform(-.12, .99)), rng.uniform(-np.pi, np.pi)
        if float(depth(th, ph)) < 20 or (abs(ph) < .9 and th > .85): continue
        d = way(th, ph); side = np.cross(d, rng.normal(size=3)); side /= np.linalg.norm(side); m = 26; t = np.linspace(0, 1, m); s0 = rng.uniform(7.5, 12); a = -1.9+t*rng.uniform(4.6, 5.8); at = C0+d*(float(out(th, ph))+s0*.75)
        R.append((at+side*(np.cos(a)*s0*(1-.18*t))[:, None]+d*(np.sin(a)*s0*(1-.18*t))[:, None]+np.cross(d, side)*(t*5)[:, None], 2.7*np.sin(np.pi*np.clip(t*.86+.12, 0, 1))**.6, np.tile(DARK*.4+MID*.6, (m, 1))))
    tube('Ringlets', R, MID, .45, sides=8); print('locks', len(L), len(R))


def earrings():
    P = []; x, f, z = face.lobe()
    for s in (1, -1): a = np.linspace(0, 2*np.pi, 33); P.append((np.c_[s*(x+3*np.sin(a)), f+9.5*np.sin(a), z-10.5+12*np.cos(a)], 2.3+1.9*np.clip(-np.cos(a), 0, 1)))
    tube('Earrings', P, hexa('E9B23A'), .75, 1., sides=12)
