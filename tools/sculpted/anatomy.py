"""The parts everybody shares: a face pressed into the front of the head, and hands with fingers. Written as formulas, in
units of the head they go on, so they fit whoever they are put on."""
import numpy as np


def bump(x, y, cx, cy, sx, sy, turn=0.):
    c, s = np.cos(turn), np.sin(turn); a, b = x-cx, y-cy
    return np.exp(-((a*c+b*s)/sx)**2-((b*c-a*s)/sy)**2)


def ramp(v, a, b): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)


def face(x, y, marks, woman):
    """How far the face stands out from a plain egg, in head half-widths. `x` runs from -1 to 1 across the face, and `y`
    down it from the eyes (0) to the chin (1); `marks` has the rows of brow, nose and mouth on that scale."""
    a = np.abs(x); brow, nose, mouth, gap, wide, lips = (marks[k] for k in ('brow', 'nose', 'mouth', 'eyes', 'lips', 'full')); out = 0*x
    soft = .72 if woman else 1.
    out -= .115*bump(a, y, gap*.98, .015, .20, .105)                                   # sockets
    out += .062*bump(a, y, gap, .02, .125, .062)                                       # eyeballs under their lids
    out -= .022*bump(a, y, gap, .02+.075, .15, .016)                                   # fold under the eye
    out += .055*soft*bump(a, y, gap*.95, brow-.02, .26, .055, -.05)                    # brow ridge
    out += .035*soft*bump(x, y, 0, brow, .14, .07)
    bridge = ramp(y, brow-.05, brow+.12)*ramp(y, nose+.02, nose-.03); down = np.clip((y-brow)/max(nose-brow, .1), 0, 1)
    out += bridge*(.060+.125*down**1.5)*np.exp(-(x/(.095+.060*down))**2)               # nose, wider and further out below
    out += .055*bump(x, y, 0, nose-.060, .110, .070)                                   # its tip
    out += .070*bump(a, y, .125, nose-.035, .058, .048)                                # wings
    out -= .050*bump(a, y, .068, nose+.012, .034, .020)                                # nostrils
    out -= .020*bump(a, y, .215, nose+.03, .035, .13, .42)                             # from the nose to the mouth
    out -= .018*bump(x, y, 0, (nose+mouth)/2, .035, .055)                              # groove under the nose
    round_ = np.exp(-(a/(wide*.80))**4)
    out += (.050+.020*lips)*round_*np.exp(-((y-mouth+.040-.018*np.cos(a*9))/.036)**2)   # upper lip
    out += (.058+.026*lips)*np.exp(-(a/(wide*.66))**4)*np.exp(-((y-mouth-.052)/.042)**2)      # lower lip
    out -= .055*np.exp(-(a/wide)**6)*np.exp(-((y-mouth)/.016)**2)                      # the line between them
    out -= .025*bump(a, y, wide*1.02, mouth, .045, .045)                               # corners
    out -= .034*bump(x, y, 0, mouth+.135, .20, .040)                                   # above the chin
    out += .050*soft*bump(x, y, 0, .90, .21, .105)                                     # chin
    out += .045*bump(a, y, .60, .245, .20, .13, -.35)                                  # cheekbones
    out -= .030*bump(a, y, .52, .56, .17, .17)                                         # hollow of the cheek
    return out


# ---- skull
#        row:   crown                                 eyes                              chin          neck
ROWS = [-1.0, -.985, -.94, -.86, -.72, -.5, -.25, 0, .25, .5, .7, .85, .95, 1.02, 1.10, 1.25, 1.7]
WIDE = [0, .21, .42, .62, .81, .955, 1.0, .99, .965, .90, .80, .69, .62, .60, .60, .61, .70]
FORE = [-.10, .16, .38, .59, .79, .95, 1.01, .985, 1.0, 1.02, 1.02, 1.0, .92, .72, .50, .43, .42]
REAR = [-.12, -.40, -.64, -.86, -1.06, -1.22, -1.27, -1.22, -1.08, -.90, -.80, -.76, -.75, -.74, -.74, -.75, -.80]


def skull(y, u, neck=.60):
    """A bare head without its features: sideways and forward places in head half-widths, for rows `y` (eyes 0, chin 1)
    and angles `u` (0 to the front, a quarter to the left ear)."""
    y = np.asarray(y, float)[:, None]; a = np.asarray(u, float)[None]*2*np.pi; at = lambda v: np.interp(y, ROWS, v); w, f, b = at(WIDE), at(FORE)*1.08, at(REAR)*1.12
    w = np.where(y > .8, w+(neck-.60)*ramp(y, .8, 1.02), w); mid = np.minimum(-.18+0*y, f-.05); s, c = np.sin(a), np.cos(a); jaw = ramp(y, .30, .95)*ramp(y, 1.08, .98)
    p = np.where(c > 0, 2.15-.42*jaw, 2.15); q = (np.abs(s)**p+np.abs(c)**p)**(-1/p)
    return w*s*q, mid+np.where(c > 0, f-mid, mid-b)*c*q


