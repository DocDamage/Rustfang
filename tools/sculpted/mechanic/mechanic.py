"""The fleet mechanic (RF035B), modelled by hand over a sculpted man and head, as the patrol officer was.
blender -b --factory-startup -P mechanic.py -- make head|upper|lower TMP | join TMP OUT.blend | bake TMP OUT.rfs"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent/'patrol'), str(HERE.parent)]
import bpy
import numpy as np
from kit import ramp

JOB, *REST = sys.argv[sys.argv.index('--')+1:]
PARTS = 'head', 'upper', 'lower'
CROWD = ['hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR']
# what goes together, its triangles in the game, and how large it lies on the sheet
SPARE = {'Head': (11000, 2.1), 'Eye': (700, 2.4), 'Lids': (560, 1.6), 'Brows': (500, 1.8), 'Glasses': (1700, 1.3), 'Beard': (2400, .8), 'Beard locks': (10500, .85), 'Moustache': (900, 1.), 'Moustache locks': (2800, .9),
         'Coverall': (9500, 1.05), 'Sleeves': (3000, 1.05), 'Cuffs': (1500, 1.1), 'Collar': (800, 1.1), 'Chest': (260, .8), 'Tee': (300, .9), 'Arms': (3600, 1.2), 'Zip': (700, 1.1), 'Zip pull': (160, 1.5), 'Name patch': (120, 1.9),
         'Pocket zip': (90, 1.4), 'Chest pocket': (300, 1.3), 'Pen': (420, 1.4), 'Belt': (500, 1.1), 'Belt loops': (520, 1.), 'Cargo pockets': (760, 1.1), 'Rag': (1100, 1.1), 'Boots': (1900, 1.1), 'Eyelets': (320, .8), 'Soles': (760, .9), 'Laces': (1000, .8)}


def kind(name): return max((k for k in SPARE if name.startswith(k)), key=len)


def hang(p, Q):
    """Which bones pull on every point (metres, Y up)."""
    x, y = Q[:, 0], Q[:, 1]; one = np.ones(len(Q)); left = (x > 0)*1.; k = p.name
    def sides(name, w): return {name+'L': w*left, name+'R': w*(1-left)}
    if k in ('Eye', 'Lids', 'Brows', 'Glasses', 'Beard', 'Beard locks', 'Moustache', 'Moustache locks'): return {'head': one}
    if k == 'Head': h = ramp(y, 1.505, 1.585); return {'head': h, 'chest': 1-h}
    if k in ('Sleeves', 'Cuffs'): return sides('arm', one)
    if k == 'Arms': f = ramp(y, 1.100, 1.030); return {**sides('arm', 1-f), **sides('fore', f)}
    if k == 'Rag': return {'hips': one}
    if k in ('Coverall', 'Belt', 'Belt loops', 'Zip', 'Cargo pockets'):
        c = ramp(y, 1.045, 1.150); up, low = ramp(y, .735, .885), ramp(y, .530, .400); l = ramp(x, -.03, .03) if k == 'Coverall' else left; l = l*ramp(y, .70, .79)+left*(1-ramp(y, .70, .79)); t = (1-up)*(1-low)
        return {'chest': c, 'hips': up*(1-c), 'thighL': t*l, 'thighR': t*(1-l), **sides('shin', low)}
    if k in ('Boots', 'Eyelets', 'Soles', 'Laces'): return sides('shin', one)
    return {'chest': one}


if JOB == 'make':
    part, tmp = REST; bpy.ops.wm.read_factory_settings(use_empty=True); got = {}
    if part == 'head': import head; head.build()
    else: import clothes; clothes.everything(part)
    for ob in bpy.data.objects:
        me = ob.data; P = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T)
        C = np.empty(len(P)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', C); g = got.setdefault(kind(ob.name), dict(P=[], T=[], C=[], n=0, look=(ob['gloss'], ob['metal'])))
        g['P'].append(np.c_[P[:, 0], P[:, 2], -P[:, 1]]); g['T'].append(T.reshape(-1, 3)+g['n']); g['C'].append(C.reshape(-1, 4)[:, :3]); g['n'] += len(P)
    np.savez(f'{tmp}/{part}.npz', **{f'{k}|{q}': np.concatenate(v[q]) for k, v in got.items() for q in 'PTC'}, **{f'{k}|look': v['look'] for k, v in got.items()}); bpy.ops.wm.save_as_mainfile(filepath=f'{tmp}/{part}.blend', compress=True); print('made', part, len(got))
if JOB == 'join':
    tmp, out = REST; bpy.ops.wm.read_factory_settings(use_empty=True)
    for part in PARTS:
        with bpy.data.libraries.load(f'{tmp}/{part}.blend') as (a, b): b.objects = a.objects
        c = bpy.data.collections.new(part.capitalize()); bpy.context.scene.collection.children.link(c); [c.objects.link(o) for o in b.objects if o and o.type == 'MESH']
    for lib in list(bpy.data.libraries): bpy.data.libraries.remove(lib)
    bpy.ops.outliner.orphans_purge(do_recursive=True); bpy.data.libraries.write(out, {bpy.context.scene}, path_remap='NONE', compress=True)    # no folder names in it
if JOB == 'bake':
    from bake import Piece, bake
    tmp, out = REST; pieces = []
    for part in PARTS:
        z = np.load(f'{tmp}/{part}.npz')
        for k in sorted({n.split('|')[0] for n in z.files}):
            if k not in SPARE: raise SystemExit(k)
            keep, detail = SPARE[k]; gloss, metal = z[k+'|look']; pieces.append(Piece(k, z[k+'|P'], z[k+'|T'], z[k+'|C'], keep, metal=float(metal), gloss=float(gloss), part='body', detail=detail))
    assert {p.name for p in pieces} == set(SPARE), set(SPARE)-{p.name for p in pieces}
    bake('rf035b', pieces, out, CROWD, size=1536, skin=hang, reach=.006)
