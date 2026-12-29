"""Two more pairs, and everyday people: the corner store, the bus stop, lunch, laundry, the park, coffee, rain and winter."""
from dress import *
from extras import bedroll, edge_bands, flat_cap, head_wrap, mane, poncho, sandals, tote
GOLD, CREAM = 'E0A93A', 'EEEAE4'


def rf149a():
    b, h, C = who('rf149a', 'Wo', 'fair', 3, up=30, brow='6A6668', smile=.2, age=.3); hair(C, 'bob', '5E5C64', low=76); glasses(C, '4A3426', 'round'); knit(b, '4A3448', collar='turtle', fit=.8); poncho(b, '5E6A34', 640, .9, edge_bands(('C8803A', '7A3A2E', 'D8B070')), '4A5428'); jeans(b, '5A78A4', hem=150, roll=36, ankles=False, pattern=rips('D0A080')) ; shoes(b, 'boot', '8A6A34', '5A4426'); return b
def rf149b():
    b, h, C = who('rf149b', 'M', 'fair', 5, up=34, beard='walrus', bcol='D8D4D0', brow='B8B4B0', age=.7, smile=0.); hair(C, 'messy', 'D0CCC8'); inner(b, 'D8CEBC', 'crew', 'turtle', CABLE('A89C88')); t = jacket(b, 'E0A81E', open=48, under=None, collar='hood', hem=820, zip=None, pockets=('hip',), cuff='coat'); backpack(b, t, '5E5E40', (118, 74, 170), 1240); slacks(b, '3A4060', belt=None, fit=1.4, pattern=dirt('8A7A6A', .2, .05)); shoes(b, 'boot', '6A5444'); return b
def rf150a():
    b, h, C = who('rf150a', 'Wh', 'tan', 0, up=30, belly=False, smile=.1); hair(C, 'braid', '1C1618', low=280); earrings(C, 'C9C7CC'); tee(b, 'E8E0D0', tuck=False, hem=960, pattern=stripes('34406A', 44, .4, upright=False)); t = jacket(b, 'A84E2C', open=52, under=None, hem=930, zip=None, pockets=('hip', 'chest'), pattern=mends(('7A7888',), 24, 1, 16)); tote(b, t, '7A5A6A', -1, (130, 44, 120), 900); p = cargos(b, '5E6240', cuffed=False, hem=84, roll=36, pattern=rips('C89A7A')); shoes(b, 'sneaker', '8A2E3E', CREAM, stripe=CREAM); return b
def rf150b():
    b, h, C = who('rf150b', 'Mh', 'dark', 4, up=4, beard='full', bcol='3A3432', smile=0.); inner(b, 'A8A4A8', 'crew', 'hood'); t = jacket(b, '2E3664', open=46, under=None, collar=None, cuff='rib', trim='EADFC8', hem=960, zip=None, armband=lambda c, h, a: lay(c, lin('E4D8BC'), np.ones(len(h)))); sling(b, t, '3A5A98', (130, 58, 84), -1, 890, strap='4A5A80'); p = cargos(b, '55583A'); shoes(b, 'boot', 'C08E4A', '6A4A2E'); return b


def rf151a():
    b, h, C = who('rf151a', 'Wh', 'fair', 1, up=36, belly=False, smile=.2); hair(C, 'updo', '3A2622'); earrings(C); knit(b, '3E7048', sleeve='three', fit=1.4, hem=930); leggings(b, '3E3A42', hem=170, ankles=False); b.bare_legs(230, 20); sandals(b, '26242A', None, 'slide'); return b
def rf151b():
    b, h, C = who('rf151b', 'M', 'dark', 5, up=26, beard='full', bcol='D0CCC8', brow='8A8684', age=.6, smile=.1); hair(C, 'buzz', 'A8A4A2', 1.05); baseball(C, '34406E'); t = tee(b, 'EADFC4', sleeve='three', fit=1.1); t.buttons([1470, 1440, 1410], '8A7A60', r=5); slacks(b, 'C09050', belt=None, fit=1.1); shoes(b, 'loafer', '6A3426', gloss=.6); return b
