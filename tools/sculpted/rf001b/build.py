"""Build and photograph the patrol officer from the project root."""
from pathlib import Path
import sys,bpy,math
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
import hands,boots,head,uniform
out=Path('art/pedestrians/RF001B/realism').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
for part in (hands,boots,uniform,head):
    previous=set(scene.objects)
    part.build()
    for ob in set(scene.objects)-previous:ob['part']=part.__name__
    if part==head:
        for ob in set(scene.objects)-previous:
            if ob.type=='MESH' and 'throat' not in ob.name:
                ob.scale=(1.12,1.08,1.10)
                ob.location.z=-.187
    print(part.__name__,len(scene.objects)-len(previous),flush=True)
world=bpy.data.worlds.new('Soft grey');world.use_nodes=True;scene.world=world
world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.31,.29,1)
def aim(o,z=.95):o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,size,col in [((-2,-3,3.4),175,2,(1,.87,.74)),((2,-2,2),85,2,(.72,.83,1)),((1,1,3),210,1.4,(1,.9,.8))]:
    bpy.ops.object.light_add(type='AREA',location=xyz);o=bpy.context.object
    o.data.energy=power;o.data.size=size;o.data.color=col;aim(o)
bpy.ops.object.camera_add(location=(0,-5,.93));cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.985;aim(cam,.93)
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100;scene.render.resolution_x=512;scene.render.resolution_y=1024
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF001B.blend'))
for name,x,y in [('front',0,-5),('side',5,0),('reverse',-5,0),('back',0,5),('portrait',1,-5)]:
    if name=='portrait':
        scene.render.resolution_x=720;scene.render.resolution_y=800;cam.data.ortho_scale=.42
    z=1.675 if name=='portrait' else .93
    cam.location=(x,y,z);aim(cam,z)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)

