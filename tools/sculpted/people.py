"""Pedestrians as sculpts, straight from their sheets. Run with Blender's own Python, which has everything this needs:

    python.exe tools/sculpted/people.py RF001A RF020D [--out folder] [--jobs 4]

Measures each person with tools/pedestrians, and then builds a finer body: a face with a nose and lips, hands with
fingers, and cloth whose pen lines have become folds and seams. Everybody has the same points and triangles, so the
game draws them all at once. Writes assets/sculpted/people/<id>.rfc."""
import gzip, json, os, struct, sys, tempfile, time
from multiprocessing import Pool
from pathlib import Path
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]
sys.path = [p for p in sys.path if Path(p or '.').resolve() != HERE]; sys.path[:0] = [str(REPO/'tools/pedestrians'), str(HERE)]
import numpy as np
import OpenImageIO as oiio
import paint as painter
import shape as shaper
import anatomy
from equipment import body_for
from fixes import FIXES
from page import Page, blur, grow
from relief import carve, gauss, ramp, skin_like
from upper_body import arm_profile

SIZE = 512
# rings, columns, and the box in the picture: left, top, width, height. src/sculpted/people-layout.js has the same list.
TUBES = {'trunk': (60, 48, (0, 0, 248, 284)), 'head': (56, 60, (248, 0, 264, 128)),       # 'head' is hair and hats
         'armL': (30, 16, (0, 284, 124, 164)), 'armR': (30, 16, (124, 284, 124, 164)),
         'legL': (48, 24, (248, 276, 132, 236)), 'legR': (48, 24, (380, 276, 132, 236))}
HANDS = {'handL': (0, 448, 124, 64), 'handR': (124, 448, 124, 64)}
FACE = (72, 60, (248, 128, 200, 148)); EAR = (448, 128, 64, 64)
DEEP = 3.0                                                    # pixels of the sheet that a full step in height stands for
HAND_LONG = .112                                              # of somebody's height


def P_k(ring, u): return np.stack([np.interp(u, np.arange(len(ring)), ring[:, k]) for k in range(3)], 1)[None]


def fine(who, sheet):
    """The measured body with more rings, and without the nose, which the face brings itself."""
    shaper.LAYOUT[:] = [(n, r, c, box) for n, (r, c, box) in TUBES.items()]; painter.ATLAS = (SIZE, SIZE)
    if not hasattr(shaper, '_ring'): shaper._ring = shaper.ring
    shaper.ring = lambda a, b, n, cols, tail=None, nose=0., dense=240: shaper._ring(a, b, n, cols, tail, 0., dense)
    fix = FIXES.get(who, {}); page = Page(sheet, **{k: fix[k] for k in ('holes', 'keep') if k in fix}); body = body_for(page, who, fix)
    if hasattr(body, 'equipment'): raise ValueError('comes with '+body.equipment['kind']+', which has no sculpt yet')
    s = shaper.Shape(body); dome(s); S = s.head_surface; rings, cols, _ = TUBES['head']; at = np.linspace(0, 1, rings-2)**1.45*(len(S)-1)
    i = np.minimum(at.astype(int), len(S)-2); f = (at-i)[:, None, None]; P = np.empty((rings, cols+1, 3)); u = np.linspace(0, S.shape[1]-1, cols+1); j = np.minimum(u.astype(int), S.shape[1]-2); g = (u-j)[None, :, None]
    D = S[i]*(1-f)+S[i+1]*f; P[1:-1] = D[:, j]*(1-g)+D[:, j+1]*g
    k = 11; c = S[k].mean(0); t = np.clip((k-at)/k, 0, 1); q = np.sqrt(np.maximum(1-t*t, 0)); top = at < k; P[1:-1][top] = (c+(P_k(S[k], u)-c)*np.maximum(q, .02)[:, None, None])[top]; P[1:-1, :, 1][top] = (at-2.5*t)[top, None]
    y = P[1:-1, :, 1]; side = np.sin(np.linspace(0, 2*np.pi, cols+1))**2; chin = s.neck-2; y -= 3.5*side*ramp(y, chin-14, chin-2)*ramp(y, chin+7, chin)
    P[0], P[-1] = P[1, :-1].mean(0)-[0, .05, 0], P[-2, :-1].mean(0)+[0, .6, 0]; s.parts['head'] = P; s.wrist = {}
    for name, side in (('L', 1), ('R', -1)):
        rows, mid, wide, deep = arm_profile(body, side); arm = body.limbs[side]; z0 = getattr(s, 'arm'+name)['joint'][2]; reach = np.clip(arm['palm']-z0, -10, 30); end = rows[-1]-body.tall*HAND_LONG*.93
        rings, cols, _ = TUBES['arm'+name]; t = np.linspace(0, 1, rings-1); yy = rows[0]+(end-rows[0])*(t*.86+.14*t**2); m, w, d = (np.interp(yy, rows, q) for q in (mid, wide, deep)); w[0] = d[0] = .05
        z = z0+reach*((yy-rows[0])/(rows[-1]-rows[0]))**1.3; a = np.arange(cols+1)/cols*2*np.pi*(1 if side > 0 else 1)
        P = np.empty((rings, cols+1, 3)); P[:-1] = np.stack([side*m[:, None]+w[:, None]*np.sin(a), np.repeat(yy[:, None], cols+1, 1), z[:, None]+d[:, None]*np.cos(a)], -1); P[-1] = P[-2, :-1].mean(0)+[0, .8, 0]
        s.parts['arm'+name] = P; s.wrist[name] = (side*m[-1], yy[-1], z[-1], w[-1], d[-1], rows[-1]); getattr(s, 'arm'+name)['seen'] = None
        # Which way the hand hangs on: on along the forearm.
        k = rings*2//3; s.wrist[name] += (P[-2, :-1].mean(0)-P[k, :-1].mean(0),)
    s._weights(); return s


