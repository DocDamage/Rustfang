"""Maple producers, ferry passengers, campus guides, pizza makers, traders, Broadway, subway musicians, hot dogs, photographers, rooftops."""
from dress import *
from extras import bandana, buttons2, camera, card, flat_cap, headscarf, instrument, on, scarf, straps, tote
from tops import baseball, beanie, helmet, sun_visor
from prints import sequins, fringe
from cast.a227_236 import tie_apron
from cast.a237_246 import harmonica, drum
from cast.a247_256 import mix2
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))
def plaid(a, dark, wide=48): return dict(pattern=checks(dark, wide, .6))


def rf297a():
    b, h, C = who('rf297a', 'Wt', 'brown', 0, up=36, smile=.6); hair(C, 'updo', '6A2E20'); earrings(C, r=6); t = shirt(b, 'C04A2A', 'rolled', pattern=buffalo('34262A', 50)); t.pocket(98, 1345, (44, 46)); p = cargos(b, 'B8925A'); toolbelt(b, p, 'B07A3A'); shoes(b, 'boot', '6A3E2A'); return b
def rf297b():
    b, h, C = who('rf297b', 'Mh', 'dark', 5, up=28, smile=.5, brow='8A7A54'); hair(C, 'short curls', 'C8B07E', top=18, side=8); t = shirt(b, '2E4A9A', 'rolled', pattern=buffalo('26283E', 56)); dungarees(b, t, '8E8688', rags=knees('7A7276')); shoes(b, 'boot', '6A3E2A'); return b
def rf297c():
    b, h, C = who('rf297c', 'Wo', 'fair', 5, up=26, smile=0., age=1., brow='6A6668'); hair(C, 'bun', '7A787E', 1.05); beanie(C, '5A2450'); t = shirt(b, '7A7A4E', 'long', pattern=buffalo('5A2444', 56), under=CREAM, open=8); t.pocket(98, 1345, (44, 46)); jeans(b, '3A3C54'); shoes(b, 'boot', '6A4434'); return b
def rf297d():
    b, h, C = who('rf297d', 'M', 'brown', 1, up=32, smile=.6, brow='9A7A3E'); hair(C, 'curls', 'D0A858', side=6, top=26, nape=6); t = shirt(b, '3A4060', 'rolled', pattern=checks('D89A3A', 48, .6), under=WHITE_, open=8); p = jeans(b, '3E4C78', belt=None); apron(b, t, 'B07A34', 590, p=p); bow_back(b, t, 'A06A2C'); shoes(b, 'boot', '7A4A2E'); return b


def rf298a():
    b, h, C = who('rf298a', 'Wh', 'pale', 1, up=30, belly=False, smile=0., brow='6A2E20'); hair(C, 'bun', '8A3E26'); t = jacket(b, '34344A', open=0, under=None, collar='hood', hem=930, zip='C8683A'); scarf(b, t, 'E8D0A0', stripes('B84A2E', 40, .5, False)); slacks(b, '42404A', belt=None, fit=1.3); shoes(b, 'boot', '6A3E30'); return b
def rf298b():
    b, h, C = who('rf298b', 'M', 'tan', 0, up=24, smile=.5); hair(C, 'braid', '34221E', 1.05, low=220); helmet(C, '2E4AB0', 'bike', INK); jacket(b, '2E4EC0', open=0, under=None, collar='hood', hem=930, pattern=yoke('9A98A4', 1390)); slacks(b, '45434F', belt=None); shoes(b, 'boot', '6A6870', '8A8890'); return b
def rf298c():
    b, h, C = who('rf298c', 'Wo', 'fair', 5, up=36, smile=0., age=.7, brow='8A8684'); hair(C, 'curls', 'C8BCA8', side=14, top=26, nape=8); jacket(b, '8A8078', open=0, under=None, collar='hood', hem=890, zip='6A2434', pattern=piping('6A2434', 14, (1500, 890), 4)); slacks(b, '3E3C46', belt=None); shoes(b, 'boot', '5A4038'); return b
def rf298d():
    b, h, C = who('rf298d', 'M', 'tan', 0, up=22, smile=.2); hair(C, 'crop', '26201F', 1.05); flat_cap(C, 'D0B890'); jacket(b, '8E2428', open=0, under=None, collar='hood', cuff='band', hem=940, pattern=yoke('CDAE7E', 1390)); slacks(b, '2E3050', belt=None); shoes(b, 'boot', '6A3E2A'); return b


