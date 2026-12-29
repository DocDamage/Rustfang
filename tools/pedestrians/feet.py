"""Tells the near leg from the far one in the side drawings.

The far foot is drawn a little ahead, so its toe looks out from behind the near one, and often the front of its trouser
leg does too. Taken for one leg, that is a shoe with two toes. The near leg has a pen line of its own inside the outline
of the pair; this follows it down."""
import numpy as np
from measure import smooth

STEP = .5                                              # of a pixel of the sheet, forward and back


def near_edge(b, side, first, last, least, most):
    """Follows the line `least` to `most` pixels inside the front of rows `first` to `last`. Gives how far inside it
    is on each row, how dark it is (`sure`), the same as a share of the brightness beside it (`share`: on black boots no
    line can be much darker) and how much of the way there is one at all (`whole`)."""
    page = b.page; c, k, way = (b.c3, b.k3, -1) if side > 0 else (b.c2, b.k2, 1)
    if last-first < 8: return None
    rows = np.arange(first, last); py = np.clip(np.round(b.at(b.ys[rows], k)).astype(int), 0, page.solid.shape[0]-1)
    z = np.arange(-20., b.tall*.2, STEP); px = np.clip(c+way*z*k, 1, page.solid.shape[1]-2)
    solid = page.solid[py[:, None], np.round(px).astype(int)]
    front = np.array([z[np.flatnonzero(s)[-1]] if s.any() else np.nan for s in solid])
    if np.isnan(front).any() or most-least < 1.: return None
    front = np.minimum(front, b.zf[rows]+b.tall*.02); deep = float(np.median(front-np.array([z[np.flatnonzero(s)[0]] for s in solid])))
    light = page.rgb.max(2); inside = np.arange(least, most, STEP)

    def at(off):
        x = np.clip(c+way*(front[:, None]-off)*k, 1, light.shape[1]-2); i = np.floor(x).astype(int); f = x-i
        return light[py[:, None], i]*(1-f)+light[py[:, None], i+1]*f
    here = at(inside[None]); ridge = np.minimum(at(inside[None]-2.6), at(inside[None]+2.6))-here
    ridge = np.clip(ridge, -.05, .3)
    # The best unbroken way down, no more than two pixels sideways on a row.
    total = ridge[0].copy(); came = []
    for r in ridge[1:]:
        reach = np.stack([np.pad(total, (4, 4), constant_values=-9)[4+s:len(total)+4+s]-.012*abs(s) for s in range(-4, 5)])
        pick = reach.argmax(0); came.append(pick-4); total = reach.max(0)+r
    path = [int(total.argmax())]
    for step in reversed(came): path.append(int(path[-1]+step[path[-1]]))
    path = np.clip(path[::-1], 0, len(inside)-1); strong = ridge[np.arange(len(rows)), path]
    beside = at(inside[path][:, None]+6.)[:, 0]; share = strong.mean()/max(float(np.median(beside)), .1)
    # How much of the way there is a line at all, judged against the brightness next to it.
    whole = float((strong > .16*np.maximum(beside, .1)).mean())
    # The far leg is drawn in shadow. How bright it is, against the near one.
    line = inside[path][:, None]; t = np.linspace(.35, .75, 5)[None]
    shade = float(np.median(np.median(at(line*t), 1)/np.maximum(np.median(at(line+np.arange(3., 9.)[None]), 1), .04)))
    wander = float(np.abs(np.diff(smooth(inside[path], 2))).mean())
    return dict(rows=rows, inside=inside[path], front=front, sure=float(strong.mean()), share=float(share), whole=whole, shade=shade, wander=wander,
                parts=min(float(p.mean()) for p in np.array_split(strong, 3)), depth=float(inside[path].mean())/max(deep, 1.))


