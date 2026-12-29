"""The mechanic's coveralls and boots, laid over the sculpted man. Millimetres: x to his left, f forward, z up."""
import math
import numpy as np
import lower
from body import coat, lay, line, loft, poly, seat, strokes
from field import Field
from kit import box, cap, ell, hexa, ramp, si, solid, spline, ss, su, tube, turn
from limbs import arms, body
from head import SKIN, SHADE

CLOTH, CLOTHD, CLOTHL, SEAM, BRASS, TEE = map(hexa, ('756C70', '4A4246', '958B8F', '29252D', 'D9A63C', '9AA58C'))
_torso = None


def man(P):
    """The sculpted torso, without the hollows cloth would not follow; a little slimmer, standing on his soles."""
    x, f, z = P; q = _torso((np.asarray(x)/.94, np.asarray(f)+22, np.asarray(z)-12)); return si(q, np.abs(x)-184, 36)


LEG = [(1010, 62, 84, 8, 84), (950, 82, 108, 8, 94), (900, 98, 122, 8, 101), (860, 106, 126, 8, 106), (800, 110, 126, 6, 116), (700, 107, 119, 0, 133), (600, 101, 112, -7, 149), (500, 95, 104, -15, 165), (420, 94, 101, -23, 178), (350, 99, 105, -31, 190), (280, 108, 114, -37, 203), (225, 102, 108, -39, 213), (186, 84, 92, -39, 218), (156, 85, 93, -39, 221)]
# folds as (degrees round, height, degrees round, height, width); on a leg 0 is outside, 90 in front, 180 inside
LEGF = [(176, 790, 122, 716, 9), (168, 742, 88, 668, 8), (150, 560, 66, 492, 13), (28, 520, 88, 476, 9), (166, 470, 92, 402, 12), (16, 452, 70, 392, 8), (60, 392, 128, 336, 13), (170, 356, 112, 306, 9), (10, 318, 84, 262, 13), (150, 268, 74, 222, 11), (24, 236, 96, 206, 8), (100, 330, 138, 286, 6),
        (-172, 778, -112, 700, 10), (-150, 640, -96, 588, 8), (-28, 548, -98, 484, 13), (-168, 500, -104, 436, 11), (-20, 440, -84, 398, 9), (-150, 396, -62, 318, 14), (-14, 330, -76, 282, 10), (-160, 292, -92, 236, 12), (-24, 250, -88, 210, 9), (22, 420, -30, 356, 9), (-18, 300, 24, 246, 8)]
r_ = np.random.default_rng(3)
BODYF = [(d, 1098, d+r_.uniform(-7, 7), 1098+r_.uniform(34, 78), r_.uniform(3.5, 6)) for d in range(-176, 180, 15)]+[(d, 1036, d+r_.uniform(-6, 6), 1036-r_.uniform(26, 60), r_.uniform(3, 5)) for d in range(-172, 180, 17)]
BODYF += [(33, 1345, 66, 1238, 9), (147, 1345, 114, 1238, 9), (48, 1240, 76, 1168, 8), (132, 1236, 106, 1166, 8), (-38, 1390, -72, 1200, 10), (-142, 1390, -108, 1200, 10), (-58, 1215, -86, 1128, 8), (-122, 1215, -94, 1128, 8), (20, 1290, 38, 1190, 8), (160, 1290, 142, 1190, 8), (-20, 1300, -42, 1190, 8), (-160, 1300, -138, 1190, 8), (62, 985, 86, 850, 8), (118, 985, 94, 850, 8), (-60, 960, -86, 830, 9), (-120, 960, -94, 830, 9), (60, 905, 88, 822, 7), (120, 905, 92, 822, 7)]
ARM = [np.array(p, float) for p in ((172, -5, 1408), (214, 0, 1305), (238, 6, 1228), (258, 12, 1152), (270, 19, 1096))]
RUN = np.r_[0, np.cumsum([np.linalg.norm(b-a) for a, b in zip(ARM[:-1], ARM[1:])])]
SLEEVEF = [(100, 58, 160, 108, 8), (30, 70, 90, 128, 8), (-40, 60, -100, 118, 8), (-160, 80, -110, 140, 8), (150, 120, 80, 172, 9), (60, 140, 0, 190, 9), (-20, 130, -80, 182, 9), (-130, 150, -180, 196, 8), (110, 178, 40, 214, 8), (20, 196, -50, 222, 7), (-70, 192, -140, 220, 8), (170, 200, 118, 226, 7)]