def dome(s):
    """Closes the crown, which the title of a sheet often cuts off flat."""
    S = s.head_surface; k = 11; c = S[k].mean(0)
    for i in range(k):
        q = np.sqrt(max(1-((k-i)/k)**2, 0)); limit = S[k]-c; want = np.hypot(limit[:, 0], limit[:, 2])*q; have = S[i]-c; size = np.maximum(np.hypot(have[:, 0], have[:, 2]), 1e-3); cut = np.minimum(1, np.maximum(want, .3)/size); S[i, :, 0], S[i, :, 2] = c[0]+have[:, 0]*cut, c[2]+have[:, 2]*cut
        S[i, :, 1] = i-2.5*(1-i/k)


def throat(s, marks):
    """How wide the neck is where it shows skin, in head half-widths."""
    b = s.b; seen = []
    for i in range(s.neck+3, s.neck+int(b.tall*.022)):
        row = skin_like(b.page.rgb[b.top+i][None], marks['tone'])[0] > .4; c = int(b.cx+marks['mid']); k = 0
        while k < marks['half']*1.1 and row[c+k] and row[c-k]: k += 1
        seen.append(k)
    return float(np.clip(np.median(seen)/marks['half'], .56, .84)) if seen and np.median(seen) > marks['half']*.4 else .66


def collar(s, marks):
    """Draws the top of the trunk in round the neck, whatever hair hangs beside it."""
    P = s.parts['trunk']; h = marks['half']; rows = P[..., 1]; past = np.maximum(rows-s.neck, 0); free = h*marks['neck']*1.10+past*(1+past*.035); x = P[..., 0]-marks['mid']; tail = np.interp(rows, np.arange(len(s.tail)), s.tail[:, 0]) > 0; z0 = marks['z']-.16*h
    q = np.maximum(np.abs(x)/np.maximum(free, 1), 1); behind = tail*ramp(P[..., 2], z0-h*1.0, z0-h*1.6); P[..., 0] = marks['mid']+x*(behind+(1-behind)/q)
    P[..., 1] -= behind*ramp(past, h*1.3, 0)*h*.75; P[..., 2] = z0+(P[..., 2]-z0)*(1-.22*behind*ramp(past, h*.8, 0))   # a tail starts inside the hair
    low, high = z0-free*1.08, z0+free*1.02; P[..., 2] = P[..., 2]*behind+(1-behind)*np.clip(P[..., 2], np.where(past < h*1.2, low, -1e3), np.where(past < h*1.2, high, 1e3))


