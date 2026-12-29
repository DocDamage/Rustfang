"""Wardrobe and creature parts shared by the Nightmares' drivers. Pixels are those of the figure's page (see sheet.page)."""
import copy
from circus import *

ALL = [(-9e3, -9e3), (9e3, -9e3), (9e3, 9e3), (-9e3, 9e3)]          # an `area` for heads that are drawn all over
def side_arm(f, grow=4., colour=None, start=0.):
    """The outline of the arm in the side drawing, to paint out of the cloth behind it."""
    A = f.follow(np.asarray(f.arm_side, 'f'), 5.); m = A['s'] >= start; c, n = A['c'][m], A['n'][m]; L, R = A['L'][m][:, None]+grow, A['R'][m][:, None]+grow; return [('side', np.vstack([c-n*L, (c+n*R)[::-1]]), *(() if colour is None else (colour,)))]
def bun(f, name, c, r, bones, color, strands=9, half=8., q=1):
    """A ball of braided hair at the side of the head."""
    f.blob(name, c, r, bones, f.cloth(hexed(color)*.8, .4, 6), 'face', n=13, seg=20, density=1.2); p = f.ringed(hexed(color)*1.2, .42, 12)
    for i in range(strands):
        a = 2*np.pi*i/strands; f.rod(f'{name} braid {i}', [(c[0]+q*np.sign(np.cos(t))*r[0]*.96*np.abs(np.cos(t)), c[1]+r[1]*.96*np.sin(t)*np.cos(a+.7*np.cos(t)), c[2]+r[2]*.96*np.sin(t)*np.sin(a+.7*np.cos(t))) for t in np.linspace(.12, 3.0, 8)], [half*.5, half*.9, half, half*1.05, half*1.05, half, half*.9, half*.5], bones, p, section='face', seg=7, n=20, density=.9)
def halves(f, rows, grow=0.):
    """(row, half width, front, back) about the middle of the front view, as ring rows."""
    return [(r[0], f.middle('front', r[0])-r[1]-grow, f.middle('front', r[0])+r[1]+grow, r[2]-grow, r[3]+grow, *r[4:]) for r in rows]
def box(f, name, c, r, bones, paint=None, power=5., **kw):
    """A bag, a tin or a buckle: a squared-off lump at (x, row, side column) with half sizes (across, up, along)."""
    return f.blob(name, c, r, bones, paint, power=power, **{'n': 11, 'seg': 20, 'crease': 50, 'density': 1.2, **kw})
def dial(f, name, a, b, r, bones, face, rim, section='body', seg=26):
    """A round case from `a` to `b` whose front carries a picture: gauges, lamps, coins. `face` paints by (x, y) from -1 to 1."""
    A, B = f.at(*a), f.at(*b); T = unit(B-A); S = unit(np.cross([0, 1, 0], T)); U = np.cross(T, S)
    def front(t): d = (t.P-B)/(r*f.k); return face(d@S, d@U)
    f.drum(name, a, b, [(0, r*.72), (.12, r*.94), (.86, r), (1, r*.96)], bones, f.metal(rim, 1.35), section, seg=seg)
    e = tuple(np.asarray(b, 'f')+(np.asarray(b, 'f')-np.asarray(a, 'f'))*.06); f.drum(name+' face', b, e, [(-.6, r*.8), (1, r*.84)], bones, front, section, seg=seg, density=1.6)
def pressure(needle=.6, paper=0xeadfc4):
    """The white face of a steam gauge, with its hand at `needle` radians."""
    p = hexed(paper)
    def face(x, y):
        a, r = np.arctan2(x, y), np.hypot(x, y); c = np.broadcast_to(p, (*x.shape, 3)); t = np.abs(np.modf(np.abs(a)/(np.pi/6)+.5)[0]-.5)*np.pi/6
        c = ink.over(c, INK, ink.cover(t*r-.018, .02)*((r > .6) & (np.abs(a) < 2.6))); c = ink.over(c, rgb(0xa8322a), ink.cover(np.abs(r-.74)-.05, .02)*(a > 1.3)*(a < 2.5))
        d = x*np.cos(needle)-y*np.sin(needle); e = x*np.sin(needle)+y*np.cos(needle); c = ink.over(c, INK, ink.cover(np.abs(d)-np.clip(.085-.1*e, 0, .1), .02)*(e > -.25)*(e < .66)); return ink.over(ink.over(c, INK, ink.cover(r-.13, .02)), INK, ink.cover(.92-r, .03))
    return face
