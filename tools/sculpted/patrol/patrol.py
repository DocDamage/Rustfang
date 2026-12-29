"""The patrol officer of sheet RF001A, modelled by hand: face.py, hair.py, body.py and lower.py hold every shape.
Point BLENDER_USER_RESOURCES at an empty folder first, or Blender tidies away files that the user's own add-ons need.
  blender -b --factory-startup -P patrol.py -- make head TMP        (and upper, and lower; they can run side by side)
  blender -b --factory-startup -P patrol.py -- join TMP SCULPT.blend
  blender -b --factory-startup -P patrol.py -- bake TMP OUT.rfs"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent)]
import bpy
import numpy as np
JOB, *REST = sys.argv[sys.argv.index('--')+1:]
PARTS = 'head', 'upper', 'lower'
CROWD = ['hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR']
# what goes together, its triangles in the game, and how large it lies on the sheet
SPARE = {'Head': (12000, 2.2), 'Eye': (700, 2.4), 'Lashes': (640, 1.6), 'Brows': (300, 1.8), 'Hair mass': (2000, .8), 'Locks': (16000, .85), 'Ringlets': (2400, .6), 'Earrings': (560, 1.2),
         'Shirt': (2200, 1.), 'Shoulder patches': (320, 1.5), 'Chest': (260, 1.), 'Collar': (560, 1.), 'Vest pouch': (560, 1.1), 'Vest': (1300, 1.), 'Webbing': (1300, 1.1), 'Strap buckles': (240, 1.), 'Arms': (3400, 1.2), 'Watch': (700, 1.8),
         'Badge': (460, 2.2), 'Name plate': (90, 2.2), 'Buckle bar': (40, 1.2), 'Buckle': (180, 1.3), 'Radio': (520, 1.4), 'Aerial': (60, 1.), 'Cord': (900, .8),
         'Trousers': (3400, 1.), 'Cargo pockets': (700, 1.), 'Belt pouch stud': (200, 1.), 'Belt pouch': (2100, 1.1), 'Belt': (360, 1.), 'Boots': (1700, 1.1), 'Eyelets': (420, .8), 'Soles': (700, .9), 'Laces': (1100, .8)}


def kind(name): return 'Belt pouch stud' if ' stud' in name else max((k for k in SPARE if name.startswith(k)), key=len)


def ramp(v, a, b): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)


def hang(p, Q):
    """Which bones pull on every point (metres, Y up)."""
    x, y = Q[:, 0], Q[:, 1]; a = np.abs(x); one = np.ones(len(Q)); left = (x > 0)*1.; k = p.name
    def sides(name, w): return {name+'L': w*left, name+'R': w*(1-left)}
    if k in ('Eye', 'Lashes', 'Brows', 'Hair mass', 'Locks', 'Ringlets', 'Earrings'): return {'head': one}
    if k == 'Head': h = ramp(y, 1.395, 1.475); return {'head': h, 'chest': 1-h}
    if k == 'Shoulder patches': return sides('arm', one)
    if k == 'Arms': f = ramp(y, 1.080, 1.010); r = ramp(a, .125, .195); return {**sides('arm', (1-f)*r), **sides('fore', f), 'chest': (1-f)*(1-r)}
    if k == 'Watch': return sides('fore', one)
    if k == 'Shirt': r = ramp(a, .125, .195)*(y > 1.1); c = ramp(y, .975, 1.075)*(1-r); return {**sides('arm', r), 'chest': c, 'hips': 1-r-c}
    if k in ('Belt', 'Belt pouch', 'Belt pouch stud', 'Buckle', 'Buckle bar'): return {'hips': one}
    if k in ('Trousers', 'Cargo pockets'):
        up, low = ramp(y, .765, .895), ramp(y, .520, .420); l = ramp(x, -.03, .03) if k == 'Trousers' else left; l = l*ramp(y, .70, .78)+left*(1-ramp(y, .70, .78)); t = (1-up)*(1-low)
        return {'hips': up, 'thighL': t*l, 'thighR': t*(1-l), **sides('shin', low)}
    if k in ('Boots', 'Eyelets', 'Soles', 'Laces'): return sides('shin', one)
    return {'chest': one}


if JOB == 'make':
    part, tmp = REST; bpy.ops.wm.read_factory_settings(use_empty=True); from lower import everything
    everything(1.25, part); got = {}
    from bold import bold
    for ob in bpy.data.objects:
        me = ob.data; P = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', P); P = bold(kind(ob.name), P.reshape(-1, 3)*[1000, -1000, 1000])*np.array([1, -1, 1], 'f4')/1000; me.vertices.foreach_set('co', P.ravel()); me.update(); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T)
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
    bake('rf001a', pieces, out, CROWD, size=1536, skin=hang, reach=.006)
