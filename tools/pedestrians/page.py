"""Cuts the four figures out of a pedestrian sheet: front, right side, left side and back, each on the same pixel grid."""
import numpy as np
import OpenImageIO as oiio


def read(path):
    return oiio.ImageBuf(str(path)).get_pixels(oiio.FLOAT)[..., :3].astype('f')


def shift(a, dy, dx, fill=0):
    out = np.full_like(a, fill)
    h, w = a.shape[:2]
    out[max(dy, 0):h+min(dy, 0), max(dx, 0):w+min(dx, 0)] = a[max(-dy, 0):h+min(-dy, 0), max(-dx, 0):w+min(-dx, 0)]
    return out


def grow(m, n=1):
    for i in range(n):
        m = m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
    return m


def shrink(m, n=1):
    return ~grow(~m, n)


def blur(a, r=1):
    """Mean over a square, by running totals."""
    a = np.asarray(a, 'f8')
    for axis in (0, 1):
        pad = [(0, 0)]*a.ndim; pad[axis] = (r+1, r)
        total = np.cumsum(np.pad(a, pad, mode='edge'), axis); n = a.shape[axis]
        a = (np.take(total, np.arange(2*r+1, 2*r+1+n), axis)-np.take(total, np.arange(n), axis))/(2*r+1)
    return a.astype('f')


def label(m):
    """Numbers connected areas from 1, by joining the runs of each row to those they touch in the row above."""
    h, w = m.shape
    edge = np.diff(np.pad(m, ((0, 0), (1, 1))).astype('i1'), axis=1)
    ys, a = np.nonzero(edge == 1); _, b = np.nonzero(edge == -1)
    root = np.arange(len(ys))

    def top(i):
        while root[i] != i:
            root[i] = root[root[i]]; i = root[i]
        return i
    first = np.searchsorted(ys, np.arange(h+1))
    for y in range(1, h):
        i, j = first[y-1], first[y]
        while i < first[y] and j < first[y+1]:
            if a[i] < b[j] and a[j] < b[i]:
                p, q = top(i), top(j); root[max(p, q)] = min(p, q)
            if b[i] < b[j]: i += 1
            else: j += 1
    _, name = np.unique([top(i) for i in range(len(ys))], return_inverse=True)
    out = np.zeros(m.shape, 'i4')
    for y, p, q, n in zip(ys, a, b, name): out[y, p:q] = n+1
    return out


def flood(seed, free):
    """Everything connected to the seed."""
    areas = label(free)
    hit = np.zeros(areas.max()+1, bool); hit[np.unique(areas[seed & free])] = True; hit[0] = False
    return hit[areas]


