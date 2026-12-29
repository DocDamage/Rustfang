"""Where the turnaround sheet of every machine is."""
import tempfile
from pathlib import Path
import OpenImageIO as oiio

REPO = Path(__file__).resolve().parents[2]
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
