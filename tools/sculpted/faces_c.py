"""Local facial modelling for the turnaround cast. Offsets are in millimetres."""
import numpy as np


def _bell(x, y, u, v, w, h):
    return np.exp(-(((x-u)/w)**2 + ((y-v)/h)**2))


def _hound(name, alt, ctx, shift):
    x, y, z = ctx.x, ctx.y, ctx.z
    side = np.tanh(5*x)
    head = ctx.mask('head') * np.clip((z-.15)*2, 0, 1)
    ranger = name == 'ranger'
    if alt:
        # Pinch the inside corners of the glowing eyes under the slanted skull sockets.
        for s in (-1, 1):
            eye = ctx.mask(f'eye {s}')
            dx = x*s - (.53 if ranger else .49)
            shift[eye, 1] += (43 if ranger else 50)*dx[eye]
            shift[eye, 2] -= 5 if ranger else 7
        ridge = _bell(abs(x), y, .5, (.26 if ranger else .33)+.42*(abs(x)-.5), .34, .13)
        shift[:, 2] += head*(8*ridge-4*_bell(abs(x), y, .5, .03, .27, .18))
        # Leave the tooth roots anchored, bring out the points of the canines.
        for s in (-1, 1):
            fang = ctx.mask(f'fang {s} 1')
            t = y[fang]
            shift[fang, 1] -= (7 if ranger else 9)*(t.max()-t)/max(np.ptp(t), 1e-6)
        if not ranger:
            for s in (-1, 1):
                shift[ctx.mask(f'nostril {s}'), 2] -= 9
            return
    else:
        for s in (-1, 1):
            jowl = ctx.mask(f'jowl {s}')
            t = y[jowl]
            drop = (t.max()-t)/max(np.ptp(t), 1e-6)
            shift[jowl, 1] -= (10 if ranger else 6)*drop
            shift[jowl, 0] -= s*(6 if ranger else 8)*drop
        if ranger:
            # Bloodhound wrinkles climb towards the centre of the forehead.
            shift[:, 2] += head*(6*_bell(abs(x), y, .38, .68-.3*abs(x), .32, .10)
                                 - 5*_bell(x, y, 0, .69, .09, .27))
        else:
            # Old Yeller Belly's sleepy lids and rounded, unbroken cartoon nose.
            for s in (-1, 1):
                shift[ctx.mask(f'lid {s}'), 1] -= 3
            shift[ctx.mask('nose'), 1] -= 7
            return
    nose = ctx.mask('nose')
    centre = x[nose].mean()
    half = np.ptp(x[nose])*.5
    u = (x[nose]-centre)/half
    v = (y[nose]-y[nose].mean())/(.5*np.ptp(y[nose]))
    front = np.clip((z[nose]-z[nose].mean())*12, 0, 1)
    shift[nose, 2] -= front*9*_bell(abs(u), v, .43, -.03, .24, .34)
    shift[nose, 0] -= side[nose]*np.clip(-v, 0, 1)*5
    if alt:
        shift[nose, 2] -= 6*(1-front)
    else:
        shift[nose, 1] -= 5