def hem_print(col, at, h=26): return lambda c, P, b: (lambda z, u: lay(c, lin(col), .95*ramp(np.minimum(np.abs(z-at-h*.55*np.abs((u/34 % 2)-1))-3, np.minimum(np.abs(z-at+h*.5)-2.4, np.abs(z-at-h*.9)-1.8)), .8, -.8)))(b.flat(P[2]), wrap(P, b)[0])
def rf151c():
    b, h, C = who('rf151c', 'W', 'gold', 0, up=30, smile=.1, lipstick='A8433E'); hair(C, 'wavy', '26222A', low=190); earrings(C); t = tee(b, '4A54A0', 'vee', 'three', 1.1, hem=780, flare=26, pattern=hem_print('D0CCE8', 800), armband=armbands(b, (1.2, 1.28), 4, 'D0CCE8', None)); sling(b, t, '8A5230', (64, 28, 52), -1, 950, strap='8A5230'); bangles(b); slacks(b, 'EEE8DC', belt=None, fit=1.3, hem=96, ankles=False, boots=0.); b.bare_legs(230, 20); sandals(b, '7A4A2E', None, 'strappy'); return b
def rf151d():
    b, h, C = who('rf151d', 'Mh', 'pale', 1, up=34, beard='full', bcol='B0602A', brow='A8562A', smile=.2, freckles=40); hair(C, 'curls', 'B8642C', side=14, top=22, nape=12); tee(b, 'A83A3A', fit=1.1, pattern=mix(hem_print('E0B080', 1340), hem_print('4A5A8A', 1290), hem_print('E0B080', 1080), hem_print('4A5A8A', 1040))); shorts(b, '6484AC', hem=560, shoe=100); socks(b, CREAM, 230); shoes(b, 'sneaker', '9A9AA8', CREAM, stripe='4A4A60'); return b


def rf152a():
    b, h, C = who('rf152a', 'Wo', 'dark', 5, up=34, brow='5A5658', smile=.2, age=.2, lipstick='8E3A34'); hair(C, 'bob', '5E5A62', low=70); glasses(C, '7A4A2A', 'square'); earrings(C); inner(b, CREAM, 'shirt', 'shirt', stripes('B8A890', 16, .3)); jacket(b, 'D8A41E', open=44, under=None, hem=940, fit=1.1, zip=None, pockets=('hip',)); jeans(b, '3E5288', belt='6A4028', buckle=GOLD); watch(b, 'C9C7CC'); shoes(b, 'ankle', '7A4226', gloss=.5); return b
def rf152b():
    b, h, C = who('rf152b', 'M', 'fair', 1, up=36, beard='stubble', brow='4A3024', smile=0.); hair(C, 'messy', '4E3426'); t = hoodie(b, '6A2A3C'); backpack(b, t, '34323A', (118, 74, 180), 1270); cargos(b, '5E5A38'); shoes(b, 'sneaker', '7A2A3A', CREAM, stripe=CREAM); return b
def rf152c():
    b, h, C = who('rf152c', 'Wh', 'brown', 2, up=26, belly=False, smile=.1); headscarf(b, C, 'A884C0'); t = dress(b, '3E5484', 260, 'shirt', 'rolled', 1., 90, shoe=90); t.buttons([1380, 1300, 1220, 1140, 1000, 900, 800], GOLD, r=6); t.pocket(98, 1345, (42, 44)); tote(b, t, 'E4D8BC', -1, (110, 32, 120)); bangles(b, both=False); shoes(b, 'sneaker', 'D8D0E0', CREAM, stripe='A884C0'); return b