def rounds(ang, z, L, r):
    """Folds that run round something: negative inside them."""
    d = np.full(np.shape(ang), 1e9)
    for a in (-360, 0, 360): d = np.minimum(d, strokes((ang+a)*r, z, [(p*r, q, s*r, t, w) for p, q, s, t, w in L]))
    return d
def press(d, s, deep, rise): return d+deep*ramp(s, 13, -13)-rise*ramp(s, 40, 11)


def legs(P): return loft((np.abs(P[0]), P[1], P[2]), LEG, 2.2)
def leg_turn(P): q = np.array(sorted(LEG)); return np.degrees(np.arctan2(P[1]-np.interp(P[2], q[:, 0], q[:, 3]), np.abs(P[0])-np.interp(P[2], q[:, 0], q[:, 4])))
def body_turn(P): return np.degrees(np.arctan2(P[1]-8, P[0]))
def loose(P): return np.interp(P[2], (820, 900, 980, 1040, 1066, 1094, 1130, 1200, 1300, 1400, 1470, 1520), (20, 25, 23, 15, 12, 16, 27, 23, 18, 13, 7, 6))
def smooth(P):
    """The coveralls before they are folded."""
    z = P[2]; t = np.maximum(man(P)-loose(P), 820-z); return su(t, legs(P), 56)
def creases(P): z = P[2]; r = P[0] < 0; return np.minimum(rounds(leg_turn(P)+13*r, z+21*r, LEGF, 1.75)+90*ramp(z, 780, 860), rounds(body_turn(P), z, BODYF, 2.9)+90*ramp(z, 850, 790))
VEE = [(-60, 1600), (60, 1600), (33, 1496), (5, 1404), (-5, 1404), (-33, 1496)]
def coverall(P):
    x, f, z = P; d = press(smooth(P), creases(P), 15., 5.5); d = d-2.2*ramp(np.abs(z-172)-13, 1, -2); d = ss(d, np.maximum(poly(x, z, VEE), 10-f), 3); d = ss(d, cap(P, (0, -6, 1500), (0, -8, 1640), 62, 66), 3)
    return ss(d, np.maximum(loft((np.abs(x), f, z), [(120, 74, 82, -39, 221), (190, 74, 82, -39, 219)], 2.), z-184), 3)


def noise(P, k, seed): a = np.random.default_rng(seed).uniform(-1, 1, (6, 3))*k; return sum(np.sin(P[0]*q[0]+P[1]*q[1]+P[2]*q[2]+i*1.7) for i, q in enumerate(a))/3.2
STAINS = [(-88, 1196, 30, 44), (74, 1182, 24, 40), (-150, 700, 44, 78), (-168, 560, 36, 62), (140, 660, 44, 84), (150, 520, 40, 58), (-215, 262, 22, 34), (196, 430, 24, 40)]
def grime(c, P):
    x, f, z = P; n = noise(P, .085, 5)
    for i, (cx, cz, w, h) in enumerate(STAINS): r = np.hypot((x-cx)/w, (z-cz)/h)+.42*n; lay(c, hexa('43332B' if i % 2 == 0 else '5F4430'), .72*ramp(r, .95, .60)*(f > -10)); lay(c, hexa('9A6B38'), .55*ramp(np.hypot((x-cx-w*.5)/w, (z-cz+h*.5)/h)+.6*noise(P, .2, 9), .62, .4)*(f > -10))
