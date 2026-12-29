"""Nurses, doctors, health inspectors, animal control, mail carriers and food couriers."""
from dress import *
GREY = 'C2C1C6'


def scrubs(b, col, sleeve='short', ink=None, scope=False, strings=True, **k):
    t = tee(b, col, 'vee', sleeve, 1.25, ink=ink, hem=925, **k); t.pocket(104, 1060, (54, 50), False); t.pocket(96, 1350, (36, 40), False) if 0 else None; card(b, t, 90, 1350); scope and stethoscope(b, t); p = pants(b, col, (22, 24, 26, 26, 22), boots=.8, hem=78); p.cargo(); return t
def rf029a():
    b, h, C = who('rf029a', 'Wt', 'brown', 2, up=44, smile=.1); hair(C, 'puff', '241614'); earrings(C); scrubs(b, 'AE2E58'); watch(b); shoes(b, 'loafer', '9ED0A8', '8EC09A', gloss=.3); return b
def rf029b():
    b, h, C = who('rf029b', 'Mt', 'tan', 1, up=30, beard='short', smile=.2); hair(C, 'curls', '1C1412', side=16, nape=14); scrubs(b, '4A55A0', scope=True); watch(b); shoes(b, 'sneaker', 'B8B4BC', 'E6E2E0', stripe='4A55A0'); return b
def rf029c():
    b, h, C = who('rf029c', 'W', 'fair', 6, up=24, brow='7A7472', age=.35, smile=.5); hair(C, 'pony', '8E8886', low=190); scrubs(b, '6E2C5C', ink=long_under(b, 'B0ACB0')); watch(b); shoes(b, 'sneaker', 'E2DEDC', 'EEEAE8', stripe=None); return b
def rf029d():
    b, h, C = who('rf029d', 'Mh', 'pale', 6, up=8, beard='full', bcol='C6C2C0', brow='8E8A88', age=.4, smile=0.); scrubs(b, '2E6A5C'); watch(b); shoes(b, 'sneaker', 'A8A8B0', 'E2DEDC', stripe='4A5A8A'); return b


def labcoat(b, under, hem=600, sleeve='long', **k): u = inner(b, under, **k); t = coat(b, 'E8E6E8', hem, 52, None, 'lapel', flare=30, button=None, sleeve=sleeve, cuff='coat' if sleeve == 'long' else 'roll'); stethoscope(b, t); card(b, t, 96, 1330); return t
def rf030a():
    b, h, C = who('rf030a', 'M', 'olive', 6, up=26, beard='short', bcol='6E6A6A', smile=.1, age=.2); hair(C, 'back', '3A3638', line='man'); labcoat(b, '5A70A8', neck='vee'); p = pants(b, '5A70A8', (24, 24, 24, 24, 20), boots=.8, hem=80); drawstring(b, p); shoes(b, 'sneaker', 'A0A0AC', 'E2DEDC', stripe='4A5A8A'); return b
def rf030b():
    b, h, C = who('rf030b', 'Wo', 'dark', 6, up=62, brow='8A8684', smile=.3); hair(C, 'updo', '9E9A9C'); glasses(C, 'C9A050', 'round'); earrings(C); labcoat(b, '1E5A48', 560, neck='vee'); p = pants(b, '1E5A48', (24, 24, 24, 24, 20), boots=.8, hem=80); drawstring(b, p); shoes(b, 'sneaker', 'D8CEB8', 'E8E0D0', stripe=None); return b
def rf030c():
    b, h, C = who('rf030c', 'Mt', 'fair', 1, up=32, eyes='blue', beard='full', bcol='B8622E', brow='A0542A', smile=.4); hair(C, 'curls', 'B8622E', side=14, nape=10); labcoat(b, '7E2A40', 600, 'rolled', neck='vee'); p = pants(b, '7E2A40', (24, 24, 24, 24, 20), boots=.8, hem=80); drawstring(b, p); shoes(b, 'sneaker', '3A3A40', 'E2DEDC', stripe='E2DEDC'); return b
def rf030d():
    b, h, C = who('rf030d', 'Ws', 'gold', 2, up=24, smile=.1); hair(C, 'lob', '1E1A20', low=90); glasses(C, '2A282D', 'round'); labcoat(b, '6E2A44', 610, neck='shirt', collar='shirt'); slacks(b, '3A363E', buckle='D9B25A', fit=1.3); heels(b); return b


