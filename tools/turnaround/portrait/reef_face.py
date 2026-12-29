"""Salt-dark hair on Vivi's shared portrait."""
import numpy as np

from .gnash import head, ear, colour
from .pigment import blend
from .reef import features
from .sal import fade


def patina(sample, texel):
    base = colour(sample, texel)
    depth, y = texel.get('d'), texel.get('y')
    luma = base @ np.array([.24, .63, .13])
    crown = fade(y, 254, 159)
    nape = fade(depth, 1315, 1436)*fade(y, 700, 453)
    hair = np.maximum(crown, nape)*fade(luma, .12, .037)
    teal = luma[..., None]*np.array([.62, 1.03, .99])
    return blend(base, teal, hair)


def styled_features(f):
    start = len(f.grids)
    features(f)

    def teal(paint):
        return lambda t: paint(t)*np.array([.67, 1.06, .87])

    scalp = 0
    kept = f.grids[:start]
    for grid in f.grids[start:]:
        if grid.name == 'hair membrane':
            continue
        if grid.name == 'lock face':
            scalp += 1
            # The crown's fine strands are in the portrait atlas. Leave the swept side locks.
            if scalp <= 15:
                continue
        if grid.name.startswith('lock '):
            grid.paint = teal(grid.paint)
        if grid.name == 'lock body':
            x, y, z = np.moveaxis(grid.P, -1, 0)
            tail = fade(-z, .09, .28)
            x *= 1-.48*tail
            y -= .064*tail
            z *= 1-.17*tail
        kept.append(grid)
    f.grids = kept


def portrait(add):
    add(head(), (6, 6, 1696, 1010), patina)
    for i, side in enumerate((-1, 1)):
        add(ear(side), (1716, 6+i*316, 314, 303), lambda ref, t: ref(t.get('d'), t.get('h')))
