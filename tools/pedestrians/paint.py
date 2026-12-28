"""Paints a body from its sheet: each spot takes its colour from whichever drawing faces it."""
import numpy as np
from page import blur
from shape import ATLAS, LAYOUT


def ramp(v, a, b):
    t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)


def lookup(art, x, y):
    """Catmull-Rom at fractional pixels, which keeps the pen lines crisp."""
    h, w = art.shape[:2]; x, y = np.clip(x-.5, 1, w-3), np.clip(y-.5, 1, h-3)
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    def weights(f): return (-.5*f+f*f-.5*f**3, 1-2.5*f*f+1.5*f**3, .5*f+2*f*f-1.5*f**3, -.5*f*f+.5*f**3)
    wx, wy = weights(x-ix), weights(y-iy); total = 0
    for j in range(4):
        row = sum(wx[i][..., None]*art[iy+j-1, ix+i-1] for i in range(4)); total = total+wy[j][..., None]*row
    return np.clip(total, 0, 1)


def grid(P, rows, cols, v):
    """The tube at every texel: `v` is how far down the strip each ring sits."""
    at = (np.arange(rows)+.5)/rows; k = np.clip(np.searchsorted(v, at, 'right')-1, 0, len(v)-2)
    t = ((at-v[k])/np.maximum(v[k+1]-v[k], 1e-6)).clip(0, 1)[:, None, None]; Q = P[k]*(1-t)+P[k+1]*t
    c = (np.arange(cols)+.5)/cols*(P.shape[1]-1); j = np.clip(c.astype(int), 0, P.shape[1]-2); f = (c-j)[None, :, None]
    return Q[:, j]*(1-f)+Q[:, j+1]*f


def strip(P):
    """How far down its strip each ring sits: by height, so paint is spread evenly, with a little room for the caps."""
    step = np.maximum(np.abs(np.diff(P[..., 1].mean(1))), .25*np.linalg.norm(np.diff(P, axis=0), axis=2).mean(1))+.35
    v = np.r_[0, np.cumsum(step)]; return v/v[-1]


def beside(shape, x, y, z):
    """How far a spot on the trunk shows past the arm in the side drawings."""
    out = np.zeros(x.shape)
    for name, mine in (('armL', x > 0), ('armR', x <= 0)):
        arm = shape.parts[name][1:-1]; rows = arm[..., 1].mean(1); lo, hi = arm[..., 2].min(1), arm[..., 2].max(1)
        away = np.abs(z-np.interp(y, rows, (lo+hi)/2))-np.interp(y, rows, (hi-lo)/2)
        out = np.where(mine, np.maximum(ramp(away, 3, 8), ramp(rows[0]-y, 0, 4)), out)
    return out


def mix(a, b, t): return a*(1-t)+b*t


def hanging(shape, art, x, y, z, nx, edge):
    """Hair hung out to one side, past the `edge` of the body, where the front and the back have an arm in the way. It is
    about as wide as it is deep, so all of it is painted from the profile. Also says how much of a spot is such hair."""
    b = shape.b; rows = np.arange(len(shape.back)); at = lambda v: np.interp(y-b.top, rows, v)
    half, far, near = np.maximum(at(shape.tail[:, 0]), 6), at(shape.zb), at(shape.back); mid, deep = (far+near)/2, (near-far)*.4
    across = mid+((x-shape.fix['swing'])/half).clip(-1, 1)*deep; along = np.clip(z, mid-deep, mid+deep)
    spot = across+(along-across)*ramp(np.abs(nx), .55, .8)
    return lookup(art, b.c2+spot*b.k2, b.at(y, b.k2)), ramp(x-at(edge), 0, 4)*at((shape.tail[:, 0] > 0)*1.)

def paint(shape):
    b, page = shape.b, shape.b.page; art = page.bleed(b.slivers()); strips = {}; soft = blur(art, 3)
    atlas = np.zeros((ATLAS[1], ATLAS[0], 3), 'f'); rows = np.arange(len(shape.back))
    for name, rings, cols, (left, top, w, h) in LAYOUT:
        P, N = shape.parts[name], shape.normals(name); v = strips[name] = strip(P)
        Q = grid(P, h, w, v); n = grid(N, h, w, v); n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
        x, y, z = Q[..., 0], Q[..., 1]+b.top, Q[..., 2]; flat = np.maximum(np.hypot(n[..., 0], n[..., 2]), 1e-3)
        nx, nz = n[..., 0]/flat, n[..., 2]/flat
        front, back = lookup(art, b.cx+x, y), lookup(art, b.cb-x*b.kb, b.at(y, b.kb))
        profile = lambda theirs: lookup(art, b.c3-z*b.k3, b.at(y, b.k3)) if theirs else lookup(art, b.c2+z*b.k2, b.at(y, b.k2))
        out = np.abs(x-(x.max(1)+x.min(1))[:, None]/2)/np.maximum((x.max(1)-x.min(1))[:, None]/2, 1)
        if name == 'head':
            side = np.where((x > 0)[..., None], profile(True), profile(False)); s = ramp(out, .74, .88)
            if shape.fix.get('wild'): s = ramp(np.abs(nx), .72, .92)          # hair all round, wider than the face
            if shape.fix.get('mane'):                         # a lot of hair behind: its sides are in the profile
                behind = ramp(np.interp(y-b.top, rows, shape.back)-z, 1, 5)*np.interp(y-b.top, rows, (shape.tail[:, 0] > 0)*1.)
                s = np.maximum(s, ramp(np.abs(nx), .45, .75)*behind)
        elif name[:3] == 'leg':
            side = profile(name[3] == 'L'); s = ramp(np.abs(nx), .62, .85)*ramp(y-b.top, shape.palm, shape.palm+10)
        elif name[:3] == 'arm':
            side = profile(name[3] == 'L'); s = ramp(np.abs(nx), .55, .8)
        else:
            side = np.where((x > 0)[..., None], profile(True), profile(False))
            behind = ramp(np.interp(y-b.top, rows, shape.back)-z, 1, 5)*np.interp(y-b.top, rows, (shape.tail[:, 0] > 0)*1.)
            clear = np.maximum(ramp(y-b.top, shape.palm, shape.palm+10), np.maximum(behind, beside(shape, x, y-b.top, z)))
            s = ramp(np.abs(nx), .62, .85)*clear
            # Where the arm hides the side in every drawing, cloth from just inside the outline is drawn round.
            mid = (x.max(1)+x.min(1))[:, None]/2; x1 = mid+(x-mid)*.86; hid = ramp(np.abs(nx), .6, .9)[..., None]
            front = front*(1-hid)+lookup(soft, b.cx+x1, y)*hid; back = back*(1-hid)+lookup(soft, b.cb-x1*b.kb, b.at(y, b.kb))*hid
        f = ramp(nz, -.12, .12)[..., None]; s = s[..., None]
        color = (front*f+back*(1-f))*(1-s)+side*s
        if name in ('trunk', 'head') and 'swing' in shape.fix:
            hair, much = hanging(shape, art, x, y, z, nx, b.edges[1] if name == 'trunk' else b.outer[1]-4)
            color = mix(color, hair, (much*behind if name == 'head' else much)[..., None])
        atlas[top:top+h, left:left+w] = color
    return atlas, strips
