"""The second patrol officer's uniform: a short-sleeved shirt over the shelf's strong man, and the first officer's trousers,
belt gear and boots fitted to a bigger man. Millimetres: x to his left, f forward, z up."""
import math
from pathlib import Path
import bpy
import numpy as np
import body as hers
import lower
from body import coat, lay, line, loft, patch_c, poly, seat, strokes
from clothes import his, press, rounds
from field import Field
from kit import box, cap, ell, hexa, ramp, si, solid, spline, ss, su, tube, turn
from man_arms import arms
from man_head import SHADE, SKIN, smooth_mesh

SHELF = Path(__file__).resolve().parents[3]/'art'/'bodies'/'bodies.blend'
NAVY, NAVYD, NAVYL, SEAM, GOLD, BLACK, BLACKD, BLACKL = map(hexa, ('403F55', '262638', '5E5D76', '171722', 'F0B93A', '34313A', '17151A', '6E6A76'))
SWAP = {'48437A': '343149', '7D5440': '6E6A76'}          # her violet and brown shades, in his navy and black
for m in (lower, hers): m.hexa = lambda h: hexa(SWAP.get(h, h))
lower.PANT, lower.PANTD, lower.PANTL, lower.SEAM = NAVY, NAVYD, NAVYL, SEAM; hers.LEATH, hers.LEATHD, hers.GOLD = BLACK, BLACKD, GOLD
_torso = None


def man(P):
    x, f, z = (np.asarray(v) for v in P); lean = np.interp(z, (1000, 1120, 1200, 1300, 1400, 1600), (-26, -34, -36, -44, -54, -60))
    return si(_torso((x/1.04, (f-lean)/1.02, z/1.02)), np.abs(x)-196, 36)


# ---- shirt
def loose(z): return np.interp(z, (1020, 1060, 1120, 1200, 1300, 1400, 1500), (14, 16, 27, 25, 13, 8, 6))
def around(P): return np.degrees(np.arctan2(P[1]+16, P[0]))
def both(L): return L+[(180-a, b, 180-c, d, w) for a, b, c, d, w in L]
r_ = np.random.default_rng(8)
FOLDS = both([(34, 1342, 60, 1262, 8), (22, 1190, 58, 1112, 9), (40, 1140, 78, 1078, 8), (14, 1270, 36, 1196, 7), (66, 1106, 84, 1068, 6), (-34, 1400, -66, 1250, 10), (-26, 1300, -58, 1180, 9), (-50, 1220, -84, 1112, 9), (-22, 1170, -52, 1090, 8), (-60, 1120, -86, 1070, 7)])
FOLDS += [(d, 1062, d+r_.uniform(-6, 6), 1062+r_.uniform(22, 46), r_.uniform(3, 5)) for d in range(-172, 180, 21)]
def plain_shirt(P): return man(P)-loose(P[2])
def creases(P): return rounds(around(P), P[2], FOLDS, 3.)
VEE = [(-66, 1640), (66, 1640), (42, 1536), (5, 1470), (-5, 1470), (-42, 1536)]
def shirt(P):
    x, f, z = P; d = press(plain_shirt(P), creases(P), 11., 3.5); d = d-1.6*ramp(np.abs(x)-14, 1, -1)*(f > 20)*ramp(z, 1475, 1465)
    d = np.maximum(d, 1026-z); d = ss(d, np.maximum(poly(x, z, VEE), -10-f), 3); return ss(d, cap(P, (0, -38, 1520), (0, -40, 1660), 68, 72), 3)
def cloth(P, n, s): c = coat(NAVY, len(P[0])); lay(c, NAVYL, .45*ramp(n[:, 2], .15, .6)); lay(c, NAVYD, .60*ramp(s, 5, -7)); lay(c, NAVYD, .5*ramp(s, 3, -4)*ramp(n[:, 2], .05, -.3)); return c
def ln(d, w=1.5): return ramp(np.abs(d), w, w*.45)
def shirt_c(P, n):
    x, f, z = P; a = np.abs(x); c = cloth(P, n, creases(P)); lay(c, SEAM, .8*ln(a-14)*(f > 20)*(z < 1470)); lay(c, SEAM, .8*ln(z-1428+.08*a)*(f < -30)); lay(c, SEAM, .7*ln(x)*(f < -30)*(z < 1427)); return c


