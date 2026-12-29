"""Sample the RF25 paint in game UV space for the sculpt baker."""
import gzip
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import OpenImageIO as oiio

from relief import pen, ramp

DRIVERS = Path(__file__).resolve().parents[2] / 'assets/drivers'


class Paint:
    def __init__(self, id):
        # The separate WebP is a portrait. The actual atlas ends the RF25 file.
        raw = gzip.decompress((DRIVERS / (id + '.rfm')).read_bytes())
        if raw[:4] != b'RF25':
            raise ValueError(f'{id} has no RF25 atlas')
        n = int.from_bytes(raw[4:8], 'little')
        size = json.loads(raw[8:8+n])['texture']
        with TemporaryDirectory() as folder:
            path = Path(folder) / 'atlas.webp'
            path.write_bytes(raw[-size:])
            img = oiio.ImageBuf(str(path))
            pixels = img.get_pixels(oiio.FLOAT)
            if pixels is None:
                raise ValueError(f'{id}: {img.geterror()}')
            self.rgb = pixels[..., :3]
            img.clear()


def _soft(a, sigma):
    """Seven-tap relief.gauss, pairing the symmetric taps for full-size atlases."""
    k = np.exp(-.5*(np.arange(4)/sigma)**2).astype('f4')
    k /= k[0] + 2*k[1:].sum()
    h, w = a.shape
    p = np.pad(a, ((3, 3), (0, 0)), mode='edge')
    v = a*k[0]
    for i in range(1, 4):
        v += (p[3-i:h+3-i] + p[3+i:h+3+i])*k[i]
    p = np.pad(v, ((0, 0), (3, 3)), mode='edge')
    out = v*k[0]
    for i in range(1, 4):
        out += (p[:, 3-i:w+3-i] + p[:, 3+i:w+3+i])*k[i]
    return out


def finish(rgb, features):
    """As in relief.carve, convert pen lines to creases and keep facial detail.

    RF25 packs unrelated surfaces just six texels apart. Limit the colour
    filter to a three-texel radius (one gutter), even on the largest sheet.
    """
    rgb = np.asarray(rgb, 'f4')
    cloth = 1 - np.asarray(features, 'f4')
    ink = pen(rgb) * cloth
    weight = (1.0001 - ink)**2
    norm = _soft(weight, .98)
    clean = np.empty_like(rgb)
    for k in range(3):
        c = rgb[..., k]
        clean[..., k] = c + ink*(_soft(c*weight, .98)/norm - c)

    # Lift short strokes of shadow without lightening broad dark panels.
    light = clean.max(2) + .001
    tone = np.log(light / _soft(light, .98))
    tone *= ramp(np.abs(tone), .65, .25) * cloth
    clean *= np.exp(-.60*tone)[..., None]
    height = _soft(.80*tone - .75*ink, .8) * cloth
    return np.clip(clean, 0, 1), height
