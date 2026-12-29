"""Shops, the shelter, and people who use wheelchairs, scooters and crutches (the game itself draws those)."""
from dress import *
from extras import bedroll, buttons2, card, epaulettes, kerchief, keys, scarf, tote
from tops import beanie, brimmed
GOLD, CREAM, INK, BLACK, SILVER_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC'


def shopvest(b, col, shirt_, trim=None, hem=950, buttons=None, sleeve='short', **k):
    """A shop's waistcoat, roomy and with patch pockets."""
    v = slipover(b, col, shirt_, sleeve, hem=hem, buttons=buttons, pattern=mix(k.pop('pattern', None), piping(trim, 4, (1500, hem), 4) if trim else None, bands((hem+8,), 5, trim, None) if trim else None), **k); v.pocket(104, 1080, (44, 46), False); return v
def rf207a():
    b, h, C = who('rf207a', 'W', 'dark', 2, up=34, smile=.3); hair(C, 'curls', '1E1614', side=5, top=20, nape=4); earrings(C, r=6); v = vested(b, '4E342C', '7A9AD8', None, 'short', legs='4E342C', shoe=('low', INK), hem=930); plate(b, v, 92, 1340, 'EEEAE4', (24, 13), metal=0.); return b
def rf207b():
    b, h, C = who('rf207b', 'Mh', 'pale', 1, up=5, smile=.6, brow='8A7A6A'); hair(C, 'buzz', '9A8A7A', top=1.4, side=1.4, nape=1.4); v = shopvest(b, '3E3A44', '1E9A9A', '2AA8A8', buttons=SILVER_); v.pocket(96, 1350, (38, 38)); card(b, v, 96, 1370); slacks(b, '463E46', belt=None, fit=1.2); shoes(b, 'low', BLACK); return b
def rf207c():
    b, h, C = who('rf207c', 'W', 'fair', 1, up=36, smile=0., brow='6A2E1A', lipstick='A8433E'); hair(C, 'curly', '9A421E', low=50); t = shirt(b, '2E5570', 'short', buttons=GOLD); kerchief(b, t, 'C8442A', size=1.); plate(b, t, 96, 1370, 'EEEAE4', (26, 12), metal=0.); slacks(b, '3E3E48', belt='7A4228', buckle=GOLD); shoes(b, 'low', '4A2E24'); return b
def rf207d():
    b, h, C = who('rf207d', 'Mh', 'dark', 0, up=24, smile=.4, age=.3); hair(C, 'braid', '1E1614', low=20); t = polo(b, '6A2446', tuck=True, pattern=mix(side_panels('8AC8A8', 70, 110), lambda c, P, b: lay(c, lin('8AC8A8'), 1.*(b.flat(P[2]) > 1470)))); plate(b, t, 96, 1370, 'EEEAE4', (26, 12), metal=0.); slacks(b, '3E3A42', belt=INK, buckle=SILVER_, fit=1.2); shoes(b, 'low', BLACK); return b


def rf208a():
    b, h, C = who('rf208a', 'W', 'brown', 2, up=30, smile=.1); hair(C, 'curls', '1E1614', side=6, top=16, nape=5); earrings(C, r=7); v = shopvest(b, 'E0A02E', '3E3468', '3E3468', hem=850, flare=14); card(b, v, 96, 1370); slacks(b, '4A4070', belt=None); shoes(b, 'sneaker', '55507A', CREAM, stripe=CREAM); return b
def rf208b():
    b, h, C = who('rf208b', 'Mh', 'brown', 5, up=32, smile=.6, age=.5, brow='4A4648'); hair(C, 'side', '5A565C', top=22, side=12); inner(b, 'EEEAE4', 'crew'); t = shirt(b, '3E5E8A', 'short', tuck=False, hem=880, buttons=INK, pattern=mix(piping('C86A3A', 4, (1500, 880), 3), bands((890,), 4, 'C86A3A', None)), armband=armbands(b, (.6,), 5, 'C86A3A', None)); t.pocket(112, 1040, (48, 48), False); card(b, t, 96, 1360); slacks(b, INK, belt=None, fit=1.2); shoes(b, 'low', BLACK); return b