class Page:
    """`rgb` is the drawing, `solid` who is drawn on it, `fill` the colours carried out past the pen outline."""
    def __init__(self, path, holes=(), keep=()):
        self.rgb = rgb = read(path)
        h, w = rgb.shape[:2]
        # The page is judged by what surrounds the figures: first roughly, then against the paper close by.
        edge = np.concatenate([rgb[60:h-60, 12:26], rgb[60:h-60, w-26:w-12]], 1).reshape(-1, 3)
        base = np.median(edge, axis=0)
        title = np.zeros((h, w), bool); title[:16] = True; title[:31, 240:640] = True
        seed = np.zeros((h, w), bool); seed[34:h-30, 8:14] = seed[34:h-30, w-14:w-8] = True; seed[60:h-80, w//2-3:w//2+3] = True
        free = np.abs(rgb-base).max(2) < .13
        free |= title
        paper = flood(seed, free)
        bare = paper[60:h-50].mean(0) > .9; bare = np.convolve(bare, np.ones(17), 'same') > 16
        seed[60:h-50] |= bare                                     # wide gaps with nobody in them
        paper[:40] = paper[h-26:] = False; paper[:, :12] = paper[:, w-12:] = False
        near = np.broadcast_to(base, rgb.shape)
        for reach in (30, 16):                                    # leaving out ruled lines and shadows
            some = paper & (np.abs(rgb-near).max(2) < .06)
            weight = blur(blur(some.astype('f'), reach), reach//2)
            mean = blur(blur(rgb*some[..., None], reach), reach//2)/np.maximum(weight, 1e-4)[..., None]
            near = np.where(weight[..., None] > .01, mean, near)
        self.paper = near
        off = np.abs(rgb-near).max(2)
        free = off < .1; free |= title
        out = grow(flood(seed, shrink(free) | title), 2) & free       # not through gaps in the pen line
        self.solid = ~out & ~title
        self.ground = g = self._ground(self.solid)
        self._clean(); self.split()
        # Paper shut in between limbs and body: flat, large enough, and the same colour as the page around it. Seen
        # from the side nobody has any, so if there is some there, it is clothes the colour of paper.
        soft = blur(rgb, 1)
        shut = label(shrink((np.abs(soft-near).max(2) < .05) & ~out, 1)); names = shut.ravel()
        size = np.bincount(names); size[0] = 0
        a, b = self.runs[1][0], self.runs[2][1]; told = {shut[y, x] for x, y in holes}-{0}
        self.pale = pale = sum(int(size[i]) for i in np.unique(shut[90:g-40, a:b]) if i not in told) > 500
        pocket = 0 if pale else .03
        inside = np.zeros((h, w), bool); between = inside.copy()
        for i in np.flatnonzero(size > 30):
            m = shut == i; ys, xs = np.nonzero(m); x, y, tone = xs.mean(), ys.mean(), soft[m]
            run = self.runs[0 if x < a else 3]; legs = abs(x-(run[0]+run[1])/2) < 20 and y > g*.55 and ys.max() > g-60
            error, rough = np.abs((rgb-near)[m].mean(0)).max(), tone.mean(1).std()
            if i in told: inside |= m
            if a <= x < b and y < g*.26 and not pale and error+rough < .025 and size[i] > 60: inside |= m   # under a ponytail
            if a <= x < b or y < g*.26 or y > g*.7 and not legs: continue
            if error+rough < (.06 if legs else pocket):
                inside |= m
                if legs: between |= m
        for x, y in holes:                                        # too narrow to have been numbered
            spot = np.zeros((h, w), bool); spot[y-3:y+4, x-3:x+4] = True
            if not shut[y, x]: inside |= flood(spot, (off < .09) & ~out)
        self.solid &= ~(grow(inside, 2) | flood(between if pale else inside, free))
        # Nor is the page between the last ruled line and the floor.
        for y in range(g-12, g):
            edge = np.flatnonzero(np.diff(np.r_[0, off[y] < .1, 0]))
            for p, q in edge.reshape(-1, 2):
                if q-p > 21: self.solid[y, p:q] = False
        for x0, y0, x1, y1 in keep: self.solid[y0:y1, x0:x1] = True
        self._clean(); self.split()

    def _clean(self):
        self.solid[self.ground:] = False
        solid = self._lines(self.solid)
        areas = label(solid); size = np.bincount(areas.ravel()); size[0] = 0
        keep = (size > 9000)[areas]
        beside = np.zeros(len(size), bool); beside[np.unique(areas[grow(keep, 5)])] = True
        self.solid = keep | ((size > 25) & beside)[areas]

    def _ground(self, solid):
        """Just above the pen line everybody stands on, which is nearly always in the same place."""
        h = solid.shape[0]; usual = h-19 if h > 455 else h-23; rows = (self.rgb.max(2) < .55).mean(1)
        ink = np.convolve(rows, np.ones(2), 'same')[usual-4:usual+4]
        return usual-4+int(np.argmax(ink))+1

    def _lines(self, solid):
        """Drops ruled lines, floor shadows and specks: whatever is too thin to be somebody."""
        thick = grow(shrink(solid, 1), 2) & solid
        flat = solid & ~(shift(solid, 2, 0) & shift(solid, 1, 0) | shift(solid, -2, 0) & shift(solid, -1, 0)
                         | shift(solid, 1, 0) & shift(solid, -1, 0))       # under three pixels tall
        return thick & ~(flat & ~grow(shrink(solid, 2), 2))

    def split(self):
        """Finds the four figures by their columns."""
        cols = self.solid[60:self.ground-20].sum(0) > 3
        edges = np.flatnonzero(np.diff(np.r_[0, cols.astype(int), 0]))
        runs = [[a, b] for a, b in edges.reshape(-1, 2) if b-a > 4]
        while len(runs) > 4:                                        # a stray bag or braid belongs to its neighbour
            gaps = [runs[i+1][0]-runs[i][1] for i in range(len(runs)-1)]; i = int(np.argmin(gaps))
            runs[i:i+2] = [[runs[i][0], runs[i+1][1]]]
        if len(runs) != 4: raise ValueError(f'found {len(runs)} figures')
        w = self.solid.shape[1]
        cuts = [0]+[(runs[i][1]+runs[i+1][0])//2 for i in range(3)]+[w]
        self.cuts, self.runs = cuts, runs
        self.masks = []
        for i in range(4):
            m = np.zeros_like(self.solid); m[:, cuts[i]:cuts[i+1]] = self.solid[:, cuts[i]:cuts[i+1]]; self.masks.append(m)

    def bleed(self, paper=None, outline=2, reach=34):
        """Colours carried past the pen outline, so a surface never picks up paper or its own silhouette line. `paper` marks
        slivers of page too thin to have been found."""
        solid = self.solid if paper is None else self.solid & ~paper
        core = shrink(solid, outline)
        dark = self.rgb.max(2) < .3
        rim = solid & ~shrink(solid, outline+3) & dark       # the outline is wider in places
        core &= ~rim
        # Only sum the four neighbours of pixels reached in this pass.
        # The empty border lets row offsets work at the edges of the page.
        valid = np.pad(core, 1)
        step = valid.shape[1]
        wide = np.zeros((*valid.shape, 4), 'f')
        wide[1:-1, 1:-1, :3] = self.rgb*core[..., None]
        wide[1:-1, 1:-1, 3] = core
        pixels = wide.reshape(-1, 4)
        for _ in range(reach):
            fresh = ~valid[1:-1, 1:-1] & (valid[:-2, 1:-1] | valid[2:, 1:-1] |
                                          valid[1:-1, :-2] | valid[1:-1, 2:])
            y, x = np.nonzero(fresh)
            if not len(y): break
            i = (y+1)*step+x+1
            total = pixels[i-step]+pixels[i+step]+pixels[i-1]+pixels[i+1]
            pixels[i] = total/total[:, 3:]
            valid[y+1, x+1] = True
        return np.where(valid[1:-1, 1:-1, None], wide[1:-1, 1:-1, :3], self.rgb)
