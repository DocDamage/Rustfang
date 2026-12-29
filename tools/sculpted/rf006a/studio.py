from mathutils import Vector
bpy.context.preferences.filepaths.save_version=0
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.856,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.856));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.807;aim(cam,.856)
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF006A.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.411
    z=1.558 if name=='portrait' else .856
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)












