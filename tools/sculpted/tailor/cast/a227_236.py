"""Movers, furniture delivery, refuse and recycling, rideshare, food trucks, corner shops, fuel stations, laundromats, barbers."""
from dress import *
from extras import buttons2, headscarf, kerchief, keys, on, respirator, straps
from tops import baseball, beanie, sun_visor
from cast.a118_126 import belt_over
from cast.a073_081 import chefcoat
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))


def rf227a():
    b, h, C = who('rf227a', 'Wh', 'tan', 0, up=34, belly=False, smile=.5, brow='9A7A3E'); hair(C, 'curls', 'C89A52', side=20, top=26, nape=18); t = shirt(b, '6A6A34', 'short', collar='stand', buttons=INK, pattern=yoke('D8762E', 1440), armband=armbands(b, (.14,), 34, 'D8762E', None)); p = cargos(b, '666432', pattern=knees('54522A')); harness(b, t, p, '34302E', loops=False, wide=21, thighs=False); shoes(b, 'boot', '4A3E32'); return b
def rf227b():
    b, h, C = who('rf227b', 'Mh', 'dark', 1, up=34, smile=.8, brow='6A2A1A'); hair(C, 'bob', '8E3A20', low=60); t = jacket(b, '6A7AC0', open=0, under=None, collar='stand', cuff='rib', hem=975, pattern=quilted('4A5890', 60), glove=('34302E', 30)); p = cargos(b, '4A302C'); harness(b, t, p, '3A2E2E', loops=False, wide=21, thighs=False); shoes(b, 'boot', '3E3230'); return b
def rf227c():
    b, h, C = who('rf227c', 'Wo', 'tan', 5, up=36, smile=.1, age=.7, brow='4A4648'); hair(C, 'curls', '55525A', side=12, top=24, nape=10); earrings(C, r=7); t = jacket(b, '2A585E', open=0, under=None, collar='stand', cuff='rib', hem=930, pattern=yoke('D8664A', 1445), armband=armbands(b, (.5, 1.1), 20, 'D8664A', None)); p = cargos(b, '46424E'); harness(b, t, p, '4A2E28', loops=False, wide=21, thighs=False); shoes(b, 'boot', '34302E'); return b
def rf227d():
    b, h, C = who('rf227d', 'M', 'fair', 0, up=34, smile=.3, brow='4A3024'); hair(C, 'front', '5A3A2A', top=26, side=6); t = shirt(b, '3E4068', 'short', pattern=yoke('D8762E', 1440)); p = slacks(b, '3E4068', belt=None, pattern=knees('34303A')); harness(b, t, p, '34302E', loops=False, wide=21, thighs=False); shoes(b, 'boot', '3A2E2C'); return b


def rf228a():
    b, h, C = who('rf228a', 'Wh', 'fair', 1, up=36, belly=False, smile=.7, brow='4A2A20'); hair(C, 'curls', '5A3024', side=22, top=26, nape=20); t = shirt(b, 'A83238', 'short', pattern=piping('F0D8B8', 80, (1470, 1440), 3), armband=armbands(b, (.6,), 5, 'F0D8B8', None)); p = pants(b, 'C08E52', (22, 24, 26, 30, 22), belt='6A3A28', buckle=GOLD, pattern=knees('A8783E')); hip_bag(b, p, -158, '6A3A2A', 'E8DCC4', 'E8DCC4', (34, 24, 42), 26); shoes(b, 'boot', '4A3830'); return b
def rf228b():
    b, h, C = who('rf228b', 'M', 'pale', 0, up=36, smile=.5); hair(C, 'fade', '26201F', top=26); jacket(b, '2A4438', open=0, under=None, collar='stand', cuff='rib', hem=975, fit=1.05, pockets=('slit', 'chest'), pattern=piping('D8843A', 9, (1500, 975), 3), armband=raglan('223A30')); cargos(b, '3E3A44', cuffed=False, hem=66); shoes(b, 'boot', '7A4628'); return b
