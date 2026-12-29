"""Paints a body from its sheet: each spot takes its colour from whichever drawing faces it."""
import numpy as np
from page import blur, grow, label
from shape import ATLAS, LAYOUT
from upper_body import ramp


def lookup(art, x, y):
    """Catmull-Rom at fractional pixels, which keeps the pen lines crisp."""
    h, w = art.shape[:2]; x, y = np.clip(x-.5, 1, w-3), np.clip(y-.5, 1, h-3)
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    def weights(f): return (-.5*f+f*f-.5*f**3, 1-2.5*f*f+1.5*f**3, .5*f+2*f*f-1.5*f**3, -.5*f*f+.5*f**3)
    wx, wy = weights(x-ix), weights(y-iy); total = 0
    for j in range(4):
        row = sum(wx[i][..., None]*art[iy+j-1, ix+i-1] for i in range(4)); total = total+wy[j][..., None]*row
    return np.clip(total, 0, 1)


def grid(P, rows, cols, v):
    """The tube at every texel: `v` is how far down the strip each ring sits."""
    at = (np.arange(rows)+.5)/rows; k = np.clip(np.searchsorted(v, at, 'right')-1, 0, len(v)-2)
    t = ((at-v[k])/np.maximum(v[k+1]-v[k], 1e-6)).clip(0, 1)[:, None, None]; Q = P[k]*(1-t)+P[k+1]*t
    c = (np.arange(cols)+.5)/cols*(P.shape[1]-1); j = np.clip(c.astype(int), 0, P.shape[1]-2); f = (c-j)[None, :, None]
    return Q[:, j]*(1-f)+Q[:, j+1]*f


def strip(P):
    """How far down its strip each ring sits: by height, so paint is spread evenly, with a little room for the caps."""
    step = np.maximum(np.abs(np.diff(P[..., 1].mean(1))), .25*np.linalg.norm(np.diff(P, axis=0), axis=2).mean(1))+.35
    v = np.r_[0, np.cumsum(step)]; return v/v[-1]


def beside(shape, x, y, z):
    """How far a spot on the trunk shows past the arm in the side drawings."""
    out = np.zeros(x.shape)
    for name, mine in (('armL', x > 0), ('armR', x <= 0)):
        arm = shape.parts[name][1:-1]; rows = arm[..., 1].mean(1); lo, hi = arm[..., 2].min(1), arm[..., 2].max(1)
        away = np.abs(z-np.interp(y, rows, (lo+hi)/2))-np.interp(y, rows, (hi-lo)/2)
        out = np.where(mine, np.maximum(ramp(away, 3, 8), ramp(rows[0]-y, 0, 4)), out)
    return out


def mix(a, b, t): return a*(1-t)+b*t


def hanging(shape, art, x, y, z, nx, edge):
    """Hair hung out to one side, past the `edge` of the body, where the front and the back have an arm in the way. It is
    about as wide as it is deep, so all of it is painted from the profile. Also says how much of a spot is such hair."""
    b = shape.b; rows = np.arange(len(shape.back)); at = lambda v: np.interp(y-b.top, rows, v)
    half, far, near = np.maximum(at(shape.tail[:, 0]), 6), at(shape.zb), at(shape.back); mid, deep = (far+near)/2, (near-far)*.4
    across = mid+((x-shape.fix['swing'])/half).clip(-1, 1)*deep; along = np.clip(z, mid-deep, mid+deep)
    spot = across+(along-across)*ramp(np.abs(nx), .55, .8)
    return lookup(art, b.c2+spot*b.k2, b.at(y, b.k2)), ramp(x-at(edge), 0, 4)*at((shape.tail[:, 0] > 0)*1.)