def cable(f, name, pts, half, bones, color, turns=1, spread_=(5, 0, 4), n=None, **kw):
    """Loops of rope or hose: the same path `turns` times, a little apart."""
    for i in range(turns):
        d = i-(turns-1)/2; f.rod(f'{name} {i}', [(x+d*spread_[0], y+d*spread_[1], z+d*spread_[2]) for x, y, z in pts], [half]*len(pts), bones, f.ringed(color, .55, len(pts)*4) if isinstance(color, int) else color, n=n or 6*len(pts), **kw)
def rope(f, name, pts, half, bones, color=0xb08a4e, twist=26, section='body', n=None, **kw):
    """Laid rope: slanting strands along a tube."""
    c0 = hexed(color)
    def paint(t):
        v = t.get('along')*twist+t.get('angle')/np.pi*1.; g = np.abs(np.modf(np.abs(v)+50)[0]-.5); c = ink.over(np.broadcast_to(c0, t.P.shape), c0*.6, ink.cover(.33-g, .1)); return ink.over(c, INK, ink.cover(.45-g, .04))
    return f.rod(name, pts, [half]*len(pts), bones, paint, section=section, n=n or 7*len(pts), **kw)
def claws(f, name, roots, long, half, bones, color, curl=(0, -.7, .5), out=(0, 0, 1), section='body', seg=7):
    """Talons: from each root (x, row, side column) along `out`, bending towards `curl`; both in the game's axes."""
    o, c = unit(np.asarray(out, 'f')), np.asarray(curl, 'f'); k = f.k
    for i, r in enumerate(roots):
        p = f.at(*r); d = o if len(o.shape) == 1 else o[i]; L = long*k; g = tube(f'{name} {i}', [p-d*half*k, p+d*L*.4+c*L*.08, p+d*L*.75+c*L*.3, p+unit(d+c)*L], np.array([.95, .85, .5, .04])*half*k, seg, n=9, section=section, bones=bones, paint=f.metal(color, 1.15), density=.9); f.add(g)
def hand(f, q, size, paint, claw=None, spread_=1., skin=None, wide=1., fingers=4, bend=.6, drop=0.):
    """A big open-knuckled hand for creatures: a palm and long curled fingers that still close round the grip. `claw` (length, colour)."""
    f.hands(size, 0x888888, sides=(q,), paint=paint, wide=wide, claw=claw)
def fringe(f, name, ring, long, half, n, bones, paint, seed=1, out=.25, jitter=.4, section='body', flat=.25, sway=.15, thick=1.):
    """Rags hanging from a curve of (x, row, side column): torn hems, moss, moult."""
    p = curve([f.at(*q) for q in ring], 300); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); r = np.random.default_rng(seed); mid = p.mean(0); k = f.k
    for i in range(n):
        s = d[-1]*(i+.5+r.uniform(-.2, .2))/n; c = np.array([np.interp(s, d, p[:, j]) for j in range(3)]); o = c-mid; o[1] = 0; o = unit(o); L = long*k*(1+r.uniform(-jitter, jitter)); w = half*k*(1+r.uniform(-.25, .25)); side = r.uniform(-sway, sway)*L*np.array([o[2], 0, -o[0]])
        pts = [c-o*7*k+np.array([0, L*.08, 0]), c+o*L*out*.12-np.array([0, L*.12, 0])+side*.2, c+o*L*out*.55-np.array([0, L*.5, 0])+side, c+o*L*out-np.array([0, L, 0])+side*1.6]
        f.add(tube(f'{name} {i}', pts, [w*.2, w*.85, w*.9, w*.06], 6, flat=flat*thick, up=o, n=7, section=section, bones=bones, paint=paint(i) if paint.__code__.co_varnames[0] == 'seed' else paint, crease=70, density=.8))
def pelt(f, base, deep, gap=9., long=.55, light=None):
    """Short fur drawn as pen strokes running down the body."""
    base, deep = hexed(base), hexed(deep); light = np.clip(base*1.25+.05, 0, 1) if light is None else hexed(light)
    def paint(t):
        P = t.P/f.k; a = (P[..., 0]+P[..., 2])*.8; row = P[..., 1]/(gap*2.4); i = np.floor(row); h = lambda s: np.modf(np.abs(np.sin(i*12.99+s*78.2)*43758.5))[0]; u = a/gap+h(1.)*7; j = np.floor(u+.5); z = np.modf(np.abs(np.sin(i*4.1+j*91.7)*9631.3))[0]; v = row-i
        lean = (v-.5)*.35*(z-.5)*2; w = np.abs(u-j-lean)*gap; m = ink.cover(w-.95*np.sin(np.pi*np.clip((v-.1)/(long+.35*z), 0, 1)), .7); c = ink.over(np.broadcast_to(base, t.P.shape), deep, m*(z > .25)); return ink.over(c, light, m*(z <= .16))
    return paint