def landmarks(s):
    """Rows of the eyes, brows, nose and mouth in the front drawing, where the two halves of a face agree on them."""
    b = s.b; rgb = b.page.rgb; chin = s.neck-3; S = s.head_surface; low = S[max(chin-22, 1):chin-6]; mid = float(np.median((low[..., 0].max(1)+low[..., 0].min(1))/2)); long = b.tall*.060
    # A face is as wide as the pen line round its cheeks. Ears and hair stand outside of it.
    plan = b.tall*.041; t = np.arange(0, 1.55, 1/plan/2); at = np.arange(int(chin-long*.80), int(chin-long*.36)); edges = {}
    for sign in (1, -1):
        d = painter.lookup(rgb, b.cx+mid+sign*t[None]*plan*np.ones((len(at), 1)), (at[:, None]+b.top+.5)*np.ones((1, len(t)))).max(2); d = np.clip(1-d/max(float(np.median(d[:, t < .5])), .05), 0, 1); d = gauss(d, .6)*np.exp(-((t-1.0)/.32)**2)[None]*(t > .68)
        edges[sign] = float(np.median(t[d.argmax(1)]))*plan
    half = float(np.clip((edges[1]+edges[-1])/2, b.tall*.036, b.tall*.047)); mid += float(np.clip((edges[1]-edges[-1])/2, -4, 4))
    off = np.linspace(-1, 1, 81); rows = np.arange(chin-int(long*1.7), chin+1); face = painter.lookup(rgb, b.cx+mid+off[None]*half*np.ones((len(rows), 1)), (rows[:, None]+b.top+.5)*np.ones((1, 81))); light = face.max(2)
    cheek = light[(rows > chin-long*.62) & (rows < chin-long*.35)][:, (np.abs(off) > .3) & (np.abs(off) < .6)]; tone_l = float(np.median(cheek)); dark = np.clip(1-light/max(tone_l, .05), 0, 1); pair = np.minimum(dark, dark[:, ::-1]*1.4)
    down = (rows-(chin-long))/long; a = np.abs(off); near = lambda v, w: np.exp(-((down-v)/w)**2)
    # Eyes are dark on both sides and light between them. A mouth or moustache is dark in the middle.
    eyes = np.maximum(pair[:, (a > .28) & (a < .62)].mean(1)-.75*dark[:, a < .13].mean(1), 0); eyes = gauss(np.c_[eyes, eyes], .8)[:, 0]
    # Brows are a second dark band above; of two bands the lower is the eyes.
    score = eyes*near(-.02, .30); top = int(score.argmax()); eye = top
    below = [i for i in range(top+3, min(top+int(long*.34), len(rows)-1)) if eyes[i] >= eyes[i-1] and eyes[i] >= eyes[i+1] and eyes[i] > .45*eyes[top] and down[i] < .17]
    if below and down[top] < .02: eye = below[0]
    brow = eye-int(round(long*.24)); up = eyes[max(eye-int(long*.42), 0):max(eye-3, 1)]
    if len(up) and up.max() > .12: brow = max(eye-int(long*.42), 0)+int(up.argmax())
    if chin-rows[eye] > b.tall*.078: chin = int(rows[eye]+b.tall*.062)                 # the rest is beard
    scale = chin-rows[eye]; d2 = (rows-rows[eye])/scale; core = dark[:, a < .30].mean(1); lip = core*np.exp(-((d2-.62)/.10)**2); mouth = int(lip.argmax()); tip = dark[:, a < .16].mean(1)*np.exp(-((d2-.36)/.08)**2); nose = int(tip.argmax())
    spread = pair[max(eye-1, 0):eye+2].mean(0)*(a > .2)*(a < .75); gap = float((spread*a).sum()/max(spread.sum(), 1e-3)); gap = .5*gap+.5*.44
    line = dark[max(mouth-1, 0):mouth+2].mean(0); wide = float(np.clip(a[line > max(.35*line.max(), .08)].max(initial=.3), .24, .44)); y = lambda i: float((rows[i]-rows[eye])/scale)
    n, m = float(np.clip(y(nose), .28, .46)), float(np.clip(y(mouth), .54, .74))
    if m-n < .19: n = m-.24
    # Skin is the bright, warm colour most of a face has; a moustache or glasses are neither.
    q = face[(d2 > -.45) & (d2 < .95)][:, a < .78].reshape(-1, 3); v = q.max(1); warm = (q[:, 0] >= q[:, 1]) & (q[:, 1] >= q[:, 2]) & (q[:, 2] < q[:, 0]*.80); q = q[warm] if warm.mean() > .2 else q; v = q.max(1); tone = np.median(q[v >= np.percentile(v, 45)], 0)
    y0 = rows[eye]; at = [i for i in range(len(s.zf)) if .55 < (i-y0)/scale < .95]; z = float(np.median([s.zf[i]-half*np.interp((i-y0)/scale, anatomy.ROWS, anatomy.FORE) for i in at]))-.04*half
    return dict(z=z, eye=float(rows[eye]), chin=float(chin), scale=float(scale), half=half, mid=mid, brow=float(np.clip(y(brow), -.36, -.17)), nose=n, mouth=m, eyes=float(np.clip(gap, .38, .50)), lips=wide, full=.5, tone=tone)


def cleaned(s, marks):
    """The sheet's colours and heights. Faces keep their drawn eyes, brows and lips."""
    b = s.b; page = b.page; H, W = page.solid.shape; yy, xx = np.mgrid[0:H, 0:W].astype('f4'); f = np.zeros((H, W), 'f4')
    x = (xx+.5-b.cx-marks['mid'])/marks['half']; y = (yy+.5-b.top-marks['eye'])/marks['scale']
    f = ramp(np.abs(x), .93, .74)*ramp(y, -.50, -.34)*ramp(y, .93, .80)
    color, height, ink = carve(page.rgb, page.solid, f)
    # Cloth lies on top of skin.
    skin = skin_like(color, marks['tone'])*page.solid; on = gauss((1-skin)*page.solid, .8); height = height+.30*on*(1-f)
    # Dark hair is drawn as light strands between black lines, and is as dark as both together.
    light = lambda v: gauss(v.max(2)*page.solid, 2.5)+.02; head = ramp(yy-b.top, s.neck+6, s.neck-4)*(1-skin)*(1-f); color = color*(np.clip(light(page.rgb)/light(color), .3, 1.1)**(.25+.60*head))[..., None]
    # Brown hair can have the hue of skin, but it is full of lines.
    busy = ramp(gauss(ink, 2.6), .10, .26)*ramp(yy-b.top, s.neck+4, s.neck-4)*(1-f); half = marks['half']*.7; row = b.top+marks['eye']+marks['scale']*(marks['brow']-.12); part = lambda cx, lo, hi: (slice(int(lo), int(hi)), slice(int(cx-half), int(cx+half)))
    back, crown = part(b.cb, b.top+s.neck*.15, b.top+s.neck*.55), part(b.cx+marks['mid'], b.top+2, max(row-6, b.top+6)); lines = busy[back].mean()
    if '--trace' in sys.argv: print(f"  {b.who} back: skin {skin[back].mean():.2f}, lines {lines:.2f}; crown: skin {skin[crown].mean():.2f}, lines {busy[crown].mean():.2f}; eye {marks['eye']:.0f}, chin {marks['chin']:.0f}")
    if lines > .45: skin = skin*(1-busy*np.maximum(ramp(yy, row, row-5), skin[back].mean() > .35))
    color = color*(1-.55*ink*head)[..., None]                    # strands stay drawn
    return color, height, skin, f