def adjust(id, face, ctx):
    name = id.removesuffix('-alt')
    alt = name != id
    move = np.zeros_like(face.P)
    if name in ('ranger', 'scent-trail'):
        _hound(name, alt, ctx, move)
    else:
        x, y, z = ctx.x, ctx.y, ctx.z
        a = np.abs(x)
        side = np.tanh(x*5)
        def pair(u, v, w, h):
            return _bell(a, y, u, v, w, h)
        def mid(v, w, h):
            return _bell(x, y, 0, v, w, h)
        # Share the field with the separate ink lines and eyelids over the skin.
        skin = ctx.mask('head').copy()
        for key in ctx.names:
            if key.startswith(('mouth', 'eyel ', 'eyer ')):
                skin |= ctx.mask(key)
        front = np.clip((z-.08)/.38, 0, 1)
        front = skin*front**2*(3-2*front)
        dx, dy, dz = move.T
        if name == 'pallbearer':
            # Hooked bridge and pointed chin, with a hollow below each zygoma.
            tip = mid(-.22 if alt else -.13, .20, .16)
            hollow = pair(.67, -.47 if alt else -.38, .25, .23)
            dx -= side*(5*hollow+3*mid(-.90, .51, .16))
            dy -= 4*tip + (3 if alt else 6)*mid(-.94, .41, .19)
            dz += (7 if alt else 9)*tip - 6*hollow + 6*mid(-.87, .39, .17)
            dz += 4*pair(.54, -.12, .27, .14)
        elif name == 'prismwrit':
            # Slim the bridge and break the round lower silhouette into two planes.
            dx -= side*(5 if alt else 7)*pair(.48, -.75, .33, .22)
            dy -= (4 if alt else 7)*mid(-.95, .46, .19)
            dz += 4*pair(.57, -.32, .26, .16) - 3*pair(.53, -.58, .24, .16)
            dz -= (3 if alt else 5)*mid(-.32, .21, .20)
        elif name == 'prometheus':
            # Broad, bony brow, squared mandible. The Ossuary has a deep screaming mouth.
            dx += side*(6 if alt else 8)*pair(.52, -.74, .38, .23)
            dz += 7*pair(.41, .52 if alt else .23, .37, .13)
            dz -= 5*pair(.62, -.02 if alt else -.28, .23, .22)
            if alt:
                dz -= 10*mid(-.18, .42, .23)
                dz += 4*pair(.47, -.21, .13, .30)
                dy -= 5*mid(-.73, .56, .32)
            else:
                dz += 7*mid(-.78, .49, .20) - 3*mid(-.53, .36, .12)
        elif name == 'punchline':
            # The bulb sits on a lighter patch in the paint. Cover the edge of the patch.
            nose = ctx.mask('nose')
            bulb = face.P[nose]
            cheeks = pair(.61, .08 if alt else .01, .27, .20)
            dx += side*5*cheeks
            dy += (7 if alt else 5)*pair(.62, -.11, .23, .15)
            dz += 8*cheeks - 6*mid(-.32, .52, .19) + 5*mid(-.65, .49, .16)
        elif name == 'railreaper':
            # Della has a sharply projecting nose and a broad angular jaw.
            tip = mid(-.27 if alt else -.20, .19, .15)
            dx += side*(3 if alt else 5)*pair(.52, -.81, .27, .16)
            dy += (1 if alt else -4)*tip
            dz += (5 if alt else 9)*tip + 5*mid(-.83, .43, .19)
            dz -= 5*pair(.66, -.45, .26, .23)
        elif name == 'sawtooth':
            # Wedge-shaped shark snout above a broad, shallow bite.
            snout = mid(-.41 if alt else -.24, .46, .17)
            dx -= side*5*pair(.39, -.80, .32, .18)
            dy += (4+4*x if alt else 5)*pair(.58, -.36 if alt else -.27, .27, .17)
            dz += 7*snout - 4*mid(-.58 if alt else -.42, .39, .14)
            dz += 4*pair(.59, -.15, .25, .17)
        elif name == 'skidrift':
            # Lift the exposed corner of Nell's smirk and soften the blunt chin.
            smile = _bell(x, y, .43, -.53 if alt else -.31, .23, .16)
            dx -= side*4*pair(.40, -.77, .30, .16)
            dy += 4*smile - (3 if alt else 5)*mid(-.96, .35, .14)
            dz += 5*smile + 3*mid(-.32 if alt else -.24, .16, .13)
            dz -= 3*mid(-.64, .39, .16)
        elif name == 'skyhook':
            # Jo's long inverted triangle and upturned nose are clearest in profile.
            tip = mid(-.22 if alt else -.17, .20, .13)
            dx -= side*(7 if alt else 5)*pair(.53, -.68, .36, .27)
            dy += 4*tip - (8 if alt else 6)*mid(-.91, .44, .21)
            dz += (7 if alt else 6)*tip + 5*mid(-.87, .39, .18)
            dz += 4*pair(.55, -.26, .23, .14)
        move *= front[:, None]
        if name == 'punchline':
            move[nose] = (bulb-(bulb.min(0)+bulb.max(0))*.5)*[210, 125, 50]
            move[nose, 2] += 4
    move *= np.minimum(1, 11.8/np.maximum(.001, np.linalg.norm(move, axis=1)))[:, None]
    face.P += move*.001


def paint(id, rgb, ctx):
    # Coordinates below refer to the local atlas rectangle, not the turnaround sheet.
    def area(key):
        x0, y0, x1, y1 = ctx.box(key)
        part = rgb[y0:y1, x0:x1]
        h, w = part.shape[:2]
        return part, (np.arange(w)[None, :]+.5)/w, (np.arange(h)[:, None]+.5)/h

    if id in ('ranger', 'ranger-alt'):
        # Pair the nasal pits with a dark inset and a light lower rim.
        patch, u, v = area('nose')
        dx = abs(u-.5)
        rim = _bell(dx, v, .071, .555, .043, .102)
        pit = _bell(dx, v, .071, .505, .036, .088)
        patch[:] = np.clip(patch*(1+.6*rim-1.1*pit)[..., None], 0, 1)
    elif id in ('prismwrit', 'skidrift-alt', 'sawtooth-alt'):
        # Black triangular fill left by the sheet projection. Reconstruct the small
        # patch from the neighbouring skin or enamel without losing the bridge line.
        patch, u, v = area('head')
        cx, cy, rx, ry = {
            'prismwrit': (.501, .641, .022, .027),
            'skidrift-alt': (.501, .682, .025, .022),
            'sawtooth-alt': (.500, .742, .039, .026),
        }[id]
        h, w = patch.shape[:2]
        r = np.maximum(abs(u-cx)/rx, abs(v-cy)/ry)
        mix = np.clip((1.21-r)/.28, 0, 1)
        if id == 'sawtooth-alt':
            # Continue the two slanting edges of the central tooth to the intact tip.
            enamel = patch[int(.77*h), int(.498*w):int(.515*w)].mean(0)
            edge = abs(u-.502)-(.041-.31*(v-.71))
            contour = np.clip((edge+.009)/.008, 0, 1)
            shade = .95-.65*contour-.24*np.clip((.724-v)/.015, 0, 1)
            fill = enamel*shade[..., None]
        else:
            strip = patch[:, int((cx+rx+.007)*w):int((cx+rx+.015)*w)]
            fill = strip.mean(1, keepdims=True)
        patch[:] += (fill-patch)*mix[..., None]
    elif id == 'railreaper':
        # An isolated brown block interrupts the pale cheek between the gold fittings.
        patch, u, v = area('head')
        w = patch.shape[1]
        mix = np.clip((_bell(u, v, .718, .589, .048, .039)-.27)*4, 0, 1)
        patch[:] += (patch[:, int(.65*w):int(.67*w)].mean(1, keepdims=True)-patch)*mix[..., None]