def grown(art, pelt_, mask):
    """`art` where the mask says so, fur elsewhere."""
    return lambda t: np.where(mask(t)[..., None], art(t), pelt_(t))
def button(f, name, view, x, y, r, on, bones, color=GOLD, up=4.): f.blob(name, f.lie(on, view, [(x, y)], up*.5)[0], (r, r, up+1), bones, f.metal(color, 1.35), n=6, seg=10)
def tail_of(f, name, pts, half, bones, paint, kind='hair', side=1, soft=.8, links=3, parent='hips', n=30, flat=1., **kw):
    """A tail on its own swinging bones."""
    p = np.asarray(pts, 'f'); at = np.linspace(0, len(p)-1, links+1); joints = [tuple(np.interp(a, np.arange(len(p)), p[:, j]) for j in range(3)) for a in at]
    w = chain(f, [f'{name}{i}' for i in range(links)], parent, joints, kind, side, soft); f.rod(name, pts, half, w, paint, n=n, flat=flat, **kw); return w
def snout(f, name, pts, half, color, flat=1., bones='face', paint=None, seg=16, n=18, edge=.5, power=2., **kw):
    """A long nose or muzzle through (x, row, side column): the side drawing on its flanks, plain colour elsewhere."""
    return f.rod(name, pts, half, bones, paint or f.profiled(color, edge), section='face', seg=seg, n=n, flat=flat, up=(0, 1, .2), **kw)
def daisy(f, name, c, r, axis, bones, petal=0xf0e8d8, core=0xd8a030, n=9, droop=0., section='face'):
    T = unit(np.asarray(axis, 'f')); U = unit(np.cross(T, [.3, .1, 1])); S = np.cross(T, U); C = f.at(*c); k = f.k; p = f.cloth(petal, .72, 6)
    for i in range(n):
        a = 2*np.pi*i/n; d = U*np.cos(a)+S*np.sin(a); L = r*(1+.12*np.sin(i*2.4)); f.add(tube(f'{name} petal {i}', [C+d*r*.12*k, C+d*L*.55*k+T*2*k-np.array([0, droop*L*.25*k, 0]), C+d*L*(1-droop*.35)*k-np.array([0, droop*L*.8*k, 0])], np.array([.1, .24, .12])*r*k, 6, flat=.25, up=T, n=6, section=section, bones=bones, paint=p, crease=70, density=.9))
    f.blob(name+' heart', c, (r*.26,)*3, bones, f.cloth(core, .55, 5), section, n=7, seg=10)
def wheel(f, name, c, axis, R, wide, bones, section='face', spokes=12, paddles=12, color=0x5a3f34, rim=5., lip=0x7a5444):
    """A riverboat's paddle wheel: two rims, spokes and boards, turning about `axis`."""
    T = unit(np.asarray(axis, 'f')); U = unit(np.cross(T, [0, 1, .1])); S = np.cross(T, U); C = f.at(*c); k = f.k; iron, board = f.metal(lip, 1.3), f.cloth(color, .5, 8)
    for i, s in enumerate((-.5, .5)): f.add(torus(f'{name} rim {i}', C+T*s*wide*k, T, R*k, rim*k, 36, 6, section=section, bones=bones, paint=iron)); f.add(torus(f'{name} inner rim {i}', C+T*s*wide*k, T, R*.3*k, rim*.7*k, 20, 6, section=section, bones=bones, paint=iron))
    for i in range(spokes):
        a = 2*np.pi*i/spokes; d = U*np.cos(a)+S*np.sin(a)
        for s in (-.5, .5): f.add(tube(f'{name} spoke {i} {s}', [C+T*s*wide*k+d*R*.12*k, C+T*s*wide*k+d*R*.98*k], np.array([rim*.75, rim*.6])*k, 5, n=2, section=section, bones=bones, paint=iron, density=.7))
    for i in range(paddles):
        a = 2*np.pi*(i+.5)/paddles; d = U*np.cos(a)+S*np.sin(a); e = np.cross(T, d); f.add(tube(f'{name} board {i}', [C-T*wide*.62*k+d*R*1.04*k, C+T*wide*.62*k+d*R*1.04*k], np.array([1, 1])*R*.17*k, 8, flat=.22, up=e, n=2, power=5., section=section, bones=bones, paint=board, crease=40, density=.8))
    f.add(tube(name+' hub', [C-T*wide*.62*k, C+T*wide*.62*k], np.array([R*.16, R*.16])*k, 12, n=3, section=section, bones=bones, paint=iron))
