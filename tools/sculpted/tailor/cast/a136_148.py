"""Federal marshals, judges, prosecutors, defence lawyers, public defenders, and the first eight pairs who live out of their bags."""
from dress import *
from extras import armour, bedroll, beret, flat_cap, tote
GOLD = 'E0A93A'
MARSHAL = lambda back=False, x=0, z=1330, h=30, col='EEEAE4': mix(spell('US', col, x, z+h*.75, h, back), spell('MARSHAL', col, x, z-h*.75, h, back))


def rf136a():
    b, h, C = who('rf136a', 'Wt', 'tan', 0, up=34, smile=0., lipstick='8E3A34'); hair(C, 'wavy', '1C1618', low=70); earrings(C); v = armour(b, '2E2E36', MARSHAL(h=20, z=1370)) if False else None; inner(b, '3A3840', 'shirt', 'shirt', MARSHAL(h=17, z=1350)); t = jacket(b, '56493E', open=58, under=None, hem=890, pockets=('hip', 'chest'), zip=None, pattern=MARSHAL(True, h=34)); shields(b, t, '3A3230', GOLD); jeans(b, '44527A', 'slim', belt='4A3024', buckle=GOLD); shoes(b, 'boot', '6A3A28'); return b
def rf136b():
    b, h, C = who('rf136b', 'Mh', 'fair', 5, up=30, beard='tash', bcol='B8B4B0', brow='8A8684', age=.4, smile=0.); hair(C, 'quiff', 'A8A4A2'); t = jacket(b, '2E3866', open=0, under='D0BE98', cuff='rib', hem=950, fit=1.4, pattern=MARSHAL(True)); badge(b, t, 100, 1390, GOLD, 1.3); cargos(b, '6A4C34'); shoes(b, 'boot', '6A3E28'); return b
def rf136c():
    b, h, C = who('rf136c', 'W', 'brown', 2, up=40, smile=0., lipstick='7A342E'); hair(C, 'updo', '1A1210'); earrings(C); t = womans(b, 'B88A5C', 'EEE8E0'); p = slacks(b, 'B88A5C', belt='2A2226', buckle=GOLD); shoes(b, 'low', '5A3022', gloss=.6); return b
def rf136d():
    b, h, C = who('rf136d', 'Mt', 'tan', 1, up=2, beard='goatee', smile=-.1); glasses(C, '1E1C20', 'wide', '26242A'); t = shirt(b, 'D8D0C8', 'rolled', tuck=False, buttons=None, pattern=checks('A83A44', 48)); v = armour(b, '2E3048', mix(MARSHAL(h=19, z=1360), MARSHAL(True, h=30))); badge(b, v, 86, 1420, GOLD, .8); cargos(b, '6A6466'); watch(b); shoes(b, 'boot', '6A3A28'); return b


def rf137a():
    b, h, C = who('rf137a', 'Wo', 'dark', 5, up=34, brow='7A7674', smile=.4, age=.2, lipstick='7A342E'); hair(C, 'curls', 'A8A4A8', side=40, top=36, nape=44); glasses(C, '26242A', 'square'); earrings(C); robe(b); b.bare_legs(300); heels(b); return b
def rf137b():
    b, h, C = who('rf137b', 'M', 'fair', 5, up=30, brow='6A6664', smile=0., age=.3); hair(C, 'side', '8A8688'); glasses(C, '8A7A5A', 'thin'); robe(b, tie='B0282E'); slacks(b, '2C2A30', belt=None); shoes(b, 'low', '1E1C20', gloss=.8); return b
def rf137c():
    b, h, C = who('rf137c', 'W', 'fair', 1, up=30, smile=.1, lipstick='A8433E'); hair(C, 'bob', '2A2226', low=78); earrings(C); robe(b, under='4A78D0'); b.bare_legs(300); heels(b); return b
def rf137d():
    b, h, C = who('rf137d', 'Mh', 'gold', 5, up=24, brow='A8A4A2', smile=0., age=.7); hair(C, 'side', 'C8C6C8'); robe(b, tie='7A2A34'); slacks(b, '2C2A30', belt=None); shoes(b, 'low', '1E1C20', gloss=.8); return b


