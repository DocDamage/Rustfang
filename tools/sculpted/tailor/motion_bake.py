"""Bake a Tailor stage.py NPZ into the game's RFS format with optional finger chains for motion review.
blender -b --factory-startup -P tools/sculpted/tailor/motion_bake.py -- OUT INPUT.npz ...
"""
from pathlib import Path
import sys
import json
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from bake import Piece, bake
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fingers import apply as add_fingers
from motion_rest import measure

BONES = ['hips','chest','head','armL','foreL','armR','foreR','thighL','shinL','thighR','shinR']


def weights(tag, joints, points, bare=False):
    crotch, belt, shoulder, elbow, _, knee, head, _, _ = joints
    knee = max(knee, crotch*.53)
    x, y = points[:, 0], points[:, 1]
    one = np.ones_like(y)
    def ease(v, a, b):
        t = np.clip((v-a)/(b-a), 0., 1.)
        return t*t*(3-2*t)
    def sides(name, w):
        return {name+'L': w*(x > 0), name+'R': w*(x <= 0)}
    if tag == 'hair':
        t = ease(y, shoulder-.08, head+.01)
        return {'head': t, 'chest': 1-t}
    if tag == 'shoulders':
        # This continuous piece extends down into both upper arms.
        a = ease(np.abs(x), .145, .188)
        a = np.maximum(a, ease(y, shoulder-.14, shoulder-.16))
        h = ease(y, shoulder+.045, head+.025)*(1-a)*ease(np.abs(x), .105, .06)
        return {'chest':1-a-h, 'head':h, **sides('arm', a)}
    if tag == 'throat':
        t = ease(y, shoulder, head+.035)
        return {'head': t, 'chest': 1-t}
    if tag in ('chest','head','hips'):
        return {tag: one}
    if tag in ('fore','shin','arm','thigh'):
        return sides(tag, one)
    if tag == 'arms':
        f = ease(y, elbow+.062, elbow-.062)
        c = ease(y, shoulder-.07, shoulder+.04)*ease(np.abs(x), .245, .125)
        if tag == 'arms' and bare:
            c = ease(y, shoulder-.16, shoulder-.14)*ease(np.abs(x), .188, .145)
        return {'chest':c, **sides('arm', (1-c)*(1-f)), **sides('fore', (1-c)*f)}
    if tag in ('torso','coat','trousers','legs','skirt'):
        c = ease(y, belt-.015, belt+.15)
        hip = ease(y, crotch-.055, crotch+.105)
        shin = ease(y, knee+.08, knee-.08)
        side = ease(x, -.045, .045) if tag in ('skirt','coat') else one*(x>0)
        thigh = (1-c)*(1-hip)*(1-shin)
        return {'chest':c, 'hips':(1-c)*hip, 'thighL':thigh*side, 'thighR':thigh*(1-side),
                **sides('shin', (1-c)*(1-hip)*shin)}
    raise ValueError(tag)


def export(source, out):
    data = np.load(source)
    pieces = []
    bare = 'Shoulders|P' in data.files
    joints = data['joints']*.001
    for key in data.files:
        if not key.endswith('|P'): continue
        name = key[:-2]
        gloss, metal, keep, detail = data[name+'|look']
        tag = 'shoulders' if name == 'Shoulders' else str(data[name+'|hang'])
        weights(tag, joints, data[key][:2])
        piece = Piece(name, data[key], data[name+'|T'], data[name+'|C'], int(keep),
                      float(metal), float(gloss), detail=float(detail))
        piece.tag = tag
        if tag in ('coat','skirt') and piece.P[:,1].min() < joints[0]-.1:
            piece.drape = (joints[0], joints[8])
        pieces.append(piece)
    rest = json.loads(json.dumps(measure(source), default=float))
    bake(source.stem, pieces, out/(source.stem+'.rfs'), BONES, size=1024,
         extra={'tailor': True, 'rest': rest}, skin=lambda p,q: weights(p.tag, joints, q, bare), reach=.006)
    add_fingers(out/(source.stem+'.rfs'))


if __name__ == '__main__':
    dest, *sources = sys.argv[sys.argv.index('--')+1:]
    for path in sources:
        export(Path(path).resolve(), Path(dest).resolve())