# ---- sleeves
ARM = [np.array(p, float) for p in ((202, -40, 1420), (246, -31, 1322), (274, -17, 1242), (292, -5, 1186))]
RUN = np.r_[0, np.cumsum([np.linalg.norm(b-a) for a, b in zip(ARM[:-1], ARM[1:])])]; HEM = 206.
def along(P):
    """Distance to the middle of an arm, how far down it, and the angle round it."""
    M = (np.abs(P[0]), P[1], P[2]); best = np.full(np.shape(P[0]), 1e9); h = best*0; ang = best*0
    for i, (a, b) in enumerate(zip(ARM[:-1], ARM[1:])):
        e = b-a; L = np.linalg.norm(e); e = e/L; q = [M[k]-a[k] for k in range(3)]; t = sum(q[k]*e[k] for k in range(3)); u = np.clip(t, 0, 1e9 if i == len(ARM)-2 else L)
        w = [q[k]-u*e[k] for k in range(3)]; d = np.sqrt(sum(k*k for k in w)); n = d < best; best = np.where(n, d, best); h = np.where(n, RUN[i]+(t if i == 0 else u), h)
        ang = np.where(n, np.degrees(np.arctan2(w[1], w[0]*.92+w[2]*.38)), ang)
    return best, h, ang
def wide(h): return np.interp(h, (-60, -10, 40, 110, 170, 210), (56, 66, 74, 80, 84, 86))
SLEEVEF = [(96, 176, 150, 120, 8), (60, 120, 112, 70, 8), (-100, 180, -150, 118, 8), (-60, 128, -118, 74, 8), (168, 186, 128, 150, 7), (-170, 176, -128, 140, 7), (130, 100, 172, 54, 8), (-126, 96, -170, 50, 8)]
def sleeve(P):
    d, h, ang = along(P); k = press(d-wide(h), rounds(ang, h, SLEEVEF, 1.3), 7., 3.5); k = k-1.6*ramp(h, HEM-27, HEM-24); k = si(k, h-HEM, 4); return ss(k, np.maximum(d-wide(h)+6, HEM-46-h), 3)
def sleeve_c(P, n): d, h, ang = along(P); c = cloth(P, n, rounds(ang, h, SLEEVEF, 1.3)); lay(c, SEAM, .85*ln(h-HEM+26, 1.6)); lay(c, NAVYD, .85*ramp(d-wide(h), -3.5, -6)*ramp(h, HEM-60, HEM-40)); lay(c, SEAM, .7*ln(h-12-9*np.cos(np.radians(ang)))); return c
B = 1.26
def badge_space(P): return [P[0], (P[1]+33)/B+10, (P[2]-1362)/B+1262]
def patches(P): d, h, ang = along(P); q = badge_space(P); return si(np.abs(d-wide(h)-1.8)-2.4, np.maximum(poly(q[1]-10, q[2]-1262, hers.SHIELD)*B, 215-np.abs(P[0])), 1.2)


# ---- collar, throat, straps on the shoulders
NECK = [(1450, 108, 94, -32, 0), (1496, 94, 87, -34, 0), (1536, 81, 80, -37, 0), (1568, 75, 75, -38, 0), (1610, 75, 75, -38, 0)]
WING = [(52, 1574), (82, 1576), (106, 1536), (134, 1478), (108, 1450), (60, 1472), (42, 1502), (38, 1544)]
def over(P): return su(plain_shirt(P), loft(P, NECK, 2.), 26)
def collar(P):
    x, f, z = P; a = np.abs(x); n = loft(P, NECK, 2.); band = np.maximum(np.maximum(np.abs(n-2)-3, np.maximum(z-1572, 1506-z)), -np.maximum(a-50, -20-f)); o = over(P)
    wing = np.maximum(np.abs(o-7)-3.6, np.maximum(poly(a, z, WING), -30-f)); back = np.maximum(np.abs(o-7)-3.6, np.maximum(np.maximum(z-1576, np.maximum(1520+.10*a-z, np.hypot(a, f+38)-104)), f+24)); return np.minimum(su(wing, back, 6), band)-.8