def rf228c():
    b, h, C = who('rf228c', 'W', 'brown', 0, up=34, smile=.1); hair(C, 'braid', '4A2A22', low=230); earrings(C); t = polo(b, '3E3A48', trim='4AA8B8', tuck=True, armband=armbands(b, (.6,), 7, '4AA8B8', None)); p = cargos(b, '4A4450', belt=INK, buckle=GOLD); rag(b, p, 118, '3AA0B0', 925); shoes(b, 'boot', INK); return b
def rf228d():
    b, h, C = who('rf228d', 'Mh', 'brown', 5, up=20, smile=.3, age=.8, brow='6A6664'); hair(C, 'braid', '6A686E', low=40); t = shirt(b, '7EA2E8', 'short', buttons=INK, pattern=yoke('5A3428', 1430)); t.pocket(98, 1345, (44, 44)); p = slacks(b, '463230', belt=INK, buckle=SILVER_, fit=1.2); hip_bag(b, p, 120, '7A4A30', 'EEE8DC', 'EEE8DC', (28, 14, 46), 30); shoes(b, 'low', INK); return b


def rf229a():
    b, h, C = who('rf229a', 'Wh', 'brown', 0, up=30, belly=False, smile=0., brow='6A2A1C'); hair(C, 'updo', '7A3020'); earrings(C); t = shirt(b, '5E2840', 'short'); p = dungarees(b, t, '848E5A', cargo=True, rags=bands((1180, 1130, 300, 235), 15, SILVER_, None)); radio(b, t, 108, 1420); shoes(b, 'boot', '55402E'); return b
def rf229b():
    b, h, C = who('rf229b', 'Mh', 'fair', 1, up=34, smile=.6, brow='8A4426'); hair(C, 'bob', 'A8532E', low=60); coverall(b, '46434C', pattern=mix(yoke('1E98A0', 1390), bands((1240, 1185, 300, 235), 16, 'D0CED4', None)), armband=armbands(b, (1.0, 1.18), 16, 'D0CED4', None), hem=70, boots=.98); shoes(b, 'boot', BLACK); return b
def rf229c():
    b, h, C = who('rf229c', 'W', 'fair', 0, up=26, smile=0., lipstick='A8433E'); hair(C, 'bob', '26201F', 1.05, low=48); beanie(C, '33513A'); jacket(b, '34492E', open=24, under=(INK, 'crew'), hem=975, sleeve='short', pattern=bands((1230, 1165), 17, CREAM, None), armband=armbands(b, (.45,), 17, CREAM, None)); cargos(b, '46424E', pattern=bands((300, 235), 16, CREAM, None)); shoes(b, 'boot', BLACK); return b
def rf229d():
    b, h, C = who('rf229d', 'Mt', 'brown', 0, up=32, smile=.4); hair(C, 'curls', '1E1816', side=4, top=18, nape=4); jacket(b, '1E7880', open=0, under=None, collar='hood', hem=915, zip='E0563A', pattern=bands((1240,), 19, 'D8D4D8', None), armband=armbands(b, (.62,), 19, 'D8D4D8', None)); cargos(b, '3E3A44', cuffed=False, hem=66); shoes(b, 'boot', '3E3432'); return b


def tie_apron(b, t, p, col, low, strap, **k): apron(b, t, col, low, p=p, strap=False, **k); straps(b, t, strap, half=12, low=1330, x=80, name='Apron straps', clip=None); bow_back(b, t, strap)
def rf230a():
    b, h, C = who('rf230a', 'Wh', 'fair', 0, up=40, belly=False, smile=.1); hair(C, 'curls', '26201F', side=16, top=22, nape=14); goggles(C, True, 'D8E4EA', '8A8890', '6A686E', 16); t = shirt(b, '3E4870', 'short', glove='4A3A34'); p = cargos(b, '3A4A72'); tie_apron(b, t, p, '8E4A2A', 620, '9A5630'); shoes(b, 'boot', INK); return b
