"""Exercise evaluated meshes inside Blender in addition to testing the exported game assets."""
import bpy
import numpy as np
from pathlib import Path

def evaluated(obj):
    bpy.context.view_layer.update()
    mesh=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    coords=np.empty(3*len(mesh.vertices),'f')
    mesh.vertices.foreach_get('co',coords)
    assert np.isfinite(coords).all()
    return coords.reshape(-1,3)

files=sorted(Path('art/drivers').glob('*.blend'))
assert len(files)==50
for f in files:
    bpy.ops.wm.open_mainfile(filepath=str(f.absolute()),load_ui=False)
    arm=bpy.data.objects['Driver']
    assert len(arm.pose.bones)==32 and arm.type=='ARMATURE'
    for o in bpy.data.objects:
        if o.type!='MESH':continue
        assert o.modifiers[-1].object==arm and o.modifiers[-1].type=='ARMATURE'
        assert all(abs(sum(g.weight for g in v.groups)-1)<.01 for v in o.data.vertices)
    for name,bone in [('arm0 foundation','hand0'),('leg1 foundation','shin1'),
                      ('hips detail','cloth1'),('chest foundation','spine')]:
        obj=bpy.data.objects[name]
        before=evaluated(obj)
        b=arm.pose.bones[bone]
        b.rotation_mode='XYZ'
        b.rotation_euler.x=.85
        change=np.linalg.norm(evaluated(obj)-before,axis=1)
        assert change.max()>.001,(f,name,bone,change.max())
        b.rotation_euler.x=0
    face=bpy.data.objects['face detail']
    basis=evaluated(face)
    for key in ['Blink','Look','Focus','Surprise','Shout']:
        k=face.data.shape_keys.key_blocks[key]
        k.value=1
        diff=np.linalg.norm(evaluated(face)-basis,axis=1)
        assert diff.max()>.0005,(f,key,diff.max())
        k.value=0
    print('PASS',f.stem,flush=True)
