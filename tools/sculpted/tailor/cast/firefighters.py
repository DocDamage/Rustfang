"""The four firefighters, RF002A to D: heavy open coats with tape, wide trousers with knee patches, fire helmets."""
import numpy as np
from cloth import Pants, Top
from faces import Head, walrus
from fit import Body
from prints import armbands, bands, dirt, knees, mix
from tops import Hair, Scalp, braid, front_badge, helmet, tail
from wear import plate, radio, shoes


def gear(b, col, tape, open_, shirt='34344A', dirty=None, knee='3A363C', glove=None, buckle='E0A93A', boots='2A272C', hem=868, collar='shirt'):
    mud = dirt(dirty, .55) if dirty else None; low = 868 if hem is None else hem
    if open_: t = Top(b, 'Shirt', shirt, hem=1020, ease=.6, neck='crew' if collar == 'shirt' else 'shirt', sleeve=None, fold=.7); b.neck(); t.make(arms=False); t.collar('shirt') if collar != 'shirt' else None
    else: b.neck(under=(shirt, 1500))
    j = Top(b, 'Coat', col, hem=low, ease=1.5, inner=9, neck='shirt', sleeve=1.96, cuff='coat', open=open_, tuck=False, flare=16, fold=1.25, arm=1.5, pattern=mix(mud, bands((1275, low+32), 21, tape)), armband=armbands(b, (.80, 1.58), 21, tape), trim=col); j.make(glove=glove); j.collar('shirt', None, 1.12)
    j.pocket(116, 1010, (62, 66), hang='coat'); j.pocket(108, 1372, (46, 44)); j.zip(1455, low) if not open_ else None
    p = Pants(b, col, ease=(44, 42, 40, 38, 24), hem=84, boots=1.2, pattern=mix(mud, bands((250,), 23, tape), knees(knee))).make(); p.cargo(640, (70, 92)); p.belt_on('2A282D', buckle, 21, 1., False) if open_ else None; shoes(b, 'boot', boots); return j, p


def rf002a():
    b = Body('rf002a', 'Man 3 heavy', 'fair', crown=1790, neck=70, built=1.12); h = Head(b, 'Man 4', 'fair', k=1.06, eyes='5A7088', brow='A8481C', brows=(.4, 1.5, -1.), blush=.12, age=.3); h.build(); h.beard(walrus, 'A3451A', 'DB7A32', 12, 0, 3200); C = Scalp(h)
    Hair(C, 'B4521F', 'man', top=8, side=9, nape=8, comb='down', locks=(90, 34, 7, 1), hat=1.1).make(); helmet(C, '2B282C', 'fire', 'D8B63A'); front_badge(C); gear(b, 'BC853F', 'D3EE3C', 58, dirty='5E3F22'); return b


def rf002b():
    b = Body('rf002b', 'Woman 2 strong', 'brown', crown=1690, neck=57, built=1.1); h = Head(b, 'Woman 4', 'brown', k=1.03, eyes='2A1810', brow='140C09', lips='7E4038'); h.build(); C = Scalp(h)
    g = Hair(C, '1A110E', 'woman', top=9, side=13, nape=14, comb='curl', locks=None, hat=1.1); g.make(g.curls(520, 5.2, 6.4, 34, 1.5)+g.curls(260, 5.6, 7, 36, 1.5, 2.6, lambda th, ph: abs(ph) > 2.1 and th > 1.7)); helmet(C, 'B23034', 'fire', 'E0B83A'); front_badge(C); gear(b, '55505A', 'D3EE3C', 26, '34343E', glove=('B98030', 16, False)); return b


def rf002c():
    b = Body('rf002c', 'Man 1 slim', 'fair', crown=1770, neck=62); h = Head(b, 'Man 3', 'fair', k=1.03, eyes='3A2A20', brow='120E10', smile=.3); h.build(); C = Scalp(h); g = Hair(C, '16131A', 'man', top=10, side=12, nape=9, comb='front', locks=(120, 44, 9, 1.5), hat=1.05, over=.5, flare=8); g.make(); helmet(C, 'DDA62C', 'fire', 'F2D36A'); front_badge(C, 'E8C24A', '7A5A18')
    j, p = gear(b, '3B3D55', 'D3EE3C', 0); radio(b, j, 128, 1440); plate(b, j, -100, 1420); return b


def rf002d():
    b = Body('rf002d', 'Woman 4 old', 'fair', crown=1670, neck=55, wide=1.06); h = Head(b, 'Woman 5', 'fair', k=1.02, eyes='5A6A70', brow='8A837E', age=.6, smile=.9, lips='BC7060', brows=(1.5, 1.)); h.build(); C = Scalp(h)
    g = Hair(C, 'A8A3A0', 'woman', top=9, side=13, nape=12, comb='down', locks=(90, 60, 8, 2.5), hang=(64, 10, .84, -.12), hat=1.05); g.make(); braid(g, C.at(np.array(1.95), np.array(3.1), 14), [(0, 0, 0), (0, -24, -30), (4, -62, -90), (6, -74, -190), (10, -70, -290)], 30, 8); helmet(C, 'E6E2DA', 'fire', 'E8833A'); front_badge(C, 'E6E2DA', 'B03A32')
    gear(b, 'BC853F', 'F0803A', 54, dirty='6A4826', collar='polo'); return b
