"""Fit the dressed RF25 surfaces around a Blender body, on the existing joint axes."""
import numpy as np

from body_cast import BODIES
from body_library import profiles
from relief import ramp


def segment(p, bones, profile, names, group, weight):
    # Follow the actor's bent arm/leg axis instead of straightening it to a T pose.
    joints = np.array([bones[k] for k in names])
    axis = joints[:, 1]
    if np.any(np.diff(axis) <= 0):
        raise ValueError(f'Unexpected joint order {names}')
    y = p[:, 1]
    t = np.clip((y-axis[0])/(axis[-1]-axis[0]), 0, 1)
    centre = np.stack([np.interp(y, axis, joints[:, k]) for k in (0, 2)], 1)
    radius = np.stack([np.interp(t, profile[:, 0], profile[:, k]) for k in (1, 2)], 1)
    # Match the scale of this driver's costume, preserving the library waist, rib
    # cage, deltoid, quadriceps and calf contours in the two transverse axes.
    local = p[:, [0, 2]]-centre
    near = (weight > .48) & (t > .06) & (t < .94)
    if near.sum() < 12:
        return np.zeros_like(local)
    clothes = np.percentile(abs(local[near]), 82, axis=0)
    base = np.percentile(profile[:, 1:], 70, axis=0)
    # Keep some absolute build differences across the library. The costume
    # supplies the rest, including deliberate exaggeration in the turnaround.
    standard = {'torso': [.158, .117], 'arm': [.048, .049], 'leg': [.075, .086]}[group]
    scale = clothes/(.65*base+.35*np.array(standard))
    target = radius*scale
    # Estimate the existing section envelope robustly, ignoring thin props.
    sample = np.linspace(0, 1, 24)
    sizes = []
    for level in sample:
        active = near & (abs(t-level) < .085)
        sizes.append(np.percentile(abs(local[active]), 82, axis=0) if active.sum() >= 10 else clothes)
    sizes = np.array(sizes)
    envelope = np.stack([np.interp(t, sample, a) for a in sizes.T], 1)
    fraction = (target-envelope)/np.maximum(envelope, .025)
    # Ease out before reaching hands, shoes, neck or the next joint chain.
    influence = weight*ramp(t, .025, .20)*ramp(t, .995, .82)
    return local*.16*np.tanh(fraction*2.4)*influence[:, None]


def surface_normals(p, triangles):
    a, b, c = p[triangles].transpose(1, 0, 2)
    area = np.cross(b-a, c-a)
    normals = np.zeros_like(p)
    for col in triangles.T:
        np.add.at(normals, col, area)
    return normals/np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-10)


def fit_body(id, meta, part):
    name = BODIES[id]
    sections = profiles(name)
    bones = {key: point for key, _, point in meta['bones']}
    ids = np.array(list(bones))[part.skin[:, :4]]
    weights = part.skin[:, 4:]/255
    p = part.P.astype(float)
    offset = np.zeros((len(p), 2))
    def apply(group, axis, labels):
        w = (weights*np.isin(ids, labels)).sum(1)
        offset[:] += segment(p, bones, sections[group], axis, group, w)
    apply('torso', ['hips', 'chest', 'neck'], ['hips', 'spine', 'chest', 'clavicle0', 'clavicle1'])
    for side in '01':
        apply('arm', ['wrist'+side, 'elbow'+side, 'arm'+side], ['hand'+side, 'arm'+side, 'elbow'+side])
        apply('leg', ['foot'+side, 'knee'+side, 'leg'+side], ['leg'+side, 'shin'+side, 'knee'+side])
    # Blend the fit across UV splits. Smooth offsets only, leaving seams, buckles
    # and hand-modelled folds in the source intact.
    _, inv = np.unique(p.round(4), axis=0, return_inverse=True)
    inv = inv.ravel()
    q = np.zeros((inv.max()+1, 2))
    np.add.at(q, inv, offset)
    q /= np.bincount(inv)[:, None]
    edges = inv[part.T]
    a, b = edges.ravel(), np.roll(edges, 1, axis=1).ravel()
    for _ in range(3):
        sums = np.zeros_like(q)
        np.add.at(sums, a, q[b])
        q = .5*q+.5*sums/np.maximum(1, np.bincount(a, minlength=len(q)))[:, None]
    shift = .020*np.tanh(q[inv]/.020)
    if id == 'whistlestop-ii':
        # Blend the ends of the narrow sleeves into the shoulder joint and
        # bow the elbows away from the wide shorts, keeping the grips fixed.
        for side, sign in zip('01', (-1, 1)):
            arm = (weights*np.isin(ids, ['arm'+side, 'elbow'+side, 'hand'+side])).sum(1)
            t = (bones['arm'+side][1]-p[:, 1])/(bones['arm'+side][1]-bones['wrist'+side][1])
            bow = .016*np.sin(np.pi*np.clip(t, 0, 1)) - .019*ramp(t, .14, -.1)
            cap = arm*ramp(t, .02, -.16)
            shift[:, 0] += sign*arm*bow - .5*cap*(p[:, 0]-bones['arm'+side][0])
            shift[:, 1] -= .6*cap*(p[:, 2]-bones['arm'+side][2])
        shift = np.clip(shift, -.021, .021)
    part.P[:, [0, 2]] += shift
    before = surface_normals(p, part.T)
    after = surface_normals(part.P.astype(float), part.T)
    # Rotate the authored split normals with the surface instead of welding them.
    n = part.normals[:, :3]/127
    axis = np.cross(before, after)
    cross = np.cross(axis, n)
    moved = n + cross + np.cross(axis, cross)/np.maximum(.01, 1+(before*after).sum(1, keepdims=True))
    part.normals = part.normals.copy()
    part.normals[:, :3] = np.rint(127*moved/np.maximum(np.linalg.norm(moved, axis=1, keepdims=True), 1e-8))
    meta['bodySource'] = name
    print('Body', name, 'peak mm', round(float(abs(shift).max()*1000), 2), flush=True)
