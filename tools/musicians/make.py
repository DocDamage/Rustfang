"""Builds the musicians from their sheets. Run with Blender's own Python, from the root of the project:

    python.exe tools/musicians/make.py [mu-gilt-vesper ...] [--jobs 2] [--look folder]

Writes assets/pedestrians/<id>.rfp for each, in the format of the pedestrians. With --look it draws who was found on each
sheet instead: pink is paper seen between limbs, and the rows and columns are those `holes` and `keep` are given in."""
import os, sys
from multiprocessing import Pool
from pathlib import Path
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
here = Path(__file__).resolve().parent; root = here.parent.parent
sys.path[:0] = [str(here), str(here.parent/'pedestrians')]
import numpy as np
import OpenImageIO as oiio
import solo_1, solo_2, vol_1, vol_2
from build import pack
from measure import Body
from paint import paint
from shape import Shape
from stage import Stage

SHEETS = root/'docs/images/musicians'
ACTS = {**vol_1.ACTS, **solo_1.ACTS, **vol_2.ACTS, **solo_2.ACTS}
MEMBERS = {who: (SHEETS/sheet, about) for sheet, members in ACTS.values() for who, about in members.items()}


class Performer(Body):
    def _arms(self, front):
        """Wide trousers stand apart from each other just as an arm does, so an arm ends where its inside jumps."""
        super()._arms(front)
        if 'arms' in self.fix: return
        for arm in self.arms.values():
            on = np.flatnonzero(arm['apart']); half = on[len(on)//2:]; inner = arm['inner']; last = None
            for i in half:
                if last is not None and abs(inner[i]-inner[last]) > 9+2*(i-last): arm['apart'][i:] = False; break
                last = i
        # Hands hang at the same height. One that touches the trousers is as wide as the other.
        arms = sorted(self.arms.values(), key=lambda arm: np.flatnonzero(arm['apart'])[-1] if arm['apart'].any() else 0)
        short, long = arms; on, to = (np.flatnonzero(arm['apart']) for arm in arms)
        if len(on) < 6 or to[-1]-on[-1] < 8: return
        i = np.arange(on[-1]+1, to[-1]+1); wide = np.interp(i, to, (long['outer']-long['inner'])[to])
        short['inner'][i] = short['outer'][i]-wide; short['apart'][i] = True
        short['trunk'][i] = np.minimum(short['inner'][i]-1, np.interp(i, to, long['trunk'][to]))


def page_of(who):
    sheet, about = MEMBERS[who]
    return Stage(sheet, about['box'], about['cuts'], **{k: about[k] for k in ('holes', 'keep', 'drop', 'pockets', 'floor', 'ruled', 'turned', 'sides', 'crossed',
                                                               'fray') if k in about})


def make(who):
    about = MEMBERS[who][1]; body = Performer(page_of(who), about.get('fix', {})); shape = Shape(body)
    atlas, strips = paint(shape); scale = about['height']/body.tall
    P = shape.parts['trunk']; low = P[P[:, 0, 1] > shape.hip-60]; shape.girth = float(np.abs(low[..., 0]).max())
    return pack(shape, atlas, strips, scale)


def look(who, folder):
    page = page_of(who); out = page.rgb.copy(); h, w = page.solid.shape
    out[~page.solid] = out[~page.solid]*.25+np.array([.3, .5, .9])*.6; out[page.pockets] = [1, .2, .7]
    out[page.ground-1] = [0, .6, 0]
    for x in range(0, w, 50): out[:4 if x % 100 else 10, x] = 0
    for y in range(0, h, 50): out[y, :4 if y % 100 else 10] = 0
    image = oiio.ImageBuf(oiio.ImageSpec(w, h, 3, oiio.UINT8)); image.set_pixels(oiio.ROI(0, w, 0, h),
                                                                                np.ascontiguousarray((out.clip(0, 1)*255).astype('u1')))
    image.write(str(folder/f'{who}.png'))


def job(args):
    who, folder = args
    try:
        if folder: look(who, folder); return who, 1, ''
        data = make(who); (root/'assets/pedestrians'/f'{who}.rfp').write_bytes(data); return who, len(data), ''
    except Exception as error: return who, 0, repr(error)


if __name__ == '__main__':
    args = sys.argv[1:]; take = lambda flag, other: args[args.index(flag)+1] if flag in args else other
    folder = take('--look', None)
    if folder: folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    names = [a for a in args if a in MEMBERS] or list(MEMBERS)
    with Pool(min(len(names), int(take('--jobs', 2)))) as pool:
        done = pool.map(job, [(who, folder) for who in names], chunksize=1)
    for who, size, error in done: print(who, error or f'{size//1024} KB' if not folder else error or 'drawn')
    sys.exit(any(error for *_, error in done))
