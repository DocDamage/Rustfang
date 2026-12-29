"""The Ash Marauder. Keep Sal's fracture, jaw hinge and lids, but tense the brow and crop the sides."""
import numpy as np
from .sal import head, fade, g
from .pigment import face, blend


def scar(x, y):
    # An old split over the left eyebrow, including the raised margins and smaller branches.
    seam = x-139+.45*(y-394)-4*np.sin(.072*y)-2*np.sin(.18*y)
    mark = g(seam, 5.7)*fade(y, 241, 288)*fade(y, 416, 393)
    mark += .83*g(seam-.78*(y-332), 3.3)*g(y-315, 24)
    mark += .67*g(seam+.86*(y-302), 3.9)*g(y-295, 20)
    return np.minimum(mark, 1)


def boxer():
    grid = head()
    x, y, d, c = [grid.attrs[k] for k in ('x', 'y', 'd', 'c')]
    u = abs(x)
    front = fade(c, .25, .76)
    # Carry the oral seam with the lip corners and draw down the inner ends of the brows.
    drop = 6*g(u-97, 56)*g(y-650, 43)
    drop += (10*g(u-46, 43)-4*g(u-127, 47))*g(y-381, 27)
    p = grid.P
    p[..., 1] -= .00029*front*drop
    p[..., 2] += .0019*front*(g(u-77, 50)*g(y-391, 22)+.5*scar(x, y))
    # Cut away the roll beside the temple, ending at the ear. Taper the nape.
    buzz = fade(u, 134, 231)*fade(y, 428, 200)
    p[..., 0] *= 1-.108*buzz
    p[..., 1] += .008*fade(y, 171, 0)
    p[..., 2] -= .015*g(y-118, 74)*front
    p[..., 2] -= .011*buzz*front
    p[..., 2] += .009*fade(d, 1350, 1490)*fade(y, 277, 458)
    return grid


def weather(sample, t):
    x, y, d, c = [t.get(k) for k in ('x', 'y', 'd', 'c')]
    col = face(sample, t)
    front = fade(c, .27, .79)
    u = abs(x)
    # Crop follows the temple to the ear. Combine dark roots with stubble sampled from the chin.
    edge = 186+40*fade(y, 152, 376)
    buzz = fade(u, edge-11, edge+12)*fade(y, 166, 241)*fade(y, 515, 385)
    buzz += fade(d, 1182, 1356)*fade(y, 225, 292)*fade(y, 624, 513)
    stubble = sample(437+48*np.sin(.044*d+.015*x), 731+24*np.sin(.063*y))
    pore = (.5+.5*np.cos(2.2*x+.58*d+2.4*np.sin(y))**3)
    roots = col*.49+stubble*(.12+.35*pore[..., None])
    col = blend(col, roots, np.minimum(1, buzz))
    # Use the skin's own variation under the healed tissue and accumulated soot.
    old = scar(x, y)*front
    bruise = g(x-156, 61)*g(y-361, 104)*front
    col *= 1-bruise[..., None]*np.array([.16, .47, .36])
    col = blend(col, col*.62+np.array([.35, .129, .075]), old*.83)
    soot = .52*g(x+173, 44)*g(y-533, 86)+.39*g(x-138, 71)*g(y-487, 32)
    return col*(1-(soot*front*(.82+.18*pore))[..., None])
