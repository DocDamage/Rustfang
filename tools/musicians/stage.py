"""Cuts one musician out of an act's sheet and lays the figures out the way tools/pedestrians expects them.

The sheets show front, three-quarter, their left side and back, on one floor line. A pedestrian page has front, right
side, left side and back, so the right side is the left one mirrored and the three-quarter view is left out."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent/'pedestrians'))
import numpy as np
import OpenImageIO as oiio
from page import Page, blur, flood, grow, label, read, shrink

TALL = 404                                             # rows from crown to floor, the size pedestrians are read at
CELL, HEAD, FOOT = 340, 60, 24                         # width of a figure's place, and the rows left above and below


def resize(rgb, k):
    h, w = rgb.shape[:2]; spec = oiio.ImageSpec(w, h, 3, oiio.FLOAT); image = oiio.ImageBuf(spec)
    image.set_pixels(oiio.ROI(0, w, 0, h), np.ascontiguousarray(rgb))
    size = oiio.ROI(0, round(w*k), 0, round(h*k), 0, 1, 0, 3)
    return np.clip(oiio.ImageBufAlgo.resize(image, filtername='lanczos3', roi=size).get_pixels(oiio.FLOAT), 0, 1).astype('f')


class Stage(Page):
    """`box` is the member's panel inside its ruled lines: left, top, right, bottom, in sheet pixels. `cuts` are the three
    columns between the figures. `holes` are spots of paper that would be taken for cloth, `keep` boxes of cloth
    that would be taken for paper, and `drop` boxes with somebody else in them; all are in the pixels of the finished page, which `make.py --look` shows. `pockets` is how far from the
    paper's own colour a gap may be, lower for clothes in cream, and `floor` the row they stand on if it is not found.
    `ruled` is off for a hat the same cream as the paper, cut by the ruled line; the line is then left to `drop`.
    `turned` mirrors the back, for hair drawn over the other shoulder there, and `sides` looks for paper in the profile.
    `crossed` leaves the ruled lines only where there is hair both above and below them, and `fray` takes paper off the edges,
    up to that far from its colour, for dark clothes with ribbons and fringes."""
    def __init__(self, path, box, cuts, holes=(), keep=(), drop=(), pockets=.04, floor=None, ruled=True, turned=False, sides=False,
                 crossed=False, fray=0):
        x0, y0, x1, y1 = box; part = read(path)[y0:y1, x0:x1]; part = self._unruled(part, crossed) if ruled else part; known = floor and floor-y0
        solid, base, floor = self._outline(part, known)
        edges = [0]+[c-x0 for c in cuts]+[x1-x0]
        first = np.flatnonzero(solid[:, :edges[1]].sum(1) > 4)[0]; k = TALL/(floor-first)
        part = resize(part, k); solid, base, floor = self._outline(part, known and round(known*k))
        edges = [round(e*k) for e in edges]
        g = self.ground = HEAD+TALL; h, w = g+FOOT, CELL*4
        self.rgb = np.broadcast_to(base, (h, w, 3)).astype('f').copy(); self.solid = np.zeros((h, w), bool)
        for cell, (view, flip) in enumerate(((0, False), (2, True), (2, False), (3, turned))):
            a, b = edges[view], edges[view+1]; m = solid[:, a:b]; on = np.flatnonzero(m.sum(0) > 2)
            a, b = a+on[0], a+on[-1]+1; shade, m = part[:floor, a:b], solid[:floor, a:b]
            if flip: shade, m = shade[:, ::-1], m[:, ::-1]
            up = min(floor, g); left = cell*CELL+(CELL-(b-a))//2
            to = (slice(g-up, g), slice(left, left+b-a)); mine = grow(m[floor-up:], 3)
            self.rgb[to] = np.where(mine[..., None], shade[floor-up:], self.rgb[to]); self.solid[to] = m[floor-up:]
        self.paper = np.broadcast_to(base, self.rgb.shape); self.pale = False
        for xa, ya, xb, yb in drop: self.solid[ya:yb, xa:xb] = False
        self._clean(); self.split()
        self._pockets(holes, keep, pockets, (0, 1, 2, 3) if sides else (0, 3), fray)

    def _unruled(self, rgb, crossed=False):
        """Takes out the ruled lines at the top of a panel, except where somebody stands in front of them."""
        rgb = rgb.copy(); h = rgb.shape[0]; base = np.median(rgb[:, :10].reshape(-1, 3), 0)
        ink = np.abs(rgb-base).max(2) > .1; rows = np.flatnonzero(ink[:h//9].mean(1) > .42)
        lines = [r for r in np.split(rows, np.flatnonzero(np.diff(rows) > 1)+1) if 0 < len(r) < 6]
        if crossed:
            wide = lambda row: np.convolve(row, np.ones(5), 'same') > 0; seen = (base-rgb).max(2) > .16
            for line in lines:
                a, b = line[0], line[-1]; over = wide(seen[max(a-2, 0)]) & wide(seen[b+2])
                rgb[max(a-2, 0):b+3, ~over] = base
            return rgb
        for line in reversed(lines):                       # from the lowest up, as they come in pairs
            a, b = max(line[0]-2, 0), line[-1]+3
            over = ink[max(a-3, 0):a].any(0) if a > 5 and not any(0 < line[0]-r[-1] < 8 for r in lines) else ink[b:b+3].any(0)
            rgb[a:b, ~over] = base; ink[a:b, ~over] = False
        return rgb

    def _outline(self, rgb, known=None):
        """Who is drawn on a panel, the colour of its paper, and the row of its floor."""
        h, w = rgb.shape[:2]
        base = np.median(np.concatenate([rgb[:, :10].reshape(-1, 3), rgb[:, -10:].reshape(-1, 3)]), 0)
        off = np.abs(rgb-base).max(2); free = off < .1; seed = np.zeros((h, w), bool)
        seed[:, :3] = seed[:, -3:] = True; seed[:3] |= free[:3]
        out = grow(flood(seed, shrink(free)), 2) & free
        solid = ~out
        # The floor is the lowest row that is ink nearly all the way across somewhere between two figures.
        dark = rgb.max(2) < .5; low = int(h*.8); rows = dark[low:].sum(1)
        floor = low+int(np.argmax(rows))
        while floor > low and dark[floor-1].sum() > rows.max()*.72: floor -= 1
        if known: floor = known
        solid[floor-1:] = False; solid = self._lines(solid)
        areas = label(solid); size = np.bincount(areas.ravel()); size[0] = 0
        return (size > size.max()*.012)[areas], base.astype('f'), floor-1

    def _clean(self):
        self.solid[self.ground:] = False
        solid = self._lines(self.solid); areas = label(solid); size = np.bincount(areas.ravel()); size[0] = 0
        self.solid = (size > 60)[areas]

    def split(self):
        self.cuts = [i*CELL for i in range(5)]; self.masks = []; self.runs = []
        for i in range(4):
            m = np.zeros_like(self.solid); m[:, self.cuts[i]:self.cuts[i+1]] = self.solid[:, self.cuts[i]:self.cuts[i+1]]
            on = np.flatnonzero(m.any(0)); self.masks.append(m); self.runs.append([on[0], on[-1]+1])

    def _pockets(self, holes, keep, wanted, views, fray=0):
        """Paper shut in between limbs and body, and behind hair that hangs clear of the back."""
        soft = blur(self.rgb, 1); flat = np.abs(soft-self.paper).max(2); g = self.ground
        shut = label(shrink(flat < .055, 1) & self.solid); size = np.bincount(shut.ravel()); size[0] = 0
        told = {shut[y, x] for x, y in holes}-{0}; inside = np.zeros(self.solid.shape, bool)
        for i in np.flatnonzero(size > 24):
            m = shut == i; ys, xs = np.nonzero(m); view = int(xs.mean())//CELL
            rough = soft[m].mean(1).std(); error = np.abs((self.rgb-self.paper)[m].mean(0)).max()
            free = view in views and ys.mean() > HEAD+TALL*.24 and error+rough < wanted
            if i in told or free: inside |= m
        self.pockets = inside; was = self.solid.copy()
        self.solid &= ~flood(inside, grow(inside, 3) & (np.abs(self.rgb-self.paper).max(2) < .11))
        if fray: self.solid &= ~flood(~self.solid, ~self.solid | (np.abs(self.rgb-self.paper).max(2) < fray))
        for x0, y0, x1, y1 in keep: self.solid[y0:y1, x0:x1] = was[y0:y1, x0:x1]; self.pockets[y0:y1, x0:x1] = False
        self._clean(); self.split()
