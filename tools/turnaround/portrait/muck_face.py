"""Common amphibian skull and articulated face for both Muck Mulligan outfits."""
import numpy as np

from kit import Grid, orient
from .muck_surface import film, noise
from .pigment import blend
from .sal import fade, g

# Lowering stations from the crown, with half width and front/rear projections in mm.
CROWN = 1728
OUTLINE = [
    (0, 0, 2, 2), (8, 65, 69, -56), (19, 108, 117, -83),
    (34, 147, 150, -106), (57, 174, 183, -127), (84, 198, 210, -143),
    (112, 209, 224, -157), (149, 215, 229, -172), (182, 222, 238, -183),
    (216, 231, 271, -189), (244, 238, 284, -197), (275, 242, 284, -206),
    (308, 229, 275, -213), (341, 213, 259, -205), (378, 194, 229, -184),
    (410, 173, 193, -175), (444, 152, 163, -162), (476, 146, 153, -158),
    (507, 156, 159, -171), (534, 174, 171, -186), (564, 191, 184, -201),
    (580, 198, 191, -209)
]


def space(x, h, z):
    return np.stack(np.broadcast_arrays(x, CROWN-h, z), -1)*.001


def contours(h):
    at, *values = np.asarray(OUTLINE).T
    station = np.clip(np.searchsorted(at, h)-1, 0, len(at)-2)
    step = at[station+1]-at[station]
    t = np.clip((h-at[station])/step, 0, 1)
    for value in values:
        slope = np.gradient(value, at)
        end = value[station]+(value[station+1]-value[station])*fade(t, 0, 1)
        yield end+step*t*(1-t)*(slope[station]*(1-t)-slope[station+1]*t)


def eye_axes(side, alt):
    return side*109, 139+5*(side>0), 51, (35 if side<0 else 17)*(1 if not alt else .80)


def lips(x, alt):
    q = np.clip(abs(x)/178, 0, 1)
    # The Baron rests in a scowl. Muck lifts the corners of the same wide mouth.
    line = 248+(28 if alt else -39)*q**1.66+3.2*np.sin(x*.022)+1.9*np.sin(x*.080)*g(x, 98)
    slit = (1.14 if alt else 6.0)*(1-q*q)
    return line-slit, line+slit


def relief(x, h, alt):
    u = abs(x)
    cheek = 24*g(u-167, 54)*g(h-191, 37)+31*g(u-167, 42)*g(h-294, 66)
    cheek -= (11+4*alt)*g(u-128-.44*(h-226), 19)*g(h-267, 44)
    cheek -= 7*g(u-142-.34*(h-222), 7)*g(h-270, 50)
    nose = x-3+2*g(h-181, 29)
    snout = 36*g(nose, 63)*g(h-192, 30)+34*g(nose, 31)*g(h-174, 46)
    snout += 21*g(abs(nose)-31, 23)*g(h-196, 16)
    q = h-203+.18*(abs(nose)-27)
    nostril = np.hypot((abs(nose)-27)/12, q/7)
    snout -= 24*fade(nostril, 1.35, .21)
    brow = (24+16*alt)*g(u-97, 65)*g(h-91+.23*(u-98), 30)
    brow += 14*g(x-34, 26)*g(h-102, 22)-8*g(u-19, 9)*g(h-92, 29)
    top, bottom = lips(x, alt)
    upper = 16*g(h-top+9, 11)*g(x, 124)
    lower = 16*g(h-bottom-9, 13)*g(x, 129)-8*g(h-bottom-29, 12)*g(x, 115)
    gathered = (.41+.60*g(x-12, 93))*g(h-371, 85)
    gland = 52*g(x-9, 96)*g(h-351, 67)-9*g(h-399+.26*u, 11)*g(x+8, 105)
    gland += 10*g(h-420+.30*u, 18)*g(x-13, 135)
    gland += gathered*(5*np.sin(.079*h-.032*x)+2*np.sin(.11*x+.109*h))
    gland -= 12*g(u-136+.42*(h-298), 12)*g(h-345, 58)
    gland -= 8*g(u-103+.64*(h-330), 9)*g(h-389, 57)
    return cheek+snout+brow+upper+lower+gland


def profile(x, h, alt):
    width, front, back = contours(h)
    a = np.clip(x/np.maximum(1, width), -.999, .999)
    c = np.sqrt(1-a*a)
    return (front+back+(front-back)*c)*.5+relief(x, h, alt)*fade(c, .06, .76)


def pore(x, h, z):
    return .57*noise(x, h, z, .37)+.29*noise(x, h, z, .092)+.14*noise(x, h, z, .024)


