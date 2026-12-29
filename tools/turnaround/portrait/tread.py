"""Vivi's racing trousers, external knee shells, buckles and cleated engineer boots."""
import numpy as np
from kit import Grid, plate, torus
from .cut import dye, mix, path, ring
from .rider import project
from .sal import fade, g

LEATHER = dye(0x2e2525)
METAL = dye(0x948471)
RUBBER = dye(0x2b2421)
SOLE = dye(0x9f7b1a)


def buckled(f, label, x, y, z, w, h, bones, tilt=.0):
    corners = [(-w, -h), (-w, h), (w, h), (w, -h), (-w, -h)]
    points = [(x+u, y+v+tilt*u, z-.0015*u*u) for u, v in corners]
    path(f, label+' buckle', points, 3.2, METAL, bones, n=24, seg=7, up=(0, 0, 1))
    path(f, label+' pin', [(x-w, y, z), (x+w*.34, y+tilt*w*.34, z+2)], 2.4,
         METAL, bones, n=3, seg=6, up=(0, 1, 0))


def waist(f, sample):
    def belt(t):
        a, row = t.get('a'), t.get('v')
        return sample(1172+16*np.sin(a)+10*fade(np.cos(a), -.7, .7), 395+(row-388)*.75)
    ring(f, 'belt leather', [(1250, 0, 146, 139, -119, 388), (1244, 0, 155, 147, -125, 395),
         (1211, 0, 159, 152, -127, 409), (1189, 0, 164, 153, -128, 419),
         (1182, 0, 159, 144, -122, 422)], 'hips', belt, 54, step=11, density=1.19)
    buckled(f, 'waist', 23, 1219, 158, 35, 25, 'hips', -.08)

    seat_projection = project(sample, [(420, 228, 386), (459, 220, 394), (496, 219, 388), (528, 289, 319)],
                   .78, [(422, 1152, 1300), (466, 1134, 1317), (495, 1140, 1311), (529, 1213, 1254)],
                   [(422, 685, 804), (475, 691, 812), (528, 714, 802)])
    def seat(t):
        row = t.get('v')
        clean = sample(344+6*np.sin(t.get('a')), 505+8*fade(row, 494, 524))
        return mix(seat_projection(t), clean, fade(row, 491, 517))

    ring(f, 'racing seat', [(1207, 0, 151, 137, -119, 427), (1157, 0, 162, 143, -125, 450),
         (1089, 0, 165, 135, -127, 481), (1040, 0, 154, 124, -117, 505),
         (1019, 0, 135, 109, -110, 517), (990, 0, 77, 67, -58, 524), (972, 0, .1, 3, 2, 528)],
         f.trunk_weights(), seat, 52, 16, density=1.12)

    # The steel saw blade overlaps the top of her right thigh and rides on the belt.
    def place(x, y, out):
        return np.stack([x, y, 145-(x+53)**2*.0026+out], -1)*.001

    blade = [(-155, 1145), (-109, 1159), (-43, 1172), (-39, 1159), (-54, 1106),
             (-60, 1137), (-91, 1079), (-97, 1121), (-125, 1068), (-128, 1111),
             (-155, 1063), (-151, 1112), (-170, 1088)]
    f.add(plate('belt saw steel', blade, 5, place, rise=3, rings=3,
                bones='hips', paint=lambda t: sample(341+t.get('px')[..., 0]*.78,
                465-(t.get('px')[..., 1]-1117)*.47), density=1.2, crease=43))
    for x, y in [(-133, 1131), (-96, 1144), (-60, 1152)]:
        z = 155-(x+53)**2*.0026
        path(f, 'belt stud', [(x, y, z-5), (x, y, z+2)], 4, METAL, 'hips', n=3, seg=7)

    for i in range(11):
        u = i/10
        x, y, z = 76+93*u, 1179-73*np.sin(np.pi*u*.88)-25*u, 140-70*u**1.7
        axis = (.31, .22, 1) if i%2 else (1, .4, .27)
        f.add(torus('hip chain', np.array([x, y, z])*.001, axis, .009, .0022,
                    seg=12, sides=6, squash=1.47, bones='hips', paint=METAL, crease=96))


def pant_paint(sample, sign):
    if sign < 0:
        front = [(441, 222, 306), (502, 217, 303), (578, 208, 290), (646, 208, 272),
                 (699, 208, 258), (756, 182, 247), (807, 179, 239)]
        back = [(441, 1235, 1318), (502, 1235, 1319), (578, 1243, 1321),
                (650, 1261, 1331), (700, 1277, 1342), (806, 1291, 1354)]
        profile = [(440, 693, 799), (551, 704, 795), (656, 707, 783),
                   (726, 732, 794), (806, 747, 807)]
    else:
        front = [(441, 317, 395), (502, 318, 401), (579, 329, 407), (650, 349, 403),
                 (706, 351, 411), (760, 361, 414), (807, 371, 417)]
        back = [(441, 1136, 1218), (501, 1125, 1217), (578, 1129, 1201),
                (650, 1123, 1184), (709, 1117, 1169), (806, 1106, 1160)]
        profile = None
    return project(sample, front, .76, back, profile, -sign)