def wings(f, name, outline, depth, bones, view='back', thick=3., inner=None, density=1.3, n=80, rings=9, mirror=False):
    """One wing or half of a cloak cut from the back drawing: that drawing on both sides, darker within (or `inner`, a paint).
    `mirror` hangs the same drawing on the other side."""
    o = np.asarray(outline, 'f'); k = f.k; s = 1 if view == 'front' else -1; hand_ = -1 if mirror else 1; drawn = lambda t: f.tone(f.sheet.sample(*f.pixels(t, 'px'), art=f.sheet.cloth()))
    def place(u, v, w): u, v = np.broadcast_arrays(np.asarray(u, 'f'), np.asarray(v, 'f')); x = hand_*s*(u-f.middle(view, v)); return np.stack([x*k, f.Y(v), f.Z(depth(x, v))+s*w*k], -1)
    g = plate(name, o, thick, place, bevel=.93, rise=0, rings=rings, n=n, bones=bones, paint=drawn, crease=60, density=density)
    m = normals(g).reshape(-1, 3).mean(0); g.flip = not g.flip if m[2]*s < 0 else g.flip; f.add(g); px = g.attrs['px'][:-1]
    under = Grid(name+' inside', place(px[..., 0], px[..., 1], 0*px[..., 0]), bones=bones, density=density*.8, crease=60, flip=not g.flip, tags=('lining',))
    under.attrs['px'] = px; under.paint = inner or (lambda t: drawn(t)*np.array([.8, .74, .82], 'f')); f.grids.append(under); return g
def limb(f, name, pts, half, parent, paint, side, soft=.4, links=3, claw=None, size=1., n=28):
    """A spare arm or leg on its own bones, which lag a little behind the body. `claw` (length, half width, colour) ends it in a hand."""
    p = np.asarray(pts, 'f'); at = np.linspace(0, len(p)-1, links+1); J = [tuple(np.interp(a, np.arange(len(p)), p[:, j]) for j in range(3)) for a in at]; w = chain(f, [f'{name}{i}' for i in range(links)], parent, J, 'hair', side, soft); f.rod(name, pts, half, w, paint, n=n, seg=9)
    if claw:
        T = unit(f.at(*p[-1])-f.at(*p[-2])); U = unit(np.cross(T, [0, .2, 1])); E = f.at(*p[-1]); k = f.k; h = half[-1]
        f.blob(name+' palm', tuple(p[-1]), (h*1.5, h*1.5, h*1.9), w, paint, n=7, seg=10); V = np.cross(T, U)
        for i, a in enumerate((-.75, -.25, .25, .75, 1.5)): d = unit(T+V*a*.55+U*(.5 if i == 4 else .0)); L = claw[0]*(.75 if i == 4 else 1.)*k; f.add(tube(f'{name} claw {i}', [E+d*h*.8*k, E+d*L*.5+V*a*L*.08, E+d*L*.75-U*L*.1, E+unit(d-U*.5)*L], np.array([1, .9, .6, .05])*claw[1]*k, 6, n=9, bones=w, paint=paint if len(claw) < 3 else f.metal(claw[2], 1.15), density=.9))
    return w
def shoe_lace(f, name, q, y0, y1, n, bones, color=0xb99a62, half=2.2, w=16, view='front'):
    """Laces crossing up the front of a boot, lying on the leg's own surface."""
    X, rows, L, R, F, B, *_ = f.leg_art[q, 'front']['made']; at = lambda y: np.interp(y, rows, F)-2; p = f.cloth(color, .6, 6)
    for i in range(n):
        a, b = y0+(y1-y0)*i/n, y0+(y1-y0)*(i+1)/n
        for s in (-1, 1): f.rod(f'{name} {q} {i} {s}', [(X-s*w, a, at(a)+w*.3), (X, (a+b)/2, at((a+b)/2)), (X+s*w, b, at(b)+w*.3)], [half]*3, bones, p, seg=5, n=6)
    for s in (-1, 1): f.rod(f'{name} bow {q} {s}', [(X, y0, at(y0)), (X+s*w*1.3, y0-w*.7, at(y0)-4), (X+s*w*1.5, y0+w*.6, at(y0)-3), (X, y0, at(y0)-2)], [half]*4, bones, p, seg=5, n=14); f.rod(f'{name} end {q} {s}', [(X, y0, at(y0)-2), (X+s*w*.9, y0+w*1.4, at(y0+w)-3), (X+s*w*1.1, y0+w*2.4, at(y0+w*2)-1)], [half, half, half*.6], bones, p, seg=5, n=8)
