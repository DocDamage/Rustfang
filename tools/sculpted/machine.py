"""Machines as sculpts: blender -b --factory-startup -P machine.py -- hellblock [assets/sculpted/hellblock.rfm]
A name ending in -alt builds the alternate. --light at the end spends fewer triangles, for the heaviest machines.

Takes the turnaround's own spec (tools/turnaround/machines) and builds it with rounder edges, clean flames in place of
the drawing's pen lines, and the light that gets to every corner.
"""
import importlib, importlib.util, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]; sys.path = [p for p in sys.path if Path(p or '.').resolve() != HERE]; sys.path.insert(0, str(REPO/'tools/turnaround'))
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import machine as kit

SMOOTH = .66                                                  # faces that turn less than this cosine are one surface


# ---- rounder shapes
_bevel, _lathe, _tube = kit.Solid.bevel, kit.lathe, kit.tube
LIGHT = '--light' in sys.argv
def bevel(self, width, angle=28, segments=1): return _bevel(self, width*1.25, angle, 2 if width >= (.022 if LIGHT else .012) else 1)


def _round(profile, r=.010):
    """Takes the corners off a profile that is to be spun."""
    P = np.asarray(profile, float); n = len(P); closed = P[0, 0] > 1e-6 and P[-1, 0] > 1e-6; out = []
    for i, p in enumerate(P):
        if not closed and i in (0, n-1): out.append(p); continue
        a, b = P[i-1]-p, P[(i+1) % n]-p; la, lb = np.linalg.norm(a), np.linalg.norm(b)
        if min(la, lb) < 1e-6 or a@b/la/lb < -.90: out.append(p); continue
        q = min(r, la*.3, lb*.3); s, t = p+a/la*q, p+b/lb*q; out += [s, (s+t)/4+p/2, t] if q > .006 else [s, t]
    return np.array(out)


def lathe(profile, c, axis='x', seg=24, turn=None): return _lathe(_round(profile) if seg > 8 else profile, c, axis, seg if seg <= 8 else min(48, int(seg*(1.2 if LIGHT else 1.6))), turn)
def tube(points, r, seg=8, steps=4): return _tube(points, r, max(6, int(seg*(1 if LIGHT else 1.5))), steps+1 if steps > 1 and not LIGHT else steps)


def wheel(c, r, w, spokes=5, lugs=26):
    """A fat tyre with cut tread and a raised ring on its wall, round a deep five-spoke rim. Faces +X."""
    h = w/2; tyre = _lathe([(r*.60, -h*.80), (r*.66, -h*.93), (r*.78, -h*1.0), (r*.88, -h*.98), (r*.945, -h*.88), (r*.972, -h*.72), (r*.972, h*.72), (r*.945, h*.88), (r*.88, h*.98), (r*.84, h*1.0), (r*.835, h*1.03), (r*.80, h*1.03), (r*.795, h*1.0), (r*.72, h*.985), (r*.66, h*.93), (r*.60, h*.80)], c, 'x', 56)
    rim = [_lathe([(r*.52, -h*.2), (r*.60, -h*.2), (r*.60, h*.80), (r*.665, h*.90), (r*.665, h*.965), (r*.645, h*1.0), (r*.615, h*.985), (r*.585, h*.90), (r*.555, h*.62), (r*.54, h*.30)], c, 'x', 56), _lathe([(0, h*.93), (r*.055, h*.92), (r*.085, h*.87), (r*.095, h*.74), (r*.095, h*.5), (0, h*.5)], c, 'x', 28)]
    arms, blocks = [_lathe([(0, h*.74), (r*.16, h*.74), (r*.185, h*.70), (r*.19, h*.2), (0, h*.2)], c, 'x', 36)], []
    for i in range(spokes): arms.append(kit.hull([(h*x, r*y, z*r*b) for z in (-1, 1) for x, y, b in ((.72, .12, .085), (.70, .30, .070), (.60, .57, .085), (.30, .12, .12), (.22, .57, .135))], .010).turn((2*np.pi*i/spokes, 0, 0)).move(*c))
    for i in range(lugs):
        for k, x in enumerate((-1, 1)): blocks.append(kit.hull([(x*h*a, r*y, z*r*.098+s*r) for a, s in ((.05, -.035), (.90, .035)) for y in (.94, 1.0-.018*(a > .5)) for z in (-1, 1)], .007).turn((2*np.pi*(i+k*.5)/lugs, 0, 0)).move(*c))
    nuts = [kit.rod((h*.70, r*.135*np.cos(a), r*.135*np.sin(a)), (h*.80, r*.135*np.cos(a), r*.135*np.sin(a)), r*.022, seg=6).move(*c) for a in np.arange(5)*2*np.pi/5+.63]
    disc = _lathe([(r*.10, -h*.02), (r*.44, -h*.02), (r*.44, h*.06), (r*.10, h*.06)], c, 'x', 40)
    return {'rubber': [tyre]+blocks, 'chrome': rim+nuts, 'steel': arms, 'iron': [disc], 'seam': [_lathe([(0, -h*.55), (r*.62, -h*.55), (r*.62, -h*.1), (0, -h*.1)], c, 'x', 28)]}


