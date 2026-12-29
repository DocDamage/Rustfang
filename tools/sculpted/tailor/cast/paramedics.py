"""The four paramedics, RF003A to D."""
import numpy as np
from cloth import Pants, Top
from faces import Head, full, jaw
from fit import Body
from prints import armbands, bands, braces, mix
from tops import Hair, Scalp, tail
from wear import earrings, glasses, hip_bag, plate, pouches, radio, shields, shoes, watch
BLUE = '7C8CD8'


def trousers(b, col, tape='D5D3D8', belt=True, bag=True):
    p = Pants(b, col, ease=(20, 22, 24, 25, 20), blouse=True, hem=96, boots=.70, pattern=bands((262,), 17, tape, None)).make(); p.cargo()
    if belt: p.belt_on('2A282D', 'D8D6DA', 22, 1.)
    if bag: hip_bag(b, p); pouches(b, p, [(150, (22, 16, 40), 0), (-60, (22, 14, 34), 1)], '2A282D', '8E8C94')
    shoes(b, 'sneaker', '3A363C', '2A282D', 'B8B6BC', stripe=None); return p


def rf003a():
    b = Body('rf003a', 'Man 1 slim', 'olive', crown=1775, neck=62, wide=1.02); h = Head(b, 'Man 1', 'olive', k=1.03, eyes='33221A', brow='120D0E', smile=.3); h.build(); C = Scalp(h); Hair(C, '17131A', 'man', top=24, side=4, nape=3, comb='front', part=-1, locks=(170, 62, 11, 2.4), flare=17, over=.4, rough=.8).make(); glasses(C, '1E1B20', 'square')
    t = Top(b, 'Shirt', 'E4E0DE', neck='shirt', sleeve='short', ease=1.); b.neck(); t.make(glove=(BLUE, 34)); t.collar('shirt'); t.pocket(98, 1330, (44, 52), button='C9C5C2'); t.buttons([1440, 1370, 1300, 1230, 1160, 1090], 'BDB9B6', r=5); shields(b, t, '1E8E94', 'E8E6EA', mark='F2F2F2'); plate(b, t, -98, 1408); radio(b, t, 128, 1480); trousers(b, '2F4C55'); watch(b); return b


def rf003b():
    b = Body('rf003b', 'Woman 2 strong', 'fair', crown=1700, neck=56, wide=(1.08, 1.12, 1.06, 1.)); h = Head(b, 'Woman 0', 'fair', k=1.03, eyes='5E7A56', brow='8E3F1E', lips='C06A58', smile=1., blush=.2, freckles=60, brows=(1.5, .9)); h.build(); C = Scalp(h)
    g = Hair(C, 'B4541F', 'woman', top=20, side=13, nape=10, comb='back', locks=(110, 70, 9, 3)); g.hang = (70, 9, 1.0, -.12); loose = g.falls(18, 7, .55); g.hang = None; g.make(g.curls(170, 6.6, 8, 52, 1.5)+[k for k in loose if abs(np.arctan2(k[0][0][0], k[0][0][1]-C.c[1])) < 1.7]); tail(g, C.at(np.array(1.0), np.array(3.1), 20), [(0, 6, 0), (0, -30, 12), (4, -72, -18), (0, -84, -80), (8, -74, -150)], 46, strands=26, wave=11, tie='2A282D', curl=26)
    navy = '3A3B54'; t = Top(b, 'Polo', navy, neck='shirt', sleeve='short', ease=.8); b.neck(); t.make(glove=(BLUE, 34)); t.collar('shirt'); t.buttons([1452, 1420], '23232F', r=4.5); shields(b, t, 'E8E6EA', '3E63B8', kind='round', mark='3E63B8'); t.patch('Chest badge', lambda u, v: np.hypot(u, v)-22, 92, 1400, 3, '4A74C8', (24, 24), .3); trousers(b, '3F3E4E'); watch(b); return b


def rf003c():
    b = Body('rf003c', 'Man 3 heavy', 'brown', crown=1800, neck=70, wide=(1., .98, 1., 1.02), built=1.1); h = Head(b, 'Man 6', 'brown', k=1.06, eyes='2A1810', brow='120B09', brows=(0., 1.2)); h.build(); h.beard(full, '120B09', '2A1A14', 4, 5); Scalp(h); b.neck(under=('34343E', 1500)); blue = '32499A'
    j = Top(b, 'Jacket', blue, hem=960, ease=1.4, inner=5, neck='shirt', sleeve='long', cuff='rib', tuck=False, fold=1.15, arm=1.2, pattern=bands((1262,), 19, 'D5D3D8', None), armband=armbands(b, (.92,), 19, 'D5D3D8', None)); j.make(glove=('4F93E0', 14)); j.collar('shirt', None, 1.1); j.zip(1462); j.pocket(110, 1100, (58, 62)); j.pocket(106, 1360, (46, 44)); shields(b, j, 'E8E6EA', 'C23A3E', mark='2F5FC0'); plate(b, j, -106, 1420); radio(b, j, 130, 1480); trousers(b, '7A747E', belt=False, bag=False); return b


def rf003d():
    b = Body('rf003d', 'Woman 0', 'olive', crown=1690, neck=54, wide=1.05); h = Head(b, 'Woman 2', 'olive', k=1.03, eyes='2E1C14', brow='140E10', lips='A8564A', smile=.5, brows=(1.5, 1.)); h.build(); C = Scalp(h); g = Hair(C, '211E26', 'woman', top=20, side=16, nape=12, comb='side', part=1, hang=(88, 18, .80, -.18)); g.make(g.falls(60, 4.5, 1.05), lay_locks=False); earrings(C, r=12)
    t = Top(b, 'Polo', '35354A', hem=1020, ease=.6, neck='shirt', sleeve=None, fold=.7); b.neck(); t.make(arms=False); t.collar('shirt'); teal = '1F8580'; tape = 'D5D3D8'
    j = Top(b, 'Jacket', teal, hem=965, ease=1.4, inner=8, neck='shirt', sleeve='long', cuff='rib', open=52, tuck=False, fold=1.1, arm=1.3, pattern=mix(bands((1240, 1010), 17, tape, None), braces(tape)), armband=armbands(b, (.95, 1.62), 17, tape, None)); j.make(glove=('9A98DC', 14)); j.collar('shirt', None, 1.1); j.pocket(124, 1120, (50, 58)); j.pocket(114, 1340, (42, 46)); shields(b, j, 'E8E6EA', '2F4F9A', kind='round', mark='2F4F9A'); trousers(b, '3A3A4C', bag=False); return b