def leg(f, sample, j, sign):
    bones = f.leg_weights(j)
    paint = pant_paint(sample, sign)

    def folds(x, y, z, a, v):
        r = 3*np.sin(7*a+.064*y)+2*np.cos(13*a-.083*y)
        r *= 1.15*g(y-676, 74)+.88*g(y-417, 91)+.58*g(y-1004, 140)
        x += np.sin(a)*r
        z += np.cos(a)*r
        y += 4*np.cos(a*2)*g(y-674, 57)

    ring(f, 'racing trousers', [(1171, sign*90, 63, 129, -115, 442),
         (1133, sign*91, 80, 136, -123, 455), (1088, sign*92, 83, 137, -126, 478),
         (1014, sign*100, 79, 127, -108, 511), (931, sign*109, 70, 113, -103, 552),
         (852, sign*113, 65, 102, -97, 592), (765, sign*111, 57, 93, -83, 637),
         (688, sign*103, 55, 89, -68, 671), (634, sign*100, 51, 83, -65, 701),
         (575, sign*103, 51, 78, -70, 729), (506, sign*103, 61, 78, -84, 765),
         (449, sign*101, 56, 72, -77, 795), (411, sign*99, 48, 62, -63, 811)],
         bones, paint, 46, 14, density=1.13, shape=folds)

    if sign > 0:
        ring(f, 'thigh strap', [(934, 111, 70, 114, -103, 549), (930, 111, 75, 120, -109, 552),
             (899, 111, 74, 115, -109, 577), (896, 111, 68, 107, -101, 582)], bones,
             lambda t: sample(358+22*np.sin(t.get('a')), t.get('v')), 32, 11)
        buckled(f, 'thigh', 146, 918, 112, 17, 13, bones, .07)

    knee(f, sample, j, sign, bones)
    boot(f, sample, j, sign, bones)


def knee(f, sample, j, sign, bones):
    x = sign*101
    ring(f, 'knee strap', [(665, x, 53, 86, -72, 677), (662, x, 59, 91, -76, 681),
         (636, x, 55, 86, -74, 693), (618, x, 54, 85, -76, 720),
         (592, x, 56, 84, -76, 730), (587, x, 48, 78, -69, 734)], bones, LEATHER, 32, 11)
    cx = 235 if sign < 0 else 382

    def place(u, v, d):
        return np.stack([x+u, v, 86+d-.0037*u*u-.0011*(v-647)**2], -1)*.001

    def paint(t):
        u, v = np.moveaxis(t.get('px'), -1, 0)
        return sample(cx+.52*u, 694-.50*(v-645))

    outline = [(-64, 700), (-47, 720), (13, 724), (58, 710), (62, 669),
               (45, 616), (11, 581), (-29, 587), (-55, 611)]
    f.add(plate('knee shell', outline, 13, place, n=38, rise=10, rings=5, bones=f'knee{j}',
                paint=paint, density=1.37, crease=75))
    for u, v in [(-47, 696), (43, 702), (32, 618), (-39, 618)]:
        px, y, z = place(np.array(u), np.array(v), 15)*1000
        path(f, 'knee rivet', [(px, y, z), (px, y, z+3)], 4.1, METAL,
             f'knee{j}', n=3, seg=7, up=(0, 1, 0))


def boot(f, sample, j, sign, bones):
    x = sign*98
    u = 205 if sign < 0 else 399
    boot_paint = project(sample, [(808, u-30, u+31), (868, u-24, u+23), (926, u-27, u+27),
                                  (971, u-36, u+38), (996, u-31, u+33)], .9,
                         [(808, 1330-109*(sign+1), 1352-109*(sign+1)),
                          (885, 1307-96*(sign+1), 1350-96*(sign+1)),
                          (950, 1311-96*(sign+1), 1350-96*(sign+1)),
                          (996, 1307-96*(sign+1), 1357-96*(sign+1))],
                         [(808, 747, 804), (891, 737, 796), (935, 713, 796),
                          (970, 672, 795), (996, 653, 802)])
    ring(f, 'boot leather', [(435, x, 49, 63, -60, 804), (420, x, 58, 70, -69, 811),
         (375, x, 59, 68, -68, 834), (310, x, 53, 64, -61, 862),
         (250, x, 48, 67, -59, 895), (184, x, 46, 73, -62, 922),
         (142, x, 49, 95, -65, 943), (105, x, 60, 145, -68, 959),
         (76, x, 69, 191, -72, 975), (54, x, 70, 196, -71, 990),
         (36, x, 70, 197, -72, 996)], bones, boot_paint, 38, 13, power=2.72, density=1.13)

    for i, y in enumerate((399, 299, 152)):
        front, width = [(71, 59), (66, 54), (96, 49)][i]
        def angle(x, yy, z, a, v, i=i):
            yy -= (8+11*(i==2))*np.cos(a)+5*sign*np.sin(a)
        ring(f, 'boot strap', [(y+18, x, width, front, -64, 814), (y+14, x, width+5, front+7, -73, 819),
             (y-15, x, width+5, front+6, -71, 829), (y-19, x, width, front, -65, 834)],
             bones, boot_paint if i==0 else LEATHER, 28, 14, power=2.55, shape=angle)
        buckled(f, 'boot', x+sign*38, y-5, front-4, 17, 14, bones, -.13*sign)

    foot = f'foot{j}'
    ring(f, 'boot sole', [(55, x, 68, 194, -72, 980), (50, x, 73, 204, -77, 984),
         (36, x, 75, 205, -78, 989), (32, x, 74, 202, -76, 992)],
         foot, RUBBER, 38, 8, power=3.4)
    ring(f, 'sole yellow', [(34, x, 73, 203, -77, 991), (32, x, 76, 207, -77, 992),
         (11, x, 73, 204, -78, 1005), (7, x, 69, 196, -72, 1007), (7, x, .01, 48, 48, 1007)],
         foot, boot_paint, 38, 6, power=3.5)
    for k in range(8):
        z = -56+k*34
        span = 61 if k in (0, 7) else 71
        path(f, 'sole lug', [(x-span, 11, z), (x, 9, z), (x+span, 11, z)], 12, SOLE,
             foot, n=5, seg=6, flat=.69, up=(0, 1, 0))


def trousers(f, sample):
    waist(f, sample)
    for j, sign in enumerate((-1, 1)):
        leg(f, sample, j, sign)
