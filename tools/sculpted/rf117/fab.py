"""RF117A supplementary walk. Run in a fresh background Blender session to
sample the local Fab animation. Only sagittal motion is written to walk.json.
"""
import json
import math
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix, Vector

SOURCE = Path(r'F:\dev\Scaleborn - Dragon Rider Game\new animations\Game_Animation_Sample_Animations_Retargeted_to_ue5_mannequin_Animations_only-259f8545\fbx\animations_extracted\Animations\Walk\M_Neutral_Walk_Loop_F.FBX')
OUTPUT = Path(__file__).resolve().parents[3]/'art/pedestrians/RF117A/game/walk.json'
SEGMENTS = {'thigh':('thigh','calf'), 'shin':('calf','foot'),
            'arm':('upperarm','lowerarm'), 'fore':('lowerarm','hand')}

def angle(delta):
    return math.atan2(-delta.y,-delta.z)

def sample():
    scene = bpy.context.scene
    scene.render.fps, scene.render.fps_base = 30, 1
    bpy.ops.import_scene.fbx(filepath=str(SOURCE))
    arm = next(o for o in bpy.context.selected_objects if o.type == 'ARMATURE')
    assert tuple(arm.animation_data.action.frame_range)==(1.,122.)
    channels = {name+side:[] for side in 'LR' for name in SEGMENTS}
    for frame in range(1,121):
        scene.frame_set(frame)
        def pos(name,side):
            return arm.matrix_world @ arm.pose.bones[name+'_'+side.lower()].head
        for side in 'LR':
            for name,(a,b) in SEGMENTS.items():
                channels[name+side].append(angle(pos(b,side)-pos(a,side)))
    # Average four strides, filtering at the loop boundary as well.
    for name,v in channels.items():
        x = np.array(v).reshape(4,30).mean(axis=0)
        x = (.25*np.roll(x,1)+.5*x+.25*np.roll(x,-1)).round(6)
        channels[name] = x.tolist()+[float(x[0])]
    OUTPUT.parent.mkdir(exist_ok=True,parents=True)
    OUTPUT.write_text(json.dumps(dict(source=SOURCE.name,fps=30,
        units='absolute radians from downward, positive forward',channels=channels),
        indent=2)+'\n',encoding='utf8')

def apply(arm):
    """Add a separate in-place Blender walk and leave the active action alone."""
    clip=json.loads(OUTPUT.read_text(encoding='utf8'))
    data=clip['channels']
    anim=arm.animation_data_create()
    old=anim.action
    original={b.name:b.matrix_basis.copy() for b in arm.pose.bones}
    action=bpy.data.actions.new('Walk - Fab Neutral')
    action.use_fake_user=True
    anim.action=action
    body=max((o for o in arm.children if o.type=='MESH'),key=lambda o:len(o.data.vertices))
    verts=np.empty((len(body.data.vertices),3),np.float32)
    body.data.vertices.foreach_get('co',verts.ravel())
    sole={side:verts[(verts[:,2]<.16)&(verts[:,0]*sign>0)] for side,sign in [('L',1),('R',-1)]}
    for frame in range(31):
        absolute={}
        clearance=[]
        for side in 'LR':
            for kind in SEGMENTS:
                name=kind+side
                b=arm.pose.bones[name]
                rest=b.bone.matrix_local
                # Shorten the mannequin stride for heels and a calf-length skirt.
                scale=.70 if kind in ('thigh','shin') else .80
                delta=angle(b.bone.tail_local-b.bone.head_local)-scale*data[name][frame]
                absolute[name]=delta
                relative=delta-absolute.get(b.parent.name,0.)
                axis=rest.to_3x3().transposed() @ Vector((1,0,0))
                b.rotation_mode='QUATERNION'
                b.rotation_quaternion=Matrix.Rotation(relative,3,axis).to_quaternion()
                b.keyframe_insert(data_path='rotation_quaternion',frame=frame+1,group=name)
            # The extracted clip stops at the ankle. Retarget the shoe
            # separately so each spike stays vertical through mid-stance.
            u=(frame/30+(.5 if side=='R' else 0.))%1
            pitch=.29*max(0.,math.cos(2*math.pi*(u-.625)))**2
            pitch-=.08*max(0.,math.cos(2*math.pi*(u-.97)))**6
            foot=arm.pose.bones['foot'+side]
            axis=foot.bone.matrix_local.to_3x3().transposed() @ Vector((1,0,0))
            foot.rotation_mode='QUATERNION'
            foot.rotation_quaternion=Matrix.Rotation(pitch-absolute['shin'+side],3,axis).to_quaternion()
            foot.keyframe_insert(data_path='rotation_quaternion',frame=frame+1,group=foot.name)
            # Compute the lowest transformed heel/toe before keying hip height.
            thigh=arm.data.bones['thigh'+side].head_local
            knee=arm.data.bones['shin'+side].head_local
            posed=thigh+Matrix.Rotation(absolute['thigh'+side],3,'X')@(knee-thigh)
            ankle=foot.bone.head_local
            posed+=Matrix.Rotation(absolute['shin'+side],3,'X')@(ankle-knee)
            zrow=np.array(Matrix.Rotation(pitch,3,'X')[2])
            clearance.append(posed.z+((sole[side]-np.array(ankle))@zrow).min())
        hips=arm.pose.bones['hips']
        hips.location=hips.bone.matrix_local.to_3x3().transposed()@Vector((0,0,-min(clearance)))
        hips.keyframe_insert(data_path='location',frame=frame+1,group='hips')
    action.use_frame_range=True
    action.frame_start,action.frame_end=1,31
    action.use_cyclic=True
    anim.action=old
    for name,basis in original.items():
        arm.pose.bones[name].matrix_basis=basis
    return action

if __name__=='__main__':
    sample()
