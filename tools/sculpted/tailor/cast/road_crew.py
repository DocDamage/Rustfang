"""The road crew, RF006A to D: hard hats, bright waistcoats and coats, tan boots."""
import numpy as np
from cast.traffic_agents import waistcoat
from cloth import Pants, Top
from faces import Head, full
from fit import Body
from prints import armbands, bands, braces, mix
from tops import Hair, Scalp, helmet, tail
from wear import earrings, kneepads, shoes, watch
TAN, SOLE = ('B4803F', '3A3230')


def boots(b): shoes(b, 'boot', TAN, SOLE, '3A2A20')


def rf006a():
    b = Body('rf006a', 'Woman 2 strong', 'tan', crown=1705, neck=55); h = Head(b, 'Woman 0', 'tan', k=1.02, eyes='4E5E3E', brow='6A2E1A', lips='B4614E', smile=.4, freckles=40, brows=(1.2, 1.)); h.build(); C = Scalp(h); g = Hair(C, '8E3420', 'woman', top=12, side=13, nape=11, comb='back', locks=(110, 70, 9, 2.5), hat=1.05); g.make(); tail(g, C.at(np.array(1.8), np.array(2.8), 10), [(0, 0, 0), (20, -34, -6), (44, -50, -60), (54, -46, -130), (62, -30, -190)], 42, strands=30, wave=12, tie='2A282D', curl=26); helmet(C, 'E0742A', 'site')
    t = Top(b, 'Shirt', '35333C', hem=1000, ease=.6, neck='vee', sleeve='three', fold=1.2); b.neck(); t.make(); t.buttons([1430, 1404], '6A666E', r=4.5); v = waistcoat(b, 'E8752A', 'E2E03A', 'C2C1C6', (1130, 1015), 92, 40)
    p = Pants(b, '7A727A', ease=(22, 22, 24, 26, 20), blouse=True, hem=130, boots=1.12).make(); p.cargo(); p.belt_on('2A282D', None, 20, 1.); kneepads(b, p); boots(b); watch(b); return b


def rf006b():
    b = Body('rf006b', 'Man 3 heavy', 'dark', crown=1790, neck=74, built=1.14); h = Head(b, 'Man 2', 'dark', k=1.07, eyes='2A1810', brow='120B09', smile=1., brows=(.4, 1.2)); h.build(); h.beard(full, '120B09', '2A1C16', 8, 8); C = Scalp(h); Hair(C, '15100E', 'man', top=5, side=4, nape=3.5, comb='down', locks=None, hat=1.05).make(); helmet(C, 'E3A528', 'site'); b.neck(under=('C9BDA6', 1490)); dark = '3A3840'
    j = Top(b, 'Coat', 'E8752A', hem=950, ease=1.5, inner=6, neck='shirt', sleeve='long', cuff='band', tuck=False, fold=1.2, arm=1.35, trim=dark, pattern=mix(bands((1235, 1165), 14, 'E2E03A', 'C2C1C6', .5), braces('E2E03A', 18, 96), braces('C2C1C6', 9, 96)), armband=armbands(b, (.80, 1.0), 13, 'E2E03A', 'C2C1C6', .5)); j.make(); j.collar('hood', dark, 1.2); j.zip(1462, col='8E8C94'); j.pocket(112, 1060, (56, 50), col='E8752A'); j.pocket(110, 1360, (44, 44), col='E8752A')
    p = Pants(b, 'A98A5E', ease=(28, 28, 30, 30, 24), blouse=True, hem=130, boots=1.16).make(); p.cargo(); boots(b); watch(b); return b


def rf006c():
    b = Body('rf006c', 'Woman 3 heavy', 'dark', crown=1665, neck=60, wide=1.04); h = Head(b, 'Woman 6', 'dark', k=1.03, eyes='2A1810', brow='4A4442', age=.5, smile=.8, lips='7A4238', brows=(1.4, 1.)); h.build(); C = Scalp(h); g = Hair(C, '6E6A70', 'woman', top=10, side=14, nape=12, comb='curl', locks=None, hat=1.05, hang=(66, 14, .95, -.22)); g.make(g.falls(64, 2, .72, .16), lay_locks=False); helmet(C, 'E9E6E0', 'site', 'E2E03A'); earrings(C, r=12)
    t = Top(b, 'Polo', '34344A', hem=1000, ease=.6, neck='shirt', sleeve=None, fold=.7); b.neck(); t.make(arms=False); t.collar('shirt'); t.buttons([1450, 1410, 1360, 1310, 1260], '22222E', r=5); lime = 'BEDC2E'
    j = Top(b, 'Coat', lime, hem=930, ease=1.5, inner=9, neck='shirt', sleeve='long', cuff='rib', open=48, tuck=False, fold=1.2, arm=1.4, pattern=mix(bands((1210, 1090), 19, 'C2C1C6', None), braces('C2C1C6', 17, 96)), armband=armbands(b, (.86, 1.34), 19, 'C2C1C6', None)); j.make(); j.collar('shirt', None, 1.15); j.pocket(120, 1050, (54, 52))
    p = Pants(b, '3E3F58', ease=(28, 30, 32, 32, 26), blouse=True, hem=130, boots=1.12).make(); p.cargo(); p.belt_on('3A2A22', 'D9A94A', 20, 1.); boots(b); return b


def rf006d():
    b = Body('rf006d', 'Man 1 slim', 'fair', crown=1830, neck=62); h = Head(b, 'Man 0', 'fair', k=1.03, eyes='4E6478', brow='7E3418', smile=.2, brows=(.4, 1.1)); h.build(); h.beard(full, '7E2E14', 'C4602E', 9, 10); C = Scalp(h); Hair(C, '8E3A1C', 'man', top=9, side=12, nape=12, comb='back', locks=(110, 50, 9, 2), hat=1.05).make(); helmet(C, 'E9E6E0', 'site')
    plum = '5E3244'; b.neck(under=('D9D2CC', 1500)); t = Top(b, 'Hoodie', plum, hem=960, ease=1.15, neck='crew', sleeve='three', cuff='rib', tuck=False, fold=1.15); t.make(); t.collar('hood'); v = waistcoat(b, 'BEDC2E', 'C2C1C6', 'C2C1C6', (1150, 1030), 92, 40)
    p = Pants(b, '45455C', ease=(20, 18, 20, 22, 20), blouse=True, hem=130, boots=1.06).make(); p.cargo(); boots(b); watch(b); return b