def rf152d():
    b, h, C = who('rf152d', 'M', 'fair', 5, up=14, brow='B8B4B0', smile=.3, age=.9); hair(C, 'ring', 'D0CCC8'); glasses(C, '8A7A5A', 'square'); slipover(b, 'E0D2B0', 'B8B0BC', 'rolled', hem=930, pattern=mix(CABLE('B8A47E'), argyle('7A3A4A', 'E0D2B0', '5A3A4A', 70, 90))); slacks(b, '6E6872', belt=None, fit=1.2); shoes(b, 'loafer', '5A2E22', gloss=.6); return b


def rf153a():
    b, h, C = who('rf153a', 'W', 'pale', 1, up=36, brow='8E3E22', smile=.2, lipstick='A8433E', freckles=30); hair(C, 'updo', '9A3E1E'); earrings(C); tee(b, 'EEE8DE', 'scoop', 'three', .7, tuck=True, pattern=stripes('34385E', 36, .32, upright=False)); chain(b); b.nobelt = True; s = skirt(b, '3A4478', 420, 110); s.buttons([980, 920, 860, 800, 740, 680, 620, 560], GOLD, r=7) if hasattr(s, 'buttons') else None; watch(b); shoes(b, 'loafer', 'EEE8DE', CREAM); return b
def rf153b():
    b, h, C = who('rf153b', 'Mh', 'tan', 1, up=30, beard='goatee', smile=.5); hair(C, 'back', '1C1618'); t = shirt(b, 'D8C8A4', 'short', tuck=False, hem=930, pattern=mix(checks('8A4A3A', 60, .4), checks('2E2E46', 60, .15))); t.pocket(98, 1345, (42, 44), both=False); watch(b); slacks(b, '3A3842', belt=None, fit=1.2); shoes(b, 'loafer', '5A241E', gloss=.7); return b
def rf153c():
    b, h, C = who('rf153c', 'W', 'dark', 2, up=44, smile=.1, lipstick='7A342E'); hair(C, 'puff', '1A1210', low=.95, n=64); earrings(C); shirt(b, 'A8343C', 'rolled', fit=1.1, buttons='D8A0A0'); chain(b); wide_legs(b, 'ECE2CC', 44, belt='D8C8A4', buckle=GOLD); watch(b, GOLD); shoes(b, 'loafer', '26242A', gloss=.6); return b
def rf153d():
    b, h, C = who('rf153d', 'M', 'brown', 0, up=32, beard='stubble', smile=0.); hair(C, 'side', '1A1618'); glasses(C, '26242A', 'round'); t = shirt(b, 'C0A8DC', 'rolled'); t.pocket(98, 1345, (42, 44), both=False); slacks(b, '9A5E32', belt='4A2A20', buckle='C9C7CC', hem=120, roll=34, trim='E8DCC0', boots=0.); watch(b); shoes(b, 'low', '5A2A22', gloss=.6); return b


def rf154a():
    b, h, C = who('rf154a', 'Wh', 'gold', 3, up=60, belly=False, smile=0.); head_wrap(C, '6A3080', flowers(('E08A2E', 'E0B83A'), 44)); earrings(C); t = hoodie(b, '7A3288', zip=True); backpack(b, t, 'E0D2B0', (120, 84, 160), 1210); leggings(b, '34323E', hem=210, ankles=False, pattern=flowers(('E0705A', 'D84A8A', '5E9A5A'), 96)); b.bare_legs(270, 20); sandals(b, '7A3A98', None, 'slide'); return b
def rf154b():
    b, h, C = who('rf154b', 'M', 'dark', 2, up=36, beard='full', smile=.2); hair(C, 'curls', '1A1210', side=16, top=26, nape=10); t = tee(b, 'EADFCC', sleeve='three', fit=.6); chain(b); p = joggers(b, '4E6A3A'); drawstring(b, p); sling(b, t, '4E5A34', (120, 60, 90), -1, 900, strap='4E5A34'); shoes(b, 'sneaker', 'C8C4C0', CREAM, stripe='7A7A8A'); return b
