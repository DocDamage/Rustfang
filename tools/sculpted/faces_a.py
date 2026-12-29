"""Local sculpting passes measured against each front/profile pair.

Brush positions use head radii. The strokes themselves are millimetres.
"""
import numpy as np

from relief import ramp


def adjust(id, face, ctx):
    x, y, z = ctx.x, ctx.y, ctx.z
    ax, side = abs(x), np.tanh(8*x)
    d = np.zeros_like(face.P)
    head = ctx.mask('head')

    def group(*prefixes):
        m = np.zeros_like(head)
        for name in ctx.names:
            if name.startswith(prefixes):
                m |= ctx.mask(name)
        return m

    def brush(cx, cy, width, height, depth, spread=0, lift=0, mask=head):
        # Mirror lateral strokes but leave the centre seam welded.
        w = mask*ramp(z, .03, .55)*np.exp(-((ax-cx)/width)**2-((y-cy)/height)**2)
        d[:, 0] += spread*side*w
        d[:, 1] += lift*w
        d[:, 2] += depth*w

    if id == 'backdraft':
        # The profile has a squared, rising tip and a shallow lower lip.
        tip = ctx.mask('snout')*ramp(z, .91, 1.7)
        d[:, 0] += 7*side*tip
        d[:, 1] += (5-13*(y+.55))*tip
        d[:, 2] += 4*tip
        lip = ctx.mask('jaw')*ramp(z, .74, 1.51)
        d[:, 1] += 6*lip
        d[:, 2] += 7*lip
        brush(.62, .18, .33, .14, 5)
    elif id == 'backdraft-alt':
        brush(.35, .21, .42, .13, 5, lift=-1)
        brush(.12, -.42, .46, .27, 8, mask=head | ctx.mask('mouth'))
        brush(.44, -.76, .35, .20, 1, -5)
        d[:, 1] += 7*ctx.mask('sloping brim')*ramp(z, .4, 1.6)
    elif id in ('baker-street', 'baker-street-alt'):
        # Tilt up all five layers of the front peak, including its underside.
        d[:, 1] += 11.8*group('hat peak 0')*ramp(z, .20, 1.01)
        if id == 'baker-street':
            brush(0, -.23, .20, .34, 5)
            brush(.61, -.28, .27, .16, 3.5, 2)
            brush(.64, -.57, .34, .23, -3, -3.5)
            brush(.45, .045, .31, .12, -2.6, lift=-3.5)
        else:
            # Long tapered muzzle beneath the monocle. Carry teeth with the jaw.
            jaw = group('muzzle', 'nose', 'lower jaw', 'mouth inside', 'fang', 'low fang')
            t = jaw*ramp(z, .72, 1.78)
            d[:, 0] -= 5*side*t
            d[:, 1] += 3*t
            d[:, 2] += 9*t
            d[:, 1] -= 4*ctx.mask('eye')
    elif id in ('blacktop', 'blacktop-alt'):
        # High cheek planes lead to a hollow under the cheekbone and long chin.
        alt = id.endswith('-alt')
        brush(.64, -.15 if alt else -.10, .29, .14, 4.8, 2)
        brush(.67, -.45, .25, .21, -4.5, -3 if alt else -4)
        brush(.02, -.26 if alt else -.20, .23, .17, 6)
        brush(.03, -.88, .48, .17, 7, lift=-3)
        brush(.50, .28 if alt else .35, .37, .11, 3)
    elif id == 'blue-note':
        brush(.56, -.59, .33, .21, 6, 4)
        brush(.46, -.15, .27, .30, 4)
        brush(.08, -.83, .26, .11, 3, mask=head | ctx.mask('mouth'))
    elif id == 'blue-note-alt':
        # Her chin is close to the muzzle and the nose turns up.
        t = group('muzzle', 'lower jaw', 'mouth inside', 'nose')*ramp(z, .58, 1.84)
        d[:, 1] += 9*t + 5*ctx.mask('lower jaw')
        d[:, 2] += 3*t
        d[:, 0] -= 4*side*t
        brush(.53, .4, .36, .12, 4, mask=head | group('lash'))
    elif id == 'bramble':
        brush(.62, -.03, .39, .33, 6, 4)
        # Paired whisker pads and centre furrow beneath the nose.
        brush(.24, -.11, .19, .24, 8, 3.5, mask=group('muzzle', 'smile'))
        brush(.36, .31, .23, .12, -4)
        brush(.30, .47, .24, .11, 5)
    elif id == 'bramble-alt':
        brush(.36, .51, .27, .10, 5, lift=-2)
        brush(.18, .18, .31, .22, 9, mask=head | ctx.mask('nose'))
        d[:, 0] += 6*side*group('fang', 'low fang')*ramp(ax, .12, .37)
        brush(.46, -.37, .21, .43, 4, 6)
    elif id == 'dock-brawler':
        # The drawn jaw has two lobes, a shallow cleft, and an off-axis nose.
        brush(.34, -.64, .31, .31, 8.5, 2, -3)
        brush(0, -.65, .12, .23, -5)
        d[:, 2] += 8*ctx.mask('nose')
        d[:, 1] += 6*ctx.mask('mouth')
    elif id == 'dock-brawler-alt':
        # Hook the distal ends of the carapace teeth inward.
        t = group('fang ')*ramp(y, -.34, -1.30)
        d[:, 0] -= 9*side*t
        d[:, 2] += 6*t
        brush(.22, .25, .17, .24, 6)
        brush(.67, -.06, .23, .25, 5, 5)
    elif id == 'earthmover':
        brush(.37, .51, .41, .13, 8, lift=-2)
        brush(0, .17, .28, .18, 7)
        brush(.55, -.68, .31, .27, 8, 5)
        brush(.21, -.67, .08, .19, -2.5)
    elif id == 'earthmover-alt':
        # Chunky plates beneath the canines. Keep the clefts between them.
        brush(.38, .46, .43, .12, 6)
        brush(.08, -.60, .40, .30, 6)
        brush(.66, -.60, .23, .25, 8, 3)
        brush(.45, -.65, .085, .28, -3)
        d[:, 0] -= 5*side*group('glowing tusk')*ramp(y, -.40, -.09)
    elif id in ('frostbite', 'frostbite-alt'):
        alt = id.endswith('-alt')
        brush(.03, -.27 if alt else -.41, .18, .14, 4, lift=1)
        brush(.59, -.33 if alt else -.48, .32, .19, 5.5, 2, 2)
        brush(.59, .10 if alt else -.18, .24, .14, -2)
        brush(.07, -.85, .35, .12, 3, lift=1.5)
        brush(.50, -.51 if alt else -.62, .13, .10, -2, lift=2, mask=head | ctx.mask('mouth'))
    elif id == 'gallows':
        brush(0, -.36, .22, .23, 9, lift=-4)
        brush(.57, -.29, .28, .21, -4, -3)
        brush(.14, -.89, .42, .15, 5)
        d[:, 1] += 7*group('peak')*ramp(x, -.7, .6)*ramp(z, .33, .9)
    elif id == 'gallows-alt':
        brush(.04, -.14, .25, .19, 8, lift=-4)
        brush(.57, .14, .23, .13, 3, 2)
        brush(.58, -.65, .32, .20, 4, 2.5)
        d[:, 1] += 8*ctx.mask('brim')*ramp(z, .52, 1.33)
    elif id == 'graveworm':
        # Narrow the cone without dislodging the whiskers.
        t = group('snout', 'whisker')*ramp(z, .77, 1.25)
        d[:, 0] -= np.clip(30*x, -8, 8)*t
        d[:, 1] -= np.clip(18*(y-.12), -6, 6)*t
        d[:, 2] += 7*t*ramp(z, 1.12, 2)
        brush(.60, -.14, .30, .28, 6, 3)
    elif id == 'graveworm-alt':
        t = group('muzzle', 'nose')*ramp(z, .9, 1.70)
        d[:, 1] += 5*t
        d[:, 2] += 9*t
        brush(.64, -.33, .27, .21, 6, 3)
        brush(.10, -.88, .44, .15, 3, lift=-4)
    face.P += d*.001 / np.maximum(1, np.linalg.norm(d, axis=1, keepdims=True)/11.9)