# ---- clean flames
BURNING = {'hellblock'}                                      # machines with flames painted on them


class Plain(kit.Sheet):
    """Nothing of the drawing: emblems and stripes are pieces of their own, and the rest is pen lines and scuffs."""
    HOODS = {}
    def __init__(self, path, scale=1., **_): self.k, self.flat = scale, np.zeros((1, 1, 4), 'f4')
    def wants(self, *_): return False


class Flames(kit.Sheet):
    """Only the flames of the drawing, redrawn with smooth edges, a glowing heart and a thin dark line round them."""
    def __init__(self, path, scale=4., flame=(27, 35)):
        self.k = k = scale; import pictures as cv
        a = cv.read(path, k); hi, lo = a.max(-1), a.min(-1); sat = (hi-lo)/np.maximum(hi, 1e-3); hue = 60*np.where(hi == a[..., 0], (a[..., 1]-a[..., 2])/np.maximum(hi-lo, 1e-3), 3.)
        fire = ((hue > flame[0]) & (hue < 62) & (sat > .42) & (hi > .52)).astype('f4')
        fire = cv.blur(cv.erode(cv.dilate(fire, 1.1*k), 1.1*k), .55*k); fire = cv.blur((fire > .5).astype('f4'), .6*k); step = lambda v, p, q: (lambda t: t*t*(3-2*t))(np.clip((v-p)/(q-p), 0, 1))
        self.page = len(fire)/k; fire = np.concatenate([fire, cv.blur(self.hood(k, fire.shape[1]), .5*k)])
        body = step(fire, .44, .56); line = step(fire, .16, .26); heart = step(cv.blur(body, 1.7*k), .62, .98)[..., None]
        c = np.array([1., .43, .03], 'f4')*(1-heart)+np.array([1., .80, .16], 'f4')*heart; c = np.array([.26, .035, .02], 'f4')*(1-body[..., None])+c*body[..., None]
        self.flat = np.concatenate([c*line[..., None], line[..., None]], -1).astype('f4')

    def wants(self, x0, y0, x1, y1): q = self.flat[max(0, int(y0*self.k)):int(y1*self.k), max(0, int(x0*self.k)):int(x1*self.k), 3]; return q.size > 0 and (q > .5).mean() > .035

    HOODS = {'hellblock': ('hood', 'grille')}             # whose hood burns, and the parts whose first piece is painted
    ACROSS, ALONG = 95., 95.                                  # pixels of the page below the drawing to a metre of hood
    def hood(self, k, wide):
        """Flames that start at the nose and run back over the hood, seen from above: a mask 200 pixels tall."""
        y, x = np.mgrid[0:int(200*k), 0:wide].astype('f4')/k; x = (x-150)/self.ACROSS; z = 2.62-y/self.ALONG; a = np.abs(x); f = -np.ones_like(a)*9
        f = np.maximum(f, (z-(2.40+.03*np.cos(a*15)))*1.2)   # the bed they grow from
        for x0, lean, end, w in ((.0, .0, 1.95, .060), (.17, .05, 1.70, .062), (.36, .05, 1.10, .078), (.555, .02, 1.62, .060), (.72, .06, .92, .080), (.90, -.03, 1.72, .055)):
            t = np.clip((2.44-z)/(2.44-end), 0, 1); mid = x0+lean*t+.055*np.sin(t*5.6+x0*4)*t**.6; half = w*(1-t)**.75*(1+.35*np.sin(np.pi*t)); f = np.maximum(f, np.where((z > end) & (z < 2.46), half-np.abs(a-mid), -9))
        return np.where(x > -1.2, np.where(x < 1.2, (f > 0), 0), 0).astype('f4')

    def over_hood(self): return kit.View((0, 1, 0), (150, self.ACROSS, 0, 0), (self.page+2.62*self.ALONG, 0, 0, -self.ALONG), .30)


