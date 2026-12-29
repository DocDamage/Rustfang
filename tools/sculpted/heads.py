"""Builds a shelf of sculpted heads to start people from, out of MakeHuman's CC0 shapes and Blender's CC0 human base
meshes:  blender -b --factory-startup -P heads.py -- MAKEHUMAN_DATA BASE_MESHES.blend OUT.blend
Each is a head and neck, crown at the origin, facing -Y, with its eyeballs as a second object."""
import bpy, sys
from pathlib import Path
import numpy as np

# name: (ancestry shares african, asian, caucasian), woman or man, how old 0 to 1, weight, muscle, features
CAST = {
    'Woman 1': ((.75, 0, .25), 'female', 0, 0, 0, {'mouth/mouth-lowerlip-volume-incr': .4, 'cheek/*-cheek-bones-incr': .5}),
    'Woman 2': ((0, 0, 1), 'female', 0, 0, 0, {'head/head-oval': .6}),
    'Woman 3': ((0, 1, 0), 'female', 0, 0, 0, {'head/head-round': .4}),
    'Woman 4': ((.35, .15, .5), 'female', .30, .7, 0, {'head/head-round': .5}),
    'Woman 5': ((0, .1, .9), 'female', .95, 0, 0, {}),
    'Woman 6': ((.9, 0, .1), 'female', .80, .4, 0, {}),
    'Man 1': ((1, 0, 0), 'male', .15, 0, .4, {'head/head-rectangular': .4}),
    'Man 2': ((0, 0, 1), 'male', .25, 0, .8, {'head/head-square': .7, 'chin/chin-width-incr': .5}),
    'Man 3': ((0, 1, 0), 'male', .20, 0, 0, {'head/head-oval': .4}),
    'Man 4': ((.3, .2, .5), 'male', .45, .9, 0, {'head/head-round': .6}),
    'Man 5': ((0, 0, 1), 'male', 1., -.4, 0, {'nose/nose-scale-vert-incr': .4}),
    'Man 6': ((.8, 0, .2), 'male', .90, .2, 0, {}),
}


TRY = {                                                    # mixes towards one drawing, made with a fourth argument
    'Try 1': ((.6, .1, .3), 'female', 0, 0, 0, {'eyes/*-eye-scale-incr': .5, 'mouth/mouth-lowerlip-volume-incr': .4, 'cheek/*-cheek-bones-incr': .5}),
    'Try 2': ((.5, .2, .3), 'female', 0, 0, 0, {'eyes/*-eye-scale-incr': .6, 'eyes/*-eye-corner2-up': .5, 'nose/nose-scale-horiz-decr': .3, 'mouth/mouth-scale-vert-incr': .4, 'cheek/*-cheek-bones-incr': .6, 'head/head-oval': .3}),
    'Try 3': ((.7, 0, .3), 'female', 0, 0, .3, {'eyes/*-eye-scale-incr': .5, 'eyes/*-eye-corner2-up': .5, 'nose/nose-width3-decr': .4, 'mouth/mouth-scale-vert-incr': .5, 'cheek/*-cheek-bones-incr': .8, 'chin/chin-triangle': .3}),
    'Try 4': ((.45, .1, .45), 'female', 0, -.2, 0, {'eyes/*-eye-scale-incr': .7, 'eyes/*-eye-corner2-up': .4, 'nose/nose-volume-decr': .3, 'mouth/mouth-upperlip-volume-incr': .5, 'mouth/mouth-lowerlip-volume-incr': .6, 'cheek/*-cheek-bones-incr': .5}),
    'Try 5': ((.8, .1, .1), 'female', 0, .1, 0, {'eyes/*-eye-scale-incr': .7, 'eyes/*-eye-corner2-up': .6, 'nose/nose-scale-horiz-decr': .5, 'nose/nose-volume-decr': .3, 'mouth/mouth-scale-horiz-decr': .2, 'cheek/*-cheek-bones-incr': .6, 'head/head-oval': .4}),
}


def target(data, name):
    f = Path(data)/'targets'/f'{name}.target'
    if not f.exists(): print('no shape', name); return np.zeros(0, int), np.zeros((0, 3))
    A = np.array([r.split()[:4] for r in f.read_text().splitlines() if r.strip() and r[0] != '#'], float).reshape(-1, 4); return A[:, 0].astype(int), A[:, 1:]


def obj(path):
    V, F, G, g = [], [], [], ''
    for r in open(path):
        if r.startswith('v '): V.append([float(k) for k in r.split()[1:4]])
        elif r.startswith('g '): g = r.split()[1]
        elif r.startswith('f '): F.append([int(k.split('/')[0])-1 for k in r.split()[1:]]); G.append(g)
    return np.array(V), F, np.array(G)


