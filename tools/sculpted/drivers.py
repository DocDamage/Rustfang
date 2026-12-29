"""Build opt-in RFS1 drivers with Blender 5.3. See DRIVERS.md."""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import sys
import tempfile

import bpy
import numpy as np
import OpenImageIO as oiio

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
from bake import Piece, openness
from driver_paint import Paint, finish
from relief import gauss


def materials(name):
    """The Blender object names identify the material of each atlas island."""
    if any(k in name for k in ('buckle', 'rivet', 'stud ', 'chain', 'brass', 'metal', 'zipper',
                               'clasp', 'grommet', 'carabiner', 'earring', 'steel', 'spike')):
        return 195, 180
    if any(k in name for k in ('iris', 'eye white', 'lens', 'glass', 'visor')):
        return 0, 190
    if any(k in name for k in ('leather', 'belt', 'boot', 'glove', 'strap')):
        return 0, 114
    if any(k in name for k in ('hair', 'lock', 'braid', 'bang', 'fringe')):
        return 0, 87
    return 0, 53


def islands(id, shape):
    bpy.ops.wm.open_mainfile(filepath=str(ROOT/'art/drivers'/f'{id}.blend'), use_scripts=False)
    features = np.zeros(shape, 'f4')
    boxes = {}
    surface = np.zeros((*shape, 2), 'u1')
    surface[..., 1] = 53
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH' or not obj.get('section'):
            continue
        name = obj.name.lower()
        layer = obj.data.uv_layers.active.data
        uv = np.empty(len(layer)*2, 'f4')
        layer.foreach_get('uv', uv)
        uv = uv.reshape(-1, 2)
        uv[:, 1] = 1-uv[:, 1]
        uv *= shape[::-1]
        x, y = np.rint(uv.min(0)).astype(int)
        r, b = np.rint(uv.max(0)).astype(int)
        if id == 'whistlestop-ii' and name in ('right arm', 'left arm', 'shoulder -1', 'shoulder 1'):
            # The side projection picks up the pale paper outside the narrow sleeves.
            boxes[name] = (int(x), int(y), int(r), int(b))
        if obj.get('section') == 'face':
            boxes[obj.name] = (int(x), int(y), int(r), int(b))
        box = np.s_[max(y-2, 0):b+2, max(x-2, 0):r+2]
        surface[box] = materials(name)
        if any(k in name for k in ('face', 'head', 'eye', 'iris', 'lash', 'lip', 'brow', 'teeth',
                                    'mouth', 'logo', 'badge', 'letter', 'tattoo')):
            features[box] = 1
    return features, surface, boxes


