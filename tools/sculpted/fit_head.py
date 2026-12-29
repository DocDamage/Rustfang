"""Fit the library surface to the driver's animated face, keeping the UVs and jaw rig."""
from functools import lru_cache

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree
from head_cast import HEADS
from head_library import load, LIBRARY
from relief import gauss, ramp


def depth(points, triangles, x, y):
    tree = BVHTree.FromPolygons(points.tolist(), triangles.tolist(), all_triangles=True)
    result = np.full((len(y), len(x)), np.nan, 'f4')
    for j, v in enumerate(y.tolist()):
        for i, u in enumerate(x.tolist()):
            hit = tree.ray_cast((u, v, 2), (0, 0, -1))[0]
            if hit is not None:
                result[j, i] = hit.z
    return result


@lru_cache(None)
def reference(name):
    if not name.startswith(('Man ', 'Woman ')):
        with bpy.data.libraries.load(str(LIBRARY.with_name('creatures.blend'))) as (_, dest):
            dest.meshes = [name]
        mesh, = dest.meshes
        try:
            points = np.array([v.co[:] for v in mesh.vertices])[:, [0, 2, 1]]
            points[:, 2] *= -1
            mesh.calc_loop_triangles()
            triangles = np.array([t.vertices[:] for t in mesh.loop_triangles])
        finally:
            bpy.data.meshes.remove(mesh)
        # The animal heads differ in proportions. Align the cheek width and
        # exclude outlying horns or ears before casting toward the muzzle.
        low, high = np.percentile(points, [3, 97], axis=0)
        points -= (low+high)*.5
        points[:, 2] *= .094/(high[2]-low[2])
        return depth(points, triangles, np.linspace(-.5, .5, 121)*(high[0]-low[0]),
                     np.linspace(-.5, .5, 141)*(high[1]-low[1]))
    points, triangles, eyes = load(name)
    eye_y = eyes[:, 1].mean()
    # Sample the brow, cheeks, nose and jaw. Leave out the neck and shoulders.
    return depth(points, triangles, np.linspace(-.073, .073, 121),
                 np.linspace(eye_y-.099, eye_y+.070, 141))


def sample(grid, x, y):
    i, j = x.astype(int), y.astype(int)
    u, v = x-i, y-j
    return ((1-u)*grid[j, i]+u*grid[j, i+1])*(1-v) + ((1-u)*grid[j+1, i]+u*grid[j+1, i+1])*v


def fit(id, meta, face):
    name = HEADS[id]
    head = bpy.data.objects.get('head')
    if head is None:
        raise ValueError(f'{id}: could not find head')
    mesh = head.data
    mesh.calc_loop_triangles()
    P = np.array([v.co[:] for v in mesh.vertices])[:, [0, 2, 1]]
    P[:, 2] *= -1
    T = np.array([t.vertices[:] for t in mesh.loop_triangles])
    bottom, top = P[:, 1].min(), P[:, 1].max()
    centre = (P[:, 0].min()+P[:, 0].max())*.5
    half = np.ptp(P[:, 0])*.5
    blink = dict(meta['parts'][0]['morphs'])['Blink']
    lids = face.P[face.moves[:blink, 0].astype('u2')]
    eye = np.clip(np.median(lids[:, 1]) if len(lids) else (top+bottom)/2,
                  bottom+.33*(top-bottom), bottom+.64*(top-bottom))
    xs = np.linspace(centre-half, centre+half, 121)
    ys = np.linspace(bottom, eye+(eye-bottom)*.070/.099, 141)
    original = depth(P, T, xs, ys)
    target = reference(name)
    valid = np.isfinite(original) & np.isfinite(target)
    # Match the cheek plane before transferring depth, avoiding the open eye sockets.
    def smooth(a, sigma):
        return gauss(np.where(valid, a, 0), sigma)/np.maximum(gauss(valid, sigma), 1e-6)
    x, y = np.meshgrid(np.linspace(-1, 1, 121), np.linspace(0, 1, 141))
    delta = target*np.clip(half/.073, .8, 1.4)-original
    cheeks = (abs(x) > .3) & (abs(x) < .56) & (y > .32) & (y < .52) & valid
    if not cheeks.any():
        raise ValueError(f'{id}: missing cheeks')
    delta -= np.median(delta[cheeks])
    window = ramp(abs(x), .93, .55)*ramp(y, .02, .22)*ramp(y, .99, .73)
    shift = gauss(.013*np.tanh(smooth(delta, 2.2)/.021)*window*gauss(valid, 2), 1.4)
    u = np.clip((face.P[:, 0]-xs[0])/(xs[1]-xs[0]), 0, 119.999)
    v = np.clip((face.P[:, 1]-ys[0])/(ys[1]-ys[0]), 0, 139.999)
    # Decals, teeth and brows must follow the surface. Fade to zero at hats and hair.
    distance = abs(face.P[:, 2]-sample(smooth(original, 1), u, v))
    strength = ramp(distance, .036, .012)
    move = sample(shift, u, v)*strength
    face.P[:, 2] += move
    sy, sx = np.gradient(shift, ys[1]-ys[0], xs[1]-xs[0])
    normals = face.normals.astype(float)
    for i, slope in enumerate((sx, sy)):
        normals[:, i] -= normals[:, 2]*sample(slope, u, v)*strength
    normals[:, :3] *= 127/np.maximum(np.linalg.norm(normals[:, :3], axis=1, keepdims=True), 1)
    face.normals = np.rint(normals).astype('i1')
    meta['headSource'] = name
    print('Fitted', name, round(float(abs(move).max()*1000), 2), 'mm', flush=True)
