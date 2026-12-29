"""Bespoke OpenVDB Clay + Cycles-baked colour & tangent-space relief sculptor for transforming machines.

Builds on tools/sculpted/clay.py and tools/sculpted/bake.py. Runs inside Blender 5.3.
Each sculpted PartClay takes one (part_name, color) group from a machine spec, turns it into an OpenVDB level set,
carves crisp hard-surface panel seams, bevel creases, rivets, louvre vents, hatches, weld beads, cloth folds, recessed
windows, and painted decals/numerals, frees the voxel grid immediately, decimates cleanly, unwraps onto one
2048x2048 atlas, and bakes:
  - colour (straight-alpha RGBA WebP: seam ink, edge sheen, rivets, vents, glass, decals, slashes, numerals)
  - relief (RGB WebP: tangent-space normal XY + micro-AO Z)
while keeping every part's bounding box tightly clamped to the original machine for exact transform alignment.
"""
import gzip, json, os, struct, tempfile, time
from pathlib import Path
import bpy
import numpy as np
import openvdb
import OpenImageIO as oiio
from bake import _flat, _mesh, _object, _unfold, creases, hexed, linear, seams, thin
from clay import Clay, curve

SMOOTH_COS = .35      # smooth normals across bevels/curves, keep crisp edges only past ~70 deg
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / max(b - a, 1e-9), 0, 1))
col = lambda h: linear(hexed(h))


def _v_normals(P, T):
    """Area-weighted vertex normals."""
    C = P[T]
    fn = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0])
    N = np.zeros_like(P, dtype='f8')
    for k in range(3):
        np.add.at(N, T[:, k], fn)
    return (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)).astype('f4')


def _corner_normals(P, T, cos_lim=SMOOTH_COS):
    """Area-weighted corner normals matching the Blender lo-poly smooth/sharp flags."""
    C = P[T]
    n = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0])
    area = np.linalg.norm(n, axis=1)
    u = n / np.maximum(area, 1e-12)[:, None]
    N = np.zeros((len(T) * 3, 3))
    order = np.argsort(T.ravel(), kind='stable')
    start = np.searchsorted(T.ravel()[order], np.arange(len(P) + 1))
    for size in np.unique(np.diff(start)):
        if size:
            at = order[start[:-1][np.diff(start) == size][:, None] + np.arange(size)]
            g = at // 3
            near = np.einsum('vac,vbc->vab', u[g], u[g]) > cos_lim
            N[at] = np.einsum('vab,vbc->vac', near, n[g] * area[g][..., None])
    return N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-12)


def _poly_dist_2d(pts, poly):
    """Signed distance of 2D points (N, 2) to a closed polygon (M, 2): negative inside."""
    P = np.asarray(poly, 'f8')
    a = P
    b = np.roll(P, -1, axis=0)
    e = b - a
    el2 = np.maximum((e * e).sum(1), 1e-12)
    out = np.empty(len(pts), 'f8')
    for s in range(0, len(pts), 20000):
        q = pts[s:s + 20000].astype('f8')
        d = q[:, None, :] - a[None, :, :]
        t = np.clip((d * e[None, :, :]).sum(-1) / el2[None, :], 0, 1)
        diff = d - t[:, :, None] * e[None, :, :]
        dist = np.sqrt((diff * diff).sum(-1)).min(1)
        ax, ay = a[None, :, 0], a[None, :, 1]
        bx, by = b[None, :, 0], b[None, :, 1]
        qx, qy = q[:, None, 0], q[:, None, 1]
        cross = (ay > qy) != (by > qy)
        x_int = ax + (qy - ay) * (bx - ax) / np.where(np.abs(by - ay) < 1e-12, 1e-12, by - ay)
        inside = (cross & (qx < x_int)).sum(1) % 2 == 1
        out[s:s + 20000] = np.where(inside, -dist, dist)
    return out.astype('f4')


def _axis_2d(axis):
    """Maps a projection axis to (normal_idx, u_idx, v_idx)."""
    return {'x': (0, 2, 1), 'y': (1, 0, 2), 'z': (2, 0, 1)}[axis]


def _seg_dist_masked(P, L, pad):
    """Distance from points inside L's padded bbox to polyline L. Returns (idx, dists)."""
    lo = L.min(0) - pad
    hi = L.max(0) + pad
    m = (P[:, 0] >= lo[0]) & (P[:, 0] <= hi[0]) & (P[:, 1] >= lo[1]) & (P[:, 1] <= hi[1]) \
        & (P[:, 2] >= lo[2]) & (P[:, 2] <= hi[2])
    idx = np.nonzero(m)[0]
    if not len(idx):
        return idx, np.empty(0, 'f4')
    Q = P[idx]
    best = np.full(len(Q), 99.0, 'f4')
    for i in range(len(L) - 1):
        a, b = L[i], L[i + 1]
        d = b - a
        l2 = float(d @ d)
        if l2 < 1e-12:
            continue
        t = np.clip(((Q - a) @ d) / l2, 0, 1)
        best = np.minimum(best, np.linalg.norm(Q - a - t[:, None] * d, axis=1))
    return idx, best


def _solid_mesh(solids):
    """Concatenates triangles from a list of turnaround Solid objects."""
    Vs, Fs, base = [], [], 0
    for s in solids:
        P, T = s.triangles()
        if not len(T):
            continue
        Vs.append(P.astype('f4'))
        Fs.append(T.astype('i4') + base)
        base += len(P)
    if not Vs:
        return None, None
    return np.concatenate(Vs), np.concatenate(Fs)


