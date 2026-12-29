"""Sample stable-topology Blender displacement on body pieces tagged rf_motion = impact.

Run in background mode with a saved driver open. Give source RF25 and a separate output after --.
The packed skin, expression targets, triangle order and WebP image are copied byte for byte.
"""
import argparse
import gzip
import json
from pathlib import Path
import struct
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))


def coords(o, graph):
    ev = o.evaluated_get(graph)
    me = ev.to_mesh()
    try:
        if len(me.vertices) != len(o.data.vertices):
            raise ValueError('Changed vertex count at '+o.name)
        v = np.empty((len(me.vertices), 3), dtype='f')
        me.vertices.foreach_get('co', v.ravel())
        return v[:, [0, 2, 1]] * np.array([1., 1., -1.])
    finally:
        ev.to_mesh_clear()


def bake(args):
    source, output = args.source, args.output
    if source.resolve() == output.resolve() or output.suffix != '.rfm':
        raise ValueError('Choose a separate output .rfm')
    raw = gzip.decompress(source.read_bytes())
    if raw[:4] != b'RF25':
        raise ValueError('Expected RF25')
    offset = 8 + struct.unpack_from('<I', raw, 4)[0]
    meta = json.loads(raw[8:offset])
    scene = bpy.context.scene
    if meta['driver'] != json.loads(scene['meta'])['driver']:
        raise ValueError('Driver mismatch')
    face, body = meta['parts']
    keys = ['Impact'+str(i) for i in range(meta.get('impact', {}).get('samples', 0))]
    if body['name'] != 'body' or [name for name, n in body['morphs']] != keys:
        raise ValueError('Unexpected body morphs, refusing to overwrite')
    previous = sum(n*8 for name, n in body['morphs'])
    body['morphs'] = []
    first = offset + 22*face['vertices'] + 2*face['indices'] + sum(8*n for _, n in face['morphs'])
    end = first + 22*body['vertices'] + 2*body['indices']
    if end + previous + 2*sum(meta.get('distance', [])) + meta['texture'] != len(raw):
        raise ValueError('Unexpected RF25 payload')
    positions = np.frombuffer(raw, '<u2', 3*body['vertices'], first).reshape(-1, 3)
    triangles = np.frombuffer(raw, '<u2', body['indices'], first+body['vertices']*22)
    pieces = {}
    at = 0
    for o in sorted(bpy.data.objects, key=lambda ob: ob.name):
        if o.type != 'MESH' or o.get('section') != 'body':
            continue
        stop = at + len(o.data.loop_triangles)*3
        pieces[o.name] = np.unique(triangles[at:stop])
        at = stop
    if at != len(triangles):
        raise ValueError('Re-export the rest body before baking these meshes')
    bpy.data.objects['Driver'].data.pose_position = 'REST'
    if args.hood:
        if meta['driver'] != 'hellblock':
            raise ValueError('The demo cage fits the Hellblock jacket')
        from cloth_cage import hood
        hood()
    objects = [o for o in scene.objects if o.get('rf_motion') == 'impact' and o.get('section') == 'body']
    if not objects or not 1 <= args.samples <= 8 or args.stride < 1:
        raise ValueError('Tag body objects and choose 1–8 samples with positive stride')
    scene.frame_set(args.start)
    graph = bpy.context.evaluated_depsgraph_get()
    baseline = [coords(o, graph) for o in objects]
    matches = []
    # Every UV split of a source vertex must get the same delta.
    for o, rest in zip(objects, baseline):
        table = {}
        for index in pieces[o.name]:
            table.setdefault(tuple(positions[index]), []).append(int(index))
        mapped = []
        raw_rest = np.empty((len(rest), 3), dtype='f')
        o.data.vertices.foreach_get('co', raw_rest.ravel())
        bind = raw_rest[:, [0, 2, 1]] * np.array([1., 1., -1.])
        if np.max(abs(bind-rest)) > .0001:
            raise ValueError('Expected neutral geometry at the first frame on '+o.name)
        for j, p in enumerate(np.rint((bind+[1.6, .4, 1.6])*20000).astype(int)):
            hits = table.get(tuple(p))
            if not hits:
                raise ValueError(f'{o.name} vertex {j} missing. Check the rest frame and export source.')
            mapped.extend((i, j) for i in hits)
        matches.append(mapped)
    extra = bytearray()
    for k in range(args.samples):
        for i in range(args.stride):
            scene.frame_set(args.start + k*args.stride + i + 1)
        moved = {}
        for o, rest, mapped in zip(objects, baseline, matches):
            diff = coords(o, graph)-rest
            if not np.isfinite(diff).all() or np.max(abs(diff)) > .25:
                raise ValueError('Unstable or nonlocal displacement on '+o.name)
            delta = np.rint(diff*10000).astype(int)
            for i, j in mapped:
                d = tuple(delta[j])
                if i in moved and moved[i] != d:
                    raise ValueError('Coincident vertices separated at '+o.name)
                moved[i] = d
        rows = [(i, *p) for i, p in sorted(moved.items()) if any(p)]
        body['morphs'].append(['Impact'+str(k), len(rows)])
        for row in rows:
            extra.extend(struct.pack('<Hhhh', *row))
        print('Sample', k, 'vertices', len(rows), 'peak mm', max((np.linalg.norm(p) for p in moved.values()))/10)
    if not extra:
        raise ValueError('No displacement')
    meta['impact'] = dict(step=args.stride*scene.render.fps_base/scene.render.fps, samples=args.samples)
    info = json.dumps(meta, separators=(',', ':')).encode()
    info += b' '*(-len(info) % 4)
    result = b'RF25'+struct.pack('<I', len(info))+info+raw[offset:end]+extra+raw[end+previous:]
    output.write_bytes(gzip.compress(result, compresslevel=6, mtime=0))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--start', type=int, default=1)
    parser.add_argument('--stride', type=int, default=2)
    parser.add_argument('--samples', type=int, default=6)
    parser.add_argument('--hood', action='store_true')
    bake(parser.parse_args(sys.argv[sys.argv.index('--')+1:]))
