"""The patrol officers RF001B and RF001C (A and D have files of their own)."""
import numpy as np
from cloth import Pants, Top
from faces import Head
from fit import Body
from tops import Hair, Scalp, peaked
from wear import badge, earrings, plate, pouches, radio, shields, shoes
GEAR = [(-118, (36, 20, 56), 0), (-168, (28, 21, 66), 0), (124, (38, 20, 56), 0), (170, (27, 21, 62), 0), (118, (40, 21, 58), 1), (-118, (40, 21, 58), 1)]


def uniform(b, col, collar, pouch='34313A', buckle='CFCDD2', neck='shirt'):
    j = Top(b, 'Jacket', col, hem=1004, ease=1.35, neck=neck, sleeve='long', cuff='rib', tuck=True); j.make(); j.collar(collar[0], collar[1] if len(collar) > 1 else None); shields(b, j); badge(b, j, 104, 1410); plate(b, j); radio(b, j, 132, 1486, aerial=True); j.pocket(112, 1300, (50, 58)); j.pocket(118, 1150, (44, 46), False)
    p = Pants(b, col, ease=(16, 22, 24, 28, 22), blouse=True, boots=.9).make(); p.cargo(); p.belt_on(pouch, buckle, 26, 4., False); pouches(b, p, GEAR, pouch); shoes(b, 'boot', '2E2A33'); return j, p


def rf001b():
    b = Body('rf001b', 'Man 2 strong', 'tan', crown=1826, neck=64, wide=(1.05, 1.16, 1.06, 1.)); b.neck(under=('34334A', 1496)); h = Head(b, 'Man 4', 'tan', k=1.04, eyes='5A6A78', brow='17110F', brows=(1., 1.1)); h.build(); C = Scalp(h)
    Hair(C, 'A9A6A6', 'man', top=17, side=4, nape=3, comb='up', locks=(190, 46, 10, 1.5), rough=.8, flare=17).make()
    j, p = uniform(b, '3B3A52', ('shirt', None)); j.zip(1462); return b


def rf001c():
    b = Body('rf001c', 'Woman 3 heavy', 'fair', crown=1690, neck=60, wide=(1.08, 1.14, 1.06, 1.)); b.neck(under=('34334A', 1562)); h = Head(b, 'Woman 6', 'fair', k=1.02, features=[((52, -150, 24, 26), (5, 1, 0)), ((22, -205, 26, 12), (2, 2, -2))], smile=.5, brows=(2., 1.2), eyes='4E6472', brow='8E8784', age=.5, lips='B0605A', blush=.12); h.build(); C = Scalp(h)
    Hair(C, 'BDB9BC', 'woman', top=16, side=14, nape=10, comb='down', locks=(90, 60, 8, 1.5), hang=(104, 15, .80, -.16), hat=1.15).make(); peaked(C); earrings(C, kind='stud'); j, p = uniform(b, '3B3A52', ('fur', '3A3636'), '4A342C', neck='vee'); j.zip(1440); return b