def guide(b, col, trim, legs, sleeve_trim=None, belt='6A4030', shoe='4A3228', ribbon=INK, kind='low'): t = polo(b, col, tuck=True, trim=trim, ccol=col, pattern=piping(trim, 80, (1500, 1385), 3), armband=armbands(b, (.58,), 7, trim, None)); card(b, t, 6, 1240, ribbon=ribbon); p = slacks(b, legs, belt=belt, buckle=GOLD, fit=1.1); shoes(b, kind, shoe); return t, p
def rf299a():
    b, h, C = who('rf299a', 'Wt', 'brown', 0, up=34, smile=.6); hair(C, 'braid', '5A3828', low=230); earrings(C, r=6); t, p = guide(b, '8E2A2A', 'E0C08A', 'BC9860'); hip_bag(b, p, 160, '6A3428', CREAM, CREAM, (28, 22, 48), 16); return b
def rf299b():
    b, h, C = who('rf299b', 'Mh', 'pale', 0, up=22, smile=.8); hair(C, 'braid', '1E1816', low=10); inner(b, '6A9AE0', 'shirt', 'shirt', hem=960); t = jacket(b, '4A2A24', open=54, under=None, collar='stand', hem=920, zip=None, button=CREAM, armband=sleeves('6A9AE0'), pattern=bands((940,), 6, CREAM, None)); card(b, t, 6, 1250, ribbon=INK); slacks(b, '96683E', belt=None, fit=1.25); shoes(b, 'sneaker', '34262A', CREAM); return b
def rf299c():
    b, h, C = who('rf299c', 'W', 'brown', 0, up=34, smile=.6); hair(C, 'curls', '4A2A22', side=10, top=26, nape=6); sun_visor(C, 'C85A2A'); earrings(C, r=8); guide(b, '2A4A60', 'C8623A', 'BC9860', kind='sneaker', shoe='34405A', ribbon='C8623A'); return b
def rf299d():
    b, h, C = who('rf299d', 'M', 'brown', 5, up=30, smile=.6, age=.8, brow='5A5658'); hair(C, 'curls', '5E5C60', side=8, top=20, nape=6); t, p = guide(b, '6A1E30', '8A3A4A', 'C8B696'); hip_bag(b, p, -155, INK, INK, INK, (18, 16, 46), 24); return b


FLOUR = lambda c, P, b: lay(c, lin('E8E4E0'), .75*ramp(noise(P, .035, 5)+.35*noise(P, .11, 9), .42, .75))
def rf300a():
    b, h, C = who('rf300a', 'Wo', 'pale', 5, up=36, smile=.4, age=.7, brow='5A5658'); hair(C, 'curls', '6A666A', side=16, top=26, nape=10); earrings(C, r=5); t = shirt(b, 'EADCC4', 'short'); p = slacks(b, '3E3E60', belt=None, fit=1.2); tie_apron(b, t, p, '3A3842', 560, '3A3842', pattern=FLOUR); shoes(b, 'low', BLACK); return b
def rf300b():
    b, h, C = who('rf300b', 'M', 'dark', 0, up=22, smile=.7, age=.4); hair(C, 'braid', '1E1816', low=40); t = shirt(b, 'EADFC8', 'short'); p = slacks(b, '463E42', belt=None); tie_apron(b, t, p, '3E3A40', 560, 'D8A02E'); rag(b, p, -150, 'E8DCC8', 940); shoes(b, 'low', BLACK); return b
def rf300c():
    b, h, C = who('rf300c', 'Wh', 'brown', 0, up=30, belly=True, smile=.6); hair(C, 'curls', '1E1816', 1.05, side=14, top=6, nape=10); bandana(C, '1E9A8E'); earrings(C, r=6); t = shirt(b, 'EADCC0', 'rolled'); p = slacks(b, '463E48', belt=None, fit=1.4); tie_apron(b, t, p, '3E3A44', 560, '3E3A44', edging='2A9A98'); shoes(b, 'low', BLACK); return b
def rf300d():
    b, h, C = who('rf300d', 'Mh', 'dark', 0, up=28, smile=.7); hair(C, 'short curls', '7A2E1E', top=20, side=8); t = shirt(b, 'EADCBC', 'short', armband=mix2(armbands(b, (.5,), 5, '1E5A32', None), armbands(b, (.6,), 5, '1E5A32', None))); p = slacks(b, '3A363C', belt=None, fit=1.2); apron(b, t, '3E3A42', 580, p=p); bow_back(b, t, '1E5A32'); shoes(b, 'low', BLACK); return b


