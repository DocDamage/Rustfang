"""The market, game day, coming home from the late shift; then the hospital: patients, surgeons, orderlies, reception, visitors, anaesthetists, therapists."""
from dress import *
from extras import barefeet, camera, card, scarf, stethoscope, tote
from cast.a100_108 import straw
from cast.a149_158 import hem_print, wrists_
GOLD, CREAM, INK = 'E0A93A', 'EEEAE4', '34323A'


def rf168a():
    b, h, C = who('rf168a', 'Wo', 'brown', 5, up=32, brow='8A8684', smile=.4, age=.6); hair(C, 'updo', '9A969A'); earrings(C); t = tee(b, '3E6A44', 'vee', 'three', 1.3, hem=720, flare=30, pattern=mix(paisley(), hem_print('D8A85A', 740, 20)), armband=armbands(b, (1.2,), 12, 'C8904A', None)); tote(b, t, 'D8B87C', -1, (92, 40, 120)); bangles(b); slacks(b, '3E3840', belt=None, fit=1.2, hem=110, ankles=False, boots=0.); b.bare_legs(230, 20); sandals(b, '4A3228', None, 'strappy'); return b
def paisley(a='D8A85A', b_='8A3A34', size=96): return lambda c, P, b: (lambda x, y, m: (lay(c, lin(a), ramp(m-15, 1, -1)), lay(c, lin(b_), ramp(m-9, 1, -1)), lay(c, lin(a), ramp(np.hypot(x, y+6)-4, 1, -1))) and None)(*(lambda x, y: (x, y, np.hypot(x-.016*np.maximum(y, 0)**2, y*.62)*(1+.018*np.maximum(y, 0))))(*(lambda u, v: (((u/size+.5*(np.floor(v/size) % 2)) % 1-.5)*size, (v/size % 1-.5)*size))(*wrap(P, b))))
def rf168b():
    b, h, C = who('rf168b', 'Mh', 'gold', 3, up=34, smile=.7); hair(C, 'spiky', '1A171C'); inner(b, 'F0ECE4', 'crew'); jacket(b, '3A4068', open=46, under=None, hem=920, zip=None, pockets=('chest',), sleeve='rolled', cuff='roll', fit=1.2); slacks(b, '6E6240', belt=None, fit=1.4, hem=100, roll=30); shoes(b, 'sneaker', '9A2A34', CREAM, stripe=CREAM); return b
def rf168c():
    b, h, C = who('rf168c', 'W', 'pale', 1, up=34, brow='8E3E22', smile=.2, freckles=30, lipstick='A8433E'); hair(C, 'pixie', '9A4220', top=26, side=16, nape=12); earrings(C); t = tee(b, 'B8A0D8', 'vee', 'three', 1., tuck=True); dungarees(b, t, 'D0BC98', hem=90, roll=34); tote(b, t, 'E8DEC8', -1, (108, 30, 116)); shoes(b, 'sneaker', 'D0C8D4', CREAM, stripe='9A8AA8'); return b
def rf168d():
    b, h, C = who('rf168d', 'M', 'dark', 4, up=40, beard='full', bcol='A8A4A2', brow='5A5654', age=.4, smile=0.); hair(C, 'buzz', '6A6664', 1.05); glasses(C, INK, 'round'); straw(C, '4A3A2A', 48); t = shirt(b, 'E8CE6A', 'rolled', tuck=False, hem=880); t.pocket(98, 1345, (42, 44), both=False); jeans(b, '3E5080', hem=170, roll=50, ankles=False); b.bare_legs(270, 60); shoes(b, 'loafer', '9A5228', gloss=.6); return b


def rf169a():
    b, h, C = who('rf169a', 'W', 'dark', 2, up=34, smile=0., lipstick='8A3A34'); hair(C, 'curls', '1A1210', side=10, top=20, nape=6); earrings(C); t = tee(b, 'D8622A', 'vee', 'short', 1.1, hem=940, pattern=jersey_number('34', CREAM, '34406E', 1250, 90), armband=armbands(b, (.42, .58), 11, CREAM, None)); wrists_(b, GOLD); shorts(b, '5A78A8', hem=640, shoe=70); shoes(b, 'sneaker', 'E8E4E0', CREAM, stripe='D8622A'); return b
