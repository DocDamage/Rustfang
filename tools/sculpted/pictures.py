"""Reading, growing and blurring pictures with numpy alone, since Blender's Python has no cv2."""
import numpy as np
import OpenImageIO as oiio


def read(path, k):
    src = oiio.ImageBuf(str(path)); W, H = int(src.spec().width*k), int(src.spec().height*k)
    return np.clip(oiio.ImageBufAlgo.resize(oiio.ImageBufAlgo.channels(src, (0, 1, 2)), filtername='lanczos3', roi=oiio.ROI(0, W, 0, H, 0, 1, 0, 3)).get_pixels(oiio.FLOAT), 0, 1)


def _run(a, n, axis):
    """Sum over 2n+1 neighbours along one axis."""
    pad = [(0, 0)]*a.ndim; pad[axis] = (n+1, n); c = np.cumsum(np.pad(a, pad, 'edge'), axis, dtype='f8'); at = lambda i, j: tuple(slice(i, j) if x == axis else slice(None) for x in range(a.ndim))
    return (c[at(2*n+1, None)]-c[at(None, -2*n-1)]).astype('f4')


def blur(a, r):
    n = max(1, int(round(r)))
    for _ in range(3): a = _run(_run(a, n, 0), n, 1)/(2*n+1)**2
    return a


def dilate(a, r):
    """Of a mask, with a round brush: three square passes, turned by blurring in between."""
    n = max(1, int(round(r/2)))
    for _ in range(2): a = (_run(_run(a, n, 0), n, 1) > .5).astype('f4')
    return a


def erode(a, r): return 1-dilate(1-a, r)