def rf154c():
    b, h, C = who('rf154c', 'W', 'tan', 0, up=38, smile=0., lipstick='A8433E'); hair(C, 'updo', '241A1E'); earrings(C, r=14); t = tee(b, '46424A', sleeve='elbow' if False else 'short', fit=1.7, hem=880, pattern=tie_print()); tote(b, t, 'E4D8BC', -1, (112, 32, 120)); shorts(b, '7A9AC4', hem=660, shoe=100); wrists_(b); socks(b, CREAM, 220); shoes(b, 'sneaker', 'D8D0DC', CREAM, stripe='7A4A9A'); return b
def tie_print(): return mix(chest_mark('E0702A', 'star', 0, 1270, 80), chest_mark('B83A3A', 'star', 0, 1270, 52), chest_mark('4A7A7A', 'round', 0, 1270, 22))
def wrists_(b, col='8A5A34'): watch(b, col, col); watch(b, col, col, left=False)
def rf154d():
    b, h, C = who('rf154d', 'Mt', 'fair', 5, up=28, beard='full', bcol='C8C4C0', brow='8A8684', age=.5, smile=0.); hair(C, 'buzz', 'A8A4A2', 1.05); baseball(C, '3A4478'); t = knit(b, '6E6A74', sleeve='three', collar='stand', neck='crew', fit=1.2); t.zip(1555, 1420); tote(b, t, '34406A', -1, (100, 34, 120), 960); p = shorts(b, 'B8986A', hem=520, shoe=100); p.cargo(690, (60, 58)); socks(b, CREAM, 230); shoes(b, 'sneaker', '3E4662', CREAM, stripe='C8905A'); return b


def rf155a():
    b, h, C = who('rf155a', 'Wo', 'dark', 2, up=28, brow='6A6668', smile=.4, age=.2, lipstick='7A342E'); hair(C, 'dreads', '7E7A82', low=160); earrings(C); necklace(b); t = dress(b, '4A2A64', 230, 'vee', None, .6, 120, shoe=90, pattern=flowers(('E0702A', 'E0A82E', 'D8443A', '6A8A3A'), 110)); mane(t, C, '7E7A82', 1230, 44, 3., 1.); bangles(b); shoes(b, 'sneaker', 'EEE8E0', CREAM); return b
def rf155b():
    b, h, C = who('rf155b', 'M', 'gold', 3, up=34, smile=.1); hair(C, 'front', '1A171C'); glasses(C, '26242A', 'round'); inner(b, 'EADFC8', 'crew'); jacket(b, '4E6A98', open=46, under=None, hem=930, sleeve='rolled', cuff='roll', zip=None, fit=1.1, pockets=('chest',)); watch(b); slacks(b, '3E3A44', belt=None, hem=170, ankles=False, boots=0., fit=1.2); b.bare_legs(240, 60); shoes(b, 'sneaker', 'B02A30', CREAM, stripe=CREAM); return b
def rf155c():
    b, h, C = who('rf155c', 'Wh', 'fair', 0, up=32, belly=False, brow='4A2E26', smile=.3, lipstick='A83A34'); hair(C, 'bob', '4E2E26', low=72, gap=.62); earrings(C); inner(b, 'E0A81E', 'scoop'); t = shirt(b, 'E0CCB8', 'rolled', tuck=False, open=50, buttons=None, hem=860, pattern=mix(checks('7A2A44', 64, .5))); watch(b, '8A5A34'); slacks(b, '2E7068', belt='6A4028', buckle=GOLD, fit=1.5, hem=130, roll=36); shoes(b, 'sneaker', '34406A', CREAM, stripe=CREAM); return b
def rf155d():
    b, h, C = who('rf155d', 'Mh', 'brown', 4, up=24, beard='full', bcol='D8D4D0', brow='8A8684', age=.4, smile=.3); hair(C, 'short curls', 'C0BCBA', top=12, side=8); polo(b, '7A8A54', fit=1.1); slacks(b, 'C09050', belt=None, fit=1.4, hem=90, ankles=False, boots=0.); b.bare_legs(230, 20); sandals(b, '5A3A28', None, 'strappy'); return b


