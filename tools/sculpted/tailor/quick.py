"""The mesh builder of the patrol officer (kit.solid), made quick: it narrows down on the surface in two steps instead of one,
works on several slices at once, and can build a rougher surface for a first look (QUICK=1.6 in the environment)."""
import os
from concurrent.futures import ThreadPoolExecutor
import bpy
import numpy as np
import openvdb as vdb
from kit import finish

ROUGH = float(os.environ.get('QUICK', 1)); HANDS = int(os.environ.get('HANDS', 3)); CELL = 60000


def values(fn, W):
    """fn at many points, a slice at a time on several threads. A fn that gives two fields gives two columns."""
    parts = np.array_split(W, max(1, len(W)//CELL)); work = lambda w: np.asarray(fn([w[:, 0], w[:, 1], w[:, 2]]), 'f4').T
    if len(parts) == 1 or HANDS < 2: return np.concatenate([work(w) for w in parts])
    with ThreadPoolExecutor(HANDS) as pool: return np.concatenate(list(pool.map(work, parts)))


def eaten(B, wall):
    """A solid with `wall` steps taken off all round, measured in the solid itself, so that cloth is as thick in a fold as beside it."""
    k = max(2, int(round(wall))); near = (k*.8, k*1.2); E = B.copy(); r = range(-k-1, k+2)
    for o in [(i, j, l) for i in r for j in r for l in r if near[0] <= (i*i+j*j+l*l)**.5 <= near[1]]:
        a = tuple(slice(max(0, q), min(0, q) or None) for q in o); c = tuple(slice(max(0, -q), min(0, -q) or None) for q in o); np.maximum(E[a], B[c], out=E[a])
    return E


def solid(name, fn, lo, hi, step, paint, gloss=.35, metal=0., relax=0, wall=0.):
    """With `wall` the thing is a sheet that thick: fn then gives the solid, and the same without its hems and openings."""
    if wall: whole = fn; fn = lambda P: whole(P)[0]
    step = step*ROUGH; lo, hi = np.array(lo, float), np.array(hi, float); C = step*4; n = np.ceil((hi-lo)/C).astype(int)+1; grid = lambda k: np.stack(np.meshgrid(*[np.arange(k)]*3, indexing='ij'), -1).reshape(-1, 3)
    D = values(fn, (lo+C*np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3)).astype('f4')).reshape(n)
    A = np.repeat(np.repeat(np.repeat(np.where(D > 0, C, -C).astype('f4'), 4, 0), 4, 1), 4, 2); two = (np.argwhere(np.abs(D) < C*2.2)[:, None]*2+grid(2)[None]).reshape(-1, 3)   # cells of two steps
    d = values(fn, (lo+(two*2-1)*step).astype('f4')); two = two[np.abs(d) < step*4.4]; far = (two[:, None]*2+grid(2)[None]).reshape(-1, 3)
    every = (np.argwhere(np.abs(D) < C*2.2)[:, None]*2+grid(2)[None]).reshape(-1, 3)
    for o in grid(2): q = every*2+o; A[q[:, 0], q[:, 1], q[:, 2]] = np.where(d > 0, C, -C)
    at = far[:, 0], far[:, 1], far[:, 2]
    if wall: B = A.copy(); v = values(whole, (lo+(far-1.5)*step).astype('f4')); A[at], B[at] = v[:, 0], np.clip(v[:, 1], -C, C); A = np.maximum(A, -eaten(B, wall/step))
    else: A[at] = values(fn, (lo+(far-1.5)*step).astype('f4'))
    g = vdb.FloatGrid(background=C); g.copyFromArray(A); V, Q = g.convertToQuads(isovalue=0.)[:2]; V = lo+(V-1.5)*step
    me = bpy.data.meshes.new(name); me.from_pydata((V*[1, -1, 1]/1000).tolist(), [], Q.tolist()); me.validate(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if relax: m = ob.modifiers.new('relax', 'SMOOTH'); m.iterations = relax; m.factor = .5
    return finish(ob, V, paint, gloss, metal)
