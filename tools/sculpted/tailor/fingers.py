"""Infer digit chains only on individually modelled Tailor hands.

Input is the packed render mesh, so every UV split receives the same weights.
"""
import gzip
import json
from pathlib import Path
import struct
import sys

import numpy as np


def components(triangles, positions, mask):
    # Weld exact texture seams before looking for disconnected finger tips.
    indices = np.flatnonzero(mask)
    _, weld = np.unique(positions[indices], axis=0, return_inverse=True)
    weld = weld.ravel()
    links = np.arange(weld.max()+1)
    lookup = np.full(len(mask), -1, dtype=int)
    lookup[indices] = weld
    def root(i):
        while links[i] != i:
            links[i] = links[links[i]]
            i = links[i]
        return i
    for i, j, k in lookup[triangles[mask[triangles].all(axis=1)]]:
        links[root(i)] = root(k)
        links[root(j)] = root(k)
    keys = np.array([root(i) for i in weld])
    return [indices[keys == key] for key in np.unique(keys) if (keys == key).sum() >= 8]


def locate(fore, positions, triangles, skin):
    valid = ((skin[:,:4] == fore) * skin[:,4:]).sum(axis=1) >= 250
    if not valid.any():
        return
    heights = positions[:,1] - positions[valid,1].min()
    # These meshes are authored with open hands and downward fingertips.
    for cut in [.083,.078,.073,.068,.062,.056]:
        four = components(triangles, positions, valid & (heights < cut))
        four = [g for g in four if heights[g].min() < .045 and np.ptp(heights[g]) > .021]
        if len(four) == 4:
            break
    else:
        return
    four.sort(key=lambda g: -positions[g,2].mean())
    for cut in [.145,.138,.131,.124,.117,.110]:
        groups = components(triangles, positions, valid & (heights < cut))
        thumb = [g for g in groups if heights[g].min() > .055 and np.ptp(heights[g]) > .017
                 and positions[g,2].mean() > positions[four[0],2].mean()+.006]
        if len(thumb) == 1:
            break
    else:
        return
    return valid, heights, [*four, thumb[0]]


def apply(path):
    raw = bytearray(gzip.decompress(path.read_bytes()))
    if raw[:4] != b'RFS1':
        raise ValueError(path)
    start = 8 + struct.unpack_from('<I',raw,4)[0]
    info = json.loads(raw[8:start])
    if not info.get('tailor') or info.get('fingers'):
        return
    part, = info['parts']
    n = part['vertices']
    packed = np.frombuffer(raw, '<u2', n*3, start).reshape(n,3)
    lo, hi = np.asarray(info['box'])
    pos = packed*(hi-lo)/65535+lo
    at = start+14*n+2*(n%2)
    skin = np.frombuffer(raw, 'u1', 8*n, at).reshape(n,8)
    triangles = np.frombuffer(raw,'<u4',part['indices'],at+12*n).reshape(-1,3)
    hands = []
    for side, fore in enumerate([4, 6]):
        found = locate(fore, pos, triangles, skin)
        if not found:
            print('No individual digits on', path.stem, fore)
            continue
        valid, heights, groups = found
        first = 11+side*16
        def weight(rows, a, b, t):
            w = np.rint(255*np.clip(t,0,1)).astype(int)
            skin[rows,:] = 0
            skin[rows,0] = a
            skin[rows,1] = b
            skin[rows,4] = 255-w
            skin[rows,5] = w
        palm = valid & (heights < .182)
        weight(palm,fore,first,(.182-heights[palm])/.045)
        digits = []
        for k, group in enumerate(groups):
            # Smooth rotation over the knuckle, middle and terminal joints.
            start_y, end_y = heights[group].max(), heights[group].min()
            u = (start_y-heights[group])/(start_y-end_y)
            centers = []
            for point in [0., .43, .73, 1.]:
                near = np.argsort(abs(u-point))[:max(4,len(group)//7)]
                pivot = pos[group[near]].mean(axis=0)
                pivot[1] = pos[group,1].max() - point*(start_y-end_y)
                centers.append(pivot.round(6).tolist())
            index = first+1+k*3
            digit = ['index','middle','ring','little','thumb'][k]
            digits.append(dict(name=digit,index=index,points=centers))
            for segment, joint in enumerate([0.,.43,.73]):
                on = (u >= joint-(.14 if segment else .01)) & (u < [.29,.59,1.01][segment])
                prev = first if not segment else index+segment-1
                weight(group[on],prev,index+segment,(u[on]-joint+.14)/.28 if segment else u[on]/.2)
        hands.append(dict(fore=fore,palm=first,digits=digits))
    if not hands:
        return
    assert (skin[:,4:].sum(axis=1)==255).all()
    info['fingers']=hands
    payload=json.dumps(info,separators=(',',':')).encode()
    payload += b' '*(-len(payload)%4)
    out = b'RFS1'+struct.pack('<I',len(payload))+payload+raw[start:]
    path.write_bytes(gzip.compress(out,compresslevel=5,mtime=0))
    print(path.stem,len(hands),'hands',np.count_nonzero((skin[:,:4]>=11).any(axis=1)),'weighted vertices')


if __name__=='__main__':
    for name in sys.argv[1:]:
        apply(Path(name))