def rf169b():
    b, h, C = who('rf169b', 'Mt', 'fair', 5, up=30, beard='walrus', bcol='C8C4C0', brow='A8A4A0', age=.6, smile=0.); hair(C, 'curly', '9A9690', 1.05, low=20); baseball(C, '2E5A3E', logo='D8C48A'); inner(b, 'E8DCC8', 'crew'); t = jacket(b, '2A5038', open=44, under=None, collar='stand', cuff='rib', trim='E0D4B0', hem=960, zip=None, pockets=('slit',)); badge(b, t, 104, 1360, 'D8C48A', 1.2, 'shield'); jeans(b, '3E4C74', belt='4A3024'); shoes(b, 'boot', '6A4630', CREAM); return b
def rf169c():
    b, h, C = who('rf169c', 'Wh', 'gold', 3, up=32, belly=False, smile=.3, lipstick='B02A34'); hair(C, 'curly', '1A171C', low=60); t = knit(b, '2E3664', fit=1.3, hem=930, armband=armbands(b, (.55, .75), 11, CREAM, None)); scarf(b, t, 'B02A34', bands((1130, 1290), 7, CREAM, None), 2, 420, 1.25); watch(b); slacks(b, 'E8DCC4', belt=None, fit=1.2, hem=130, roll=32); shoes(b, 'sneaker', 'EEEAE6', CREAM, stripe='B02A34'); return b
def rf169d():
    b, h, C = who('rf169d', 'M', 'tan', 0, up=32, beard='goatee', smile=0.); hair(C, 'curly', '1C1618', low=70); t = tee(b, '2E2C32', 'vee', 'short', 1.1, hem=930, pattern=lambda c, P, b: lay(c, lin('D8A01E'), 1.*(np.abs(b.flat(P[2])-1430+.35*np.abs(P[0])) < 9)), armband=armbands(b, (.58,), 10, 'D8A01E', None)); badge(b, t, 96, 1340, 'D8A01E', 1.1, 'shield'); wrists_(b, '26242A'); p = shorts(b, '3E3A40', hem=560, shoe=110); p.cargo(690, (52, 50)); socks(b, '2E2C32', 330, rings=('D8A01E', 'D8A01E')); shoes(b, 'sneaker', '34323A', 'D8A01E', stripe='D8A01E'); return b


def rf170a():
    b, h, C = who('rf170a', 'W', 'dark', 2, up=34, smile=.2, lipstick='7A342E'); hair(C, 'dreads', '1A1210', low=30); earrings(C); inner(b, '8A2A34', 'crew', hem=920); t = jacket(b, '34467E', open=46, under=None, hem=960, zip=None, pockets=('hip', 'chest'), cuff='roll', sleeve='rolled'); backpack(b, t, '6A6440', (104, 66, 140), 1270); watch(b, GOLD); jeans(b, '5E7CAA', 'loose'); shoes(b, 'sneaker', '7A3A4A', CREAM); return b
def rf170b():
    b, h, C = who('rf170b', 'M', 'tan', 5, up=32, beard='tash', bcol='8A8684', brow='6A6664', age=.5, smile=0.); hair(C, 'curls', '8A8688', side=14, top=18, nape=14); inner(b, 'D0B8C4', 'shirt', 'shirt', checks('5A4A7A', 34, .3)); jacket(b, 'B08A5E', open=20, under=None, collar='stand', cuff='rib', hem=980, zip=None, pockets=('slit',), pattern=CABLE('8A6840')); slacks(b, '46404A', belt=None, fit=1.4); shoes(b, 'low', '5A2E22'); return b
def rf170c():
    b, h, C = who('rf170c', 'W', 'fair', 1, up=32, brow='8E3E22', smile=0.); hair(C, 'pony', 'A04A22', low=230); t = hoodie(b, '46444E', zip=True, hem=950); tote(b, t, 'E4D8BC', -1, (104, 30, 112)); slacks(b, '3A3840', belt=None, fit=.8); shoes(b, 'sneaker', INK, CREAM, stripe='9A98A4'); return b
