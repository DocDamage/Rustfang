"""What is woven, printed or spilled on cloth. Each maker gives a function that colours points: for bodies and trousers
fn(colours, points, body), for sleeves fn(colours, distance down the arm, angle round it)."""
import numpy as np
from body import poly
from fit import ln
from frame import lay, lin
from kit import ramp


def mix(*fns): return lambda c, P, b: [f(c, P, b) for f in fns if f] and None
def wrap(P, b):
    """Millimetres round and along the part being painted: the trunk, a sleeve or a trouser leg."""
    on = getattr(b, 'on', None)
    if on is None: return b.turned(P)*2.6, b.flat(P[2])
    return on
def noise(P, k, seed): a = np.random.default_rng(seed).uniform(-1, 1, (7, 3))*k; return sum(np.sin(P[0]*q[0]+P[1]*q[1]+P[2]*q[2]+i*1.7) for i, q in enumerate(a))/3.5


def _tape(c, d, half, edge, mid, core):
    """A flat reflective face with a darker binding along both edges."""
    border = lin(edge)
    lay(c, border, ramp(d, half+1., half-1.5))
    if mid:
        lay(c, lin(mid), ramp(d, half*core+1., half*core-1.5))
    lay(c, border*.35, .72*ln(d-half+1.4, 2.1))


def bands(zs, half=17, edge='D3EE3C', mid='BDBDC2', core=.42):
    """Reflective tape round the body or legs at flat heights."""
    half = half*(1.35 if mid else 1.)
    def paint(c, P, b):
        z = b.flat(P[2])
        for u in zs:
            _tape(c, np.abs(z-u), half, edge, mid, core)
    return paint


def armbands(b, at, half=17, edge='D3EE3C', mid='BDBDC2', core=.42):
    """The same round sleeves, at shares of the arm (1 elbow, 2 wrist)."""
    hs = [b.reach(u) for u in at]; half = half*(1.35 if mid else 1.)
    def paint(c, h, ang):
        for u in hs:
            _tape(c, np.abs(h-u), half, edge, mid, core)
    return paint


def braces(col='C9C9CE', half=16, x=88):
    """Tape running up over the shoulders."""
    return lambda c, P, b: lay(c, lin(col), ramp(np.abs(b.flatx(np.abs(P[0]))-x), half, half-1.5)*(b.flat(P[2]) > 1230))


def knees(col='3A363C', w=62, h=82):
    """Patches on the knees."""
    def paint(c, P, b): x = np.abs(P[0])-b.leg_line(P[2])[0]; z = P[2]-b.N[2]; e = np.maximum(np.abs(x+6)/w, np.abs(z)/h)*.6+np.hypot((x+6)/w, z/h)*.4-1; on = P[1] > b.leg_line(P[2])[1]; lay(c, lin(col), ramp(e, .02, -.02)*on); lay(c, lin(col)*.4, .8*ln(e, .035)*on)
    return paint


def dirt(col='5A4028', much=.5, size=.02, seed=3):
    """Smears and scuffs."""
    return lambda c, P, b: lay(c, lin(col), .6*ramp(noise(P, size, seed)+.45*noise(P, size*4, seed+1), 1.05-much*.8, 1.5-much*.8))


def stripes(col, wide=26, share=.5, upright=True, tilt=0.):
    """Stripes up the body, or round it."""
    def paint(c, P, b): u = wrap(P, b)[0] if upright else wrap(P, b)[1]; lay(c, lin(col), ramp(np.abs(((u+tilt*P[2])/wide % 1)-.5), share/2+.03, share/2-.03))
    return paint


def checks(col, wide=44, dark=.45):
    """A plaid."""
    def paint(c, P, b): u, v = wrap(P, b); a = ramp(np.abs((u/wide % 1)-.5), .27, .23); e = ramp(np.abs((v/wide % 1)-.5), .27, .23); lay(c, lin(col), dark*a); lay(c, lin(col), dark*e); lay(c, lin(col)*1.5+.05, .5*ramp(np.abs(((u/wide+.5) % 1)-.5), .05, .03)); lay(c, lin(col)*1.5+.05, .5*ramp(np.abs(((v/wide+.5) % 1)-.5), .05, .03))
    return paint