def rf138a():
    b, h, C = who('rf138a', 'W', 'tan', 0, up=32, smile=0., lipstick='A83A34'); hair(C, 'bun', '1A171C'); earrings(C); t = womans(b, '34406A', 'EADFC8', hem=870); handbag(b, t, '7A2A38'); b.nobelt = True; skirt(b, '34406A', 520, 6); heels(b, 'B0282E'); return b
def rf138b():
    b, h, C = who('rf138b', 'Mh', 'pale', 4, up=20, brow='4A4040', smile=-.4, age=.5); hair(C, 'ring', '5A4E4A'); t = suit(b, '3A3842', 'ECE8E4', '8A2A34', button=None, square='ECE8E4'); buttons2(t, [1220, 1130], 44, GOLD, 9); return b
def rf138c():
    b, h, C = who('rf138c', 'W', 'dark', 2, up=34, smile=0., lipstick='7A342E'); hair(C, 'curls', '1A1210', side=12, top=24, nape=6); earrings(C); t = womans(b, '6A3450', '2A282E', open=50); slacks(b, '6A3450', belt='2A2226', buckle=GOLD); heels(b, 'C8962E'); return b
def rf138d():
    b, h, C = who('rf138d', 'M', 'gold', 3, up=32, smile=0.); hair(C, 'front', '1A171C'); glasses(C, '26242A', 'square'); t = suit(b, '34323A', 'ECE8E4', 'C8962E'); sling(b, t, '5A3A30', (92, 34, 72), -1, 930, strap='5A3A30', front=30); return b


def rf139a():
    b, h, C = who('rf139a', 'Wh', 'fair', 1, up=34, belly=False, brow='7A3A22', smile=.1, lipstick='A83A34'); hair(C, 'wavy', '8A4426', low=80); glasses(C, '4A2A24', 'square'); necklace(b); t = womans(b, 'A02C3C', '2E2A32', open=50); slacks(b, 'A02C3C', belt='4A2A22', buckle=GOLD); heels(b); return b
def rf139b():
    b, h, C = who('rf139b', 'Mt', 'dark', 2, up=26, beard='goatee', smile=0.); hair(C, 'short curls', '1C1614', top=12, side=6); t = suit(b, '34406A', 'ECE8E4', '7A2A34', pattern=checks('7A86A8', 56, .10), shoe='7A4226', square='B8544A'); return b
def rf139c():
    b, h, C = who('rf139c', 'W', 'tan', 3, up=32, smile=.1, lipstick='A8433E'); hair(C, 'bun', '1A171C'); earrings(C); inner(b, '2A282E', 'crew'); t = blazer(b, 'DCC8A0', None, None, open=16, button=None, hem=860); belt_line(b, t, '5A3A2A'); b.nobelt = True; skirt(b, '34323A', 480, 4); watch(b, GOLD); heels(b); return b
def belt_line(b, t, col): from cast.a118_126 import belt_over; belt_over(b, t, col, GOLD, 1070, 17)
def rf139d():
    b, h, C = who('rf139d', 'Mh', 'dark', 4, up=20, beard='full', bcol='D8D4D2', brow='8A8684', age=.4, smile=.1); hair(C, 'short curls', 'B8B4B2', top=12, side=8); glasses(C, '4A3426', 'round'); t = suit(b, '7A5638', 'ECE8E4', '2E5AB8', pattern=herring('4A3422'), shoe='6A3222', square='ECE8E4'); return b


def rf140a():
    b, h, C = who('rf140a', 'W', 'pale', 1, up=38, brow='8E3E22', smile=.1, lipstick='A8433E'); hair(C, 'updo', '9A4A28'); earrings(C); t = womans(b, '46424A', '2E6A64', open=44); slacks(b, '46424A', belt='4A3024', buckle=GOLD, hem=150, roll=34, ankles=False, fit=.8, boots=0.); b.bare_legs(230, 60); sling(b, t, '6A4A34', (92, 36, 70), 1, 930, strap='6A4A34', front=30); watch(b); shoes(b, 'loafer', '5A2A22', gloss=.6); return b
def rf140b():
    b, h, C = who('rf140b', 'M', 'dark', 4, up=28, beard='goatee', bcol='8A8684', smile=0., age=.3); hair(C, 'crop', '5A5654'); t = suit(b, '34385E', 'E4DCCC', '9A3A44', open=36, button=None); sling(b, t, '6A3A2C', (92, 36, 72), -1, 920, strap='6A3A2C', front=30); return b
