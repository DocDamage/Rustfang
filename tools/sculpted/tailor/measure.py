"""Reads everyone's sizes off their turnaround sheet, with the cut-outs the game's own pedestrian builder makes:
heights of the fork, neck, hem and shoulder; half widths and depths of the body from fork to neck; widths of arms and legs.
Sizes only: shapes, clothes and colours are modelled by hand. Run with Blender's Python: measure.py out.json [jobs]"""
import json
import os
import sys
from multiprocessing import Pool
from pathlib import Path
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
ROOT = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(ROOT/'tools'/'pedestrians'))
import numpy as np
SHEETS = ROOT/'docs'/'images'/'pedestrians'/'turnarounds'


def one(sheet):
    from equipment import body_for
    from fixes import FIXES
    from page import Page
    from shape import METRES
    who = sheet.stem[:6]; fix = FIXES.get(who, {})
    try:
        b = body_for(Page(sheet, **{k: fix[k] for k in ('holes', 'keep') if k in fix}), who, fix); mm = METRES*1000*(.965 if sheet.stem.rsplit('_', 1)[-1][0] == 'F' else 1.02); g = b.top+b.tall; high = lambda y: round(float((g-y)*mm)); r = lambda v: [round(float(q)) for q in v]
        at = lambda v, y: np.interp(y, b.ys, v); body = np.linspace(b.fork-3, b.neck+4, 16); half = (b.edges[-1]+b.edges[1])/2; legs = np.linspace(b.fork+6, g-22, 9); lo, hi = b.outer; arms = []
        for side in (-1, 1):
            a = b.limbs[side]; ys = np.linspace(a['joint'][1]+6, b.top+a['end'], 9); arms.append(np.interp(ys, b.ys, a['outer']-a['inner']))
        leg = (at(hi-lo, legs)/2-(at(b.inner[1], legs)-at(b.inner[0], legs))/2)/1
        return dict(who=who, name=sheet.stem[7:], tall=high(b.top), neck=high(b.neck), fork=high(b.fork), hem=high(b.hem), shoulder=high(min(b.limbs[s]['joint'][1] for s in (-1, 1))), z=[high(y) for y in body], half=r(at(half, body)*mm), back=r(at(b.zb, body)*mm), front=r(at(b.zf, body)*mm), arm=r(np.mean(arms, 0)*mm), leg=r(leg*mm), legz=[high(y) for y in legs])
    except Exception as e: return dict(who=who, name=sheet.stem[7:], error=f'{type(e).__name__}: {e}')


if __name__ == '__main__':                                # keeps what is already in the file, and saves as it goes
    out = Path(sys.argv[1]); jobs = int(sys.argv[2]) if len(sys.argv) > 2 else 6; got = json.loads(out.read_text('utf8')) if out.exists() else {}
    save = lambda: out.write_text('{\n'+',\n'.join(f'"{k}": '+json.dumps(got[k], separators=(',', ':')) for k in sorted(got))+'\n}\n', encoding='utf8')
    with Pool(jobs) as pool:
        for i, g in enumerate(pool.imap_unordered(one, [s for s in sorted(SHEETS.glob('RF*.png')) if s.stem[:6].lower() not in got], chunksize=4)):
            got[g['who'].lower()] = g
            if i % 100 == 99: save(); print(i+1, flush=True)
    save(); print(len(got), 'measured;', [(g['who'], g['error']) for g in got.values() if 'error' in g])