def color(ref, x, h, z, c, alt):
    row = 544*alt
    v = np.interp(h, [0, 83, 139, 182, 210, 250, 281, 330, 397, 463, 526],
                  [78, 100, 151, 184, 208, 238, 267, 310, 387, 448, 507])
    u = 366+1.07*x
    eyes = fade(abs(x), 49, 82)*fade(h, 106, 127)*fade(h, 171, 154)
    v += eyes*50
    snout = fade(abs(x), 96, 42)*fade(h, 126, 163)*fade(h, 284, 218)
    u += 104*np.where(x>=0, 1, -1)*snout
    v += 72*snout
    face, pores = film(ref, u, row+v, 8)
    d = np.clip(1074+.85*z, 965, 1263)
    side, granules = film(ref, d, row+np.clip(248+.47*h, 250, 466), 8)
    belly = fade(h, 262, 343)*fade(abs(x)+.09*(h-340), 179, 74)*fade(c, .12, .89)
    olive = [.456, .431, .293] if not alt else [.451, .358, .391]
    ivory = [.687, .568, .439] if not alt else [.664, .515, .434]
    tint = blend(np.array(olive), np.array(ivory), belly)
    front = fade(c, .27, .83)
    photos = blend(side, face, front)
    mottle = 1+.19*pore(x, h, z)+.13*noise(x, h, z, .039)
    projection = fade(c, -.39, .17)*fade(h, 523, 450)
    photos = blend(tint*mottle[..., None], photos, (.27+.23*belly)*projection)
    detail = blend(granules, pores, front)*projection[..., None]
    neck = np.array([.501, .410, .301] if not alt else [.499, .379, .403])
    throat = blend(neck, np.array(ivory)*.84, .37*belly)
    photos = blend(photos, throat*mottle[..., None], fade(h, 416, 545)*.91)
    return np.maximum(.014, photos+.57*detail)


def parotoid(a, h):
    out = np.zeros_like(a)
    for i, (arc, y, radius, raise_mm) in enumerate([
        (1.28, 217, 37, 23), (1.19, 261, 35, 32), (1.25, 301, 23, 15),
        (1.07, 288, 20, 14), (1.48, 249, 16, 9), (1.47, 282, 19, 11),
        (1.60, 213, 19, 12), (1.32, 333, 19, 13), (1.55, 315, 15, 8),
        (1.65, 271, 13, 8), (1.75, 240, 14, 6), (1.40, 197, 11, 6)
    ]):
        skew = .034*np.sign(a)*(1 if i%2 else -1)
        u = (abs(a)-arc+skew)*210-.27*(h-y)
        v = h-y-4*np.sign(a)
        out += .78*raise_mm*g(u, .65*radius)*g(v, radius*.72)
    return out


def head(alt):
    arc = np.r_[np.linspace(-np.pi, -1.27, 23, endpoint=False),
                np.linspace(-1.27, 1.27, 113), np.linspace(1.27, np.pi, 24)[1:]]
    rows = np.unique(np.r_[np.linspace(0, 226, 38), np.linspace(227, 239, 5), np.arange(239, 273, 1.4),
                           np.linspace(273, 319, 13), np.linspace(320, 580, 38)])
    a, v = np.meshgrid(arc, rows)
    c, s = np.cos(a), np.sin(a)
    front = fade(c, .07, .62)
    width, _, _ = contours(v)
    top, base = lips(width*s, alt)
    opener = fade(v, 250, 258)
    h = v+front*((top-250)*(1-opener)+(base-258)*opener)*fade(v, 203, 244)*fade(v, 318, 264)
    width, lo, hi = contours(h)
    x = width*s
    z = (lo+hi+(lo-hi)*c)*.5+front*relief(x, h, alt)
    eye = sum(g(x-cx, 56)*g(h-cy, 32) for cx, cy, _, _ in [eye_axes(-1, alt), eye_axes(1, alt)])
    bumps = parotoid(a, h)
    fine = 3.7*pore(x, h, z)*fade(v, 0, 42)*fade(v, 526, 462)*(1-.95*eye)
    x += .85*bumps*s+.44*fine*s
    z += .75*bumps*c+fine

    oral = fade(abs(x), 190, 137)*fade(c, .40, .78)
    cavity = fade(v, 249.5, 252.4)*fade(v, 258.5, 255.8)*oral
    z -= 87*cavity
    jaw = (opener*oral+fade(h, 224, 391)*(1-oral))*fade(z, -90, 169)*fade(h, 504, 411)
    neck = fade(h, 416, 538)*fade(c, .65, -.51)*.80+fade(h, 457, 551)*fade(c, -.56, .76)*.81
    lower = neck*fade(h, 514, 580)*.88
    # Wrap the outer hinge up into the cheek. The hidden back blends into the neck.
    h -= 36*fade(c, .60, -.35)*fade(h, 241, 407)*fade(h, 526, 469)
    neck_fold = fade(v, 414, 486)*fade(v, 564, 494)*fade(c, .18, .79)
    z += neck_fold*(10*g(h-462+.15*abs(x), 13)-5*g(h-476+.18*abs(x), 9))

    def bones(_, __):
        face = 1-neck
        return {'face': face*(1-jaw), 'jaw': face*jaw, 'neck': neck-lower, 'chest': lower}

    grid = Grid('head', space(x, h, z), wrap=True, section='face', bones=bones, crease=163,
                attrs=dict(x=x, h=h, z=z, c=c, cavity=cavity, bumps=bumps))
    brow = front*g(abs(x)-110, 67)*g(h-96, 32)
    grid.morph('Blink', space(0*x, -5.6*brow, -1.9*brow)-space(0, 0, 0))
    grid.morph('Look', space(4*eye*front, 0, 0)-space(0, 0, 0))
    grid.morph('Focus', space(-7*np.sign(x)*brow, 12*brow, 1.8*brow)-space(0, 0, 0))
    grid.morph('Surprise', space(0, -17*brow, 1.7*brow)-space(0, 0, 0))
    mouth = oral*g(v-254, 43)
    grid.morph('Shout', space(.071*x*mouth, (13*opener-7)*mouth, -6*mouth)-space(0, 0, 0))
    return orient(grid)


