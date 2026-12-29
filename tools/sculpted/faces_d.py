"""Profile and expression corrections from the driver turnarounds, Skyreaver to Whistlestop II."""
import numpy as np
from relief import ramp, gauss


def adjust(id, face, ctx):
    x, y, z = ctx.x, ctx.y, ctx.z
    a = abs(x)
    def part(prefix):
        return np.isin(np.arange(len(x)), np.concatenate([np.flatnonzero(ctx.mask(n)) for n in ctx.names if n.startswith(prefix)] or [[]]))
    skin = (ctx.mask('head') | ctx.mask('mouth'))*ramp(z, .05, .5)
    def spot(horizontal, level, w, h):
        return skin*np.exp(-((a-horizontal)/w)**2-((y-level)/h)**2)
    def move(weight, forward=0, up=0, wide=0):
        face.P[:, 0] += .001*weight*wide*np.tanh(6*x)
        face.P[:, 1] += .001*weight*up
        face.P[:, 2] += .001*weight*forward
    if id.startswith('skyreaver'):
        # The primary is a hooked kestrel bill. The alternate has a wider diamond-shaped bridge.
        bill = part('beak')
        tip = bill*ramp(-y, .38, 1.12)
        if id.endswith('alt'):
            move(bill*np.exp(-((y+.55)/.32)**2), 4, 1, 8)
            move(tip, -4, 6)
            move(spot(.55, -.10, .31, .14), -5)
        else:
            move(bill*(1-ramp(-y, .55, 1.18)), 2, 0, 11)
            move(tip, -8, 13)
            move(spot(.54, .13-.28*(.6-a), .4, .12), 5)
            move(spot(.63, -.49, .38, .25), 1, 1, 5)
    elif id == 'tall-order':
        move(spot(.53, -.50, .33, .24), 5, 2, 3)
        move(spot(.38, .04, .26, .23), -3.5)
        move(ctx.mask('nose')*ramp(z, .8, 1.62), -6, 7, -4)
        move(spot(0, -.89, .42, .16), 3, -4, -2)
    elif id == 'tall-order-alt':
        move(spot(.41, .23, .25, .24), -6)
        move(spot(.58, -.1, .24, .16), 6, 2, 3)
        move(ctx.mask('nose')*ramp(z, .5, 1.1), 6, 8, -2)
        move(spot(0, -.91, .46, .28), 10, -4, -3)
    elif id == 'till':
        # Lift the curl so it clears the teeth in front view.
        move(ctx.mask('long nose')*ramp(z, .91, 1.75), -3, 19, 1.8)
        move(spot(.48, -.06, .25, .11), 6, 3, 2)
        move(spot(0, -.87, .3, .22), 10, -4, -2)
    elif id == 'till-alt':
        move(ctx.mask('hooked nose')*ramp(z, .62, 1.40), 6, 7)
        move(spot(0, -.83, .33, .19), 11, -6, -4)
        move(spot(.61, -.35, .24, .18), -6, 1, -3)
    elif id == 'tombhaul':
        # Square jutting lower jaw and heavy brow, with the chin below the tusks.
        move(spot(.23, -.85, .68, .27), 11, -6, -2)
        move(spot(.52, .16+.21*a, .32, .13), 7, -3)
        move(spot(0, .015, .23, .11), 8, 2, 3)
    elif id == 'tombhaul-alt':
        move(part('tusk'), 4, 3, -7)
        move(spot(.38, -.75, .55, .25), 9, -3, 3)
        move(spot(.45, .19, .28, .12), -5)
        move(spot(0, .02, .24, .13), 7)
    elif id == 'undertow':
        move(part('peak')*ramp(z, .24, 1.18), -3, 12)
        move(spot(0, .24, .23, .22), 11, 3)
        move(spot(0, -.77, .47, .25), 9, -4, -3)
        move(spot(0, -.21, .49, .20), -8)
    elif id == 'undertow-alt':
        move(spot(.61, -.1, .29, .24), 6, 2, 4)
        move(spot(0, -.23, .48, .18), -9)
        move(spot(0, -.66, .54, .24), 10, -3)
    elif id.startswith('vesper'):
        alt = id.endswith('alt')
        move(spot(.5, .24, .27, .16), -5)
        move(spot(.56, -.015, .24, .145), 7, 2, 3)
        move(spot(.59, -.35, .27, .22), -5, 0, -3)
        move(spot(0, -.10, .18, .34), 10 if alt else 8, -2)
        move(spot(0, -.82, .45, .23), 8, -6 if alt else -3, -2)
        move(part('brow')*ramp(a, .65, .15), 2, -3)
        if alt:
            move(part('moustache fall')*ramp(-y, .35, 1.45), -4, 12, 5)
        else:
            move(part('moustache')*ramp(a, .2, 1.35), 1, -9, -5)
            move(part('side hair')*ramp(-y, -.5, .35), -5, 3, 9)
    elif id == 'warbringer':
        move(part(('helmet', 'plate', 'emblem', 'bolt', 'button', 'seam'))*ramp(z, .26, 1.2), 0, 9)
        move(spot(.62, -.59, .37, .34), 5, -2, 4)
        move(spot(0, -.80, .49, .22), 9, 1)
        move(spot(0, -.025, .21, .16), 7)
    elif id == 'warbringer-alt':
        move(spot(.68, -.45, .32, .25), 2, 2, -4)
        move(spot(0, .055, .19, .26), 9, 2)
        move(spot(0, -.79, .5, .23), 7, -4)
        move(part('peak')*ramp(z, .24, 1.15), 1, 4)
    elif id == 'whistlestop':
        move(part('cap peak')*ramp(z, .45, 1.45), -4, 13)
        move(ctx.mask('nose')*ramp(z, .91, 1.5), 5, 11, -3)
        move(spot(.56, -.25, .29, .19), 5, 4, 3)
        move(spot(.2, -.83, .46, .25), 9, -4, -5)
    elif id == 'whistlestop-alt':
        move(spot(0, -.43, .25, .48), 12, -3, -3)
        move(part('eye glow'), -4, 1, -6)
        move(spot(.58, .4, .27, .11), 6)
    elif id == 'whistlestop-ii':
        move(spot(.60, -.54, .31, .26), 9, 4, 4)
        move(spot(0, -.52, .39, .23), 10, 2)
        move(ctx.mask('nose'), -3, 1)
        move(spot(.32, .03, .2, .31), -4)
    elif id == 'whistlestop-ii-alt':
        move(ctx.mask('muzzle')*ramp(z, .65, 1.7), 9, -3, 6)
        move(ctx.mask('nose'), 9, -4)
        move(part('eye '), -6, 0, -4)
        move(part('lower jaw')*ramp(z, .12, .9), 8, -5, -2)