def flowers(cols, size=58, seed=5, leaf=None):
    """Blossoms scattered over it: five round petals, darker towards the throat, with leaves behind the big ones."""
    leaf = leaf or ('5E7E48' if size > 80 else None)
    def paint(c, P, b):
        u, v = wrap(P, b); v = v*1.08+.22*size*np.sin(u/size*2.1+seed); j = np.floor(v/size); u = u+.5*size*(j % 2)+.18*size*np.sin(j*2.7+seed); i = np.floor(u/size); h = np.abs(np.sin(i*12.9898+j*78.233+seed)*43758.5) % 1; g = np.abs(np.sin(i*39.3+j*11.7+seed)*24634.6) % 1; k_ = .74+.42*g; x, y = (u-(i+.38+.24*h)*size)/k_, (v-(j+.38+.24*g)*size)/k_; r = np.hypot(x, y); a = np.arctan2(y, x)+h*6; w = np.abs(np.cos(a*2.5)); petal = size*(.20+.17*w**.6)
        if leaf:
            for t in (h*6+.6, h*6+2.7, h*6+4.6): q, e = x*np.cos(t)+y*np.sin(t), -x*np.sin(t)+y*np.cos(t); lay(c, lin(leaf), ramp(np.hypot((q-size*.36)/2.4, e)-size*.075, .8, -.8))
        k = (h*len(cols)).astype(int) % len(cols)
        for n, q in enumerate(cols): on = 1.*(k == n); lay(c, lin(q), ramp(r-petal, .8, -.8)*on); lay(c, lin(q)*.45, .55*ramp(r, size*.20, size*.06)*(r < petal)*on); lay(c, lin(q)*.6, .6*(w < .16)*(r < petal)*on); lay(c, lin('F0D068'), ramp(r, size*.06, size*.045)*on)
    return paint


def panel(col, edge, upto=1600, frm=0):
    """A differently coloured part between two flat heights, ending in a seam."""
    return lambda c, P, b: (lay(c, lin(col), ramp(b.flat(P[2]), frm-1, frm+1)*ramp(b.flat(P[2]), upto+1, upto-1)), lay(c, lin(edge), .8*ln(b.flat(P[2])-upto, 1.5)) if edge else None)


def chest_mark(col, kind='round', x=0, z=1300, size=48, second=None, back=False):
    """A printed emblem on the chest or back."""
    def paint(c, P, b):
        u, v = P[0]-x, b.flat(P[2])-z; on = (P[1] > b.centre(P[2])) != back; r = np.hypot(u, v); q = lin(second) if second else lin(col)*.3
        if kind == 'round': lay(c, lin(col), ramp(r, size, size-1.5)*on); lay(c, q, .9*ln(r-size*.78, 2.2)*on); lay(c, q, ramp(np.abs(v+.35*np.abs(u))-size*.16, 1, -1)*(r < size*.62)*on)
        if kind == 'text': spell('RUST', col, x, z, size*.52, back)(c, P, b)
        if kind == 'bolt': lay(c, lin(col), ramp(poly(u/size, v/size, [(.1, 1.), (-.5, -.1), (-.08, -.1), (-.25, -1.), (.5, .2), (.1, .2), (.42, 1.)]), .03, -.03)*on)
        if kind == 'star': a = np.arctan2(u, v); k = np.abs(((a/np.pi*2.5) % 1)-.5)*2; lay(c, lin(col), ramp(r-size*(.42+.58*k**1.3), 1, -1)*on)
        if kind == 'bars': lay(c, lin(col), ramp(np.abs(u)-size, 1, -1)*ramp(np.abs(v)-size*.6, 1, -1)*(np.abs((v/size*2.4) % 1-.5) < .28)*on)
    return paint