def read(id):
    raw = gzip.decompress((ROOT/'assets/drivers'/f'{id}.rfm').read_bytes())
    if raw[:4] != b'RF25':
        raise ValueError('Expected RF25')
    at = 8+struct.unpack_from('<I', raw, 4)[0]
    meta = json.loads(raw[8:at])

    def take(dtype, count, width):
        nonlocal at
        data = np.frombuffer(raw, dtype, count*width, at).reshape(count, width)
        at += data.nbytes
        return data

    pieces = []
    for part in meta['parts']:
        n = part['vertices']
        points = take('<u2', n, 3)/20000-[1.6, .4, 1.6]
        uv = take('<u2', n, 2)
        normals = take('i1', n, 4)
        skin = take('u1', n, 8)
        tri = take('<u2', part['indices']//3, 3)
        p = Piece(part['name'], points, tri, [], len(tri))
        p.uv, p.normals, p.skin = uv, normals, skin
        p.moves = take('<i2', sum(count for _, count in part['morphs']), 4)
        pieces.append(p)
    if at + meta.pop('texture') != len(raw):
        raise ValueError('RF25 size mismatch')
    return meta, pieces


def raster(p, atlas):
    """Interpolate Blender's ray visibility across the original UV triangles."""
    uv = p.uv.astype('f4')/65535*atlas.shape[::-1]
    tri = uv[p.T]
    lo = np.floor(tri.min(1)).astype(int)
    span = np.maximum(np.ceil(tri.max(1)).astype(int)-lo, 1)
    # Batch by bounding box area to limit scratch memory.
    count = span.prod(1)
    order = np.argsort(count)
    for group in np.array_split(order, max(1, len(order)//512)):
        idx = np.repeat(group, count[group])
        offset = np.arange(len(idx))-np.repeat(np.cumsum(count[group])-count[group], count[group])
        x = lo[idx, 0]+offset%span[idx, 0]
        y = lo[idx, 1]+offset//span[idx, 0]
        a, b, c = tri[idx].transpose(1, 0, 2)
        u, v = (b-a).T
        s, t = (c-a).T
        dx, dy = x+.5-a[:, 0], y+.5-a[:, 1]
        det = u*t-v*s
        valid = abs(det) > 1e-8
        det[~valid] = 1
        j, k = (dx*t-dy*s)/det, (dy*u-dx*v)/det
        ok = valid & (j >= 0) & (k >= 0) & (j+k <= 1)
        a, b, c = p.open[p.T[idx[ok]]].T
        atlas[y[ok], x[ok]] = a+(b-a)*j[ok]+(c-a)*k[ok]


def webp(data, quality):
    h, w = data.shape[:2]
    img = oiio.ImageBuf(oiio.ImageSpec(w, h, 3, oiio.UINT8))
    img.set_pixels(img.roi, np.ascontiguousarray((np.clip(data, 0, 1)*255+.5).astype('u1')))
    img.specmod().attribute('Compression', f'webp:{quality}')
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'atlas.webp'
        if not img.write(str(path)):
            raise RuntimeError(img.geterror())
        return path.read_bytes()


def build(id, out):
    print('Sculpting', id, flush=True)
    meta, pieces = read(id)
    rgb = Paint(id).rgb
    mask, surface, boxes = islands(id, rgb.shape[:2])
    from fit_head import fit
    from fit_body import fit_body
    from face_detail import sculpt
    face = next(p for p in pieces if p.name == 'face')
    fit(id, meta, face)
    if id == 'whistlestop-ii':
        for label in ('right arm', 'left arm', 'shoulder -1', 'shoulder 1'):
            x, y, r, b = boxes.pop(label)
            rgb[y-1:b+1, x-1:r+1] = [.17, .157, .16]
    sculpt(id, face, boxes, rgb, meta)
    fit_body(id, meta, next(p for p in pieces if p.name == 'body'))
    colour, height = finish(rgb, mask)
    # Keep the authored joints, mouth and eyelids. Carve drawn folds into cloth.
    for p in pieces:
        x, y = np.minimum((p.uv/65535*mask.shape[::-1]).astype(int), np.array(mask.shape[::-1])-1).T
        p.coat = np.zeros((len(x), 4), 'u1')
        p.coat[:, :2] = surface[y, x]
        if p.name == 'body':
            # Splits at UV seams must move together.
            _, inv = np.unique(p.P, axis=0, return_inverse=True)
            inv = inv.ravel()
            delta = p.normals[:, :3]/127*height[y, x, None]*.002
            moves = np.zeros_like(p.P)
            np.add.at(moves, inv, delta)
            p.P += moves[inv]/np.bincount(inv)[inv, None]
    openness(pieces, rays=16, most=6000)
    ao = np.zeros_like(mask)
    for p in pieces:
        raster(p, ao)
    # Bleed shade across empty texels so mipmaps do not trace the UV seams.
    weights = gauss((ao > 0).astype('f4'), 1.6)
    shade = np.divide(gauss(ao, 1.6), weights, out=np.ones_like(ao), where=weights > 0)
    dy, dx = np.gradient(height*1.9)
    scale = .5/np.sqrt(1+dx*dx+dy*dy)
    relief = np.stack([.5-dx*scale, .5+dy*scale, shade], -1)
    images = [webp(colour, 92), webp(relief, 95)]
    points = np.concatenate([p.P for p in pieces]).astype(float)
    low, high = points.min(0)-.0001, points.max(0)+.0001
    meta.update(id=id, box=[low.tolist(), high.tolist()], images=list(map(len, images)))
    sidecar = out/f'{id}.physics.json'
    if sidecar.exists():
        physics = json.loads(sidecar.read_text(encoding='utf8'))
        body = next(p for p in pieces if p.name == 'body')
        packed = np.rint((body.P-low)/(high-low)*65535).astype('<u2').tobytes()
        stamp = hashlib.sha256(np.asarray(meta['box'], '<f8').tobytes() + packed).hexdigest()
        if physics.get('model') != id or physics.get('version') != 1 or physics.get('bodyHash') != stamp:
            raise ValueError(f'{id}: stale physics. Move the sidecar aside and re-export after rebaking.')
        meta['physics'] = physics
    header = json.dumps(meta, separators=(',', ':')).encode()
    header += b' '*(-len(header)%4)
    out.mkdir(parents=True, exist_ok=True)
    path = out/f'{id}.rfs'
    with tempfile.NamedTemporaryFile(dir=out, delete=False) as file:
        with gzip.GzipFile('', 'wb', 6, file, mtime=0) as stream:
            stream.write(b'RFS1'+struct.pack('<I', len(header))+header)
            for p in pieces:
                stream.write(np.rint((p.P-low)/(high-low)*65535).astype('<u2').tobytes())
                stream.write(bytes(2*(len(p.P)%2)))
                for data in (p.normals, p.uv, p.skin, p.coat, p.T.astype('<u4'), p.moves):
                    stream.write(data.tobytes())
            stream.writelines(images)
    Path(file.name).replace(path)
    print('Built', id, path.stat().st_size, flush=True)


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('ids', nargs='+')
    parser.add_argument('--out', type=Path, default=ROOT/'assets/sculpted')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    for id in args.ids:
        if id == 'hellblock' or not id.replace('-', '').isalnum():
            parser.error('Use hellblock.py for Hellblock. Other IDs must be roster names.')
        build(id, args.out)