def cheek_fit(art, b, x, mid, y, v, neck, amount, start=.58, join=.78):
    """Find the cheek below the eye. One limit per side keeps the eyes and
    mouth at their original width when hair or an ear crosses the outline."""
    half = np.abs(x).max(1)[:, None]
    q = x/np.maximum(half, 1.)
    rows = np.flatnonzero((v[:, 0] > neck*.52) & (v[:, 0] < neck*.74))
    if len(rows) < 4: return x
    soft = blur(art[:int(y.max())+5], 1)

    def sample(side, steps):
        u = mid[rows]+side*half[rows]*steps[None, :]
        return lookup(soft, b.cx+u, y[rows, :1])

    inside = np.concatenate([sample(s, np.linspace(.3, .55, 9)) for s in (-1, 1)], axis=1)
    light = inside.sum(2)
    tone = np.median(inside[light >= np.median(light)], axis=0)
    steps = np.linspace(start, 1., 22)
    edge = {}
    for s in (-1, 1):
        off = np.abs(sample(s, steps)-tone).max(2) > .24
        edge[s] = np.median(np.where(off.any(1), steps[np.argmax(off, axis=1)], 1.))-.03
    out = q.copy()
    for s in (-1, 1):
        # If one cheek is already hidden by hair, use the opposite limit.
        last = edge[s] if edge[s] > start+.03 else edge[-s]
        if not start+.03 < last < join: continue
        past = s*q-start
        out = np.where(past > 0, s*(start+past*(last-start)/(join-start)), out)
    return mix(x, out*half, amount)


def head_paint(shape, art, y, cols):
    """One face per head. Sample the dense surface radially, using the profile
    only for the ear and the back of the skull below the hairline.
    """
    b = shape.b
    surface = shape.head_surface
    u = np.linspace(0, surface.shape[1]-1, cols)[None, :]
    v = np.clip(y-b.top, 0, len(surface)-1)
    i, j = np.floor(v).astype(int), np.floor(u).astype(int)
    k, l = np.minimum(i+1, len(surface)-1), np.minimum(j+1, surface.shape[1]-1)
    a = mix(surface[i,j], surface[k,j], (v-i)[...,None])
    c = mix(surface[i,l], surface[k,l], (v-i)[...,None])
    x, _, z = np.moveaxis(mix(a, c, (u-j)[...,None]), -1, 0)
    turn = np.cos(u*2*np.pi/(surface.shape[1]-1))
    forehead = ramp(v, shape.neck*.18, shape.neck*.31)
    # Move the join off the cheek. A second set of eyes, lips or glasses
    # painted from either side drawing must never enter the face island.
    back = np.interp(v, np.arange(len(shape.back)), shape.back)
    front = np.interp(v, np.arange(len(shape.zf)), shape.zf)
    # Map a continuous length of the temple onto the transition. Clamping
    # here stretches one vertical line across the entire cheek.
    temple = back + (.38+.28*turn)*(front-back)
    lateral = mix(z, np.minimum(z,temple), forehead*ramp(turn,-.58,.06))
    side = np.where((np.sin(u*np.pi/48) > 0)[...,None],
                    lookup(art, b.c3-lateral*b.k3, b.at(y,b.k3)),
                    lookup(art, b.c2+lateral*b.k2, b.at(y,b.k2)))
    # Stop before the foreshortened front-view ear. The profile provides
    # the ear at its natural width. Keep the nose and eyes at full scale.
    mid = (x.max(1)+x.min(1))[:,None]/2
    face_x = mid + cheek_fit(art, b, x-mid, mid, y, v, shape.neck, forehead)
    face = lookup(art, b.cx+face_x, y)
    hair = lookup(art, b.cb-x*b.kb, b.at(y,b.kb))
    to_side = ramp(turn, .76+.02*forehead, .53+.09*forehead)
    to_back = ramp(turn, -.43, -.78)
    if shape.fix.get('mane'):
        # Wide locks continue behind the skull and have their own side view.
        to_back = to_back*(1-ramp(back-z, 1, 5)*ramp(np.abs(np.sin(u*np.pi/48)), .45, .75))
    color = mix(mix(face,side,to_side[...,None]), hair, to_back[...,None])
    if 'swing' in shape.fix:
        strand, amount = hanging(shape, art, x, y, z, np.sin(u*np.pi/48), b.outer[1])
        behind = ramp(back-z, 1, 5)
        color = mix(color, strand, (amount*behind)[...,None])
    return color