def dress(c, P, n, s): lay(c, CLOTHL, .45*ramp(n[:, 2], .15, .55)); lay(c, CLOTHD, .55*ramp(s, 5, -7)); lay(c, CLOTHD, .45*ramp(s, 3, -4)*ramp(n[:, 2], .05, -.3))
def coverall_c(P, n):
    x, f, z = P; a = np.abs(x); c = coat(CLOTH, len(x)); s = creases(P); dress(c, P, n, s); grime(c, P); th = leg_turn(P); ln = lambda d, w=1.5: ramp(np.abs(d), w, w*.45)
    lay(c, SEAM, .8*ln(th*1.75)*(z < 850)*(z > 185)); lay(c, SEAM, .8*ln(z-187, 1.7)); lay(c, SEAM, .7*ln(z-192.5, 1.)*(np.sin(th*1.1) > -.3)); lay(c, SEAM, .8*ln(x)*(f < 0)*(z > 830)*(z < 1420)); lay(c, SEAM, .8*ln(z-1420+.10*a)*(f < -20)*(a < 178)); lay(c, SEAM, .6*ln(z-1425.5+.10*a, 1.)*(f < -20)*(a < 178))
    lay(c, SEAM, .8*ln(line(a, z, [(112, 1028), (178, 905), (190, 880)]), 1.7)*(f > 20)); lay(c, SEAM, .6*ln(line(a, z, [(104, 1028), (170, 903), (182, 878)]), 1.)*(f > 20)); lay(c, SEAM, .75*ln(line(x, z, [(24, 1028), (24, 880), (6, 852)]), 1.5)*(f > 40)); lay(c, SEAM, .75*ln(x-19, 1.3)*(f > 40)*(z > 1100)*(z < 1420)); lay(c, SEAM, .75*ln(x+19, 1.3)*(f > 40)*(z > 1100)*(z < 1420))
    pk = np.abs(poly(a, z, [(46, 996), (150, 996), (148, 900), (98, 876), (50, 900)])); lay(c, SEAM, .85*ramp(pk, 1.7, .8)*(f < -30)); lay(c, SEAM, .6*ramp(np.abs(pk-6), 1., .4)*(f < -30)*(poly(a, z, [(46, 996), (150, 996), (148, 900), (98, 876), (50, 900)]) < 0)); lay(c, SEAM, .8*ln(z-974, 1.5)*(f < -30)*(a > 46)*(a < 150)); return c


# ---- sleeves
def along(P):
    """Distance to the middle of an arm, how far down it, and the angle round it."""
    M = (np.abs(P[0]), P[1], P[2]); best = np.full(np.shape(P[0]), 1e9); h = best*0; ang = best*0
    for i, (a, b) in enumerate(zip(ARM[:-1], ARM[1:])):
        e = b-a; L = np.linalg.norm(e); e = e/L; q = [M[k]-a[k] for k in range(3)]; t = sum(q[k]*e[k] for k in range(3)); u = np.clip(t, 0, L) if 0 < i < len(ARM)-2 else np.minimum(t, L) if i == 0 else np.maximum(t, 0); u = np.maximum(u, 0) if i == 0 else u; w = [q[k]-u*e[k] for k in range(3)]; d = np.sqrt(sum(k*k for k in w)); n = d < best; best = np.where(n, d, best); h = np.where(n, RUN[i]+(t if i == 0 else u), h); ang = np.where(n, np.degrees(np.arctan2(w[1], w[0]*.9-w[2]*-.42)), ang)
    return best, h, ang
def wide(h): return np.interp(h, (-60, -10, 40, 110, 180, 226, 250), (54, 58, 64, 66, 68, 74, 70))
ROLL = 236, 336
def sleeve(P):
    d, h, ang = along(P); s = rounds(ang, h, SLEEVEF, 1.15); k = press(d-wide(h), s, 11., 4.5); return si(k, h-262, 5)
def sleeve_c(P, n): d, h, ang = along(P); c = coat(CLOTH, len(h)); dress(c, P, n, rounds(ang, h, SLEEVEF, 1.15)); grime(c, P); lay(c, SEAM, .8*ramp(np.abs(h-26-6*np.cos(np.radians(ang))), 1.6, .7)); lay(c, SEAM, .6*ramp(np.abs(h-32-6*np.cos(np.radians(ang))), 1., .4)); return c
def cuffs(P):
    d, h, ang = along(P); wob = 2.6*np.sin(np.radians(ang*2+40))+1.6*np.sin(np.radians(ang*5)); r = 74+wob+2.4*np.sin(np.radians(ang*3+h*4))-3.5*ramp(np.sin(np.radians(ang*4+h*5)), .55, 1); a = np.sqrt(np.maximum(np.abs(h-256-wob)-9, 0)**2+(d-r+5)**2)-13; b = np.sqrt(np.maximum(np.abs(h-287-wob*.6)-9, 0)**2+(d-r+4)**2)-14; return su(a, b, 7)
def cuffs_c(P, n):
    d, h, ang = along(P); wob = 2.6*np.sin(np.radians(ang*2+40))+1.6*np.sin(np.radians(ang*5)); c = coat(CLOTH*.6+CLOTHL*.4, len(h)); lay(c, CLOTHD, .8*ramp(np.abs(h-272-wob*.8), 5, 1.5)); lay(c, CLOTHD, .75*ramp(d, 66, 58)); lay(c, SEAM, .6*ramp(np.abs(h-303-wob*.6), 1.1, .4)*(d > 70)); lay(c, CLOTHD, .4*ramp(np.sin(np.radians(ang*7+h*3)), .6, 1)); return c


