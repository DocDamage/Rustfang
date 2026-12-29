"""Sal "Hellblock" Bellows, sculpted from his turnaround sheet. Every function makes one group of pieces; they can be
made side by side:  blender -b --factory-startup -P hellblock.py -- make head TMP   and then   ... -- bake TMP OUT.rfs
He stands with his arms down, +X is his left, +Y up, +Z ahead, in metres."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from bake import Piece, hexed, linear
from clay import Clay, curve

SKIN, FLUSH, DARKSKIN, NOSE, LIP = 'e39a78', 'd4775c', 'b0644c', 'cf6a58', 'a8503f'
HAIR, SHEEN, CREAM, INK, TOOTH = '17121c', '5d5468', 'f2dfb4', '221c26', 'fbf3dc'
ORANGE, DEEP, LINING, BLACK, SHORTS, PURPLE = 'f2560f', 'd13f08', '7c2a10', '2b252e', '3d3642', '6b4a68'
BANDAGE, LEATHER, SOLE, CHROME, IRON, GLASS = 'ece2d0', '332c36', '4a434b', 'dcdfe4', '8a8890', 'fff3cf'
ss = lambda x, a, b: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
col = lambda h: linear(hexed(h))


def paint(P, base, *layers):
    """Colours for points: `layers` are (how much 0 to 1 at every point, colour)."""
    C = np.tile(col(base), (len(P), 1))
    for m, c in layers: m = np.clip(m, 0, 1)[:, None]; C = C*(1-m)+col(c)*m
    return C


def near(P, points, r, steps=6):
    """1 on a drawn line, fading out at `r` from it."""
    L = curve(points, steps); best = np.full(len(P), 9.)
    for a, b in zip(L, L[1:]): d = b-a; t = np.clip(((P-a)@d)/max(d@d, 1e-12), 0, 1); best = np.minimum(best, np.linalg.norm(P-a-t[:, None]*d, axis=1))
    return best, 1-ss(best, r*.55, r)


both = lambda pts: [[(-x, *r) for x, *r in pts], pts]


# ---------------------------------------------------------------- the head
def mouth(t):                                              # the grin from his right corner (-1) to his left (1)
    return np.array([.063*t, 1.7875+.021*t*t+.003*t, .150-.050*t*t-.016*t**4])


NOSE_LINE = [(.001, 1.862, .110, .0105), (.004, 1.848, .123, .0125), (.003, 1.834, .134, .0155), (.0, 1.823, .143, .0170)]


def head():
    c = Clay((-.13, 1.66, -.14), (.13, 1.98, .21), .0016)
    c.ball((0, 1.872, .004), (.075, .083, .098), .02); c.box((0, 1.815, .055), (.069, .075, .072), .04, .02)
    c.ball((0, 1.752, .070), (.074, .042, .080), .02, power=3.); c.ball((0, 1.737, .138), (.050, .032, .036), .02, power=2.6)
    c.ball((.054, 1.742, .075), (.026, .032, .050), .02, both=True)                                    # corners of the jaw
    c.ball((.050, 1.826, .082), (.027, .021, .034), .018, both=True)                                   # cheekbones
    c.ball((.053, 1.806, .092), (.024, .022, .026), .016, both=True)                                   # cheeks pushed up by the grin
    c.ball((0, 1.782, .105), (.054, .030, .046), .02, power=2.4)                                       # muzzle
    c.line([(.004, 1.862, .112, .013), (.026, 1.868, .114, .0135), (.050, 1.866, .100, .012), (.066, 1.855, .080, .010)], .012, both=True)
    c.ball((.031, 1.842, .121), (.022, .0115, .020), .010, how='cut', both=True)                       # sockets
    # eyelids round the slits
    c.line([(.012, 1.842, .108, .005), (.024, 1.852, .1135, .0062), (.040, 1.852, .108, .0062), (.054, 1.844, .094, .005)], .005, both=True)
    c.line([(.013, 1.838, .108, .0048), (.026, 1.8325, .112, .0055), (.042, 1.8335, .106, .0055), (.054, 1.841, .094, .005)], .005, both=True)
    # a nose that has been broken twice
    c.line(NOSE_LINE, .009)
    c.ball((0, 1.821, .146), (.0195, .0165, .0175), .008); c.ball((.0185, 1.8165, .134), (.0115, .0115, .014), .007, both=True)
    c.ball((.0100, 1.8065, .146), (.0062, .0052, .0080), .004, how='cut', both=True)
    c.groove([(.026, 1.830, .123), (.031, 1.820, .124), (.028, 1.810, .126)], .0036, .0035, both=True)
    # the grin: a trough with lips round it
    T = np.linspace(-1, 1, 13); M = [mouth(t*.93) for t in T]
    c.line([(*m, .0145*(1-.72*t**6)) for t, m in zip(T, M)], .004, 2, how='cut'); c.line([(m[0]*.96, m[1], m[2]-.014, .0145*(1-.62*t**6)) for t, m in zip(T, M)], .003, 2, how='cut')
    c.line([(m[0], m[1]+.0168*(1-.55*t**4), m[2]-.001, .0052) for t, m in zip(T, M)], .006, 2); c.line([(m[0]*.97, m[1]-.0168*(1-.55*t**4), m[2]-.0005, .0062) for t, m in zip(T, M)], .007, 2)
    # folds: nose to mouth, round the cheek, crow's feet, brow, chin
    c.groove([(.026, 1.830, .122, .5), (.044, 1.828, .112, 1), (.064, 1.818, .092, 1), (.071, 1.796, .084, 1), (.068, 1.768, .088, .3)], .0075, .0034, both=True)
    c.groove([(.074, 1.826, .070, .3), (.080, 1.800, .058, 1), (.076, 1.768, .060, .3)], .0050, .0044, both=True)
    c.groove([(-.034, 1.768, .136, .3), (-.016, 1.761, .152, 1), (.016, 1.761, .152, 1), (.036, 1.769, .134, .3)], .0062, .0055)
    c.groove([(0, 1.745, .176, 1), (.001, 1.732, .176, 1), (0, 1.720, .166, .4)], .0068, .0046)
    for y in (0, 1): c.groove([(.058, 1.842-y*.008, .088, .4), (.068, 1.843-y*.014, .078, 1), (.075, 1.846-y*.02, .064, .2)], .0022, .0026, both=True)
    c.groove([(.007, 1.862, .124, 1), (.009, 1.876, .118, 1), (.007, 1.888, .110, .2)], .0042, .0036); c.groove([(-.006, 1.862, .124, 1), (-.010, 1.878, .118, .8), (-.014, 1.888, .110, .2)], .0042, .0036)
    c.groove([(-.045, 1.886, .094, .2), (0, 1.892, .106, 1), (.045, 1.886, .094, .2)], .0020, .0036)
    # ears
    c.ball((.080, 1.822, -.010), (.0105, .033, .0215), .006, turn=(14, -20, -8), both=True); c.ball((.075, 1.822, .000), (.012, .02, .014), .008, both=True)
    c.ball((.0905, 1.822, -.007), (.0085, .0215, .0125), .004, turn=(14, -20, -8), how='cut', both=True)
    c.line([(.088, 1.838, -.001, .0032), (.0905, 1.824, -.0135, .0036), (.087, 1.806, -.006, .0036)], .003, both=True)
    P, F = c.mesh(); x, y, z = P.T; ax = np.abs(x); L = np.linalg.norm
    grin = np.array([mouth(t) for t in np.linspace(-1, 1, 60)]); dm = np.min([L(P-g, axis=1) for g in grin], 0); far = lambda L_, q: np.min([L(P-np.array(m)*(q, 1, 1)-(0, 0, dz), axis=1)-R*(1-e*(t*.93)**6) for t, m in zip(np.linspace(-1, 1, 41), [mouth(t*.93) for t in np.linspace(-1, 1, 41)]) for dz, R, e in ((0, .0145, .72), (-.014, .0145, .62))], 0); k = np.clip(x/.059, -1, 1); inside = (far(M, 1) < .0016) & (z < np.array([.150])[0]-.050*k*k-.016*k**4-.0035) & (z > .05)
    scar = near(P, c.snap([(.050, 1.829, .108), (.064, 1.818, .095), (.073, 1.800, .084), (.070, 1.776, .088)]).tolist(), .0034)[1]
    beard = ss(y, 1.80, 1.755)*ss(z, -.01, .05)*.16
    C = paint(P, SKIN, (beard, '8c5a50'), (.55*np.exp(-((ax-.050)**2/.0006+(y-1.812)**2/.0004+(z-.10)**2/.0012)), FLUSH), (ss(L((P-(0, 1.819, .148))/(1.25, 1, 1), axis=1), 0.028, .017)*.95, NOSE), (ss(np.abs(dm-.0185), .005, .001)*(z > .07)*.45, LIP), (scar*.55, 'b5483a'),
              (ss(L((P-np.c_[np.sign(x)*.0905, np.full(len(x), 1.822), np.full(len(x), -.007)])/(1, 1.9, 1.2), axis=1), .013, .008)*.55, DARKSKIN), (inside*1., '3a1216'))
    out = [Piece('head', P, F, C, 10400, gloss=.42, part='face', detail=2.3)]
    # eyes: whites with a small dark iris, looking ahead from under the lids
    e = Clay((-.06, 1.82, .06), (.06, 1.865, .125), .0008); e.ball((.0325, 1.8425, .0925), (.0185, .0155, .0175), .001, both=True); P, F = e.mesh(); x, y, z = P.T; r = np.hypot(np.abs(x)-.0305, y-1.8425); f = z > .09
    out += [Piece('eyes', P, F, paint(P, 'fdf6e6', (ss(r, .0068, .0058)*f, '5b3a22'), (ss(r, .0036, .0028)*f, '0d0a0e'), (ss(np.hypot(np.abs(x)-.0305-np.sign(x)*.0022, y-1.8449), .0017, .0011)*f, 'ffffff')), 700, gloss=.85, part='face', detail=3.2)]
    flesh = c.d.copy()
    # brows, thick and pulled down to the nose
    b = Clay((-.09, 1.83, .05), (.09, 1.895, .145), .0011)
    b.line([(.009, 1.852, .1265, .0062), (.019, 1.8590, .1285, .0088), (.036, 1.8685, .1230, .0090), (.053, 1.8715, .1075, .0070), (.069, 1.863, .087, .0028)], .002, both=True)
    for i in range(9): u = i/8; b.groove([(.010+.055*u-.004, 1.851+.017*np.sin(u*2.2), .135-.045*u*u, 1), (.016+.055*u, 1.880-.004*u, .134-.045*u*u, 1)], .0016, .0013, both=True)
    P, F = b.mesh(); out += [Piece('brows', P, F, paint(P, HAIR), 700, gloss=.4, part='face', detail=2)]
    # teeth, two rows
    for name, q in (('upper teeth', 1), ('lower teeth', -1)):
        t = Clay((-.066, 1.755, .06), (.066, 1.84, .155), .0009); t.line([(m[0]*.96, m[1]+q*.0070*(1-.45*(u*.93)**4), m[2]-.0105, .0070*(1-.35*u**6)) for u, m in zip(T, M)], .0006, 2)
        for i in range(-5, 6): m = mouth(i/5.6+.03); t.groove([(m[0]*.96, m[1]+q*.015, m[2]-.006, 1), (m[0]*.96, m[1]+q*.007, m[2]-.004, 1), (m[0]*.96, m[1], m[2]-.006, 1)], .0022, .0011, 3)
        P, F = t.mesh(); out += [Piece(name, P, F, paint(P, TOOTH), 800, gloss=.75, part='face', detail=1.8)]
    # the plaster on his nose
    p = Clay((-.13, 1.66, -.14), (.13, 1.98, .21), .0016); p.d = flesh-.0024
    p.box((.003, 1.842, .128), (.0225, .0105, .03), .003, .002, turn=(32, 0, -6), how='keep'); P, F = p.mesh(); x, y, z = P.T
    out += [Piece('plaster', P, F, paint(P, 'f6ead0', (ss(np.abs(np.abs(x-.003)-.010), .0016, .0008), 'cbb48c'), (ss(np.abs(np.abs(x-.002)-.0165), .0013, .0008)*ss(np.abs(np.sin((y+z)*900)), .5, .8), 'b79a70')), 420, gloss=.25, part='face', detail=2)]
    return out


def hair():
    paths = []; rng = np.random.default_rng(5); c = Clay((-.18, 1.70, -.19), (.16, 2.04, .24), .0019)
    # the cap, combed back, with the face left clear
    c.ball((0, 1.879, -.012), (.0835, .084, .101), .01); c.ball((0, 1.815, -.055), (.066, .060, .058), .02)
    c.ball((0, 1.790, -.078), (.070, .060, .040), .02); c.ball((0, 1.752, -.098), (.056, .026, .026), .02)
    c.box((0, 1.800, .115), (.12, .098, .087), .03, .012, how='cut'); c.ball((.092, 1.822, -.004), (.022, .040, .030), .006, how='cut', both=True)
    c.line([(.073, 1.875, .034, .014), (.0735, 1.845, .033, .012), (.0735, 1.815, .034, .0105), (.0735, 1.795, .036, .0080)], .006, both=True)                            # sideburns
    for i in range(5): c.groove([(.0815, 1.872, .022+.006*i), (.084, 1.835, .023+.005*i), (.084, 1.796, .026+.004*i)], .0018, .0014, both=True)
    # locks swept from the temples and the crown to the nape, ending in flicked tips
    for i in range(34):
        s = 1 if i % 2 else -1; u = rng.uniform(0, 1); a = rng.uniform(0, 1.); h = .020+.064*a
        p = [(s*(.083-.045*a**2.4), 1.858+h*.98, .055-.02*a, .0045), (s*(.091-.036*a**2), 1.868+h*.86, .010, .0085), (s*(.088-.034*a), 1.862+h*.62, -.050, .0098), (s*(.066-.022*a), 1.842+h*.30, -.100+.01*u, .0092), (s*(.050-.02*a+.012*u), 1.800+h*.12, -.118-.012*u, .0070), (s*(.052-.022*a+.022*u), 1.768+h*.1, -.140-.022*u, .0016)]
        c.line(p, .0025)
    for s in (1, -1):                                                                                    # ducktail curls over the collar
        for j in range(4): x = .016+.019*j; c.line([(s*x, 1.80, -.096+.006*j, .011), (s*(x+.004), 1.768, -.108+.010*j, .010), (s*(x+.013), 1.746, -.122+.014*j, .0075), (s*(x+.026), 1.752, -.140+.016*j, .0015)], .004)
        c.line([(s*.088, 1.862, -.058, .010), (s*.100, 1.846, -.088, .009), (s*.114, 1.848, -.112, .006), (s*.119, 1.863, -.122, .0014)], .004)
    # the pompadour: one big roll carried up and over from his left parting
    c.line([(.066, 1.904, .052, .024), (.052, 1.930, .072, .036), (.016, 1.944, .092, .046), (-.026, 1.938, .102, .046), (-.062, 1.918, .100, .034)], .02)
    c.ball((.0, 1.935, .035), (.068, .043, .072), .025)
    for i in range(26):                                                                                  # strands wound round the roll
        u = (i+.5)/26; k = u*4; j = min(int(k), 3); A = np.array([(.066, 1.904, .052, .024), (.052, 1.930, .072, .036), (.016, 1.944, .092, .046), (-.026, 1.938, .102, .046), (-.062, 1.918, .100, .034)]); o = A[j]*(1-(k-j))+A[j+1]*(k-j); r = o[3]*1.0; q = []
        for w, th in enumerate(np.linspace(-1.5, 3.5, 9)): q.append((o[0]-.012*np.sin(th*.5)+rng.normal()*.0012, o[1]+np.sin(th)*r, o[2]+np.cos(th)*r, .0052+.0022*np.sin(w/8*np.pi)))
        c.line(q, .0016, 4); paths.append(q)
    for q, w in zip(paths, paths[1:]): c.groove([(*(np.array(a[:3])+np.array(b[:3]))/2, .3+.7*np.sin(i/8*np.pi)) for i, (a, b) in enumerate(zip(q, w))], .0050, .0026, 4)
    # and the curl that hangs off the end of it
    c.line([(-.050, 1.945, .118, .024), (-.086, 1.934, .128, .023), (-.112, 1.906, .130, .020), (-.114, 1.874, .126, .0165), (-.090, 1.853, .122, .0125), (-.066, 1.862, .124, .0085), (-.066, 1.882, .128, .0015)], .008, 8)
    c.line([(-.098, 1.930, .124, .011), (-.127, 1.902, .124, .010), (-.132, 1.868, .120, .0065), (-.118, 1.842, .118, .0015)], .004, 8)
    c.line([(-.030, 1.976, .100, .010), (-.076, 1.962, .118, .010), (-.112, 1.936, .128, .008), (-.130, 1.905, .128, .002)], .004, 8)
    for i in range(13):                                                                                  # and the comb's marks over the crown
        a = (i+.5)/13; X = .004+.080*np.sin(a*1.5); top = 1.965-.075*a**1.6
        c.groove([(X*.8, top+.012, .045, .1), (X, top+.012, .005, 1), (X*1.02, top-.004, -.045, 1), (X*.9, top-.045, -.090, 1), (X*.7, top-.085, -.112, .3)], .0034, .0022, 8, both=True)
        c.groove([(X*.8+.003, top+.012, .030, .1), (X+.003, top+.010, -.015, 1), (X*.98, top-.02, -.065, .8), (X*.8, top-.065, -.105, .2)], .0020, .0014, 8, both=True)
    P, F = c.mesh(); streak = np.zeros(len(P))
    for i, q in enumerate(paths):
        if i % 3 != 1: streak = np.maximum(streak, near(P, [v[:3] for v in q[3:8]], .0042-.0012*(i % 2), 4)[1]*ss(P[:, 1], 1.925, 1.95))
    return [Piece('hair', P, F, paint(P, HAIR, (streak*.75, SHEEN)), 6000, gloss=.74, part='face', detail=1.8)]


# ---------------------------------------------------------------- the body
def trunk():
    c = Clay((-.34, 1.10, -.20), (.34, 1.80, .30), .003)
    c.ball((0, 1.47, .010), (.225, .23, .175), .03, power=2.5); c.ball((0, 1.27, .045), (.195, .20, .165), .05, power=2.3)
    c.bar((0, 1.62, -.010), (0, 1.79, .020), .088, .080, .03)
    c.line([(.03, 1.78, -.045, .045), (.10, 1.71, -.035, .050), (.20, 1.665, -.03, .058), (.30, 1.62, -.03, .070)], .04, both=True)     # traps
    c.ball((.092, 1.560, .118), (.112, .083, .088), .018, turn=(-8, 14, -10), both=True)                                                        # chest
    c.groove([(.012, 1.500, .22, .6), (.05, 1.484, .21, 1), (.11, 1.488, .20, 1), (.17, 1.520, .15, .8)], .016, .012, both=True)
    c.groove([(0, 1.645, .12, .4), (0, 1.58, .19, 1), (0, 1.50, .20, 1), (0, 1.40, .20, .9), (0, 1.26, .21, .8), (0, 1.18, .21, .5)], .015, .012)
    for i, Y in enumerate((1.447, 1.388, 1.328, 1.268)): c.ball((.050, Y, .178), (.045, .031, .040), .012, turn=(0, 14, 0), both=True)       # stomach
    for Y in (1.418, 1.358, 1.298): c.groove([(.006, Y, .21, .6), (.05, Y+.003, .21, 1), (.098, Y-.006, .18, .7)], .009, .008, both=True)
    c.groove([(.108, 1.47, .18, .6), (.108, 1.38, .18, 1), (.104, 1.28, .19, 1), (.085, 1.19, .19, .5)], .012, .011, both=True)
    for i in range(4): c.ball((.158-.004*i, 1.462-.042*i, .115-.004*i), (.030, .017, .046), .008, turn=(0, 30, -28), both=True)             # ribs' muscles
    c.line([(.068, 1.785, .012, .020), (.050, 1.725, .060, .020), (.016, 1.668, .104, .013)], .012, both=True)                                      # neck cords
    c.line([(.020, 1.660, .112, .012), (.085, 1.668, .100, .014), (.18, 1.678, .045, .015), (.26, 1.672, .0, .014)], .012, both=True)
    c.ball((0, 1.724, .096), (.014, .016, .014), .014)
    c.groove([(.082, 1.77, .035, .3), (.068, 1.72, .062, 1), (.040, 1.675, .10, .4)], .007, .007, both=True)
    P, F = c.mesh(); x, y, z = P.T; ax = np.abs(x); rng = np.random.default_rng(8)
    nip = ss(np.hypot(ax-.122, y-1.522), .016, .012)*(z > .08); hairy = np.zeros(len(P)); front = np.nonzero(z > .10)[0]; Q = P[front]
    for _ in range(330):                                                                                 # chest hair, swept out and down from the middle
        u = rng.normal()*.055; v = rng.uniform(1.49, 1.63) if rng.random() < .66 else rng.uniform(1.20, 1.50); u = u if v > 1.49 else u*.28; a = np.array([u, v]); d = np.array([np.sign(u)*.012*rng.uniform(.4, 1.2)*min(1, abs(u)/.02), -.012*rng.uniform(.5, 1.2)]); t = np.clip(((Q[:, :2]-a)@d)/(d@d), 0, 1); r = np.linalg.norm(Q[:, :2]-a-t[:, None]*d, axis=1); hairy[front] = np.maximum(hairy[front], ss(r, .0026*(1.15-t), .0010*(1.15-t)))
    dust = np.exp(-(x/.075)**2-((y-1.56)/.06)**2)*.30+np.exp(-(x/.022)**2-((y-1.35)/.12)**2)*.30
    return [Piece('trunk', P, F, paint(P, SKIN, (dust*(z > .1), '7a4a40'), (nip, 'b8604e'), (hairy*.78, '3a2226')), 5200, gloss=.42, detail=1.5)]


def arm_line(more=0.): return [(.372, 1.37, -.045, .084+more), (.385, 1.31, -.046, .096+more), (.392, 1.245, -.044, .1010+more), (.402, 1.18, -.036, .090+more), (.410, 1.115, -.026, .071+more), (.413, 1.055, -.018, .0585+more)]


FINGERS = [(.044, .0205), (.0125, .0215), (-.0195, .0205), (-.0490, .0180)]


def fist(c, more=0.):
    c.box((.412, .968, -.004), (.037+more, .052+more, .060+more), .030, .02); c.ball((.402, 1.000, .040), (.030+more, .040+more, .030+more), .015)


def left_arm():
    c = Clay((.23, .82, -.19), (.56, 1.42, .13), .0024); c.line(arm_line(), .02)
    c.line([(.445, 1.330, -.010, .040), (.455, 1.260, .012, .047), (.440, 1.185, .020, .038), (.425, 1.11, .012, .022)], .016)                       # outer forearm
    c.line([(.335, 1.300, .010, .044), (.342, 1.235, .018, .046), (.368, 1.165, .012, .034)], .016); c.line([(.395, 1.320, -.105, .040), (.410, 1.24, -.105, .036), (.415, 1.15, -.075, .024)], .018)
    c.groove([(.400, 1.34, .060, .4), (.402, 1.27, .062, 1), (.408, 1.19, .058, 1), (.410, 1.13, .045, .3)], .010, .009); c.groove([(.475, 1.31, -.055, .3), (.482, 1.24, -.050, 1), (.462, 1.16, -.040, .5)], .009, .008)
    for p in ([(.455, 1.285, .050), (.450, 1.25, .055), (.462, 1.215, .040), (.450, 1.175, .042)], [(.360, 1.26, .065), (.375, 1.215, .066), (.368, 1.17, .052)]): c.groove(p, -.0030, .0040)       # veins
    fist(c)
    for z, r in FINGERS:
        c.line([(.434, .940, z, r*1.12), (.4335, .900, z*1.02, r*1.06), (.408, .868, z*1.02, r), (.378, .876, z*1.0, r*.95), (.372, .908, z*.98, r*.88), (.388, .926, z*.98, r*.8)], .0045, 5); c.ball((.440, .934, z), (.0165, .0190, r*.95), .006)
    c.line([(.398, 1.005, .050, .026), (.386, .965, .074, .0235), (.380, .925, .080, .0215), (.394, .893, .076, .0185)], .008); c.ball((.383, .940, .082), (.021, .017, .020), .006)
    for z, r in FINGERS:
        for Y in (.905, .899): c.groove([(.452, Y, z-r*.6), (.455, Y, z), (.452, Y, z+r*.6)], .0022, .0018, 3)
    P, F = c.mesh(); x, y, z = P.T; rng = np.random.default_rng(4); fuzz = np.zeros(len(P))
    for _ in range(170):
        a = rng.uniform(0, 6.283); Y = rng.uniform(1.13, 1.33); s = np.array([.398+.13*np.sin(a), Y, -.035+.13*np.cos(a)]); m = c.snap([s])[0]; d = np.array([rng.normal()*.003, -.013*rng.uniform(.6, 1.2), rng.normal()*.003]); some = np.nonzero(np.abs(P-m).max(1) < .02)[0]; t = np.clip(((P[some]-m)@d)/(d@d), 0, 1); r = np.linalg.norm(P[some]-m-t[:, None]*d, axis=1); fuzz[some] = np.maximum(fuzz[some], ss(r, .0025*(1.1-t), .0011*(1.1-t)))
    scar = near(P, c.snap([(.442, 1.300, .062), (.425, 1.255, .068), (.432, 1.215, .064)]).tolist(), .0040)[1]; knock = np.exp(-((x-.452)/.012)**2-((y-.932)/.02)**2)*.6
    nail = 0*x; return [Piece('arm', P, F, paint(P, SKIN, (knock, FLUSH), (fuzz*.7, '4a2c2c'), (scar*.85, 'b5483a')), 4600, gloss=.42, detail=1.1)]


def bandage():
    c = Clay((.30, .87, -.15), (.52, 1.17, .13), .0018); c.line(arm_line(.0095), .02); fist(c, .0075); c.ball((.398, 1.000, .050), (.032, .032, .028), .012)
    c.box((.41, 1.024, -.01), (.2, .098, .2), .004, .003, how='keep')
    c.box((.386, .930, .085), (.034, .032, .040), .01, .006, how='cut')

    def wrap(X, Y, Z):                                     # one layer over the next, like shingles
        a = np.arctan2(X-.412, Z+.012); u = Y/.0265+.55*np.sin(a+.7)+a/6.283; v = u-np.floor(u); w = Y/.043-.9*np.sin(a-.4)+.3; q = w-np.floor(w); return ((.0046*v*ss(v, 1.0, .90)-.0010)*-1-.0022*np.exp(-((q-.5)/.05)**2)).astype('f4')
    c.put(wrap, (.30, .87, -.15), (.52, 1.17, .13), 0, 'push'); P, F = c.mesh(); x, y, z = P.T; a = np.arctan2(x-.412, z+.012); u = y/.0265+.55*np.sin(a+.7)+a/6.283; v = u-np.floor(u); rng = np.random.default_rng(2); dirt = sum(np.exp(-np.sum((P-c.snap([(.41+.1*np.sin(t), h, -.01+.1*np.cos(t))])[0])**2, 1)/r**2) for t, h, r in zip(rng.uniform(0, 6.3, 12), rng.uniform(.94, 1.12, 12), rng.uniform(.006, .015, 12)))
    return [Piece('bandage', P, F, paint(P, BANDAGE, (ss(v, .10, .0)*.5, 'a8977f'), (np.clip(dirt, 0, 1)*.33, 'b0705c')), 3000, gloss=.12, detail=1.15)]


def leg_line(more=0.): return [(.112, 1.02, .028, .130+more), (.128, .90, .034, .134+more), (.146, .78, .044, .124+more), (.160, .68, .050, .100+more), (.168, .605, .046, .083+more), (.176, .53, .012, .094+more), (.182, .46, -.004, .098+more), (.187, .37, -.008, .078+more), (.19, .30, -.008, .070+more)]


def left_leg():
    c = Clay((-.03, .28, -.17), (.32, 1.10, .24), .003); c.line(leg_line(), .02)
    c.line([(.150, .90, .125, .045), (.150, .80, .135, .050), (.160, .71, .120, .038), (.166, .655, .105, .022)], .022)                              # front of the thigh
    c.line([(.225, .92, .06, .05), (.243, .80, .075, .052), (.226, .70, .085, .038), (.205, .645, .085, .020)], .02); c.ball((.105, .700, .092), (.042, .062, .038), .016, turn=(0, 0, -18))
    c.ball((.169, .612, .110), (.038, .040, .024), .014); c.groove([(.128, .655, .11, .3), (.135, .605, .125, 1), (.165, .570, .125, 1), (.200, .60, .12, 1), (.206, .65, .10, .3)], .008, .008)
    c.groove([(.190, .90, .15, .3), (.196, .80, .155, 1), (.190, .71, .14, .5)], .011, .010); c.groove([(.110, .82, .145, .3), (.120, .74, .14, 1), (.128, .68, .12, .4)], .010, .010)
    c.ball((.222, .485, -.045), (.050, .085, .055), .020); c.ball((.138, .478, -.045), (.050, .078, .055), .020); c.groove([(.182, .57, -.09, .3), (.182, .48, -.12, 1), (.184, .40, -.09, .6)], .012, .010)
    c.line([(.172, .555, .095, .020), (.178, .47, .088, .018), (.184, .38, .066, .016)], .02)
    for q in ([(.09, .565, .06), (.13, .555, .11), (.18, .56, .115)], [(.10, .425, .03), (.14, .415, .07), (.19, .42, .085), (.24, .43, .06)], [(.12, .40, .05), (.17, .39, .08), (.23, .40, .06)], [(.05, .87, .10), (.10, .855, .155), (.16, .86, .17)], [(.20, .575, .10), (.24, .56, .06), (.255, .55, 0)]): c.groove([(*q[0], .2), *[(*p, 1) for p in q[1:-1]], (*q[-1], .2)], .0055, .0065)
    P, F = c.mesh(); return [Piece('tights', P, F, paint(P, PURPLE), 3600, gloss=.30, detail=.85)]


def shorts():
    c = Clay((-.32, .70, -.21), (.32, 1.18, .25), .003); c.ball((0, 1.06, .028), (.222, .145, .172), .03, power=2.6)
    c.line([(.110, 1.04, .030, .145), (.128, .92, .038, .154), (.142, .84, .044, .158), (.150, .775, .048, .162)], .05, both=True); c.box((0, .70, 0), (.4, .062, .3), .004, .006, how='cut')
    rng = np.random.default_rng(3)
    for a, b in (((.02, .95, .20), (.09, .80, .22)), ((.03, .99, .20), (.13, .90, .22)), ((.02, .92, .19), (.05, .80, .19)), ((.17, 1.05, .16), (.16, .84, .22)), ((.10, 1.08, .19), (.12, .95, .21)), ((.06, 1.09, .2), (.05, 1.0, .2)), ((.27, 1.0, .05), (.28, .82, .06)), ((.24, 1.02, -.08), (.26, .82, -.08)), ((.08, 1.0, -.15), (.10, .80, -.14)), ((.17, 1.0, -.13), (.19, .80, -.12))):
        a, b = np.array(a), np.array(b); m = (a+b)/2+rng.normal(size=3)*.008; c.groove([(*a, .1), (*m, 1), (*b, .5)], .012, .011, both=True); c.groove([(*(a+(.022, 0, 0)), .1), (*(m+(.022, 0, 0)), 1), (*(b+(.022, 0, 0)), .5)], -.006, .012, both=True)
    c.ball((0, .735, .05), (.036, .115, .30), .03, how='cut')
    c.groove([(0, 1.12, .20, .5), (0, 1.0, .20, 1), (0, .90, .19, 1), (0, .83, .16, .5)], .012, .009)
    def hem(X, Y, Z): return (.0045*np.exp(-((Y-.795)/.0032)**2)).astype('f4')
    c.put(hem, (-.32, .77, -.21), (.32, .82, .25), 0, 'push')
    c.line([(.142, .82, .044, .130), (.152, .70, .048, .140)], .004, 1, how='cut', both=True)                                                    # room for the legs
    P, F = c.mesh(); x, y, z = P.T; ax = np.abs(x); mid = .070+.050*ss(y, 1.1, .8); s = np.abs(z-mid); side = (ax > .15) & (y > .75)
    under = np.hypot(ax-(.142+(.82-y)*.08), z-.046) < .1435; under &= y < .86
    return [Piece('shorts', P, F, paint(P, SHORTS, (ss(s, .0465, .0425)*side, CREAM), (ss(s, .0158, .0118)*side, INK), (under*1., '1d181f')), 4200, gloss=.42, detail=.85)]


def tongues(s, h, list, base, k=.006):
    """How far inside a row of flames a place is: `s` along, `h` up; every tongue is (middle, half its width, height, lean).
    They run into each other softly, so that the gaps between them end in round drops."""
    k = np.asarray(k); out = [base-h]
    for m, w, H, lean in list:
        t = np.clip(h/H, 0, 1.4); x = m+lean*(t+.50*np.sin(t*6.6-.9)); half = w*np.clip(1-t, -1, 1)*(1+.75*np.sin(np.clip(t, 0, 1)*3.1416+.35)); out.append(np.where(t > 1, H-h-.02, half-np.abs(s-x)))
    out = np.array(out); top = out.max(0); return top+k*np.log(np.exp(np.clip((out-top)/k, -30, 0)).sum(0))-k*.2


def left_boot():
    c = Clay((.04, .040, -.16), (.36, .45, .33), .0024); X = .195
    c.line([(.188, .415, -.008, .100), (.190, .34, -.010, .093), (X, .25, -.008, .083), (X, .165, .004, .082)], .02); c.ball((X, .095, -.045), (.076, .080, .082), .03)
    c.line([(X, .17, .035, .070), (.198, .125, .100, .066), (.203, .100, .170, .066)], .03); c.ball((.206, .082, .205), (.080, .060, .092), .03, power=2.3)
    c.box((.2, .0, .05), (.3, .052, .4), .002, .004, how='cut'); c.box((.19, .47, 0), (.2, .055, .2), .002, .008, how='cut')
    c.bar((.188, .47, -.008), (.189, .36, -.009), .084, .080, .004, how='cut')
    c.line([(.195, .400, .092, .036), (.195, .30, .080, .034), (.196, .21, .082, .032), (.200, .160, .110, .028)], .010)                          # tongue
    for s in (-1, 1): c.groove([(X+s*.036, .345, .080, .8), (X+s*.036, .27, .072, 1), (X+s*.037, .20, .080, 1), (.200+s*.038, .150, .125, .8)], .009, .0065)
    c.groove([(X-.075, .135, -.06), (X-.080, .165, .0), (X-.066, .160, .06), (X-.055, .115, .12), (X-.07, .070, .15)], .0045, .0040); c.groove([(X+.075, .135, -.06), (X+.080, .165, .0), (X+.066, .160, .06), (X+.062, .115, .12), (X+.08, .070, .15)], .0045, .0040)
    c.groove([(X, .33, -.10), (X, .20, -.09), (X, .08, -.13)], -.0050, .0070)
    for q in ([(.12, .235, -.03), (.125, .225, .02), (.15, .215, .05)], [(.27, .235, -.03), (.265, .225, .02), (.24, .215, .05)], [(.13, .19, -.06), (.12, .20, -.01), (.14, .19, .04)], [(.26, .19, -.06), (.27, .20, -.01), (.25, .19, .04)]): c.groove([(*q[0], .1), (*q[1], 1), (*q[2], .1)], .0060, .0070)
    P, F = c.mesh(); x, y, z = P.T; f = tongues(z, y-.045, [(-.060, .015, .120, -.010), (-.020, .017, .245, .016), (.022, .014, .165, .014), (.056, .010, .085, .010)], .016, .004); f = np.where((z > .085) | (z < -.092), -1, f); flame = ss(f, -.0012, .0012)*(x > .215)
    inside = (np.hypot(x-.1885, z+.0085) < .0865) & (y > .345); out = [Piece('boot', P, F, paint(P, LEATHER, (flame, ORANGE), (inside*1., '17131a')), 3600, gloss=.62, detail=1)]
    # the cuff with its strap and buckle
    k = Clay((.05, .31, -.15), (.33, .45, .14), .0022); k.line([(.188, .435, -.008, .112), (.189, .325, -.009, .106)], .004, 1); k.box((.19, .378, 0), (.2, .056, .2), .010, .008, how='keep'); k.line([(.188, .47, -.008, .0955), (.189, .30, -.009, .092)], .004, 1, how='cut')
    k.put(lambda A, B, C: (.0055*np.exp(-((B-.408)/.0028)**2)+.0055*np.exp(-((B-.345)/.0028)**2)).astype('f4'), (.05, .32, -.15), (.33, .43, .14), 0, 'push'); P, F = k.mesh(); out.append(Piece('boot cuff', P, F, paint(P, '514852', (ss(np.abs(P[:, 1]-.3765), .031, .029), '3a333e')), 1300, gloss=.6, detail=1))
    b = Clay((.12, .33, .06), (.33, .43, .15), .0014); b.box((.176, .3765, .108), (.036, .024, .010), .005, .002, turn=(0, -8, 0)); b.box((.176, .3765, .112), (.024, .0125, .020), .004, .002, turn=(0, -8, 0), how='cut'); b.bar((.176, .355, .110), (.176, .398, .110), .0036, k=.002)
    b.box((.272, .3765, .062), (.020, .024, .010), .005, .002, turn=(0, 58, 0)); P, F = b.mesh(); out.append(Piece('buckles', P, F, paint(P, CHROME), 500, 1., .85, detail=1))
    # laces and eyelets
    l = Clay((.13, .12, .02), (.27, .37, .22), .0013); e = Clay((.13, .12, .02), (.27, .37, .22), .0013); rows = [.328, .294, .260, .227, .194, .162]
    on = lambda x, y, over: c.snap([(X+x, y, .13 if y > .19 else .16)], over)[0]
    for i, Y in enumerate(rows):
        l.line([(*on(q, Y+.002*(abs(q) < .03), .0035), .0050) for q in (-.044, -.022, 0, .022, .044)], .001)
        if i < 5: l.line([(*on(q, Y+(rows[i+1]-Y)*(.5+q/.088), .0045), .0044) for q in (-.044, -.015, .015, .044)], .001)
        for q in (-1, 1): e.ball(on(q*.0485, Y, .0), (.0090, .0090, .0090), .001)
    for q in (-1, 1): l.line([(*on(0, .322, .008), .0048), (*on(q*.026, .334, .012), .0046), (*on(q*.036, .312, .010), .0046), (*on(q*.012, .316, .009), .0044)], .001); l.line([(*on(0, .322, .008), .0044), (*on(q*.018, .300, .010), .0042), (*on(q*.026, .272, .009), .0040)], .001)
    P, F = l.mesh(); out.append(Piece('laces', P, F, paint(P, 'eadbb6'), 1500, gloss=.2, detail=.9)); P, F = e.mesh(); out.append(Piece('eyelets', P, F, paint(P, CHROME), 420, 1., .8, detail=.7))
    # toe cap and sole
    t = Clay((.09, .045, .12), (.32, .17, .33), .0018); t.ball((.206, .082, .205), (.084, .064, .096), .03, power=2.3); t.box((.206, .1, .265), (.2, .1, .075), .004, .004, turn=(12, 0, 0), how='keep'); t.box((.2, .0, .05), (.3, .050, .4), .002, .004, how='cut'); P, F = t.mesh(); out.append(Piece('toe cap', P, F, paint(P, CHROME), 700, 1., .93, detail=1))
    s = Clay((.08, -.006, -.16), (.33, .07, .33), .0024)
    def pad(A, B, C):
        u = np.clip((C+.045)/.250, 0, 1); r = .080+.012*u-.016*np.exp(-((u-.42)/.2)**2); d = np.hypot(A-(.195+.011*u), C+.045-.250*u)-r; q = np.maximum(d+.006, 0), np.maximum(np.abs(B-.030)-.030+.006, 0); return np.hypot(*q)-.006+np.minimum(np.maximum(d+.006, np.abs(B-.030)-.024), 0)
    s.put(pad, (.09, 0, -.14), (.32, .06, .31), .001)
    for i, Z in enumerate(np.arange(-.115, .30, .034)): s.box((.2, .006, Z), (.2, .016, .0065), .003, .002, how='cut')
    s.box((.2, .002, .062), (.2, .014, .034), .006, .004, how='cut'); s.put(lambda A, B, C: (.004*np.exp(-((B-.040)/.003)**2)).astype('f4'), (.08, .02, -.16), (.33, .06, .33), 0, 'push'); P, F = s.mesh(); out.append(Piece('sole', P, F, paint(P, SOLE, (ss(P[:, 1], .012, .0)*.4, '241f27')), 1700, gloss=.3, detail=.8))
    return out


# ---------------------------------------------------------------- what he wears over it
def opening(y): return np.interp(y, (.55, .75, .95, 1.12, 1.20, 1.34, 1.64, 1.72, 1.80), (.285, .262, .238, .205, .190, .172, .168, .135, .10))


def skirt_size(y):
    """Half the width of the robe, and how far it reaches ahead and behind, at a height."""
    k = (.55, .70, .90, 1.10, 1.22, 1.34, 1.50, 1.64, 1.72); return np.interp(y, k, (.455, .410, .345, .294, .272, .288, .300, .270, .19)), np.interp(y, k, (.215, .208, .200, .190, .182, .190, .178, .135, .09)), np.interp(y, k, (.285, .268, .238, .202, .180, .196, .205, .175, .12))


HEM = [(-3.1, .60), (-2.75, .575), (-2.45, .625), (-2.2, .60), (-1.8, .635), (-1.5, .615), (-1.2, .640), (-.8, .625), (0, .62), (.8, .628), (1.2, .637), (1.5, .612), (1.85, .636), (2.2, .598), (2.5, .628), (2.8, .572), (3.1, .60)]


def robe():
    c = Clay((-.58, .54, -.36), (.58, 1.80, .28), .0040)

    def coat(X, Y, Z):
        a, f, b = (v.astype('f4') for v in skirt_size(Y)); Z = Z-.005; d = np.where(Z > 0, f, b); q = np.sqrt((X/a)**2+(Z/d)**2)+1e-6; th = np.arctan2(X/a, Z/d); low = ss(Y, 1.16, .62)
        fold = low*(.034*np.cos(th*9+1.1*np.sin(th*2))+.020*np.cos(th*17+.8)*(np.abs(th) > .5)); return ((q-1-fold)*np.minimum(a, d)*(.92+.08/q)).astype('f4')
    c.put(coat, (-.52, .52, -.34), (.52, 1.74, .27), .001); c.ball((.275, 1.575, -.035), (.150, .118, .135), .05, both=True)
    c.line([(.315, 1.565, -.045, .124), (.362, 1.46, -.050, .134), (.388, 1.36, -.050, .130), (.396, 1.30, -.050, .126)], .035, both=True)
    c.box((.287, 1.275, -.04), (.007, .165, .20), .006, .012, turn=(0, 0, 3), how='cut', both=True)              # sleeves hang free of the sides
    # creases: from the armpits, off the shoulders, into the belt, and down the skirt
    for q, d, w in (([(.205, 1.50, .13, .1), (.225, 1.42, .15, 1), (.21, 1.34, .16, .8), (.20, 1.27, .16, .3)], .014, .014), ([(.245, 1.47, .11, .4), (.262, 1.40, .11, 1), (.255, 1.31, .10, .6)], .016, .013), ([(.19, 1.62, .11, .1), (.235, 1.56, .11, 1), (.268, 1.49, .09, .5)], .010, .013),
                    ([(.27, 1.49, -.14, .6), (.225, 1.42, -.19, 1), (.17, 1.36, -.20, .3)], .016, .015), ([(.27, 1.46, -.14, .6), (.24, 1.37, -.17, 1), (.20, 1.29, -.18, .3)], .015, .014), ([(.28, 1.43, -.12, .5), (.265, 1.33, -.14, 1), (.24, 1.26, -.15, .3)], .012, .012), ([(.12, 1.40, -.2, .1), (.15, 1.32, -.2, 1), (.14, 1.24, -.19, .8)], .010, .012),
                    ([(.30, 1.62, .07, .1), (.355, 1.555, .075, 1), (.40, 1.51, .05, .3)], .009, .012), ([(.275, 1.52, .09, .3), (.33, 1.47, .088, 1), (.40, 1.455, .06, .5)], .013, .012), ([(.28, 1.46, .08, .3), (.34, 1.41, .085, 1), (.42, 1.40, .05, .4)], .013, .012), ([(.31, 1.39, .07, .2), (.37, 1.365, .08, 1), (.44, 1.375, .03, .3)], .010, .010),
                    ([(.30, 1.52, -.16, .2), (.36, 1.46, -.18, 1), (.43, 1.44, -.13, .4)], .013, .012), ([(.31, 1.45, -.16, .2), (.37, 1.40, -.18, 1), (.44, 1.39, -.13, .4)], .012, .012), ([(.47, 1.53, -.05, .2), (.49, 1.47, -.02, 1), (.485, 1.42, .02, .4)], .008, .010), ([(.48, 1.50, -.10, .2), (.50, 1.44, -.08, 1), (.50, 1.39, -.04, .4)], .008, .010)): c.groove(q, d, w, both=True)
    for i, th in enumerate((.95, 1.25, 1.6, 1.95, 2.3, 2.6, 2.9)):
        a, f, b = skirt_size(1.14); D = f if np.cos(th) > 0 else b; A, F2, B2 = skirt_size(.92); E = F2 if np.cos(th) > 0 else B2; c.groove([(a*np.sin(th), 1.19, D*np.cos(th), .8), (a*np.sin(th)*1.03, 1.08, D*np.cos(th)*1.05, 1), (A*np.sin(th+.03), .92, E*np.cos(th+.03), .25)], .013, .011, both=True)
    outer = c.d.copy(); c.d = np.maximum(c.d, -(c.d+.0125))                                            # a shell, open in front, below and at the cuffs
    X, Y, Z = c.ax[0][:, None, None], c.ax[1][None, :, None], c.ax[2][None, None, :]; gap = opening(Y).astype('f4'); front = np.maximum(np.abs(X)-gap, -(Z-.03)); c.d = np.maximum(c.d, -front)
    th = np.arctan2(X, Z); hem = np.interp(th, *np.array(HEM).T).astype('f4')+.006*np.sin(th*31)*(np.abs(th) > .8); c.d = np.maximum(c.d, hem-Y)
    top = np.where((np.abs(X) > .31) & (Y < 1.40) & (Y > 1.13), (1.285+(np.abs(X)-.39)*.30)-Y, -1.); c.d = np.maximum(c.d, top.astype('f4')); hole = np.where(Y > 1.60, .105-np.sqrt((X/1.15)**2+(Z+.01)**2), -1.); c.d = np.maximum(c.d, hole.astype('f4')); c.d = np.maximum(c.d, Y-1.735)
    # hemmed edges along the opening
    P, F = c.mesh(); d = _sample(c, outer, P); x, y, z = P.T; ax = np.abs(x); inner = ss(d, -.0062, -.0095)*(z < 9)
    edge = np.abs(ax-opening(y)); trim = ss(edge, .006, .004)*(z > .03)
    a, f, b = skirt_size(y); th = np.arctan2(x/a, (z-.005)/np.where(z > .005, f, b)); s = th*.30; up = y-.60
    row = [(-.87, .028, .19, .024), (-.78, .032, .33, .044), (-.68, .027, .20, .026), (-.585, .032, .30, .044), (-.49, .026, .17, .024), (-.405, .032, .34, .046), (-.31, .026, .19, .026), (-.225, .027, .26, .030)]; row = row+[(-m, w, H, -l) for m, w, H, l in row]
    flame = ss(tongues(s, up, row, .070, .010), -.0026, .0026)
    back = (z < -.02) & (ax < .16); stripes = lambda v: (ss(v, .0675, .0625), ss(v, .0232, .0182)); w1, k1 = stripes(ax); w2, k2 = stripes(np.abs(z+.050)); arm = (ax > .2) & (y > 1.30) & ((y > 1.585-(ax-.25)*.9) | (ax > .40))
    C = paint(P, ORANGE, (flame, CREAM), (w1*back, CREAM), (k1*back, INK), (w2*arm, CREAM), (k2*arm, INK), (inner, LINING), (trim*.55*(1-inner), DEEP))
    out = [Piece('robe', P, F, C, 11500, gloss=.30, detail=.85)]
    # the crossed flags on his chest
    g = Clay((.17, 1.43, .02), (.30, 1.57, .24), .0013); G = np.stack(np.meshgrid(*g.ax, indexing='ij'), -1).reshape(-1, 3); g.d = _sample(c, outer, G).reshape(g.n).astype('f4')-.0042; g.d = np.maximum(g.d, -(g.d+.0075)); m = np.array([.236, 1.500]); g.d = np.maximum(g.d, (np.hypot(g.ax[0][:, None]-m[0], g.ax[1][None]-m[1])-.050)[:, :, None].astype('f4')); P, F = g.mesh(); bx, by = P[:, 0]-m[0], P[:, 1]-m[1]; br = np.hypot(bx, by); flag = np.zeros(len(P))
    for q in (-1, 1):
        u, v = q*bx*.62+by*.785, -q*bx*.785+by*.62; v = v-.0022*np.sin(u*170); box = ss(np.abs(v-.0115), .0125, .0117)*ss(np.abs(u-.018), .0170, .0162); flag = np.where(box > 0, box*((np.floor(u/.0068)+np.floor(v/.0062)) % 2), flag); flag = np.maximum(flag, ss(np.abs(v+.0016), .0019, .0011)*ss(np.abs(u), .036, .035))
    out.append(Piece('badge', P, F, paint(P, CREAM, (ss(br, .0452, .0440), INK), (flag*ss(br, .0425, .0415), CREAM)), 420, gloss=.35, detail=2.2))
    # rolled cuffs, lower on the inside of the arm
    k = Clay((.22, 1.15, -.24), (.57, 1.41, .14), .0030); k.put(lambda A, B, C: _cuff(A, B, C)[0], (.23, 1.16, -.23), (.565, 1.40, .13), .001)
    for a in np.linspace(0, 6.283, 9)[:-1]: q = [np.array([.392, 1.296, -.050])+_tilt(np.array([np.sin(a+t*.5)*.155, t*.085-.03, np.cos(a+t*.5)*.155])) for t in (0, .5, 1)]; k.groove([(*q[0], .2), (*q[1], 1), (*q[2], .3)], .007, .011)
    P, F = k.mesh(); r = np.hypot(P[:, 0]-.392, P[:, 2]+.05); out.append(Piece('cuff', P, F, paint(P, ORANGE, (ss(r, .131, .127)*1., LINING)), 1500, gloss=.30, detail=.9)); return out


def _sample(c, field, P):
    was, c.d = c.d, field; out = c.dist(P); c.d = was; return out


TILT = np.radians(17)
def _tilt(q): return np.array([q[0]*np.cos(TILT)-q[1]*np.sin(TILT), q[0]*np.sin(TILT)+q[1]*np.cos(TILT), q[2]])


def _cuff(X, Y, Z):
    x, y, z = X-.392, Y-1.296, Z+.050; u, v = x*np.cos(TILT)+y*np.sin(TILT), -x*np.sin(TILT)+y*np.cos(TILT); r = np.sqrt((u/1.02)**2+(z/.98)**2); q = np.abs(r-(.142+.10*v))-.004, np.abs(v)-.036
    return (np.sqrt(np.maximum(q[0], 0)**2+np.maximum(q[1], 0)**2)+np.minimum(np.maximum(*q), 0)-.0145).astype('f4'), v


def hood():
    c = Clay((-.33, 1.24, -.36), (.33, 1.83, .24), .0032)
    c.ball((0, 1.655, -.185), (.235, .125, .105), .02, power=2.3); c.ball((0, 1.600, -.215), (.165, .085, .085), .04)
    c.line([(.232, 1.700, .000, .040), (.205, 1.735, -.075, .046), (.120, 1.765, -.150, .046), (0, 1.775, -.175, .045)], .025, both=True)
    c.line([(.262, 1.700, -.030, .022), (.235, 1.690, -.110, .040), (.16, 1.66, -.20, .05)], .03, both=True)
    c.line([(.180, 1.30, .160, .017), (.182, 1.42, .174, .021), (.186, 1.53, .165, .027), (.192, 1.615, .120, .032), (.214, 1.685, .040, .040), (.225, 1.715, -.02, .044)], .02, both=True)                   # the collar down both sides
    c.ball((.238, 1.70, .02), (.022, .03, .04), .03, both=True)
    c.ball((0, 1.80, -.045), (.150, .13, .105), .02, how='cut'); c.line([(0, 1.62, -.0, .115), (0, 1.85, -.005, .135)], .01, 1, how='cut')
    for y, z, d in ((1.735, -.24, .010), (1.690, -.30, .014), (1.640, -.32, .013), (1.590, -.31, .010)): w = .20-.35*(1.735-y); c.groove([(w, y+.045, z+.10, .1), (w*.72, y+.012, z+.03, 1), (0, y-.022, z, 1), (-w*.72, y+.012, z+.03, 1), (-w, y+.045, z+.10, .1)], d, .013)
    for q in ([(.18, 1.36, .19, .1), (.184, 1.47, .19, 1), (.196, 1.58, .16, 1), (.226, 1.67, .09, .8), (.236, 1.72, .01, .3)], [(.21, 1.60, .14, .1), (.245, 1.67, .07, 1), (.250, 1.71, .0, .3)], [(.25, 1.73, -.03, .2), (.225, 1.745, -.10, 1), (.14, 1.775, -.18, .4)]): c.groove(q, .010, .010, both=True)
    P, F = c.mesh(); x, y, z = P.T; ax = np.abs(x); back = ss(z, -.13, -.16); inside = ((np.hypot(x/1.35, z+.035) < .118) & (y > 1.60))*1.
    return [Piece('hood', P, F, paint(P, ORANGE, (inside, LINING), (ss(ax, .0675, .0625)*back*(1-inside), CREAM), (ss(ax, .0232, .0182)*back*(1-inside), INK)), 3800, gloss=.30, detail=.85)]


def belt():
    c = Clay((-.26, 1.07, .06), (.26, 1.37, .34), .0020); arc = lambda x: .262-.95*x*x                    # the front of a car, bent round his waist
    line = lambda y, w, r, over=0., n=7: [(x, y, arc(x)+over, r) for x in np.linspace(-w, w, n)]
    D = Clay((-.26, 1.07, .06), (.26, 1.37, .34), .0022)
    for y, r in ((1.300, .020), (1.272, .024), (1.240, .026), (1.205, .026), (1.172, .022)): D.line([(x, y, z-.022, q) for x, y, z, q in line(y, .185, r)], .012, 2)
    P, F = D.mesh(); out = [Piece('grille housing', P, F, paint(P, '2a262e'), 900, gloss=.55, detail=.9)]
    c.line(line(1.150, .195, .0165, .008), .004, 2); c.line(line(1.148, .10, .012, .020), .006, 2)                                                       # bumper
    c.line(line(1.312, .150, .0125, .002), .004, 2); c.box((0, 1.327, .262), (.082, .0125, .020), .008, .006); c.box((0, 1.338, .262), (.060, .008, .012), .005, .004)
    for i, y in enumerate((1.288, 1.268, 1.248, 1.228, 1.208, 1.188)): c.line(line(y, .098, .0052, .010-.001*i), .001, 2)
    for s in (-1, 1):
        for k in range(32): a = k/32*6.283; b = (k+1)/32*6.283; p = lambda t, r: (s*.150+np.cos(t)*r, 1.243+np.sin(t)*r, arc(.150)+.026-s*np.cos(t)*r*.42*s*s*(1 if s > 0 else -1)); c.bar(p(a, .0455), p(b, .0455), .0085, k=.001); c.bar(np.array(p(a, .046))-(0, 0, .022), np.array(p(b, .046))-(0, 0, .022), .0100, k=.004)
    P, F = c.mesh(); out.append(Piece('grille', P, F, paint(P, CHROME), 5200, 1., .90, detail=1.2))
    g = Clay((-.22, 1.17, .16), (.22, 1.31, .33), .0018)
    for s in (-1, 1): g.ball((s*.150, 1.243, arc(.150)+.016), (.041, .041, .024), .001, turn=(0, s*22, 0))
    P, F = g.mesh(); x, y, z = P.T; r = np.hypot(np.abs(x)-.150, y-1.243); ribs = .5+.5*np.sin(x*1150); out.append(Piece('lamps', P, F, paint(P, GLASS, (ss(r, .012, .040)*.45, 'e6b96a'), (ribs*.16, 'c99a55'), (ss(r, .014, .006), 'ffffff')), 500, gloss=.95, detail=1))
    v = Clay((-.06, 1.08, .24), (.06, 1.27, .345), .0014)
    def shield(X, Y, Z):
        w = .037*np.clip((Y-1.104)/.070, 0, 1)**.72; q = np.maximum(np.abs(X)-w, np.maximum(1.100-Y, Y-1.236+.16*np.abs(X))); d = np.abs(Z-.292+.35*np.abs(X))-.010; return np.maximum(q*.8, d)
    v.put(shield, (-.045, 1.095, .26), (.045, 1.245, .315), .001); v.groove([(-.020, 1.222, .30), (-.018, 1.17, .30), (-.004, 1.122, .31)], .0030, .0030, 5, both=True); v.smooth(1)
    P, F = v.mesh(); out.append(Piece('crest', P, F, paint(P, CHROME, (np.exp(-((np.abs(P[:, 0])-.018*np.clip((P[:, 1]-1.115)/.07, 0, 1))/.0022)**2)*(P[:, 1] < 1.222)*.7, '4a4650')), 800, 1., .92, detail=1.2))
    # round the back: two tubes, held by riveted plates
    w = Clay((-.34, 1.12, -.26), (.34, 1.33, .24), .0024); ring = lambda y, a0, a1, r, n=30: [(.300*np.sin(t), y, .012-.214*np.cos(t) if np.cos(t) > 0 else .012-.225*np.cos(t), r) for t in np.linspace(a0, a1, n)]
    for y in (1.268, 1.205): w.line(ring(y, -2.30, 2.30, .0125), .002, 1)
    for s in (-1, 1):
        a = s*.60; q = (.300*np.sin(a), 1.236, .012-.214*np.cos(a)-.004); w.box(q, (.034, .072, .013), .007, .003, turn=(0, -np.degrees(np.arctan2(.214*np.sin(a), .300*np.cos(a))), 0))
    P, F = w.mesh(); out.append(Piece('belt tubes', P, F, paint(P, 'c9ccd3'), 2600, 1., .72, detail=.8))
    u = Clay((-.32, 1.14, -.25), (.32, 1.32, .22), .0026); u.line(ring(1.236, -2.35, 2.35, .040), .002, 1); u.put(lambda X, Y, Z: np.abs(np.sqrt((X/.290)**2+((Z-.012)/np.where(Z < .012, .204, .215))**2)-1)*.21-.0075, (-.31, 1.15, -.24), (.31, 1.31, .235), .003, how='keep'); u.box((0, 1.236, .20), (.12, .1, .1), .01, .002, how='cut'); P, F = u.mesh(); out.append(Piece('belt strap', P, F, paint(P, '2a252d'), 900, gloss=.5, detail=.7))
    b = Clay((-.26, 1.16, -.25), (.26, 1.31, -.08), .0014)
    for s in (-1, 1):
        a = s*.60; T = np.array([.300*np.cos(a), 0, .214*np.sin(a)]); T /= np.linalg.norm(T); m = np.array([.300*np.sin(a), 1.236, .012-.214*np.cos(a)]); N = np.array([T[2], 0, -T[0]])
        for i in (-1, 1):
            for j in (-1, 1): b.ball(m+T*i*.021+np.array([0, j*.056, 0])+N*.017, (.0075, .0075, .0075), .001)
    P, F = b.mesh(); out.append(Piece('rivets', P, F, paint(P, CHROME), 260, 1., .85, detail=.7)); return out


GROUPS = dict(robe=robe, hood=hood, belt=belt, head=head, hair=hair, trunk=trunk, arm=left_arm, bandage=bandage, leg=left_leg, shorts=shorts, boot=left_boot)


# ---------------------------------------------------------------- how it all moves
BONES = [('hips', None, (0, 1.026, .040)), ('spine', 'hips', (0, 1.215, .030)), ('chest', 'spine', (0, 1.42, .010)), ('neck', 'chest', (0, 1.69, -.010)), ('face', 'neck', (0, 1.745, .005)), ('jaw', 'face', (0, 1.808, .010))]
for i, s_ in enumerate((-1, 1)): BONES += [(f'clavicle{i}', 'chest', (s_*.10, 1.625, -.02)), (f'arm{i}', f'clavicle{i}', (s_*.315, 1.555, -.040)), (f'elbow{i}', f'arm{i}', (s_*.388, 1.255, -.045)), (f'hand{i}', f'arm{i}', (s_*.388, 1.255, -.045)), (f'wrist{i}', f'hand{i}', (s_*.412, 1.050, -.015))]
for i, s_ in enumerate((-1, 1)): BONES += [(f'leg{i}', 'hips', (s_*.120, .945, .030)), (f'knee{i}', f'leg{i}', (s_*.168, .598, .035)), (f'shin{i}', f'leg{i}', (s_*.168, .598, .035)), (f'foot{i}', f'shin{i}', (s_*.193, .150, -.005))]
BONES += [('cloth0', 'hips', (0, 1.09, -.17)), ('hem0', 'cloth0', (0, .84, -.225))]
NAMES = [b[0] for b in BONES]; PAIRS = {'cuff', 'arm', 'bandage', 'tights', 'boot', 'boot cuff', 'buckles', 'laces', 'eyelets', 'toe cap', 'sole'}


def hang(p, Q):
    """Which bones the points of a piece follow, and how much."""
    x, y, z = Q.T.astype(float); ax = np.abs(x); o = np.zeros(len(Q)); w = {}; n = p.name; left = x > 0
    def add(b, v): w[b] = w.get(b, o)+v
    def sides(b, v, soft): t = ss(x, -soft, soft); add(b+'1', v*t); add(b+'0', v*(1-t))
    def torso(v): a, b = ss(y, 1.08, 1.24), ss(y, 1.24, 1.44); add('hips', v*(1-a)); add('spine', v*a*(1-b)); add('chest', v*a*b)
    if p.part == 'face':
        J = o
        if n == 'lower teeth': J = o+1
        elif n == 'head': k = np.clip(x/.063, -1, 1); line = 1.7875+.021*k*k+.003*k; J = ss(line-y, -.004, .006)*ss(z, -.030, .060)
        low = ss(y, 1.775, 1.735)*ss(z, .02, -.05)*(n in ('head', 'hair'))*.4; add('jaw', J*(1-low)); add('neck', low); add('face', (1-J)*(1-low)); return w
    if n in ('arm', 'bandage'):
        t = ss(y, 1.335, 1.185); u = ss(y, 1.105, 1.02); add('arm1', (1-t)**2); add('elbow1', 2*t*(1-t)); add('hand1', t*t*(1-u)); add('wrist1', t*t*u); return w
    if n == 'cuff': add('arm1', o+.85); add('elbow1', o+.15); return w
    if n == 'tights': t = ss(y, .69, .51); h = ss(y, .93, 1.05); add('hips', h); add('leg1', (1-h)*(1-t)**2); add('knee1', (1-h)*2*t*(1-t)); add('shin1', (1-h)*t*t); return w
    if n in ('boot', 'laces', 'eyelets', 'toe cap', 'sole', 'boot cuff', 'buckles'): f = o+1 if n in ('sole', 'toe cap') else ss(y, .215, .125); add('foot1', f); add('shin1', 1-f); return w
    if n == 'shorts': L = ss(y, 1.06, .86)*.92; add('hips', 1-L); sides('leg', L, .05); return w
    if n in ('grille housing', 'grille', 'lamps', 'crest', 'belt tubes', 'belt strap', 'rivets'): add('spine', o+.5); add('hips', o+.5); return w
    if n == 'hood': torso(1-.0*o); return w
    if n == 'trunk': k = ss(y, 1.67, 1.745)*(ax < .14); A = ss(ax, .24, .32); C = ss(ax, .08, .26)*(1-A)*.6*ss(y, 1.44, 1.56); torso((1-k)*(1-A)*(1-C)); add('neck', k); sides('clavicle', (1-k)*(1-A)*C, .02); sides('arm', (1-k)*A, .02); return w
    h = ss(y, 1.40, 1.56); A = ss(ax, .286-.075*h, .290+.085*h)*ss(y, 1.12, 1.16); C = ss(ax, .08, .27)*.6*ss(y, 1.42, 1.56); L = ss(y, 1.10, .78)*.74; k = ss(z, -.02, -.17)*ss(y, 1.12, .98); q = ss(y, 1.0, .74); up = ss(y, 1.04, 1.12)
    torso((1-A)*(1-C)*up); sides('clavicle', (1-A)*C*up, .02); sides('arm', A, .02); d = (1-A)*(1-up); add('cloth0', d*k*(1-q)); add('hem0', d*k*q); add('hips', d*(1-k)*(1-L)); sides('leg', d*(1-k)*L, .15); return w


def moves():
    """The expressions, as what they do to points of the face."""
    g = lambda Q, c, s: np.exp(-(((np.abs(Q[:, 0])-c[0])/s[0])**2+((Q[:, 1]-c[1])/s[1])**2+((Q[:, 2]-c[2])/s[2])**2)); v = lambda m, *d: m[:, None]*np.array(d); side = lambda Q: np.sign(Q[:, 0])
    def blink(Q, n): e = n == 'eyes'; m = g(Q, (.033, 1.8535, .110), (.024, .0062, .03))*~e*(n == 'head'); l = g(Q, (.033, 1.8325, .110), (.022, .0040, .03))*(n == 'head'); return v(m, 0, -.0145, .0030)+v(l, 0, .0040, .0010)
    def focus(Q, n): b = (n == 'brows')*1.; m = g(Q, (.030, 1.866, .118), (.034, .012, .04))*(n == 'head'); q = v(b+m*.8, 0, -.0052, .0008); q[:, 0] -= side(Q)*(b+m*.6)*.0022; return q
    def surprise(Q, n): b = (n == 'brows')*1.; m = g(Q, (.034, 1.872, .112), (.040, .014, .05))*(n == 'head'); l = g(Q, (.033, 1.8545, .110), (.024, .0050, .03))*(n == 'head'); return v(b+m*.8, 0, .0095, -.0015)+v(l, 0, .0030, 0)
    def look(Q, n): m = (n == 'eyes')*ss(Q[:, 2], .085, .108); return v(m, .0062, 0, -.0005)
    def shout(Q, n): h = n == 'head'; up = g(Q, (.028, 1.806, .135), (.045, .010, .04))*h; low = g(Q, (.028, 1.772, .135), (.045, .012, .04))*h; c = g(Q, (.055, 1.822, .09), (.022, .016, .04))*h; return v(up+(n == 'upper teeth')*.6, 0, .0040, 0)+v(low+(n == 'lower teeth')*.7, 0, -.0060, 0)+v(c, 0, .0050, .0020)
    return dict(Blink=blink, Focus=focus, Surprise=surprise, Look=look, Shout=shout)


def store(path, pieces):
    np.savez(path, n=len(pieces), **{f'{i}.{k}': np.asarray(v) for i, p in enumerate(pieces) for k, v in dict(P=p.P, T=p.T, C=p.C).items()}, meta=np.array([repr((p.name, p.keep, p.metal, p.gloss, p.part, p.detail)) for p in pieces]))


def restore(path):
    d = np.load(path); out = []
    for i, m in enumerate(d['meta']): name, keep, metal, gloss, part, detail = eval(str(m), {}); out.append(Piece(name, d[f'{i}.P'], d[f'{i}.T'], d[f'{i}.C'], keep, metal, gloss, part=part, detail=detail))
    return out


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:]
    if args[0] == 'make':
        import time
        for g in args[1].split(','): t = time.time(); q = GROUPS[g](); store(f'{args[2]}/{g}.npz', q); print('made', g, round(time.time()-t, 1), 's', [(p.name, len(p.T)) for p in q])
    if args[0] == 'bake':
        from bake import bake
        pieces = [p for g in GROUPS for p in restore(f'{args[1]}/{g}.npz')]
        for p in pieces: p.mirror = p.name in PAIRS
        bake('hellblock', pieces, args[2], NAMES, size=int(args[3]) if len(args) > 3 else 2048, skin=hang, expressions=moves(), swap=[NAMES.index(b[:-1]+str(1-int(b[-1]))) if b[-1] in '01' and b[:-1] not in ('cloth', 'hem') else i for i, b in enumerate(NAMES)],
             extra=dict(driver='hellblock', bones=BONES, stand=1.026, grip=[[s*.404, .900, .012] for s in (-1, 1)], chains=[dict(bones=['cloth0', 'hem0'], tip=[0, .60, -.27], kind='cloth', side=1, soft=.9)]))
