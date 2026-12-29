"""The four sanitation workers, RF005A to D: green work clothes with yellow tape."""
import numpy as np
from cloth import Pants, Top
from faces import Head, full
from fit import Body
from prints import armbands, bands, checks
from tops import Hair, Scalp, baseball, beanie, braid
from wear import bib, earrings, plate, shoes
GREEN, TAPE, GREY = '35553E', 'E2E43A', 'C2C1C6'


def coat(b, hood, glove, tapes=(1262, 995), arm=(.62, 1.68)):
    t = Top(b, 'Hoodie', hood, hem=985, ease=1., neck='crew', sleeve=None, tuck=False, fold=.8, inner=2); b.neck(under=('6E6A70', 1512)); t.make(arms=False); t.zip(1470, col='8E8C94'); t.collar('hood', None, 1.15)
    j = Top(b, 'Coat', GREEN, hem=925, ease=1.5, inner=12, neck='deep', sleeve='long', cuff='band', open=64, tuck=False, flare=18, fold=1.2, arm=1.4, pattern=bands(tapes, 19, TAPE, GREY), armband=armbands(b, arm, 18, TAPE, GREY)); j.make(glove=glove); j.pocket(124, 1090, (56, 60)); j.pocket(116, 1370, (44, 42)); return j


def trousers(b, col=GREEN, ease=(24, 26, 28, 30, 24)):
    p = Pants(b, col, ease=ease, blouse=True, hem=120, boots=1.16, pattern=bands((250,), 19, TAPE, GREY)).make(); p.cargo(655, (68, 90)); return p


def rf005a():
    b = Body('rf005a', 'Man 3 heavy', 'dark', crown=1770, neck=70, built=1.08); h = Head(b, 'Man 6', 'dark', k=1.06, eyes='2A1810', brow='5E5856', age=.45, smile=.6, brows=(.4, 1.2)); h.build(); h.beard(full, '8E8A88', 'DAD6D2', 8, 7); C = Scalp(h); beanie(C, '3B5A40'); coat(b, '45424A', ('D09A36', 14)); trousers(b); shoes(b, 'boot', '7A4F30', '4A3A30', 'C98A3A'); return b


def rf005b():
    b = Body('rf005b', 'Woman 3 heavy', 'fair', crown=1690, neck=58, wide=1.04); h = Head(b, 'Woman 0', 'fair', k=1.04, eyes='4E6E52', brow='A8742E', smile=1., blush=.3, freckles=50, lips='C46A5C', brows=(1.4, .9), features=[((52, -150, 24, 26), (5, 1, 0))]); h.build(); C = Scalp(h); g = Hair(C, 'D9A03A', 'woman', top=12, side=13, nape=11, comb='down', locks=(100, 60, 9, 2.5), hat=1.05); g.make(); braid(g, C.at(np.array(1.9), np.array(2.6), 10), [(0, 0, 0), (28, 10, -40), (52, 66, -84), (64, 104, -150), (66, 116, -240)], 28, 8, tie='3B5A40'); baseball(C, '4A6442')
    olive = '5E6A42'; t = Top(b, 'Shirt', 'D9D2C2', neck='shirt', sleeve='rolled', cuff='roll', ease=1., pattern=checks('2E2C32', 46, .55)); b.neck(); t.make(); t.collar('shirt'); p = trousers(b, olive); p.belt_on(olive, None, 18, 1., False); bib(b, t, olive, tape=bands((1130,), 18, TAPE, GREY)); shoes(b, 'boot', '6E4A30', '4A3A30', 'B98A4A'); return b


def rf005c():
    b = Body('rf005c', 'Man 1 slim', 'tan', crown=1780, neck=60); h = Head(b, 'Man 1', 'tan', k=1.03, eyes='3A2418', brow='1A1210', smile=1., brows=(.8, 1.)); h.build(); C = Scalp(h); g = Hair(C, '2A1D1A', 'man', top=11, side=13, nape=11, comb='down', locks=(130, 48, 10, 2.5), hat=1.05, over=.5, flare=14); g.make(); baseball(C, '4A6442')
    t = Top(b, 'Polo', 'B9DC2E', neck='shirt', sleeve='short', ease=.9, armband=armbands(b, (.62,), 17, GREY, None), pattern=bands((1210,), 17, GREY, None)); b.neck(); t.make(glove=('4A464C', 16)); t.collar('shirt', '4E5A3A'); t.buttons([1452, 1424], '6E7A2A', r=4.5); grey = '3E3C46'; p = trousers(b, grey, (22, 22, 24, 26, 20)); p.belt_on(grey, None, 18, 1., True); bib(b, t, grey); plate(b, t, 30, 1340, 'D98A36', (16, 8), '3A2A1A', 'Label', 0., .3); shoes(b, 'boot', '4A3E38', '3A302C', 'C98A3A'); return b


def rf005d():
    b = Body('rf005d', 'Woman 4 old', 'olive', crown=1610, neck=54, wide=1.06); h = Head(b, 'Woman 5', 'olive', k=1.03, eyes='3A241A', brow='7A7472', age=.6, smile=1., lips='A85E50', brows=(1.2, 1.)); h.build(); C = Scalp(h); g = Hair(C, '86828A', 'woman', top=16, side=13, nape=12, comb='back', locks=(150, 90, 9, 1.5)); g.make(); from tops import bun; bun(g, C.at(np.array(1.55), np.array(3.1), 14), 40); earrings(C, r=12)
    coat(b, '45424A', ('2F7A56', 40), (1262, 990)); trousers(b); shoes(b, 'wellie', '3F5E3E'); return b
