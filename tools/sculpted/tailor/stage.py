"""Builds people from their sheets of instructions in cast/ and photographs them.
blender -b --factory-startup -P stage.py -- OUT rf001b [rf001c ...]     (QUICK=1.6 in the environment for a rough look)
Leaves OUT/<id>.npz (for the game), OUT/<id>.blend (not for a rough look), and OUT/<id>.png: whole from four sides and the head from three."""
import importlib
import math
import os
import sys
import time
import traceback
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE/'cast'), *[str(HERE.parent/p) for p in ('mechanic', 'patrol')], str(HERE.parent)]
import bpy
import numpy as np
from mathutils import Matrix, Vector


def find(who):
    for f in sorted((HERE/'cast').glob('*.py')):
        m = importlib.import_module(f.stem)
        if hasattr(m, who): return getattr(m, who)
    raise SystemExit(f'nobody has written {who} yet')


def pack(out, who, fig):
    got = {}
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH': continue
        me = ob.data; P = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', T); C = np.empty(len(P)*4, 'f4'); me.color_attributes['Col'].data.foreach_get('color', C)
        got[ob.name] = dict(P=np.c_[P[:, 0], P[:, 2], -P[:, 1]], T=T.reshape(-1, 3), C=C.reshape(-1, 4)[:, :3], look=(ob['gloss'], ob['metal'], ob['tris'], ob['detail']), hang=ob['hang'])
    np.savez_compressed(f'{out}/{who}.npz', **{f'{k}|{q}': v[q] for k, v in got.items() for q in v}, joints=np.array([fig.crotch, fig.belt, fig.S[2], fig.E[2], fig.arm[3][2], fig.N[2], fig.head[2], fig.T[0], fig.mid]))


def shoot(out, who):
    sc = bpy.context.scene; src = [o for o in sc.objects if o.type == 'MESH']; tall = max((o.matrix_world @ v.co).z for o in src for v in list(o.data.vertices)[::9]); gone = [o for o in src]
    for o in gone: o.hide_render = True
    def copy(at, yaw, k=1.):
        for o in src: q = bpy.data.objects.new('v', o.data); q.matrix_world = Matrix.Translation(at) @ Matrix.Scale(k, 4) @ Matrix.Rotation(-yaw, 4, 'Z'); sc.collection.objects.link(q)
    second = math.pi/2 if os.environ.get('SHEET_VIEWS') else -.62
    for j, y in enumerate((0, second, -math.pi/2, math.pi)): copy((j*.92, 0, 0), y)
    k = 2.35; low = (tall-.36)*k
    for j, y in enumerate((0, -.62, -math.pi/2, math.pi)): copy((3.62+(j % 2)*.98, 0, 1.0-low-(j//2)*.98+.08), y, k)
    # heads are cut out of whole bodies by a card in front of everything below them
    cam = bpy.data.objects.new('C', bpy.data.cameras.new('C')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.rotation_euler = (math.pi/2, 0, 0)
    for d, e, c in (((.55, .75, -.5), 3.4, (1, .95, .88)), ((-.9, .5, -.1), 1., (.75, .85, 1)), ((.1, -1, -.5), 2., (1, .95, .9))): l = bpy.data.lights.new('L', 'SUN'); l.energy = e; l.color = c; l.angle = .25; q = bpy.data.objects.new('L', l); q.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q)
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .32, .34, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9; sc.render.engine = 'BLENDER_EEVEE'; sc.view_settings.view_transform = 'Standard'
    copies = [o for o in sc.objects if o.name.startswith('v')]; n = len(src); body, heads = copies[:4*n], copies[4*n:]
    def take(name, show, at, scale, size): [setattr(o, 'hide_render', o not in show) for o in copies]; cam.location = at; cam.data.ortho_scale = scale; sc.render.resolution_x, sc.render.resolution_y = size; sc.render.filepath = f'{out}/{who}-{name}.png'; bpy.ops.render.render(write_still=True)
    take('body', set(body), (1.38, -8, .94), 3.75, (1200, 640))
    for j in range(4): take(f'head{j}', set(body[j*n:(j+1)*n]), (j*.92, -8, tall-.19), .46, (320, 320))


if __name__ == '__main__':
    out, *who = sys.argv[sys.argv.index('--')+1:]; Path(out).mkdir(parents=True, exist_ok=True); bad = 0
    for w in who:
        t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
        try: fig = find(w)(); pack(out, w, fig); t1 = time.time(); os.environ.get('QUICK') or bpy.data.libraries.write(f'{out}/{w}.blend', {bpy.context.scene}, path_remap='NONE', compress=True); shoot(out, w); print(f'DONE {w} built {t1-t:.0f}s photographed {time.time()-t1:.0f}s pieces {len(np.load(f"{out}/{w}.npz").files)//5}', flush=True)
        except Exception: bad += 1; print('FAILED', w); traceback.print_exc()
    sys.stdout.flush(); os._exit(1 if bad else 0)