def bake(s, pictures):
    """Paints each picture onto the body with the ordinary painter, whose masks come from the drawing itself."""
    b = s.b; page = b.page; true = page.rgb; masks = {k: getattr(painter, k) for k in ('hand_paper', 'crotch_paper', 'heel_paper', 'profile_hands', 'pen_lines', 'cheek_fit')}
    slivers = b.slivers(); one = {k: masks[k](b) for k in ('hand_paper', 'crotch_paper', 'heel_paper')}; far = masks['profile_hands'](s); lines = masks['pen_lines'](true); fit = []
    try:
        b.slivers = lambda: slivers.copy(); painter.pen_lines = lambda art: lines; painter.profile_hands = lambda q: far
        for k, v in one.items(): setattr(painter, k, lambda q, v=v: v)

        def cheeks(*a, **k):
            if not fit: fit.append(masks['cheek_fit'](*a, **k))
            return fit[0]
        painter.cheek_fit = cheeks; out = []
        for p in pictures: page.rgb = p.astype('f4'); out.append(painter.paint(s)[0])
        return out
    finally:
        page.rgb = true; del b.slivers
        for k, v in masks.items(): setattr(painter, k, v)


def facing(Q):
    """Outward normals of a map of points that runs round and down."""
    du = np.roll(Q, -1, 1)-np.roll(Q, 1, 1); du[:, 0] = Q[:, 1]-Q[:, -2]; du[:, -1] = du[:, 0]; dv = np.gradient(Q, axis=0); n = np.cross(du, dv); n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
    out = Q-Q.mean(1, keepdims=True); return n*np.sign((n*out).sum(2).mean()+1e-9)


class Shade:
    """How open every spot is: the body as small blocks, blurred, looked up a little way outside the surface."""
    STEP = 3.
    def __init__(self, maps):
        every = np.concatenate([Q.reshape(-1, 3) for Q in maps]); self.lo = every.min(0)-30; n = ((every.max(0)+30-self.lo)/self.STEP).astype(int)+1; g = np.zeros(n, 'f4')
        for Q in maps:
            q = Q[::2, ::3]; c = q.mean(1, keepdims=True)
            for t in np.linspace(0, .97, 14): i = ((c+(q-c)*t-self.lo)/self.STEP).astype(int).reshape(-1, 3); g[i[:, 0], i[:, 1], i[:, 2]] = 1
        self.levels = []
        for s in (1.4, 3.6):
            r = int(3*s+1); k = np.exp(-(np.arange(-r, r+1)/s)**2/2); k /= k.sum(); a = g
            for ax in range(3):
                m = np.moveaxis(a, ax, 0); p = np.pad(m, [(r, r), (0, 0), (0, 0)]); a = np.moveaxis(sum(q*p[i:i+m.shape[0]] for i, q in enumerate(k)), 0, ax)
            self.levels.append((s, a.astype('f4')))

    def __call__(self, Q, N):
        out = np.ones(Q.shape[:-1])
        for s, a in self.levels:
            p = (Q+N*s*self.STEP-self.lo)/self.STEP; p = np.clip(p, 0, np.array(a.shape)-1.01); i = p.astype(int); f = p-i; v = 0
            for dx in (0, 1):
                for dy in (0, 1):
                    for dz in (0, 1): v = v+a[i[..., 0]+dx, i[..., 1]+dy, i[..., 2]+dz]*np.where(dx, f[..., 0], 1-f[..., 0])*np.where(dy, f[..., 1], 1-f[..., 1])*np.where(dz, f[..., 2], 1-f[..., 2])
            out = out*(1-np.clip((v-.17)/.75, 0, 1)*.80)
        return out


def pick(M, y, x):
    """Values between the texels of a map."""
    h, w = M.shape[:2]; y, x = np.clip(y, 0, h-1), np.clip(x, 0, w-1); i, j = np.minimum(y.astype(int), h-2), np.minimum(x.astype(int), w-2); f, g = (y-i), (x-j)
    if M.ndim == 3: f, g = f[..., None], g[..., None]
    return (M[i, j]*(1-g)+M[i, j+1]*g)*(1-f)+(M[i+1, j]*(1-g)+M[i+1, j+1]*g)*f


def polar(x, z): return np.hypot(x, z), np.arctan2(x, z)


