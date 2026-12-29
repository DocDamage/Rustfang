"""Bubba's scarred face, low brow and articulated lower jaw."""
import numpy as np

from kit import Grid, orient
from .crypt_body import TORSO, chest_relief
from .muck_surface import film, noise
from .pigment import blend
from .sal import fade, g

CROWN = 2087
OUTLINE = [
    (0, 0, -19, -19), (8, 55, 48, -85), (23, 88, 80, -123), (43, 110, 103, -146),
    (68, 121, 112, -161), (93, 124, 113, -168), (113, 124, 101, -167),
    (137, 124, 106, -174), (159, 128, 123, -182), (185, 132, 132, -183),
    (206, 132, 137, -182), (232, 134, 149, -174), (255, 128, 157, -167),
    (274, 116, 152, -161), (292, 107, 122, -155), (315, 112, 100, -153),
    (339, 125, 94, -163), (368, 143, 98, -174), (395, 164, 106, -184),
    (430, 195, 116, -202)
]
OUTLINE.extend((CROWN-y,w,z,rear) for y,w,z,rear in TORSO[1:])
BASE = np.array([[.472, .377, .418], [.522, .416, .353]])


def space(x, h, z):
    return np.stack(np.broadcast_arrays(x, CROWN-h, z), -1)*.001


def contour(h):
    at, *measure = np.array(OUTLINE).T
    segment = np.clip(np.searchsorted(at, h)-1, 0, len(at)-2)
    span = at[segment+1]-at[segment]
    t = np.clip((h-at[segment])/span, 0, 1)
    for a in measure:
        slope = np.gradient(a, at)
        ease = a[segment]+(a[segment+1]-a[segment])*fade(t, 0, 1)
        yield ease+span*t*(1-t)*(slope[segment]*(1-t)-slope[segment+1]*t)


def eye_axes(side):
    return side*53-1.5, 111-side, 23.4, 6.0+.74*side


def lips(x):
    u = np.clip(abs(x)/90, 0, 1)
    line = 187-8.6*u**1.48+2.7*np.sin(x*.047)-.021*x
    fissure = (1-u*u)*4.0
    return line-fissure, line+fissure


def scar(x, h):
    line = x-35-.36*(h-63)-1.5*np.sin(h*.15)
    return g(line, 2.5)*fade(h, 61, 71)*fade(h, 100, 89)+(
        g(x+84-.51*(h-190)-2*np.cos(h*.15), 2.7)*fade(h, 186, 197)*fade(h, 251, 230))


def relief(x, h):
    u = abs(x)
    bruise = 24*g(u-53, 30)*g(h-87+.16*(u-52), 17)+12*g(u-33, 27)*g(h-76, 25)
    orbit = -11*g(u-54, 26)*g(h-110, 13)+8*g(u-53, 23)*g(h-128-.077*(u-49), 11)
    crease = -4*g(h-135+.22*(u-45), 3)*g(u-61, 19)-8*g(u-12, 5)*g(h-77, 17)
    nose = x+2.1+1.8*np.sin(h*.085)
    snout = 31*g(nose, 17)*g(h-126, 31)+37*g(nose, 25)*g(h-147, 14)
    snout += 19*g(abs(nose)-19, 10)*g(h-151, 10)
    opening = np.hypot((abs(nose)-17)/8, (h-157+.15*(abs(nose)-15))/5.3)
    snout -= 21*fade(opening, 1.28, .48)
    cheek = 22*g(u-96, 27)*g(h-147, 23)+15*g(u-104, 28)*g(h-216, 32)
    cheek -= 8*g(u-46-(h-154)*1.57, 7)*g(h-166, 19)
    top, base = lips(x)
    muzzle = 9*g(h-top+8, 11)*g(x, 65)+11*g(h-base-6, 14)*g(x, 65)
    muzzle -= 4*g(h-base-24, 11)*g(x, 67)
    tusk_socket = 18*g(u-89, 18)*g(h-203, 17)-5*g(u-68, 9)*g(h-214, 16)
    jaw = 16*g(x+6, 71)*g(h-258, 33)+11*g(u-101, 26)*g(h-252, 23)
    tendon = g(u-27-.44*(h-327), 16)*g(h-360,65)*9+3.8*g(x,15)*g(h-331,24)
    return bruise+orbit+crease+snout+cheek+muzzle+tusk_socket+jaw+tendon-3.1*scar(x, h)


def depth(x, h):
    width, front, rear = contour(h)
    c = np.sqrt(1-np.clip(x/np.maximum(.3, width), -.999, .999)**2)
    return (front+rear+(front-rear)*c)*.5+relief(x, h)*fade(c, .18, .81)


def scalp(h, a):
    c = np.cos(a)
    reach = 48+161*fade(c,.59,-.91)+20*g(a,.21)+5*np.sin(13*a)*fade(c,.66,.94)
    edges = 4.1*np.sin(24*a)+2.6*np.cos(52*a-1.9)+1.5*np.sin(h*.21+37*a)
    return fade(h,reach+edges+6,reach+edges-7)