def rf140c():
    b, h, C = who('rf140c', 'Wo', 'fair', 5, up=30, brow='8A8684', smile=0., age=.3, lipstick='A8433E'); hair(C, 'bob', 'C4C0C6', low=80); t = womans(b, '5E3468', 'E4D8C4', open=44); wide_legs(b, '6E6870', 50, belt='3A3036', buckle=GOLD); sling(b, t, '55525C', (100, 36, 78), 1, 930, strap='55525C', front=30); watch(b); shoes(b, 'low', '2A2628', gloss=.7); return b
def rf140d():
    b, h, C = who('rf140d', 'Mt', 'tan', 1, up=32, beard='stubble', smile=.1); hair(C, 'curls', '1C1618', side=14, top=22, nape=8); glasses(C, '26242A', 'square'); t = shirt(b, '8AA4DC', 'rolled'); necktie(b, t, '9A3040'); t.pocket(98, 1345, (42, 44), both=False); slacks(b, '6A4636', belt='4A3024', buckle=GOLD, fit=1.1); sling(b, t, '7A4E34', (92, 36, 72), -1, 920, strap='6A4430', front=30); watch(b); shoes(b, 'low', '6A3222', gloss=.7); return b


def rf141a():
    b, h, C = who('rf141a', 'Wh', 'dark', 5, up=30, belly=False, brow='8A8684', smile=.6, age=.3); hair(C, 'curls', 'C8C4C6', side=30, top=24, nape=36); t = puffer(b, 'A84E34', '8A8890', 930, 46); tote(b, t, 'D8B890', -1, (130, 40, 130)); jeans(b, '4E6A94', 'loose', roll=44, pattern=mends(('B8906A', '8A8E9A'))); shoes(b, 'boot', 'C08E4A', '4A3426'); return b
def rf141b():
    b, h, C = who('rf141b', 'M', 'fair', 5, up=26, beard='full', bcol='A8A4A2', brow='7A7674', age=.5, smile=0.); hair(C, 'buzz', '8A8684', 1.05); beanie(C, '34406A'); t = jacket(b, '5A6640', open=44, under='4A4A5E', collar='hood', hem=840, pockets=('hip', 'chest'), zip=None, pattern=mends(('8A6A4A',), 26, 2, 5)); backpack(b, t, '5E4030', (120, 76, 170), 1240); bedroll(b, t, 'B8604A'); slacks(b, '9A8060', belt=None, fit=1.3, pattern=mends(('6A7088', '7A5A3A'), 30, 4, 8)); shoes(b, 'boot', '5A3E2E'); return b
def rf142a():
    b, h, C = who('rf142a', 'W', 'tan', 0, up=34, smile=0.); hair(C, 'pony', '2E1E1C', low=190); hoodie(b, '6A3A54', hem=880, fit=1.) if False else None; t = jacket(b, '46444E', open=50, under='6A3A54', collar='hood', ccol='6A3A54', cuff='rib', hem=930, zip=None); backpack(b, t, '6A6440', (118, 74, 170), 1260); leggings(b, '46424C', pattern=mends(('8A6A54',), 24, 2, 12)); shoes(b, 'sneaker', '5A5458', 'EEEAE4', stripe='EEEAE4'); return b
def rf142b():
    b, h, C = who('rf142b', 'M', 'gold', 3, up=36, beard='stubble', smile=.3); hair(C, 'messy', '1A171C'); knit(b, 'C8922E', sleeve='three', fit=.9); v = Top(b, 'Quilted waistcoat', '3E4468', hem=960, ease=1.3, inner=12, neck='deep', sleeve=None, open=48, tuck=False, pattern=quilted('26283E', 52)); v.make(arms=False); v.pocket(118, 1085, (46, 50)); sling(b, v, '4A4852', (130, 60, 74), -1, 890, strap='6A5A48'); jeans(b, '55719E', 'loose', roll=40, pattern=dirt('C8B090', .3, .05)); shoes(b, 'boot', '5A3E2E'); return b