def rf031a():
    b, h, C = who('rf031a', 'W', 'fair', 1, up=26, eyes='green', brow='8E4420', smile=.2); hair(C, 'bob', 'A84E28', low=74); glasses(C, '3E6A5A', 'round'); earrings(C, kind='stud'); t = jacket(b, '3A3C5E', open=46, under=('A8B4DC', 'shirt'), collar='hood', cuff='rib', hem=905); sling(b, t, '3A3238', (84, 32, 64), 1, 930); slacks(b, 'B4925C', belt='3A2A24', roll=34, boots=0., hem=90); watch(b, 'D9B25A'); shoes(b, 'loafer', '2A282D'); return b
def rf031b():
    b, h, C = who('rf031b', 'Mt', 'tan', 0, up=12, smile=0.); hair(C, 'buzz', '241C1A'); glasses(C, 'C9C7CC', 'square', lens='B8C8D0') if 0 else glasses(C, 'C9C7CC', 'square'); jacket(b, '34365A', open=46, under=('B8B4C8', 'shirt'), collar='stand', cuff='rib', hem=950); slacks(b, 'B4925C', fit=1.2); watch(b); shoes(b, 'low', '5A3A2C'); return b
def rf031c():
    b, h, C = who('rf031c', 'W', 'brown', 2, up=30, smile=.2); hair(C, 'bun', '241614'); earrings(C); polo(b, '7E2A40'); v = utility(b, '4A4250', open=0); card(b, v, ribbon='3A5A9A'); slacks(b, '7A6E6E', belt=None, fit=1.1); watch(b); shoes(b, 'low', '2A282D'); return b
def rf031d():
    b, h, C = who('rf031d', 'Mh', 'dark', 6, up=24, beard='full', bcol='C6C2C0', brow='A8A4A2', age=.3, smile=.1); hair(C, 'buzz', 'B0ACAA', 1.1); baseball(C, '34405E'); shirt(b, '98C4A8', 'rolled', tuck=False, hem=900); utility(b, '3E4A66', tape=GREY, lines=(1340,)); p = cargos(b, 'B4925C', cuffed=False); watch(b); shoes(b, 'boot', '5A3A2C'); return b


def paw(b, t): shields(b, t, '3E6A4A', 'E8E0C8', kind='round') if 0 else shields(b, t, '3E6A4A', 'E8E0C8')
def ranger(b, top, legs, gl='4A3430', mic=True, open_=0): t = shirt(b, top, 'short', glove=(gl, 96), buttons='6A5A3A'); t.pocket(100, 1335, (44, 50)); paw(b, t); mic and radio(b, t); p = cargos(b, legs, belt='2A282D', cuffed=True); return t, p
def rf032a():
    b, h, C = who('rf032a', 'Ms', 'fair', 1, up=32, smile=.8); hair(C, 'curls', '4A2E1E', side=18, nape=12); ranger(b, 'C4A268', '3E5240'); shoes(b, 'boot', '5E3E2C', '3A302C'); return b
def rf032b():
    b, h, C = who('rf032b', 'W', 'fair', 0, up=30, eyes='green', brow='7E3E20', smile=.1); hair(C, 'pixie', '9E4A24', flare=14); ranger(b, 'B0A070', '3E5240'); shoes(b, 'boot', '5E3E2C', '3A302C'); return b
def rf032c():
    b, h, C = who('rf032c', 'Mt', 'tan', 2, up=18, smile=-.2); g = hair(C, 'back', '1A1514'); braid(g, C.at(np.array(1.7), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -56, -150), (6, -58, -260), (8, -50, -370)], 27, 11, tie='C23A3E'); t, p = ranger(b, '34503C', 'B88A50', mic=False); badge(b, t, 100, 1400, 'E8E0C8'); shoes(b, 'boot', '5E3E2C', '3A302C'); return b
def rf032d():
    b, h, C = who('rf032d', 'W', 'tan', 4, up=24, smile=0.); hair(C, 'pony', '2E1E1A', 1.05, low=250, wave=10) if 0 else hair(C, 'pony', '2E1E1A', 1.05, low=250); baseball(C, '3E5240'); ranger(b, 'C4A268', '4A5A44', mic=False); shoes(b, 'boot', '5E3E2C', '3A302C'); return b


MAIL = lambda b, t, z=930: sling(b, t, '34365A', (118, 44, 90), -1, z)
def rf033a():
    b, h, C = who('rf033a', 'Ws', 'dark', 2, up=26, smile=.7); hair(C, 'bun', '1E1412', 1.1); brimmed(C, '7A90D0', '5A6CA8', 52, 46, -10, 0); earrings(C); t = shirt(b, '92A4DC', 'short'); MAIL(b, t); s = shorts(b, '3E4060', hem=560, pattern=sidestripe('4A90D8', 11), belt='2A282D', shoe=140); socks(b, 'E6E2E0', 200); watch(b); shoes(b, 'low', '4A4650'); return b