def pulley(f, name, c, r, wide, bones, color=0x9a6a34, axis=(1, 0, .3)):
    """A ship's block: two wooden cheeks, the sheave between them and its pin."""
    T = unit(np.asarray(axis, 'f')); C = np.asarray(c, 'f'); d = np.array([T[0], -T[1], -T[2]])
    for s in (-1, 1): f.drum(f'{name} cheek {s}', tuple(C+d*s*wide*.35), tuple(C+d*s*wide), [(0, r*.9), (.3, r), (.8, r*.96), (1, r*.8)], bones, f.ringed(color, .6, 5), seg=22, squash=1.12)
    f.drum(name+' sheave', tuple(C-d*wide*.4), tuple(C+d*wide*.4), [(0, r*.8), (1, r*.8)], bones, f.flat(0x33241c), seg=18, squash=1.12); f.drum(name+' pin', tuple(C-d*wide*1.25), tuple(C+d*wide*1.25), [(0, r*.16), (.1, r*.26), (.9, r*.26), (1, r*.16)], bones, f.metal(0x5a463a, 1.4), seg=10)
def curls(f, name, c, r, roots, size, half, paint, bones='face', turns=.72, seed=1, section='face', way=None):
    """Kiss curls standing off a mass of hair (centre `c`, half sizes `r`). `roots` lists (degrees round from the face, degrees up)."""
    g = np.random.default_rng(seed); C, R = np.asarray(c, 'f'), np.asarray(r, 'f')
    for i, (a, b) in enumerate(roots):
        a, b = np.radians(a+g.uniform(-6, 6)), np.radians(b+g.uniform(-5, 5)); d = np.array([np.sin(a)*np.cos(b), -np.sin(b), -np.cos(a)*np.cos(b)]); t = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); t /= np.linalg.norm(t); down = np.cross(t, d); down *= np.sign(down[1]) or 1; e = down*.6+t*(way or (1 if d[0] > 0 else -1))*(-1 if d[2] < 0 else 1)*g.uniform(.3, 1.); e /= np.linalg.norm(e)
        L = size*g.uniform(.8, 1.2); p = C+d*R*.95; q = [p-e*L*.7-d*L*.25]+[p+L*(d*np.sin(w)*.95+e*(1-np.cos(w))*.9) for w in np.linspace(0, 2*np.pi*turns, 7)]; f.lock(q, np.array([.7, 1, 1, .92, .78, .6, .36, .05])*half, paint, bones, flat=.62, up=tuple(np.cross(d, e)*[1, -1, -1]), seg=7, name=f'{name} {i}', section=section, n=16)
def roll(f, name, c, r, axis, bones, color, section='face', turns=2.2, half=.27):
    """A rolled curl seen end on: a ball with a coil wound into it, facing `axis`."""
    T = unit(np.asarray(axis, 'f')); U = unit(np.cross(T, [.1, 1, .2])); S = np.cross(T, U); p = f.ringed(hexed(color)*1.15, .45, 14); C = np.asarray(c, 'f'); px = lambda v: np.array([v[0], -v[1], -v[2]]); f.blob(name, c, (r*.86,)*3, bones, f.cloth(hexed(color)*.8, .5, 7), section, n=9, seg=16, density=1.1)
    w = np.linspace(0, 1, 26); f.rod(name+' coil', [tuple(C+px(T)*r*(.15+.75*v)+(px(U)*np.cos(v*2*np.pi*turns)+px(S)*np.sin(v*2*np.pi*turns))*r*(1-v*.86)*.86) for v in w], r*half*(1-.45*w), bones, p, section=section, n=52, seg=7, density=.9)