_L = dict(A=[(0, 0), (0, 3), (1, 4), (2, 3), (2, 0), None, (0, 2), (2, 2)], B=[(0, 0), (0, 4), (1.4, 4), (2, 3.4), (2, 2.6), (1.4, 2), (0, 2), None, (1.4, 2), (2, 1.4), (2, .6), (1.4, 0), (0, 0)], C=[(2, 3.3), (1.4, 4), (.6, 4), (0, 3.3), (0, .7), (.6, 0), (1.4, 0), (2, .7)], D=[(0, 0), (0, 4), (1.2, 4), (2, 3.2), (2, .8), (1.2, 0), (0, 0)], E=[(2, 0), (0, 0), (0, 4), (2, 4), None, (0, 2), (1.6, 2)], F=[(0, 0), (0, 4), (2, 4), None, (0, 2), (1.6, 2)], G=[(2, 3.3), (1.4, 4), (.6, 4), (0, 3.3), (0, .7), (.6, 0), (1.4, 0), (2, .7), (2, 1.8), (1.1, 1.8)], H=[(0, 0), (0, 4), None, (2, 0), (2, 4), None, (0, 2), (2, 2)], I=[(1, 0), (1, 4)], J=[(2, 4), (2, .7), (1.4, 0), (.6, 0), (0, .7)], K=[(0, 0), (0, 4), None, (2, 4), (0, 1.8), None, (.8, 2.4), (2, 0)], L=[(0, 4), (0, 0), (2, 0)], M=[(0, 0), (0, 4), (1, 2.2), (2, 4), (2, 0)], N=[(0, 0), (0, 4), (2, 0), (2, 4)], O=[(.6, 0), (0, .7), (0, 3.3), (.6, 4), (1.4, 4), (2, 3.3), (2, .7), (1.4, 0), (.6, 0)], P=[(0, 0), (0, 4), (1.4, 4), (2, 3.3), (2, 2.4), (1.4, 1.8), (0, 1.8)], Q=[(.6, 0), (0, .7), (0, 3.3), (.6, 4), (1.4, 4), (2, 3.3), (2, .7), (1.4, 0), (.6, 0), None, (1.2, 1), (2.1, -.2)], R=[(0, 0), (0, 4), (1.4, 4), (2, 3.3), (2, 2.6), (1.4, 2), (0, 2), None, (1.1, 2), (2, 0)], S=[(2, 3.4), (1.4, 4), (.6, 4), (0, 3.3), (0, 2.6), (.6, 2), (1.4, 2), (2, 1.4), (2, .7), (1.4, 0), (.6, 0), (0, .6)], T=[(0, 4), (2, 4), None, (1, 4), (1, 0)], U=[(0, 4), (0, .7), (.6, 0), (1.4, 0), (2, .7), (2, 4)], V=[(0, 4), (1, 0), (2, 4)], W=[(0, 4), (.4, 0), (1, 2.2), (1.6, 0), (2, 4)], X=[(0, 0), (2, 4), None, (0, 4), (2, 0)], Y=[(0, 4), (1, 2), (2, 4), None, (1, 2), (1, 0)], Z=[(0, 4), (2, 4), (0, 0), (2, 0)])
def spell(txt, col, x=0, z=1300, high=30, back=False, weight=.62):
    """Real printed letters on the chest or back, `high` millimetres tall."""
    s = high/4; adv = 3.05*s
    def paint(c, P, b):
        on = (P[1] > b.centre(P[2])) != back; u = (P[0]-x)*(-1 if back else 1); v = b.flat(P[2])-z; near = on & (np.abs(v) < high) & (np.abs(u) < adv*len(txt)/2+high)
        if not near.any(): return
        U, V = u[near], v[near]; d = np.full(len(U), 1e3)
        for i, ch in enumerate(txt.upper()):
            q = _L.get(ch); pts = q or []; ox = (i-(len(txt)-1)/2)*adv
            for k0, k1 in zip(pts, pts[1:]):
                if k0 is None or k1 is None: continue
                ax, ay, dx, dy = (k0[0]-1)*s+ox, (k0[1]-2)*s, (k1[0]-k0[0])*s, (k1[1]-k0[1])*s; t = np.clip(((U-ax)*dx+(V-ay)*dy)/(dx*dx+dy*dy+1e-9), 0, 1); d = np.minimum(d, np.hypot(U-ax-t*dx, V-ay-t*dy))
        m = np.zeros(len(u)); m[near] = ramp(d, s*weight*.62+.6, s*weight*.62-.6); lay(c, lin(col), m)
    return paint


def argyle(a, b_, line='E8DEC8', wide=60, high=84):
    """Diamonds, with a thin crossing line."""
    def paint(c, P, b): u, v = wrap(P, b)[0]/wide, P[2]/high; p, q = u+v, u-v; k = (np.floor(p)+np.floor(q)) % 2; lay(c, lin(a), 1.*(k < 1)*(np.floor(p) % 2 < 1)); lay(c, lin(b_), 1.*(k < 1)*(np.floor(p) % 2 > 0)); [lay(c, lin(line), .8*ramp(np.abs(((w+.5) % 1)-.5), .035, .02)) for w in (p, q)]
    return paint


def quilted(col, size=62):
    """Stitching in diamonds."""
    def paint(c, P, b): u, v = wrap(P, b)[0]/size, P[2]/size; [lay(c, lin(col), .75*ramp(np.abs((w % 1)-.5), .045, .02)) for w in (u+v, u-v)]
    return paint


