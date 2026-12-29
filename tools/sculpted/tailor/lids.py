"""Looks through people from stage.py for clothes that are blocks: a flat lid across the hem where there should be an opening.
python lids.py FOLDER_OR_FILES...   prints the kinds of garment that have one, how often, and somebody to look at."""
import collections
import glob
import sys
from pathlib import Path
import numpy as np


def lids(path):
    z = np.load(path)
    for k in z.files:
        if not k.endswith('|hang') or str(z[k]) in ('head', 'hair', 'shin', 'fore', 'throat'): continue
        n = k[:-5]; P, T = z[n+'|P'].astype(float), z[n+'|T']
        if len(T) < 1500: continue
        low = P[:, 1].min(); near = P[P[:, 1] < low+.03]
        # each half by itself, so that two sleeves or two trouser legs are not taken for one wide opening
        for side in ((0,) if np.abs(near[:, 0]).min() < .02 else (1, -1)):
            q = near if side == 0 else near[near[:, 0]*side > 0]
            if len(q) < 20: continue
            box = np.ptp(q[:, [0, 2]], axis=0).prod(); c = P[T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0])/2; a = np.linalg.norm(f, axis=1); m = c.mean(1)
            on = (m[:, 1] < low+.055) & (np.abs(f[:, 1]) > .8*a) & ((m[:, 0]*side > 0) if side else True); lid = a[on & (f[:, 1] < 0)].sum()
            if box > .006 and lid > .4*box: yield n, round(lid/box, 2), round(box*1e4)


if __name__ == '__main__':
    files = [f for a in sys.argv[1:] for f in (sorted(glob.glob(a+'/rf*.npz')) if Path(a).is_dir() else [a])]; found = collections.defaultdict(list)
    for f in files:
        try: [found[n.split('.')[0]].append((Path(f).stem, r, b)) for n, r, b in lids(f)]
        except Exception as e: print(Path(f).stem, 'cannot be read:', e)
    print(len(files), 'people')
    for n, q in sorted(found.items(), key=lambda t: -len(t[1])): print(f'{n:24s} {len(q):5d}  e.g.', *q[:3])