def bellhorn(f, name, a, b, r0, r1, bones, color=0xc99a3c, section='body', seg=26, up=(0, 1, 0)):
    """The open horn of a phonograph from `a` to the middle of its mouth `b`: flared outside, dark down its throat."""
    base = hexed(color); A, B = f.at(*a), f.at(*b); T = unit(B-A); long = np.linalg.norm(B-A)/f.k; out = f.metal(color, 1.35); U = unit(np.cross(T, [.2, 1, .1])); S = np.cross(T, U)
    def paint(t):
        d = (t.P-A)/f.k; u = d@T/long; q = np.hypot(d@U, d@S); inner = q < np.interp(u, s, w)-1.6; w_ = np.arctan2(d@U, d@S); g = np.abs(np.modf(np.abs(w_)*7/np.pi*2)[0]-.5); c = ink.over(base*(.45+.75*np.clip(q/r1, 0, 1))[..., None], base*.5, ink.cover(g-.09, .03)); c = ink.over(c, rgb(0x3a2412), np.clip(1.25-q/(r1*.34), 0, 1)); return np.where(inner[..., None], c, out(t))
    s = np.array([0, .35, .6, .78, .9, .97, 1.]); w = r0+(r1-r0)*np.array([0, .08, .22, .44, .7, .9, 1.]); f.drum(name, a, b, [*zip(s, w), (1.02, r1*.97), (.99, r1*.9), (.9, r1*.62), (.76, r1*.36), (.6, r0+(r1-r0)*.1)], bones, paint, section, seg=seg, up=up, density=1.2)
def pleated(f, color, gap=16., dark=.6):
    """Deep folds running down the inside of a cloak cut from a drawing (see `wings`)."""
    c0 = hexed(color)
    def paint(t):
        p = t.get('px'); u = (p[..., 0]+.10*np.sin(p[..., 1]*.013)*60)/gap; h = np.modf(np.abs(np.sin(np.floor(u)*12.9)*437.5))[0]; g = np.abs(np.modf(u+50)[0]-.5); c = ink.over(np.broadcast_to(c0, t.P.shape), c0*dark, ink.cover(g-.1-.16*h, .05)); return ink.over(c, INK, ink.cover(g-.02-.03*h, .012))
    return paint
def vertebrae(f, name, pts, n, size, bones, color=0xcdb48a, back=(0, .2, -1), spine=1.5, wing=1.1, taper=.55, section='body', big=None):
    """A bare backbone along (x, row, side column): drums with a spike behind and one to each side, smaller towards the end."""
    p = curve([f.at(*q) for q in pts], 400); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); k = f.k; paint = f.cloth(color, .62, 8); B = back if callable(back) else (lambda s: back)
    for i in range(n):
        s = (i+.5)/n; j = min(int(np.searchsorted(d, s*d[-1])), len(p)-2); c, T = p[j], unit(p[j+1]-p[j-1] if j else p[1]-p[0]); z = np.asarray(B(s), 'f'); O = unit(z-T*np.dot(z, T)); S = np.cross(T, O); r = size*k*((1-(1-taper)*s) if big is None else np.interp(s, np.linspace(0, 1, len(big)), big)); h = d[-1]/n*.36
        f.add(tube(f'{name} drum {i}', [c-T*h, c-T*h*.6, c, c+T*h*.6, c+T*h], np.array([.8, .95, .72, .95, .8])*r, 8, n=7, section=section, bones=bones, paint=paint, density=.8))
        f.add(tube(f'{name} spike {i}', [c+O*r*.4, c+O*r*(1+spine*.5)+T*r*.1, c+O*r*(1+spine)-T*r*.25], np.array([.5, .34, .3 if spine < 1.2 else .1])*r, 6, n=5, section=section, bones=bones, paint=paint, density=.8, flat=.7))
        if wing:
            for q in (-1, 1): f.add(tube(f'{name} wing {i} {q}', [c+S*q*r*.4, c+S*q*r*(1+wing*.5)+O*r*.25, c+S*q*r*(1+wing)+O*r*.5], np.array([.44, .26, .34])*r, 6, n=5, section=section, bones=bones, paint=paint, density=.8, flat=.7))
def bee(f, name, c, size, bones, turn=0., section='face'):
    """One of the swarm, hanging in the air."""
    C = np.asarray(c, 'f'); s, z = np.sin(turn), np.cos(turn); A, B = tuple(C-np.array([s, .1, z])*size), tuple(C+np.array([s, .1, z])*size); f.drum(name, A, B, [(0, size*.2), (.25, size*.5), (.6, size*.55), (1, size*.25)], bones, lambda t: ink.over(np.broadcast_to(rgb(0xd89a2a), t.P.shape), INK, ink.cover(.22-np.abs(np.modf(t.get('along')*3.5)[0]-.5), .05)), section, seg=8); f.blob(name+' head', tuple(C+np.array([s, .1, z])*size*1.15), (size*.32,)*3, bones, f.flat(0x2a1e18), section, n=5, seg=8)
    for q in (-1, 1): f.ribbon(f'{name} wing {q}', [tuple(C), tuple(C+np.array([q*z*.8-s*.3, -.8, -q*s*.8-z*.3])*size), tuple(C+np.array([q*z*1.5-s*.5, -1.1, -q*s*1.5-z*.5])*size)], [size*.12, size*.4, size*.16], bones, f.cloth(0xd9cdb8, .75, 5), section=section, n=6, up=(0, 1, 0), flat=.15)