def head():
    arc = np.r_[np.linspace(-np.pi, -1.18, 21, endpoint=False), np.linspace(-1.18, 1.18, 111),
                np.linspace(1.18, np.pi, 22)[1:]]
    rows = np.unique(np.r_[np.linspace(0, 89, 22), np.linspace(90, 143, 21), np.linspace(144, 176, 17),
                           np.arange(177,205,1.3),np.linspace(206,291,24),np.linspace(293,430,24),
                           np.linspace(433,615,18),np.linspace(620,1180,26)])
    a, v = np.meshgrid(arc, rows)
    s, c = np.sin(a), np.cos(a)
    front = fade(c, .24, .73)
    width, _, _ = contour(v)
    top, lower = lips(width*s)
    blend_lips = fade(v, 183, 191)
    h = v+((top-183)*(1-blend_lips)+(lower-191)*blend_lips)*front*fade(v, 152, 178)*fade(v, 231, 200)
    width, toward, rear = contour(h)
    x = width*s
    z = (toward+rear+(toward-rear)*c)*.5+front*relief(x, h)
    lips_mask = fade(abs(x), 91, 62)*front
    cavity = fade(v, 182, 185.4)*fade(v, 192.6, 188.1)*lips_mask
    z -= 52*cavity
    brow = g(abs(x)-52, 34)*g(h-87+.13*(abs(x)-50), 24)*front
    tear = fade(abs(x), 29, 45)*fade(abs(x), 92, 75)*g(h-111, 22)*front
    z += 2.3*noise(x, v, z, .17)*(1-.91*np.maximum(lips_mask, tear))*fade(v, 0, 43)
    z += 1.4*noise(x,h,z,.061)*fade(h,32,77)*fade(h,470,320)
    z += chest_relief(x,CROWN-v,z,c)*fade(v,429,477)
    hair = scalp(v,a)
    quiff = 19*g(v-29,38)*fade(c,-.20,.78)
    fibre = (7.9+quiff+2.6*np.cos(27*a+.091*v))*hair*fade(v,3,19)
    x += s*fibre
    z += c*fibre
    h -= .65*fibre*fade(v,105,42)
    # Back of the jaw sweeps up behind the ear before meeting the neck.
    h -= 39*fade(c,.55,-.56)*fade(v,191,281)*fade(v,416,312)
    jaw = (blend_lips*lips_mask+fade(v, 178, 261)*(1-lips_mask))*fade(z, -41, 113)*fade(v, 350, 272)
    lower_neck = fade(v,263,411)*fade(c,.79,-.55)*.71+fade(v,295,417)*fade(c,-.50,.81)*.80
    chest = lower_neck*fade(v, 375, 430)*.88
    torso = fade(v,400,512)
    spine = fade(v,622,760)
    hips = fade(v,913,1050)
    clav = fade(abs(x),252,359)*g(v-494,98)*.53

    def bones(_, __):
        face = (1-lower_neck)*(1-torso)
        chest_weight = torso*(1-spine)
        return {'face':face*(1-jaw),'jaw':face*jaw,'neck':(lower_neck-chest)*(1-torso),
                'chest':chest*(1-torso)+chest_weight*(1-clav),'spine':torso*spine*(1-hips),
                'hips':torso*spine*hips,'clavicle0':chest_weight*clav*(x<0),
                'clavicle1':chest_weight*clav*(x>=0)}

    grid = Grid('head', space(x, h, z), wrap=True, section='face', bones=bones, crease=155,
                attrs=dict(x=x,h=h,z=z,c=c,cavity=cavity,v=v,a=a))

    def shape(name, dx=0, dy=0, dz=0):
        grid.morph(name, space(dx, dy, dz)-space(0, 0, 0))

    shape('Blink', dy=5.9*brow+4.3*tear)
    shape('Look', dx=4.3*tear, dy=-.9*tear)
    shape('Focus', dx=-4.3*np.sign(x)*brow, dy=9*brow+4*tear, dz=3.5*brow)
    shape('Surprise', dy=-13*brow-4.6*tear, dz=-2*brow)
    stretch = lips_mask*g(v-186, 31)
    shape('Shout', dx=.088*x*stretch, dy=(12*blend_lips-6)*stretch-4*brow, dz=-3*stretch)
    return orient(grid)