def skin(ref, t, alt):
    x, h, z, c, cavity = [t.get(name) for name in ('x', 'h', 'z', 'c', 'cavity')]
    col = color(ref, x, h, z, c, alt)
    top, base = lips(x, alt)
    lip = (g(h-top+8, 10)+g(h-base-9, 12))*g(x, 150)*fade(c, .45, .82)
    lip_col = np.array([.557, .382, .322])*(.94+.13*pore(x, h, z))[..., None]
    col = blend(col, lip_col, np.minimum(.77, .44*lip))
    n = abs(x-3+2*g(h-181, 29))-27
    groove = np.hypot(n/10.5, (h-203+.18*n)/6.4)
    nose = fade(groove, 1.32, .44)*fade(c, .73, .93)
    col = blend(col, np.array([.062, .040, .033]), .93*nose)
    ward = np.array([.521, .455, .251] if not alt else [.636, .455, .253])
    col = blend(col, ward*(.91+.14*pore(x, h, z))[..., None], .58*fade(t.get('bumps'), 13, 35))
    dark = np.array([.069, .023, .028])
    palate = .52*g(x-9, 117)*fade(h, 241, 256)
    inner = blend(dark, np.array([.157, .056, .061]), palate)
    return blend(col, inner, fade(cavity, .035, .68))


def teeth(alt):
    arches = [
        [(-123, 8, 22), (-100, 10, 27), (-75, 9, 20), (-45, 11, 27), (-20, 12, 24),
         (8, 11, 25), (36, 11, 20), (65, 9, 24), (91, 7, 16), (117, 9, 21)],
        [(-112, 7, 18), (-83, 10, 24), (-56, 7, 18), (-33, 10, 22), (-6, 8, 18),
         (21, 11, 23), (50, 9, 22), (78, 9, 20), (113, 11, 26)]
    ]
    for lower, arch in enumerate(arches):
        for i, (x, width, length) in enumerate(arch):
            top, bottom = lips(x, alt)
            tilt = np.sin(i*6.92+lower*9)*3.4
            h = (bottom-9.8 if lower else top+9)-alt*5.0+tilt
            a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 14), np.linspace(0, 1, 11))
            bulb = np.sin(np.pi*v)**.29
            xx = x+width*bulb*np.sin(a)+tilt*(v-.5)
            yy = h+(v if lower else v-1)*length
            yy += 1.6*np.sin(a)*bulb
            zz = profile(np.full_like(a, x), np.full_like(a, h), alt)-29+9.9*np.cos(a)*bulb-alt*4
            p = space(xx, yy, zz)
            p[0], p[-1] = p[0].mean(0), p[-1].mean(0)
            yield orient(Grid('tooth', p, wrap=True, bones='jaw' if lower else 'face',
                              section='face', crease=134, attrs={'stain': np.full(a.shape, tilt)}))


def enamel(_, t):
    stain = .76+.19*np.sin(t.v*np.pi)+.017*np.cos(t.u*52)+.022*t.get('stain')
    return np.array([.77, .673, .473])*stain[..., None]


def tongue():
    a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 40), np.linspace(0, 1, 19))
    w = np.sin(v*np.pi)**.57
    x = 72*w*np.sin(a)+1.6*np.sin(v*7)
    h = 271+13*w*np.cos(a)+v*9
    z = 193+93*v-7*g(x, 10)*fade(v, .4, .8)
    p = space(x, h, z)
    p[0], p[-1] = p[0].mean(0), p[-1].mean(0)
    return orient(Grid('tongue', p, wrap=True, bones='jaw', section='face', crease=149))


def tongue_paint(_, t):
    x, _, _ = np.moveaxis(t.P*1000, -1, 0)
    return np.array([.429, .163, .192])*(.81-.19*g(x, 8)+.24*np.cos(t.u*106)**4)[..., None]


def portrait(add, alt):
    from .muck_eyes import eye_patch, eyelid, iris

    add(head(alt), (6, 6, 1428, 1010), lambda ref, t: skin(ref, t, alt))
    for i, side in enumerate((-1, 1)):
        add(eye_patch(side, alt, True), (1450, 6+293*i, 266, 276), lambda ref, t: eyelid(ref, t, alt))
        add(eye_patch(side, alt, False), (1732, 6+293*i, 305, 276),
            lambda ref, t, cloudy=alt and side<0: iris(ref, t, cloudy))
    for i, tooth in enumerate(teeth(alt)):
        add(tooth, (1450+(i%10)*59, 593+(i//10)*82, 49, 69), enamel)
    add(tongue(), (1450, 764, 585, 239), tongue_paint)
