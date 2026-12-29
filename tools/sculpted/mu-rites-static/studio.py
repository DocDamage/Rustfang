import bpy
"""Render the fitted Static sculpt under neutral studio lights."""
from mathutils import Vector
from mesh import material

def studio(scene, OUT):

    bpy.context.preferences.filepaths.save_version = 0
    world = bpy.data.worlds.new('Neutral studio fill')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (.44, .43, .47, 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = .63
    scene.world = world


    def aim(obj, target):
        obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


    for name, loc, power, width, color in [
        ('Key softbox', (-2.2,-3.2,3.1), 175, 2.3, (1,.91,.87)),
        ('Fill softbox', (2,-2.5,1.8), 115, 2.2, (.82,.89,1)),
        ('Rim softbox', (1.5,1.6,2.9), 185, 1.65, (1,.94,.91)),
        ('Back fill', (-1.8,2.2,2.1), 75, 1.6, (.86,.89,1)),
    ]:
        bpy.ops.object.light_add(type='AREA', location=loc)
        ob = bpy.context.object
        ob.name = name
        ob.data.energy, ob.data.size, ob.data.color = power, width, color
        aim(ob, (0,0,1.0))

    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-.002))
    floor = bpy.context.object
    floor.name = 'Matte sweep'
    floor.data.materials.append(material('Gray studio sweep', 'a7a4ac', .92))
    bpy.ops.object.camera_add(location=(0,-5,.86))
    camera = scene.camera = bpy.context.object
    camera.name = 'Static turntable camera'
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 1.88
    aim(camera, (0,0,.86))
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 5
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = 512
    scene.render.resolution_y = 1024
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.render.filepath = str(OUT / 'front.png')
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'MU-RITES-STATIC.blend'))

    for name, loc, height in [('front',(0,-5),.87), ('side',(5,0),.87), ('reverse',(-5,0),.87),
                              ('back',(0,5),.87), ('portrait',(.36,-5),1.55)]:
        camera.location = (*loc, height)
        aim(camera, (0,0,height))
        if name == 'portrait':
            camera.data.ortho_scale = .44
            scene.render.resolution_x = 640
            scene.render.resolution_y = 760
        scene.render.filepath = str(OUT / (name+'.png'))
        bpy.ops.render.render(write_still=True)