def drips(f, name, roots, bones, color=0xe09a22, section='body', half=6.):
    """Honey: strings that run down and end in a drop. `roots` lists (x, row, side column, length)."""
    base = hexed(color); shine = np.clip(base*1.35+.12, 0, 1)
    def paint(t): a = t.get('angle'); return ink.over(ink.over(np.broadcast_to(base, t.P.shape), base*.68, ink.cover(np.sin(a)+.55, .06)), shine, ink.cover(np.abs(a-.9)-.2, .05)*(np.abs(t.get('along')*2 % 1-.5) < .36))
    for i, (x, y, z, L) in enumerate(roots): f.rod(f'{name} {i}', [(x, y, z), (x*1.005, y+L*.35, z), (x, y+L*.72, z), (x, y+L*.9, z), (x, y+L, z)], np.array([1.2, .62, .5, 1., .25])*half, bones, paint, section=section, n=14, seg=8)
def comb_paint(f, c, honey, size=21.):
    """Wax cells over a rounded lump, each a dark well with a lit rim."""
    C, h = np.asarray(f.at(*c)), hexed(honey)
    def paint(t):
        d = (t.P-C)/f.k; a = np.arctan2(d[..., 0], d[..., 2])*95; y = d[..., 1]; e = size*.866; i = np.round(y/e); best = np.full(a.shape, 1e9, 'f'); seed = np.zeros(a.shape, 'f')
        for r_ in (-1, 0, 1):
            q = i+r_; s = np.where(np.mod(q, 2) > .5, .5, 0)*size; j = np.round((a-s)/size)
            for u in (-1, 0, 1): D = np.hypot(a-s-(j+u)*size, y-q*e); m = D < best; best = np.where(m, D, best); seed = np.where(m, np.sin((j+u)*12.9+q*78.2), seed)
        k = ink.over(np.broadcast_to(h, t.P.shape), h*(.42+.25*(seed > .2))[..., None], ink.cover(best-size*.36, .8)); k = ink.over(k, np.clip(h*1.2+.1, 0, 1), ink.cover(best-size*.2, .8)*(seed > .55)); return ink.over(k, INK, ink.cover(np.abs(best-size*.40)-1.1, .5))
    return paint
def check(f, a, b, line=None, size=26.):
    """Woven squares: gingham and tartan. `line` adds a thin stripe."""
    a, b = hexed(a), hexed(b)
    def paint(t):
        x, y = (t.P[..., 0]*.8+t.P[..., 2])/f.k/size, t.P[..., 1]/f.k/size; u, v = np.abs(np.modf(x+90)[0]-.5) < .25, np.abs(np.modf(y+90)[0]-.5) < .25; w = (u.astype('f')+v)/2; c = a+(b-a)*w[..., None]
        if line is not None: c = ink.over(c, hexed(line), ink.cover(np.minimum(np.abs(np.modf(x/2+90)[0]-.5), np.abs(np.modf(y/2+90)[0]-.5))-.035, .02)*.8)
        return c.astype('f')
    return paint
def ahead(f, back=0., up=0.):
    """The same figure for building its head `back` pixels further back and `up` pixels higher than it is drawn: a beast on
    four legs carries its head in front of the chest, one standing up carries it above. Joints are set in moved rows and columns."""
    g = copy.copy(f); g.side = f.side-back; g.ground = f.ground+up; g.chin_, g.crown_ = f.chin_+up, f.crown_+up; return g
def lop(f, name, q, pts, half, top, tip, pen, parent='face', links=3, flat=.2, up=None, change=(.35, .7), soft=.6, n=26, gap=8.):
    """A hanging ear on its own swinging bones, `top` fading into `tip` down its length."""
    p = np.asarray(pts, 'f'); at = np.linspace(0, len(p)-1, links+1); J = [tuple(np.interp(a, np.arange(len(p)), p[:, j]) for j in range(3)) for a in at]; w = chain(f, [f'{name}{i}' for i in range(links)], parent, J, 'hair', q, soft); a, b = pelt(f, top, pen, gap), pelt(f, tip, pen, gap)
    def paint(t): v = smooth((t.get('along')-change[0])/(change[1]-change[0]))[..., None]; return a(t)*(1-v)+b(t)*v
    f.rod(name, pts, half, w, paint, flat=flat, up=up or (q, 0, .25), section='face', n=n, seg=12, density=1.3); return w