def rf143a():
    b, h, C = who('rf143a', 'Wo', 'dark', 5, up=28, brow='7A7674', smile=.1, age=.2, lipstick='7A342E'); hair(C, 'curly', 'A8A4A6', 1.05, low=50); beret(C, '9A2A34'); earrings(C); inner(b, 'E4D4B8', 'crew', 'turtle'); t = coat(b, '2E3464', 520, 14, None, 'lapel', flare=44, pattern=mends(('8A7A9A', '6A5A7A'), 24, 3, 6)); belt_line2(b, t, '2E3464'); skirt(b, '7A3A44', 330, 60, pattern=checks('D8A04A', 44, .25), paint=tights('34324A')); sling(b, t, 'B89A6E', (92, 34, 80), -1, 920, strap='B89A6E', front=30); shoes(b, 'sneaker', 'C8C0B8', 'EEEAE4'); return b
def belt_line2(b, t, col): from cast.a118_126 import belt_over; belt_over(b, t, col, col, 1060, 20)
def rf143b():
    b, h, C = who('rf143b', 'Mh', 'dark', 4, up=26, beard='full', bcol='A8A4A2', brow='5A5654', age=.4, smile=.2); hair(C, 'buzz', '5A5654', 1.05); flat_cap(C, '5A5A62'); glasses(C, '8A7A5A', 'round'); t = jacket(b, '8A4E28', open=42, under='6A6478', collar='fur', ccol='E0CDA8', hem=900, zip=None, pattern=cords('5A2E16', 9), pockets=('hip', 'chest')); backpack(b, t, '6A6440', (122, 78, 176), 1260); joggers(b, '2E5038', 'E0D0B0'); shoes(b, 'sneaker', 'A89888', 'EEEAE4'); return b
def rf144a():
    b, h, C = who('rf144a', 'W', 'fair', 1, up=36, brow='4A2A4A', smile=0.); hair(C, 'curls', '6A2E86', side=5, top=38, nape=5); earrings(C, '9A9AA2', r=8); hoodie(b, '34323A', fit=1.); v = Top(b, 'Denim waistcoat', '6484B4', hem=970, ease=1.3, inner=14, neck='deep', sleeve=None, open=50, tuck=False, pattern=mends(('6A4A7A', '9A5A54'), 22, 3, 4)); v.make(arms=False); v.pocket(104, 1330, (40, 42)); backpack(b, v, '6A6440', (118, 74, 170), 1250); p = cargos(b, '7A6E44', cuffed=False, hem=90, roll=44, pattern=mends(('6A4A7A', '5A5A7A'), 24, 3, 9)); shoes(b, 'boot', '7A2A40', 'EEEAE4', 'EEEAE4'); return b
def rf144b():
    b, h, C = who('rf144b', 'M', 'tan', 1, up=34, beard='stubble', smile=0.); hair(C, 'messy', '1C1618'); inner(b, '7A7880', 'crew'); t = shirt(b, 'A8483E', 'rolled', tuck=False, open=46, buttons=None, hem=900, pattern=checks('2E2E46', 60)); backpack(b, t, '6A6440', (118, 74, 170), 1250); bedroll(b, t, '6A6872'); jeans(b, '3A3842', 'loose', roll=42, pattern=rips('B8866A')); shoes(b, 'boot', '7A4E30'); return b


def rf145a():
    b, h, C = who('rf145a', 'W', 'tan', 0, up=28, smile=0.); hair(C, 'braid', '1E1618', 1.05, low=250); baseball(C, '6A4A44'); t = polo(b, '6A7898', tuck=True); p = cargos(b, '4A4650', cuffed=False, hem=70); tied(b, p, '7A3444'); sling(b, t, '7A7450', (110, 54, 74), -1, 900, strap='7A7450'); shoes(b, 'boot', '34302E'); return b
def rf145b():
    b, h, C = who('rf145b', 'Mt', 'fair', 4, up=24, beard='stubble', bcol='A8703E', brow='8A5A34', age=.4, smile=0.); hair(C, 'ring', 'B07A46'); inner(b, '9A3A3E', 'shirt', 'shirt', checks('5A2230', 40)); t = jacket(b, 'A8702E', open=46, under=None, collar='hood', ccol='4A4850', hem=900, zip=None, cuff='rib', trim='4A4850', pattern=mix(yoke('4A4850'), mends(('D8B07A',), 24, 2, 7))); backpack(b, t, '5E5E40', (122, 76, 176), 1250); cargos(b, '3A4068', cuffed=False, hem=70, pattern=mends(('7A7A8A',), 26, 2, 3)); shoes(b, 'boot', '7A5030'); return b