def pigment(ref, x, h, z, c, alt):
    u = 343+.97*x
    y = np.interp(h, [0, 56, 88, 109, 143, 157, 186, 216, 256, 286, 320, 365, 430],
                  [110, 125, 168, 189, 210, 229, 268, 307, 350, 399, 448, 503, 552])
    y += alt*(596-14*fade(h, 292, 357))
    # The movable eyes, lips and teeth own their own pigment.
    eye = g(abs(x)-53, 27)*g(h-109, 13)
    oral = fade(abs(x), 101, 69)*g(h-189, 23)
    tusk = g(abs(x)-99, 15)*g(h-201, 36)
    adjusted = y+43*eye+30*oral+44*tusk
    face, pore = film(ref, u, adjusted, 8)
    profile = np.clip(847-.67*z, 763, 946)
    skin_v = np.clip(y+38*eye+32*oral+40*tusk, alt*581+180, alt*581+548)
    side, grain = film(ref, profile, skin_v, 8)
    turn = fade(c, .37, .90)
    patch = blend(side, face, turn)
    detail = blend(grain, pore, turn)
    base = BASE[int(alt)]*(1+.084*noise(x,h,z,.068)+.12*noise(x,h,z,.28))[..., None]
    cheeks = g(abs(x)-77,74)*g(h-155,75)
    coverage = (.15+.20*turn+.07*cheeks)*fade(h, 39, 77)*fade(c, -.41, .40)
    coverage *= fade(h,345,293)*(1-.75*np.maximum.reduce([eye, oral, tusk]))
    tone = blend(base,patch,coverage)+detail*(.62*coverage)[..., None]
    chin = fade(h, 222, 273)*fade(h, 320, 279)*fade(abs(x), 129, 76)*fade(c, .12, .84)
    hairs = fade(noise(x,h,z,.59), -.12,.50)*fade(noise(x,h,z,.27), -.28,.62)
    tone *= (1-.40*chin*fade(hairs, .05, .67))[..., None]
    tone *= 1-.12*(g(h-120,17)*g(abs(x)-55,24)*fade(c,.44,.78))[...,None]
    return np.clip(tone, .014, .9)


def makeup(tone, x, h, z, c):
    # Chipped greasepaint runs through the brow wrinkles and stops at the mouth.
    front = fade(c, .35, .88)
    u = abs(x-1)
    upper = g(u-17-.73*(h-45),12)*fade(h,41,53)*fade(h,109,89)
    cheek = g(u-56-.77*(h-117),9)*fade(h,114,124)*fade(h,181,169)
    bridge = g(x+2,12)*g(h-104,17)
    dusty = .61+.39*fade(noise(x,h,z,.40),-.70,.36)
    wine = (g(u-56,48)*g(h-112,31)+.37*g(x,79)*g(h-60,31))*front
    tone = blend(tone,np.array([.302,.188,.185]),.76*wine*dusty)
    whites = fade(upper+cheek+bridge,.30,.62)*front*dusty
    return blend(tone,np.array([.749,.678,.565]),.91*whites)


def paint(ref, t, alt):
    x, h, z, c, cavity, v = [t.get(a) for a in ('x', 'h', 'z', 'c', 'cavity', 'v')]
    tone = pigment(ref, x, h, z, c, alt)
    front = fade(c, .35, .88)
    if alt:
        tone = makeup(tone,x,h,z,c)
    top, lower = lips(x)
    smirk = .32*(g(h-top+6, 8)+g(h-lower-6, 9))*g(x, 71)*front
    lip = [.493,.308,.339] if not alt else [.494,.309,.263]
    tone = blend(tone, np.array(lip), np.minimum(smirk, .57))
    n = abs(x+2.1+1.8*np.sin(h*.085))-17
    opening = np.hypot(n/7.7, (h-157+.15*(n+2))/5.0)
    tone = blend(tone, np.array([.045,.023,.028]), .9*fade(opening, 1.18, .53)*front)
    tone = blend(tone, np.array([.664,.414,.391]), .68*scar(x, h)*front)
    inner = blend(np.array([.034,.012,.019]),np.array([.165,.063,.074]),g(x+9,53)*fade(v,182,192))
    tone = blend(tone,inner,fade(cavity,.022,.67))
    chest = g(abs(x)-72,79)*g(h-554,111)*fade(c,.35,.78)
    stubble = fade(noise(x,h,z,.59)+.44*noise(x,h,z,.37),.16,.74)
    tone *= 1-.23*chest[...,None]*stubble[...,None]
    tone = blend(tone,np.array([.205,.145,.143]),fade(v,1048,1111))
    a = t.get('a')
    grooming = scalp(v,a)
    row = (628 if alt else 25)+34+32*np.sin(a*.83)
    column = 329+126*np.sin(2.1*a)
    tuft, grain = film(ref,column,row,5)
    strands = (.83+.09*np.sin(101*a+.118*v)+.17*noise(x,h,z,.32))[...,None]
    hair_tone = np.array([.166,.091,.134] if not alt else [.175,.092,.094])*strands
    hair_tone += .15*(tuft-.18)+.34*grain
    return blend(tone,np.maximum(.035,hair_tone),grooming)


def portrait(add, alt):
    from .crypt_features import eye, iris, lid, mouth_parts, pinna

    add(head(), (6, 6, 1400, 1011), lambda ref, t: paint(ref, t, alt))
    for i, side in enumerate((-1, 1)):
        add(pinna(side), (1424, 6+i*226, 271, 211), lambda ref, t: lid(ref, t, alt, .10))
        add(eye(side, lid=True), (1711, 6+i*226, 154, 211), lambda ref, t: lid(ref, t, alt, .43))
        add(eye(side, lid=False), (1880, 6+i*226, 158, 211), iris)
    for grid, rect, pigment_function in mouth_parts():
        add(grid, rect, pigment_function)
