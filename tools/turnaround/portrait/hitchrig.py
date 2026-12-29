"""Sewn work belt, forged chain harness and removable tool fittings."""
import numpy as np

from kit import Grid
from .cut import dye, lined, path, ring
from .hitchwork import LEATHER, bolt, buckle, carving, chainmail, hook, ring_link, webbing
from .sal import fade


def belts(f, sample, alt):
    def leather(t):
        a, row = t.get('a'), t.get('v')
        if alt:
            return sample(1212+19*np.sin(a), 395+(row-381)*.73)
        return sample(1164+21*np.sin(a), 396+(row-381)*.72)

    w = 219 if alt else 196
    rear = -171 if alt else -150
    ring(f, 'Hank belt leather', [(1191, 0, w-8, 173, rear+9, 381), (1182, 0, w, 181, rear, 390),
         (1130, 0, w+2, 182, rear, 416), (1122, 0, w-6, 178, rear+6, 424)],
         'hips', leather, 52, 13, power=2.24, density=1.14)

    buckle(f, 'Hank waist', (6, 1154, 190), (32, 24), 'hips')
    for x in (-143, -91, 81, 123):
        xx = 182-.0008*x*x
        webbing(f, 'Hank belt loop', [(x, 1196, xx-3), (x, 1175, xx+3), (x, 1145, xx+3),
                (x, 1117, xx-6)], 8, 'hips', dye(0x4e4945 if alt else 0x2c4178))
        bolt(f, 'Hank belt', x, 1173, xx+7, 'hips', 3.5)
    if alt:
        pouches(f, sample)
    else:
        rag(f, sample)


def pouches(f, sample):
    for i, x in enumerate((-115, 103)):
        p = [(x-36, 1194), (x+38, 1190), (x+41, 1123), (x+33, 1080), (x-41, 1084)]
        def paint(t, i=i, x=x):
            a, y = np.moveaxis(t.get('px'), -1, 0)
            return sample((251 if i==0 else 370)+.43*(a-x), 392+(1191-y)*.44)
        carving(f, 'Hank belt pouch leather', p, lambda x,y: 178-.0013*x*x, 18, 'hips', paint, rise=10, segments=22)
        bolt(f, 'Hank pouch', x, 1136, 187-.0011*x*x, 'hips')
    p = [(120, 1155, 188), (117, 1112, 191), (112, 1059, 192), (103, 990, 206)]
    webbing(f, 'Hank hanging strap', p, 13, f.skirt_weights(409, 500, .46), dye(0xb98735))


def rag(f, sample):
    a, b = np.meshgrid(np.linspace(-1, 1, 19), np.linspace(0, 1, 33))
    x = -107+a*(21+24*b)-25*b
    y = 1144-270*b-36*a*b*b+8*np.sin(7*a+5*b)*b*b
    z = 174+21*b+21*np.cos(3*a+4*b)+7*np.cos(9*a)
    def fabric(t):
        a, b = t.get('u'), t.get('v')
        return sample(248-30*b+20*a, 437+141*b+4*a)
    grid = Grid('Hank shop rag', np.stack([x, y, z], -1)*.001,
                bones=f.skirt_weights(407, 535, .48), attrs=dict(u=a, v=b),
                tags=('lining',), paint=fabric, density=1.23)
    f.add(grid)
    lined(f, grid, 0x928373, 2.2)


def harness(f, sample, alt):
    bones = f.trunk_weights()
    if alt:
        for q in (-1, 1):
            chainmail(f, 'Hank chest chain',
                      [(q*154, 1653, 131), (q*124, 1570, 157), (q*79, 1491, 184), (q*11, 1444, 202)],
                      bones, radius=15.8, tube=3.95)
            chainmail(f, 'Hank harness lower chain',
                      [(q*140, 1306, 175), (q*94, 1347, 198), (q*25, 1420, 203)],
                      bones, radius=14.5, tube=3.55)
            chainmail(f, 'Hank dorsal upper chain',
                      [(q*189, 1666, -138), (q*142, 1588, -180), (q*78, 1500, -188), (q*15, 1434, -190)],
                      bones, radius=15.1, tube=3.6)
            chainmail(f, 'Hank dorsal lower chain',
                      [(q*14, 1435, -190), (q*90, 1340, -176), (q*176, 1221, -171)],
                      bones, radius=14.2, tube=3.5)
        ring_link(f, 'Hank dorsal chain ring', (0, 1427, -195), 27, bones, 6)
        hook(f, (2, 1433, 211), 1.52, bones)
        chainmail(f, 'Hank hanging chain', [(0, 1120, 199), (-3, 1025, 205), (-9, 913, 211),
                  (-20, 869, 209)], f.skirt_weights(416, 556, .72), radius=15.1, tube=3.8)
        ring_link(f, 'Hank hanging chain ring', (-21, 845, 211), 15, f.skirt_weights(416, 556, .72), 4.4)
        return
    for q in (-1, 1):
        webbing(f, 'Hank shoulder strap', [(q*179, 1664, -117), (q*168, 1680, -32),
                (q*158, 1674, 71), (q*151, 1606, 142), (q*144, 1536, 173), (q*141, 1471, 179)],
                19, bones, dye(0x4e4546))
        buckle(f, 'Hank harness strap', (q*152, 1570, 164), (19, 16), bones)
        bolt(f, 'Hank harness', q*141, 1480, 186, bones, 6.1)
        chainmail(f, 'Hank dorsal chain', [(q*166, 1644, -136), (q*110, 1556, -173),
                  (q*42, 1456, -168), (-q*29, 1388, -166), (-q*140, 1214, -154)], bones,
                  radius=15.4, tube=3.65)
    chainmail(f, 'Hank diagonal tow chain',
              [(151, 1563, 171), (117, 1496, 189), (60, 1439, 207), (-21, 1389, 207),
               (-101, 1346, 181), (-170, 1278, 150)], bones, radius=15.8, tube=3.9)
    chainmail(f, 'Hank hook chain', [(134, 1164, 175), (147, 1091, 185), (151, 1043, 192)],
              'hips', radius=14, tube=3.65)
    hook(f, (152, 1033, 199), 1.57, 'hips')
