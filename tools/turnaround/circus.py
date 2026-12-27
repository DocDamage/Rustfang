"""Wardrobe shared by the four circus drivers: ruffs, loose tails, gloves, bells, spikes and drawn balls."""
from person import *

GOLD, BRASS, CREAM = 0xd9a02c, 0xb98a34, rgb(0xeadbb9)

def spot(f, front, back=None, side=None, scale=1., heal=()):
    """Paint for a ball drawn away from where it hangs. Each view is (column, row) of its middle on the sheet; without a
    side drawing the front one carries round. Needs the centre and half sizes, so it returns a maker."""
    layer = f.sheet.heal([h[1] for h in heal]) if heal else None
    def make(c, r):
        C = f.at(*c)
        def paint(t):
            d = (t.P-C)/f.k; N = t.N; out = np.zeros(t.P.shape, 'f'); a = np.arctan2(d[..., 0]/r[0], d[..., 2]/r[2]); y = np.clip(-d[..., 1], -r[1]*.93, r[1]*.93); ring = np.sqrt(np.clip(1-(d[..., 1]/r[1])**2, 0, 1))
            views = [front, back or front, side or front]; pick = np.argmax(np.stack([N[..., 2], -N[..., 2], np.abs(N[..., 0])*(1.1 if side else 0)]), 0)
            u = [spread(np.clip(a, -np.pi/2, np.pi/2), .3), -spread(fold(a), .3), -d[..., 2]/r[2]]
            if back is None: u[1] = spread(fold(a), .3)
            for i, v in enumerate(views):
                m = pick == i; w = r[2] if i == 2 and side else r[0]
                out[m] = f.tone(f.sheet.sample(v[0]+np.clip(u[i]*(1 if i == 2 else ring), -.93, .93)[m]*w*scale, v[1]+y[m]*scale, art=layer))
            return out
        return paint
    return make

def glove(f, q, front, back, side, size, thumb, colour):
    """A boxing glove on the wrist, painted from the drawing."""
    j = 0 if q < 0 else 1; x, z = f.arm_x, f.shoulder_col; w, h, d = size; y = f.rows_['wrist']+h*.98; c = (q*x, y, z-4)
    f.blob(f'glove {j}', c, (w, h, d), f'wrist{j}', spot(f, front, back, side)(c, (w, h, d)), n=17, seg=28, power=2.25, density=1.7)
    paint = f.cloth(colour, .6, 11); f.rod(f'glove thumb {j}', [(q*(x-w*.55), y-h*.55, z-d*.72), (q*(x-w*.72), y-h*.05, z-d*1.02), (q*(x-w*.6), y+h*.45, z-d*.86)], [thumb*.8, thumb, thumb*.72], f'wrist{j}', paint, seg=10, n=12)

def ruff(f, name, inner, outer, shape, color, bones='chest', edge=None, lining=None, seg=120, rows=9, thick=2.5, dark=.62):
    """A collar standing out round the neck. `inner` and `outer` are (half width, front column, back column, front row, back row);
    `shape(angle, share)` gives how far each point is (out, down) in pixels from the plain cone."""
    a = np.linspace(-np.pi, np.pi, seg+1); v = np.linspace(0, 1, rows)[:, None]; mix = lambda i: inner[i]+(outer[i]-inner[i])*v; s, c = np.sin(a)[None], np.cos(a)[None]
    out, down = shape(a[None], v); half, fr, ba, yf, yb = (mix(i) for i in range(5)); mid, dep = (fr+ba)/2, (ba-fr)/2; r = 1+out/np.maximum(half, 1)
    y = (yf+yb)/2+(yf-yb)/2*c+down; P = f.at(s*half*r, y, mid-c*dep*r).astype('f'); P[:, -1] = P[:, 0]; color = hexed(color); trim = color*.5 if edge is None else hexed(edge)
    def paint(t):
        d = t.get('fold'); k = ink.over(np.broadcast_to(color, t.P.shape), color*dark, np.clip(d*1.25-.35, 0, 1)); k = ink.over(k, trim, ink.cover(.9-t.get('share'), .05)) if edge is not None else k; return ink.over(k, INK, ink.cover(.965-t.get('share'), .02))
    g = Grid(name, P, wrap=True, bones=bones, paint=paint, density=1.2, crease=80, tags=('lining',)); low = down-(down.max(1, keepdims=True)+down.min(1, keepdims=True))/2
    g.attrs.update(angle=np.broadcast_to(a, P.shape[:2]).astype('f'), share=np.broadcast_to(v, P.shape[:2]).astype('f'), fold=(np.clip(low/np.maximum(np.abs(down).max(), 1e-3), -1, 1)*.5+.5).astype('f'))
    if normals(g)[..., 1].mean() < 0: g.flip = True
    under = shell_(g, thick*f.k, f.cloth(color*.6 if lining is None else lining, .6, 11)); f.grids += [g, under]; r = rim(g, under, 'bottom', paint=f.flat(trim*.7)); r.tags.add('lining'); f.grids.append(r); return g