def rf208c():
    b, h, C = who('rf208c', 'W', 'tan', 0, up=36, smile=.5, lipstick='A8504A'); hair(C, 'braid', '5A3626', low=230); v = shopvest(b, '55602E', 'E8945A', 'D89A5A', hem=830, flare=18, buttons='D89A5A'); card(b, v, 96, 1360); bow_back(b, v, '55602E', 1060); slacks(b, '4A4650', belt=None); shoes(b, 'low', '3A2C2A'); return b
def rf208d():
    b, h, C = who('rf208d', 'Mh', 'brown', 0, up=30, smile=.3); hair(C, 'side', '2A1C18', side=6); knit(b, '3E2E2C', collar='stand', fit=1.2); v = Top(b, 'Shop waistcoat', '6A9AD8', hem=900, ease=1.3, inner=14, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.buttons([1420, 1300, 1180, 1060], CREAM, r=8); v.pocket(110, 1050, (50, 50), False); card(b, v, 98, 1360); slacks(b, '463430', belt=None, fit=1.2); shoes(b, 'low', '2E2422'); return b


def rf209a():
    b, h, C = who('rf209a', 'Wh', 'dark', 2, up=36, smile=-.1); hair(C, 'pixie', '1E1614', top=28, side=5); earrings(C, r=6); tee(b, '4E4A58', fit=1.); v = utility(b, '7A2434', 0 or 8, 'E8D8A0', (1330, 1130)); p = cargos(b, '55525E'); hip_bag(b, p, -160, '6A4A30', 'D8B87C', 'D8B87C', (30, 22, 40), 26); shoes(b, 'boot', '4A3630'); return b
def rf209b():
    b, h, C = who('rf209b', 'Mt', 'dark', 0, up=4, smile=.7); hair(C, 'buzz', '1E1614', top=1.2, side=1.2, nape=1.2); shirt(b, 'D8C4B4', 'short'); v = utility(b, '2A5468', 8, None); v.collar('stand') if hasattr(v, 'collar') else None; cargos(b, '4A4650', cuffed=False, hem=66); watch(b, INK, '6AB8A8'); shoes(b, 'boot', '3E3230'); return b
def rf209c():
    b, h, C = who('rf209c', 'Wh', 'fair', 0, up=34, belly=False, smile=0.); hair(C, 'curly', '3A2622', low=44); shirt(b, '9A9490', 'short', glove=INK); utility(b, '34407A', 8, 'D0CED8', (1330, 1130)); cargos(b, '4A4644'); shoes(b, 'boot', '46362E'); return b
def rf209d():
    b, h, C = who('rf209d', 'M', 'tan', 5, up=26, smile=.4, age=.4, brow='4A4648'); hair(C, 'crop', '6A686C'); shirt(b, '7A2A44', 'short', pattern=quilted('5A1A30', 40)); utility(b, '8A9468', 26, None); p = slacks(b, '4E4A56', belt='3A2C28', fit=1.1, pattern=knees('2E2C36')); watch(b, SILVER_); shoes(b, 'boot', '5A4030'); return b


def rf210a():
    b, h, C = who('rf210a', 'W', 'tan', 0, up=30, smile=.1, lipstick='A8433E'); hair(C, 'wavy', '2E1E1C', 1.05, low=140); brimmed(C, 'C8923E', '6A4424', 66, 62, 14, 12, name='Ranger hat'); t = shirt(b, 'DCC494', 'short', pattern=lambda c, P, b: lay(c, lin('34406E'), 1.*(b.flat(P[2]) > 1468))); necktie(b, t, '34406E'); t.pocket(98, 1345, (42, 44)); radio(b, t, 112, 1420); p = slacks(b, '34406E', belt=INK, buckle=GOLD); hip_bag(b, p, 165, '26262C', '4A4A52', '4A4A52', (20, 16, 40), 26); shoes(b, 'boot', BLACK); return b
def rf210b():
    b, h, C = who('rf210b', 'Mh', 'brown', 0, up=30, smile=.5); hair(C, 'back', '1E181A', top=22); t = jacket(b, '6E6A78', open=0, under=None, cuff='rib', hem=960, pockets=('slit',), armband=sleeve_line('E0A93A')); badge(b, t, 100, 1390, GOLD, 1., 'shield'); radio(b, t, -112, 1390); slacks(b, '3E3A44', belt=None, fit=1.2); shoes(b, 'low', BLACK); return b
def rf210c():
    b, h, C = who('rf210c', 'Wo', 'pale', 5, up=32, smile=-.1, age=.4, brow='8A4A2A'); hair(C, 'bob', 'A8502A', low=70); t = shirt(b, '2E5068', 'short', pattern=piping('C86A3A', 74, (1470, 1440), 3), armband=armbands(b, (.6,), 6, 'C86A3A', None)); t.pocket(98, 1345, (42, 44)); badge(b, t, 98, 1400, GOLD, .9, 'shield'); radio(b, t, 116, 1430); p = shorts(b, '343A5E', hem=560, shoe=110, belt=INK, pattern=sidestripe('C86A3A', 10)); hip_bag(b, p, -160, '26262C', '4A4A52', '4A4A52', (26, 18, 36), 26); socks(b, INK, 170); shoes(b, 'sneaker', '34323A', '26242A'); return b
def rf210d():
    b, h, C = who('rf210d', 'Mh', 'tan', 0, up=32, smile=.4, brow='8A6A3A'); hair(C, 'curls', 'B89A6A', side=6, top=18, nape=5); v = slipover(b, '7A1E34', 'B0B4D8', 'short', tie='3A3A5E', hem=965, pattern=bands((985,), 10, '3A3A5E', '8A8AB0')); badge(b, v, 98, 1360, SILVER_, 1., 'shield'); p = slacks(b, '3A3842', belt=None, fit=1.2); hip_bag(b, p, -160, '26262C', '4A4A52', '4A4A52', (22, 18, 42), 26); shoes(b, 'low', BLACK); return b


def tickets(b, p, x=-140, col='E0D0A8'): keys(b, p, x); rag(b, p, x-14, col, 905)
def rf211a():
    b, h, C = who('rf211a', 'W', 'fair', 0, up=38, smile=0., lipstick='B02A34'); hair(C, 'curls', '1E181A', side=8, top=32, nape=5); earrings(C, r=7); v = vested(b, '4A2242', '8A9A72', None, 'rolled', legs='5E2444', shoe=('loafer', '4A2E28')); tickets(b, b.trousers, -118); watch(b, '7A2434', '7A2434'); return b
def rf211b():
    b, h, C = who('rf211b', 'M', 'dark', 1, up=30, smile=.2, brow='5A2418'); hair(C, 'dreads', '7A2E1C', low=20); vested(b, '55602E', 'E8C8A8', None, 'rolled', shoe=('low', '3A2824')); tickets(b, b.trousers); return b
def rf211c():
    b, h, C = who('rf211c', 'Wo', 'fair', 5, up=34, smile=.6, age=.5, brow='6A5A54'); hair(C, 'braid', '7A6660', low=230); v = vested(b, '7A1E38', CREAM, None, 'rolled', legs='55525E', shoe=('low', '5A3A30'), hem=930, pattern=lambda c, P, b: (lay(c, lin('E0B83A'), 1.*(np.abs(np.abs(P[0])-70) < 9)*(b.flat(P[2]) > 1180)*(P[1] > b.centre(P[2]))), lay(c, lin('4A3A1E'), 1.*(np.abs(np.abs(P[0])-74) < 5)*(b.flat(P[2]) > 1180)*(np.sin(P[2]*.6) > .6)*(P[1] > b.centre(P[2])))) and None); tickets(b, b.trousers, 140); return b
def rf211d():
    b, h, C = who('rf211d', 'Mh', 'brown', 0, up=30, smile=.3); hair(C, 'side', '3A221A', side=6); slipover(b, '1E4A48', CREAM, 'rolled', hem=965, pattern=mix(CABLE('12322F'), bands((985,), 8, 'B8644A', None))); p = slacks(b, '3A363E', belt=None, fit=1.2); rag(b, p, -150, 'E0603A', 905); shoes(b, 'low', BLACK, gloss=.6); return b


def rf212a():
    b, h, C = who('rf212a', 'Mo', 'dark', 6, up=30, smile=-.1, age=.7, brow='6A6664'); hair(C, 'curls', '7A787C', side=10, top=20, nape=8); inner(b, '9A8A7A', 'crew'); g = mends(('8A6A44', '6A5A3E'), 40, 6, 3); t = coat(b, '4E5A3C', 760, 40, None, 'hood', fit=1.4, flare=24, pattern=g, cuff='band'); scarf(b, t, 'A85A2E', stripes('7A3E1E', 14, .3), 1, 300, 1.1); backpack(b, t, 'A88452', (104, 66, 120), 1300, strap='6A4428'); bedroll(b, t, 'A85A34', 1130); cargos(b, '4A4652', pattern=mends(('8A6A44',), 34, 4, 8)); shoes(b, 'boot', '5A4030'); return b
def rf212b():
    b, h, C = who('rf212b', 'M', 'brown', 0, up=28, beard='full', smile=.1); hair(C, 'bun', '1E181A'); inner(b, 'B0502A', 'crew'); t = jacket(b, '3E5260', open=44, under=None, collar='hood', ccol='B0502A', hem=955, zip=None, pockets=('hip', 'chest')); sling(b, t, '6A6A3E', (76, 36, 54), 1, 910, strap='9A5228'); slacks(b, '45414A', belt=None, fit=1.2); shoes(b, 'boot', '6A4A34'); return b
def rf212c():
    b, h, C = who('rf212c', 'W', 'fair', 1, up=36, smile=0., brow='6A2E1A'); hair(C, 'curly', '94401E', low=48); shirt(b, CREAM, sleeve=None, tuck=False, hem=890, buttons=None) if 0 else inner(b, CREAM, 'shirt', 'shirt'); t = Top(b, 'Jumper', '3E5238', hem=950, ease=1.5, inner=6, neck='shirt', sleeve='long', cuff='rib', tuck=False); t.make(); tote(b, t, 'DCD0B4', 1, (100, 30, 100), 940); slacks(b, '4A464E', belt=None, fit=1.5, hem=100, roll=36, ankles=False); shoes(b, 'sneaker', 'D8CCB4', CREAM); return b
def rf212d():
    b, h, C = who('rf212d', 'M', 'fair', 1, up=30, smile=0., brow='6A4028'); hair(C, 'crop', '7A4A2A'); inner(b, '3E3E5E', 'crew', hem=930); t = jacket(b, 'C8922E', open=44, under=None, collar='hood', hem=930, zip=None, pockets=('slit',)); backpack(b, t, '3E4070', (112, 72, 160), 1260); cargos(b, '55504E', cuffed=False, hem=66, pattern=dirt('8A7A6A', .2, .05)); shoes(b, 'boot', '6A4A34'); return b


def rf213a():
    b, h, C = who('rf213a', 'Wo', 'fair', 5, up=36, smile=.5, age=.6, brow='6A6260'); hair(C, 'curls', '7A7270', side=14, top=22, nape=10); v = slipover(b, 'D0982E', '6A6470', 'rolled', hem=940); p = slacks(b, '6A6470', belt=None); apron(b, v, CREAM, 500, p=p); bow_back(b, v, CREAM); shoes(b, 'low', '5A3A2E'); return b
def rf213b():
    b, h, C = who('rf213b', 'Mt', 'fair', 0, up=28, smile=.4, brow='1E181A'); hair(C, 'side', '1E1A1C', side=5); tee(b, 'F0ECE4', fit=.8, tuck=True); v = Top(b, 'Volunteer waistcoat', '6A9AD8', hem=985, ease=1., inner=12, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.collar('stand'); v.zip(1460); v.pocket(96, 1330, (40, 42)); p = slacks(b, '463230', belt=INK, buckle=SILVER_); [hip_bag(b, p, x, '3A2A28', '6A4A3A', '6A4A3A', (32, 22, 34), 24) for x in (-155, 155)]; shoes(b, 'boot', BLACK); return b
def rf213c():
    b, h, C = who('rf213c', 'Wh', 'fair', 0, up=36, belly=False, smile=.6); hair(C, 'curly', '3A2622', 1.05, low=70); beanie(C, '8A2434'); shirt(b, 'A89A94', 'rolled'); v = Top(b, 'Volunteer waistcoat', '8A2434', hem=930, ease=1.3, inner=13, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.collar('shirt'); v.zip(1440); v.pocket(112, 1050, (48, 46)); slacks(b, '45414A', belt=None, fit=1.2); shoes(b, 'low', '4A3630'); return b
def rf213d():
    b, h, C = who('rf213d', 'Mh', 'pale', 1, up=34, smile=.8, brow='8A3A1E'); hair(C, 'curls', 'A8451E', side=4, top=20, nape=4); tee(b, 'B8B4BC', fit=1.); v = Top(b, 'Volunteer waistcoat', '2E52B0', hem=930, ease=1.3, inner=13, neck='shirt', sleeve=None, tuck=False, pattern=bands((1330, 1140), 17, 'D0CED8', None)); v.make(arms=False); v.collar('stand'); v.zip(1450); v.pocket(112, 1040, (48, 44)); radio(b, v, 104, 1390); slacks(b, '3E3A44', belt=None, fit=1.2); shoes(b, 'low', BLACK); return b


def rf214a():
    b, h, C = who('rf214a', 'W', 'brown', 1, up=36, smile=0., brow='8A6A3A'); hair(C, 'curls', 'D0A458', side=14, top=26, nape=12); earrings(C, r=6); inner(b, '3E3A44', 'crew'); jacket(b, '6A2E52', open=42, under=None, collar='stand', cuff='rib', hem=970, zip=None, pockets=('slit',), pattern=lambda c, P, b: lay(c, lin('8A9A7A'), 1.*(b.flat(P[2]) > 1390)), armband=armbands(b, (.3,), 30, '8A9A7A', None)); cargos(b, '46424E', belt=INK); shoes(b, 'sneaker', 'E4DED4', CREAM, stripe='8A7A8A'); return b
def rf214b():
    b, h, C = who('rf214b', 'M', 'dark', 0, up=32, smile=.4); hair(C, 'short curls', '1E1614', top=20, side=6); inner(b, CREAM, 'crew'); jacket(b, '34386A', open=46, under=None, collar='stand', cuff='rib', hem=965, zip=None, pockets=('slit',), pattern=lambda c, P, b: lay(c, lin('E0982E'), 1.*(b.flat(P[2]) > 1430)*(np.abs(P[0]) > 86)), armband=armbands(b, (.18,), 34, 'E0982E', None)); slacks(b, '46424C', belt=None); shoes(b, 'sneaker', '34406E', CREAM, stripe='E0982E'); return b
def rf214c():
    b, h, C = who('rf214c', 'Wo', 'tan', 5, up=36, smile=.2, age=.3, brow='6A3A24'); hair(C, 'curly', '9A5230', low=48); t = hoodie(b, '4A464E', sleeve=None, zip=True, lining='E0A02E', hem=960); joggers(b, '46424C'); watch(b); shoes(b, 'sneaker', 'D8982E', CREAM, stripe=INK); return b
def rf214d():
    b, h, C = who('rf214d', 'M', 'fair', 0, up=36, smile=.8, brow='4A2C20'); hair(C, 'front', '4E2E22', top=28, side=6); hoodie(b, '8A2232', zip=True, lining='C8C4CC'); joggers(b, '3E3A42'); shoes(b, 'sneaker', 'C8C4C0', CREAM, stripe='8A2232'); return b


def rf215a():
    b, h, C = who('rf215a', 'Wh', 'brown', 0, up=38, belly=False, smile=0.); hair(C, 'curls', '1E181A', side=26, top=28, nape=28); inner(b, '7A8A5E', 'crew'); jacket(b, '5E2444', open=48, under=None, hem=950, zip=None, pockets=('hip',)); slacks(b, '34385E', belt=None, fit=1.2); shoes(b, 'sneaker', 'E0DCD4', CREAM, stripe='8A8A9A'); return b
def rf215b():
    b, h, C = who('rf215b', 'Mt', 'dark', 5, up=28, smile=.6, age=.5, brow='4A4648'); hair(C, 'bun', '3A383E'); polo(b, 'D8901E', fit=1.); slacks(b, '34385E', belt=None); watch(b); shoes(b, 'sneaker', 'E0DCD4', CREAM, stripe='4A5A9A'); return b
def rf215c():
    b, h, C = who('rf215c', 'Wh', 'brown', 1, up=36, belly=False, smile=.1, brow='6A2E1A', lipstick='8A3A34'); hair(C, 'curly', '9A4220', low=50); inner(b, CREAM, 'shirt', 'shirt'); cardigan(b, 'D0902A', 48, 930, 1.4, sleeve='three', pattern=CABLE('A8701E')); slacks(b, '4A4650', belt=None, fit=1.2); shoes(b, 'low', '8A4A2A'); return b
def rf215d():
    b, h, C = who('rf215d', 'M', 'pale', 1, up=30, smile=.8, brow='8A3E22'); hair(C, 'dreads', '94401E', low=10); inner(b, 'F0ECE4', 'crew'); jacket(b, '2A5038', open=16, under=None, collar='stand', cuff='rib', hem=965, zip=None, pockets=('slit',)); slacks(b, '45414A', belt=None); shoes(b, 'sneaker', 'E4DED0', CREAM, stripe='4A7A54'); return b


def rf216a():
    b, h, C = who('rf216a', 'W', 'fair', 0, up=32, smile=0.); hair(C, 'braid', '5A3024', low=230); inner(b, '7AC0A8', 'crew'); hoodie(b, '55304E', open=30, sleeve='rolled', cuff_=None) if 0 else hoodie(b, '55304E', zip=True); joggers(b, '46424C'); shoes(b, 'sneaker', 'B8D8C4', CREAM, stripe='5AA88A'); return b
def rf216b():
    b, h, C = who('rf216b', 'Mh', 'fair', 5, up=34, smile=.6, age=.9, brow='4A4448'); hair(C, 'curls', '5E585C', side=18, top=18, nape=14); inner(b, 'C8642E', 'shirt', 'shirt'); cardigan(b, '6A6A34', 46, 930, 1.5, buttons='5A3A24', pattern=CABLE('4A4A20')); slacks(b, '3E3A44', belt=None, fit=1.2); shoes(b, 'low', '5A3226'); return b
def rf216c():
    b, h, C = who('rf216c', 'Wt', 'dark', 2, up=6, smile=-.1); hair(C, 'buzz', '2A1E1A', top=1.6, side=1.6, nape=1.6); earrings(C, r=7); tee(b, 'D8902E', fit=1., hem=1000); p = cargos(b, '4A3A6E', blouse=True); drawstring(b, p); shoes(b, 'sneaker', '6A6470', INK); return b
def rf216d():
    b, h, C = who('rf216d', 'Mt', 'fair', 1, up=36, smile=.7, brow='A8803E'); hair(C, 'curls', 'C89A5E', side=10, top=26, nape=8); inner(b, 'B8B4B8', 'crew'); hoodie(b, '2E46B0', open=44, hem=950); p = joggers(b, '4A464E'); drawstring(b, p); shoes(b, 'sneaker', '3A56B0', CREAM, stripe=CREAM); return b