def rf301a():
    b, h, C = who('rf301a', 'W', 'fair', 0, up=36, smile=.1, brow='26201F'); hair(C, 'curls', '34302F', side=14, top=26, nape=8); earrings(C, r=7); t = blazer(b, '3E3C46', WHITE_, 'bow:D8702A', open=0, button=None, hem=860); v = Top(b, 'Quilted waistcoat', '24483A', hem=940, ease=1.3, inner=17, neck='shirt', sleeve=None, tuck=False, open=30, pattern=quilted('163026', 54)); v.make(arms=False); v.collar('stand'); slacks(b, '3E3C46', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b
def rf301b():
    b, h, C = who('rf301b', 'Mh', 'fair', 0, up=28, smile=.4); hair(C, 'back', '26201F'); pin = stripes('5A628A', 22, .09); vested(b, '2E3252', 'EEE0D8', 'D8702A', 'rolled', legs='2E3252', pattern=pin); watch(b, 'C8C4CC'); return b
def rf301c():
    b, h, C = who('rf301c', 'Wh', 'tan', 1, up=36, belly=False, smile=.5, brow='A8803E'); hair(C, 'curls', 'D8B060', side=16, top=28, nape=10); earrings(C, r=7); suit(b, '463E46', 'D8A02E', None, open=30, button=GOLD, shoe=BLACK, armband=armbands(b, (1.92,), 9, 'D8A02E', None)); return b
def rf301d():
    b, h, C = who('rf301d', 'M', 'dark', 5, up=32, smile=.4, age=.4); hair(C, 'side', '34302F', side=6, top=24); t = shirt(b, 'A8D8B0', 'rolled'); necktie(b, t, '6A2A44', stripes('B8B0B8', 20, .2)); slacks(b, '3E3A42', belt=None, pattern=stripes('5A5660', 20, .1)); straps(b, t, '6A2A44', half=13); watch(b, GOLD); shoes(b, 'low', BLACK, gloss=.7); return b


def rf302a():
    b, h, C = who('rf302a', 'Wt', 'dark', 0, up=34, smile=0., lipstick='7A2E34'); hair(C, 'bob', '26201F', low=30); earrings(C, r=6); u = inner(b, WHITE_, 'shirt', 'shirt'); necktie(b, u, 'bow:D8702A'); t = jacket(b, '2E2E54', open=26, under=None, collar='lapel', lapel='D8803A', hem=800, fit=1., sleeve='short', zip=None, pockets='', flare=30, pattern=bands((812,), 5, 'D8A03A', None)); buttons2(t, [1230, 1160, 1090], 46, GOLD, 9); leggings(b, '2E2A34', hem=90); shoes(b, 'loafer', BLACK, gloss=.7); return b
def rf302b():
    b, h, C = who('rf302b', 'M', 'fair', 5, up=32, smile=.9, age=.5, brow='4A3E3A'); hair(C, 'side', '6A5A50', side=8, top=26); vested(b, 'D8A02E', 'F0E6D8', 'bow:2A282E', 'rolled', legs='3E3A42', pattern=sequins('FFF0B0', 14, .4)); return b
def rf302c():
    b, h, C = who('rf302c', 'Wh', 'tan', 0, up=36, belly=True, smile=.9, lipstick='A8343E'); hair(C, 'curls', '1E1816', side=16, top=28, nape=12); earrings(C, 'C9C7CC', 9); inner(b, '1E9AA0', 'scoop', pattern=sequins('C8F4F0', 13, .4)); tiers = mix(fringe('1E98A0', 1340, 1210), fringe('1E98A0', 1160, 1040), fringe('1E98A0', 1000, 880), fringe('1E98A0', 840, 745)); coat(b, '2E2A34', 740, 60, None, None, fit=1.3, flare=26, pattern=tiers, sleeve='three', armband=armbands(b, (.5, .95), 34, '1E98A0', None)); slacks(b, '34303C', belt=None, fit=1.4); bangles(b, SILVER_); shoes(b, 'loafer', BLACK, gloss=.7); return b
def rf302d():
    b, h, C = who('rf302d', 'M', 'fair', 0, up=28, smile=.8); hair(C, 'side', '26201F', side=8); t = blazer(b, '24442E', WHITE_, 'bow:D8803A', open=36, button=None, lapel=BLACK, hem=800, vest='C8702A', armband=armbands(b, (1.8,), 6, 'D8803A', None)) ; slacks(b, '24442E', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b


def rf303a():
    b, h, C = who('rf303a', 'W', 'fair', 1, up=36, smile=.1, brow='7A3420'); hair(C, 'curls', 'A04E2C', side=18, top=26, nape=16); inner(b, 'C8AC84', 'crew'); jacket(b, '8E3A28', open=50, under=None, hem=900, zip=None, button=GOLD, pockets=('hip', 'chest'), pattern=cords('6A2418', 9), armband=armbands(b, (1.85,), 20, 'D0B088', None)); jeans(b, '3E3E4C', roll='8A8488'); shoes(b, 'boot', '7A4430'); return b
def rf303b():
    b, h, C = who('rf303b', 'Mh', 'fair', 1, up=34, smile=.5, brow='7A2E1C'); hair(C, 'locks', '9A3E20', low=20); hoodie(b, '6A1E30', pocket=False); v = utility(b, '55586E', 40, None); p = cargos(b, '3E3A44', cuffed=False, hem=66); harness(b, v, p, INK, loops=False, thighs=False); [drum(b, x, 935) for x in (-70, 78)]; shoes(b, 'sneaker', 'C8C4C4', CREAM, stripe='6A6870'); return b
def rf303c():
    b, h, C = who('rf303c', 'Wh', 'dark', 5, up=32, belly=False, smile=.6, age=.8, brow='5A5658'); hair(C, 'curls', '6A666A', 1.05, side=22, top=10, nape=16); baseball(C, '2E4A78', None); inner(b, 'A8A4A8', 'crew'); t = jacket(b, '34324E', open=30, under=None, hem=890, zip=None, button=GOLD, pockets=('hip', 'chest'), fit=1.45); scarf(b, t, '2E44B0'); instrument(b, t, '26263A', '2E4AB0'); slacks(b, '463E44', belt=None, fit=1.3, roll=None); shoes(b, 'boot', '6A3E2A'); return b
def rf303d():
    b, h, C = who('rf303d', 'M', 'fair', 5, up=30, smile=.5, age=.5, brow='6A5444'); hair(C, 'braid', '8A6A50', low=220); inner(b, '2E2C32', 'crew'); jacket(b, '4A587E', open=50, under=None, hem=930, zip=None, button=GOLD, pockets='chest', armband=sleeves('C8883A')); harmonica(b); slacks(b, '3E3A40', belt=None, fit=1.25); shoes(b, 'boot', '6A3E2A'); return b


def rf304a():
    b, h, C = who('rf304a', 'W', 'tan', 1, up=26, smile=0., brow='6A2E20'); hair(C, 'bob', '8E3E26', 1.05, low=30); baseball(C, '6A1E2E', None); t = shirt(b, 'EADCC0', 'rolled'); p = slacks(b, '6A6872', belt=None, fit=1.15, hem=120); apron(b, t, '7A1E2E', 640, p=p, edging='C88A2E'); bow_back(b, t, '6A1A28'); shoes(b, 'boot', INK); return b
def rf304b():
    b, h, C = who('rf304b', 'M', 'fair', 0, up=24, smile=.7); hair(C, 'curls', '26201F', 1.05, side=8, top=6, nape=8); flat_cap(C, 'D89A2E'); t = shirt(b, '4A4C9A', 'short'); p = slacks(b, '34365A', belt=None); apron(b, t, 'EADCC0', 560, p=p); bow_back(b, t, 'E8DCC4'); shoes(b, 'boot', BLACK); return b
def rf304c():
    b, h, C = who('rf304c', 'Wt', 'brown', 5, up=26, smile=.5, age=.8, brow='6A6668'); hair(C, 'curls', '8A868A', 1.05, side=10, top=6, nape=8); baseball(C, '2A4A60', 'C8562E'); t = shirt(b, '2A4658', 'rolled'); p = slacks(b, '46424A', belt=None, fit=1.2); top = lambda c, P, b: (lambda m: (lay(c, lin('F0E4D8'), 1.*m), lay(c, lin('C84A3A'), .55*m*((np.sin(P[0]*.2) > 0)*1.+(np.sin(P[2]*.2) > 0)*1.)*.8)))(b.flat(P[2]) > 1130) and None; apron(b, t, '2A4A5E', 540, p=p, pattern=top); bow_back(b, t, 'C8582E'); shoes(b, 'boot', INK); return b
def rf304d():
    b, h, C = who('rf304d', 'Mh', 'tan', 0, up=24, smile=.9); hair(C, 'curls', '26201F', 1.05, side=16, top=6, nape=10); baseball(C, '3E5A2C', None); t = shirt(b, 'E8955E', 'short'); p = slacks(b, '4A4E2A', belt=None, fit=1.3); apron(b, t, 'EADFC4', 660, p=p, edging='5A6A3A'); bow_back(b, t, 'EADFC4'); rag(b, p, -170, 'F0E4D4', 930); shoes(b, 'boot', BLACK); return b


def rf305a():
    b, h, C = who('rf305a', 'Wt', 'fair', 0, up=30, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=5); inner(b, '6A94C8', 'crew'); t = jacket(b, '4A2E24', open=44, under=None, hem=990, sleeve='short', zip=None, button=INK, pockets=''); camera(b, t, strap='4A78B0'); wide_legs(b, '4A2E24', 100); shoes(b, 'sneaker', 'E0D8CC', CREAM, stripe='6A94C8'); return b
def rf305b():
    b, h, C = who('rf305b', 'M', 'fair', 0, up=30, smile=.7); hair(C, 'curls', '34241F', side=7, top=22, nape=6); inner(b, '34303A', 'crew', hem=980); t = jacket(b, '3A4A2C', open=52, under=None, hem=1000, sleeve='rolled', zip=None, button=GOLD, pockets='chest'); camera(b, t, strap='8A5A34'); p = slacks(b, '3E3C44', belt=None, fit=1.15); hip_bag(b, on(b, t), -170, '5A3428', INK, INK, (24, 22, 40), 30); shoes(b, 'sneaker', '34323A', CREAM, stripe=WHITE_); return b
def rf305c():
    b, h, C = who('rf305c', 'Wo', 'dark', 5, up=36, smile=.5, age=.7, brow='4E494E'); hair(C, 'curls', '5E5A60', side=18, top=28, nape=14); earrings(C, SILVER_, 7); inner(b, '2E3EC0', 'crew', 'turtle'); t = jacket(b, '34323C', open=0, under=None, collar='lapel', hem=800, fit=1.1, armband=sleeves('2E3EC0'), sleeve='short', zip=SILVER_, pockets='', flare=20) ; camera(b, t); bangles(b, SILVER_); skirt(b, '8E8A98', 330, 60, pattern=pleats(28, .45)); shoes(b, 'sneaker', '34345A', INK, stripe='2E3EC0'); return b
def rf305d():
    b, h, C = who('rf305d', 'Mt', 'dark', 0, up=28, smile=0., brow='9A8A54'); hair(C, 'short curls', 'D8C080', top=18, side=6); inner(b, '34323A', 'crew'); t = coat(b, '42404A', 430, 50, None, 'lapel', flare=34, button=BLACK, armband=armbands(b, (1.75,), 20, '1E98A0', None)); camera(b, t, strap='1E98A0'); slacks(b, '3E3C46', belt=None); shoes(b, 'sneaker', 'C8C8CC', CREAM, stripe='1E98A0'); return b


def rf306a():
    b, h, C = who('rf306a', 'W', 'fair', 1, up=28, smile=.3, brow='7A3420'); hair(C, 'curls', '9A4A2C', 1.05, side=14, top=6, nape=16); helmet(C, 'B8AC98', 'climb', INK); t = shirt(b, '7A2430', 'rolled', glove=('3E3A40', 40)); p = cargos(b, '9A7E66'); harness(b, t, p, INK, wide=18); coil(b, p, -165, 'E0B030'); shoes(b, 'boot', '4A3A38'); return b
def rf306b():
    b, h, C = who('rf306b', 'Mt', 'dark', 0, up=24, smile=.5); hair(C, 'curls', '26201F', 1.05, side=8, top=6, nape=7); hardhat(C, 'E0A82A'); t = shirt(b, '3A3C72', 'short'); p = cargos(b, '3E3A48', cuffed=False, hem=66); harness(b, t, p, 'E0A02E', wide=18); shoes(b, 'boot', '34302E'); return b
def rf306c():
    b, h, C = who('rf306c', 'Wh', 'pale', 0, up=26, belly=True, smile=0.); hair(C, 'curls', '26201F', 1.05, side=10, top=6, nape=8); hardhat(C, 'D8602A'); r = coverall(b, '2E4A68', under=WHITE_, sleeve='rolled', glove=('6A4A3A', 36)); t, p = r if isinstance(r, tuple) else (r, b.trousers); harness(b, t, p, 'D8602A', wide=20); kneepads(b, p); shoes(b, 'boot', '5A4034'); return b
def rf306d():
    b, h, C = who('rf306d', 'M', 'tan', 0, up=32, smile=.5, brow='4A2A20'); hair(C, 'braid', '5A3024', low=220); t = jacket(b, '1E8088', open=0, under=None, collar='hood', hem=960, armband=sleeves('46424C'), pattern=yoke('46424C', 1400)); p = cargos(b, '3E3A42', belt=INK, buckle=SILVER_, cuffed=False, hem=66); harness(b, t, p, INK, wide=18); shoes(b, 'boot', INK); return b
