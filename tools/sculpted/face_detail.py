"""Local edits to the sculpt, in the coordinate frame of the turnaround head."""
import importlib
import numpy as np
from fit_body import surface_normals


class Frame:
    def __init__(self, face, boxes, shape):
        self.boxes = boxes
        self.names = list(boxes)
        self.uv = face.uv.astype(float)/65535*shape[::-1]
        points = face.P[self.mask('head')]
        self.scale = np.ptp(points, axis=0)/2
        centre = points.min(0)+self.scale
        self.x, self.y, self.z = ((face.P-centre)/self.scale).T

    def box(self, name):
        return self.boxes[name]

    def mask(self, name):
        x, y = self.uv.T
        if name not in self.boxes:
            return np.zeros(len(x), bool)
        a, b, c, d = self.box(name)
        return (x >= a-.1) & (x <= c+.1) & (y >= b-.1) & (y <= d+.1)


def sculpt(id, face, boxes, rgb, meta):
    base = id.removesuffix('-alt')
    group = 'a' if base <= 'graveworm' else 'b' if base <= 'mayfly-ii' else 'c' if base <= 'skyhook' else 'd'
    recipe = importlib.import_module('faces_'+group)
    ctx = Frame(face, boxes, rgb.shape[:2])
    before = face.P.copy()
    recipe.adjust(id, face, ctx)
    delta = face.P-before
    distance = np.linalg.norm(delta, axis=1)
    if not np.isfinite(delta).all() or distance.max() > .022:
        raise ValueError(f'{id}: unexpected face edit {distance.max()}')
    if distance.max() > .0001:
        # Transport split normals through the local rotation. Keep the source
        # normals on degenerate triangles and vertices outside the changes.
        first = surface_normals(before.astype(float), face.T)
        last = surface_normals(face.P.astype(float), face.T)
        axis = np.cross(first, last)
        n = face.normals[:, :3].astype(float)/127
        spin = np.cross(axis, n)
        rotated = n+spin+np.cross(axis, spin)/np.maximum(.01, 1+(first*last).sum(1, keepdims=True))
        face.normals[:, :3] = np.rint(127*rotated/np.maximum(np.linalg.norm(rotated, axis=1, keepdims=True), 1e-9))
        meta['faceSculpt'] = dict(vertices=int((distance > .0001).sum()), peak=float(distance.max()))
        print('Face', id, meta['faceSculpt'], flush=True)
    if hasattr(recipe, 'paint'):
        recipe.paint(id, rgb, ctx)
        if not np.isfinite(rgb).all():
            raise ValueError('Invalid face paint '+id)
