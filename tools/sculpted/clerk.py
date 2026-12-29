"""The shop clerk of sheet RF330D: takes the finished Blender sculpt and bakes it for the crowd.
blender -b --factory-startup -P clerk.py -- SCULPT.blend OUT.rfs"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import numpy as np
from bake import Piece, bake, outward, weld
CROWD = ['hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR']
# triangles in the game, and how large each lies on the sheet
SPARE = {'Portrait': (4200, 1.9), 'Tousled hair': (2600, 1.2), 'Oxford': (2200, 1), 'Apron': (1900, 1), 'Braces': (900, 1.5), 'Stationery': (900, 1.4), 'Waist': (450, 1), 'sleeves': (1700, 1), 'Arms': (2600, 1.2), 'trousers': (1900, .9), 'Derby': (1600, 1)}
src, out = sys.argv[sys.argv.index('--')+1:][:2]; bpy.ops.wm.open_mainfile(filepath=src)


def look(m):
    n = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); return (*n.inputs['Base Color'].default_value[:3], n.inputs['Roughness'].default_value, n.inputs['Metallic'].default_value)


pieces = []; dep = bpy.context.evaluated_depsgraph_get()
for ob in bpy.data.objects:
    if ob.type != 'MESH' or ob.name.startswith('Crowd'): continue
    e = ob.evaluated_get(dep); me = e.to_mesh(); me.calc_loop_triangles(); n = len(me.loop_triangles); W = np.array(e.matrix_world)
    P = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)@W[:3, :3].T+W[:3, 3]; P = np.c_[P[:, 0], P[:, 2], -P[:, 1]]; T = np.empty(n*3, 'i4'); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); mi = np.empty(n, 'i4'); me.loop_triangles.foreach_get('material_index', mi)
    mats = np.array([look(m) for m in me.materials]); names = [g.name for g in ob.vertex_groups]; G = np.zeros((len(P), len(names)))
    for i, v in enumerate(me.vertices):
        for g in v.groups: G[i, g.group] = g.weight
    keep, detail = next(v for k, v in SPARE.items() if k in ob.name); label = ob.name.split('•')[-1].strip()
    # the shiny bits apart from the matt ones, so that each keeps its own finish; eyes keep all of their points
    kind = np.array([2 if m[4] > .1 else 1 if m[3] < .5 else 0 for m in mats])[mi]
    for k in np.unique(kind):
        m = kind == k; q = mats[mi[m]]; share = max(120, int(keep*m.mean())); V, F, C = outward(*weld(P, T[m], np.repeat(q[:, :3], 3, 0)))
        p = Piece(f'{label} {k}', V, F, C, share, metal=float(q[:, 4].mean()), gloss=float(1-q[:, 3].mean()), part='body', detail=detail); p.G = names, P, G; pieces.append(p); print(p.name, len(p.T), share, [me.materials[i].name for i in np.unique(mi[m])])
    e.to_mesh_clear()


def skin(p, Q):
    from mathutils.kdtree import KDTree
    names, P, G = p.G; kd = KDTree(len(P)); [kd.insert(v, i) for i, v in enumerate(P.tolist())]; kd.balance(); at = np.array([kd.find(q)[1] for q in Q.tolist()]); w = {b: G[at, i].copy() for i, b in enumerate(names) if b in CROWD}
    if any(k in p.name for k in ('Apron', 'Waist', 'Stationery')) and 'thighL' in w:      # cloth over both legs goes from one to the other gradually
        both = w['thighL']+w['thighR']; t = np.clip(Q[:, 0]/.34+.5, 0, 1); t = t*t*(3-2*t); w['hips'] = w['hips']+both*.2; w['thighL'], w['thighR'] = both*.8*t, both*.8*(1-t)
    return w


bake('rf330d', pieces, out, CROWD, size=1024, skin=skin, reach=.006)
