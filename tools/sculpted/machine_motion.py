"""Sample Rustfang's panel transforms into editable Blender keyframes for inspection."""
from pathlib import Path
import sys
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from machine_scene import decode, packed_maps, geometry, studio, BASIS, HERE


def animate(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    data, pieces, images, relief = decode(key, motion=True)
    maps = packed_maps(key, images, relief)
    bounds, objects = [], []
    frames = data['frames']
    scene.frame_start, scene.frame_end = 1, len(frames)
    scene.render.fps = 30
    for marker, frame in [('Vehicle',1),('Halfway',16),('Robot',31)]:
        scene.timeline_markers.new(marker, frame=frame)
    for i, item in enumerate(data['labels']):
        mesh = geometry(item, pieces[item['index']], data['colors'], maps, relief)
        ob = bpy.data.objects.new(item['name'], mesh)
        scene.collection.objects.link(ob)
        objects.append(ob)
        ob['bone'] = item['bone']
        ob['panel_index'] = i
        ob.rotation_mode = 'QUATERNION'
        last = None
        for frame, sample in enumerate(frames,1):
            m = BASIS @ Matrix(np.array(sample[i]).reshape(4,4).T) @ BASIS.transposed()
            loc, rot, scale = m.decompose()
            if last is not None and last.dot(rot) < 0:
                rot.negate()
            last = rot
            ob.location, ob.rotation_quaternion, ob.scale = loc, rot, scale
            for prop in ('location','rotation_quaternion','scale'):
                ob.keyframe_insert(data_path=prop,frame=frame)
            if max(scale)>.001 and frame%3==1:
                bounds.extend(m @ Vector(point) for point in ob.bound_box)
    studio(np.array(bounds))
    error = 0
    for frame, sample in enumerate(frames,1):
        scene.frame_set(frame)
        for ob, values in zip(objects, sample, strict=True):
            expected = BASIS @ Matrix(np.array(values).reshape(4,4).T) @ BASIS.transposed()
            error = max(error,float(np.abs(np.array(ob.matrix_world)-np.array(expected)).max()))
    print('Panel check',key,len(objects),len(frames),error,flush=True)
    if error > .0001:
        raise ValueError('Panel transforms differ from Rustfang')
    scene.frame_set(1)
    dest = HERE/'review'/'transformations'/f'{key}.blend'
    dest.parent.mkdir(parents=True,exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True,relative_remap=False)


if __name__ == '__main__':
    for key in sys.argv[sys.argv.index('--')+1:]:
        animate(key)