def rf170d():
    b, h, C = who('rf170d', 'Mt', 'tan', 1, up=28, beard='full', smile=0.); hair(C, 'fade', '1C1618', top=12); t = tee(b, '7E7A86', sleeve='three'); t.buttons([1470, 1440, 1410], '55525C', r=5); v = Top(b, 'Quilted waistcoat', 'C0841E', hem=950, ease=1.35, inner=14, neck='deep', sleeve=None, open=50, tuck=False, pattern=quilted('7A5010', 54)); v.make(arms=False); v.collar('stand'); jeans(b, '5A7098', roll=36, pattern=dirt('C8B8A0', .2, .05)); shoes(b, 'boot', '6A4030'); return b


def rf171a():
    b, h, C = who('rf171a', 'W', 'dark', 2, up=30, smile=.1); hair(C, 'dreads', '1E1614', low=110); gown(b, 'E0DCD4', 'C8904A', '6A80B0', sock='C8A05A'); t = coat(b, '3E4878', 560, 54, None, 'lapel', flare=22, ccol='C8A05A', cuff='roll', sleeve='three', trim='C8A05A', pattern=quilted('2A3258', 52)); return b
def rf171b():
    b, h, C = who('rf171b', 'M', 'fair', 4, up=4, brow='5A5250', smile=-.3, age=.2); gown(b, 'BCD8D4', '6A4A72', '6A5074', sock='9ACAB8'); wrists_(b, 'EEEAE4'); return b
def rf171c():
    b, h, C = who('rf171c', 'Wh', 'fair', 3, up=30, belly=False, smile=-.1); hair(C, 'bun', '1A171C'); gown(b, 'D8D4CC', 'A8A49C', '4E4840', hem=700, sock='B8B0B0'); cardigan(b, '9A3038', 50, 960, 1.4, pattern=CABLE('6A1E28'), sleeve='three'); return b
def rf171d():
    b, h, C = who('rf171d', 'M', 'brown', 0, up=30, brow='2A1E1A', smile=.3, wide=1.03); hair(C, 'side', '3A2418'); t = gown(b, 'D8C49E', '9A3A40', '7A3A34', sock='D0B890'); plaster(b); return b


def rf172a():
    b, h, C = who('rf172a', 'W', 'brown', 2, up=26, brow='7A3A20', smile=0.); hair(C, 'bob', 'A8481E', 1.05, low=62); surgeon_cap(C, '46444E', '5AA8A0'); scrubset(b, '46444E', '5AA8A0', shoe=('loafer', INK)); return b
def rf172b():
    b, h, C = who('rf172b', 'M', 'fair', 5, up=26, brow='9A7A4A', smile=.3, age=.3); hair(C, 'crop', 'C8A46A', 1.05); surgeon_cap(C, '5E3E80', '7ABAB0'); t = scrubset(b, '5E3E80', '7ABAB0', cargo=False, shoe=('loafer', '4A3268')); return b
def rf172c():
    b, h, C = who('rf172c', 'Wh', 'brown', 0, up=26, belly=False, smile=.2); hair(C, 'bun', '1E1614', 1.05); surgeon_cap(C, '2E8490'); earrings(C, 'C9C7CC', r=7); inner(b, '2E8490', 'vee'); t = Top(b, 'Warm-up jacket', '2E7C8C', hem=880, ease=1.4, inner=9, neck='deep', sleeve='long', cuff='rib', open=40, tuck=False, trim='B85A34', pattern=lambda c, P, b: lay(c, lin('B85A34'), 1.*(np.abs(np.abs(P[0])-54) < 9)*(P[1] > b.centre(P[2])))); t.make(); t.pocket(118, 1000, (48, 48), False); cargos(b, '2E7888', cuffed=False, hem=66); watch(b); shoes(b, 'loafer', '4A4850'); return b
