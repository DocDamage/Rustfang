"""Builds a shelf of whole bodies to dress, from the same CC0 downloads as heads.py:
blender -b --factory-startup -P bodies.py -- MAKEHUMAN_DATA BASE_MESHES.blend OUT.blend
Metres, standing on the ground, facing -Y. Clothes are modelled over them; nobody is shown in the game without."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import numpy as np
from heads import mesh, obj, save, settle, shape

# name: (ancestry shares african, asian, caucasian), woman or man, how old, weight, muscle, features
CAST = {
    'Woman 1 slim': ((.3, .2, .5), 'female', 0, -1.3, 0, {}),
    'Woman 2 strong': ((.6, 0, .4), 'female', 0, 0, 1.8, {}),
    'Woman 3 heavy': ((.3, 0, .7), 'female', 0, 2.8, 0, {}),
    'Woman 4 old': ((0, .3, .7), 'female', .95, .2, -.4, {}),
    'Man 1 slim': ((.3, .3, .4), 'male', 0, -1.3, 0, {}),
    'Man 2 strong': ((.5, 0, .5), 'male', 0, 0, 1.9, {}),
    'Man 3 heavy': ((.2, .1, .7), 'male', 0, 3, 0, {}),
    'Man 4 old': ((0, .2, .8), 'male', 1, -.1, -.5, {}),
}
REAL = {'Woman 0': 'GEO-body_female_realistic', 'Man 0': 'GEO-body_male_realistic'}


def main(data, base, out):
    bpy.ops.wm.open_mainfile(filepath=base, use_scripts=False); got = {}; s = bpy.data.scenes.new('Make'); bpy.context.window.scene = s
    for n, o in REAL.items():
        o = bpy.data.objects[o]; s.collection.objects.link(o)
        for m in o.modifiers: m.levels = m.render_levels = 2
        s.view_layers[0].update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); w = np.array(o.matrix_world); got[n] = v.reshape(-1, 3)@w[:3, :3].T+w[:3, 3], [list(p.vertices) for p in me.polygons], 0; e.to_mesh_clear()
    V, F, G = obj(Path(data)/'3dobjs'/'base.obj'); skin = [f for f, g in zip(F, G) if g == 'body']
    for n, who in CAST.items(): P, = settle(shape(data, V, who)); got[n] = P, skin, 1
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i, (n, (v, f, lv)) in enumerate(sorted(got.items())):
        q = v[np.unique(np.concatenate([np.array(k) for k in f]))]; o = mesh(n, v-[(q[:, 0].min()+q[:, 0].max())/2, 0, q[:, 2].min()], f, lv); o.location = (i*1.2, 0, 0); print('body', n, len(q), 'tall', round(np.ptp(q[:, 2]), 2))
    save(out)


if __name__ == '__main__': main(*sys.argv[sys.argv.index('--')+1:])