# ---- collar and what shows in it
NECK = [(1436, 98, 88, 2, 0), (1480, 84, 78, -2, 0), (1520, 72, 71, -5, 0), (1552, 66, 66, -6, 0), (1590, 66, 66, -6, 0)]
WING = [(52, 1560), (80, 1562), (104, 1520), (138, 1462), (112, 1432), (60, 1452), (40, 1484), (36, 1530)]
def over(P): return su(man(P)-loose(P), loft(P, NECK, 2.), 26)
def collar(P):
    x, f, z = P; a = np.abs(x); n = loft(P, NECK, 2.); band = np.maximum(np.maximum(np.abs(n-2)-3, np.maximum(z-1558, 1490-z)), -np.maximum(a-44, 12-f)); wing = np.maximum(np.abs(over(P)-7)-3.6, np.maximum(poly(a, z, WING), 2-f)); back = np.maximum(np.abs(over(P)-7)-3.6, np.maximum(np.maximum(z-1562, np.maximum(1507+.10*a-z, np.hypot(a, f+6)-92)), f-8)); return np.minimum(su(wing, back, 6), band)-.8
def collar_c(P, n): x, f, z = P; a = np.abs(x); c = coat(CLOTH*.75+CLOTHL*.25, len(x)); s = poly(a, z, WING); lay(c, SEAM, .7*ramp(np.abs(s+6), 1.2, .5)*(f > 4)); lay(c, SEAM, .7*ramp(np.abs(z-1514-.10*a), 1.2, .5)*(f < 4)); lay(c, CLOTHD, .8*(n[:, 2] < -.5)); return c
CHEST = [(1440, 60, 56, 0, 0), (1484, 57, 56, -2, 0), (1524, 54, 54, -3, 0), (1560, 52, 52, -5, 0)]
def chest(P): return su(np.maximum(smooth(P)+13, 1380-P[2]), loft(P, CHEST, 2.), 24)
def chest_c(P, n): x, f, z = P; c = coat(SKIN, len(x)); lay(c, SHADE, .5*ramp(np.abs(np.abs(x)-(6+.42*(z-1470))), 3.4, 1.2)*(f > 20)*(z > 1470)); return c
def tee(P): x, f, z = P; d = np.maximum(chest(P)-4., z-1466+.0016*x*x-6); return np.maximum(d, 1384-z)
def tee_c(P, n): x, f, z = P; c = coat(TEE, len(x)); e = z-1466+.0016*x*x-6; lay(c, hexa('6E7963'), ramp(np.abs(e+13), 1.6, .7)); return c


# ---- what is sewn and pinned on
def belt(P): d = smooth(P); return si(np.abs(d+1)-7, np.abs(P[2]-1066)-23, 4)
def belt_c(P, n):
    x, f, z = P; c = coat(CLOTH*.8+CLOTHL*.2, len(x)); lay(c, SEAM, .8*ramp(np.abs(np.abs(z-1066)-17), 1.2, .5)); return c
def loops(P):
    d = np.full(np.shape(P[0]), 1e9); a = body_turn(P)
    for g in (52, 128, 12, 168, -28, -152, -72, -108): d = np.minimum(d, np.abs((a-g+180) % 360-180)*2.9-8.5)
    return si(np.abs(smooth(P)-8.5)-2.6, np.maximum(d, np.abs(P[2]-1066)-27), 2)
def thin(name, fn, x, z, half, thick, paint, gloss=.3, metal=0., step=1.2, lift=1., r=4):
    """Something flat sewn on in front."""
    solid(name, lambda P: si(np.abs(fn(P)-lift-thick/2)-thick/2, box((P[0], P[1]*0, P[2]), (x, 0, z), (half[0], 50, half[1]), r), 1.2), (x-half[0]-5, 40, z-half[1]-5), (x+half[0]+5, 210, z+half[1]+5), step, paint, gloss, metal)
def front(P): return press(smooth(P), creases(P), 15., 5.5)
def pocket_c(x0, z0, w, h):
    def paint(P, n): x, f, z = P; c = coat(CLOTH*.85+CLOTHL*.15, len(x)); e = np.maximum(np.abs(x-x0)-w, np.abs(z-z0)-h); lay(c, SEAM, .8*ramp(np.abs(e+5), 1.1, .5)); lay(c, SEAM, .8*ramp(np.abs(z-z0-h+14), 1.2, .5)); lay(c, SEAM, .6*ramp(e, -1.6, -.4)); return c
    return paint