def arm_paint(shape, name, art, plain, y, z, cols):
    """Wrap a masked strip of sleeve and skin around this arm. Sampling
    the profile here would also pick up the shirt, bag or apron behind it.
    """
    b = shape.b
    rows, center, radius = getattr(shape, name)['profile']
    side = 1 if name=='armL' else -1
    angle = np.linspace(0, 2*np.pi, cols)[None,:]
    across = np.sin(angle)*side
    height = np.clip(y-b.top, rows[0]+4, rows[-1]-3)
    axis = np.interp(height, rows, center)
    width = np.interp(height, rows, radius)
    arm = b.limbs[side]
    outer = np.interp(height, rows, arm['outer'][rows])
    inner = np.interp(height, rows, arm['inner'][rows])
    # The shoulder blends into the shirt. Stay on its outer half until
    # there is space between the arm and the chest.
    inside = np.maximum(inner, axis-width)
    inside += width*.48*ramp(height, arm['pit']+4, rows[0]+4)
    outside = np.minimum(outer, axis+width)
    span = np.maximum(outside-inside, 1.)
    offset = np.minimum(3.4, span*.25)
    x = outside-offset-(1-across)*.5*(span-2*offset)
    # A slanting outline leaves a notch of ink on every row, like the rungs of a ladder: no ink at the arm's two edges.
    rim = ramp(np.abs(across), .5, .75)[..., None]
    both = lambda px, py: mix(lookup(art, px, py), lookup(plain, px, py), rim)
    face = both(b.cx+side*x, height+b.top)
    rear = both(b.cb-side*x*b.kb, b.at(height+b.top, b.kb))
    # A mismatch in the rear outline can put a second strap or the side
    # of the coat on the arm. Only use rear paint within the same material.
    difference = np.max(np.abs(blur(face,2)-blur(rear,2)), axis=2)
    blend = ramp(-np.cos(angle), -.18, .52)*ramp(difference,.34,.13)
    color = mix(face, rear, blend[...,None])
    if side == -1 and 'bag' in b.fix:
        # A dark bag shows through bent fingers. Borrow the unoccluded
        # palm below the other cuff, leaving the strap on the body.
        other = b.limbs[1]
        near, far = [np.interp(height, rows, other[key][rows]) for key in ('inner','outer')]
        clean = lookup(art, b.cx + (near+far)/2 + .25*across*(far-near), height+b.top)
        color = mix(color, clean, ramp(height, rows[-1]-32, rows[-1]-23)[...,None])
    seen = getattr(shape, name)['seen']
    if seen:
        # The hand as it is drawn from the side, on both faces of it.
        lo, hi = z.min(1)[:, None], z.max(1)[:, None]; part = ((z-lo)/np.maximum(hi-lo, 1)).clip(.07, .93)
        wrist = min(max(rows[-1]-b.tall*.085, seen['first']+2), rows[-1]-b.tall*.05); row = np.interp(height, [wrist, rows[-1]-3], [wrist, seen['tip']-3])
        near, far = [np.interp(row, seen['rows'], seen[key]) for key in ('lo', 'hi')]
        px = (near+part*(far-near)-seen['z'][0])/(seen['z'][1]-seen['z'][0])+.5; py = row-seen['rows'][0]+.5
        # Its thin front and back lie along the drawing, where every line would be drawn out into a stripe.
        edge = ramp(np.abs(np.cos(angle)), .62, .88)[..., None]
        hand = mix(lookup(seen['art'], px, py), lookup(seen['soft'], px, py), edge)
        return mix(color, hand, ramp(height, wrist-3, wrist+5)[..., None])
    # Follow the curled tips on the outside of the hand. Leave the watch,
    # cuff, gloves and any tattoos on the original strip.
    along = (height-rows[0])/(rows[-1]-rows[0])
    u = np.mod(angle*side/(2*np.pi),1.)
    fingers = 0
    for seam in (.14,.25,.36):
        fingers += np.exp(-((u-seam-.019*np.sin(28*along))/.011)**2)
    crease = ramp(along,.845,.93)*ramp(along,.985,.935)*fingers
    return color*(1-.42*crease[...,None])


def pen_lines(art, r=3):
    """Whatever is dark for less than `2*r` pixels across. Belts, badges and black cloth are not."""
    light = art.max(2)
    def slide(v, pick):
        for axis in (0, 1):
            pad = [(0, 0), (0, 0)]; pad[axis] = (r, r)
            v = pick(np.lib.stride_tricks.sliding_window_view(np.pad(v, pad, mode='edge'), 2*r+1, axis=axis), -1)
        return v
    return slide(slide(light, np.max), np.min)-light > .07


def without_lines(b, art, mask):
    """`art` without its pen lines. Where that would change how light or dark the cloth is, as on black
    leather with white glints, it is left alone."""
    plain = blur(b.page.bleed(mask | pen_lines(b.page.rgb)), 1); gain = blur(plain.max(2), 4)-blur(art.max(2), 4)
    return mix(art, plain, ramp(np.abs(gain), .18, .09)[..., None])