def rf172d():
    b, h, C = who('rf172d', 'M', 'fair', 5, up=26, brow='B8B4B0', smile=.3, age=.8); hair(C, 'crop', 'D0CCC8', 1.05); surgeon_cap(C, '34508A', 'D8703A'); t = scrubset(b, '34508A', 'D8703A', cargo=False, shoe=('loafer', '34508A', 'D8703A')); camera(b, t, '34323A', 1290); return b


def rf173a():
    b, h, C = who('rf173a', 'W', 'dark', 2, up=34, smile=0.); hair(C, 'curls', '1A1210', side=16, top=26, nape=12); t = scrubset(b, 'D0D0D8', '3A5AA8', shoe=('sneaker', '6A7AA0', CREAM)); sling(b, t, INK, (60, 30, 58), -1, 930, strap=INK); return b
def rf173b():
    b, h, C = who('rf173b', 'Mt', 'dark', 5, up=28, brow='2A2422', smile=.3, age=.3); hair(C, 'short curls', '2E2624', top=12, side=8); t = scrubset(b, '6AB0B4', '3A6A7A', legs='2E6A70', pattern=lambda c, P, b: lay(c, lin('3E7A88'), 1.*(b.flat(P[2]) > 1405)), shoe=('sneaker', '6A8A90', CREAM)); card(b, t); watch(b); return b
def rf173c():
    b, h, C = who('rf173c', 'W', 'pale', 1, up=34, brow='3A2620', smile=-.1); hair(C, 'pixie', '4A2A1E', top=28, side=8, nape=5); t = shirt(b, '46464E', 'short', tuck=False, hem=890, buttons=None, collar='stand', pattern=lambda c, P, b: lay(c, lin('7AB0A8'), 1.*(np.abs(P[0]-52) < 2.4)*(P[1] > b.centre(P[2])))); cargos(b, '46464E'); shoes(b, 'sneaker', '5A7080', CREAM); return b
def rf173d():
    b, h, C = who('rf173d', 'Mt', 'fair', 4, up=26, smile=.5, age=.3, brow='4A3A30'); hair(C, 'braid', '4A3830', low=190); t = scrubset(b, '3A8058', 'E0D8C0', shoe=('sneaker', 'D8D4C0', CREAM, )); card(b, t); from cast.a118_126 import belt_over; belt_over(b, t, 'E4DCC4', INK, 1060, 22); return b


def rf174a():
    b, h, C = who('rf174a', 'Wo', 'dark', 5, up=32, brow='A8884A', smile=.2, age=.2, lipstick='8A3A34'); hair(C, 'bob', 'D8B87A', low=48); earrings(C); inner(b, 'D8D4D8', 'shirt', 'shirt'); k = cardigan(b, 'C8902E', 44, 830, 1.2); plate(b, k, 104, 1330, 'EEEAE4', (24, 15), metal=0.); slacks(b, '66626C', belt=INK); watch(b, 'C9C7CC'); shoes(b, 'loafer', '3A2A2A', gloss=.6); return b
def rf174b():
    b, h, C = who('rf174b', 'Mt', 'tan', 0, up=28, smile=.3, age=.3); hair(C, 'side', '26201F', side=5); t = shirt(b, 'ECEAEE', 'short'); necktie(b, t, '2A6A70'); card(b, t); slacks(b, '2E4A54', belt=INK, buckle='C9C7CC', fit=1.1); watch(b, 'C9C7CC'); shoes(b, 'low', '26242A', gloss=.7); return b
def rf174c():
    b, h, C = who('rf174c', 'W', 'fair', 1, up=32, brow='7A2E1E', smile=.1, lipstick='A8433E'); hair(C, 'curly', '8E3222', low=60); t = womans(b, '7A2A5A', 'B8D0B0', open=46, hem=970, sleeve_=None) if False else None; inner(b, 'B8D0B0', 'shirt', 'shirt'); t = jacket(b, '7A2A5A', open=46, under=None, collar='lapel', hem=980, zip=None, pockets=('hip',), sleeve='rolled', cuff='roll', fit=.9); plate(b, t, 104, 1330, 'EEEAE4', (24, 15), metal=0.); slacks(b, '46444E', belt=INK, fit=.9); watch(b, 'C9C7CC'); shoes(b, 'loafer', '2A2024', gloss=.6); return b
