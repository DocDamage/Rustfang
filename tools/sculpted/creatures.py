"""Blender 5.3. Extract reusable, untextured heads from the CC0 models listed in art/heads/CREATURES.md."""
from pathlib import Path
import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
REVIEW = HERE/'review'
SOURCES = ['Big/Orc', 'Big/Demon', 'Flying/Ghost', 'Flying/Ghost_Skull',
           'Flying/Goleling_Evolved', 'Flying/Armabee_Evolved', 'Flying/Dragon_Evolved', 'Flying/Squidle']


def extract(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path), import_pack_images=False)
    obj = max((o for o in bpy.context.scene.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    mesh = obj.data
    mesh.calc_loop_triangles()
    P = np.array([list(obj.matrix_world@v.co) for v in mesh.vertices])
    T = np.array([t.vertices[:] for t in mesh.loop_triangles])
    if path.stem == 'Mole':
        # Forward of the shoulders and above the two digging paws.
        T = T[((P[:, 1] < -.43) & (P[:, 2] > -.03))[T].all(1)]
    elif obj.vertex_groups:
        ids = [g.index for g in obj.vertex_groups if g.name.lower().startswith(('head', 'face', 'jaw', 'snout', 'beak'))]
        mask = np.array([any(g.group in ids and g.weight > .25 for g in v.groups) for v in mesh.vertices])
        T = T[mask[T].any(1)]
        if not len(T):
            raise ValueError(f'{path.stem}: specify the head joint')
    used, idx = np.unique(T, return_inverse=True)
    P = P[used]
    P -= (P.max(0)+P.min(0))/2
    P *= .22/np.ptp(P[:, 2])
    return P, idx.reshape(-1, 3)


def main():
    paths = [REVIEW/'animals'/f'{k}.glb' for k in ('Frog', 'Husky', 'Pig', 'Pigeon', 'Shark', 'Wolf', 'Rat', 'Panda')] + [REVIEW/'monsters'/f'{k}.gltf' for k in SOURCES]
    paths += [REVIEW/'masks'/f'{k}.glb' for k in ('skull', 'plague-doctor-mask')]
    paths.append(REVIEW/'animals/Mole.glb')
    models = {f.stem: extract(f) for f in paths}
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i, (key, (points, triangles)) in enumerate(models.items()):
        me = bpy.data.meshes.new(key)
        me.from_pydata(points.tolist(), [], triangles.tolist())
        me.validate()
        me.update()
        obj = bpy.data.objects.new(key, me)
        bpy.context.scene.collection.objects.link(obj)
        obj.location = (i%5*.50, 0, -(i//5)*.32)
        print(key, len(triangles), 'triangles')
    bpy.context.preferences.filepaths.save_version = 0
    out = HERE.parents[1]/'art/heads/creatures.blend'
    tmp = out.with_suffix('.new.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(tmp), compress=True)
    tmp.replace(out)


if __name__ == '__main__':
    main()