def unrolled(x, z, room):
    """Where on the front and on the back drawing to look for each spot of the trunk. The drawings end at the outline, and
    the whole depth of the body is behind it. There the cloth is folded back: it runs in again from the outline, where
    one stretched column would leave a smear. Not far, or badges and buttons would show up twice."""
    h, w = x.shape; half = w//2; mid = (x.max(1)+x.min(1))[:, None]/2; reach = (x.max(1)-x.min(1))[:, None]/2
    lim = np.maximum(np.minimum(reach*.88, reach-room), reach*.5); off = x-mid
    step = np.hypot(np.diff(x, axis=1, append=x[:, :1]), np.diff(z, axis=1, append=z[:, :1]))*(np.abs(off) > lim)
    out = []
    for back in (False, True):
        past = np.zeros(x.shape)
        for part, ahead in ((slice(0, half), not back), (slice(half, w), back)):
            q = step[:, part]; past[:, part] = np.cumsum(q, 1) if ahead else np.cumsum(q[:, ::-1], 1)[:, ::-1]
        inner = lim-9*np.tanh(past*.5/9)
        out.append(mid+np.where(np.abs(off) > lim, np.sign(off)*inner, off))
    return (*out, ramp(np.abs(off), lim-2, lim+1)[..., None])


def crotch_paper(b):
    """Page showing between the legs, which would end up as a white patch at the top of each."""
    page = b.page; distance = np.abs(page.rgb-page.paper).max(2); out = np.zeros(page.solid.shape, bool); first = b.fork-b.top
    for i in range(max(first-6, 0), min(first+int(b.tall*.2), len(b.ys))):
        for c, k in ((b.cx, 1), (b.cb, b.kb)):
            row = int(b.at(b.ys[i], k)); lo, hi = int(c+min(b.inner[0][i], -3)*k)-5, int(c+max(b.inner[1][i], 3)*k)+6
            out[row, lo:hi] = distance[row, lo:hi] < .11
    near = distance < .3
    for _ in range(3): out |= near & grow(out)
    return out


def heel_paper(b):
    """Page showing under the arch of a high heel in the side drawings: open to the ground, unlike a pale shoe."""
    page = b.page; distance = np.abs(page.rgb-page.paper).max(2); out = np.zeros(page.solid.shape, bool); n = len(b.ys)
    for c, k in ((b.c3, b.k3), (b.c2, b.k2)):
        x0, x1 = max(int(c-b.tall*.13*k), 0), int(c+b.tall*.13*k); y0, y1 = int(b.at(b.ys[n-int(b.tall*.085)], k)), int(b.at(b.ys[-1], k))+1
        areas = label(distance[y0:y1, x0:x1] < .08); size = np.bincount(areas.ravel())
        for part in np.unique(areas[-7:]):
            if part and size[part] > 24: out[y0:y1, x0:x1] |= areas == part
    near = distance < .18
    for _ in range(2): out |= near & grow(out)
    return out


def hand_paper(b):
    """Page showing between thumb and palm, on the front and the back drawing."""
    page = b.page
    distance = np.abs(page.rgb-page.paper).max(2)
    like = distance < .11
    out = np.zeros(page.solid.shape, bool)
    for side in (-1, 1):
        arm = b.limbs[side]
        for i in range(arm['end']-int(b.tall*.11), arm['end']+3):
            for c, w, k in ((b.cx, side, 1), (b.cb, -side*b.kb, b.kb)):
                lo, hi = sorted((c+w*(arm['inner'][i]-7), c+w*(arm['outer'][i]+3))); row = int(b.at(b.ys[i], k))
                out[row, int(lo):int(hi)+1] = like[row, int(lo):int(hi)+1]
    near = distance < .3
    for _ in range(2):
        out |= near & grow(out)
    return out