def paint(id, rgb, ctx):
    l, t, r, b = ctx.box('head')
    c = rgb[t:b, l:r]
    y, x = np.ogrid[0:1:complex(len(c)), 0:1:complex(c.shape[1])]
    a = abs(x-.5)
    def coat(mask, colour):
        c[:] += mask[..., None]*(colour-c)
    if id == 'whistlestop-ii':
        # Replace the truncated chin projection with the single inked arc from the front.
        edge = ramp(a, .39, .30)*ramp(y, .65, .704)
        coat(edge, np.array([.96, .925, .82])-.09*ramp(y, .84, 1)[..., None])
        smile = .865-.163*(a/.275)**2.35
        line = ramp(abs(y-smile), .009, .004)*ramp(a, .287, .271)
        corner = ramp(abs(y-.708-6*(a-.272)**2), .009, .004)*ramp(abs(a-.272), .038, .021)
        coat(np.maximum(line, corner), [.14,.105,.09])
    if id in ('vesper', 'vesper-alt', 'whistlestop', 'tall-order', 'tall-order-alt'):
        # Recover soft socket and cheek contours from the low-resolution dual-row sheets.
        coat(ramp(a,.36,.28)*ramp(y,.08,.2)*ramp(y,.92,.8), np.clip(c+.72*(c-gauss(c, 3.1)),0,1))
    if id == 'vesper':
        for u,v in ((.353,.377),(.605,.384)):
            eye = ((x-u)/.021)**2+((y-v)/.021)**2
            coat(ramp(eye, 2.1,.2), [.86,.69,.46])
            coat(ramp(eye,.60,.07), [1.,.96,.8])
    if id == 'tall-order':
        # A small pursed mouth and a line curling up into each cheek in profile.
        curl = .85-.17*(a/.27)**2
        coat(ramp(abs(y-curl), .009, .004)*ramp(a,.277,.255)*ramp(a,.055,.10), [.32,.16,.11])
        coat(ramp(abs(y-.859+1.4*a*a),.011,.004)*ramp(a,.07,.04), [.40,.19,.14])