def rf174d():
    b, h, C = who('rf174d', 'Mh', 'fair', 1, up=34, brow='8E4A22', smile=.6); hair(C, 'bob', 'C0602A', low=66); v = slipover(b, '2A4A34', 'E8E0D4', 'short', buttons='D88A3A', hem=960, pattern=piping('D88A3A', 8, (1300, 960), 4)); card(b, v); slacks(b, '3E3634', belt=None, fit=1.2); shoes(b, 'low', '2E2022', gloss=.7); return b


def rf175a():
    b, h, C = who('rf175a', 'W', 'tan', 0, up=30, smile=.1, lipstick='A8433E'); hair(C, 'braid', '4A2A20', low=240); earrings(C); inner(b, 'E8D8BC', 'crew'); k = cardigan(b, '7A2830', 46, 860, 1.5, pattern=CABLE('5A1A22')); plate(b, k, 104, 1330, 'EEEAE4', (24, 15), metal=0.); slacks(b, '9A7C62', belt=None, fit=1.3); tote(b, k, 'E8D8B8', 1, (80, 26, 92), 700); shoes(b, 'sneaker', 'C8B8A8', CREAM); return b
def rf175b():
    b, h, C = who('rf175b', 'Mt', 'fair', 0, up=34, brow='A8743A', smile=.8); hair(C, 'curls', 'D09A52', side=10, top=24, nape=8); inner(b, 'D8BC8E', 'crew'); k = cardigan(b, 'A8342C', 48, 910, 1.5, buttons='5A2A1E', pattern=CABLE('7A221E')); plate(b, k, 104, 1330, 'EEEAE4', (24, 15), metal=0.); slacks(b, '3E3A42', belt=None, fit=1.2); shoes(b, 'low', '7A4224'); return b
def rf175c():
    b, h, C = who('rf175c', 'W', 'dark', 0, up=34, smile=0., lipstick='8A3A34'); hair(C, 'bun', '1A171C'); earrings(C); t = jacket(b, '2E6470', open=0, under=None, collar='stand', cuff='rib', sleeve='three', hem=990); scarf(b, t, 'D8604A', stripes('E8A08A', 16, .4), 1, 230, 1.1); plate(b, t, 104, 1310, 'EEEAE4', (24, 15), metal=0.); joggers(b, '46404A'); shoes(b, 'sneaker', 'B0A898', CREAM); return b
def rf175d():
    b, h, C = who('rf175d', 'M', 'dark', 5, up=32, brow='6A6664', smile=.2, age=.8); hair(C, 'short curls', '7A7678', top=18, side=12); inner(b, 'E0C8B0', 'crew', pattern=CABLE('B89A80')); t = jacket(b, '3E5438', open=44, under=None, collar='stand', cuff='rib', hem=950, zip=None, pockets=('slit',)); sling(b, t, '9A4A28', (84, 34, 66), -1, 930, strap='9A4A28'); plate(b, t, 104, 1330, 'EEEAE4', (18, 24), metal=0.); slacks(b, '46424A', belt=None, fit=1.3); shoes(b, 'low', '7A4426'); return b


def rf176a():
    b, h, C = who('rf176a', 'W', 'dark', 2, up=28, smile=0., lipstick='7A342E'); hair(C, 'bun', '1A1210', 1.05); surgeon_cap(C, '46586A', pattern=lambda c, th, ph: lay(c, lin('D8A83A'), 1.*(np.hypot((ph*4+.5*(np.floor(th*5) % 2)) % 1-.5, (th*5) % 1-.5) < .26))); earrings(C); t = scrubset(b, '4E6A90', shoe=('loafer', '4A5268')); stethoscope(b, t, 'D8A02E'); return b
