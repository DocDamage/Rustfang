from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
from mathutils import Vector
import importlib
out=Path('art/pedestrians/RF117A/realism').resolve()
ref.use_fake_user=True
for mod in ['portrait','hair','forelock','hands','shoes','dress','bag']:
    if '--test' in sys.argv and mod in ['hands','bag','shoes','dress']:continue
    if Path(__file__).with_name(mod+'.py').exists():
        group('117A | '+mod.title())
        importlib.import_module(mod).build()
print('Vertices',sum(len(o.data.vertices) for o in scene.objects if o.type=='MESH'))
try:
    sys.path.insert(0,str(Path.home()/'AppData/Roaming/Blender Foundation/Blender/4.5/scripts/addons'))
    from blender_mcp import BlenderMCPServer
    import json
    print(str(BlenderMCPServer()._process_command(json.dumps(dict(type='get_scene_info',id='rf117a'))))[:320])
except Exception as err: print(err)
sc=scene
sc.world=bpy.data.worlds.new('Studio')
sc.world.use_nodes=True
bg=sc.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.59,.49,.43,1)
bg.inputs[1].default_value=.51
sc.view_settings.view_transform='Standard'
sc.render.engine='CYCLES'
sc.cycles.samples=7
sc.cycles.use_denoising=True
sc.cycles.max_bounces=3
for pos,e in [((-3,-5,5),2.65),((4,-4,2),.75),((2,4,4),2.2)]:
    bpy.ops.object.light_add(type='SUN',location=pos)
    l=bpy.context.object;l.data.energy=e;l.data.angle=.42
    l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.0003))
floor=bpy.context.object
floor.name='Studio floor'
floor.data.materials.append(material('Sandstone','AC9A90',.9))
bpy.ops.object.camera_add()
cam=sc.camera=bpy.context.object
cam.data.type='ORTHO'
def snap(name,d,width=430,height=910,y=455,m=1):
    target=Vector((0,0,(898-y)*.002))
    cam.location=target+Vector(d)*7+Vector((0,0,0 if y<300 else .17))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=max(width,height)*.002
    sc.render.resolution_x=width*m;sc.render.resolution_y=height*m
    sc.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
front=(0,-1,0)
if '--study' in sys.argv:
    snap('study',front,220,320,171,3)
    snap('angle',(-.75,-1,0),240,230,223,3)
    snap('side',(-1,0,0),240,230,223,3)
elif '--test' in sys.argv:
    snap('test',front,160,160,100,5)
    snap('draft',front,80,52,86,10)
else:
    quick='--quick' in sys.argv
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
    snap('front',front,m=1 if quick else 2)
    if not quick:
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF117A.blend'),compress=True)
    snap('profile',(-1,0,0))
    if not quick:
        snap('reverse',(1,0,0))
        snap('back',(0,1,0))
        sc.cycles.samples=14
        snap('upper',front,244,340,176,3)
        sc.cycles.samples=25
        snap('portrait',front,164,180,103,6)
        snap('eyes',front,78,38,86,12)
        sc.cycles.samples=12
        snap('detail',front,240,240,130,4)
        snap('turn',(-.6,-1,0),300,350,175,3)
        sc.cycles.samples=6
        clay=material('Stone','B69D89',.64)
        for o in scene.objects:
            if o.type in ('MESH','CURVES'):o.data.materials[0]=clay
        snap('clay',(-.6,-1,0),300,350,175,3)
        snap('form',front)