def island(rgb, ctx, name):
    x, y, r, b = ctx.box(name)
    return rgb[y:b, x:r]


def coordinates(im):
    h, w = im.shape[:2]
    return (np.arange(w, dtype='f4')[None]+.5)/w, (np.arange(h, dtype='f4')[:, None]+.5)/h


def tint(im, colour, weight):
    im += (np.asarray(colour, 'f4')-im)*weight[..., None]


def paint(id, rgb, ctx):
    """Repair specific places where projecting the drawing copied another part."""
    im = island(rgb, ctx, 'head')
    u, v = coordinates(im)
    a = abs(u-.5)
    if id == 'backdraft':
        # The cylindrical islands originally picked up both eyes and the helmet.
        # The centre of the U range is the top of the snout.
        snout = island(rgb, ctx, 'snout')
        s, t = coordinates(snout)
        side = abs(s-.5)
        snout[:] = [.81, .316, .319]
        tint(snout, [.93, .43, .37], (1-t)*.24 + .17)
        tint(snout, [.47, .15, .18], ramp(side, .28, .45)*ramp(t, .95, .72))
        nostril = ((side-.122+.16*(t-.75))/.022)**2 + ((t-.75)/.044)**2
        tint(snout, [.22, .07, .10], ramp(nostril, 1.7, .4))
        jaw = island(rgb, ctx, 'jaw')
        s, t = coordinates(jaw)
        jaw[:] = [.93, .62, .52]
        tint(jaw, [.57, .19, .21], ramp(abs(s-.5), .23, .10)*ramp(t, .95, .69))
        # Reconnect the lower cheeks beneath the roots of both cylinders.
        tint(im, [.93, .62, .52], ramp(a, .12, .075)*ramp(v, .75, .83)*ramp(v, .92, .87))
    elif id in ('baker-street', 'frostbite', 'frostbite-alt'):
        # Plug the triangular black projection gap under the nose with skin.
        cy = {'baker-street': .666, 'frostbite': .656, 'frostbite-alt': .678}[id]
        target = ramp(a, .046, .025)*ramp(abs(v-cy), .045, .018)
        skin = im[0, 0]*[.93, .90, .88]
        tint(im, skin, target*(.82+.18*ramp(im[..., 0], .76, .40)))
        if id == 'baker-street':
            # Restore dark centres in the two blurred highlights under the peak.
            for x in (.363, .66):
                r = ((u-x)/.015)**2 + ((v-.425)/.025)**2
                tint(im, [.18, .105, .08], ramp(r, 1.5, .50))
                tint(im, [.95, .87, .73], ramp(((u-x+.004)/.004)**2 + ((v-.419)/.006)**2, 1.6, .25))
    elif id == 'bramble':
        # The projected front of the apron landed across the muzzle and eyes.
        # Continue the adjacent tufts under the raised cream muzzle.
        h, w = im.shape[:2]
        src = (.249+.039*np.sin(32*a+.75*v))*w
        row = (.687+.098*np.sin(13*v + 4*a))*h
        fur = im[row.astype(int), src.astype(int)]
        tint(im, fur, ramp(a, .205, .166)*ramp(v, .30, .35)*ramp(v, .87, .83))
        eye = (a-.09)/.047
        line = v-.361-.028*eye**2
        tint(im, [.14, .078, .063], ramp(abs(line), .022, .008)*ramp(abs(eye), 1.1, .73))
        muzzle = island(rgb, ctx, 'muzzle')
        tint(muzzle, [.78, .657, .496], ramp(muzzle[..., 0], .55, .28)*.94)
    elif id == 'blue-note':
        # The copied lips end at the chin seam. Centre them on the moving slit.
        tint(im, [.995, .876, .75], ramp(a, .288, .125)*ramp(v, .71, .77)*ramp(v, 1, .926))
        bow = ((a-.012)/.012)**2 + ((v-.872)/.021)**2
        lower = (a/.020)**2 + ((v-.895)/.017)**2
        tint(im, [.74, .094, .15], ramp(np.minimum(bow, lower), 1.35, .62))
        tint(im, [.25, .052, .08], ramp(abs(v-.885), .009, .003)*ramp(a, .035, .022))
    elif id == 'dock-brawler':
        # Remove the extra dark stripe that was projected onto the nose.
        nose = island(rgb, ctx, 'nose')
        tint(nose, [.925, .606, .438], .85*ramp(nose[..., 0], .90, .45))
