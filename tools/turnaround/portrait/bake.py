"""Add the calibrated portrait to the rig that make.py just built from the full-body turnaround."""
import json
from pathlib import Path

import bpy
import numpy as np

from .sal import head, fit_head
from .pigment import face, pinna, source
from .groom import dentition, enamel
from studio import mesh_of, Texels


def apply_portrait():
    root = Path(__file__).resolve().parents[3]
    scene = bpy.context.scene
    meta = json.loads(scene['meta'])
    driver = meta['driver']
    cast = ('hellblock', 'sawtooth', 'pallbearer', 'gallows',
            'guttermaw', 'greasetrap', 'skidrift', 'tombhaul', 'skyreaver', 'blacktop', 'warbringer', 'machwraith',
            'railreaper', 'earthmover')
    assert driver in cast and not meta.get('portrait')
    marauder = scene['driver'] == 'hellblock-alt'
    rig = bpy.data.objects['Driver']

    # The original 2048 square occupies the top two thirds. Append a dedicated face strip.
    atlas = np.ones((3072, 2048, 4), 'f')
    previous = next(i for i in bpy.data.images if i.name.endswith(' paint'))
    assert tuple(previous.size) == (2048, 2048)
    previous.pixels.foreach_get(atlas[1024:].ravel())
    body = next(o for o in bpy.data.objects if o.get('section') == 'body')
    material = body.data.materials[0]
    sizes = {'guttermaw': (1448, 1086), 'tombhaul': (1312, 1199), 'machwraith': (1199, 1312),
             'earthmover': (1312, 1199)}
    size = sizes.get(driver, (1536, 1024))
    sample = source(root/'art/drivers'/f'{driver}-reference.png', size)

    def uv(obj, start):
        uv = obj.data.uv_layers[0].data
        coords = np.empty((len(uv), 2), 'f')
        uv.foreach_get('uv', coords.ravel())
        coords[:, 1] = start+coords[:, 1]*(2/3)
        uv.foreach_set('uv', coords.ravel())

    for obj in list(bpy.data.objects):
        if driver == 'hellblock' and obj.get('section') == 'face':
            bpy.data.objects.remove(obj, do_unlink=True)
        elif obj.get('section') in ('face', 'body'):
            uv(obj, 1/3)

    pivot = rig.data.bones['face'].head_local
    centre = np.array([pivot.x, pivot.z, -pivot.y], 'f')

    def add(grid, rect, paint):
        if driver == 'skidrift':
            from .switchface import HEAD_DROP
            grid.P[...,1]-=HEAD_DROP
        if driver == 'hellblock':
            fit_head(grid, centre)
        x, y, w, h = rect
        texels = Texels(grid, w, h)
        pixels = paint(sample, texels)
        assert np.isfinite(pixels).all()
        atlas[1024-y-h-4:1024-y+4, x-4:x+w+4, :3] = np.pad(pixels[::-1], ((4, 4), (4, 4), (0, 0)), 'edge')
        grid.rect = x, y+1024, w, h
        obj = mesh_of(grid, material, rig)
        uv(obj, 0)

    if driver == 'railreaper':
        from .delay_face import portrait
        portrait(add)
    elif driver == 'earthmover':
        from .grade_face import portrait
        portrait(add, scene['driver'].endswith('-alt'))
    elif driver == 'warbringer':
        from .barra_face import portrait
        portrait(add)
    elif driver == 'machwraith':
        from .jet_face import portrait
        portrait(add, scene['driver'].endswith('-alt'))
    elif driver == 'blacktop':
        from .lacquer_face import portrait
        portrait(add, scene['driver'].endswith('-alt'))
    elif driver == 'skyreaver':
        from .kite_head import portrait
        portrait(add, scene['driver'].endswith('-alt'))
    elif driver == 'tombhaul':
        from .crypt_face import portrait
        portrait(add, scene['driver'].endswith('-alt'))
    elif driver == 'skidrift':
        from .switchface import portrait
        from .switchmouth import eyes
        portrait(add)
        eyes(add)
    elif driver == 'guttermaw':
        from .muck_face import portrait
        portrait(add, scene['driver'].endswith('-alt'))
    elif driver == 'greasetrap':
        from .gristle import portrait
        portrait(add)
    elif driver == 'gallows':
        from .hitch import portrait
        portrait(add)
    elif driver == 'pallbearer':
        from .wake_face import portrait
        portrait(add)
    elif driver == 'sawtooth':
        if scene['driver'] == 'sawtooth-alt':
            from .reef_face import portrait
        else:
            from .gnash import portrait
        portrait(add)
    else:
        model, pigment = head, face
        if marauder:
            from .scowl import boxer, weather
            model, pigment = boxer, weather
        add(model(), (6, 6, 1696, 1010), pigment)
        for i, side in enumerate((-1, 1)):
            add(pinna(side), (1716, 6+i*313, 314, 298), lambda ref, t: ref(t.get('u'), t.get('h')))
        for i, grid in enumerate(dentition()):
            add(grid, (1716+(i%8)*41, 641+(i//8)*94, 31, 84), enamel)
    meta['portrait'] = True
    scene['meta'] = json.dumps(meta)
    previous.name = 'First pass'
    paint_name = {'hellblock': 'Sal', 'sawtooth': 'Vivi', 'pallbearer': 'Silas',
                  'gallows': 'Hank', 'guttermaw': 'Muck', 'greasetrap': 'Gino',
                  'skidrift': 'Nell', 'tombhaul': 'Bubba', 'skyreaver': 'Kite', 'blacktop': 'Leon',
                  'warbringer': 'Ida',
                  'machwraith': 'Jet', 'railreaper': 'Della', 'earthmover': 'Gus'}[driver]
    img = bpy.data.images.new(paint_name+' paint', 2048, 3072, alpha=False)
    img.pixels.foreach_set(atlas.ravel())
    img.update()
    img.pack()
    for node in material.node_tree.nodes:
        if node.type == 'TEX_IMAGE':
            node.image = img
    bpy.data.images.remove(previous)
    bpy.context.view_layer.update()
