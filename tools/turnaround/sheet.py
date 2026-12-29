"""Reads a turnaround sheet: silhouettes, limb widths and colour lookups in sheet pixels."""
import numpy as np
import OpenImageIO as oiio

def read(path):
    return oiio.ImageBuf(str(path)).get_pixels(oiio.FLOAT)[..., :3].astype('f')

def page(path, cols, ground, tall=1012, foot=956, gap=40, under=False, bare=None):
    """One figure of a Nightmares sheet on a page like the other drivers': its half of the sheet drawn twice as large, with
    `cols` [(left, middle, right, top), ...] of its front, side and back views in pixels of a sheet 1536 wide. The views stand
    side by side and the feet, drawn at row `ground`, on row `foot`; one with left and right swapped is mirrored. Rules, titles and the three-quarter view stay behind.
    `under` is for beasts on four legs: page shows beneath the side view too. Below the row `bare` whatever is as pale as
    the page is page, seen through torn cloth. Returns the page, the columns of the three middles
    and those of the two gaps between the views."""
    art = oiio.ImageBuf(str(path)); k = 3072/art.spec().width
    art = oiio.ImageBufAlgo.resize(art, filtername='lanczos3', roi=oiio.ROI(0, 3072, 0, round(art.spec().height*k))).get_pixels(oiio.FLOAT)[..., :3].astype('f')
    cols = [[round(2*v) for v in c] for c in cols]; y0 = round(ground*2)-foot; wide = sum(abs(c[2]-c[0]) for c in cols)+gap*4; x = gap; views = []; split = []
    top = cols[0][3]; paper = np.median(art[top+60:top+560, max(min(cols[0][0], cols[0][2])-10, 36):min(cols[0][0], cols[0][2])+14].reshape(-1, 3), axis=0); out = np.empty((tall, wide, 3), 'f'); out[:] = paper
    for i, (x0, m, x1, top) in enumerate(cols):
        part = art[max(top, y0):min(y0+foot+30, len(art)), min(x0, x1):max(x0, x1)]; r = max(top, y0)-y0; part = plain(part[:, ::-1] if x0 > x1 else part, paper, (foot-8-r, abs(m-x0)) if i != 1 or under else None)
        if bare: low = part[max(bare-r, 0):]; pale = (np.abs(low-paper).max(2) < .16) | (low.min(2) > .9); low[grown(~grown(~pale, 2), 4)] = paper
        out[r:r+len(part), x:x+part.shape[1]] = part; views.append(x+abs(m-x0)); x += part.shape[1]+gap; split.append(x-gap//2)
    return np.clip(out, 0, 1), tuple(views), split[:2]

def grown(m, r):
    """A mask spread by `r` pixels."""
    for _ in range(r): g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; m = g
    return m
def plain(part, colour, seed=None, tolerance=.13, throat=3):
    """Lays one even colour over the stained, grainy page round a figure, without leaking through gaps `throat` pixels wide.
    `seed` (row, column) is a spot between the feet, closed off from the rest by the ground line."""
    q = np.pad(part, ((1, 1), (1, 1), (0, 0)), mode='edge'); q = sum(q[1+a:len(q)-1+a, 1+b:q.shape[1]-1+b] for a in (-1, 0, 1) for b in (-1, 0, 1))/9; h, w = q.shape[:2]
    rim = np.concatenate([q[:h//2, :8].reshape(-1, 3), q[:h//2, -8:].reshape(-1, 3), q[:6].reshape(-1, 3)]); page = np.median(rim[rim.min(1) > .55], axis=0)
    near = (np.abs(q-page).max(2) < tolerance) & (q.min(2) > .5); wide = ~grown(~near, throat); out = np.zeros_like(wide); out[:, :3] = wide[:, :3]; out[:, -3:] = wide[:, -3:]; out[:3] = wide[:3]; out[-3:] = wide[-3:]; count = -1
    if seed: y, x = seed; out[max(y-50, 0):y, x-2:x+3] |= wide[max(y-50, 0):y, x-2:x+3]
    while count != out.sum():
        count = out.sum()
        for _ in range(24): out = grown(out, 1) & wide
    out = grown(out, throat+1) & near; part = part.copy(); part[out] = colour; return part

class Sheet:
    """`views` are the columns of the body's middle in the front, side and back drawings. With it given, `turned` says the
    side view faces right; it is mirrored on loading, so every sheet reads the same way. `paper` lists extra spots of
    bare page that a figure closes off."""
    def __init__(self, path, ground, tolerance=.075, views=None, turned=False, paper=(), split=None, flip_back=None, pockets=True):
        self.rgb = read(path) if not isinstance(path, np.ndarray) else path; self.views, self.ground, self.pockets = views, ground, pockets
        h, w = self.rgb.shape[:2]
        if views is not None:
            a, b = split or [self._gap(*p) for p in zip(views, views[1:])]
            if turned:
                r = min(views[1]-a, b-views[1]); part = self.rgb[:, views[1]-r:views[1]+r+1].copy()
                self.rgb[:, views[1]-r:views[1]+r+1] = part[:, ::-1]
            if flip_back:                       # a back view drawn as a mirror image, from this row down
                r = views[2]-b; part = self.rgb[flip_back:ground, views[2]-r:views[2]+r+1].copy(); self.rgb[flip_back:ground, views[2]-r:views[2]+r+1] = part[:, ::-1]
            self._figures(paper, tolerance, (a, b)); return
        paper = np.median(self.rgb[h//4:h//2, 4:12].reshape(-1, 3), axis=0)
        near = np.abs(self.rgb - paper).max(axis=2) < tolerance
        # Paper enclosed by a figure (steel plates, teeth) belongs to the figure.
        out = np.zeros_like(near)
        out[:, 0] = near[:, 0]; out[:, -1] = near[:, -1]
        out[ground-8] = near[ground-8]        # paper between the feet is closed off by the ground line
        count = -1
        while count != out.sum():
            count = out.sum()
            for _ in range(24):
                grow = out.copy()
                grow[1:] |= out[:-1]; grow[:-1] |= out[1:]
                grow[:, 1:] |= out[:, :-1]; grow[:, :-1] |= out[:, 1:]
                out = grow & near
        self.solid = ~out
        self.fill = self.bleed()

    def _gap(self, a, b):
        """The emptiest column between two views."""
        lo, hi = a+(b-a)//4, b-(b-a)//4; part = self.rgb[120:self.ground-20, lo:hi]; page = np.median(part.reshape(-1, 3), axis=0)
        clear = (np.abs(part-page).max(2) < .06).sum(0).astype('f'); clear = np.convolve(clear, np.ones(9)/9, 'same'); return lo+int(np.argmax(clear))

    def _figures(self, spots, tolerance, gaps):
        g = self.ground; h, w = self.rgb.shape[:2]; f, s, b = self.views; seeds = []
        page = np.median(np.concatenate([self.rgb[g//3:g*2//3, x-3:x+4].reshape(-1, 3) for x in gaps]), axis=0)
        near = np.abs(self.rgb-page).max(axis=2) < tolerance
        out = np.zeros_like(near)
        for x in gaps: out[110:g-4, x] = near[110:g-4, x]
        for x in (f, b): out[g-34:g-6, x-2:x+3] = near[g-34:g-6, x-2:x+3]
        for x, y in spots: out[y-2:y+3, x-2:x+3] = True
        if self.pockets:                        # page shut in between hair, arms and cloth
            flat = self.rgb; flat = sum(np.roll(flat, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1))/9
            bare = (np.abs(flat-page).max(2) < .032).astype('f'); full = bare.copy()
            for axis in (0, 1): full = np.min([np.roll(full, d, axis) for d in range(-4, 5)], 0)
            full[:100] = 0; full[g-4:] = 0; out |= (full > 0) & near
        # Label the bare page by growing the seeds along rows, then columns, until nothing changes.
        count = -1
        while count != out.sum():
            count = out.sum()
            for _ in range(24):
                grow = out.copy(); grow[1:] |= out[:-1]; grow[:-1] |= out[1:]; grow[:, 1:] |= out[:, :-1]; grow[:, :-1] |= out[:, 1:]
                out = grow & near
        # Specks in the page's grain are page.
        speck = ~out
        for _ in range(2):
            c = speck.astype('i1'); n = sum(np.roll(c, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1)); speck &= n > 3
        self.solid = speck; self.solid[g-1:] = False; self.fill = self.bleed()
        soft = sum(np.roll(self.fill, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1))/9
        self.fill = np.clip(self.fill+(self.fill-soft)*.45, 0, 1)

    weave = False                        # True fills healed cloth with pieces of the same cloth instead of one flat colour
    def patchwork(self, part, hole, spare, flat, tile=None, lap=None, tries=260):
        """`part` with `hole` filled by overlapping tiles of the drawing that look most like the colour `flat`, each chosen to
        agree with what already lies beside it. `spare` is (drawing, usable), the tiles' source. None where there is no such cloth."""
        tile = tile or max(24, round(42*min(self.ground/956, 1))); lap = lap or tile//3
        art, ok = spare; h, w = ok.shape; sums = lambda m: np.pad(np.cumsum(np.cumsum(m, 0), 1), ((1, 0), (1, 0))); box = lambda c, y, x: c[y+tile, x+tile]-c[y, x+tile]-c[y+tile, x]+c[y, x]
        y, x = np.meshgrid(np.arange(0, h-tile, 6), np.arange(0, w-tile, 6), indexing='ij'); y, x = y.ravel(), x.ravel(); full = box(sums(ok.astype('f8')), y, x) >= tile*tile*.995; y, x = y[full], x[full]
        if len(y) < 12: return None
        off = box(sums(np.abs(art-flat).mean(2).astype('f8')), y, x)/tile**2; best = np.argsort(off)[:40]
        if off[best[min(11, len(best)-1)]] > .16: return None
        # Straps, buckles and badges are other colours than the cloth, or lighter; its own folds and pen lines are only darker.
        near = np.concatenate([art[y[i]:y[i]+tile:3, x[i]:x[i]+tile:3].reshape(-1, 3) for i in best]); lit = near.max(1); cloth = np.median(near[lit > np.quantile(lit, .4)], axis=0)
        lit = art.max(2); tint = lambda c: c/np.maximum(c.sum(-1, keepdims=True), .06); alien = (lit > .16) & ((np.abs(tint(art)-tint(cloth)).max(2) > .07) | (lit > cloth.max()+.2))
        off = off+box(sums(alien.astype('f8')), y, x)/tile**2; best = np.argsort(off)[:tries]
        best = best[off[best] < off[best[0]]+.05]; bank = np.stack([art[y[i]:y[i]+tile, x[i]:x[i]+tile] for i in best]); part = part.copy(); H, W = hole.shape; done = ~hole; ys, xs = np.nonzero(hole); r = np.random.default_rng(1); used = np.zeros(len(bank))
        ramp = np.minimum(np.arange(tile)+1, tile-np.arange(tile))/lap; ramp = np.clip(np.minimum(ramp[:, None], ramp[None]), 0, 1)
        for v in range(ys.min()-lap, ys.max()+1, tile-lap):
            for u in range(xs.min()-lap, xs.max()+1, tile-lap):
                a, b, c, d = max(v, 0), min(v+tile, H), max(u, 0), min(u+tile, W)
                if b <= a or d <= c or not hole[a:b, c:d].any(): continue
                see = done[a:b, c:d]; T = bank[:, a-v:b-v, c-u:d-u]; cost = used*.004+r.uniform(0, .004, len(bank))
                if see.any(): g = see[::3, ::3]; cost = cost+(((T[:, ::3, ::3]-part[a:b, c:d][::3, ::3])**2).sum(3)*g).sum((1, 2))/max(g.sum(), 1)
                i = int(np.argmin(cost)); used[i] += 1; k = np.where(see, np.where(hole[a:b, c:d], ramp[a-v:b-v, c-u:d-u], 0), 1)[..., None]; part[a:b, c:d] = part[a:b, c:d]*(1-k)+T[i]*k; done[a:b, c:d] = True
        return part

    def cloth(self, reach=64, fold=26):
        """The drawing for clothes: past its edge the cloth goes on as its own mirror image, where `fill` has only streaks."""
        if getattr(self, 'cloth_', None) is None:
            core = ~grown(~self.solid, 5); h, w = core.shape; Y, X = np.meshgrid(np.arange(h, dtype='i4'), np.arange(w, dtype='i4'), indexing='ij'); y, x = np.where(core, Y, -9999), np.where(core, X, -9999); best = (y-Y)**2+(x-X)**2
            for d in (32, 16, 8, 4, 2, 1, 1):            # the closest pixel of the drawing, handed on in ever shorter leaps
                for dy, dx in ((d, 0), (-d, 0), (0, d), (0, -d), (d, d), (d, -d), (-d, d), (-d, -d)):
                    to, by = (slice(max(dy, 0), h+min(dy, 0)), slice(max(dx, 0), w+min(dx, 0))), (slice(max(-dy, 0), h+min(-dy, 0)), slice(max(-dx, 0), w+min(-dx, 0)))
                    a, b = y[by].copy(), x[by].copy(); far = (a-Y[to])**2+(b-X[to])**2; m = far < best[to]; best[to] = np.where(m, far, best[to]); y[to] = np.where(m, a, y[to]); x[to] = np.where(m, b, x[to])
            m = ~core & (best <= reach**2) & ~(self.solid & (best > 44**2)); y, x, dy, dx = y[m], x[m], y[m]-Y[m], x[m]-X[m]; d = np.maximum(np.hypot(dy, dx), 1); back = fold-np.abs(d % (2*fold)-fold)
            put = np.zeros((len(d), 2), int); todo = np.ones(len(d), bool); put[:] = np.stack([y, x], 1)
            for part in (1, .6, .3):
                a, b = np.clip(np.rint(y+dy/d*back*part).astype(int), 0, h-1), np.clip(np.rint(x+dx/d*back*part).astype(int), 0, w-1); ok = todo & core[a, b]; put[ok] = np.stack([a, b], 1)[ok]; todo &= ~ok
            self.cloth_ = self.fill.copy(); self.cloth_[m] = self.fill[put[:, 0], put[:, 1]]
        return self.cloth_

    def heal(self, outlines, grow=3., cloth=False):
        """The drawing with some outlines painted out by what surrounds them, or by a colour: (outline, colour).
        With `cloth` large holes without a colour are mended with the cloth round them."""
        import ink
        art = (self.cloth() if cloth else self.fill).copy(); usable = None
        for o in outlines:
            o, flat = o if isinstance(o, tuple) and len(o) == 2 and not np.isscalar(o[0][0]) and np.ndim(o[0]) == 2 else (o, None)
            o = np.asarray(o, 'f'); x0, y0 = np.maximum(o.min(0).astype(int)-14, 0); x1, y1 = o.max(0).astype(int)+15
            part = art[y0:y1, x0:x1]; hh, ww = part.shape[:2]; X, Y = np.meshgrid(np.arange(ww)+x0+.5, np.arange(hh)+y0+.5)
            hole = ink.shape(X, Y, o, 1., grow) > .3; known = ~hole
            if flat is None and cloth and self.weave and hole.sum() > 1200:
                rim = part[grown(hole, 9) & ~hole & self.solid[y0:y1, x0:x1]]; lit = rim.max(1) if len(rim) else rim
                if len(rim) > 60: flat = np.median(rim[lit >= np.quantile(lit, .4)], axis=0)
            # Lit colours count for more than pen lines, so what fills in is cloth or skin and not streaks of ink.
            w = np.where(known, .03+part.max(2)**2, 0).astype('f'); rgb = part*w[..., None]
            for _ in range(max(hh, ww)):
                if known.all(): break
                total = np.zeros_like(rgb); n = np.zeros((hh, ww), 'f'); hit = np.zeros((hh, ww), 'f')
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    r, m, v = (np.roll(q, (dy, dx), (0, 1)).copy() for q in (rgb, known, w))
                    if dy: m[0 if dy > 0 else -1] = False
                    else: m[:, 0 if dx > 0 else -1] = False
                    total += r*m[..., None]; n += v*m; hit += m
                new = ~known & (hit > 0); rgb[new] = total[new]/hit[new][:, None]; w[new] = n[new]/hit[new]; known |= new
            rgb = np.where(hole[..., None], rgb/np.maximum(w, 1e-6)[..., None], part)
            for _ in range(6):
                pad = np.pad(rgb, ((1, 1), (1, 1), (0, 0)), mode='edge'); rgb = np.where(hole[..., None], (pad[:-2, 1:-1]+pad[2:, 1:-1]+pad[1:-1, :-2]+pad[1:-1, 2:])/4, rgb)
            if flat is not None:             # clean cloth with a few pen strokes, as the sheets have it
                flat = np.asarray(flat, 'f')
                if self.weave and hole.sum() > 500:
                    if usable is None:
                        usable = ~grown(~self.solid, 5)
                        for u in outlines:
                            u = u[0] if isinstance(u, tuple) and len(u) == 2 and np.ndim(u[0]) == 2 else u; u = np.asarray(u, 'f'); a, b = np.maximum(u.min(0).astype(int)-5, 0); c, d = u.max(0).astype(int)+6; part_ = usable[b:d, a:c]; part_ &= ~(ink.shape(*np.meshgrid(np.arange(part_.shape[1])+a+.5, np.arange(part_.shape[0])+b+.5), u, 1., grow) > .02)
                    a, b = max(y0-190, 0), max(x0-420, 0); size = max(24, round(42*min(self.ground/956, 1))); new = None
                    for box, tile in (((slice(a, y1+190), slice(b, x1+420)), size), ((slice(None), slice(None)), size), ((slice(None), slice(None)), max(round(size*.6), 16))):
                        new = self.patchwork(part, hole, (self.fill[box], usable[box]), flat, tile)
                        if new is not None: break
                    if new is not None: art[y0:y1, x0:x1] = new; continue
                rgb = np.where(hole[..., None], ink.over(np.broadcast_to(flat, part.shape), flat*.5, ink.hatch(X, Y, .7, 24, .9, 1.1)*.75), part)
            art[y0:y1, x0:x1] = rgb
        return art

    def bleed(self, outline=4, reach=44):
        """Colours carried past the pen outline, so a surface never picks up paper or its own silhouette line."""
        core = self.solid.copy()
        for _ in range(outline):
            c = core.copy()
            c[1:] &= core[:-1]; c[:-1] &= core[1:]; c[:, 1:] &= core[:, :-1]; c[:, :-1] &= core[:, 1:]
            core = c
        rgb = self.rgb*core[..., None]; w = core.astype('f')
        band = self.solid.copy()
        for _ in range(reach):
            total = np.zeros_like(rgb); n = np.zeros_like(w)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                total += np.roll(rgb, (dy, dx), (0, 1)); n += np.roll(w, (dy, dx), (0, 1))
            new = (w == 0) & (n > 0)
            rgb[new] = total[new]/n[new][:, None]; w[new] = 1
        # Keep the true drawing wherever the figure is solid but too thin to survive erosion (hair tips, straps).
        lost = self.solid & (w == 0); rgb[lost] = self.rgb[lost]
        return np.where((w > 0)[..., None] | self.solid[..., None], rgb, self.rgb).astype('f')

    def reach(self, at, way, limit=90):
        """Pixels from `at` to the paper, walking along `way`."""
        way = np.asarray(way, 'f') / np.hypot(*way)
        for i in np.arange(0, limit, .5):
            x, y = np.rint(np.asarray(at) + way * i).astype(int)
            if not self.solid[y, x]:
                return i
        return limit

    def sample(self, x, y, raw=False, art=None):
        """Catmull-Rom lookup at fractional pixels."""
        art = art if art is not None else self.rgb if raw else self.fill
        h, w = self.rgb.shape[:2]
        x = np.clip(np.asarray(x, 'f') - .5, 1, w-3); y = np.clip(np.asarray(y, 'f') - .5, 1, h-3)
        ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
        def weights(f):
            return (-.5*f+f*f-.5*f**3, 1-2.5*f*f+1.5*f**3, .5*f+2*f*f-1.5*f**3, -.5*f*f+.5*f**3)
        wx, wy = weights(x-ix), weights(y-iy)
        total = 0
        for j in range(4):
            row = 0
            for i in range(4):
                row = row + wx[i][..., None]*art[iy+j-1, ix+i-1]
            total = total + wy[j][..., None]*row
        return np.clip(total, 0, 1)