def rf230b():
    b, h, C = who('rf230b', 'M', 'fair', 0, up=22, smile=.2); hair(C, 'braid', '1E1816', low=60); t = shirt(b, '3A3C62', 'short', glove=('F0E4CC', 110)); p = slacks(b, '38406A', belt=None); tie_apron(b, t, p, 'D8701E', 520, 'C8641E'); shoes(b, 'boot', '46322A'); return b
def rf230c():
    b, h, C = who('rf230c', 'W', 'brown', 2, up=36, smile=0., brow='4A2420'); hair(C, 'pixie', '4A2430', top=30, side=5); earrings(C); t = shirt(b, '4E2844', glove='3A3034'); p = cargos(b, '55304A'); tie_apron(b, t, p, '6E7252', 700, '6E7252'); shoes(b, 'boot', '3E302E'); return b
def rf230d():
    b, h, C = who('rf230d', 'Mo', 'dark', 5, up=26, smile=.7, age=.9, brow='8A8480'); hair(C, 'curls', 'C8AE78', side=5, top=16, nape=5); t = shirt(b, '9E2A34', 'short', glove=('6A4A34', 60)); p = slacks(b, '46383A', belt=None); tie_apron(b, t, p, 'CDAA74', 520, 'C49E68'); respirator(b, t, 'E0DCD8', 'C8C4C4'); shoes(b, 'boot', INK); return b


def rf231a():
    b, h, C = who('rf231a', 'W', 'brown', 2, up=36, smile=.1); hair(C, 'pixie', '1E1816', top=28, side=6); earrings(C, r=12); inner(b, CREAM, 'scoop'); jacket(b, '3A4836', open=44, under=None, collar='lapel', cuff='roll', hem=900, fit=1.1, zip=None, sleeve='rolled'); joggers(b, '46424C'); shoes(b, 'sneaker', 'A8623A', CREAM); return b
def rf231b():
    b, h, C = who('rf231b', 'M', 'fair', 1, up=34, smile=.6, brow='A8803E'); hair(C, 'front', 'CDA25A', top=24, side=8); inner(b, WHITE_, 'crew'); jacket(b, '24505C', open=10, under=None, collar='stand', cuff='rib', hem=985, fit=1.05, zip='D86A4A', pockets='none'); p = slacks(b, '45414A', belt=None); hip_bag(b, p, -140, INK, '6A6870', '6A6870', (22, 14, 40), 26); shoes(b, 'sneaker', 'A83A38', '3A3840', stripe='E0D8D0'); return b
def rf231c():
    b, h, C = who('rf231c', 'Wo', 'brown', 5, up=32, smile=.6, age=.5, brow='6A3424'); hair(C, 'updo', '8A3E26'); earrings(C); inner(b, 'D8A02E', 'crew'); t = shirt(b, '4E5488', 'rolled', tuck=False, hem=800, buttons=GOLD, open=0, pattern=mix(bands((812,), 3, 'D8A860', None), piping('D8A860', 16, (1500, 800), 2.4)), flare=16); t.pocket(98, 1350, (44, 46)); t.pocket(108, 1000, (52, 54), False); p = slacks(b, '46424E', belt=None); hip_bag(b, p, -190, INK, '6A6870', '6A6870', (20, 14, 40), 40); shoes(b, 'boot', '8A7A6A', 'D8A05A'); return b
def rf231d():
    b, h, C = who('rf231d', 'Mh', 'tan', 0, up=30, smile=.7); hair(C, 'bun', '26201F', top=16, side=10); polo(b, '2E5470', trim='D8703A', hem=890, armband=armbands(b, (.58,), 5, 'D8703A', None)); p = slacks(b, '463A40', belt=None, fit=1.2); hip_bag(b, p, 175, INK, '6A6870', '6A6870', (20, 14, 42), 40); shoes(b, 'low', '34302E', 'A86A44'); return b


