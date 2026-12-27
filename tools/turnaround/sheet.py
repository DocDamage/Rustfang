"""Reads a turnaround sheet: silhouettes, limb widths and colour lookups in sheet pixels."""
import numpy as np
import OpenImageIO as oiio

def read(path):
    return oiio.ImageBuf(str(path)).get_pixels(oiio.FLOAT)[..., :3].astype('f')

class Sheet:
    """`views` are the columns of the body's middle in the front, side and back drawings. With it given, `turned` says the
    side view faces right; it is mirrored on loading, so every sheet reads the same way. `paper` lists extra spots of
    bare page that a figure closes off."""
    def __init__(self, path, ground, tolerance=.075, views=None, turned=False, paper=(), split=None, flip_back=None, pockets=True):
        self.rgb = read(path); self.views, self.ground, self.pockets = views, ground, pockets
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

    def heal(self, outlines, grow=3.):
        """The drawing with some outlines painted out by what surrounds them, or by a colour: (outline, colour)."""
        import ink
        art = self.fill.copy()
        for o in outlines:
            o, flat = o if isinstance(o, tuple) and len(o) == 2 and not np.isscalar(o[0][0]) and np.ndim(o[0]) == 2 else (o, None)
            o = np.asarray(o, 'f'); x0, y0 = np.maximum(o.min(0).astype(int)-14, 0); x1, y1 = o.max(0).astype(int)+15
            part = art[y0:y1, x0:x1]; hh, ww = part.shape[:2]; X, Y = np.meshgrid(np.arange(ww)+x0+.5, np.arange(hh)+y0+.5)
            hole = ink.shape(X, Y, o, 1., grow) > .3; known = ~hole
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
                flat = np.asarray(flat, 'f'); rgb = np.where(hole[..., None], ink.over(np.broadcast_to(flat, part.shape), flat*.5, ink.hatch(X, Y, .7, 24, .9, 1.1)*.75), part)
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