def collar_c(P, n): x, f, z = P; a = np.abs(x); c = coat(NAVY*.8+NAVYL*.2, len(x)); lay(c, SEAM, .7*ln(poly(a, z, WING)+6, 1.2)*(f > -28)); lay(c, SEAM, .7*ln(z-1527-.10*a, 1.2)*(f < -28)); lay(c, NAVYD, .8*(n[:, 2] < -.5)); return c
THROAT = [(1450, 62, 58, -30, 0), (1500, 61, 60, -34, 0), (1540, 60, 60, -36, 0), (1576, 58, 58, -37, 0)]
def chest(P): return su(np.maximum(plain_shirt(P)+11, 1440-P[2]), loft(P, THROAT, 2.), 24)
def chest_c(P, n): x, f, z = P; c = coat(SKIN, len(x)); lay(c, SHADE, .5*ramp(np.abs(np.abs(x)-(6+.42*(z-1486))), 3.4, 1.2)*(f > 0)*(z > 1486)); return c
def shoulder(P): d, h, a = along(P); return su(plain_shirt(P), d-wide(h), 12)
def straps(P): x, f, z = P; a = np.abs(x); r = np.maximum(np.maximum(np.abs(f+42)-19-.03*(a-110), a-218), 118-a-.35*(19-np.abs(f+42))); return si(np.abs(shoulder(P)-3.2)-3.2, np.maximum(r, 1420-z), 2)
def straps_c(P, n): x, f, z = P; a = np.abs(x); c = coat(NAVY*.8+NAVYL*.2, len(x)); lay(c, SEAM, .8*ln(np.minimum(19+.03*(a-110)-np.abs(f+42), a-112)-4, 1.2)); lay(c, GOLD, ramp(np.hypot(a-130, f+42), 5.5, 4.8)); return c


# ---- what is sewn and pinned on his chest
def front(P): return press(plain_shirt(P), creases(P), 11., 3.5)
FLAP = [(-62, 82), (62, 82), (62, 46), (44, 38), (12, 42), (0, 28), (-12, 42), (-44, 38), (-62, 46)]
def pockets(P):
    x, f, z = P; u, v = np.abs(x)-112, z-1300; d = np.where(f > 0, plain_shirt(P)*.8+front(P)*.2, 99.); low = np.minimum(np.abs(u), 40)*.0; b = si(np.abs(d-2.5)-3.5+1.4*ramp(np.abs(np.abs(u)-13), 2, .8), box((u, v*0, v+4-low), (0, 0, 0), (56, 9, 72), 14), 2); return np.minimum(b, si(np.abs(d-5)-4, poly(u, v, FLAP), 2))
def pockets_c(P, n): x, f, z = P; u, v = np.abs(x)-112, z-1300; c = coat(NAVY*.85+NAVYL*.15, len(x)); fl = poly(u, v, FLAP); lay(c, SEAM, .85*ln(fl-1, 2.2)*(v < 60)); lay(c, SEAM, .7*ln(fl+6, 1.1)); lay(c, SEAM, .7*ln(np.abs(u)-13, 1.3)*(fl > 1)); lay(c, SEAM, .65*ln(np.maximum(np.abs(u)-50, -70-v), 1.1)*(fl > 1)); return c
def buttons():
    zs = [1452, 1386, 1316, 1246, 1176, 1106]; fs = lower.onto(front, [0]*6, zs, 240); ps = [(0, f+2.5, z, 6.) for f, z in zip(fs, zs)]
    f2 = lower.onto(front, [112, -112], [1338]*2, 240); ps += [(s*112, f+10, 1338, 5.5) for s, f in zip((1, -1), f2)]
    def fn(P): return np.minimum.reduce([ell(P, (x, f, z), (r, 4, r)) for x, f, z, r in ps])
    solid('Buttons', fn, (-122, min(p[1] for p in ps)-8, 1095), (122, max(p[1] for p in ps)+8, 1462), 1.2, hexa('2B293A'), .55)