class PartClay:
    """One (part_name, color) group turned into OpenVDB Clay for sculpting and relief baking."""

    def __init__(self, machine, part_name, color, h=None, smooth=1, keep=None, detail=1.0, flip_text=False,
                 max_pad=0.014, edge_tint=0.14, direct=False):
        self.machine = machine
        self.part_name = part_name
        self.color = color
        self.detail = detail
        self.flip_text = flip_text
        self.max_pad = max_pad
        self.edge_tint = edge_tint
        self.direct = direct
        self._keep_req = keep
        self._paint_ops = []
        self._hi_ops = []
        self._replace_indices = []
        self.glow = False
        self.soft = True

        part = machine.parts[part_name]
        solids = []
        for idx, (c, s, _, glow, _) in enumerate(part['pieces']):
            if c == color and not glow:
                solids.append(s)
                self._replace_indices.append(idx)
        P0, T0 = _solid_mesh(solids)
        if P0 is None:
            raise ValueError(f'No non-glow {color!r} pieces in part {part_name!r}')
        self.P0, self.T0 = P0, T0
        self.lo0, self.hi0 = P0.min(0), P0.max(0)
        self.span = np.maximum(self.hi0 - self.lo0, 1e-4)

        if direct:
            # Thin shells (cloth sashes, blades, hollow nacelles, lips): keep exact solid silhouette with no
            # OpenVDB voxel thinning or holes; subdivide simply so relief & paint ops are razor sharp.
            self.h = float(h or 0.005)
            self.clay = None
            return

        # Keep voxel grids crisp yet nimble (~300k–1.6M voxels max per part)
        if h is None:
            h = float(np.clip(self.span.max() / 115.0, 0.0040, 0.0095))
            min_span = max(float(self.span.min()), 0.014)
            h = min(h, max(0.0032, min_span / 3.4))
        else:
            # Allow recipe hints while preventing oversized 7M-voxel allocations
            h = max(float(h), float(self.span.max()) / 150.0)
        self.h = float(h)
        pad = max(0.020, 4.0 * self.h)
        lo_ijk = np.floor((self.lo0 - pad) / self.h).astype(int)
        hi_ijk = np.ceil((self.hi0 + pad) / self.h).astype(int)
        n = hi_ijk - lo_ijk + 1
        while int(n[0]) * int(n[1]) * int(n[2]) > 2_000_000:
            self.h *= 1.15
            pad = max(0.020, 4.0 * self.h)
            lo_ijk = np.floor((self.lo0 - pad) / self.h).astype(int)
            hi_ijk = np.ceil((self.hi0 + pad) / self.h).astype(int)
            n = hi_ijk - lo_ijk + 1

        self.lo_ijk = lo_ijk
        self.clay = Clay(lo_ijk * self.h, hi_ijk * self.h, self.h)
        self.clay.n = n
        self.clay.ax = [self.clay.lo[i] + np.arange(n[i], dtype='f4') * self.h for i in range(3)]
        self.clay.d = np.full(n, 4.0 * self.h, 'f4')

        tr = openvdb.createLinearTransform(float(self.h))
        grid = openvdb.FloatGrid.createLevelSetFromPolygons(
            P0.astype('f4'), triangles=T0.astype('i4'), transform=tr, halfWidth=4)
        grid.copyToArray(self.clay.d, ijk=(int(lo_ijk[0]), int(lo_ijk[1]), int(lo_ijk[2])))
        if (self.clay.d < 0).sum() < 4:
            grid = openvdb.FloatGrid.createLevelSetFromPolygons(
                P0.astype('f4'), triangles=T0[:, ::-1].astype('i4'), transform=tr, halfWidth=4)
            grid.copyToArray(self.clay.d, ijk=(int(lo_ijk[0]), int(lo_ijk[1]), int(lo_ijk[2])))
        if smooth > 0:
            self.clay.smooth(smooth)

    def _expand_both(self, pts, both):
        out = [np.asarray(pts, float)]
        if both:
            out.append(out[0] * np.array([-1.0, 1.0, 1.0]))
        return out

    def _snap_normal(self, pt):
        if self.clay is None:
            p = np.asarray(pt, float)
            d = np.linalg.norm(self.P0 - p, axis=1)
            i = int(np.argmin(d))
            N = _v_normals(self.P0, self.T0)
            return self.P0[i].astype(float), N[i].astype(float)
        p = self.clay.snap([pt], times=10)[0]
        e = np.eye(3) * self.h * 1.5
        g = np.array([float(self.clay.dist([p + e[k]])[0] - self.clay.dist([p - e[k]])[0]) for k in range(3)])
        gl = np.linalg.norm(g)
        return p, (g / gl if gl > 1e-9 else np.array([0.0, 1.0, 0.0]))

    def _keep_sash_safe(self, depth):
        # Never carve deeper than ~28% of a thin shell's thickness so cloth/wings never pinch holes.
        return min(float(depth), max(0.0018, float(self.span.min()) * 0.28))

    def seam(self, pts, depth=0.0052, width=0.0044, ink='18151d', alpha=0.84, lip=0.16, both=False, steps=5):
        """Carves a snapped panel seam groove and paints clean recessed ink + subtle lip highlight."""
        depth = self._keep_sash_safe(depth)
        for P in self._expand_both(pts, both):
            w_eff = max(width, self.h * 0.95)
            if self.clay is not None:
                snapped = self.clay.snap(curve(P, steps), times=8)
                self.clay.groove(snapped.tolist(), depth, w_eff, steps=1, loose=True)
            else:
                snapped = curve(P, steps)
                L_d = snapped.astype('f4')
                self._hi_ops.append(lambda Ph, Nh, L=L_d, w=w_eff, d=depth: (
                    (lambda out, r: (out.__setitem__(r[0], -(1.0 - ss(r[1], w * 0.2, w * 1.2)) * d), out)[1])(
                        np.zeros(len(Ph), 'f4'), _seg_dist_masked(Ph, L, w * 1.5))))
            L = snapped.astype('f4')

            def op(Ph, Nh, C, A, O, L=L, w=w_eff, ink=ink, alpha=alpha, lip=lip):
                idx, d = _seg_dist_masked(Ph, L, w * 2.8)
                if not len(idx):
                    return
                m = 1.0 - ss(d, w * 0.42, w * 1.25)
                if m.any():
                    C[idx] = C[idx] * (1.0 - m[:, None] * alpha) + col(ink) * (m[:, None] * alpha)
                    A[idx] = np.maximum(A[idx], m * alpha)
                    O[idx] = np.minimum(O[idx], 1.0 - m * 0.65)
                if lip > 0:
                    hi = ss(d, w * 0.85, w * 1.45) * (1.0 - ss(d, w * 1.45, w * 2.45)) * lip
                    C[idx] = C[idx] * (1.0 - hi[:, None]) + np.array([0.96, 0.97, 0.99], 'f4') * hi[:, None]
                    A[idx] = np.maximum(A[idx], hi * 0.7)
            self._paint_ops.append(op)
        return self

    def grid_seams(self, axis, positions, bounds=None, depth=0.0050, width=0.0040,
                   normal_axis=None, normal_sign=1, min_dot=0.25, ink='17141c', alpha=0.82, lip=0.14):
        """Carves planar panel shut-lines along `axis` in narrow voxel slices (fast & low RAM)."""
        ax = {'x': 0, 'y': 1, 'z': 2}[axis]
        nax = {'x': 0, 'y': 1, 'z': 2}[normal_axis] if normal_axis else None
        w_eff = max(width, self.h * 0.95)
        pos_list = list(positions)
        band = w_eff * 2.8

        if self.clay is not None:
            for pos in pos_list:
                lo = self.clay.lo.copy()
                hi = lo + (self.clay.n - 1) * self.h
                lo[ax] = max(lo[ax], pos - band)
                hi[ax] = min(hi[ax], pos + band)
                if bounds:
                    for b_ax, (b0, b1) in bounds.items():
                        i = {'x': 0, 'y': 1, 'z': 2}[b_ax]
                        lo[i] = max(lo[i], b0 - w_eff * 2)
                        hi[i] = min(hi[i], b1 + w_eff * 2)
                s, at = self.clay._at(lo, hi)
                if not s:
                    continue
                coord = at[ax]
                push = (depth * np.exp(-((coord - pos) / w_eff) ** 2)).astype('f4')
                if bounds:
                    for b_ax, (b0, b1) in bounds.items():
                        c = at[{'x': 0, 'y': 1, 'z': 2}[b_ax]]
                        push = push * ss(c, b0 - w_eff * 2, b0 + w_eff) * (1.0 - ss(c, b1 - w_eff, b1 + w_eff * 2))
                if nax is None:
                    self.clay.d[s] = self.clay.d[s] + push
                else:
                    d_sub = self.clay.d[s]
                    if min(d_sub.shape) < 3:
                        self.clay.d[s] = d_sub + push
                    else:
                        gn = np.abs(np.gradient(d_sub, self.h, axis=0)) + np.abs(np.gradient(d_sub, self.h, axis=1)) \
                            + np.abs(np.gradient(d_sub, self.h, axis=2)) + 1e-6
                        grad = np.gradient(d_sub, self.h, axis=nax)
                        face = ss((grad / gn) * normal_sign, min_dot * 0.4, min_dot * 1.1)
                        self.clay.d[s] = d_sub + push * face
        else:
            def h_grid(Ph, Nh, ax=ax, pos_list=pos_list, bounds=bounds, w=w_eff, d=min(depth, 0.0022),
                       nax=nax, normal_sign=normal_sign, min_dot=min_dot):
                dist = np.full(len(Ph), 99.0, 'f4')
                for pos in pos_list:
                    dist = np.minimum(dist, np.abs(Ph[:, ax] - pos))
                gate = np.ones(len(Ph), 'f4')
                if bounds:
                    for b_ax, (b0, b1) in bounds.items():
                        i = {'x': 0, 'y': 1, 'z': 2}[b_ax]
                        gate *= ss(Ph[:, i], b0 - w * 2, b0 + w) * (1.0 - ss(Ph[:, i], b1 - w, b1 + w * 2))
                if nax is not None:
                    gate *= ss(Nh[:, nax] * normal_sign, min_dot * 0.6, min_dot * 1.25)
                return (-d * np.exp(-(dist / w) ** 2) * gate).astype('f4')
            self._hi_ops.append(h_grid)

        def op(Ph, Nh, C, A, O, ax=ax, pos_list=pos_list, bounds=bounds, w=w_eff,
               nax=nax, normal_sign=normal_sign, min_dot=min_dot, ink=ink, alpha=alpha, lip=lip):
            d = np.full(len(Ph), 99.0, 'f4')
            for pos in pos_list:
                d = np.minimum(d, np.abs(Ph[:, ax] - pos))
            gate = np.ones(len(Ph), 'f4')
            if bounds:
                for b_ax, (b0, b1) in bounds.items():
                    i = {'x': 0, 'y': 1, 'z': 2}[b_ax]
                    gate *= ss(Ph[:, i], b0 - w * 2, b0 + w) * (1.0 - ss(Ph[:, i], b1 - w, b1 + w * 2))
            if nax is not None:
                gate *= ss(Nh[:, nax] * normal_sign, min_dot * 0.6, min_dot * 1.25)
            m = (1.0 - ss(d, w * 0.42, w * 1.28)) * gate
            if m.any():
                C[:] = C * (1.0 - m[:, None] * alpha) + col(ink) * (m[:, None] * alpha)
                A[:] = np.maximum(A, m * alpha)
                O[:] = np.minimum(O, 1.0 - m * 0.64)
            if lip > 0:
                hi_m = ss(d, w * 0.85, w * 1.45) * (1.0 - ss(d, w * 1.45, w * 2.45)) * gate * lip
                C[:] = C * (1.0 - hi_m[:, None]) + np.array([0.96, 0.97, 0.99], 'f4') * hi_m[:, None]
                A[:] = np.maximum(A, hi_m * 0.68)
        self._paint_ops.append(op)
        return self

    def rivets(self, pts, r=0.0090, height=0.0044, hex_col='d4d9e2', collar=0.78, both=False):
        """Snaps domed rivets onto the surface with a recessed collar groove and metallic paint cap."""
        r_eff = max(r, self.h * 1.35)
        for P in self._expand_both(pts, both):
            for raw in P:
                p, n = self._snap_normal(raw)
                c_pos = p - n * 0.001
                if self.clay is not None:
                    lo, hi = p - r_eff * 2.1, p + r_eff * 2.1
                    s, at = self.clay._at(lo, hi)
                    if s:
                        dx, dy, dz = at[0] - c_pos[0], at[1] - c_pos[1], at[2] - c_pos[2]
                        rad = np.sqrt(dx * dx + dy * dy + dz * dz)
                        ring = np.exp(-((rad - r_eff * 1.28) / (r_eff * 0.38)) ** 2) * 0.0024
                        bump = np.exp(-(rad / r_eff) ** 2) * height
                        self.clay.d[s] = self.clay.d[s] + ring - bump
                else:
                    def h_riv(Ph, Nh, p=p.astype('f4'), n=n.astype('f4'), r=r_eff, ht=min(height, 0.0024)):
                        d = Ph - p
                        out = np.zeros(len(Ph), 'f4')
                        near = (np.abs(d[:, 0]) < r * 2.1) & (np.abs(d[:, 1]) < r * 2.1) & (np.abs(d[:, 2]) < r * 2.1)
                        if near.any():
                            idx = np.nonzero(near)[0]
                            rad = np.linalg.norm(d[idx], axis=1)
                            out[idx] = (np.exp(-(rad / r) ** 2) * ht).astype('f4')
                        return out
                    self._hi_ops.append(h_riv)

                def op(Ph, Nh, C, A, O, p=p.astype('f4'), n=n.astype('f4'), r=r_eff, hex_col=hex_col, collar=collar):
                    d = Ph - p
                    near = (np.abs(d[:, 0]) < r * 2.1) & (np.abs(d[:, 1]) < r * 2.1) & (np.abs(d[:, 2]) < r * 2.1)
                    if not near.any():
                        return
                    idx = np.nonzero(near)[0]
                    dn = d[idx]
                    along = dn @ n
                    perp = np.linalg.norm(dn - along[:, None] * n, axis=1)
                    cap = 1.0 - ss(perp, r * 0.62, r * 0.98)
                    ring_m = ss(perp, r * 0.85, r * 1.15) * (1.0 - ss(perp, r * 1.15, r * 1.65)) * collar
                    C[idx] = C[idx] * (1.0 - ring_m[:, None]) + col('16141b') * ring_m[:, None]
                    A[idx] = np.maximum(A[idx], ring_m)
                    O[idx] = np.minimum(O[idx], 1.0 - ring_m * 0.68)
                    C[idx] = C[idx] * (1.0 - cap[:, None] * 0.94) + col(hex_col) * (cap[:, None] * 0.94)
                    A[idx] = np.maximum(A[idx], cap * 0.94)
                self._paint_ops.append(op)
        return self

    def rivet_line(self, a, b, n, **kw):
        a, b = np.asarray(a, float), np.asarray(b, float)
        return self.rivets([a + (b - a) * t for t in np.linspace(0, 1, n)], **kw)

    def vent(self, center, along_vec, slot_vec, n=5, spacing=0.028, length=0.10, depth=0.0066, width=0.0046,
             both=False, ink='121017'):
        """Carves a bank of parallel recessed louvre vents."""
        c = np.asarray(center, float)
        av = np.asarray(along_vec, float); av /= max(np.linalg.norm(av), 1e-9)
        sv = np.asarray(slot_vec, float); sv /= max(np.linalg.norm(sv), 1e-9)
        for i in range(n):
            mid = c + av * ((i - (n - 1) / 2.0) * spacing)
            p0 = mid - sv * (length / 2.0)
            p1 = mid + sv * (length / 2.0)
            self.seam([p0, mid, p1], depth=depth, width=width, ink=ink, alpha=0.94, lip=0.22, both=both, steps=3)
        return self

    def hatch(self, center, u_vec, v_vec, w, h_len, rivets=True, depth=0.0056, width=0.0042, both=False,
              handle=True, rivet_r=0.0075):
        """Carves a rectangular inspection hatch seam with optional corner rivets and recessed pull slot."""
        c = np.asarray(center, float)
        u = np.asarray(u_vec, float); u /= max(np.linalg.norm(u), 1e-9)
        v = np.asarray(v_vec, float); v /= max(np.linalg.norm(v), 1e-9)
        hw, hh = w / 2.0, h_len / 2.0
        ch = min(hw, hh) * 0.22
        loop = [
            c - u * (hw - ch) - v * hh, c + u * (hw - ch) - v * hh, c + u * hw - v * (hh - ch),
            c + u * hw + v * (hh - ch), c + u * (hw - ch) + v * hh, c - u * (hw - ch) + v * hh,
            c - u * hw + v * (hh - ch), c - u * hw - v * (hh - ch), c - u * (hw - ch) - v * hh,
        ]
        self.seam(loop, depth=depth, width=width, alpha=0.86, lip=0.16, both=both, steps=2)
        if rivets:
            rpts = [c + u * (sx * hw * 0.72) + v * (sy * hh * 0.72) for sx in (-1, 1) for sy in (-1, 1)]
            self.rivets(rpts, r=rivet_r, height=0.0038, both=both)
        if handle:
            self.seam([c - u * (hw * 0.28), c + u * (hw * 0.28)], depth=depth * 1.15, width=width * 1.05,
                      ink='110f16', alpha=0.92, lip=0.10, both=both, steps=2)
        return self

    def fold(self, pts, depth=0.0095, width=0.0105, ridge_offset=(0.014, 0, 0), both=False, ink='221414'):
        """Carves a soft cloth crease with a neighboring raised fold ridge."""
        depth = self._keep_sash_safe(depth)
        for P in self._expand_both(pts, both):
            w_eff = max(width, self.h * 1.2)
            if self.clay is not None:
                snapped = self.clay.snap(curve(P, 5), times=8)
                self.clay.groove(snapped.tolist(), depth, w_eff, steps=1, loose=True)
                off = np.asarray(ridge_offset, float)
                if np.linalg.norm(off) > 1e-4:
                    ridge = self.clay.snap(snapped + off, times=6)
                    self.clay.groove(ridge.tolist(), -depth * 0.55, w_eff * 1.15, steps=1, loose=True)
            else:
                snapped = curve(P, 5)
                L_d = snapped.astype('f4')
                self._hi_ops.append(lambda Ph, Nh, L=L_d, w=w_eff, d=min(depth, 0.0032): (
                    (lambda out, r: (out.__setitem__(r[0], -(1.0 - ss(r[1], w * 0.15, w * 1.15)) * d), out)[1])(
                        np.zeros(len(Ph), 'f4'), _seg_dist_masked(Ph, L, w * 1.5))))
            L = snapped.astype('f4')

            def op(Ph, Nh, C, A, O, L=L, w=w_eff, ink=ink):
                idx, d = _seg_dist_masked(Ph, L, w * 1.8)
                if not len(idx):
                    return
                m = (1.0 - ss(d, w * 0.2, w * 1.15)) * 0.45
                if m.any():
                    C[idx] = C[idx] * (1.0 - m[:, None]) + col(ink) * m[:, None]
                    A[idx] = np.maximum(A[idx], m)
                    O[idx] = np.minimum(O[idx], 1.0 - m * 0.9)
            self._paint_ops.append(op)
        return self

    def weld(self, pts, height=0.0036, width=0.0042, both=False, tint='d4cec4'):
        """Raises a crisp welded seam bead along heavy armour plates."""
        for P in self._expand_both(pts, both):
            snapped = self.clay.snap(curve(P, 5), times=8)
            w_eff = max(width, self.h * 1.0)
            self.clay.groove(snapped.tolist(), -height, w_eff, steps=1, loose=True)
            L = snapped.astype('f4')

            def op(Ph, Nh, C, A, O, L=L, w=w_eff, tint=tint):
                idx, d = _seg_dist_masked(Ph, L, w * 1.6)
                if not len(idx):
                    return
                m = (1.0 - ss(d, w * 0.35, w * 1.2)) * 0.32
                if m.any():
                    C[idx] = C[idx] * (1.0 - m[:, None]) + col(tint) * m[:, None]
                    A[idx] = np.maximum(A[idx], m * 0.85)
            self._paint_ops.append(op)
        return self

    def recess_window(self, u_range, v_range, proj_axis='z', normal_sign=1, depth=0.008,
                      gasket_w=0.014, glass_hex='263746', gasket_hex='151419', tint_hi='6c8aa6', min_dot=0.32):
        """Carves a recessed window pane with black rubber gasket groove and crisp dark-slate glass sheen."""
        nax, uax, vax = _axis_2d(proj_axis)
        u0, u1 = u_range
        v0, v1 = v_range
        lo = self.clay.lo.copy()
        hi = lo + (self.clay.n - 1) * self.h
        lo[uax] = max(lo[uax], u0 - gasket_w * 2.5)
        hi[uax] = min(hi[uax], u1 + gasket_w * 2.5)
        lo[vax] = max(lo[vax], v0 - gasket_w * 2.5)
        hi[vax] = min(hi[vax], v1 + gasket_w * 2.5)
        s, at = self.clay._at(lo, hi)
        if s:
            uc, vc = at[uax], at[vax]
            sd = np.maximum(np.maximum(u0 - uc, uc - u1), np.maximum(v0 - vc, vc - v1))
            in_pane = 1.0 - ss(sd, -gasket_w * 0.8, 0.0)
            gasket = np.exp(-(sd / max(gasket_w * 0.65, self.h)) ** 2)
            d_sub = self.clay.d[s]
            if min(d_sub.shape) >= 3:
                grad = np.gradient(d_sub, self.h, axis=nax)
                gn = np.abs(np.gradient(d_sub, self.h, axis=0)) + np.abs(np.gradient(d_sub, self.h, axis=1)) \
                    + np.abs(np.gradient(d_sub, self.h, axis=2)) + 1e-6
                face = ss((grad / gn) * normal_sign, min_dot * 0.4, min_dot * 1.1)
                self.clay.d[s] = d_sub + (depth * in_pane + depth * 0.55 * gasket) * face

        def op(Ph, Nh, C, A, O, nax=nax, uax=uax, vax=vax, u0=u0, u1=u1, v0=v0, v1=v1,
               normal_sign=normal_sign, gasket_w=gasket_w, glass_hex=glass_hex,
               gasket_hex=gasket_hex, tint_hi=tint_hi, min_dot=min_dot):
            face = ss(Nh[:, nax] * normal_sign, min_dot * 0.6, min_dot * 1.2)
            active = face > 0.01
            if not active.any():
                return
            idx = np.nonzero(active)[0]
            pts = np.stack([Ph[idx, uax], Ph[idx, vax]], 1)
            sd = _poly_dist_2d(pts, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)])
            gm = (1.0 - ss(np.abs(sd), gasket_w * 0.5, gasket_w * 1.2)) * face[idx]
            pm = (1.0 - ss(sd, -gasket_w * 0.6, gasket_w * 0.1)) * face[idx]
            if pm.any():
                t_diag = np.clip((Ph[idx, vax] - v0) / max(v1 - v0, 1e-4) * 0.7
                                 + (Ph[idx, uax] - u0) / max(u1 - u0, 1e-4) * 0.3, 0, 1)
                band = ss(t_diag, 0.50, 0.60) * (1.0 - ss(t_diag, 0.72, 0.82)) * 0.48 \
                    + ss(t_diag, 0.86, 0.96) * 0.28
                gcol = col(glass_hex) * (1.0 - band[:, None]) + col(tint_hi) * band[:, None]
                C[idx] = C[idx] * (1.0 - pm[:, None] * 0.96) + gcol * (pm[:, None] * 0.96)
                A[idx] = np.maximum(A[idx], pm * 0.96)
            if gm.any():
                C[idx] = C[idx] * (1.0 - gm[:, None] * 0.96) + col(gasket_hex) * (gm[:, None] * 0.96)
                A[idx] = np.maximum(A[idx], gm * 0.96)
                O[idx] = np.minimum(O[idx], 1.0 - gm * 0.68)
        self._paint_ops.append(op)
        return self

    def graphic_poly(self, poly_2d, proj_axis='x', normal_sign=1, fill_hex='e8d6b8', outline_hex=None,
                     outline_w=0.006, alpha=0.96, emboss=0.0008, min_dot=0.22, clip_3d=None):
        """Paints a crisp anti-aliased 2D polygon graphic onto surfaces facing normal_sign along proj_axis."""
        nax, uax, vax = _axis_2d(proj_axis)
        poly = np.asarray(poly_2d, 'f4')

        def op(Ph, Nh, C, A, O, nax=nax, uax=uax, vax=vax, poly=poly, normal_sign=normal_sign,
               fill_hex=fill_hex, outline_hex=outline_hex, outline_w=outline_w, alpha=alpha,
               min_dot=min_dot, clip_3d=clip_3d):
            gate = ss(Nh[:, nax] * normal_sign, min_dot * 0.6, min_dot * 1.35)
            if clip_3d:
                for b_ax, (b0, b1) in clip_3d.items():
                    i = {'x': 0, 'y': 1, 'z': 2}[b_ax]
                    gate *= ss(Ph[:, i], b0 - 0.006, b0 + 0.006) * (1.0 - ss(Ph[:, i], b1 - 0.006, b1 + 0.006))
            active = gate > 0.01
            if not active.any():
                return
            idx = np.nonzero(active)[0]
            sd = _poly_dist_2d(np.stack([Ph[idx, uax], Ph[idx, vax]], 1), poly)
            fm = (1.0 - ss(sd, -0.0025, 0.0025)) * gate[idx] * alpha
            if outline_hex:
                om = (1.0 - ss(np.abs(sd), outline_w * 0.55, outline_w * 1.15)) * gate[idx] * alpha
                C[idx] = C[idx] * (1.0 - om[:, None]) + col(outline_hex) * om[:, None]
                A[idx] = np.maximum(A[idx], om)
            C[idx] = C[idx] * (1.0 - fm[:, None]) + col(fill_hex) * fm[:, None]
            A[idx] = np.maximum(A[idx], fm)
        self._paint_ops.append(op)
        if emboss > 0:
            def h_op(Ph, Nh, poly=poly, uax=uax, vax=vax, nax=nax, normal_sign=normal_sign, emboss=emboss,
                     min_dot=min_dot, clip_3d=clip_3d):
                gate = ss(Nh[:, nax] * normal_sign, min_dot * 0.6, min_dot * 1.35)
                if clip_3d:
                    for b_ax, (b0, b1) in clip_3d.items():
                        i = {'x': 0, 'y': 1, 'z': 2}[b_ax]
                        gate *= ss(Ph[:, i], b0 - 0.006, b0 + 0.006) * (1.0 - ss(Ph[:, i], b1 - 0.006, b1 + 0.006))
                out = np.zeros(len(Ph), 'f4')
                active = gate > 0.01
                if active.any():
                    idx = np.nonzero(active)[0]
                    sd = _poly_dist_2d(np.stack([Ph[idx, uax], Ph[idx, vax]], 1), poly)
                    out[idx] = ((1.0 - ss(sd, -0.002, 0.003)) * gate[idx] * emboss).astype('f4')
                return out
            self._hi_ops.append(h_op)
        return self

    def stencil_12(self, center_2d, height, proj_axis='x', normal_sign=1, fill_hex='1b2126',
                   outline_hex='f0eae0', slant=0.20, min_dot=0.25, clip_3d=None):
        """Crisp racing numeral '12' oriented left-to-right from viewer looking opposite normal_sign."""
        cx, cy = center_2d
        h = float(height)
        u_dir = -1.0 if (proj_axis == 'x' and normal_sign > 0) or (proj_axis == 'z' and normal_sign < 0) else 1.0

        def map_pts(pts):
            out = [(cx + u_dir * (x + y * slant) * h, cy + y * h) for x, y in pts]
            return out if u_dir > 0 else out[::-1]

        p1 = map_pts([(-0.48, -0.48), (-0.28, -0.48), (-0.28, 0.48), (-0.42, 0.48),
                      (-0.62, 0.30), (-0.54, 0.19), (-0.42, 0.30), (-0.42, -0.35), (-0.48, -0.35)])
        p2 = map_pts([(-0.08, 0.25), (0.04, 0.48), (0.48, 0.48), (0.56, 0.34), (0.56, 0.10),
                      (0.44, -0.04), (0.08, -0.32), (0.58, -0.32), (0.58, -0.48), (-0.16, -0.48),
                      (-0.16, -0.30), (0.28, 0.04), (0.36, 0.15), (0.36, 0.28), (0.28, 0.33),
                      (0.10, 0.33), (0.04, 0.20)])
        ow = h * 0.048
        self.graphic_poly(p1, proj_axis, normal_sign, fill_hex, outline_hex, ow, 0.96, 0.0008, min_dot, clip_3d)
        self.graphic_poly(p2, proj_axis, normal_sign, fill_hex, outline_hex, ow, 0.96, 0.0008, min_dot, clip_3d)
        return self

    def build(self):
        """Extracts high-res Clay, paints seams/rivets/decals/AO, frees the voxel grid, and decimates."""
        t0 = time.time()
        if self.direct:
            # Simple midpoint subdivision on original mesh to hold crisp relief & paint with zero bbox drift
            bpy.ops.wm.read_factory_settings(use_empty=True)
            ob = _object('dir', _mesh('dir', self.P0, self.T0))
            mod = ob.modifiers.new('sub', 'SUBSURF')
            mod.subdivision_type = 'SIMPLE'
            mod.levels = 2
            ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
            me = ev.to_mesh()
            me.calc_loop_triangles()
            P_hi = np.empty(len(me.vertices) * 3, 'f4')
            me.vertices.foreach_get('co', P_hi)
            P_hi = P_hi.reshape(-1, 3)
            T_hi = np.empty(len(me.loop_triangles) * 3, 'i4')
            me.loop_triangles.foreach_get('vertices', T_hi)
            T_hi = T_hi.reshape(-1, 3)
            ev.to_mesh_clear()
            bpy.data.objects.remove(ob)
        else:
            P_hi, T_hi = self.clay.mesh()
            del self.clay
            self.clay = None
        if not len(T_hi):
            raise ValueError(f'Empty clay mesh for {self.part_name}:{self.color}')
        P_hi = np.clip(P_hi, self.lo0 - self.max_pad, self.hi0 + self.max_pad).astype('f4')
        N_hi = _v_normals(P_hi, T_hi)
        if self._hi_ops:
            push = np.zeros(len(P_hi), 'f4')
            for fn in self._hi_ops:
                push += fn(P_hi, N_hi)
            P_hi = np.clip(P_hi + N_hi * push[:, None], self.lo0 - self.max_pad, self.hi0 + self.max_pad).astype('f4')
            N_hi = _v_normals(P_hi, T_hi)

        cr = creases(P_hi, T_hi, N_hi, rounds=3)
        O_hi = np.clip(1.0 - 0.52 * np.clip(cr, 0.0, 1.25), 0.24, 1.0).astype('f4')
        C_hi = np.zeros((len(P_hi), 3), 'f4')
        A_hi = np.zeros(len(P_hi), 'f4')
        if self.edge_tint > 0:
            edge = np.clip((-cr - 0.14) / 0.45, 0.0, 1.0) * self.edge_tint
            C_hi[:] = np.array([0.96, 0.97, 1.0], 'f4')
            A_hi[:] = edge

        for op in self._paint_ops:
            op(P_hi, N_hi, C_hi, A_hi, O_hi)
        self._paint_ops.clear()
        self._hi_ops.clear()

        if self.direct:
            Q_lo, F_lo = self.P0.copy(), self.T0.copy()
        else:
            c = P_hi[T_hi]
            area = float(np.linalg.norm(np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]), axis=1).sum() * 0.5)
            keep = self._keep_req if self._keep_req is not None else int(np.clip(area * 5200 + 260, 300, 3200))
            fine = np.zeros(len(P_hi), 'f4')
            for ax in range(3):
                fine[int(np.argmin(P_hi[:, ax]))] = 1.0
                fine[int(np.argmax(P_hi[:, ax]))] = 1.0
            Q_lo, F_lo = thin(P_hi, T_hi, keep, fine=fine)
            Q_lo = np.clip(Q_lo, self.lo0 - self.max_pad, self.hi0 + self.max_pad).astype('f4')
        self.P_hi, self.T_hi, self.C_hi, self.A_hi, self.O_hi = P_hi, T_hi, C_hi, A_hi, O_hi
        self.Q_lo, self.F_lo = Q_lo, F_lo
        print(f'  clay {self.part_name}:{self.color} hi={len(T_hi)} lo={len(F_lo)} h={self.h:.4f} '
              f'({time.time() - t0:.1f}s)', flush=True)
        return self