# ---- writing
class Sculpt(kit.Machine):
    reader = Flames

    def _normals(self, P, T):
        """Big faces count most: a flat plate of chrome that leans a hair at its rim mirrors sky and ground in splinters."""
        C = P[T]; n = np.cross(C[:, 1]-C[:, 0], C[:, 2]-C[:, 0]); area = np.linalg.norm(n, axis=1); u = n/np.maximum(area, 1e-12)[:, None]; N = np.zeros((len(T)*3, 3)); order = np.argsort(T.ravel(), kind='stable'); start = np.searchsorted(T.ravel()[order], np.arange(len(P)+1))
        for size in np.unique(np.diff(start)):
            if size: at = order[start[:-1][np.diff(start) == size][:, None]+np.arange(size)]; g = at//3; near = np.einsum('vac,vbc->vab', u[g], u[g]) > SMOOTH; N[at] = np.einsum('vab,vbc->vac', near, n[g]*area[g][..., None])
        N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-30); return N

    def shade(self, rays=26, reach=.26):
        """How much light gets to every corner: a panel among all the panels of the vehicle, armour among what shares its bone."""
        groups = {}
        where = lambda p, form: np.array(p['info'][form].get('p', (0, 0, 0)), float)
        for p in self.parts.values(): groups.setdefault('car' if np.allclose(where(p, 'car'), p['origin'], atol=1e-3) else p['info']['bone'], []).append(p)
        rng = np.random.default_rng(3); R = rng.normal(size=(rays, 3)); R /= np.linalg.norm(R, axis=1, keepdims=True); out = {}
        for name, parts in groups.items():
            V, F, base, todo = [], [], 0, []
            for p in parts:
                at, k = (where(p, 'car'), p['tuck']) if name == 'car' else (where(p, 'bot'), 1)
                for i, (color, s, *_) in enumerate(p['pieces']):
                    P, T = s.triangles(); P = (P-p['origin'])*k+at; todo.append((p['name'], i, P, T)); V.append(P); F.append(T+base); base += len(P)
                    if p['mirror']: V.append(P*(-1, 1, 1)); F.append(T[:, ::-1]+base); base += len(P)
            tree = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(F).tolist())
            for n, i, P, T in todo:
                N = self._normals(P, T); key = np.c_[T.ravel(), np.round(N*3)].astype(int); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); got = np.empty(len(first))
                for a, j in enumerate(first):
                    m = N[j]; o = Vector((P[T.ravel()[j]]+m*.007).tolist()); d = R+m*1.02; d /= np.linalg.norm(d, axis=1, keepdims=True); s = 0.
                    for r in d.tolist(): h = tree.ray_cast(o, Vector(r), reach)[3]; s += 1 if h is None else (h/reach)**.8*.8
                    got[a] = s/rays
                out[n, i] = np.clip(got[inv.ravel()].reshape(-1, 3), 0, 1)
        return out

    def write(self, path):
        custom = HERE / 'machines' / f"{self.id.replace('-', '_')}.py"
        if custom.exists():
            import importlib.util
            spec = importlib.util.spec_from_file_location('sculpt_recipe_' + custom.stem, custom)
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            return mod.sculpt(self, path, light=LIGHT)
        import gzip, json, os, struct
        from enamel import pack
        from machine_trim import detail
        print('trim triangles', detail(self, kit), flush=True)
        for name in self.sheet.HOODS.get(self.id, ()):
            p = self.parts[name]; c, s, _, g, soft = p['pieces'][0]; p['pieces'][0] = (c, s, [self.sheet.over_hood()], g, soft)
        charts = self._charts(); pics = pack(self, charts, path, LIGHT); at = time.time(); light = self.shade(); print('light', round(time.time()-at, 1), 's'); head, body, tris = [], [], 0
        for p in self.parts.values():
            rows = []
            for i, (color, s, _, glow, soft) in enumerate(p['pieces']):
                P, T = s.triangles(); C = P[T]; keep = np.linalg.norm(np.cross(C[:, 1]-C[:, 0], C[:, 2]-C[:, 0]), axis=1) > 1e-11; A = np.zeros((len(T), 3, 3)); A[..., 2] = 65535
                for m, uv, l in charts.get((p['name'], i), []): A[m, :, :2] = np.clip(uv, 0, 1)*65535; A[m, :, 2] = l
                N = self._normals(P, T).reshape(-1, 3, 3)[keep]; O = light[p['name'], i][keep]; T, A = T[keep], A[keep]; q = np.round((P-p['origin'])*p['tuck']*8000).astype(int); pad = b'\0'*(len(T) % 2)
                if np.abs(q).max() > 32767 or len(P) > 65535: raise ValueError(p['name']+' is too big')
                painted = (p['name'], i) in charts; body += [q.astype('<i2').tobytes(), T.astype('<u2').tobytes()]+([np.round(A).astype('<u2').tobytes()] if painted else [])+[np.round(N*127).astype('i1').tobytes(), pad, np.round(O*255).astype('u1').tobytes(), pad]
                rows.append([color, len(P), len(T), int(painted), int(glow), int(soft), 1]); tris += len(T)
            head.append(dict(name=p['name'], mirror=p['mirror'], pieces=rows, **p['info']))
        text = json.dumps(dict(id=self.id, parts=head, art=[len(a) for a in pics], relief=bool(pics), **self.meta), separators=(',', ':')).encode(); text += b' '*(-len(text) % 4)
        with open(path, 'wb') as f, gzip.GzipFile('', 'wb', 9, f, mtime=0) as g: g.write(b'RFM1'+struct.pack('<I', len(text))+text+b''.join(body)+b''.join(pics))
        print(self.id, 'triangles', tris, 'parts', len(head), 'layers', len(pics), 'KB', os.path.getsize(path)//1024); return tris


if __name__ == '__main__':
    args = [a for a in sys.argv[sys.argv.index('--')+1:] if a != '--light']; at = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); sys.path.append(str(HERE))
    kit.Solid.bevel, kit.lathe, kit.tube, kit.wheel, kit.Machine = bevel, lathe, tube, wheel, Sculpt
    out = Path(args[1]) if len(args) > 1 else REPO/'assets/sculpted'/(args[0]+'.rfm'); out.parent.mkdir(parents=True, exist_ok=True)
    from enamel import Enamel
    base = args[0].removesuffix('-alt'); alt = base != args[0]; Sculpt.reader = Flames if args[0] in BURNING else Enamel
    from sheets import drawing
    spec = importlib.import_module('machines.'+base.replace('-', '_')); spec.build(drawing(base, alt), out, **(dict(alt=True) if alt else {})); print('built in', round(time.time()-at, 1), 's')