def pinned():
    star = lambda u, v: np.minimum(poly(u, v, [(-27, 14), (-20, 27), (0, 24), (20, 27), (27, 14), (25, -10), (12, -27), (0, -36), (-12, -27), (-25, -10)]), np.minimum(np.hypot(u, v-31)-10, np.minimum(np.hypot(u-15, v-29)-7, np.hypot(u+15, v-29)-7)))
    X, Z, G = 116, 1428, 1.12
    def badge_c(P, n): u, v = (P[0]-X)/G, (P[2]-Z)/G; c = coat(GOLD, len(u)); r = np.hypot(u, v+2); lay(c, hexa('8A5A14'), ln(r-15, 1.8)); lay(c, hexa('8A5A14'), ln(star(u, v)+4, 1.3)); lay(c, hexa('A06D1C'), ln(r-6-3*np.cos(np.arctan2(u, v+2)*5), 1.8)); return c
    lower.plate('Badge', lambda u, v: star(u/G, v/G)*G, X, Z, front, 7, badge_c, (42, 54)); NX, NZ = -112, 1408
    def name_c(P, n): u, v = P[0]-NX, P[2]-NZ; c = coat(GOLD, len(u)); lay(c, hexa('6B4510'), ramp(np.maximum(np.abs(v)-2.6, np.abs(u)-28), .4, -.4)*(np.abs((u % 7)-3.5) > .9)); return c
    lower.plate('Name plate', lambda u, v: np.maximum(np.abs(u)-38, np.abs(v)-9), NX, NZ, front, 4, name_c, (44, 15))
    rc = (166, 18, 1520); T = dict(rx=-12, rz=-14, ry=8)
    def radio(P):
        q = turn(P, rc, **T); b = ss(box(q, (0, 0, 0), (33, 17, 42), 9), box(q, (0, 19, 4), (24, 5, 27), 3), 1.5); b = np.minimum(b, np.maximum(box(q, (0, 15.5, 4), (23, 2.5, 26), 1), -np.maximum(np.abs((q[2]+3) % 7-3.5)-1.4, 14-q[1])))
        return su(np.minimum(b, box(q, (35, -2, 14), (3, 6, 14), 2)), box(q, (0, -16, -18), (14, 14, 20), 5), 4)
    def radio_c(P, n): q = turn(P, rc, **T); c = coat(hexa('2B2A2F'), len(P[0])); on = (np.abs(q[0]) < 24)*(np.abs(q[2]-4) < 27)*(q[1] > 11); lay(c, hexa('77747C'), on*1.); lay(c, hexa('1A191C'), on*ramp(np.abs((q[2]+3) % 7-3.5), 2, 1.2)); return c
    solid('Radio', radio, (110, -45, 1455), (225, 70, 1585), 1.5, radio_c, .5); w = spline([(172, 24, 1482), (168, 60, 1452), (160, 100, 1390), (166, 110, 1300), (168, 110, 1200), (160, 110, 1120), (156, 110, 1064)], 460)
    t = np.arange(460)*.62; at = lower.onto(front, w[:, 0], w[:, 2], 260); w[:, 1] = np.where(w[:, 2] < 1440, np.maximum(at+7+7*ramp(np.abs(w[:, 2]-1300), 92, 74), 0), np.maximum(at+7, w[:, 1])); w[:, 1] = np.convolve(np.pad(w[:, 1], 12, 'edge'), np.ones(25)/25, 'valid')
    d = np.gradient(w, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); u = np.cross(d, [1., 0, 0]); u /= np.linalg.norm(u, axis=1, keepdims=True); v = np.cross(d, u); tube('Cord', [(w+5.2*(np.cos(t)[:, None]*u+np.sin(t)[:, None]*v), 1.9)], hexa('2A282D'), .5, sides=6)


# ---- trousers: hers, read at the matching place on her
def wearing(P):
    x, f, z = (np.asarray(v) for v in P); zh = np.interp(z, (0, 189, 823, 1033, 1110), (0, 186, 806, 980, 1040)); s = np.interp(z, (189, 470, 700, 823, 920, 1033), (1.09, 1.12, 1.17, 1.20, 1.25, 1.34)); k = np.interp(z, (189, 330, 500, 700), (1.22, 1.13, 1.05, 1.))
    q = np.array(sorted(lower.LEG)); c = np.interp(zh, q[:, 0], q[:, 4]); a = np.abs(x)/s; a = c+(a-c)/k; hf = np.interp(zh, (186, 420, 600, 790, 980), (-25, -2, 22, 28, 32)); mf = np.interp(z, (189, 470, 640, 823, 1033), (-42, -26, -6, 8, 4))
    return [np.where(x < 0, -1., 1.)*a, hf+(f-mf)/(np.interp(z, (189, 820, 1033), (1.15, 1.13, 1.15))*k), zh]
HIPS = [(960, 196, 128, 6, 0), (1033, 187, 116, 3, 0), (1100, 182, 114, 0, 0)]
def waist(P): return su(man(P)-13, loft((P[0], P[1], np.clip(P[2], 962, 1098)), HIPS, 2.2), 30)
def trousers(P): return np.maximum(su(lower.pants(wearing(P))*1.1, np.maximum(waist(P), 985-P[2]), 16), P[2]-1046)
def trousers_c(P, n): return lower.pants_c(wearing(P), n)
def cargo(P): return lower.cargo(wearing(P))*1.1
def cargo_c(P, n): return lower.cargo_c(wearing(P), n)
def belt(P): return si(np.abs(waist(P)-6)-6, np.abs(P[2]-1033)-31, 3)
def belt_c(P, n): c = coat(BLACK, len(P[0])); lay(c, BLACKD, ln(np.abs(P[2]-1033)-25, 1.3)); lay(c, BLACKL, .4*ramp(n[:, 2], .4, .8)); return c
GEAR = [(-122, 1032, (38, 21, 60), 0), (-170, 1018, (30, 23, 74), 0), (128, 1032, (40, 21, 60), 0), (172, 1022, (28, 22, 66), 0), (122, 1034, (42, 22, 62), 1), (170, 1020, (28, 21, 72), 1), (-122, 1034, (42, 22, 62), 1), (-170, 1020, (28, 21, 72), 1)]


