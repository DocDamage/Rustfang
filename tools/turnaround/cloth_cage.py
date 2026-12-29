"""Temporary cloth cage for the Hellblock jacket. The source .blend stays untouched."""
import bpy


def hood():
    scene = bpy.context.scene
    scene.render.fps = 30
    scene.render.fps_base = 1
    scene.frame_set(1)
    cols, rows = 13, 9
    points, faces = [], []
    for j in range(rows):
        t = j/(rows - 1)
        for i in range(cols):
            at = len(points)
            x = (i/(cols - 1) - .5)*.72
            points.append((x, .15 - .75*x*x, 1.815 - .34*t))
            if i and j:
                faces.append((at-cols-1, at-cols, at, at-1))
    mesh = bpy.data.meshes.new('Hood control surface')
    mesh.from_pydata(points, [], faces)
    mesh.update()
    cage = bpy.data.objects.new('Hood cloth', mesh)
    scene.collection.objects.link(cage)
    pins = cage.vertex_groups.new(name='Collar and shoulder seams')
    pins.add([i for i in range(len(points)) if i < cols or i % cols in (0, cols-1)], 1., 'REPLACE')
    cloth = cage.modifiers.new('Cloth', 'CLOTH')
    cloth.settings.vertex_group_mass = pins.name
    cloth.settings.quality = 9
    cloth.settings.mass = .21
    cloth.settings.air_damping = 3.
    cloth.settings.bending_stiffness = 1.
    cloth.collision_settings.use_collision = False
    scene.frame_set(1)
    for o in [o for o in scene.objects if o.name.startswith('hood') and o.get('section') == 'body']:
        mod = o.modifiers.new('Hood inertia', 'SURFACE_DEFORM')
        mod.target = cage
        bpy.context.view_layer.update()
        with bpy.context.temp_override(object=o, active_object=o):
            bpy.ops.object.surfacedeform_bind(modifier=mod.name)
        if not mod.is_bound:
            raise RuntimeError(o.name)
        o['rf_motion'] = 'impact'

    # Two frames of acceleration perpendicular to the cloth, then a damped return.
    for frame, kick in [(1, 0.), (2, 17.), (3, 0.), (4, -11.), (6, 0.), (21, 0.)]:
        scene.gravity = (0., kick, -4.)
        scene.keyframe_insert(data_path='gravity', frame=frame)
    scene.frame_set(1)