def rf156a():
    b, h, C = who('rf156a', 'W', 'dark', 2, up=34, smile=0., lipstick='7A342E', brow='5A2A20'); hair(C, 'curls', 'A83A20', side=18, top=30, nape=10); earrings(C); inner(b, 'EADFC4', 'scoop'); chain(b); jacket(b, '34323A', open=46, under=None, collar='shirt', hem=1040, fit=1.2, gloss=.55, cuff='rib', pockets=()); jeans(b, '4E6694', 'flare', belt='3A2A2A'); shoes(b, 'sneaker', 'EEE4D0', CREAM); return b
def rf156b():
    b, h, C = who('rf156b', 'M', 'fair', 0, up=32, beard='stubble', brow='4A3024', smile=.1); hair(C, 'shag', '6A4630', low=30); knit(b, 'EADFC8', fit=1.2, pattern=lambda c, P, b: [lay(c, lin(k), 1.*(np.abs(b.flat(P[2])-z) < 26)) for z, k in ((1470, 'B8443A'), (1412, 'E0A82E'), (1300, '3A6A84'), (1242, 'E0A82E'), (1130, 'B8443A'), (1072, 'E0A82E'))] and None, armband=lambda c, h, a: [lay(c, lin(k), 1.*(np.abs(h-z) < 26)) for z, k in ((90, 'E0A82E'), (190, 'B8443A'), (290, '3A6A84'), (390, 'E0A82E'), (490, 'B8443A'))] and None); jeans(b, '3A3842', 'slim'); shoes(b, 'sneaker', '34323A', CREAM, stripe=CREAM); return b
def rf156c():
    b, h, C = who('rf156c', 'W', 'fair', 3, up=34, smile=.2, lipstick='A8433E'); hair(C, 'bun', '1A171C'); glasses(C, '26242A', 'round'); earrings(C); dress(b, '7A6E6A', 470, 'shirt', None, .6, 70, shoe=200, paint=tights('34303A')); cardigan(b, 'B0482A', 52, 660, 1.5, pattern=CABLE('7A2E1A'), sleeve='rolled'); shoes(b, 'boot', '8A4A2A', '4A2A20', tall=230); return b
def rf156d():
    b, h, C = who('rf156d', 'Mt', 'tan', 1, up=32, beard='full', bcol='5E5A58', brow='3A3230', age=.3, smile=.2); hair(C, 'back', '4E4A4C'); t = polo(b, '7A98CC', fit=.7, tuck=False, trim='34385E'); watch(b); joggers(b, '3E3A42'); shoes(b, 'sneaker', '6E6E80', CREAM, stripe='B8B4C0'); return b


def rf157a():
    b, h, C = who('rf157a', 'W', 'pale', 1, up=38, brow='8E3E22', smile=.7, lipstick='A8433E', freckles=30); hair(C, 'updo', '8E3E1E'); earrings(C); t = coat(b, 'E4B41C', 690, 0, None, 'hood', flare=34, button='B8B4B0', gloss=.75); b.bare_legs(b.real(690)+130, 170, paint=tights('34303E')); shoes(b, 'wellie', '34385E', 'E0B020', trim='E0B020'); return b
def rf157b():
    b, h, C = who('rf157b', 'M', 'dark', 4, up=28, beard='full', bcol='9A9694', age=.3, smile=0.); hair(C, 'buzz', '4A4644', 1.05); beanie(C, '4A4A5E'); t = jacket(b, '2A54C0', open=0, under='4A4650', collar='hood', hem=900, zip='26282E', pockets=('slit',), gloss=.45); shields(b, t, '34385E', GOLD, h=60, both=False); jeans(b, '3A3842'); shoes(b, 'boot', '9A5E34', '4A4A50'); return b
