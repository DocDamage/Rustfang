"""Boxing trunks, compression tights and stitched leather boots."""
import numpy as np
from .cut import dye, mix, path, ring
from .sal import fade, g


def legs(f, sample):
    # Bridge between the two leg openings, hidden under the belt at the waist.
    def seat(t):
        return sample(317+np.sin(t.get('a'))*58, t.get('v'))
    ring(f, 'trunks seat', [(1257, 0, 204, 213, -111, 443), (1151, 0, 214, 213, -119, 457),
         (1011, 0, 207, 194, -113, 513), (906, 0, 174, 169, -92, 581),
         (847, 0, 102, 142, -55, 603), (834, 0, 0, 45, 45, 605)], f.trunk_weights(), seat, 40)

    # Paint runs after both legs are built, so each sampler must retain its own side.
    for j, sign in enumerate((-1, 1)):
        bones = f.leg_weights(j)
        center = sign*139
        def shorts(t, sign=sign):
            v, u = t.get('v'), sign*np.sin(t.get('a'))
            # Keep the pale space between the thighs out of the inner hem.
            return sample(316+sign*np.maximum(46+u*39, 25+7*fade(v, 550, 614)), v)

        def crease(x, y, z, a, v):
            fold = g(y-884, 132)*(7*np.sin(6*a+.012*y)+4*np.cos(11*a-y*.008))
            x += np.sin(a)*fold
            z += np.cos(a)*fold
            y += 17*fade(y, 941, 791)*sign*np.sin(a)
        ring(f, 'trunks leg', [(1218, 106*sign, 96, 202, -95, 440),
             (1111, 118*sign, 112, 209, -113, 471), (962, 127*sign, 126, 202, -100, 540),
             (840, center, 121, 174, -95, 592), (813, center, 127, 178, -99, 605),
             (789, center, 124, 171, -94, 616), (787, center, 108, 153, -79, 614),
             (811, center, 102, 150, -76, 607)], bones, shorts, 36, step=18, shape=crease)

        def tights(t):
            v = t.get('v')
            return sample(377+(v-628)*.18+np.sin(t.get('a'))*29, v)
        def knee(x, y, z, a, v):
            z += (13*g(y-565, 51)+4*np.sin(y*.109+a)*g(y-515, 47))*fade(np.cos(a), .11, 1)
        ring(f, 'tights', [(892, center, 98, 149, -73, 626), (744, center, 98, 149, -70, 638),
             (660, center, 86, 124, -66, 679), (579, center, 74, 108, -53, 710),
             (532, center, 72, 92, -61, 721), (456, center, 85, 94, -81, 759),
             (370, center, 76, 82, -72, 773), (314, center, 63, 68, -55, 776)],
             bones, tights, 28, step=16, shape=knee)
        boot(f, sample, sign, center, bones)


def boot(f, sample, sign, cx, bones):
    # Belts and heel sit over a continuous boot last. Laces cross over a separately textured tongue.
    def paint(t):
        row = t.get('v')
        a = t.get('a')
        center = np.interp(row, [789, 873, 929, 968], [416, 421, 429, 444])
        width = np.interp(row, [789, 857, 940, 973], [37, 25, 35, 46])
        forward = sample(center+sign*np.sin(a)*width, row)
        toe = np.interp(row, [789, 822, 906, 932, 952, 976], [725, 735, 728, 698, 659, 642])
        rear = np.interp(row, [789, 916, 974], [808, 802, 812])
        side = sample(toe+(rear-toe)*(.5-.48*np.cos(a)), row)
        return mix(side, forward, fade(np.cos(a), .35, .72))

    ring(f, 'boot leather', [(406, cx, 79, 87, -71, 794), (388, cx, 93, 106, -89, 799),
         (330, cx, 83, 98, -76, 820), (287, cx, 72, 92, -66, 849),
         (221, cx, 60, 86, -51, 886), (178, cx, 64, 102, -54, 905),
         (142, cx, 69, 149, -62, 921), (115, cx, 76, 213, -68, 939),
         (94, cx, 86, 241, -72, 951), (53, cx, 88, 246, -74, 976),
         (40, cx, 87, 241, -76, 974)], bones, paint, 38, step=14, power=2.65, density=1.19)

    ring(f, 'boot strap', [(393, cx, 89, 101, -86, 792), (386, cx, 99, 112, -96, 797),
         (348, cx, 96, 108, -91, 819), (342, cx, 85, 95, -80, 821)], bones, paint, 30)
    ring(f, 'sole', [(65, cx, 89, 247, -78, 0), (60, cx, 94, 256, -81, 0),
         (44, cx, 94, 256, -81, 0), (39, cx, 89, 250, -76, 0), (15, cx, 89, 249, -76, 0),
         (9, cx, 84, 244, -73, 0), (9, cx, 0, 76, 76, 0)], bones, dye(0x211e1d), 36, power=3.2)
    ivory = dye(0xceb18c)
    for i in range(9):
        z = -55+i*35
        span = 81 if 0 < i < 8 else 63
        path(f, 'sole lug', [(cx-span, 11, z), (cx+span, 11, z)], 14, dye(0x201d1b),
             bones, n=4, seg=6, up=(0, 1, 0), flat=.77)
    for i in range(7):
        y = 320-i*26
        z = np.interp(y, [138, 178, 221, 287, 330], [154, 102, 86, 92, 98])
        for side in (1, -1):
            path(f, 'boot lace', [(cx+side*27, y+6, z-3), (cx, y-3, z+5),
                 (cx-side*27, y-11, z+2)], 3.1, ivory, bones, n=6, seg=5, up=(0, 1, 0))
    path(f, 'boot buckle', [(cx+sign*16, 384, 111), (cx+sign*56, 383, 96), (cx+sign*56, 351, 94),
         (cx+sign*16, 350, 108), (cx+sign*16, 385, 111)], 4, dye(0xc2ac89), bones, n=19, up=(0, 0, 1))