def boots(s):
    solid('Boots', lambda P: lower.boot(his(P)), (-355, -160, 15), (355, 240, 252), 1.8*s, lambda P, n: lower.boot_c(his(P), n), .6)
    solid('Eyelets', lambda P: lower.eyelets(his(P)), (-345, -70, 78), (345, 140, 226), 1.4, hexa('8E8C94'), .7, 1.); solid('Soles', lambda P: lower.sole(his(P)), (-360, -170, -6), (360, 245, 46), 1.9*s, lambda P, n: lower.sole_c(his(P), n), .3); L = []
    for sd in (1, -1):
        a = math.radians(-20); R = lambda p: np.array([sd*(225+1.17*(p[0]*math.cos(a)-p[1]*math.sin(a))), -42+1.17*(p[0]*math.sin(a)+p[1]*math.cos(a)), 1.06*p[2]])
        for k in range(7): z = 88+k*18; f = np.interp(z, [80, 110, 205], [90, 74, 68]); L.append((spline([R((u*21, f+4-7*u*u, z+u*9*(1 if k % 2 else -1))) for u in np.linspace(-1, 1, 9)], 14), 3.4))
    tube('Laces', L, hexa('171315'), .3, sides=6)


def everything(parts, s=1.25):
    global _torso
    with bpy.data.libraries.load(str(SHELF)) as (a, b): b.objects = ['Man 2 strong']
    o = b.objects[0]; v, f = smooth_mesh(o); bpy.data.objects.remove(o); print('body points', len(v)); _torso = Field(v*[1, -1, 1], f, 4., 70.).blurred(10)
    if 'upper' in parts:
        arms(); solid('Shirt', shirt, (-250, -230, 1015), (250, 180, 1580), 2.3*s, shirt_c, .22); solid('Sleeves', sleeve, (-390, -135, 1190), (390, 70, 1510), 1.9*s, sleeve_c, .22)
        solid('Patches', patches, (-375, -110, 1270), (375, 45, 1440), 1.4*s, lambda P, n: patch_c(badge_space(P), n), .3); solid('Collar', collar, (-165, -160, 1430), (165, 125, 1590), 1.7*s, collar_c, .22)
        solid('Chest', chest, (-125, -115, 1440), (125, 130, 1572), 2.*s, chest_c, .34); solid('Shoulder straps', straps, (-225, -75, 1420), (225, -5, 1580), 1.4*s, straps_c, .25)
        solid('Chest pockets', pockets, (-185, 0, 1215), (185, 180, 1392), 1.5*s, pockets_c, .22); buttons(); pinned()
    if 'lower' in parts:
        solid('Trousers', trousers, (-360, -190, 170), (360, 200, 1060), 2.6*s, trousers_c, .2); solid('Cargo pockets', cargo, (-335, -140, 590), (335, 135, 850), 2.*s, cargo_c, .2); solid('Belt', belt, (-240, -160, 990), (240, 170, 1076), 1.8*s, belt_c, .5)
        ring = lambda P: waist(P)-13; solid('Buckle', lambda P: ss(si(np.abs(ring(P))-4, np.maximum(np.abs(P[0])-34, np.abs(P[2]-1033)-37), 3), np.maximum(np.abs(P[0])-23, np.abs(P[2]-1033)-25), 2), (-42, 60, 988), (42, 180, 1078), 1.2, hexa('E6C46A'), .75, 1.); solid('Buckle bar', lambda P: si(np.abs(ring(P))-2.5, np.maximum(np.abs(P[0]-4)-3, np.abs(P[2]-1033)-27), 1.5), (-10, 60, 996), (14, 180, 1070), 1.2, hexa('C9B27A'), .7, 1.)
        for i, (x, z, half, back) in enumerate(GEAR): hers.pouch(f'Belt pouch {i}', lambda P: waist(P)-9, x, z, half, bool(back))
        boots(s)