def _dilate(arr, mask, rounds=10):
    """Expands valid baked pixels into UV gutters."""
    out = arr.copy()
    valid = mask.copy()
    for _ in range(rounds):
        acc = np.zeros_like(out)
        cnt = np.zeros(valid.shape, 'f4')
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1)):
            sv = np.roll(valid, (dy, dx), (0, 1))
            acc += np.roll(out, (dy, dx), (0, 1)) * sv[..., None]
            cnt += sv
        fill = (~valid) & (cnt > 0.5)
        if not fill.any():
            break
        out[fill] = acc[fill] / cnt[fill, None]
        valid |= fill
    return out


def _to_srgb(rgb):
    rgb = np.clip(rgb, 0.0, 1.0)
    return np.where(rgb <= 0.0031308, rgb * 12.92, 1.055 * np.maximum(rgb, 1e-9) ** (1.0 / 2.4) - 0.055)


def _webp_bytes(arr, quality, channels):
    tmp = os.path.join(tempfile.gettempdir(), f'rustfang-msculpt-{os.getpid()}-{time.time_ns()}.webp')
    img = oiio.ImageBuf(oiio.ImageSpec(arr.shape[1], arr.shape[0], channels, 'uint8'))
    img.set_pixels(img.roi, np.ascontiguousarray(arr.astype('f4')))
    img.specmod().attribute('compression', f'webp:{quality}')
    if not img.write(tmp):
        raise OSError(img.geterror())
    data = Path(tmp).read_bytes()
    os.remove(tmp)
    return data


