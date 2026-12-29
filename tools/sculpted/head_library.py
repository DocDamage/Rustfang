"""Append a single CC0 head from art/heads/heads.blend for a sculpt in Blender 5.3.

    points, triangles, eyes = load('Woman 3')

The mesh is evaluated with its subdivision modifiers and includes the neck and
tops of the shoulders. The eyeballs are separate. Arrays use game coordinates
in metres (+Y up, +Z forward), with the crown near Y=0 and the eyes centred
around X=Z=0. Shelf placement is deliberately omitted.
"""
from pathlib import Path

import bpy
import numpy as np


LIBRARY = Path(__file__).resolve().parents[2] / 'art/heads/heads.blend'


def _geometry(obj, depsgraph):
    evaluated = obj.evaluated_get(depsgraph)
    mesh = evaluated.to_mesh()
    try:
        points = np.empty(len(mesh.vertices)*3, 'f4')
        mesh.vertices.foreach_get('co', points)
        points = points.reshape(-1, 3)[:, [0, 2, 1]]
        points[:, 2] *= -1
        mesh.calc_loop_triangles()
        indices = np.empty(len(mesh.loop_triangles)*3, 'i4')
        mesh.loop_triangles.foreach_get('vertices', indices)
        return points, indices.reshape(-1, 3)
    finally:
        evaluated.to_mesh_clear()


def _sphere(points):
    # Fit all the surface samples, including the less spherical MakeHuman eyes.
    p = points.astype(float)
    fit, _, rank, _ = np.linalg.lstsq(np.c_[2*p, np.ones(len(p))], (p*p).sum(1), rcond=None)
    if rank < 4:
        raise ValueError('Incomplete eyeball in head library')
    centre = fit[:3]
    return [*centre, np.sqrt(fit[3] + centre @ centre)]


def load(name):
    """Load 'Man 0' through 'Man 6' or 'Woman 0' through 'Woman 6'.

    Return (N×3 skin points, M×3 triangle indices, 2×4 eyes). Each eye is
    [x, y, z, radius] ordered by increasing X. Each call returns fresh arrays.
    Existing scene objects are preserved.
    """
    with bpy.data.libraries.load(str(LIBRARY)) as (source, dest):
        pair = [name, name + ' eyes']
        if not all(key in source.objects for key in pair):
            raise ValueError(f'Unknown head {name!r} in {LIBRARY.name}')
        dest.objects = pair
    skin, eyeballs = dest.objects
    meshes = [skin.data, eyeballs.data]
    try:
        for obj in (skin, eyeballs):
            bpy.context.scene.collection.objects.link(obj)
        depsgraph = bpy.context.evaluated_depsgraph_get()
        points, triangles = _geometry(skin, depsgraph)
        eyes, _ = _geometry(eyeballs, depsgraph)
        centres = [_sphere(eyes[eyes[:, 0] * side > 0]) for side in (-1, 1)]
        return points, triangles, np.array(centres)
    finally:
        for obj in (eyeballs, skin):
            bpy.data.objects.remove(obj, do_unlink=True)
        for mesh in meshes:
            if mesh.users == 0:
                bpy.data.meshes.remove(mesh)