def heads(s, marks, woman, color, shell, bare):
    """The skull with its face, the hair or hat over it, and the ears. `shell` is the measured outline of the head, which
    is drawn in under the skull wherever the sheet shows skin."""
    b = s.b; h, mid, scale, z0 = (marks[k] for k in ('half', 'mid', 'scale', 'z')); rings, cols, (left, top, wide, high) = FACE
    crown = float(np.clip((-marks['eye']+1.5)/scale, -1.12, -.80)); squash = lambda y: np.where(y < 0, y*-crown, y)
    rows = np.concatenate([np.linspace(-1, -.86, 14)[:-1], np.linspace(-.86, 1.08, high-24), np.linspace(1.08, 1.7, 12)[1:]]); u = columns('head', wide-1)
    x, z = anatomy.skull(rows, u, marks['neck']); y = np.repeat(squash(rows)[:, None], wide, 1); turn = np.cos(u*2*np.pi)[None]
    front = ramp(turn, .10, .62)*ramp(np.abs(x), 1.0, .74); z = z+anatomy.face(x, y, marks, woman)*front*ramp(y, 1.12, .95)*ramp(y, -.55, -.3)
    trunk = s.parts['trunk']; tr = trunk[..., 1].mean(1); ahead = np.interp(marks['eye']+y[:, 0]*scale, tr, np.where(np.abs(trunk[..., 0]-mid) < h*.5, trunk[..., 2], -1e3).max(1)); limit = (ahead-1.5-z0)/h; into = ramp(y[:, 0], 1.02, 1.22)[:, None]
    z = z*(1-into)+into*np.minimum(z, limit[:, None]-(.42*1.08-np.minimum(z, .42*1.08))*.5)
    Q = np.stack([mid+x*h, marks['eye']+y*scale, z0+z*h], -1); py = Q[..., 1]+b.top
    # Its paint: the front drawing on the face, the side drawings behind it, and plain skin where the ear is modelled.
    face = painter.lookup(color, b.cx+Q[..., 0], py); lat = Q[..., 2]; left_side = np.sin(u*2*np.pi)[None] > 0
    side = np.where(left_side[..., None], painter.lookup(color, b.c3-lat*b.k3, b.at(py, b.k3)), painter.lookup(color, b.c2+lat*b.k2, b.at(py, b.k2)))
    rear = painter.lookup(color, b.cb-Q[..., 0]*b.kb, b.at(py, b.kb)); mix = lambda p, q, t: p*(1-t[..., None])+q*t[..., None]; tone = marks['tone']
    near = ramp(np.hypot((z+.16)/.50, (y-.12)/.42), 1.15, .8)*ramp(turn, .75, .5)*np.ones_like(y); side = mix(side, np.broadcast_to(tone*.97, side.shape), near)
    # Bits of page or of the coat behind the head never belong on a cheek.
    paint = mix(face, side, 1-ramp(np.abs(x), .90, .70)*ramp(turn, .30, .55)); paint = mix(paint, rear, ramp(-turn, .5, .8)*np.ones_like(y))
    core = color[np.clip((b.top+marks['eye']+squash(rows)*scale).astype(int), 0, len(color)-1)][:, int(b.cx+mid-h*.25):int(b.cx+mid+h*.25)+1]; core = gauss(np.median(core, 1)[:, None], 1.5)[:, 0]
    paint = mix(paint, np.broadcast_to(core[:, None]*.94, paint.shape), ramp(y, .97, 1.05))
    # Loose ends of pen lines round the face are not on the skin; a beard is broad enough to tell apart.
    odd = 1-skin_like(paint, tone); stray = odd*(1-ramp(gauss(odd, 5), .40, .65))*(1-ramp(np.abs(x), .92, .72)*ramp(turn, .30, .55)*ramp(y, -.55, -.40)); own = (1-odd)[..., None]**2+1e-4; paint = mix(paint, gauss(paint*own, 5)/gauss(own, 5), np.clip(stray*1.5, 0, 1))
    # Hair: where the outline of the head shows something other than skin.
    X, Y, Z = (shell[..., 0]-mid)/h, (shell[..., 1]-marks['eye'])/scale, (shell[..., 2]-z0)/h; R, A = polar(X, Z+.16); T = np.cos(A); hair = 1-bare
    line = marks['brow']-.10; keep = ramp(T, .15, .5)*ramp(np.abs(X), 1.0, .78)*ramp(Y, line-.10, line+.02); beard = ramp(Y, .30, .5)*ramp(T, -.15, .15); hair = hair*(1-np.maximum(keep, beard))
    spots = [(np.sin(A)*sign > .6) & (Y > -.10) & (Y < .42) & (Z > -.55) & (Z < .3) for sign in (1, -1)]; ears = float(np.mean([bare[q].mean() if q.any() else 1 for q in spots])); shown = [ears > .36]*2
    scalp = np.maximum(ramp(Y, line+.02, line-.18), ramp(T, -.05, -.35)*ramp(Y, .80, .60)); ear = ramp(np.hypot((Z+.12)/.42, (Y-.16)/.36), 1.4, 1.0); hair = hair+(.36*scalp*(1-ear)-.10-.80*ear*shown[0])+.30*ramp(Y, line-.02, line-.20)*(hair.mean(1, keepdims=True) > .55)*(1-ramp(T, .30, .62))*(1-np.maximum(keep, beard))
    pad = np.pad(hair, ((0, 0), (12, 12)), mode='wrap'); hair = gauss(gauss(pad, 1.2) > .42, 2.0)[:, 12:-12]; m = ramp(hair, .12, .80)*ramp(Y, 1.45, 1.15); R = gauss(np.pad(R, ((0, 0), (12, 12)), mode='wrap'), 1.0)[:, 12:-12]
    dense = np.linspace(-np.pi, np.pi, 181); sx, sz = anatomy.skull(rows, np.linspace(0, 1, 361), marks['neck']); under = np.empty((len(rows), 181))
    for i in range(len(rows)):
        rr, aa = polar(sx[i], sz[i]+.16); o = np.argsort(aa); under[i] = np.interp(dense, aa[o], rr[o], period=2*np.pi)
    at = np.interp(Y, squash(rows), np.arange(len(rows))); base = pick(under, at, (A+np.pi)/(2*np.pi)*180); base = np.where(Y < crown, 0, base)
    if shown[0]:   # the outline is as wide as the ears, the hair behind them is not
        lid = base+.17+3*ramp(Y, -.02, -.75)+3*(1-ramp(T, -.90, -.25)*ramp(T, .95, .7))+2*ramp(Y, .60, 1.05); R = np.minimum(R, lid)
    out = np.maximum(base-.12, .02)*(1-m)+np.maximum(R, base+.05)*m; Y = np.maximum(Y, crown+.07)*(1-m)+Y*m
    shell = np.stack([mid+out*np.sin(A)*h, marks['eye']+Y*scale, z0+(out*np.cos(A)-.16)*h], -1)
    spare = np.clip(bare*1.3, 0, 1)*ramp(m, .05, .5)
    return Q, paint, shell, m, spare, shown