def profile_hands(shape):
    """The side drawings with the near hand taken off the coat or trousers behind it, for painting trunk and legs."""
    b = shape.b; page = b.page; gone = np.zeros(page.solid.shape, bool)
    for side, c, k, way in ((1, b.c3, b.k3, -1), (-1, b.c2, b.k2, 1)):
        arm = b.limbs[side]; end = arm['end']; seen = []
        found = getattr(shape, 'armL' if side > 0 else 'armR')['seen']
        if found: gone |= grow(found['gone'], 2)
        if arm['palm'] is None: continue
        for i in range(end-int(b.tall*.07), end-6):
            p, q = sorted((b.cx+side*(arm['inner'][i]+3), b.cx+side*(arm['outer'][i]-3)))
            if q-p > 2: seen.append(page.rgb[b.ys[i], int(p):int(q)+1])
        if not seen: continue
        tone = np.median(np.concatenate(seen), axis=0); hue = tone/max(tone.sum(), 1e-3); mid = c+way*arm['palm']*k
        y0, y1 = int(b.at(b.ys[end]-b.tall*.13, k)), int(b.at(b.ys[end]+5, k)); x0, x1 = int(mid-b.tall*.05), int(mid+b.tall*.05)
        box = page.rgb[y0:y1, x0:x1]; light = box.sum(2)/max(tone.sum(), 1e-3)
        like = (np.abs(box/np.maximum(box.sum(2, keepdims=True), 1e-3)-hue).max(2) < .05) & (light > .45) & (light < 1.5)
        limit = .8 if b.fix.get('hue') else .62
        if .12 < like.mean() < limit: gone[y0:y1, x0:x1] = like
    return grow(gone, 4)


def wrapped(x, z):
    """Where along the side drawing to look for each spot of a shoe. Going round it from the heel to the toe, a step
    sideways counts too, so both ends get some of the drawing."""
    h, w = x.shape; row = np.arange(h)[:, None]
    lo, hi = z.min(1)[:, None], z.max(1)[:, None]; inset = np.minimum(3., (hi-lo)*.1); mid = (x.max(1)+x.min(1))[:, None]/2
    step = np.abs(np.diff(z, axis=1, append=z[:, :1]))+.5*np.abs(np.diff(x, axis=1, append=x[:, :1])); round_ = step.sum(1)[:, None]
    gone = np.cumsum(step, 1)-step; off = np.abs(x-mid)/np.maximum((hi-lo)*.5, 1e-3)
    def away(end):
        d = np.abs(gone-gone[row, end[:, None]]); return np.minimum(d, round_-d)
    toe, heel = away(np.argmax((z-lo)/np.maximum(hi-lo, 1e-3)-off*.35, 1)), away(np.argmin((z-lo)/np.maximum(hi-lo, 1e-3)+off*.35, 1))
    return lo+inset+(hi-lo-2*inset)*heel/np.maximum(heel+toe, 1e-3)


