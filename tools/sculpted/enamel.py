"""Convert the spec's per-panel projections to one RGBA decal and one tangent relief atlas."""
import numpy as np
import OpenImageIO as oiio
import machine as kit
from pictures import read
from relief import ramp, gauss

class Enamel(kit.Sheet):
    HOODS = {}

    def __init__(self, path, scale=1.85, **_):
        # Sample at native resolution, allocating extra texels only to the painted panels.
        self.k = scale
        rgb = read(path, 1)
        self.flat = np.dstack((rgb, np.ones(rgb.shape[:2], 'f4')))
        self.paper = np.median(rgb[4:12, :rgb.shape[1]//3].reshape(-1, 3), axis=0)

    def burns(self, *_):
        return True

    def patch(self, x0, y0, x1, y1, w, h):
        k = self.k
        rgb = super().patch(x0/k, y0/k, x1/k, y1/k, w, h)[..., :3].astype('f4')
        luma = rgb @ np.array([.30, .59, .11], 'f4')
        # Keep the original colour of insignia and thin ink strokes. Remove broad
        # cast shadows so the panel can turn in the light during transformation.
        contrast = luma - gauss(luma, 2.3)
        sat = np.ptp(rgb, axis=2)
        mark = ramp(sat, .17, .48)*ramp(rgb.max(2), .38, .76)
        line = ramp(-contrast, .025, .23)
        glint = ramp(contrast, .05, .29)
        strength = (.13 + .40*mark + .56*line + .36*glint)
        alpha = np.minimum(.88, strength)*ramp(abs(rgb-self.paper).max(2), .05, .16)
        return np.dstack((rgb, alpha))


def pack(machine, charts, path, light):
    # Group 512px charts in a square. Tag zero preserves UVs on mirrored metal.
    pages = machine.atlas
    if not pages:
        return []
    n = int(np.ceil(np.sqrt(len(pages))))
    size = 512*n
    colour = np.zeros((size, size, 4), 'f4')
    for i, page in enumerate(pages):
        y, x = divmod(i, n)
        colour[y*512:(y+1)*512, x*512:(x+1)*512] = page
    for group in charts.values():
        for i, (mask, uv, index) in enumerate(group):
            y, x = divmod(index, n)
            group[i] = mask, (uv+[x, y])/n, 0

    limit = 768 if light else 1152
    if size > limit:
        buf = oiio.ImageBuf(oiio.ImageSpec(size, size, 4, 'float'))
        buf.set_pixels(buf.roi, colour)
        colour = oiio.ImageBufAlgo.resize(buf, roi=oiio.ROI(0, limit, 0, limit, 0, 1, 0, 4)).get_pixels(oiio.FLOAT)
        size = limit
    colour = np.clip(colour, 0, 1)
    luma = colour[..., :3] @ np.array([.3, .59, .11], 'f4')
    alpha = colour[..., 3]
    grooves = np.clip(gauss(luma, 2.)-luma, -.14, .30)*alpha
    height = gauss((luma-.46)*alpha*.48-grooves*1.9, .82)
    dy, dx = np.gradient(height)
    gain = .5/np.sqrt(1+dx*dx+dy*dy)
    relief = np.dstack((.5-dx*gain, .5+dy*gain, 1-np.maximum(0, grooves)*.85))
    # WebP stores alpha losslessly. Quantize only coverage, keeping embossed edges smooth.
    colour[..., 3] = np.rint(alpha*31)/31
    pics = []
    for data in (colour, relief):
        channels = data.shape[-1]
        img = oiio.ImageBuf(oiio.ImageSpec(size, size, channels, 'uint8'))
        img.set_pixels(img.roi, np.ascontiguousarray(data, 'f4'))
        img.specmod().attribute('compression', 'webp:86' if light else 'webp:93')
        tmp = path.with_suffix('.map.webp')
        if not img.write(str(tmp)):
            raise OSError(img.geterror())
        pics.append(tmp.read_bytes())
        tmp.unlink()
    return pics