def rf232a():
    b, h, C = who('rf232a', 'Wh', 'tan', 1, up=26, belly=False, smile=.3, lipstick='A8433E'); hair(C, 'curls', '3A2622', 1.1, side=18, top=14, nape=20); bandana(C, 'D8604A'); t = tee(b, 'E8DCC4', tuck=True, fit=.9); p = slacks(b, '46424A', belt=None, fit=1.4, hem=130, roll=30, ankles=False); apron(b, t, '2E585C', 640, p=p, pattern=chest_mark('D8442E', 'drop', 0, 1290, 40)) if 0 else apron(b, t, '2E585C', 640, p=p); plate(b, t, 0, 1285, 'D8442E', (34, 9), metal=0.); bow_back(b, t, '2E585C'); shoes(b, 'loafer', INK); return b
def rf232b():
    b, h, C = who('rf232b', 'Mo', 'brown', 6, up=26, smile=.7, age=1., brow='C8C4C0'); hair(C, 'dreads', '5A5458', 1.1, low=70); baseball(C, 'D89A2E'); t = chefcoat(b, '8E8AA0', 'short', buttons=INK); p = slacks(b, '3E3A42', belt=None); apron(b, t, '464048', 520, p=p, edging=GOLD); bow_back(b, t, '464048'); shoes(b, 'low', '3A2C28'); return b
def rf232c():
    b, h, C = who('rf232c', 'Wh', 'fair', 5, up=26, belly=True, smile=.9, age=.5, brow='6A6664'); hair(C, 'curls', '8A888E', 1.1, side=16, top=14, nape=8); bandana(C, 'F0E4D0', pattern=None); earrings(C); t = shirt(b, 'EFE4CE', 'short', tuck=False, hem=930); p = slacks(b, '3E3A42', belt=None, fit=1.2); apron(b, t, '34502E', 620, p=p); bow_back(b, t, '34502E'); shoes(b, 'boot', '34302E'); return b
def rf232d():
    b, h, C = who('rf232d', 'Mh', 'tan', 1, up=30, smile=.8); hair(C, 'curls', '34261F', side=4, top=16, nape=4); t = chefcoat(b, 'E0C49A', 'short', trim='A8323A', buttons='B8323A'); p = slacks(b, '463E44', belt=None, fit=1.2); apron(b, t, '9A2E32', 620, p=p, edging='E8C89A'); bow_back(b, t, '9A2E32'); shoes(b, 'low', '3A2C2A'); return b


