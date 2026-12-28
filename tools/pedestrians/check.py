"""Check a staging folder of crowd models with Blender's Python.

    python.exe tools/pedestrians/check.py folder [RF001A RF014B ...]

Checks the exported data rather than the measurements used to build it.
The viewer is still needed to judge likeness, seams and clipping in motion.
"""
import argparse
import gzip
import json
import struct
from pathlib import Path

import numpy as np
from shape import BONES, LAYOUT


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def check(path):
    raw = path.read_bytes()
    require(raw[:4] == b'RFP1', 'wrong file signature')
    end = 8 + struct.unpack_from('<I', raw, 4)[0]
    info = json.loads(raw[8:end])
    image = end + 4 + struct.unpack_from('<I', raw, end)[0]
    require(raw[image:image+4] == b'RIFF' and raw[image+8:image+12] == b'WEBP', 'missing paint')
    require(image + 8 + struct.unpack_from('<I', raw, image+4)[0] == len(raw), 'incomplete paint')
    packed = gzip.decompress(raw[end+4:image])
    points = np.frombuffer(packed, dtype=[('xyz', '<i2', 3), ('v', '<u2'), ('normal', 'i1', 2),
                                          ('bone', 'u1', 3), ('weight', 'u1', 2), ('pad', 'u1')])
    require(len(points) == info['points'] == sum(n*(m+1) for _, n, m, _ in LAYOUT), 'point count')
    require(points['bone'].max() < len(BONES), 'bone index')
    require(points['weight'].sum(1).max() <= 256, 'skin weights')
    joints = np.asarray(info['joints'])
    hands = np.asarray(info['hands'])
    tall = info['tall']
    require(joints.shape == (len(BONES), 3) and np.isfinite(joints).all(), 'joint coordinates')
    require(hands.shape == (2, 3) and np.isfinite(hands).all() and tall > 0, 'hand coordinates')
    parts = {}
    start = 0
    for name, rows, cols, _ in LAYOUT:
        stop = start + rows*(cols+1)
        p = points['xyz'][start:stop].reshape(rows, cols+1, 3)/16000
        require(np.array_equal(p[:, 0], p[:, -1]), name+' has an open seam')
        parts[name] = p[:, :-1]
        start = stop
    chest = parts['trunk']
    head = parts['head']
    require(head[:, :, 1].min() <= chest[:, :, 1].max(), 'head above collar')
    require(np.all(np.diff(head[:, :, 1].mean(1)) < 0), 'head rings out of order')
    for i, side in enumerate('LR'):
        part = parts['arm'+side]
        axis = part.mean(1)
        shoulder = joints[BONES.index('arm'+side)]
        elbow = joints[BONES.index('fore'+side)]
        require(shoulder[1] > elbow[1] > hands[i, 1], side+' joint order')
        require(np.all(np.diff(axis[:, 1]) < 0), side+' arm rings out of order')
        sling = info.get('equipment', {}).get('kind') == 'sling' and side == 'L'
        if sling:
            require(abs(hands[i, 0]) < .06*tall, 'sling hand outside chest centre')
        else:
            require((1-2*i)*hands[i, 0] > 0, side+' hand on wrong side')
        require(np.linalg.norm(hands[i]-axis[-1]) < .04*tall, side+' hand anchor off mesh')
        if sling:
            # At the wrist X runs along the arm. Check both transverse
            # dimensions of each ring regardless of orientation.
            axes = np.linalg.svd((part-axis[:,None,:])[1:-1], compute_uv=False)
            require(np.all(axes[:,1] > .005*tall), 'collapsed sling')
        else:
            require(np.all(np.ptp(part[1:-1, :, 0], axis=1) > .005*tall), side+' collapsed arm')
        if sling:
            require(elbow[0]-hands[i,0] > .14*tall and hands[i,2] > .08*tall, 'sling does not cross chest')
        elif info.get('equipment', {}).get('kind') == 'scooter':
            # The rider's forearm is nearly horizontal at the steering grips.
            lengths = np.linalg.norm([shoulder-elbow, elbow-hands[i]], axis=1)
            require(.28*tall < lengths.sum() < .57*tall and lengths.min() > .09*tall,
                    side+' rider arm length')
            require(hands[i, 2]-elbow[2] > .15*tall, side+' hand behind steering grip')
        else:
            require(shoulder[1]-hands[i, 1] > .26*tall, side+' arm ends too high')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('names', nargs='*')
    args = parser.parse_args()
    files = ([args.folder/(name.lower()+'.rfp') for name in args.names]
             if args.names else sorted(args.folder.glob('*.rfp')))
    if not files:
        parser.error('no models in this folder')
    failed = 0
    for file in files:
        try:
            check(file)
        except (OSError, EOFError, ValueError, KeyError, IndexError, TypeError, struct.error) as error:
            print(file.name, error)
            failed += 1
    print(len(files), 'models checked,', failed, 'failed')
    raise SystemExit(bool(failed))
