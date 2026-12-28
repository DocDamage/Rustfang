"""Vector ink for textures: strokes, shapes and hatching evaluated per texel."""
import numpy as np

def cover(d, soft): return np.clip(.5-d/np.maximum(soft, 1e-6), 0, 1)

def segment(X, Y, a, b):
    ax, ay = a[:2]; bx, by = b[:2]
    dx, dy = bx-ax, by-ay
    t = np.clip(((X-ax)*dx+(Y-ay)*dy)/max(dx*dx+dy*dy, 1e-12), 0, 1)
    return np.hypot(X-ax-t*dx, Y-ay-t*dy), t

def stroke(X, Y, pts, width, soft, n=20):
    """Tapered pen line. `pts` may carry a third column: the half width at each point."""
    from kit import curve
    pts = np.asarray(pts, 'f')
    if pts.shape[1] == 2: pts = np.column_stack([pts, np.full(len(pts), 1.)])
    p = curve(pts, n) if len(pts) > 2 else np.linspace(pts[0], pts[1], 6)
    best = np.full(X.shape, 1e9, 'f')
    pad = width*pts[:, 2].max()+soft*2
    box = (X > p[:, 0].min()-pad) & (X < p[:, 0].max()+pad) & (Y > p[:, 1].min()-pad) & (Y < p[:, 1].max()+pad)
    if not box.any(): return np.zeros(X.shape, 'f')
    x, y = X[box], Y[box]; d = np.full(x.shape, 1e9, 'f')
    for a, b in zip(p[:-1], p[1:]):
        e, t = segment(x, y, a, b)
        d = np.minimum(d, e-width*(a[2]+(b[2]-a[2])*t))
    best[box] = d
    return cover(best, soft).astype('f')

def shape(X, Y, pts, soft, round=0.):
    """Filled polygon with an antialiased edge."""
    pts = np.asarray(pts, 'f'); d = np.full(X.shape, 1e9, 'f'); inside = np.zeros(X.shape, bool)
    for a, b in zip(pts, np.roll(pts, -1, 0)):
        d = np.minimum(d, segment(X, Y, a, b)[0])
        cross = ((a[1] > Y) != (b[1] > Y))
        with np.errstate(divide='ignore', invalid='ignore'):
            inside ^= cross & (X < (b[0]-a[0])*(Y-a[1])/(b[1]-a[1])+a[0])
    return cover(np.where(inside, -d, d)-round, soft).astype('f')

def disc(X, Y, x, y, r, soft, squash=1.): return cover(np.hypot(X-x, (Y-y)/squash)-r, soft)

def hatch(X, Y, angle, gap, width, soft, seed=0.):
    """Broken slanted strokes."""
    c, s = np.cos(angle), np.sin(angle)
    v = (Y*c-X*s)/gap+.16*np.sin((X*c+Y*s)/gap*.31+seed); k = np.floor(v+.5)
    h = np.modf(np.abs(np.sin(k*12.9898+seed)*43758.5453))[0]
    run = np.modf(np.abs((X*c+Y*s)/gap*(.05+.04*h)+h*9))[0]
    press = np.clip(run/.15, 0, 1)*np.clip((1-run)/.5, 0, 1)
    return cover(np.abs(v-k)*gap-width*press, soft)*(press > .05)

def over(base, color, a): return base+(np.asarray(color, 'f')-base)*np.asarray(a, 'f')[..., None]
