"""Turns a drawing into what a sculptor would need: its colours without pen lines or drawn shadows, and how high every
spot stands. Pen lines become creases, and what was shaded lies deeper than what was lit."""
import numpy as np


def slide(v, r, pick):
    for ax in (0, 1):
        pad = [(0, 0), (0, 0)]; pad[ax] = (r, r)
        v = pick(np.lib.stride_tricks.sliding_window_view(np.pad(v, pad, mode='edge'), 2*r+1, axis=ax), -1)
    return v


def gauss(a, s):
    a = np.asarray(a, 'f4'); r = int(3*s+1); k = np.exp(-(np.arange(-r, r+1)/s)**2/2).astype('f4'); k /= k.sum()
    for ax in (0, 1):
        pad = [(0, 0)]*a.ndim; pad[ax] = (r, r); b = np.pad(a, pad, mode='edge'); out = 0
        for i, q in enumerate(k): out = out+q*np.take(b, np.arange(i, i+a.shape[ax]), ax)
        a = out
    return a


def ramp(v, a, b): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)


def pen(rgb):
    """How much of each spot is pen line: thin, and nearly black. Brown checks on a shirt are not."""
    light = rgb.max(2); thin = np.maximum(slide(slide(light, 2, np.max), 2, np.min)-light, 0)
    return ramp(thin, .04, .20)*ramp(light, .62, .36)


def skin_like(rgb, tone):
    """How much a colour looks like this person's skin, in light or in shade."""
    light = rgb.max(2)+1e-3; hue = rgb/light[..., None]; mine = tone/max(tone.max(), 1e-3)
    off = hue-mine; off[..., 2] = np.where(off[..., 2] < 0, off[..., 2]*.4, off[..., 2])   # reddened skin is still skin
    return ramp(np.abs(off).max(2), .15, .06)*ramp(light/max(tone.max(), 1e-3), .38, .55)*ramp(light/max(tone.max(), 1e-3), 1.6, 1.35)


def carve(rgb, solid, features):
    """The colours and the height of a drawing. `features` marks faces, whose lines are eyes and lips and stay drawn."""
    solid = solid.astype('f4'); ink = pen(rgb)*solid; w = (((1-ink)*solid+1e-4)**2)[..., None]
    plain = rgb*(1-ink[..., None])+gauss(rgb*w, 1.6)/gauss(w, 1.6)*ink[..., None]
    light = plain.max(2)+1e-3; hue = plain/light[..., None]; sums = np.zeros_like(light); much = sums.copy()
    # The tone of a spot against that of the same cloth round it. Other cloth has another hue or is far off in light.
    for dy in range(-12, 13, 4):
        for dx in range(-12, 13, 4):
            q, s = np.roll(light, (dy, dx), (0, 1)), np.roll(solid, (dy, dx), (0, 1))
            off = np.abs(np.roll(hue, (dy, dx), (0, 1))-hue).max(2)
            a = np.exp(-(off/.10)**2-(np.log(q/light)/.7)**2-(dy*dy+dx*dx)/190.)*s; sums += a*np.log(q); much += a
    tone = np.log(light)-sums/np.maximum(much, 1e-6)
    flat = plain*np.exp(-tone*.70)[..., None]
    f = features[..., None]; drawn = rgb*np.exp(-np.maximum(tone, -.25)*.35*(1-ink))[..., None]
    color = np.clip(flat*(1-f)+drawn*f, 0, 1)
    height = (gauss(np.clip(tone, -.7, .5)*solid, .9)*.8-gauss(ink, .7)*.75)*(1-features)
    return color, height, ink
