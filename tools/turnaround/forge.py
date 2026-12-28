"""Builds a machine: blender -b --factory-startup -P forge.py -- hellblock [--out FILE] [--blend] [--draft]
A name ending in -alt builds the alternate, from the same spec and its own half of the sheet."""
import importlib, sys, tempfile, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]; sys.path.insert(0, str(HERE))
import bpy
import OpenImageIO as oiio

DRAWN, NIGHT = REPO/'docs/images/vehicles/turnarounds', REPO/'docs/images/drivers/nightmares/Sheets'
NIGHTMARES = ('whistlestop', 'mayfly', 'dock-brawler', 'tall-order', 'blue-note', 'scent-trail', 'honey-run', 'vesper', 'prometheus', 'baker-street', 'whistlestop-ii', 'mayfly-ii')


def drawing(base, alt):
    """The sheet a machine is drawn on. A Nightmare has two: its row of vehicles is put above its row of robots."""
    if base not in NIGHTMARES: return next(DRAWN.glob(f'[0-9][0-9]-{base}.webp'))
    n = NIGHTMARES.index(base)+1; rows = [oiio.ImageBuf(str(NIGHT/f'{n:02}_{kind}.png')) for kind in ('Vehicles', 'Robots')]; W, H = rows[0].spec().width, rows[0].spec().height//2; page = oiio.ImageBuf(oiio.ImageSpec(W, 2*H, 3, 'uint8'))
    for i, row in enumerate(rows): oiio.ImageBufAlgo.paste(page, 0, i*H, 0, 0, oiio.ImageBufAlgo.cut(row, roi=oiio.ROI(0, W, alt*H, (alt+1)*H, 0, 1, 0, 3)))
    out = Path(tempfile.gettempdir())/f"rustfang-sheet-{base}{'-alt' if alt else ''}.png"; newest = max(p.stat().st_mtime for p in NIGHT.glob(f'{n:02}_[VR]*.png'))
    if not out.exists() or out.stat().st_mtime < newest: page.write(str(out))
    return out


args = sys.argv[sys.argv.index('--')+1:]; id = args[0]; at = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(args[args.index('--out')+1]) if '--out' in args else REPO/'assets/machines'/(id+'.rfm'); out.parent.mkdir(parents=True, exist_ok=True)
import machine as kit; kit.Machine.draft = '--draft' in args
base = id.removesuffix('-alt'); spec = importlib.import_module('machines.'+base.replace('-', '_')); more = dict(alt=True) if id != base else {}
machine = spec.build(drawing(base, id != base), out, **more)
if '--blend' in args: machine.blend(REPO/'art/machines'/(id+'-forged.blend'))
print('built in', round(time.time()-at, 1), 's')
