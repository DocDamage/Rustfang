"""Extract the RF117A run and check the existing walk in a fresh Blender session."""
import json
from pathlib import Path
import sys
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fab import angle, SOURCE, OUTPUT, SEGMENTS

RUN = SOURCE.parent.parent / 'Run' / 'M_Neutral_Run_Loop_F.FBX'
NAMES = [name+side for side in 'LR' for name in SEGMENTS]


def sample(source, period):
    scene = bpy.context.scene
    scene.render.fps, scene.render.fps_base = 30, 1
    bpy.ops.import_scene.fbx(filepath=str(source))
    arm = next(o for o in bpy.context.selected_objects if o.type == 'ARMATURE')
    first, last = map(int, arm.animation_data.action.frame_range)
    assert last-first >= period*4
    rows = []
    def pos(name, side):
        return arm.matrix_world @ arm.pose.bones[name+'_'+side].head
    for frame in range(first, last+1):
        scene.frame_set(frame)
        rows.append([angle(pos(b,s)-pos(a,s)) for s in 'lr' for a,b in SEGMENTS.values()])
    x = np.array(rows)
    # Compare all eight limb channels so a half-stride cannot pass.
    def rms(lag):
        return np.sqrt(np.square(x[lag:]-x[:-lag]).mean())
    lag = min(range(12,37),key=rms)
    assert lag == period, (lag,period)
    print(source.name, 'measured period', lag, 'frames, stride-to-stride RMS', round(rms(lag),5))
    stride = x[:4*period].reshape(4,period,8).mean(axis=0)
    return (.25*np.roll(stride,1,axis=0)+.5*stride+.25*np.roll(stride,-1,axis=0)).round(6)


def check(samples, channels):
    closed = np.array([channels[name] for name in NAMES]).T
    np.testing.assert_array_equal(closed[0],closed[-1])
    np.testing.assert_array_equal(samples,closed[:-1])
    # Check velocity continuity across the seam against internal changes.
    velocity = np.diff(closed,axis=0)
    jump = np.linalg.norm(velocity[0]-velocity[-1])
    peak = np.linalg.norm(np.diff(velocity,axis=0),axis=1).max()
    print('Seam velocity change',round(jump,5),'peak internal change',round(peak,5))
    assert jump <= 1.1*peak
    assert np.corrcoef(samples[:,0],samples[:,4])[0,1] < -.8


if __name__ == '__main__':
    walk = json.loads(OUTPUT.read_text(encoding='utf8'))
    check(sample(SOURCE,30),walk['channels'])
    run = sample(RUN,19)
    channels = dict(zip(NAMES,np.vstack((run,run[0])).T.tolist()))
    check(run,channels)
    record = dict(source=RUN.name,fps=30,units=walk['units'],channels=channels)
    OUTPUT.with_name('run.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf8')