def rf233a():
    b, h, C = who('rf233a', 'Wo', 'fair', 5, up=38, smile=.6, age=.7, brow='4A4648'); hair(C, 'curls', '45424A', side=18, top=26, nape=14); earrings(C); knit(b, 'ACA4AC', collar='stand', fit=.8); v = Top(b, 'Shop waistcoat', '343C80', hem=940, ease=1.2, inner=12, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.collar('stand'); v.zip(1450); v.pocket(108, 1050, (50, 50), False); plate(b, v, 96, 1370, 'F0E0B8', (28, 12), metal=0.); slacks(b, '46424E', belt=None); shoes(b, 'low', INK); return b
def rf233b():
    b, h, C = who('rf233b', 'M', 'tan', 0, up=34, smile=.4, brow='7A3420'); hair(C, 'bob', '94401E', low=50); shirt(b, WHITE_, 'short'); v = Top(b, 'Shop waistcoat', '235458', hem=965, ease=1.05, inner=11, neck='shirt', sleeve=None, tuck=False, pattern=mix(piping('E0705A', 7, (1500, 965), 2.6), bands((985,), 5, 'E0705A', None))); v.make(arms=False); v.zip(1430, 'E0705A') if 0 else v.zip(1430); plate(b, v, 96, 1370, 'F4EEE4', (28, 13), metal=0.); p = slacks(b, '45414A', belt=INK, buckle=SILVER_); keys(b, p, -112); shoes(b, 'low', '4A3630'); return b
def rf233c():
    b, h, C = who('rf233c', 'W', 'fair', 1, up=36, smile=0., brow='3A2622'); hair(C, 'pixie', '4A2E26', top=26, side=8); sun_visor(C, 'E0A02E'); earrings(C, r=7); v = vested(b, '383A66', 'EFE4CE', None, 'short', buttons=GOLD, legs='3E3E6A', shoe=('boot', '6A4230'), hem=935, pattern=mix(piping(GOLD, 80, (1500, 1400), 3), bands((950,), 5, GOLD, None))); plate(b, v, 92, 1375, 'F0D890', (26, 12), metal=0.); return b
def rf233d():
    b, h, C = who('rf233d', 'M', 'tan', 0, up=34, smile=.4); hair(C, 'front', '3A2622', top=26, side=8); v = slipover(b, '24503A', 'D8CCA8', 'rolled', hem=945, buttons='F0E8D8', pattern=bands((960,), 5, 'EEE4CC', None)); [setattr(q, 'pattern', None) for q in ()]; plate(b, v, 96, 1350, 'F4EEE4', (26, 12), metal=0.); slacks(b, '45414A', belt=None); shoes(b, 'low', '34302E'); return b


def rf234a():
    b, h, C = who('rf234a', 'W', 'dark', 0, up=34, smile=.1); hair(C, 'braid', '3A2420', low=230); t = shirt(b, '5A2644', 'short', pattern=piping('A8C8A8', 10, (1500, 1000), 2.4), armband=armbands(b, (.6,), 6, 'A8C8A8', None)); t.pocket(98, 1345, (42, 44)); p = cargos(b, '4A4650', belt=INK, buckle=GOLD); rag(b, p, -124, '9AD8A8', 925); shoes(b, 'boot', '46362E'); return b
def rf234b():
    b, h, C = who('rf234b', 'Mt', 'fair', 1, up=26, smile=.7, brow='8A3E20'); hair(C, 'curls', 'A8501E', 1.1, side=6, top=10, nape=6); beanie(C, 'B0503A'); t = shirt(b, '3A5E8A', 'short', buttons=CREAM, pattern=piping('D8843A', 74, (1475, 1450), 3), armband=armbands(b, (.6,), 5, 'D8843A', None)); t.pocket(100, 1345, (44, 46)); slacks(b, '3E3A44', belt='26242A', buckle=SILVER_, fit=1.2, pattern=knees('34303A')); shoes(b, 'boot', '34302E'); return b
def rf234c():
    b, h, C = who('rf234c', 'Wo', 'dark', 5, up=36, smile=0., age=.7, brow='6A4A3A'); hair(C, 'wavy', '8A5038', low=60); inner(b, CREAM, 'shirt', 'shirt'); coverall(b, '2E5038', sleeve='short', zip='E0824A', pattern=piping('D8843A', 78, (1460, 1440), 3)); shoes(b, 'boot', '6A4A34'); return b
def rf234d():
    b, h, C = who('rf234d', 'M', 'tan', 5, up=30, smile=.5, age=.6, brow='4A4648'); hair(C, 'fade', '5A585E', top=18); t = shirt(b, '7E7C86', 'short', pattern=yoke('E0A92E', 1425), armband=armbands(b, (.6,), 6, 'E0A92E', None)); t.pocket(98, 1345, (42, 44)); slacks(b, '3A3842', belt='26242A', buckle=SILVER_); shoes(b, 'low', BLACK); return b


def tunicked(b, col, trim, legs, hem, neck='shirt', belt=None, buckle=GOLD, glove=None, **k): t = shirt(b, col, 'short', tuck=False, hem=hem, buttons=trim, collar=neck, flare=k.pop('flare', 14), glove=glove, pattern=mix(k.pop('pattern', None), piping(trim, 14, (1500, hem), 2.4)), armband=armbands(b, (.6,), 7, trim, None), **k); slacks(b, legs, belt=None, fit=1.1); belt and belt_over(b, t, belt, buckle, 1065, 18); t.pocket(104, 960, (48, 46), False); return t
def rf235a():
    b, h, C = who('rf235a', 'Wh', 'brown', 5, up=36, belly=False, smile=.4, age=.4, brow='4A4648'); hair(C, 'curls', '4E4A50', side=16, top=24, nape=14); earrings(C); t = tunicked(b, '5A2A48', 'B8D8C8', '3E3A44', 860, belt=INK); hip_bag(b, b.trousers, -178, '5A3A2E', GOLD, GOLD, (36, 22, 40), 0); rag(b, on(b, t), 128, 'A8D8C4', 960); shoes(b, 'low', INK); return b
def rf235b():
    b, h, C = who('rf235b', 'Mh', 'brown', 5, up=4, smile=.4, age=.7, brow='6A6664'); tunicked(b, '5A6090', 'E09A3A', '46424C', 830, 'stand', belt='3A2C2A', buckle=SILVER_); hip_bag(b, b.trousers, -178, 'C87E2E', GOLD, '8A5420', (40, 26, 44), 0); shoes(b, 'low', '34302E'); return b
def rf235c():
    b, h, C = who('rf235c', 'W', 'brown', 0, up=34, smile=.6); hair(C, 'braid', '4A2C24', low=230); earrings(C); bub = lambda c, P, b: (lambda x, z: lay(c, lin('B8CCF0'), ramp(np.abs(np.hypot(((x+19) % 38)-19, ((z-868+15) % 30)-15)-(9+3*np.sin(np.floor((x+19)/38)*2.3)))-1.6, .8, -.8)*(z < 928)))(b.turned(P)*2.6, b.flat(P[2])); tunicked(b, '34409A', 'C8D4F0', '9A9098', 850, belt='7A4A30', pattern=bub); hip_bag(b, b.trousers, 170, '8A5A38', GOLD, GOLD, (28, 20, 44), 0); shoes(b, 'low', '3A2E2C'); return b
def rf235d():
    b, h, C = who('rf235d', 'Mt', 'brown', 0, up=24, smile=.6); hair(C, 'braid', '1E1816', low=20); inner(b, WHITE_, 'crew'); tunicked(b, 'A8303A', 'F0DCC0', '3E3A46', 880, belt=INK, buckle=SILVER_, glove='E8C832'); hip_bag(b, b.trousers, -178, '8A8890', 'D8D4D8', 'D8D4D8', (22, 22, 54), 0); shoes(b, 'low', '34302E'); return b


def rf236a():
    b, h, C = who('rf236a', 'Wh', 'brown', 5, up=38, belly=True, smile=-.1, age=.4, brow='8A6A3A'); hair(C, 'curls', 'C8A468', side=12, top=30, nape=8); earrings(C); pin = stripes('6A6672', 30, .1); t = shirt(b, '3E3A44', 'rolled', pattern=pin); p = slacks(b, '3E3A44', belt=None, fit=1.4, pattern=pin); tie_apron(b, t, p, '2A505E', 620, '9A5630'); shoes(b, 'boot', '5A4034'); return b
def rf236b():
    b, h, C = who('rf236b', 'Mt', 'tan', 1, up=30, smile=.5, brow='9A7A3E'); hair(C, 'curls', 'C09A60', side=4, top=18, nape=4); t = shirt(b, '5E2848', 'short', armband=armbands(b, (.6,), 6, '9AB8A8', None)); p = slacks(b, '463440', belt=None); tie_apron(b, t, p, '55303A', 600, '8E4A2E'); shoes(b, 'boot', '34302E'); return b
def rf236c():
    b, h, C = who('rf236c', 'Wh', 'pale', 0, up=4, belly=False, smile=-.1); earrings(C); t = shirt(b, '6A2440', 'rolled'); p = slacks(b, '45424E', belt=None, fit=1.4); tie_apron(b, t, p, '3E3C46', 520, '6A4634'); shoes(b, 'boot', '3E302C'); return b
def rf236d():
    b, h, C = who('rf236d', 'M', 'brown', 0, up=34, smile=.1); hair(C, 'front', '3A2420', top=22, side=8); t = shirt(b, 'D8C8AC', 'rolled'); p = slacks(b, '3E3638', belt=None); tie_apron(b, t, p, '7A1E2E', 560, '9A5A34'); shoes(b, 'boot', '34302E'); return b
