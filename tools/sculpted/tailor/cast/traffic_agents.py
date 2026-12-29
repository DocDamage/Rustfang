"""The four traffic agents, RF004A to D: white caps, bright waistcoats with tape, white gloves."""
import numpy as np
from cloth import Pants, Top
from faces import Head, walrus
from fit import Body
from prints import bands, braces, mix
from tops import Hair, Scalp, braid, peaked, tail
from wear import earrings, radio, shields, shoes
WHITE = 'E9E6E4'


def waistcoat(b, col, tape, mid, lines, up, open=0):
    v = Top(b, 'Waistcoat', col, hem=965, ease=1.35, inner=9, neck='deep' if open else 'vee', sleeve=None, open=open, tuck=False, flare=16, pattern=mix(bands(lines, 17, tape, mid, .5), braces(tape, 17, up), braces(mid, 8, up))); v.make(arms=False); v.zip(1390, col='2A2830') if not open else None; v.pocket(96+open*.45, 1050, (50, 46)); return v


def rf004a():
    b = Body('rf004a', 'Woman 3 heavy', 'olive', crown=1660, neck=60, wide=1.06); h = Head(b, 'Woman 6', 'olive', k=1.02, eyes='3A241A', brow='5E5654', age=.55, smile=.7, lips='A65C4C', features=[((52, -150, 24, 26), (5, 1, 0))]); h.build(); C = Scalp(h); g = Hair(C, '8C878C', 'woman', top=12, side=13, nape=12, comb='back', locks=(110, 70, 9, 2), hat=1.15); g.make(); braid(g, C.at(np.array(1.75), np.array(3.1), 12), [(0, 0, 0), (0, -30, -40), (4, -46, -130), (8, -50, -230), (12, -44, -330)], 30, 9, tie='A8443E'); peaked(C, WHITE); earrings(C, r=15)
    b.neck(under=('E9E6E4', 1512)); blue = '7486C4'; t = Top(b, 'Shirt', blue, neck='shirt', sleeve='rolled', cuff='roll', ease=1.1); t.make(glove=(WHITE, 16)); t.collar('shirt'); shields(b, t); waistcoat(b, 'EDD92A', 'C9C7CC', 'C9C7CC', (1120, 1010), 96)
    p = Pants(b, '4A4557', ease=(24, 24, 26, 28, 24), hem=70).make(); p.cargo(690, (62, 80)); shoes(b, 'low', '2A272C'); return b


def rf004b():
    b = Body('rf004b', 'Man 4 old', 'brown', crown=1770, neck=60); h = Head(b, 'Man 5', 'brown', k=1.03, eyes='2A1810', brow='B9B4B0', age=.6, smile=.3, brows=(.4, 1.1)); h.build(); h.beard(walrus, 'A8A4A2', 'E6E2DE', 7, 0, 3000); C = Scalp(h); g = Hair(C, 'C9C5C3', 'man', top=8, side=9, nape=8, comb='curl', locks=None, hat=1.1); g.make(g.curls(420, 4.6, 5, 26, 1.5)); peaked(C, WHITE)
    navy = '3A3B50'; b.neck(); t = Top(b, 'Shirt', navy, neck='shirt', sleeve='long', cuff='band', ease=1.1); t.make(); t.collar('shirt'); t.buttons([1448], '23232F', r=5); shields(b, t); waistcoat(b, 'BEDC2E', 'CFCDD2', 'B7B5BC', (1130, 1010), 92)
    p = Pants(b, '40415A', ease=(20, 20, 22, 24, 20), hem=66).make(); p.cargo(690, (60, 80)); shoes(b, 'low', '2A272C'); return b


def rf004c():
    b = Body('rf004c', 'Woman 1 slim', 'pale', crown=1810, neck=48); h = Head(b, 'Woman 0', 'pale', k=1.0, eyes='5E7A5E', brow='8E3F1E', lips='C2685A', smile=.5, blush=.15, freckles=40, brows=(1.2, .85)); h.build(); C = Scalp(h); g = Hair(C, 'B8451E', 'woman', top=12, side=12, nape=10, comb='back', locks=(110, 70, 9, 2.5), hat=1.12); g.make(); tail(g, C.at(np.array(1.75), np.array(3.1), 14), [(0, 0, 0), (0, -46, -4), (4, -78, -70), (0, -80, -170), (8, -66, -290)], 44, strands=30, wave=12, tie='2A282D', curl=34); peaked(C, WHITE)
    navy = '35364E'; b.neck(); t = Top(b, 'Shirt', navy, neck='shirt', sleeve='long', cuff='band', ease=.9); t.make(glove=(WHITE, 16)); t.collar('shirt'); t.buttons([1448], '23232F', r=5); shields(b, t); v = waistcoat(b, 'E8752A', 'E6E03A', 'C9C7CC', (1130, 1015), 90); radio(b, v, 116, 1480)
    Pants(b, '3E3F5C', ease=(20, 18, 16, 14, 14), hem=60).make(); shoes(b, 'low', '232026'); return b


def rf004d():
    b = Body('rf004d', 'Man 3 heavy', 'gold', crown=1780, neck=72, built=1.06); h = Head(b, 'Man 3', 'gold', k=1.07, eyes='2E1E18', brow='15100F', smile=.6, features=[((54, -155, 26, 30), (8, 1, 0)), ((24, -208, 26, 14), (3, 3, -4))]); h.build(); C = Scalp(h); Hair(C, '17131A', 'man', top=9, side=7, nape=6, comb='down', locks=(90, 34, 7, 1), hat=1.1).make(); peaked(C, WHITE)
    blue = '7486C4'; b.neck(under=('E9E6E4', 1500)); t = Top(b, 'Shirt', blue, neck='shirt', sleeve='short', ease=1.15); t.make(glove=(WHITE, 16)); t.collar('shirt'); shields(b, t); waistcoat(b, 'E8752A', 'E6E03A', 'C9C7CC', (1150,), 100)
    p = Pants(b, '40415A', ease=(26, 26, 28, 30, 24), hem=66).make(); p.cargo(690, (66, 84)); shoes(b, 'low', '2A272C'); return b