def pleats(n, amp, out=0.):
    """Round frills, deeper towards the edge."""
    return lambda a, v: (out*np.cos(a*n)*v, amp*np.sin(a*n)*np.sqrt(v)*(.35+.65*v))
def points(n, cut, wave=5.):
    """Long torn points: the edge falls back between them."""
    def shape(a, v): t = np.abs(np.modf(np.abs(a/(2*np.pi)*n+.5*(n % 2)+100))[0]-.5)*2; return -cut*(1-t)*v**1.5, wave*(t-.5)*v
    return shape

def cloth_piece(f, name, view, outline, depth, bones, thick=3., paint=None, n=None, bevel=.9, lining=0x3b2a35, **kw):
    """A loose piece with a drawn outline whose side column is `depth(x from the middle, row)`: coat tails, torn cloth, wings."""
    o = np.asarray(outline, 'f'); k = f.k; s = 1 if view == 'front' else -1
    def place(u, v, w): u, v = np.broadcast_arrays(np.asarray(u, 'f'), np.asarray(v, 'f')); x = s*(u-f.middle(view, v)); return np.stack([x*k, f.Y(v), f.Z(depth(x, v))+s*w*k], -1)
    g = plate(name, o, thick, place, bevel=bevel, rise=0, rings=7, n=n, bones=bones, paint=paint or (lambda t: f.look(t, 'px')), **{'crease': 60, 'density': 1.1, **kw})
    m = normals(g).reshape(-1, 3).mean(0); g.flip = not g.flip if m[2]*s < 0 else g.flip; f.add(g)
    under = Grid(name+' lining', place(g.attrs['px'][:-2, :, 0], g.attrs['px'][:-2, :, 1], 0*g.P[:-2, :, 0]), bones=bones, paint=f.cloth(lining, .6, 12), density=.6, crease=60, flip=not g.flip, tags=('lining',)); edge = place(g.attrs['px'][-1:, :, 0], g.attrs['px'][-1:, :, 1], 0*g.P[-1:, :, 0]); under.P = np.vstack([under.P, edge]).astype('f'); f.grids.append(under); return g

def bell(f, name, c, r, bones, section='body'):
    f.blob(name, c, (r, r, r), bones, lambda t: ink.over(f.metal(GOLD, 1.35)(t), INK, ink.cover(np.abs((t.P[..., 1]-f.at(*c)[1])/f.k-r*.05)-r*.09, .8)), section, n=11, seg=16, density=1.4)

def spikes(f, name, c, r, long, n, half, bones, color=CREAM, start=0., squash=1., face=None):
    """Studs standing out round an upright limb. `face` keeps only those within so many degrees of outwards."""
    for i in range(n):
        a = start+2*np.pi*i/n; d = np.array([np.sin(a), -np.cos(a)])
        if face and abs(turned(a-np.pi/2*np.sign(c[0]))) > np.radians(face): continue
        p = lambda u: (c[0]+d[0]*u, c[1], c[2]+d[1]*u*squash); f.drum(f'{name} {i}', p(r-2), p(r+long), [(0, half), (.12, half), (1, .4)], bones, f.metal(color, 1.12), seg=8, density=.8)

def studs(f, name, c, r, n, size, bones, squash=1., color=GOLD):
    for i in range(n):
        a = 2*np.pi*(i+.5)/n; f.blob(f'{name} {i}', (c[0]+r*np.sin(a), c[1], c[2]-r*np.cos(a)*squash), (size,)*3, bones, f.metal(color), n=5, seg=8, density=.7)

def frizz(f, color, spread_=.22):
    """Plain tufts, each a little lighter or darker, for hair too fine for pen lines."""
    color = hexed(color)
    def make(seed): return f.cloth(np.clip(color*(1+spread_*np.sin(seed*2.4)), 0, 1), .6, 9)
    return make