def yoke(col, at=1400): return lambda c, P, b: lay(c, lin(col), ramp(b.flat(P[2]), at-2, at+2))
def rf146a():
    b, h, C = who('rf146a', 'Wo', 'fair', 5, up=30, brow='9A9694', smile=.4, age=.8); hair(C, 'bun', 'C4C0BE'); t = coat(b, '9A78A8', 720, 40, 'E4D8C4', 'flat', flare=30, pattern=quilted('5E4470', 48)); scarf(b, t, '7A2E44', None, 1, 330, 1.2); tote(b, t, 'E0D0AE', -1, (118, 34, 130)); slacks(b, '6E6A6E', belt=None, fit=1.2); shoes(b, 'sneaker', 'C8C0B4', 'EEEAE4'); return b
def rf146b():
    b, h, C = who('rf146b', 'M', 'dark', 4, up=26, beard='full', bcol='A8A4A2', brow='6A6664', age=.4, smile=.1); hair(C, 'buzz', '5A5654', 1.05); beanie(C, '5E6A3E'); t = coat(b, '2E3258', 430, 42, 'D8BE92', 'lapel', flare=34, pattern=mends(('7A4E34',), 26, 2, 2)); sling(b, t, '7A4A2E', (100, 40, 82), 1, 910, strap='7A4A2E', front=30); slacks(b, '6E4A32', belt='4A3024', pattern=cords('4A2E1E', 9)); shoes(b, 'low', '5A3022'); return b


def rf147a():
    b, h, C = who('rf147a', 'Wh', 'pale', 1, up=34, belly=False, brow='8A4426', smile=0.); hair(C, 'pony', '9A4E2C', low=110); t = jacket(b, '9AC0A0', open=0, under='EADFCC', collar='hood', cuff='rib', hem=930, fit=1.4); backpack(b, t, '4E4038', (118, 74, 170), 1250); jeans(b, '55719E', pattern=dirt('C8B090', .2, .05)); shoes(b, 'sneaker', 'D8788A', 'F0ECE8', stripe='F0ECE8'); return b
def rf147b():
    b, h, C = who('rf147b', 'M', 'dark', 1, up=34, beard='goatee', smile=.1); hair(C, 'curls', '1C1614', side=16, top=20, nape=16); bandana(C, '3E5EB0', spots('E8E4DC', 26, 4)); t = jacket(b, '4A6A96', open=46, under='D8C8A4', collar='shirt', ccol='C8A06A', pockets=('hip', 'chest'), hem=920, zip=None, pattern=mends(('C8A06A',), 20, 2, 11)); sling(b, t, 'D0B890', (100, 46, 96), -1, 880, strap='D0B890'); cargos(b, '4E4A56', cuffed=False, hem=66, pattern=dirt('A8784A', .25, .05)); shoes(b, 'sneaker', 'B8A896', 'EEEAE4'); return b
def rf148a():
    b, h, C = who('rf148a', 'W', 'dark', 2, up=70, smile=0., lipstick='7A342E'); hair(C, 'afro', '1A1210'); earrings(C, r=14); knit(b, 'B8502E', fit=.9, hem=930); t = jacket(b, '3A3842', open=52, under=None, collar='stand', cuff='rib', hem=990, fit=1.4, zip=None, pattern=mends(('D8A85A',), 22, 3, 14)); backpack(b, t, '6A6A3E', (118, 74, 170), 1240); bedroll(b, t, '8A7486'); joggers(b, '6E5674', pattern=mends(('5A7AB0', 'C89A7A'), 28, 3, 10)); shoes(b, 'sneaker', 'EEEAE6', 'EEEAE4'); return b
def rf148b():
    b, h, C = who('rf148b', 'M', 'fair', 0, up=28, beard='stubble', brow='5A3A26', smile=.1); hair(C, 'crop', '5A3A26', 1.05); baseball(C, '4E6A48', back=False); hoodie(b, '3E3C46', fit=1.); v = Top(b, 'Body warmer', 'A83440', hem=950, ease=1.5, inner=16, neck='deep', sleeve=None, open=50, tuck=False, puff=64); v.make(arms=False); v.pocket(118, 1085, (46, 50)); backpack(b, v, '5E6A44', (118, 74, 170), 1240); bedroll(b, v, '4E7A54'); jeans(b, '5A78A4', 'loose', pattern=rips('C89A7A')); shoes(b, 'boot', 'C08E4A', '6A4A2E'); return b