def columns(name, cols):
    """How far round each column of points sits. On a head most of them are in the face."""
    t = np.linspace(0, 1, cols+1); return t-.50*np.sin(2*np.pi*t)/(2*np.pi) if name == 'head' else t


def head_pulls(s, P):
    """The bones of a point of the head go by how high it is, as they do on the ordinary head."""
    W, rows = s.pulls['head'].mean(1), s.parts['head'][..., 1].mean(1); o = np.argsort(rows, kind='stable')
    return np.stack([np.interp(P[..., 1], rows[o], W[o, k]) for k in range(W.shape[1])], -1)


def build(who, sheet):
    s = fine(who, sheet); b = s.b; b.who = who; marks = landmarks(s); woman = sheet.stem.rsplit('_', 1)[-1][0] == 'F'; marks['neck'] = throat(s, marks); collar(s, marks); color, height, skin, f = cleaned(s, marks); three = lambda v: np.repeat(v[..., None], 3, 2)
    # heights are packed so that none looks like ink or paper
    art, high, bare = bake(s, [color, three(np.clip(.6+height*.4, .32, 1)), three(.35+.6*skin)]); high = (high[..., 0]-.6)/.4; bare = np.clip((bare[..., 0]-.35)/.6, 0, 1)
    maps = {}
    for name, (rings, cols, (left, top, w, h)) in TUBES.items():
        P = s.parts[name]; v = painter.strip(P); maps[name] = [painter.grid(P, h, w, v), v]
    l, t, w, h = TUBES['head'][2]; Q, paint, shell, hair, spare, shown = heads(s, marks, woman, color, maps['head'][0], bare[t:t+h, l:l+w]); maps['head'][0] = shell; high[t:t+h, l:l+w] *= hair
    # No scalp shows through hair: skin that strayed into it takes the colour of the strands round it.
    ours = art[t:t+h, l:l+w]; deep = ours[..., 2]/(ours[..., 0]+1e-3)-marks['tone'][2]/max(marks['tone'][0], 1e-3); spare = spare*ramp(deep, -.20, -.10)       # gold braid is no skin
    own = (1-spare)[..., None]**2*hair[..., None]+1e-4; strands = gauss(art[t:t+h, l:l+w]*own, 6)/gauss(own, 6); art[t:t+h, l:l+w] = art[t:t+h, l:l+w]*(1-spare[..., None])+strands*spare[..., None]
    q = maps['trunk'][0]; l2, t2, w2, h2 = TUBES['trunk'][2]; bare_neck = gauss(bare[t2:t2+h2, l2:l2+w2], 1.5)*ramp(q[..., 1]-s.neck, 1.0*marks['half'], .25*marks['half']); axis = np.array([marks['mid'], marks['z']-.16*marks['half']]); arm = q[..., ::2]-axis; far = np.hypot(arm[..., 0], arm[..., 1]); bare_neck = ramp(bare_neck, .3, .8)*ramp(far, marks['half']*1.7, marks['half']*1.2)
    q[..., ::2] = axis+arm*(1-bare_neck*(1-np.minimum(1, marks['half']*marks['neck']*.97/np.maximum(far, 1))))[..., None]
    boxes = {**TUBES, 'face': FACE}; maps['face'] = [Q, np.linspace(0, 1, FACE[0])]
    l, t, w, h = FACE[2]; art[t:t+h, l:l+w] = paint; high[t:t+h, l:l+w] = 0; bare[t:t+h, l:l+w] = 1
    # The outline jumps by a line where a hand was cut away from the hip.
    q = maps['trunk'][0]; calm = np.pad(q[..., ::2].reshape(len(q), -1), ((6, 6), (0, 0)), mode='edge'); k = np.exp(-(np.arange(-6, 7)/2.4)**2/2); calm = sum(c*calm[i:i+len(q)] for i, c in enumerate(k/k.sum())).reshape(q.shape[:2]+(2,)); w = ramp(np.minimum(np.arange(len(q)), np.arange(len(q))[::-1]), 5, 14)[:, None, None]; q[..., ::2] = q[..., ::2]*(1-w)+calm*w
    relief = np.zeros((SIZE, SIZE, 3), 'f4'); relief[..., :2] = .5; relief[..., 2] = 1; gloss = np.zeros((SIZE, SIZE), 'f4'); shade = Shade([q for q, _ in maps.values()])
    for name, (rings, cols, (left, top, w, h)) in boxes.items():
        Q, v = maps[name]; box = (slice(top, top+h), slice(left, left+w)); H = high[box].astype('f8'); seam = (H[:, 0]+H[:, -1])/2; edge = np.minimum(np.arange(w), np.arange(w)[::-1])[None]; H = H+(seam[:, None]-H)*np.clip(1-edge/3, 0, 1); H[:2], H[-2:] = 0, 0
        N = facing(Q); du = np.linalg.norm(np.gradient(Q, axis=1), axis=2)+.05; dv = np.linalg.norm(np.gradient(Q, axis=0), axis=2)+.05; du, dv = np.maximum(du, .12), np.maximum(dv, .12)
        sx, sy = -np.gradient(H*DEEP, axis=1)/du, -np.gradient(H*DEEP, axis=0)/dv; big = np.sqrt(1+sx*sx+sy*sy); relief[box][..., 0] = .5+.5*sx/big; relief[box][..., 1] = .5+.5*sy/big
        relief[box][..., 2] = np.clip(shade(Q, N)*(1+np.clip(H-gauss(H, 3), -.5, .1)*.9), 0, 1); Q += N*(gauss(H, .8)*DEEP*.55)[..., None]*np.clip(np.minimum(np.arange(h), np.arange(h)[::-1])/4, 0, 1)[:, None, None]
        cloth = 1-bare[box]; low = ramp(Q[..., 1], b.tall*.915, b.tall*.95); gloss[box] = .30*(1-cloth)+cloth*(.42 if name == 'head' else .18+.42*low)
    points, bones = [], []; tone = marks['tone']
    for name, (rings, cols, (left, top, w, h)) in boxes.items():
        Q, v = maps[name]; u = columns(name, cols)*(w-1); r = np.clip(v*h-.5, 0, h-1); P = pick(Q, *np.meshgrid(r, u, indexing='ij')); P[0], P[-1] = P[0, :-1].mean(0), P[-1, :-1].mean(0); P[:, -1] = P[:, 0]
        W = head_pulls(s, P) if name == 'face' else s.pulls[name]
        if name != 'face': k = columns(name, cols)*(W.shape[1]-1); W = pick(W, *np.meshgrid(np.arange(rings), k, indexing='ij'))
        g = pick(gloss[top:top+h, left:left+w], *np.meshgrid(r, u, indexing='ij')); points.append((P, np.repeat(v[:, None], cols+1, 1), g)); bones.append(W)
    l, t, w, h = EAR; H = anatomy.ear_relief(h, w); art[t:t+h, l:l+w] = np.clip(tone*[.92, .85, .83]*(.92+.20*np.minimum(H[..., None], .4)), 0, 1); relief[t:t+h, l:l+w, 0] = .5-np.gradient(H, axis=1)*2.2; relief[t:t+h, l:l+w, 1] = .5-np.gradient(H, axis=0)*2.2; relief[t:t+h, l:l+w, 2] = np.clip(.88+.25*H, .4, 1)
    for side, seen in zip((1, -1), shown):
        P = anatomy.ear(side); size = marks['scale']*.60; turn = .30; out = P[..., 0]*side; fore = P[..., 2]; hold = 1 if seen else .3
        q = np.stack([marks['mid']+side*(marks['half']*(.99 if seen else .5)+out*size*1.35*hold), marks['eye']+marks['scale']*.13+P[..., 1]*size*hold, marks['z']+(-.20*marks['half'])+(fore+P[..., 1]*-turn*.5)*size*hold], -1)
        points.append((q, np.repeat(np.linspace(0, 1, 9)[:, None], 13, 1), np.full((9, 13), .3))); bones.append(head_pulls(s, q))
    for name, side in (('L', 1), ('R', -1)):
        x, y0, z, wide, deep, end, way = s.wrist[name]; arm = b.limbs[side]; left, top, w, h = HANDS['hand'+name]; long = (end-y0)/1.86; rows = np.arange(int(y0)-3, int(end)-1); ramp1 = []
        for i in rows:
            p, q = sorted((b.cx+side*(arm['inner'][min(i, len(arm['inner'])-1)]+2.5), b.cx+side*(arm['outer'][min(i, len(arm['outer'])-1)]-2.5))); px = color[min(b.top+i, len(color)-1), int(p):int(q)+1]; ramp1.append(np.median(px, 0) if len(px) > 1 else tone)
        ramp1 = np.array(ramp1); body = np.median(ramp1[len(ramp1)//4:len(ramp1)*3//4], 0); near = np.abs(ramp1-body).max(1) < .16; ramp1 = np.where(near[:, None], ramp1*.4+body*.6, ramp1); ramp1[len(ramp1)//3:] = body
        strip = np.stack([np.interp(np.linspace(0, len(rows)-1, h), np.arange(len(rows)), ramp1[:, c]) for c in range(3)], 1); art[top:top+h, left:left+w] = strip[:, None]
        way = way/np.linalg.norm(way); down = way*[1, 1, .6]; down /= np.linalg.norm(down); out = np.array([side, 0, 0.])-down*down[0]*side; out /= np.linalg.norm(out); fore = np.array([0, 0, 1.]); fore = fore-down*(fore@down); fore /= np.linalg.norm(fore)
        breadth = float(np.clip(max(deep*2.0, b.tall*.050), b.tall*.046, b.tall*.060)); is_skin = float(skin_like(body[None, None], tone)[0, 0]); W = np.zeros(len(shaper.BONES)); W[shaper.BONES.index('fore'+name)] = 1
        for P in anatomy.hand(side):
            q = np.array([x, y0-1, z])+P[..., :1]*side*out*breadth-P[..., 1:2]*down*long+P[..., 2:]*fore*breadth; vv = np.clip(-P[..., 1]/1.9, 0, 1); points.append((q, vv, np.full(vv.shape, .3*is_skin+.35*(1-is_skin)))); bones.append(np.broadcast_to(W, P.shape[:2]+(len(W),)))
        relief[top:top+h, left:left+w, 2] = np.interp(np.arange(h)/h, [0, .1, .45, .55, 1], [.75, 1, .95, .82, 1])[:, None]
    return s, art, relief, points, bones, marks, woman


def webp(a, quality):
    img = oiio.ImageBuf(oiio.ImageSpec(a.shape[1], a.shape[0], 3, oiio.UINT8)); img.set_pixels(oiio.ROI(0, a.shape[1], 0, a.shape[0]), np.ascontiguousarray((np.clip(a, 0, 1)*255+.5).astype('u1'))); img.specmod().attribute('Compression', f'webp:{quality}')
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder)/'a.webp'
        if not img.write(str(file)): raise OSError(img.geterror())
        return file.read_bytes()


def pack(s, art, relief, points, bones, marks, woman):
    """Header; places (3 x i16, 1/16000 m, each less the one before), where down its strip (u16), three bones and two pulls
    (u8), gloss (u8), each kind together; then the colours and the relief as WebP."""
    b = s.b; scale = shaper.METRES*(.965 if woman else 1.02); P = np.concatenate([p.reshape(-1, 3) for p, _, _ in points]); P = np.stack([P[:, 0]*scale, (b.tall-P[:, 1])*scale, P[:, 2]*scale], 1); q = np.rint(P*16000).clip(-32767, 32767).astype('<i2')
    if not np.isfinite(P).all(): raise ValueError('a point has no place')
    v = np.rint(np.concatenate([a.reshape(-1) for _, a, _ in points]).clip(0, 1)*65535).astype('<u2'); g = np.rint(np.concatenate([a.reshape(-1) for _, _, a in points]).clip(0, 1)*255).astype('u1'); W = np.concatenate([w.reshape(-1, w.shape[-1]) for w in bones])
    top = np.argsort(-W, axis=1, kind='stable')[:, :3]; pull = np.take_along_axis(W, top, 1); pull /= np.maximum(pull.sum(1, keepdims=True), 1e-6); d = np.diff(q, axis=0, prepend=np.zeros((1, 3), '<i2')).astype('<i2')
    body = gzip.compress(d.T.tobytes()+np.diff(v, prepend=v[:1]*0).astype('<u2').tobytes()+top.T.astype('u1').tobytes()+np.rint(pull[:, :2].T*255).astype('u1').tobytes()+g.tobytes(), 9, mtime=0); a, r = webp(art, 86), webp(relief, 82)
    head = json.dumps(dict(points=len(q), sizes=[len(body), len(a), len(r)], face={k: round(float(marks[k]), 4) for k in ('eye', 'chin', 'half', 'brow', 'nose', 'mouth')}), separators=(',', ':')).encode(); head += b' '*(-(8+len(head)) % 4)
    return b'RFC1'+struct.pack('<I', len(head))+head+body+a+r


def job(args):
    sheet, out = args; start = time.time(); who = sheet.stem[:6]
    try: data = pack(*build(who, sheet)); (out/(who.lower()+'.rfc')).write_bytes(data); return who, len(data), time.time()-start, ''
    except Exception as error:
        import traceback
        return who, 0, 0, f'{type(error).__name__}: {error}' if '--trace' not in sys.argv else traceback.format_exc()


if __name__ == '__main__':
    args = sys.argv[1:]; take = lambda flag, other: args[args.index(flag)+1] if flag in args else other
    out = Path(take('--out', REPO/'assets/sculpted/people')); out.mkdir(parents=True, exist_ok=True); names = [a.upper() for a in args if a.upper().startswith('RF') and len(a) == 6]
    sheets = {p.stem[:6]: p for p in (REPO/'docs/images/pedestrians/turnarounds').glob('RF*.png')}; bad = [n for n in names if n not in sheets]
    if bad or not names: print('No such sheet:', *bad); sys.exit(2)
    with Pool(min(int(take('--jobs', 4)), len(names))) as pool:
        failed = 0
        for who, size, took, error in pool.imap_unordered(job, [(sheets[n], out) for n in names]):
            failed += bool(error); print(f'FAILED {who}: {error}' if error else f'built {who}: {size//1024} KB in {took:.0f} s', flush=True)
    sys.exit(1 if failed else 0)