def cargo(P):
    x, f, z = P; a = np.abs(x); d = legs(P); u = leg_turn(P)*1.85; r = lambda z0, z1, w, k: np.sqrt(np.maximum(np.abs(u-6)-w+k, 0)**2+np.maximum(np.abs(z-(z0+z1)/2)-(z1-z0)/2+k, 0)**2)-k; b = si(d-17, r(556, 742, 62, 9), 6); fl = si(d-23, r(700, 768, 68, 8), 5); return np.where(a > 60, np.minimum(b, fl), 9.)
def cargo_c(P, n):
    x, f, z = P; u = leg_turn(P)*1.85-6; c = coat(CLOTH, len(x)); lay(c, CLOTHL, .5*ramp(n[:, 2], .3, .8)); grime(c, P); lay(c, SEAM, ramp(np.abs(z-699), 3, 1.4)*.9); lay(c, SEAM, .75*ramp(np.abs(np.maximum(np.abs(u)-56, 562-z)), 1.2, .5)*(z < 697)); lay(c, SEAM, .75*ramp(np.abs(np.maximum(np.abs(u)-62, 706-z)), 1.2, .5)*(z > 702)); lay(c, SEAM, .6*ramp(np.abs(u), 1.4, .6)*(z < 697)); return c


def rag():
    """A red shop rag stuffed in his right back pocket: one hanging sheet with deep pleats."""
    c0 = np.array([-134., 0, 985.]); f0, rz = seat(lambda P: smooth(P), c0[0], 960, True); a = math.radians(rz); out = np.array([-math.sin(a), math.cos(a)]); side = np.array([math.cos(a), math.sin(a)]); red, dark, light = map(hexa, ('BE5557', '7C2C31', 'D67F7C'))
    def fn(P):
        u = (P[0]-c0[0])*side[0]+(P[1]-f0)*side[1]; w = (P[0]-c0[0])*out[0]+(P[1]-f0)*out[1]; z = P[2]; t = np.clip((1004-z)/250, 0, 1); fold = 9*t**.7*np.sin(u*.115/(.55+.6*t)+.8)+4*t*np.sin(u*.27+z*.02); half = 34+42*t**.7; hem = 1004-z-(238-.0085*(u+16)**2+7*np.sin(u*.10+1)-12*np.abs(np.sin(u*.05))); d = np.abs(w-9-13*t-fold)-3.4; return np.maximum(np.maximum(d*.8, np.abs(u+6*t)-half), np.maximum(hem, z-1010))*.85
    def paint(P, n): u = (P[0]-c0[0])*side[0]+(P[1]-f0)*side[1]; z = P[2]; t = np.clip((1004-z)/250, 0, 1); g = np.sin(u*.115/(.55+.6*t)+.8); c = coat(red, len(u)); lay(c, dark, .7*ramp(g, -.1, -.85)); lay(c, light, .45*ramp(g, .45, .95)); return c
    solid('Rag', fn, (-235, f0-110, 735), (-40, f0+95, 1016), 1.5, paint, .22)


# ---- boots: the shape made for the officer, larger and set to his stance
def his(P): x = np.asarray(P[0]); s = np.where(x < 0, -1., 1.); return [s*(207+(np.abs(x)-225)/1.17), -25+(np.asarray(P[1])+42)/1.17, np.asarray(P[2])/1.06]
def boots(s):
    lower.BOOT, lower.BOOTL, lower.SEAM = hexa('7A4F30'), hexa('A87747'), hexa('2A1A12'); sole, mud = hexa('55473F'), hexa('7B695D')
    solid('Boots', lambda P: lower.boot(his(P)), (-345, -150, 15), (345, 230, 250), 1.8*s, lambda P, n: lower.boot_c(his(P), n), .42); solid('Eyelets', lambda P: lower.eyelets(his(P)), (-335, -60, 78), (335, 130, 176), 1.4, BRASS, .7, 1.)
    def sole_c(P, n): c = coat(sole, len(P[0])); z = P[2]/1.06; lay(c, mud, ramp(np.abs(z-28), 2.6, 1.2)); return c
    solid('Soles', lambda P: lower.sole(his(P)), (-355, -165, -6), (355, 235, 46), 1.9*s, sole_c, .25); L = []
    for sd in (1, -1):
        a = math.radians(-20); R = lambda p: np.array([sd*(225+1.17*(p[0]*math.cos(a)-p[1]*math.sin(a))), -42+1.17*(p[0]*math.sin(a)+p[1]*math.cos(a)), 1.06*p[2]])
        for k in range(5):
            z = 88+k*18; f = np.interp(z, [80, 110, 205], [90, 74, 68]); L.append((spline([R((u*21, f+4-7*u*u, z+u*9*(1 if k % 2 else -1))) for u in np.linspace(-1, 1, 9)], 14), 3.6))
        for d in (1, -1): L.append((spline([R((0, 82, 128)), R((d*15, 92, 140)), R((d*29, 86, 126)), R((d*17, 90, 114)), R((0, 84, 126))], 16), 3.1)); L.append((spline([R((0, 82, 128)), R((d*12, 96, 108)), R((d*20, 100, 88))], 10), 2.9))
    tube('Laces', L, hexa('D9A02E'), .3, sides=6)


