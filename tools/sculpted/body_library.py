"""Measure dressed-driver templates from the ten CC0 bases in bodies.blend."""
from functools import lru_cache
from pathlib import Path

import bpy
import numpy as np

from head_library import _geometry

LIBRARY = Path(__file__).resolve().parents[2] / 'art/bodies/bodies.blend'


def _body(name):
    with bpy.data.libraries.load(str(LIBRARY)) as (src, dest):
        if name not in src.objects:
            raise ValueError(f'Unknown body {name!r} in {LIBRARY.name}')
        dest.objects = [name]
    obj, = dest.objects
    mesh = obj.data
    try:
        bpy.context.scene.collection.objects.link(obj)
        return _geometry(obj, bpy.context.evaluated_depsgraph_get())
    finally:
        bpy.data.objects.remove(obj, do_unlink=True)
        if not mesh.users:
            bpy.data.meshes.remove(mesh)


def _slice(a, b, level):
    # Intersect actual triangle edges, so sparse vertex bands still give full rings.
    hit = (a[:, 1] < level) != (b[:, 1] < level)
    start = a[hit]
    delta = b[hit] - start
    return start + delta * ((level - start[:, 1]) / delta[:, 1])[:, None]


@lru_cache(maxsize=10)
def _measure(name):
    p, t = _body(name)
    height = np.ptp(p[:, 1])
    p[:, 1] -= p[:, 1].min()
    p /= height
    # Sample one side of the symmetric standing pose. Blender's two realistic
    # bases have steeper arms than the eight MakeHuman bases.
    real = name.endswith(' 0')
    t = t[(p[t, 0].max(1) >= 0) & (p[t, 1].min(1) < .85)]
    a, b = p[t.ravel()], p[t[:, [1, 2, 0]].ravel()]
    u = np.linspace(0, 1, 25)

    def table(rows):
        radii = np.array(rows)*height/2
        padded = np.pad(radii, ((2, 2), (0, 0)), 'edge')
        smooth = sum(w*padded[i:i+len(u)] for i, w in enumerate((1, 4, 6, 4, 1))) / 16
        return np.c_[u, smooth]

    legs, trunk = [], []
    for y in .055 + .405*u:
        q = _slice(a, b, y)
        q = q[(q[:, 0] >= 0) & (q[:, 0] < .15)]
        legs.append(np.ptp(q[:, [0, 2]], axis=0))
    for y in .49 + .32*u:
        q = _slice(a, b, y)
        # Follow the gap under the raised arms. Above the armpits the
        # shoulder merges into the trunk, so follow its outer edge.
        if y < (.72 if real else .76):
            x = np.sort(q[:, 0])
            gaps = np.where((x[:-1] > .055) & (x[:-1] < .14) & (np.diff(x) > .014))[0]
            limit = x[gaps[np.argmax(np.diff(x)[gaps])]] if len(gaps) else .125
            q = q[q[:, 0] <= limit]
        width = min(q[:, 0].max(), .101 + max(0, y-.72)*.36) if y > .69 else q[:, 0].max()
        trunk.append((2*width, np.ptp(q[:, 2])))

    def centre(y):
        q = _slice(a, b, y)
        q = q[q[:, 0] > .115]
        return (q.min(0)+q.max(0))/2

    wrist, elbow = (centre(.52), centre(.65)) if real else (centre(.638 if name == 'Man 4 old' else .625), centre(.681))
    # End on the deltoid before the cross-section merges with the chest.
    level = .751 if real else .78
    shoulder = centre(level)
    shoulder[0] = _slice(a, b, level)[:, 0].max() - .022
    arms = []
    for start, end, samples in [(wrist, elbow, u[:12]*2), (elbow, shoulder, u[12:]*2-1)]:
        # Cut normal to the limb, avoiding artificially wide diagonal rings.
        axis = (end-start)/np.linalg.norm(end-start)
        side = np.cross(axis, [0, 0, 1])
        side /= np.linalg.norm(side)
        frame = np.column_stack([side, axis, np.cross(side, axis)])
        A, B = (a-start) @ frame, (b-start) @ frame
        for s in samples:
            q = _slice(A, B, s*np.linalg.norm(end-start))[:, [0, 2]]
            q = q[np.linalg.norm(q, axis=1) < .044]
            arms.append(np.ptp(q, axis=0))
    return dict(torso=table(trunk), leg=table(legs), arm=table(arms))


def profiles(name):
    """Return torso, leg and arm arrays of [fraction, width radius, depth radius].

    Each has 25 samples in metres from hip to shoulder, ankle to hip or wrist
    to shoulder. The first column is normalized from 0 to 1 along the part.
    Use the exact library object name, e.g. profiles('Woman 2 strong').
    """
    return {key: rows.copy() for key, rows in _measure(name).items()}