def cords(col='2A1A12', wide=7): return stripes(col, wide, .35)
def tweed(col, seed=3): return lambda c, P, b: lay(c, lin(col), .5*ramp(np.sin(P[0]*.9)*np.sin(P[2]*.9+P[1]*.7)+.8*noise(P, .5, seed), .35, .8))
def camo(cols, size=.045, seed=9):
    """Blotches in several colours."""
    return lambda c, P, b: [lay(c, lin(q), ramp(noise(P, size, seed+i*3)+.4*noise(P, size*2.6, seed+i), .18, .22)) for i, q in enumerate(cols)] and None
def spots(col, size=34, r=6): return lambda c, P, b: (lambda u, v: lay(c, lin(col), ramp(np.hypot(((u/size+.5*(np.floor(v/size) % 2)) % 1-.5)*size, (v/size % 1-.5)*size), r, r-1.5)))(wrap(P, b)[0], P[2] if P is not None else wrap(P, b)[1])
def leopard(dark='2A1A14', mid='8A5A2A', size=30): return lambda c, P, b: (lambda u, v: [lay(c, lin(mid), ramp(np.hypot(u, v), 9, 7.5)), lay(c, lin(dark), .95*ramp(np.abs(np.hypot(u, v)-9), 3, 1.8)*(np.sin(np.arctan2(v, u)*3+P[2]*.05) > -.45))] and None)(((wrap(P, b)[0]/size+.5*(np.floor(P[2]/size) % 2)) % 1-.5)*size, (P[2]/size % 1-.5)*size)


# ---- on bare arms: fn(colours, distance down the arm, angle round it, distance along the hand)
def tattoo(col='2A2E3A', much=.5): return lambda c, h, ang, t=None: lay(c, lin(col), .62*ramp(np.sin(h*.075+2.2*np.sin(np.radians(ang*2)))*np.sin(np.radians(ang*3)+h*.045)+.35*np.sin(h*.19+np.radians(ang*5)), .55-much*.6, .75-much*.6)*ramp(h, 330, 300))
def long_under(b, col):
    """A close long sleeve showing below a short one."""
    R = b.reach('long')-6; return lambda c, h, ang, t=None: (lay(c, lin(col), ramp(h, R+1, R-1)), lay(c, lin(col)*.45, .7*ln(h-R+16, 1.4)), lay(c, lin(col)*.6, .4*ramp(np.sin(h*.11+np.radians(ang*2)), .5, 1)*(h < R))) and None
def buffalo(col='22201F', wide=66): return checks(col, wide, .62)
def splashes(col='E8E2D8', seed=21): return dirt(col, .28, .05, seed)


def piping(col='E0B040', x=28, zs=(1268, 420), half=4):
    """A narrow braid down the front, where a coat overlaps."""
    return lambda c, P, b: lay(c, lin(col), ramp(np.abs((np.abs(P[0]) if x > 40 else P[0])-x), half, half-1)*(P[1] > b.centre(P[2]))*(b.flat(P[2]) < zs[0]))
def number(col, edge=None, z=1230, size=70, back=False): return mix(chest_mark(edge or col, 'text', 0, z, size, back=back), chest_mark(col, 'text', 0, z, size*.92, back=back))
def side_panels(col, frm=62, to=118): return lambda c, P, b: b.on is None and lay(c, lin(col), 1.*(np.abs(np.abs(((b.turned(P)+90) % 360)-180)-90) < (to-frm)/2))
def rips(col='B8866A', frm=300, to=640): return lambda c, P, b: (lambda d: (lay(c, lin('D8D4D0'), ramp(d, 1.35, 1.2)), lay(c, lin(col), ramp(d, 1., .9))) and None)(np.minimum(np.hypot((P[0]-b.N[0])/46, (P[2]-b.N[2]-70)/22), np.hypot((P[0]+b.N[0])/52, (P[2]-b.N[2]-6)/24))+9.*(P[1] < b.leg_line(P[2])[1]))
def shells(cols=('E8C89A', '4A2844'), size=150):
    """Big fans, scattered."""
    def paint(c, P, b):
        for i, q in enumerate(cols): u, v = wrap(P, b)[0]/size+.5*i, P[2]/size+.37*i; x, y = (u % 1-.5)*size, (v % 1-.35)*size; r = np.hypot(x, y); a = np.arctan2(x, y); lay(c, lin(q), ramp(r-size*.34, 1, -1)*(np.abs(a) < 1.25)*(np.abs(np.sin(a*9)) > .22))
    return paint