def everything(parts, s=1.25):
    global _torso
    v, f = body()
    if 'upper' in parts: arms(v, f)
    _torso = Field(v, f, 4., 70.).blurred(14)
    if 'upper' in parts:
        solid('Sleeves', sleeve, (-345, -90, 1100), (345, 95, 1500), 2.*s, sleeve_c, .2); solid('Cuffs', cuffs, (-370, -95, 1050), (370, 120, 1240), 1.7*s, cuffs_c, .2); solid('Collar', collar, (-160, -110, 1420), (160, 150, 1575), 1.7*s, collar_c, .2)
        solid('Chest', chest, (-125, -90, 1385), (125, 130, 1556), 2.*s, chest_c, .34); solid('Tee', tee, (-140, -100, 1380), (140, 140, 1500), 2.*s, tee_c, .2)
        zf = lambda P: smooth(P); z_ = np.linspace(1406, 1096, 200); at = lower.onto(zf, z_*0, z_, 240); tube('Zip', [(np.c_[z_*0, at+2.2, z_], 4.2+.7*np.sign(np.sin(np.arange(200)*1.6)))], BRASS, .65, 1., sides=6)
        pull = lower.onto(zf, [0, 0], [1404, 1380], 240); solid('Zip pull', lambda P: np.minimum(box(P, (0, pull[0]+7, 1406), (6.5, 5, 9), 3), np.maximum(box(P, (0, pull[1]+9, 1383), (4.5, 2.2, 14), 2), -np.hypot(P[0], P[2]-1375)+2.2)), (-12, pull.min()-12, 1362), (12, pull.max()+22, 1420), .9, hexa('E8BC55'), .7, 1.)
        white = lambda P, n: (lambda c, e: (lay(c, hexa('8C8790'), ramp(np.abs(e+4), 1.2, .5)), c)[1])(coat(hexa('DAD7D2'), len(P[0])), np.maximum(np.abs(P[0]+103)-47, np.abs(P[2]-1368)-18)); thin('Name patch', front, -103, 1368, (47, 18), 3, white)
        thin('Pocket zip', front, -103, 1312, (54, 5.5), 4, lambda P, n: (lambda c: (lay(c, hexa('6B4A16'), ramp(np.abs(P[2]-1312), 1.4, .6)), c)[1])(coat(BRASS, len(P[0]))), .6, 1.); thin('Chest pocket', front, 106, 1318, (52, 56), 5, pocket_c(106, 1318, 52, 56), .2, r=9)
        for i, (x, col, tall) in enumerate(((78, '2D4C8C', 34), (92, 'D8D8DA', 40), (108, '2A2A30', 30), (124, 'B8322E', 42), (136, 'B8322E', 34))):
            fz = lower.onto(front, [x, x], [1350, 1374+tall], 240); solid(f'Pen {i}', lambda P: cap(P, (x, fz[0]+3, 1346), (x+1, fz[1]+7, 1372+tall), 5.2, 4.6), (x-9, fz.min()-10, 1335), (x+10, fz.max()+18, 1386+tall), 1.2, hexa(col), .6)
    if 'lower' in parts:
        solid('Coverall', coverall, (-345, -170, 145), (345, 215, 1560), 2.6*s, coverall_c, .2); solid('Belt', belt, (-260, -170, 1030), (260, 200, 1100), 2.*s, belt_c, .2); solid('Belt loops', loops, (-260, -180, 1030), (260, 210, 1102), 1.8, CLOTH*.6+CLOTHL*.4, .2)
        solid('Cargo pockets', cargo, (-290, -110, 540), (290, 130, 785), 2.*s, cargo_c, .2); rag(); boots(s)
