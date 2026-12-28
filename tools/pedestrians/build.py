"""Builds pedestrians from their sheets. Run with Blender's own Python, which has everything this needs:

    python.exe tools/pedestrians/build.py [RF001A ...] [--out folder] [--jobs 6]

Writes assets/pedestrians/<id>.rfp for each. The game picks from the list in src/config/folk.js."""
import gzip, json, os, struct, sys, tempfile, time
from multiprocessing import Pool
from pathlib import Path
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
here = Path(__file__).resolve().parent; root = here.parent.parent
sys.path.insert(0, str(here))
import numpy as np
import OpenImageIO as oiio
from fixes import FIXES
from measure import Body
from equipment import body_for, fit_equipment
from page import Page
from paint import paint
from shape import ATLAS, BONES, LAYOUT, METRES, Shape

SHEETS = root/'docs/images/pedestrians/turnarounds'


def octahedral(n):
    n = n/np.maximum(np.abs(n).sum(-1, keepdims=True), 1e-9); a = n[..., :2]
    fold = (1-np.abs(a[..., ::-1]))*np.where(a >= 0, 1, -1)
    return np.where(n[..., 2:] >= 0, a, fold)


def pack(shape, atlas, strips, scale):
    """Header, then for every point: place (3 x i16, 1/16000 m), how far down its strip (u16), facing (2 x i8), three
    bones (u8) and the pull of the first two (u8); then the paint as WebP."""
    b = shape.b; feet = b.tall; place = lambda p: np.stack([p[..., 0]*scale, (feet-p[..., 1])*scale, p[..., 2]*scale], -1)
    rows = []
    for name, *_ in LAYOUT:
        P, N, W = shape.parts[name], shape.normals(name), shape.pulls[name]; n = P.shape[0]*P.shape[1]
        top = np.argsort(-W, axis=2, kind='stable')[..., :3]; pull = np.take_along_axis(W, top, 2); pull /= pull.sum(2, keepdims=True)
        out = np.zeros(n, dtype=[('p', '<i2', 3), ('v', '<u2'), ('n', 'i1', 2), ('b', 'u1', 3), ('w', 'u1', 2), ('_', 'u1')])
        out['p'] = np.rint(place(P)*16000).clip(-32767, 32767).reshape(-1, 3)
        out['v'] = np.rint(np.repeat(strips[name][:, None], P.shape[1], 1)*65535).reshape(-1)
        out['n'] = np.rint(octahedral(N*[1, -1, 1])*127).reshape(-1, 2)
        out['b'] = top.reshape(-1, 3); out['w'] = np.rint(pull[..., :2]*255).reshape(-1, 2)
        rows.append(out)
    points = np.concatenate(rows); belly = shape.zf[int(b.tall*.3):int(b.tall*.5)]
    info = dict(joints=[[round(float(q), 4) for q in place(np.array(shape.joints[k], 'f8'))] for k in BONES],
                hands=[[round(float(q), 4) for q in place(np.array(getattr(shape, 'arm'+s)['hand'], 'f8'))] for s in 'LR'],
                feet=[[round(float(q), 4) for q in place(np.array(getattr(shape, 'leg'+s)['ankle'], 'f8'))] for s in 'LR'],
                tall=round(b.tall*scale, 3), deep=round(float(belly.max())*scale, 4), coat=bool(shape.coat), wide=round(shape.girth*scale, 4), points=len(points))
    if hasattr(shape, 'equipment'):
        info['equipment'] = shape.equipment
    image = oiio.ImageBuf(oiio.ImageSpec(ATLAS[0], ATLAS[1], 3, oiio.UINT8))
    image.set_pixels(oiio.ROI(0, ATLAS[0], 0, ATLAS[1]), np.ascontiguousarray((atlas*255+.5).astype('u1')))
    image.specmod().attribute('Compression', 'webp:86')
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder)/'paint.webp'; image.write(str(file)); webp = file.read_bytes()
    head = json.dumps(info, separators=(',', ':')).encode(); head += b' '*(-(8+len(head)) % 4)
    body = gzip.compress(points.tobytes(), 9, mtime=0)
    return b'RFP1'+struct.pack('<I', len(head))+head+struct.pack('<I', len(body))+body+webp


def make(sheet):
    who = sheet.stem[:6]; fix = FIXES.get(who, {}); cut = {k: fix[k] for k in ('holes', 'keep') if k in fix}
    return shaped(Page(sheet, **cut), sheet.stem)


def shaped(page, stem):
    who = stem[:6]; body = body_for(page, who, FIXES.get(who, {})); shape = Shape(body); atlas, strips = paint(shape)
    fit_equipment(shape, who, atlas, strips)
    woman = stem.rsplit('_', 1)[-1][0] == 'F'; scale = METRES*(.965 if woman else 1.02)
    P = shape.parts['trunk']; low = P[(P[:, 0, 1] > shape.hip-60)]; shape.girth = float(np.abs(low[..., 0]).max())
    return who, pack(shape, atlas, strips, scale), shape, atlas


def job(args):
    sheet, out = args; start = time.time()
    try:
        who, data, *_ = make(sheet); (out/(who.lower()+'.rfp')).write_bytes(data)
        return who, len(data), time.time()-start, ''
    except Exception as error: return sheet.stem, 0, 0, repr(error)


if __name__ == '__main__':
    args = sys.argv[1:]; take = lambda flag, other: args[args.index(flag)+1] if flag in args else other
    out = Path(take('--out', root/'assets/pedestrians')); out.mkdir(parents=True, exist_ok=True)
    names = {a.upper() for a in args if a.upper().startswith('RF')}
    # RF330D has a custom Blender bake. Never replace it during a batch build.
    sheets = [s for s in sorted(SHEETS.glob('RF*.png'))
              if (s.stem[:6] in names if names else s.stem[:6] != 'RF330D')]
    with Pool(int(take('--jobs', 6))) as pool:
        done = pool.map(job, [(s, out) for s in sheets], chunksize=1)
    for who, size, _, error in done:
        if error: print(who, error)
    print(len([d for d in done if d[1]]), 'built,', sum(d[1] for d in done)//1024, 'KB')
    sys.exit(any(d[3] for d in done))
