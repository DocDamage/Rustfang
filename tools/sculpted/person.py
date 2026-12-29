"""The steps every hand-modelled person goes through once their shapes are written: gather the parts, save them as one
Blender file, and bake them for the game. Each person brings their own shapes, triangle counts and bone weights."""
import bpy
import numpy as np

PARTS = 'head', 'upper', 'lower'
CROWD = ['hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR']


def make(build, kind, part, tmp):
    bpy.ops.wm.read_factory_settings(use_empty=True); build(part); got = {}
    for ob in bpy.data.objects:
        me = ob.data; P = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)
        me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T)
        C = np.empty(len(P)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', C)
        g = got.setdefault(kind(ob.name), dict(P=[], T=[], C=[], n=0, look=(ob['gloss'], ob['metal'])))
        g['P'].append(np.c_[P[:, 0], P[:, 2], -P[:, 1]]); g['T'].append(T.reshape(-1, 3)+g['n'])
        g['C'].append(C.reshape(-1, 4)[:, :3]); g['n'] += len(P)
    np.savez(f'{tmp}/{part}.npz', **{f'{k}|{q}': np.concatenate(v[q]) for k, v in got.items() for q in 'PTC'},
             **{f'{k}|look': v['look'] for k, v in got.items()})
    bpy.ops.wm.save_as_mainfile(filepath=f'{tmp}/{part}.blend', compress=True); print('made', part, len(got))


def join(tmp, out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for part in PARTS:
        with bpy.data.libraries.load(f'{tmp}/{part}.blend') as (a, b): b.objects = a.objects
        c = bpy.data.collections.new(part.capitalize()); bpy.context.scene.collection.children.link(c)
        for o in b.objects:
            if o and o.type == 'MESH': c.objects.link(o)
    for lib in list(bpy.data.libraries): bpy.data.libraries.remove(lib)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    bpy.data.libraries.write(out, {bpy.context.scene}, path_remap='NONE', compress=True)    # no folder names in it


def cook(who, spare, hang, tmp, out):
    from bake import Piece, bake
    pieces = []
    for part in PARTS:
        z = np.load(f'{tmp}/{part}.npz')
        for k in sorted({n.split('|')[0] for n in z.files}):
            keep, detail = spare[k]; gloss, metal = z[k+'|look']
            pieces.append(Piece(k, z[k+'|P'], z[k+'|T'], z[k+'|C'], keep, metal=float(metal), gloss=float(gloss),
                                part='body', detail=detail))
    missing = set(spare)-{p.name for p in pieces}; assert not missing, missing
    bake(who, pieces, out, CROWD, size=1536, skin=hang, reach=.006)