def near_legs(b):
    """For each side, what to take off the front of every row, in pixels, and that part of the page."""
    n = len(b.ys); out = {side: (np.zeros(n), np.zeros(b.page.solid.shape, bool)) for side in (1, -1)}
    told = b.fix.get('far')                            # what someone saw on the sheet, where this cannot tell
    if hasattr(b, 'equipment') or told is False: return out
    ankle = n-int(b.tall*.062); hem = b.hem-b.top; skirt = b.step > .1
    first = max(int(b.tall*.68), hem+4 if skirt else 0); last = ankle-int(b.tall*.03); seen = {}

    def look(first, last, least, most, good, apart=.016):
        pair = [near_edge(b, side, first, last, least, most) for side in (1, -1)]
        # Both drawings show the same stance, so a line in only one of them is a seam or a shadow.
        ok = all(pair) and abs(np.mean(pair[0]['inside'])-np.mean(pair[1]['inside'])) < b.tall*apart and good(*pair)
        return pair if ok else None

    def mean(pair, key): return (pair[0][key]+pair[1][key])/2
    sole = n-int(b.tall*.012); high = n-int(b.tall*.13); near = b.tall*.015

    def trousers(*pair):
        # A pen line all the way down, steady, with the far leg darker in front of it. Creases, hair, socks and lacing are
        # broken, wander about, or have the same colour on both sides.
        whole = mean(pair, 'whole'); clear = whole > .95
        return (whole > .7 and mean(pair, 'sure') > .055 and mean(pair, 'wander') < (.4 if clear else .33)
                and mean(pair, 'shade') < (.95 if clear else .9) and mean(pair, 'depth') < .5)
    if isinstance(told, tuple):
        # How far ahead the far trouser leg and the far shoe are, read off the sheet.
        leg, shoe = told; sure = lambda *pair: True
        if leg: seen['leg'] = look(first, last, max(leg-near, 3.), leg+near, sure, 1.)
        start = leg or shoe; seen['boot'] = look(high, ankle, max(min(start, shoe)-near, 3.5), max(start, shoe)+near, sure, 1.)
        seen['shoe'] = look(ankle, sole, max(shoe-near, 3.), shoe+near, sure, 1.)
    elif last-first > b.tall*.08:
        seen['leg'] = look(first, last, 5., b.tall*.05, trousers) or look(first, last, b.tall*.045, b.tall*.1, trousers)
    # Where the far shoe shows, its line runs unbroken from the ankle on over the toe, equally far ahead all the way.
    # Laces, toe caps and creases do not.
    leg = seen.get('leg'); far = leg and np.mean([np.median(q['inside'][-12:]) for q in leg])

    def shaft(*pair):
        if told: return told is True
        if mean(pair, 'whole') < .75 or min(q['whole'] for q in pair) < .6 or mean(pair, 'wander') > .55: return False
        # On from the line down the trousers; without one, not so deep that it could be the lacing.
        return abs(np.mean([np.median(q['inside'][:8]) for q in pair])-far) < near if leg else max(q['depth'] for q in pair) < .36
    boot = None if isinstance(told, tuple) else look(high, ankle, 3.5, max(b.tall*.06, far+near if leg else 0), shaft, .0145)
    if boot:
        ahead = np.mean([np.median(q['inside'][-8:]) for q in boot])
        seen['shoe'] = look(ankle, sole, max(ahead-near, 3.5), ahead+near, lambda *pair: told is True or mean(pair, 'whole')+mean(boot, 'whole') > 1.46 and mean(pair, 'share') > .2)
        if seen['shoe']:
            seen['boot'] = boot
            if not seen.get('leg'):
                top = n-int(b.tall*.24); ahead = np.mean([np.median(q['inside'][:8]) for q in boot])
                if top > hem-b.tall*.02 or not skirt:
                    seen['leg'] = look(top, high, max(ahead-near, 3.5), ahead+near, lambda *pair: min(q['whole'] for q in pair) > .7)
    if not seen.get('shoe') and told != 'leg':
        # Bare ankles and long skirts: only the shoes to go by.
        band = (max(far-near, 3.5), far+near) if leg else (5., b.tall*.045)
        seen['shoe'] = look(ankle, sole, *band, lambda *pair: told is True or min(q['sure'] for q in pair) > .085 and
                            min(q['parts'] for q in pair) > .045 and min(q['whole'] for q in pair) > .65)
    seen = {k: v for k, v in seen.items() if v}
    if 'leg' in seen and 'boot' in seen:
        for q, leg in zip(seen['boot'], seen['leg']):
            keep = q['rows'] > leg['rows'][-1]
            for key in ('rows', 'inside', 'front'): q[key] = q[key][keep]
    for i, side in enumerate((1, -1)):
        off, gone = out[side]; found = [seen[k][i] for k in ('leg', 'boot', 'shoe') if k in seen]
        if not found: continue
        rows = np.concatenate([q['rows'] for q in found]); inside = np.concatenate([smooth(q['inside'], 2) for q in found])
        front = np.concatenate([q['front'] for q in found]); top, end = rows[0], rows[-1]; at = np.arange(n)
        if 'shoe' in seen: end = n-1
        off[:] = np.interp(at, rows, inside); front = np.interp(at, rows, front)
        off *= np.clip((at-top+12)/12, 0, 1)*np.clip((end+12-at)/12, 0, 1)
        c, k, way = (b.c3, b.k3, -1) if side > 0 else (b.c2, b.k2, 1)
        for r in range(top, end+1):
            y = int(round(float(b.at(b.ys[r], k)))); lo, hi = sorted((c+way*(front[r]-off[r]-1.5)*k, c+way*(front[r]+3)*k))
            gone[y, max(int(lo), 0):int(hi)+1] = True
    return out