def ear(side):
    """An ear, as a flat shell: across (away from the head), down (-.5 to .5) and forward, in its own height."""
    t = np.linspace(-1, 1, 9)[:, None]; a = np.arange(13)[None]/12*2*np.pi; tall = np.where(np.abs(t) >= 1, .02, np.sqrt(np.maximum(1-np.abs(t)**2.4, 0))); lobe = np.where(t > .3, 1-.45*(t-.3)/.7, 1.)
    fore = np.sin(a)*.30*tall*lobe+.05*t; out = np.cos(a)*.085*tall+.115*(1-(fore+.3)/.6)*tall+.02; down = .5*t+0*a
    P = np.stack([out*side, down, fore], -1); return P[:, ::-1] if side < 0 else P


def ear_relief(h, w):
    """Its rim and hollow, as a height, on the outer half of the strip."""
    v, u = np.meshgrid((np.arange(h)+.5)/h*2-1, (np.arange(w)+.5)/w, indexing='ij'); x = np.sin(u*2*np.pi)*-1; y = v/.92; r = np.hypot(x*.95, y); up = np.cos(u*2*np.pi) > 0
    rim = np.exp(-((r-.86)/.10)**2)*np.where(x > .45, .35, 1); fold = np.exp(-((np.hypot(x*1.2+.05, y+.02)-.52)/.09)**2)*np.where((x > .2) | (y > .45), .15, .8); deep = np.exp(-((x-.12)/.28)**2-((y-.08)/.34)**2)
    return (rim*.9+fold*.6-deep*1.1)*up


# ---- hands
FINGERS = [(.36, .92, .098, .10), (.115, 1.0, .104, .02), (-.125, .95, .100, -.05), (-.345, .76, .086, -.13)]   # across, long, thick, spread


def rings(path, radius, cols, flat=1., first=None):
    """A round tube along points, closed at its far end. Gives rings x (cols+1) points; `flat` squashes it along `first`."""
    path = np.asarray(path, float); way = np.gradient(path, axis=0); way /= np.linalg.norm(way, axis=1, keepdims=True)
    side = np.asarray(first if first is not None else (1, 0, 0), float)[None]; side = side-(side*way).sum(1, keepdims=True)*way; side /= np.linalg.norm(side, axis=1, keepdims=True)
    fore = np.cross(way, side); a = np.arange(cols+1)/cols*2*np.pi
    return path[:, None]+radius[:, None, None]*(np.sin(a)[None, :, None]*side[:, None]*flat+np.cos(a)[None, :, None]*fore[:, None])


HAND = [(9, 14)]+[(9, 8)]*5                                 # rings and columns: the palm, four fingers, the thumb


def hand(side):
    """A hand at ease. Y runs from the wrist (0) to the tips (about -1), Z from the little finger to the thumb, and X away
    from the leg. Breadth of the palm is 1 along Z; the thickness is along X."""
    y = np.array([.10, .02, -.10, -.32, -.56, -.80, -.95, -1.04, -1.06])
    half = np.array([.33, .33, .37, .46, .50, .49, .45, .34, .05]); deep = np.array([.23, .22, .22, .235, .22, .195, .17, .12, .02])
    a = np.arange(15)/14*2*np.pi; mid = np.array([0, 0, .01, .03, .02, .01, 0, 0, 0])
    c, s = np.cos(a), np.sin(a); sq = lambda v: np.sign(v)*np.abs(v)**.82
    palm = np.stack([deep[:, None]*sq(s), np.repeat(y[:, None], 15, 1)+.05*(c*(y[:, None] < -.7)), mid[:, None]+half[:, None]*sq(c)], -1)
    palm[..., 0] -= .05*np.exp(-((y[:, None]+.5)/.3)**2)*(np.sin(a) < 0)*-1                # the hollow of the palm
    out = [palm]; t = np.array([0, .22, .42, .62, .78, .90, .965, .993, 1.])
    for at, long, thick, lean in FINGERS:
        bend = .55*t**1.4+(.12 if at < 0 else 0)*t                                    # curled towards the leg
        long = long+.12; step = np.diff(t, prepend=0)*long; down = -.74-np.cumsum(step*np.cos(bend)); back = -np.cumsum(step*np.sin(bend))
        r = thick*np.array([1.02, 1.08, 1.0, 1.04, .96, .90, .70, .36, .03]); out.append(rings(np.c_[back+.0, down, at+lean*t*long], r, 8, 1.0))
    long, bend = .86, .25*t; step = np.diff(t, prepend=0)*long
    path = np.c_[-.03-.18*t, -.16-np.cumsum(step*np.cos(.62-.5*t)), .28+np.cumsum(step*np.sin(.62-.5*t))]
    out.append(rings(path, .135*np.array([1.25, 1.35, 1.15, 1.0, .98, .92, .72, .36, .03]), 8, .9))
    if side < 0: out = [(p*[-1, 1, 1])[:, ::-1] for p in out]
    return out
