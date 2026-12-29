"""Finds the near hand in each side drawing. That is where the fingers are drawn; from the front a hand is seen edge on."""
import numpy as np
from page import blur, grow, label

STEP = .5                                              # of a pixel of the sheet, along the hand's breadth


def skin(b, side):
    """The hand's colour, from the front drawing."""
    arm = b.limbs[side]; end = arm['end']; seen = []
    for i in range(end-int(b.tall*.07), end-6):
        p, q = sorted((b.cx+side*(arm['inner'][i]+3), b.cx+side*(arm['outer'][i]-3)))
        if q-p > 2: seen.append(b.page.rgb[b.ys[i], int(p):int(q)+1])
    return np.median(np.concatenate(seen), axis=0) if seen else None


def alike(rgb, tone, hue_off, dark):
    total = rgb.sum(-1); light = total/max(tone.sum(), 1e-3)
    hue = np.abs(rgb/np.maximum(total[..., None], 1e-3)-tone/max(tone.sum(), 1e-3)).max(-1)
    return (hue < hue_off) & (light > dark) & (light < 1.55)


def find(b, side):
    """Looks for skin first. Against tan trousers only its lighter part tells it apart, and may hang further off."""
    if b.limbs[side]['palm'] is None or hasattr(b, 'equipment'): return None
    tone = skin(b, side)
    if tone is None: return None
    return search(b, side, tone, .06, .5, .062) or search(b, side, tone, .018, .87, .095)


def search(b, side, tone, hue_off, dark, room):
    """Rows from the wrist to the fingertips, how far the hand reaches back and forward on each, and its picture with
    whatever is behind it painted out. None where it can't be told from the clothes."""
    arm = b.limbs[side]; end = arm['end']
    c, k, way = (b.c3, b.k3, -1) if side > 0 else (b.c2, b.k2, 1)
    rows = np.arange(end-int(b.tall*.115), end+9); z = arm['palm']+np.arange(-b.tall*room, b.tall*room, STEP)
    px = np.clip(c+way*z*k, 1, b.page.rgb.shape[1]-2); py = np.clip(b.at(b.top+rows, k), 1, b.page.rgb.shape[0]-2)
    x0, y0 = px.astype(int), py.astype(int); fx, fy = (px-x0)[None, :, None], (py-y0)[:, None, None]; art = b.page.rgb
    art = (art[y0[:, None], x0]*(1-fx)+art[y0[:, None], x0+1]*fx)*(1-fy)+(art[y0[:, None]+1, x0]*(1-fx)+art[y0[:, None]+1, x0+1]*fx)*fy
    like = alike(art, tone, hue_off, dark); areas = label(like)
    if not areas.max(): return None
    size = np.bincount(areas.ravel()); size[0] = 0; hand = areas == size.argmax()
    for n in np.flatnonzero(size > 24):                 # fingers cut off by their own pen lines
        part = areas == n
        if (grow(part, 4) & hand).any() and np.nonzero(part)[0].mean() > len(rows)*.45: hand = hand | part
    if hue_off < .03 and np.abs(np.median(art[hand], axis=0)-tone).max() > .12: return None      # cloth of nearly that colour
    on = np.flatnonzero(hand.sum(1) > 4)
    if len(on) < len(rows)*.55: return None
    tip = on[-1]
    if tip < len(rows)-20: return None
    lo = np.full(len(rows), np.nan); hi = lo.copy()
    for i in on:
        q = np.flatnonzero(hand[i]); lo[i], hi[i] = z[q[0]]-1, z[q[-1]]+1
    known = np.flatnonzero(~np.isnan(lo)); at = np.arange(len(rows))
    lo, hi = np.interp(at, known, lo[known]), np.interp(at, known, hi[known])
    broad = float(np.median((hi-lo)[max(tip-int(b.tall*.075), 0):tip-6]))
    if not b.tall*.03 < broad < b.tall*.085: return None
    # Dark lines between the fingers stay. Cloth and paper seen between them take the colour of the hand.
    # The outline round the hand goes too, or the fingertips turn black.
    inside = (z[None] > lo[:, None]+2.5) & (z[None] < hi[:, None]-2.5) & (at[:, None] < tip-4)
    keep = hand | ((art.max(-1) < .34) & grow(hand, 3) & inside); color = np.where(keep[..., None], art, 0.); have = keep.copy()
    for _ in range(60):
        near = grow(have) & ~have
        if not near.any(): break
        total = sum(np.roll(color, s, a) for a in (0, 1) for s in (-1, 1)); count = sum(np.roll(have, s, a) for a in (0, 1) for s in (-1, 1))
        color[near] = total[near]/np.maximum(count[near], 1)[:, None]; have |= near
    ink = (color.max(-1) < .72*np.median(color[hand].max(-1)))[..., None]; plain = np.where(ink, np.median(color[hand], axis=0), color)
    gone = np.zeros(b.page.solid.shape, bool); j, i = np.nonzero(hand | ((z >= lo[:, None]) & (z <= hi[:, None]) & (at[:, None] >= on[0]) & (at[:, None] <= tip))); gone[y0[j], x0[i]] = True
    return dict(first=int(rows[on[0]]), gone=gone, rows=rows, z=z, lo=lo, hi=hi, tip=int(rows[tip]), art=color, soft=blur(blur(plain, 5), 4), broad=broad)
