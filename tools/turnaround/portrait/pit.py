"""Pit trousers gathered above leather boots with three straps and exposed steel toes."""
import numpy as np
from kit import Grid
from .cut import ring, path, mix, dye, lined
from .sal import g, fade


def trousers(f, sample):
    def seat(t):
        a, v = t.get('a'), t.get('v')
        front = sample(296+89*np.sin(a), v)
        back = sample(1239-95*np.sin(a), v)
        return mix(back, front, fade(np.cos(a), -.27, .33))
    ring(f, 'fatigues seat', [(1193, 0, 205, 195, -124, 449), (1146, 0, 220, 198, -136, 452),
        (1100, 0, 229, 206, -142, 475), (1018, 0, 230, 202, -135, 512),
        (933, 0, 196, 182, -119, 554), (871, 0, 120, 143, -71, 581),
        (839, 0, 0, 45, 45, 587)], f.trunk_weights(), seat, 48, power=2.37, density=1.2)

    for j, side in enumerate((-1, 1)):
        bones = f.leg_weights(j)
        cx = side*139
        def cloth(t, side=side):
            v, a = t.get('v'), t.get('a')
            # Carry both stripes over the knee along the outseam, under the belt at the top.
            u = np.sin(a)*side
            base = np.interp(v, [463, 534, 626, 680, 721, 764, 800], [341, 353, 362, 363, 377, 372, 380])
            span = np.interp(v, [463, 614, 688, 718, 775, 800], [30, 41, 34, 43, 40, 31])
            dye = sample(base+u*span, v)
            stripe = np.interp(v, [475, 584, 653, 687, 724, 754, 800], [753, 762, 771, 778, 793, 798, 791])
            piping = sample(stripe-42*np.cos(a), v)
            return mix(dye, piping, fade(u, .4, .71)*fade(v, 575, 597))

        def fold(x, y, z, a, v):
            line = 16*np.sin(a*3+side)+11*np.sin(a*6+y*.005)
            wedge = np.sin(.098*(y+line)+side*a)
            pleat = 8*np.sin(9*a+.012*y)+4*np.cos(13*a-.003*y)
            pinch = 11*wedge*g(y-503, 116)+12*g(y-616+line, 15)+10*g(y-442-line, 12)
            depth = (pinch+pleat)*fade(y, 1121, 911)*fade(y, 362, 423)
            z += np.cos(a)*depth+17*g(y-587, 55)*fade(np.cos(a), .08, .82)
            x += np.sin(a)*depth
            y += side*13*np.sin(2*a)*g(y-531, 148)
        ring(f, 'fatigues', [(1152, 114*side, 92, 163, -109, 460),
            (1071, 122*side, 109, 196, -123, 507), (996, 125*side, 123, 205, -124, 548),
            (883, 132*side, 130, 193, -110, 592), (753, cx, 116, 167, -89, 657),
            (664, cx, 106, 140, -82, 685), (610, cx, 102, 147, -76, 699),
            (567, cx, 113, 146, -68, 720), (520, cx, 101, 130, -83, 741),
            (463, cx, 103, 126, -90, 769), (422, cx, 102, 128, -90, 788),
            (385, cx, 78, 87, -62, 799), (340, cx, 66, 80, -56, 800)],
            bones, cloth, 46, step=10, shape=fold, density=1.26)
        boot(f, sample, side, cx, bones)