def sequins(hi='F4F0E0', size=13, much=.30):
    """Cloth that glitters: small discs, some catching the light."""
    def paint(c, P, b): q = [P[k]/size+.5*(k == 0)*(np.floor(P[2]/size) % 2) for k in range(3)]; i = [np.floor(v) for v in q]; h = np.abs(np.sin(i[0]*12.9898+i[1]*78.233+i[2]*37.719)*43758.5) % 1; r = np.sqrt(sum((v-n-.5)**2 for v, n in zip(q, i))); d = ramp(r, .52, .40); c *= (.70+.45*d*(.4+h))[:, None]; lay(c, lin(hi), d*(h > 1-much*.45)*.8)
    return paint
def fringe(col, frm, to, gap=9.):
    """Hanging threads between two flat heights."""
    return lambda c, P, b: (lambda z, u: (lay(c, lin(col), 1.*(z < frm)*(z > to)), lay(c, lin(col)*.35, .85*ramp(np.sin(u*2.6*np.pi*2/gap), .1, .8)*(z < frm)*(z > to))) and None)(b.flat(P[2]), b.turned(P))
SEG = dict(a=((-1, 2), (1, 2)), b=((1, 2), (1, 0)), c=((1, 0), (1, -2)), d=((-1, -2), (1, -2)), e=((-1, 0), (-1, -2)), f=((-1, 2), (-1, 0)), g=((-1, 0), (1, 0)))
DIGIT = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg'}
def jersey_number(txt, col='F0E6D0', edge=None, z=1235, h=66, back=True):
    """Big sports numerals on the front, and on the back."""
    s = h/2.; adv = s*3.5
    def paint(c, P, b):
        on = P[1] > b.centre(P[2]); v = b.flat(P[2])-z; d = np.full(len(v), 1e3)
        for side in ((1, -1) if back else (1,)):
            for i, ch in enumerate(txt):
                u = P[0]*side-(i-(len(txt)-1)/2)*adv
                for k in DIGIT[ch]: (x0, y0), (x1, y1) = SEG[k]; ax, ay, dx, dy = x0*s, y0*s*.8, (x1-x0)*s, (y1-y0)*s*.8; t = np.clip(((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy), 0, 1); q = np.maximum(np.abs(u-ax-t*dx), np.abs(v-ay-t*dy)); d = np.where(on == (side > 0), np.minimum(d, q), d)
        if edge: lay(c, lin(edge), ramp(d, s*.36+4, s*.36+3))
        lay(c, lin(col), ramp(d, s*.36, s*.36-1))
    return paint
def paws(col='D8B8D8', size=86):
    """Paw prints scattered over it."""
    def paint(c, P, b):
        u, v = wrap(P, b); i, j = np.floor(u/size), np.floor(v/size); h = np.abs(np.sin(i*12.9898+j*78.233)*43758.5) % 1; x, y = u-(i+.4+.2*h)*size, v-(j+.4+.2*(1-h))*size; s = size/86.; d = np.hypot(x/13., (y+5*s)/10.)*12*s-12*s
        for a, q in ((-15, 8), (-6, 17), (6, 17), (15, 8)): d = np.minimum(d, np.hypot(x-a*s, y-q*s)-5*s)
        lay(c, lin(col), ramp(d, .8, -.8))
    return paint
def herring(col='6A666E', w=18): return lambda c, P, b: (lambda u, v: lay(c, lin(col), .45*ramp(np.sin((v+np.abs((u/w % 2)-1)*w)*2*np.pi/7), -.2, .6)))(*wrap(P, b))
def paint_marks(cols=('E0A83A', '3A9AC8', 'D8507A', 'E8E0D0'), much=.22, size=.05, seed=4): return mix(*[dirt(q, much, size, seed+i*7) for i, q in enumerate(cols)])
def tie_dye(cols=('E0B030', 'D8602A', 'C83A78', '6A3A9A', '3A6AC0'), z=1270):
    """A spiral of colours from the middle of the chest."""
    L = np.array([lin(q) for q in cols])
    def paint(c, P, b): u, v = P[0], b.flat(P[2])-z; r = np.hypot(u, v); a = np.arctan2(v, u)*np.where(P[1] > b.centre(P[2]), 1, -1); t = (a/(2*np.pi)*2+r/170.) % 1*len(L); i = t.astype(int) % len(L); f = ramp(t % 1, .6, 1.)[:, None]; c[:] = L[i]*(1-f)+L[(i+1) % len(L)]*f; lay(c, lin('F0E4D4'), .5*ramp(np.sin(a*14+r*.05), .75, 1.))
    return paint
def check_sleeve(a='F0ECE6', b_='26242A', size=26, half=50): return lambda c, h, ang: (lambda on, k: (lay(c, lin(a), 1.*on*(k < 1)), lay(c, lin(b_), 1.*on*(k > 0))) and None)(np.cos(np.radians(ang)) > .55, (np.floor(h/size)+np.floor(ang*1.25/size)) % 2)
def swirls(cols=('D8602A', '7A2A5A', 'F0E4D0', 'E0A030'), size=150):
    """Big round sixties shapes."""
    def paint(c, P, b):
        u, v = wrap(P, b)
        for i, q in enumerate(cols): x, y = ((u/size+.31*i) % 1-.5)*size, ((v/size+.47*i) % 1-.5)*size; r = np.hypot(x, y); lay(c, lin(q), ramp(np.abs(r-size*(.36-.05*i))-size*.075, 1, -1)*(np.sin(np.arctan2(y, x)+i*1.7) > -.6))
    return paint
def chess(a='EEE4CC', b_='2E2A2E', size=34): return lambda c, P, b: (lambda u, v: (c.__setitem__(slice(None), lin(a)), lay(c, lin(b_), 1.*(((np.floor(u/size)+np.floor(v/size)) % 2) > 0))) and None)(*wrap(P, b))

def mends(cols=('6A5A8A', 'B8906A', '7A3A44'), size=30, n=5, seed=3):
    """Sewn-on patches with big stitches, scattered."""
    R = np.random.default_rng(seed); at = [(R.uniform(-260, 260), R.uniform(380, 1380), R.uniform(.75, 1.25), R.uniform(-.2, .2), cols[i % len(cols)]) for i in range(n*3)]
    def paint(c, P, b):
        u, v = wrap(P, b)
        for x, z, k, q, col in at:
            du, dv = u-x+q*(v-z), v-z-q*(u-x); e = np.maximum(np.abs(du)-size*k, np.abs(dv)-size*k*1.1); lay(c, lin(col), ramp(e, .6, -.6)); lay(c, lin('E6DCC8'), .8*(np.abs(e) < 3.4)*(np.abs(du if size else dv)*0+np.sin((du+dv)*.7) > .1))
    return paint
def pleats(n=26, dark=.4): return lambda c, P, b: lay(c, c*.42, dark*2*ramp(np.sin(np.radians(b.turned(P)*n)+.6*np.sin(P[2]*.008)), .72, 1.)*ramp(b.flat(P[2]), 1440, 1330))
def frogs(col, zs=(1440, 1370, 1300, 1230, 1160, 1090), half=46):
    """Braided fastenings across the front, a loop at each end."""
    def paint(c, P, b):
        x, z = np.abs(P[0]), b.flat(P[2]); on = P[1] > b.centre(P[2])
        for q in zs: lay(c, lin(col), ramp(np.minimum(np.maximum(np.abs(z-q)-4, x-half), np.abs(np.hypot(x-half, (z-q)*1.1)-8)-3.5), 1, -1)*on)
    return paint
def brocade(col, size=66): return lambda c, P, b: (lambda u, v: lay(c, lin(col), 1.*(np.sin(u*2*np.pi/size+1.9*np.sin(v*2*np.pi/size))*np.cos(v*2*np.pi/size*.8+1.7*np.sin(u*2*np.pi/size*.7)) > .22)))(*wrap(P, b))
def palms(col, size=150):
    """Big palm leaves, scattered."""
    def paint(c, P, b):
        u, v = wrap(P, b); j = np.floor(v/size); u = u+.5*size*(j % 2); i = np.floor(u/size); h = np.abs(np.sin(i*12.9+j*78.2)*4375.5) % 1; x, y = (u/size % 1-.5)*size, (v/size % 1-.5)*size; t = h*6; x, y = x*np.cos(t)+y*np.sin(t), -x*np.sin(t)+y*np.cos(t); a, r = np.arctan2(x, y+size*.30), np.hypot(x, y+size*.30); lay(c, lin(col), ramp(np.abs(((a/.26+.5) % 1)-.5)*.26*r-size*.045*np.sin(np.pi*np.clip(r/(size*.78), 0, 1)), 1, -1)*(np.abs(a) < 1.15)*(r < size*.78))
    return paint
