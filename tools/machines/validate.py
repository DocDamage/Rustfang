"""Reopen every saved Blender file and verify native matrix endpoints, weights and mesh data."""
import bpy,json,sys,math
from pathlib import Path
from mathutils import Matrix
import numpy as np
root=Path(__file__).resolve().parents[2]
args=sys.argv[sys.argv.index('--')+1:];source=Path(args[0]);report=Path(args[1]);keys=args[2:]
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));CI=C.inverted()
rows=[]
for key in keys:
    bpy.ops.wm.open_mainfile(filepath=str(root/'art/machines'/f'{key}.blend'))
    data=json.loads((source/(key+'.json')).read_text());scene=bpy.context.scene
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    assert scene['authoring_version'].startswith('5.3.')
    assert len(arm.pose.bones)==len(data['parts'])
    meshes=[o for o in scene.objects if o.type=='MESH']
    for obj in meshes:
        assert len(obj.data.polygons)>0 and len(obj.vertex_groups)==1 and len(obj.modifiers)==1
        assert obj.modifiers[0].object==arm
        assert all(math.isfinite(x) for v in obj.data.vertices for x in v.co)
        assert all(v.groups and abs(v.groups[0].weight-1)<1e-6 for v in obj.data.vertices)
    # Matrix equality is checked against the exported native placer, not against an invented Blender animation.
    errors=[]
    for f in (1,13,25,37,49,62,75,99,123,148,160):
        scene.frame_set(f);entry=next(x for x in data['frames'] if x['frame']==f)
        for part,mat in zip(data['parts'],entry['mats']):
            intended=C@Matrix(np.asarray(mat).reshape(4,4,order='F').tolist())@CI
            got=arm.pose.bones[part['name']].matrix
            errors.append(max(abs(got[i][j]-intended[i][j]) for i in range(4) for j in range(4)))
    assert max(errors)<.002,(key,max(errors))
    rows.append({'key':key,'bones':len(arm.pose.bones),'meshes':len(meshes),'triangles':sum(len(o.data.polygons) for o in meshes),'endpoint_max_error':max(errors)})
    print('PASS Blender rig, rigid weights, native matrices',key,rows[-1],flush=True)
    report.write_text(json.dumps(rows,indent=2))
