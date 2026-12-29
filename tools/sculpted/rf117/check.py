import bpy,numpy as np,json
from pathlib import Path
sc=bpy.context.scene
rig=next(x for x in sc.objects if x.type=='ARMATURE')
body=next(x for x in sc.objects if x.type=='MESH')
assert len(rig.data.bones)==45 and len(bpy.data.actions)==4
for j,side in enumerate('LR',43):
    assert body.vertex_groups[j].name=='foot'+side
    foot=rig.data.bones['foot'+side]
    assert foot.parent.name=='shin'+side and (foot.head_local-foot.parent.tail_local).length<1e-6
assert any(i.packed_file for i in bpy.data.images)
r={}
for a in bpy.data.actions:
    rig.animation_data.action=None
    for b in rig.pose.bones:b.matrix_basis.identity()
    rig.animation_data.action=a
    n=int(a.frame_range[1])
    mins=[];travel=0
    ankle=[[],[]]
    for i in range(1,n+1):
        sc.frame_set(i)
        ev=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
        p=np.empty((len(ev.data.vertices),3),'f')
        ev.data.vertices.foreach_get('co',p.ravel())
        assert np.isfinite(p).all()
        for j,side in enumerate('LR'):
            ankle[j].append(np.array(rig.pose.bones['foot'+side].rotation_quaternion))
        if i==1:initial=p.copy()
        mins.append(float(p[:,2].min()))
        travel=max(travel,float(abs(initial-p).max()))
    diff=float(abs(initial-p).max())
    r[a.name]=dict(frames=n-1,loopError=diff,lowest=min(mins),highestFloor=max(mins),maxMotion=travel)
    r[a.name]['ankleExcursion']=[float(2*np.arccos(np.clip(np.min(np.abs(np.array(q)@q[0])),0,1))) for q in ankle]
    print(a.name,r[a.name])
    assert diff<.001 and travel>.0001
    assert min(mins)>-.0001 and min(mins)<.0001
    if a.name!='Idle':
        assert min(r[a.name]['ankleExcursion'])>.04
Path('art/pedestrians/RF117A/game/animation-check.json').write_text(json.dumps(r,indent=2))