def rf033b():
    b, h, C = who('rf033b', 'Mh', 'tan', 4, up=24, beard='walrus', smile=.1); hair(C, 'crop', '1E1816', 1.12); flat_cap(C, '3E4068'); t = jacket(b, '7E92CC', open=0, under='E0DEE0', cuff='rib', hem=965, pattern=bands((1330,), 14, 'D8D8DC', None)); MAIL(b, t); slacks(b, '3E3E58', fit=1.2); shoes(b, 'low', '3A363C'); return b
def rf033c():
    b, h, C = who('rf033c', 'Wo', 'fair', 5, up=30, brow='B0ACAA', age=.7, smile=.9, wide=1.1); hair(C, 'pixie', 'D0CCCA', 1.1); brimmed(C, '3E5A9A', 'D8D8DC', 66, 56, 8, 0); t = jacket(b, '34508E', open=0, under=('92A4DC', 'crew'), cuff='rib', hem=965, pattern=bands((1330,), 14, 'D8D8DC', None), armband=armbands(b, (.7,), 14, 'D8D8DC', None)); MAIL(b, t); slacks(b, '3A3C5E', fit=1.5); shoes(b, 'low', '3A363C'); return b
def rf033d():
    b, h, C = who('rf033d', 'Ms', 'tan', 1, up=34, smile=.7); hair(C, 'curls', '1C1614', side=20, nape=16); sun_visor(C, '4A62B0'); t = polo(b, '7A8ED0', tuck=True, trim='E8E4E4', buttons='D8D8DC'); MAIL(b, t); s = shorts(b, '5A5862', hem=580, belt='2A282D', shoe=140); s.cargo(690, (56, 56)); socks(b, 'E6E2E0', 220); watch(b); shoes(b, 'sneaker', '6E7080', 'D8D4D0', stripe='4A62B0'); return b


SLASH = lambda b, col='C9C9CE': armbands(b, (.7,), 15, col, None)
def rf034a():
    b, h, C = who('rf034a', 'Ms', 'fair', 3, up=38, smile=.1); hair(C, 'front', '1C171A', 1.1); helmet(C, 'A8C830', 'bike'); t = hoodie(b, '5E3478', zip=True, armband=SLASH(b)); delivery_box(b, t, 'A8C030', strap='4A4A50'); joggers(b, '4A464C'); shoes(b, 'sneaker', 'C2BEB8', 'E2DEDA', stripe='A8C030'); return b
def rf034b():
    b, h, C = who('rf034b', 'Ws', 'dark', 2, up=38, smile=.1); hair(C, 'pony', '1E1412', 1.05, low=330); helmet(C, 'E0602A', 'bike'); t = jacket(b, '3E3A42', open=0, under=None, collar='stand', cuff='rib', hem=985, zip='D83A3E', armband=SLASH(b)); delivery_box(b, t, 'C8303A'); leggings(b, '46424C', pattern=sidestripe('7A7288', 12)); shoes(b, 'sneaker', '8A868E', 'E2DEDA', stripe='C8303A'); return b
def rf034c():
    b, h, C = who('rf034c', 'M', 'brown', 1, up=38, beard='chin', smile=.1); hair(C, 'crop', '1A1210', 1.1); helmet(C, 'E0702A', 'bike'); t = hoodie(b, 'E0A420', zip=True); delivery_box(b, t, '2E50B0', strap='34406E'); s = shorts(b, '3A383E', hem=590, ease=(4, 4, 5, 8, 8), shoe=150); socks(b, 'E6E2E0', 280); shoes(b, 'sneaker', '8A868E', 'E2DEDA', stripe='E0702A'); return b
def rf034d():
    b, h, C = who('rf034d', 'W', 'pale', 3, up=38, brow='B08A48', smile=.6, wide=1.06); g = hair(C, 'back', 'D8B468', 1.05, line='woman'); braid(g, C.at(np.array(1.8), np.array(3.1), 12), [(0, 0, 0), (0, -40, -40), (4, -130, -90), (6, -150, -150), (8, -150, -230)], 26, 8); helmet(C, 'C83A3E', 'bike'); t = hoodie(b, '2E6E70', zip=True, armband=SLASH(b)); delivery_box(b, t, 'E07A2A'); cargos(b, '46444A', boots=.8, hem=95); shoes(b, 'sneaker', 'A8A4A0', 'E2DEDA', stripe='E07A2A'); return b