def rf176b():
    b, h, C = who('rf176b', 'Mh', 'fair', 3, up=30, smile=.7, brow='2A2422'); hair(C, 'fade', '2A2426'); tee(b, '2E4EC0', 'vee', 'short', 1.1, hem=930); v = Top(b, 'Fleece waistcoat', 'A8A4AC', hem=940, ease=1.3, inner=14, neck='shirt', sleeve=None, tuck=False, pattern=tweed('8A868E')); v.make(arms=False); v.collar('stand'); v.zip(1470); v.pocket(118, 1060, (12, 50), False); stethoscope(b, v, '3A3E4A'); cargos(b, '2E4EC0', cuffed=False, hem=66); watch(b); shoes(b, 'loafer', '26242A'); return b
def rf176c():
    b, h, C = who('rf176c', 'W', 'fair', 1, up=28, smile=.5, brow='6A3A24', wide=1.02); hair(C, 'curly', '8A4A28', 1.05, low=40); surgeon_cap(C, '55447A'); t = scrubset(b, '55447A', shoe=('loafer', INK)); stethoscope(b, t, '3A3A46'); return b
def rf176d():
    b, h, C = who('rf176d', 'M', 'tan', 5, up=30, smile=0., age=.6, brow='4A4644'); hair(C, 'bun', '4E4A4E'); t = scrubset(b, '6E2A54', '9AC8A8', cargo=False, shoe=('low', INK)); stethoscope(b, t, '6AA08A'); return b


def rf177a():
    b, h, C = who('rf177a', 'Wt', 'pale', 1, up=8, brow='5A3A2A', smile=-.1); hair(C, 'buzz', '8A5A42', top=2, side=2, nape=2); polo(b, '1E5A5E', fit=.6, tuck=True, trim='1E5A5E', armband=armbands(b, (.5,), 6, 'E0705A', None)); p = joggers(b, '46424C', belt=INK); p.belt_on(INK, 'C9C7CC', 22, 2.) if False else None; hip_bag(b, p, 165, 'EEEAE4', 'E0705A', 'E0705A', (26, 20, 26), 20); hip_bag(b, p, -165, 'EEEAE4', 'E0705A', 'E0705A', (26, 20, 26), 20); drawstring(b, p); shoes(b, 'sneaker', 'E0DCD8', CREAM, stripe='4A9A94'); return b
def rf177b():
    b, h, C = who('rf177b', 'Mh', 'brown', 5, up=32, smile=.6, age=.7, brow='6A6664'); hair(C, 'short curls', '6A6668', top=18, side=12); polo(b, '6A2E54', fit=1.1, trim='6A2E54', armband=armbands(b, (.52,), 5, 'C8C8D8', None)); p = joggers(b, '46444E', pattern=lambda c, P, b: lay(c, lin('8AC8BC'), 1.*(P[0] > 0)*((np.abs(b.flat(P[2])-540) < 9) | (np.abs(b.flat(P[2])-380) < 9)))); drawstring(b, p); shoes(b, 'sneaker', '3A4A54', CREAM, stripe='5AA8A0'); return b
def rf177c():
    b, h, C = who('rf177c', 'W', 'fair', 1, up=32, brow='6A3A24', smile=.4, lipstick='A8504A'); hair(C, 'bob', '8A4424', low=72); polo(b, '2E4A68', fit=.6, tuck=False, hem=980, trim='2E4A68', pattern=piping('D8703A', 60, (1500, 1380), 3)); p = joggers(b, '3E4050'); tied(b, p, 'D8703A') if False else keys(b, p, -120, 'D8703A'); shoes(b, 'sneaker', 'C8CCD0', CREAM, stripe='E0A08A'); return b
def rf177d():
    b, h, C = who('rf177d', 'M', 'fair', 0, up=34, brow='2A2020', smile=.7); hair(C, 'curls', '2A2022', side=8, top=26, nape=6); t = knit(b, '5E2848', neck='crew', collar='stand', fit=1.1, hem=960, pattern=piping('B89AA8', 70, (1500, 1400), 2.4)); t.zip(1555, 1400); slacks(b, '3E3640', belt=None, fit=1.1); shoes(b, 'sneaker', '5E7A60', CREAM, stripe=CREAM); return b
