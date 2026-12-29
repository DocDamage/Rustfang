"""Local sculpt passes for the middle of the roster, measured against the drawn faces."""
import numpy as np


def adjust(id, face, ctx):
    """Offsets in mm. Work on the front of the skull and carry the animated mouth along."""
    x, y, z = ctx.x, ctx.y, ctx.z
    a = abs(x)
    side = np.tanh(6*x)
    delta = np.zeros_like(face.P)
    dx, dy, dz = delta.T

    def spot(u, v, w, h):
        return np.exp(-((x-u)/w)**2 - ((y-v)/h)**2)

    def pair(u, v, w, h):
        return np.exp(-((a-u)/w)**2 - ((y-v)/h)**2)

    def move(name, across=0., up=0., forward=0.):
        mask = ctx.mask(name)
        for offset, amount in zip((dx, dy, dz), (across, up, forward)):
            offset[mask] += np.broadcast_to(amount, x.shape)[mask]

    if id == 'greasetrap':
        # Gino's nose was a long cylinder over the grin. Broaden the end into
        # a pig's wedge and recess the separate nostrils.
        tip = np.clip((z-1.12)/.45, 0, 1)
        move('snout', 7*side*tip, -2*tip, -5*tip-5*pair(.15,.29,.082,.083))
        move('head', 5*side*pair(.71,.20,.29,.22), 0,
             7*pair(.27,.52,.17,.16) + 6*pair(.62,.17,.21,.15) - 5*spot(0,-.28,.45,.25))
        for name in ('lock 42', 'lock 43'):
            move(name, -6*side, 6*np.clip(y+.25, 0, 1), -4)
    elif id == 'greasetrap-alt':
        # Deep-set eyes under the grill, tusks leaning in over the jowls.
        move('head', 6*side*pair(.78,-.44,.23,.33), -4*spot(0,-.85,.49,.25),
             7*pair(.38,.48-.21*(.4-a),.29,.11)-5*pair(.37,.33,.19,.10)+5*spot(0,-.58,.55,.31))
        move('snout', 4*side, 2, 6-8*pair(.14,.03,.075,.084))
        for name in ('tusk 1', 'tusk -1'):
            move(name, -8*side*np.clip(.72+y, 0, 1), -2, -5)
    elif id == 'guttermaw':
        # A protruding round left eye, against a half-lidded right one.
        move('head', 6*side*pair(.83,-.09,.24,.34), -4*spot(0,-.8,.45,.29),
             11*spot(-.44,.68,.24,.22)+6*spot(.42,.74,.26,.11)
             +7*spot(0,.53,.21,.13)-7*spot(0,.06,.53,.19)+6*spot(0,-.64,.31,.2))
    elif id == 'guttermaw-alt':
        # The Sludge Baron has hanging cheeks either side of an upturned scowl.
        jowl = pair(.8,-.18,.23,.33)
        move('head', 6*side*jowl, -7*jowl-7*spot(0,-.88,.39,.25),
             8*jowl+7*pair(.39,.74,.22,.12)+6*spot(0,.48,.22,.15)+6*spot(0,-.39,.41,.32))
        move('drip 2', -10, 5)
    elif id == 'hellblock-alt':
        # Keep Sal's chin square. Bring out the angled brow and nose bridge.
        jaw = pair(.68,-.73,.29,.28)
        move('head', 4*side*jaw, -2*jaw, 5*jaw+6*spot(.02,.16,.19,.27)
             +7*pair(.43,.39+.26*a,.31,.14)-3*pair(.54,.31,.24,.105))
    elif id in ('highwire', 'highwire-alt'):
        death = id.endswith('-alt')
        # The second makeup has a wink on the left and a raised right cheek.
        bridge = spot(.02,-.31 if death else -.095,.18,.20)
        cheeks = pair(.58,-.30 if death else -.12,.23,.17)
        brow = pair(.46,(.08 if death else .41)+a*.19,.30,.12)
        eye = spot(-.55,-.012,.25,.091) if death else pair(.49,.33,.24,.105)
        corner = pair(.46,-.57 if death else -.41,.20,.16)
        for part in ('head', 'mouth'):
            move(part, 2*side*cheeks, (2+1.5*side if death else 2)*corner,
                 5.5*bridge + 4.5*cheeks + 3*brow - 2.8*eye - 2*corner)
    elif id in ('honey-run', 'honey-run-alt'):
        hive = id.endswith('-alt')
        # Flare the lower muzzle into the fur instead of a stack of round pads.
        weight = np.clip((z-.8)/.75, 0, 1)
        for part in ('muzzle', 'lower jaw', 'mouth inside', 'nose', 'lip line'):
            move(part, (7 if hive else 9)*side*weight, (-6 if hive else -3)*weight, -6*weight)
        move('head', 4*side*pair(.7,-.30,.38,.50), 0, 8*pair(.42,-.1,.35,.33))
        for name in ('eye 1', 'eye -1'):
            move(name, 0, 1 if hive else 4, 4)
    elif id in ('iron-tithe', 'iron-tithe-alt'):
        collector = id.endswith('-alt')
        # Otto's heavy mandible arches up in the middle, below the tusks.
        chin = spot(0,-.96,.54,.27)
        jaw = pair(.80,-.74,.23,.29)
        forehead = pair(.38,(.37 if collector else .45)+.25*a,.30,.15)
        move('head', (4 if collector else 6)*side*jaw, 8*chin-4*jaw,
             8*forehead+6*spot(0,.17 if collector else .26,.19,.16)+7*jaw+5*spot(0,-.45,.50,.29))
    elif id in ('lowblow', 'lowblow-alt'):
        viper = id.endswith('-alt')
        # Shape the asymmetric smirk and lift Mona's unobscured cheek.
        smile = spot(-.34 if viper else .47,-.43,.24,.12)
        cheek = pair(.65,-.24,.25,.20)
        for part in ('head', 'mouth'):
            move(part, 2*side*cheek, 2.5*smile, -2.2*smile+3.5*cheek
                 +3*spot(.10,-.53,.32,.105)+3.8*spot(.08,-.24,.13,.15))
        if viper:
            move('hair cap', 0, 6*spot(0,.34,.67,.27), -5*spot(0,.34,.67,.27))
    elif id in ('machwraith', 'machwraith-alt'):
        revenant = id.endswith('-alt')
        # A sharply peaked chin and swept cheekbones framing the fangs.
        chin = spot(0,-.89,.32,.23)
        cheeks = pair(.54,-.25 if revenant else .02,.20,.16)
        move('head', 4*side*cheeks-3*side*chin, (-6 if revenant else -3)*chin,
             5*cheeks+5*chin-6*spot(0,-.67 if revenant else -.38,.36,.17)
             +4*pair(.44,(-.14 if revenant else .17)+.41*a,.29,.12))
    elif id == 'mayfly':
        for part in ('head', 'mouth'):
            move(part, -2*side*pair(.51,-.68,.25,.25), 0,
                 4*spot(0,-.32,.16,.24)+3*spot(0,-.68,.28,.10)
                 +4*pair(.55,-.22,.21,.18)-3*pair(.47,.04,.23,.11))
    elif id == 'mayfly-alt':
        # Sharpen the central carapace seam and slim the hooked mandibles.
        move('head', 0, 0, 7*spot(0,-.21,.15,.54)-5*pair(.5,-.13+.21*a,.27,.18))
        for part in ('mandible 1', 'mandible -1'):
            move(part, -6*side*np.clip(-y-1,0,1), 4, -5)
    elif id == 'mayfly-ii':
        for part in ('head', 'mouth', 'nose'):
            move(part, 0, 6*pair(.54,-.55,.17,.18),
                 8*pair(.48,-.47,.24,.18)-4*spot(0,-.75,.34,.12)+4*pair(.34,.08,.16,.29))
    elif id == 'mayfly-ii-alt':
        # Bring the red eye globes toward the off-centre painted sockets.
        move('head', 0, 0, 8*spot(-.10,-.14,.18,.20)-6*spot(0,-.5,.47,.23)
             +5*pair(.51,.46,.27,.13))
        for part in ('eye 1', 'eye -1'):
            move(part, -9, 4, 3)
    else:
        return

    # Avoid changing the back of the head, even when the front is shallow.
    front = np.clip((z+.05)/.33, 0, 1)
    delta[ctx.mask('head')] *= (front*front*(3-2*front))[ctx.mask('head'), None]
    face.P += delta / np.maximum(1000., np.linalg.norm(delta, axis=1, keepdims=True)/.012)