def toe_cap(b, plain, y, z, theirs, ahead):
    """The front and the back of a shoe, which no side drawing shows: its colours at that end, row by row, without lines
    and without the stripes that single rows of pixels would leave. A sole stays a sole."""
    lo, hi = z.min(1), z.max(1); tall = y.mean(1); out = []
    for toe in (False, True):
        t = np.linspace(.04, .3, 15)[None]; at = (hi[:, None]-(hi-lo)[:, None]*t) if toe else (lo[:, None]+(hi-lo)[:, None]*t)
        rows = np.repeat(tall[:, None], 15, 1)
        seen = lookup(plain, b.c3-at*b.k3, b.at(rows, b.k3)) if theirs else lookup(plain, b.c2+at*b.k2, b.at(rows, b.k2))
        row = np.median(seen, axis=1)
        # A median over the height keeps the edge between sole and leather, and drops thin stripes.
        step = np.maximum(np.median(np.abs(np.diff(tall))), 1e-3); n = max(int(round(b.tall*.012/step)), 1)
        pad = np.pad(row, ((n, n), (0, 0)), 'edge'); row = np.median(np.stack([pad[i:i+len(row)] for i in range(2*n+1)]), axis=0)
        k = max(n//3, 1); pad = np.pad(row, ((k, k), (0, 0)), 'edge'); row = np.mean(np.stack([pad[i:i+len(row)] for i in range(2*k+1)]), axis=0)
        out.append(row[:, None])
    return np.where(ahead[..., None], out[1], out[0])


def paint(shape):
    b = shape.b
    mask = b.slivers() | hand_paper(b) | crotch_paper(b) | heel_paper(b) | profile_hands(shape)
    for x0, y0, x1, y1 in b.fix.get('hide_profiles', ()):
        mask[y0:y1, x0:x1] = True
    for _, far in shape.near.values(): mask |= far         # the other leg, looking out from behind
    art = b.page.bleed(mask)
    cloth = art
    if 'bag' in b.fix:
        # Fill the portion of the bag covered by the moving arm.
        hidden = np.zeros(b.page.solid.shape, bool)
        side = b.fix.get('bag_side', -1)
        arm = b.limbs[side]
        for i in range(b.fix['bag'][0][0]-b.top, arm['end']+1):
            a, c = sorted(int(b.cx+side*arm[edge][i]) for edge in ('outer','inner'))
            hidden[b.ys[i], a-1:c+2] = True
        cloth = b.page.bleed(hidden | mask)
    plain = without_lines(b, art, mask)
    strips = {}
    atlas = np.zeros((ATLAS[1], ATLAS[0], 3), 'f'); rows = np.arange(len(shape.back))
    for name, rings, cols, (left, top, w, h) in LAYOUT:
        P, N = shape.parts[name], shape.normals(name); v = strips[name] = strip(P)
        Q = grid(P, h, w, v); n = grid(N, h, w, v); n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
        x, y, z = Q[..., 0], Q[..., 1]+b.top, Q[..., 2]; flat = np.maximum(np.hypot(n[..., 0], n[..., 2]), 1e-3)
        nx, nz = n[..., 0]/flat, n[..., 2]/flat
        if name == 'head':
            atlas[top:top+h,left:left+w] = head_paint(shape,art,y,w)
            continue
        if name.startswith('arm'):
            atlas[top:top+h,left:left+w] = arm_paint(shape,name,art,plain,y,z,w)
            continue
        if name == 'trunk':
            fx, bx, fold = unrolled(x, z, 5); by = b.at(y, b.kb)
            front = mix(lookup(cloth, b.cx+fx, y), lookup(cloth if 'bag' in b.fix else plain, b.cx+fx, y), fold)
            back = mix(lookup(art, b.cb-bx*b.kb, by), lookup(plain, b.cb-bx*b.kb, by), fold)
        else: front, back = lookup(cloth, b.cx+x, y), lookup(art, b.cb-x*b.kb, b.at(y, b.kb))
        profile = lambda theirs: lookup(art, b.c3-z*b.k3, b.at(y, b.k3)) if theirs else lookup(art, b.c2+z*b.k2, b.at(y, b.k2))
        if name[:3] == 'leg':
            side = profile(name[3] == 'L'); s = ramp(np.abs(nx), .62, .85)*ramp(y-b.top, shape.palm, shape.palm+10)
            # One picture to a shoe. The front drawing shows the whole of it as well, toes turned out, and next to the side
            # drawing that made two shoes of every foot.
            foot = ramp(y-b.top, b.tall*.905, b.tall*.93)
            if foot.any():
                # Toe and heel face along the drawing, where one stretched column would leave stripes: wrap it round them.
                real, z = z, wrapped(x, z)
                side = mix(side, profile(name[3] == 'L'), foot[..., None])
                cap = toe_cap(b, plain, y, real, name[3] == 'L', nz >= 0)
                # A little of the front or back drawing over it: laces and seams. More would bring the second shoe back.
                ends = mix(back, front, ramp(nz, -.12, .12)[..., None])
                cap = mix(cap, ends, mix(.6, .3, ramp(y-b.top, b.tall*.94, b.tall*.98))[..., None])
                side = mix(side, cap, (foot*ramp(np.abs(nz), .45, .8))[..., None])
                z = real
            s = np.maximum(s, foot)
        else:
            side = np.where((x > 0)[..., None], profile(True), profile(False))
            behind = ramp(np.interp(y-b.top, rows, shape.back)-z, 1, 5)*np.interp(y-b.top, rows, (shape.tail[:, 0] > 0)*1.)
            clear = np.maximum(ramp(y-b.top, shape.palm, shape.palm+10), np.maximum(behind, beside(shape, x, y-b.top, z)))
            s = ramp(np.abs(nx), .62, .85)*clear
        f = ramp(nz, -.12, .12)[..., None]; s = s[..., None]
        color = (front*f+back*(1-f))*(1-s)+side*s
        if name == 'trunk' and 'swing' in shape.fix:
            hair, much = hanging(shape, art, x, y, z, nx, b.edges[1] if name == 'trunk' else b.outer[1]-4)
            color = mix(color, hair, much[..., None])
        atlas[top:top+h, left:left+w] = color
    return atlas, strips