def shape(data, V, who):
    share, sex, old, fat, mus, extra = who; P = V.copy(); ages = (('young', 1-old), ('old', old))
    def add(name, w):
        if w: i, d = target(data, name); P[i] += d*w
    for age, w in ages:
        for race, s in zip(('african', 'asian', 'caucasian'), share): add(f'macrodetails/{race}-{sex}-{age}', w*s)
        for m, mw in (('averagemuscle', 1-abs(mus)), ('maxmuscle' if mus > 0 else 'minmuscle', abs(mus))):
            for k, kw in (('averageweight', 1-abs(fat)), ('maxweight' if fat > 0 else 'minweight', abs(fat))): add(f'macrodetails/universal-{sex}-{age}-{m}-{k}', w*mw*kw)
    for k, w in extra.items(): [add(k.replace('*', side), w) for side in (('l', 'r') if '*' in k else ('',))]      # * is both sides
    return P


def mesh(name, P, faces, smooth=0):
    used = np.unique(np.concatenate([np.array(f) for f in faces])); back = np.full(len(P), -1); back[used] = np.arange(len(used)); me = bpy.data.meshes.new(name)
    me.from_pydata(P[used].tolist(), [], [[int(back[i]) for i in f] for f in faces]); me.validate(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); [setattr(p, 'use_smooth', True) for p in me.polygons]
    if smooth: m = ob.modifiers.new('Smooth', 'SUBSURF'); m.levels = m.render_levels = smooth
    return ob


def settle(P, *more):
    """Metres, upright, facing -Y."""
    return [np.c_[Q[:, 0], -Q[:, 2], Q[:, 1]]*.1 for Q in (P, *more)]


def save(out):
    """Only the scene: a whole Blender file would also hold the folders of whoever made it."""
    bpy.data.libraries.write(str(out), {bpy.context.scene}, path_remap='NONE', compress=True)


def main(data, base, out, only=''):
    if only: CAST.clear(); CAST.update(TRY)
    bpy.ops.wm.open_mainfile(filepath=base, use_scripts=False); real = {'Woman 0': 'GEO-body_female_realistic', 'Man 0': 'GEO-body_male_realistic'}; got = {}
    for n, o in real.items():
        body = bpy.data.objects[o]
        for m in body.modifiers: m.levels = m.render_levels = 2
    s = bpy.data.scenes.new('Make'); bpy.context.window.scene = s; todo = [o for o in bpy.data.objects if any(o.name.startswith(k) for k in real.values())]
    [s.collection.objects.link(o) for o in todo]; s.view_layers[0].update(); dg = bpy.context.evaluated_depsgraph_get()
    for o in todo: e = o.evaluated_get(dg); me = e.to_mesh(); v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)@np.array(o.matrix_world)[:3, :3].T+np.array(o.matrix_world)[:3, 3]; got[o.name] = v, [list(p.vertices) for p in me.polygons]; e.to_mesh_clear()
    bpy.ops.wm.read_factory_settings(use_empty=True); heads = {}
    for n, o in real.items():
        v, f = got[o]; low = v[:, 2].max()-.29; f = [q for q in f if v[q, 2].min() > low]; eyes = [got[k] for k in got if k.startswith(o+'.eye')]; E = np.concatenate([e[0] for e in eyes]); k = len(eyes[0][0]); heads[n] = v, f, E, eyes[0][1]+[[i+k for i in q] for q in eyes[1][1]], 0
    V, F, G = obj(Path(data)/'3dobjs'/'base.obj'); skin = [f for f, g in zip(F, G) if g == 'body']; balls = [f for f, g in zip(F, G) if g in ('helper-l-eye', 'helper-r-eye')]
    for n, who in CAST.items():
        P, = settle(shape(data, V, who)); top = P[np.unique(np.concatenate([np.array(f) for f in skin]))][:, 2].max(); heads[n] = P, [f for f in skin if P[f, 2].min() > top-.29], P, balls, 2
    for i, (n, (v, f, E, ef, lv)) in enumerate(sorted(heads.items())):
        used = np.unique(np.concatenate([np.array(q) for q in f])); top = v[used, 2].max(); ev = E[np.unique(np.concatenate([np.array(q) for q in ef]))]; mid = np.array([ev[:, 0].mean(), ev[:, 1].mean(), top]); a, b = mesh(n, v-mid, f, lv), mesh(n+' eyes', E-mid, ef, 1 if lv else 0); b.parent = a; a.location = (i*.32, 0, 0); print('head', n, len(used))
    save(out)


if __name__ == '__main__': main(*sys.argv[sys.argv.index('--')+1:])