def boot(f, sample, side, cx, bones):
    def leather(t):
        v, a = t.get('v'), t.get('a')
        toe = np.interp(v, [804, 857, 884, 916, 938, 950, 969], [738, 738, 739, 728, 705, 688, 644])
        heel = np.interp(v, [804, 878, 928, 976], [820, 807, 812, 819])
        flank = sample(toe+(heel-toe)*(.5-.48*np.cos(a)), v)
        center = np.interp(v, [808, 881, 924, 952, 979], [378, 377, 384, 399, 413])
        width = np.interp(v, [806, 888, 946, 979], [33, 24, 29, 32])
        front = sample(center+np.sin(a)*side*width, v)
        return mix(flank, front, fade(np.cos(a), .12, .74))

    ring(f, 'boot leather', [(413, cx, 71, 85, -66, 803), (394, cx, 96, 114, -88, 809),
        (326, cx, 82, 100, -76, 841), (246, cx, 67, 88, -62, 880),
        (186, cx, 69, 105, -59, 909), (148, cx, 72, 152, -66, 928),
        (116, cx, 81, 200, -76, 948), (92, cx, 88, 235, -83, 960),
        (57, cx, 90, 249, -84, 976), (48, cx, 87, 244, -81, 981)],
        bones, leather, 38, 12, power=2.72, density=1.27)
    ring(f, 'boot cuff', [(411, cx, 90, 109, -82, 804), (405, cx, 105, 124, -94, 809),
        (336, cx, 96, 110, -83, 838), (332, cx, 82, 101, -72, 841)], bones, leather, 32)
    ring(f, 'boot strap', [(327, cx, 79, 94, -69, 847), (323, cx, 91, 111, -84, 849),
        (275, cx, 84, 104, -79, 866), (270, cx, 75, 97, -69, 869)], bones, leather, 36)
    ring(f, 'sole', [(66, cx, 86, 241, -75, 0), (61, cx, 96, 260, -92, 0),
        (44, cx, 96, 261, -92, 0), (37, cx, 93, 259, -89, 0), (17, cx, 92, 257, -85, 0),
        (9, cx, 88, 252, -82, 0), (9, cx, 0, 74, 74, 0)], bones, dye(0x27211c), 40, power=3.28)

    def steel(t):
        return sample(417+32*np.sin(t.get('a')), t.get('v'))
    ring(f, 'toe cap', [(120, cx, 0, 171, 171, 956), (112, cx, 54, 213, 147, 962),
        (99, cx, 73, 236, 139, 968), (81, cx, 83, 248, 137, 976),
        (58, cx, 85, 256, 133, 982)], bones, steel, 34, 9, power=2.62, density=1.36)

    for i in range(9):
        z = -60+36*i
        span = 85 if i not in (0, 8) else 69
        path(f, 'sole lug', [(cx-span, 11, z), (cx+span, 11, z)], 14, dye(0x1d1918), bones,
             n=4, seg=6, up=(0, 1, 0), flat=.77)
    path(f, 'boot buckle', [(cx+side*98, 398, 49), (cx+side*105, 398, -18),
        (cx+side*100, 347, -18), (cx+side*95, 347, 47), (cx+side*98, 398, 49)],
        5.4, dye(0xb1a496), bones, n=22, up=(1, 0, 0))
    # Wrap the instep with a flat band, rolled edges and a curved buckle at the outstep.
    a, b = np.meshgrid(np.linspace(-1.42, 1.42, 33), np.linspace(-1, 1, 7))
    y = 101+90*np.cos(a)-21*b
    levels = [92, 116, 148, 186, 246]
    width = np.interp(y, levels, [88, 81, 72, 69, 67])
    front = np.interp(y, levels, [235, 200, 152, 105, 88])
    rear = np.interp(y, levels, [-83, -76, -66, -59, -62])
    x = (width+8)*np.sign(a)*abs(np.sin(a))**(2/2.72)
    z = (front+rear)*.5+((front-rear)*.5+10)*np.cos(a)**(2/2.72)
    p = np.stack([cx+x, y, z], -1)
    def strap(t):
        return sample(350+47*t.u, 851+12*t.v)
    band = f.add(Grid('boot strap', p*.001, bones=bones, paint=strap, tags=('lining',)))
    lined(f, band, 0x4e2f1e, 7)
    for i in (0, -1):
        path(f, 'boot strap edge', p[i], 2.2, dye(0x452c20), bones, n=32, up=(0, 1, 0))
    at = p[:, ::side]
    outline = [(0, 20), (0, 23), (0, 27), (3, 27), (6, 27), (6, 23), (6, 20), (3, 20), (0, 20)]
    clip = [at[i, j]+[3*side, 1, 3] for i, j in outline]
    path(f, 'boot buckle', clip, 4, dye(0xaf9a7d), bones, n=32, up=(side, 1, 1))