def rags(f, name, q, root, ends, half, color, parent='face'):
    """An ear or sash worn to ribbons: strands from one root, each to its own end, on shared bones."""
    r, e = np.asarray(root, 'f'), np.asarray(ends, 'f'); m = e.mean(0); w = chain(f, [f'{name}{i}' for i in range(2)], parent, [tuple(r), tuple(r+(m-r)*.5+[q*8, 0, 0]), tuple(m)], 'cloth', q, .7); g = np.random.default_rng(3)
    for i, p in enumerate(e): d = p-r; f.rod(f'{name} strand {i}', [tuple(r), tuple(r+d*.3+[q*12, 0, 0]), tuple(r+d*.62+[q*(10+g.uniform(-5, 5)), 0, g.uniform(-5, 5)]), tuple(r+d*.86), tuple(p)], np.array([.7, 1, .95, .55, .05])*half*g.uniform(.8, 1.15), w, f.folds(np.clip(hexed(color)*g.uniform(.82, 1.15), 0, 1), .5, 2.), flat=.2, up=(q*.75, 0, .7), section='face', n=20, seg=8)
    return w
def fangs(f, name, rows, bones, color=0xe8dcc0, section='face', up=False):
    """Teeth on both sides of a jaw: (x, row, side column, length, half width), pointing down or `up`."""
    p = f.cloth(color, .72, 7); s = -1 if up else 1
    for q in (-1, 1):
        for i, (x, y, z, l, h) in enumerate(rows): f.drum(f'{name} {q} {i}', (q*x, y-s*4, z), (q*x*(1.04 if up else .97), y+s*l, z-2), [(0, h*1.2), (.5, h*.85), (1, .3)], bones, p, section, seg=8)
def wet(f, dark=0x241c1a, light=0x9a8a82, at=(0, 0), r=3.):
    """A dog's nose: black with one small light at (x, row)."""
    return lambda t: ink.over(np.broadcast_to(hexed(dark), t.P.shape), hexed(light), ink.cover(np.hypot((t.P[..., 0]/f.k-at[0])*.6, (t.P[..., 1]-f.Y(at[1]))/f.k)-r, .5))
def riveted(f, color, size=62.):
    """Iron plates in courses, with seams and rivets."""
    c0 = hexed(color)
    def paint(t):
        a, y = t.get('angle')*70/size, t.P[..., 1]/f.k/size; i = np.floor(y); u = np.modf(a+i*.5+60)[0]; v = y-i; e = np.minimum(np.minimum(u, 1-u), np.minimum(v, 1-v))*size; h = np.modf(np.abs(np.sin(i*12.9+np.floor(a+i*.5+60)*78.2)*437.5))[0]; c = c0*(.82+.32*h)[..., None]
        c = ink.over(c, c0*.55, ink.cover(e-4, .7)*.8); c = ink.over(c, INK, ink.cover(e-1.2, .5)); w = np.hypot((np.abs(np.modf(u*3)[0]-.5))*size/3, np.minimum(v, 1-v)*size-9); return ink.over(ink.over(c, INK, ink.cover(w-3.2, .5)), np.clip(c0*1.5, 0, 1), ink.cover(w-2, .5))
    return paint
def eyeglow(f, hot=0xffb62e, rim=0xd83a10):
    return lambda t: ink.over(np.broadcast_to(hexed(hot), t.P.shape), hexed(rim), (t.N[..., 2] < .55).astype('f'))
def nape(f, pts, half, paint, seg=22):
    """A thick neck through (x, row, side column) from the chest up into the skull, for heads that are carried forward."""
    f.rod('neck', pts, half, limb_weights([('face', f.Y(f.chin_-6), .03), ('neck', f.Y(f.J['neck']+12), .04), ('chest', None, 0)]), paint, seg=seg, n=6*len(pts), density=1.1)
def chin_shade(f, skin, row, dark=.8):
    """`over` for wide pale heads: skin in shadow under the jaw, below `row`, where a small head has a black line."""
    s = hexed(skin)*dark; return lambda t, c: np.where(((t.N[..., 1] < -.55) & (f.ground-t.P[..., 1]/f.k > row))[..., None], s, c)