def paint(id, rgb, ctx):
    """Touch up projection gaps and marks duplicated by separately modelled features."""
    x0, y0, x1, y1 = ctx.box('head')
    head = rgb[y0:y1, x0:x1]
    h, w = head.shape[:2]
    u = (np.arange(w, dtype='f4')[None, :]+.5)/w
    v = (np.arange(h, dtype='f4')[:, None]+.5)/h

    def tint(mask, colour):
        weight = np.clip(mask, 0, 1)[..., None]
        head[:] += weight*(np.asarray(colour, 'f4')-head)

    def oval(cx, cy, rx, ry, edge=.17):
        dist = ((u-cx)/rx)**2+((v-cy)/ry)**2
        return np.clip((1+edge-dist)/(2*edge), 0, 1)

    def borrow(cx, cy, rx, ry, du, dv=0):
        patch = np.roll(head, (-round(dv*h), -round(du*w)), axis=(0, 1))
        tint(oval(cx, cy, rx, ry, .30), patch)

    if id == 'mayfly-ii':
        # The original chin shade stops the smile just past each dimple.
        # Join the ends and restore the dark lip under the centre of the arc.
        reach = abs(u-.5)/.14
        arc = .832-.083*reach**2
        thick = .009+.019*np.maximum(0, 1-2*reach**2)
        lip = np.clip((thick-abs(v-arc))/.005+.5, 0, 1)
        tint(lip*np.clip((1.06-reach)*16, 0, 1), [.105,.052,.048])
        tint(oval(.5,.842,.048,.009), [.46,.19,.16])
    elif id == 'mayfly-ii-alt':
        # The other view left a second narrow eye on the temple.
        ochre = np.clip((head[...,0]-head[...,1]-.08)*12, 0, 1)
        tint(oval(.765,.38,.042,.099)*ochre, [.50,.40,.28])
    elif id == 'machwraith-alt':
        # A hole in the painted nose came through as an opaque black spot.
        tint(oval(.50,.693,.044,.034), [.88,.8,.88])
        tint(oval(.50,.672,.013,.021)*.42, [.99,.95,1])
    elif id == 'honey-run':
        borrow(.407,.393,.024,.108,-.049)
        borrow(.631,.40,.017,.096,.043)
    elif id == 'honey-run-alt':
        borrow(.428,.411,.024,.082,-.063)
        borrow(.668,.417,.023,.074,.052)
    elif id == 'greasetrap-alt':
        # Remove the projected ivory/gold behind the actual teeth.
        ivory = oval(.283,.514,.056,.137,.35)+oval(.317,.58,.050,.080,.32)
        cheek = np.roll(head, round(.096*w), axis=1)
        tint(ivory, .62*cheek+.38*np.array([.88,.63,.55], 'f4'))
        tint(oval(.701,.514,.060,.044,.55)*.86, [.20,.094,.085])
    elif id == 'guttermaw-alt':
        # Blind left eye, one yellow iris. The side panel duplicated both.
        gold = np.clip((head[...,1]-head[...,2]-.08)*7, 0, 1)
        tint(oval(.263,.260,.061,.102)*gold, head[...,:1]*[.98,.87,.76])
        tint(oval(.741,.248,.042,.093)*gold, head[...,:1]*[.45,.32,.31])
    elif id in ('highwire', 'highwire-alt'):
        # Sharpen the arc of each painted lid on the small circus sheets.
        death = id.endswith('-alt')
        for cx, cy in ((.304,.519),(.631,.471)) if death else ((.338,.45),(.675,.45)):
            t = (u-cx)/.079
            line = cy-.036+.047*t*t
            tint(np.clip(1.3-abs(v-line)/.013,0,1)*np.clip((1.11-abs(t))*7,0,1), [.15,.061,.09])
        if death:
            tint(oval(.639,.477,.020,.044), [.27,.093,.062])
            tint(oval(.646,.46,.008,.012), [1.,.88,.66])
    elif id == 'mayfly':
        # Resolve the irises where the small source sheet blurred into the liner.
        for cx in (.36,.643):
            tint(oval(cx,.465,.022,.031), [.17,.078,.052])
            tint(oval(cx-.009,.456,.007,.011), [.99,.87,.65])
