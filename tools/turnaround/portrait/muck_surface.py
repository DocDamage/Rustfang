"""Small-scale variation for skin, cloth and stained hardware."""
import numpy as np

from kit import smooth


def noise(x, y, z, scale):
    ps = np.broadcast_arrays(x*scale, y*scale, z*scale)
    ix, iy, iz = (np.floor(p) for p in ps)
    a, b, c = (smooth(p-i) for p, i in zip(ps, (ix, iy, iz)))

    def at(dx, dy, dz):
        q = (ix+dx)*93.718+(iy+dy)*157.413+(iz+dz)*39.223
        f = np.sin(q)*8747.325
        return f-np.floor(f)

    def row(dy, dz):
        return at(0, dy, dz)*(1-a)+at(1, dy, dz)*a

    front = row(0, 0)*(1-b)+row(1, 0)*b
    rear = row(0, 1)*(1-b)+row(1, 1)*b
    return 2*(front*(1-c)+rear*c)-1


def film(sample, x, y, spread=7):
    """Lift detail from the photo while keeping its soft key light out of the atlas."""
    detail = sample(x, y)
    soft = (sample(x-spread, y)+sample(x+spread, y)+sample(x, y-spread)+sample(x, y+spread))*.25
    return detail, detail-soft