def _in_process_bake(P_hi, T_hi, Q_lo, F_lo, U_lo, C_hi, O_hi, A_hi, size=2048, cage=0.022):
    """Runs all 3 Cycles bakes (colour, open+alpha, tangent-space relief) in the current Blender process."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 1
    sc.cycles.use_denoising = False
    sc.view_settings.view_transform = 'Raw'

    hi_me = _mesh('hi_all', P_hi, T_hi)
    lo_me = _mesh('lo_all', Q_lo, F_lo)
    lo_me.uv_layers.new(name='sheet').data.foreach_set('uv', U_lo.ravel())
    hi_ob = _object('hi_all', hi_me)
    lo_ob = _object('lo_all', lo_me)

    mat = bpy.data.materials.new('bake')
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_node = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    at = nt.nodes.new('ShaderNodeVertexColor')
    at.layer_name = 'bake_col'
    nt.links.new(at.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], out_node.inputs['Surface'])
    hi_ob.data.materials.append(mat)
    lo_ob.data.materials.append(mat)

    def run_pass(name, bake_type, vcol=None):
        if vcol is not None:
            for existing in list(hi_me.color_attributes):
                hi_me.color_attributes.remove(existing)
            ca = hi_me.color_attributes.new('bake_col', 'FLOAT_COLOR', 'POINT')
            rgba = np.c_[vcol, np.ones(len(vcol), 'f4')].astype('f4')
            ca.data.foreach_set('color', rgba.ravel())
        im = bpy.data.images.new(name, size, size, alpha=True, float_buffer=True, is_data=True)
        im.generated_color = (0, 0, 0, 0)
        tnode = nt.nodes.new('ShaderNodeTexImage')
        tnode.image = im
        nt.nodes.active = tnode
        bpy.ops.object.select_all(action='DESELECT')
        hi_ob.select_set(True)
        lo_ob.select_set(True)
        bpy.context.view_layer.objects.active = lo_ob
        bpy.ops.object.bake(type=bake_type, use_selected_to_active=True, cage_extrusion=cage,
                            max_ray_distance=cage * 2.5, use_clear=False, margin=0, normal_space='TANGENT')
        arr = np.array(im.pixels[:], 'f4').reshape(size, size, 4)[::-1].copy()
        nt.nodes.remove(tnode)
        bpy.data.images.remove(im)
        return arr

    col_px = run_pass('colour', 'EMIT', C_hi)
    oa_px = run_pass('open_alpha', 'EMIT', np.stack([O_hi, A_hi, np.zeros_like(O_hi)], 1))
    rel_px = run_pass('relief', 'NORMAL', None)
    return col_px, oa_px, rel_px


def bake_machine(machine, clay_parts, out_path, size=2048, cage=0.022):
    """Builds all PartClay objects, unwraps onto one atlas, bakes colour+relief, replaces pieces, writes RFM1."""
    t0 = time.time()
    built = [pc.build() for pc in clay_parts]
    t1 = time.time()
    print(f'clay carved {len(built)} groups in {t1 - t0:.1f} s', flush=True)

    P_uv = np.concatenate([b.Q_lo * b.detail for b in built])
    starts = np.cumsum([0] + [len(b.Q_lo) for b in built])
    T_uv = np.concatenate([b.F_lo + s for b, s in zip(built, starts)])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ob = _object('atlas', _mesh('atlas', P_uv, T_uv))
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    chart, cut = seams(P_uv, T_uv, cone=0.32, least=18)
    ev = np.empty(len(ob.data.edges) * 2, 'i4')
    ob.data.edges.foreach_get('vertices', ev)
    ob.data.edges.foreach_set('use_seam', [tuple(sorted(e)) in cut for e in ev.reshape(-1, 2).tolist()])
    ob.data.uv_layers.new(name='sheet')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='CONFORMAL', margin=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    _flat(ob.data, P_uv, T_uv, chart)
    _unfold(ob.data, T_uv, chart)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=4.0 / size, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    me = ob.data
    U_all = np.empty(len(me.loops) * 2, 'f4')
    me.uv_layers.active.data.foreach_get('uv', U_all)
    U_all = U_all.reshape(-1, 2)
    bpy.data.objects.remove(ob)
    t2 = time.time()
    print(f'atlas unwrapped ({len(T_uv)} tris) in {t2 - t1:.1f} s', flush=True)

    away = lambda i: np.array([i % 8, (i // 8) % 8, i // 64], 'f4') * 5.0
    Ph_list, Th_list, Ql_list, Fl_list, Ch_list, Oh_list, Ah_list = [], [], [], [], [], [], []
    hp_off = lp_off = 0
    for i, b in enumerate(built):
        shift = away(i)
        Ph_list.append(b.P_hi + shift)
        Th_list.append(b.T_hi + hp_off)
        hp_off += len(b.P_hi)
        Ql_list.append(b.Q_lo + shift)
        Fl_list.append(b.F_lo + lp_off)
        lp_off += len(b.Q_lo)
        Ch_list.append(b.C_hi)
        Oh_list.append(b.O_hi)
        Ah_list.append(b.A_hi)

    col_px, oa_px, rel_px = _in_process_bake(
        np.concatenate(Ph_list).astype('f4'), np.concatenate(Th_list).astype('i4'),
        np.concatenate(Ql_list).astype('f4'), np.concatenate(Fl_list).astype('i4'),
        U_all.astype('f4'),
        np.concatenate(Ch_list).astype('f4'), np.concatenate(Oh_list).astype('f4'),
        np.concatenate(Ah_list).astype('f4'), size=size, cage=cage)
    t3 = time.time()
    print(f'cycles baked {size}x{size} in {t3 - t2:.1f} s', flush=True)

    hit = (col_px[..., 3] > 0.5) & (oa_px[..., 3] > 0.5)
    print(f'atlas covered {hit.mean():.3f}', flush=True)
    col_d = _dilate(np.clip(col_px[..., :3], 0.0, 1.0), hit, 8)
    oa_d = _dilate(np.clip(oa_px[..., :3], 0.0, 1.0), hit, 8)
    rel_d = _dilate(np.clip(rel_px[..., :3], 0.0, 1.0), hit, 8)
    r_n = rel_d * 2.0 - 1.0
    bad_r = (r_n[..., 2] < 0.12)
    rel_d[bad_r] = (0.5, 0.5, 1.0)
    ao_clean = np.where(hit | bad_r, np.clip(oa_d[..., 0], 0.20, 1.0), 1.0)
    alpha_clean = np.clip(oa_d[..., 1], 0.0, 1.0)

    colour_rgba = np.concatenate([_to_srgb(col_d), alpha_clean[..., None]], axis=-1)
    relief_rgb = np.stack([rel_d[..., 0], rel_d[..., 1], ao_clean], axis=-1)
    pics = [_webp_bytes(colour_rgba, 82, 4), _webp_bytes(relief_rgb, 84, 3)]

    uv_cursor = 0
    replaced_map = {}
    for b in built:
        n_loops = len(b.F_lo) * 3
        u_slice = U_all[uv_cursor:uv_cursor + n_loops].reshape(-1, 3, 2)
        uv_cursor += n_loops
        u_mid = float((u_slice[..., 0].min() + u_slice[..., 0].max()) * 0.5)
        tag = 1 + int(round(np.clip(u_mid, 0.0, 1.0) * 32767)) if b.flip_text else 0
        for idx in b._replace_indices[1:]:
            replaced_map[(b.part_name, idx)] = None
        replaced_map[(b.part_name, b._replace_indices[0])] = (b.color, b.Q_lo, b.F_lo, u_slice, tag)

    class _RawSolid:
        def __init__(self, P, T):
            self._P, self._T = P, T
        def triangles(self):
            return self._P, self._T

    baked_uv_map = {}
    for p in machine.parts.values():
        new_pieces = []
        for idx, (c, s, art, glow, soft) in enumerate(p['pieces']):
            key = (p['name'], idx)
            if key in replaced_map:
                val = replaced_map[key]
                if val is None:
                    continue
                bc, Q_lo, F_lo, u_slice, tag = val
                baked_uv_map[(p['name'], len(new_pieces))] = (u_slice, tag)
                new_pieces.append((bc, _RawSolid(Q_lo, F_lo), '', False, True))
            else:
                new_pieces.append((c, s, '', glow, soft))
        p['pieces'] = new_pieces

    t4 = time.time()
    light = machine.shade()
    print(f'light shaded in {time.time() - t4:.1f} s', flush=True)

    head, body, tris = [], [], 0
    for p in machine.parts.values():
        rows = []
        for i, (color, s, _, glow, soft) in enumerate(p['pieces']):
            P, T = s.triangles()
            C = P[T]
            keep = np.linalg.norm(np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]), axis=1) > 1e-11
            uv_info = baked_uv_map.get((p['name'], i))
            painted = uv_info is not None
            if painted:
                u_slice, tag = uv_info
                A = np.empty((len(T), 3, 3), 'f4')
                A[..., 0] = np.clip(u_slice[..., 0], 0.0, 1.0) * 65535.0
                A[..., 1] = np.clip(1.0 - u_slice[..., 1], 0.0, 1.0) * 65535.0
                A[..., 2] = float(tag)
                N = _corner_normals(P, T, cos_lim=-1.0).reshape(-1, 3, 3)[keep]
            else:
                A = None
                N = machine._normals(P, T).reshape(-1, 3, 3)[keep]
            O = light[p['name'], i][keep]
            T = T[keep]
            q = np.round((P - p['origin']) * p['tuck'] * 8000).astype(int)
            pad = b'\0' * (len(T) % 2)
            if np.abs(q).max() > 32767 or len(P) > 65535:
                raise ValueError(f"{p['name']} exceeds int16/uint16 limits ({len(P)} verts)")
            body += [q.astype('<i2').tobytes(), T.astype('<u2').tobytes()] \
                + ([np.round(A[keep]).astype('<u2').tobytes()] if painted else []) \
                + [np.round(N * 127).astype('i1').tobytes(), pad, np.round(O * 255).astype('u1').tobytes(), pad]
            rows.append([color, len(P), len(T), int(painted), int(glow), int(soft), 1])
            tris += len(T)
        head.append(dict(name=p['name'], mirror=p['mirror'], pieces=rows, **p['info']))

    text = json.dumps(
        dict(id=machine.id, parts=head, art=[len(a) for a in pics], relief=True, **machine.meta),
        separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    with open(out_path, 'wb') as f, gzip.GzipFile('', 'wb', 9, f, mtime=0) as g:
        g.write(b'RFM1' + struct.pack('<I', len(text)) + text + b''.join(body) + b''.join(pics))
    print(f'{machine.id} RELIEF triangles {tris} parts {len(head)} '
          f'colour {len(pics[0]) // 1024}KB relief {len(pics[1]) // 1024}KB '
          f'total {os.path.getsize(out_path) // 1024}KB in {time.time() - t0:.1f}s', flush=True)
    return tris
