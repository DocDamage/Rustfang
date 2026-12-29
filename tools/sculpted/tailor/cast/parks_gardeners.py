"""The park gardeners, RF007A to D: straw hats, dungarees or an apron, wellingtons."""
import numpy as np
from cloth import Pants, Top
from faces import Head, full, moustache
from fit import Body
from prints import checks
from tops import Hair, Scalp, braid, brimmed
from wear import apron, bib, shoes, watch
STRAW = 'D3AE6C'


def dungarees(b, t, col, ease=(24, 26, 28, 30, 24), belt=None, tall=False, stitch=None, **k):
    p = Pants(b, col, ease=ease, blouse=k.pop('blouse', True), hem=k.pop('hem', 'wellie' if tall else 130), boots=k.pop('boots', 1.1), **k).make(); p.cargo(); p.belt_on(belt or col, 'D9A94A' if belt else None, 18, 1., bool(belt)); bib(b, t, col); return p


def rf007a():
    b = Body('rf007a', 'Woman 3 heavy', 'tan', crown=1640, neck=58, wide=1.05); h = Head(b, 'Woman 6', 'tan', k=1.05, eyes='3A241A', brow='3A3032', age=.4, smile=1., blush=.2, lips='B0645A', brows=(1.5, 1.), features=[((52, -150, 24, 26), (6, 2, 0))]); h.build(); C = Scalp(h); g = Hair(C, '3E3A42', 'woman', top=9, side=15, nape=13, comb='curl', locks=None, hat=1.16, hang=(64, 15, .95, -.10)); g.make(g.curls(360, 6., 7, 36, 1.5)+g.falls(44, 5, .9, .14), lay_locks=False); brimmed(C, STRAW, '3A4636', wide=84, high=56, curl=-26, pinch=0)
    t = Top(b, 'Shirt', 'D8B4DC', neck='shirt', sleeve='rolled', cuff='roll', ease=1., pattern=checks('8E5A9E', 30, .5)); b.neck(); t.make(glove=('D9D2B8', 30)); t.collar('shirt'); dungarees(b, t, '6E8258', belt='5E3E2A', tall=True); shoes(b, 'wellie', '3F5E3E'); return b


def rf007b():
    b = Body('rf007b', 'Man 1 slim', 'olive', crown=1795, neck=58); h = Head(b, 'Man 1', 'olive', k=1.02, eyes='33221A', brow='1A1210', smile=.9, brows=(.8, 1.)); h.build(); h.beard(lambda P: moustache(P)-1.2, '1A1210', '2E211C', 2.5, 0, 1400); C = Scalp(h); g = Hair(C, '1E1614', 'man', top=9, side=15, nape=13, comb='curl', locks=None, hat=1.16); g.make(g.curls(420, 6., 8, 40, 1.5)); brimmed(C, STRAW, '4A4A34', wide=84, high=56, curl=-22, pinch=0)
    t = Top(b, 'Shirt', 'D9CDB0', neck='shirt', sleeve='rolled', cuff='roll', ease=1.05); b.neck(); t.make(); t.collar('shirt'); t.buttons([1450, 1415], 'A89A7A', r=5); Pants(b, '55483E', ease=(24, 22, 22, 22, 18), blouse=True, hem='wellie', boots=1.05).make(); apron(b, t, '5E6A40', low=650, high=1390, p=True); shoes(b, 'wellie', '7A7448', '5A5636'); watch(b); return b


def rf007c():
    b = Body('rf007c', 'Woman 1 slim', 'fair', crown=1690, neck=50); h = Head(b, 'Woman 0', 'fair', k=1.02, eyes='4E7058', brow='A8742E', smile=.9, blush=.25, freckles=50, lips='C46A5C', brows=(1.4, .85)); h.build(); C = Scalp(h); g = Hair(C, 'D3A24A', 'woman', top=11, side=13, nape=11, comb='down', locks=(110, 70, 9, 2), hat=1.16); g.make()
    for s in (1, -1): braid(g, C.at(np.array(1.85), np.array(1.9*s), 8), [(0, 0, 0), (12*s, 26, -44), (14*s, 58, -104), (10*s, 82, -170), (8*s, 92, -240)], 23, 8, name='Braid '+('L' if s > 0 else 'R'), tie='7A5A2A')
    brimmed(C, STRAW, '2F4A3A', wide=94, high=54, curl=-24, pinch=0); t = Top(b, 'Shirt', 'C98A2E', neck='shirt', sleeve='rolled', cuff='roll', ease=.95); b.neck(); t.make(glove=('D9D2B8', 26)); t.collar('shirt'); dungarees(b, t, '3A3C50', ease=(24, 22, 22, 24, 18), blouse=False, hem=130, roll=42, trim='8E8E9C', boots=1.05); shoes(b, 'boot', '8A5A36', '4A3A30', '3A2A20'); return b


def rf007d():
    b = Body('rf007d', 'Man 3 heavy', 'dark', crown=1770, neck=72, wide=1.05, built=1.12); h = Head(b, 'Man 6', 'dark', k=1.06, eyes='2A1810', brow='A29E9A', age=.45, smile=1., brows=(.6, 1.2)); h.build(); h.beard(full, '98948F', 'E2DEDA', 8, 8); C = Scalp(h); Hair(C, '9A9692', 'man', top=5, side=5, nape=4, comb='down', locks=None, hat=1.16).make(); brimmed(C, 'CDB98C', None, wide=44, high=46, curl=-24, pinch=0, name='Bucket hat', slope=.10); b.neck(under=('D9D2CC', 1500))
    t = Top(b, 'Shirt', '3E5632', neck='shirt', sleeve='rolled', cuff='roll', ease=1.05, pattern=checks('B5A860', 58, .30)); t.make(); t.collar('shirt'); dungarees(b, t, '5474A8', ease=(30, 30, 30, 30, 24), tall=True); shoes(b, 'wellie', '56643C'); watch(b); return b