def rf157c():
    b, h, C = who('rf157c', 'Wh', 'brown', 5, up=32, belly=False, brow='8A8684', smile=.4, age=.4); hair(C, 'bun', '8E8A90'); glasses(C, '26242A', 'square'); earrings(C); t = dress(b, '8A2A48', 440, 'crew', 'long', .7, 90, shoe=280); poncho(b, 'C8AEC4', 640, .45, None, None, .8, 'Rain cape', over=t); shoes(b, 'wellie', '4E6048', '3A4A38'); return b
def rf157d():
    b, h, C = who('rf157d', 'M', 'gold', 3, up=36, smile=0.); hair(C, 'spiky', '1A171C'); t = jacket(b, '4A7040', open=0, under=None, collar='hood', cuff='rib', hem=930, fit=1.5, zip=None, pockets=(), gloss=.45); t.zip(1500, 1330); t.patch('Front pouch', lambda u, v: np.maximum(np.abs(u)-105, np.abs(v)-52), 0, 1190, 7, lambda u, v: np.where((np.abs(v-24) < 2)[:, None], lin('26402A'), lin('55804A')), (108, 54), .4); cargos(b, '4E4038', ease=(34, 38, 40, 40, 28)); shoes(b, 'sneaker', '34406A', CREAM, stripe='E0D040'); return b


def rf158a():
    b, h, C = who('rf158a', 'Wh', 'tan', 1, up=32, belly=False, smile=.5, lipstick='A83A34'); hair(C, 'wavy', '2A2024', low=84); earrings(C); inner(b, 'EADFC8', 'crew', 'turtle'); t = coat(b, 'A83058', 330, 24, None, 'hood', flare=26, fit=1.8, puff=74, cuff='rib', glove=('E8DCC4', 40)); slacks(b, '34303A', belt=None); shoes(b, 'boot', '9A2A4A', '5A1A2E'); return b
def rf158b():
    b, h, C = who('rf158b', 'M', 'fair', 5, up=28, beard='full', bcol='D8D4D0', brow='A8A4A0', age=.6, smile=0.); hair(C, 'crop', 'C0BCB8', 1.05); flat_cap(C, '6A5644', True); glasses(C, '8A7A5A', 'round'); t = coat(b, '2E3254', 720, 0, None, 'lapel', flare=16); buttons2(t, [1210, 1120, 1030], 48, GOLD, 10); scarf(b, t, '8A8078', None, 1, 340, 1.2); slacks(b, '6E5E4C', belt=None, fit=1.2, pattern=tweed('4A3E32')); shoes(b, 'boot', '4A3228'); return b
def rf158c():
    b, h, C = who('rf158c', 'W', 'dark', 2, up=30, smile=.1, lipstick='7A342E'); hair(C, 'wavy', '1A1210', 1.05, low=170); beanie(C, '4E6A34'); earrings(C); t = coat(b, 'D8B482', 430, 12, '34303A', 'lapel', flare=46, pattern=tweed('B8925E')); from cast.a118_126 import belt_over; belt_over(b, t, 'C8A070', 'C8A070', 1070, 24); scarf(b, t, '7A2440', None, 1, 340, 1.2); b.bare_legs(b.real(430)+130, 170, paint=tights('34303A')); shoes(b, 'boot', '7A2438', '3A1A22', tall=400, gloss=.6); return b
def rf158d():
    b, h, C = who('rf158d', 'Mt', 'gold', 3, up=30, beard='goatee', smile=0.); hair(C, 'fade', '1A171C'); hoodie(b, '3A4470', fit=1.1); v = Top(b, 'Body warmer', 'E0762A', hem=950, ease=1.5, inner=16, neck='deep', sleeve=None, open=46, tuck=False, puff=66); v.make(arms=False); v.pocket(118, 1085, (12, 50), False); cargos(b, '3A3842', ease=(26, 28, 30, 30, 22)); shoes(b, 'boot', '5E5C6A', '3A3A44', 'E0762A'); return b
