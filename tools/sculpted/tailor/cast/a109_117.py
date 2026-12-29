"""Motorcyclists, car fans, goths, festival goers, mural painters, magicians, dog show handlers, anglers, vintage collectors."""
from dress import *
from prints import check_sleeve, paint_marks, swirls, tie_dye
from extras import respirator
from cast.a039_047 import biker
from cast.a057_063 import bangles
from cast.a048_056 import RUB
GOLD, BLK, HIDE = 'E0A93A', '34323A', '2E2C32'
def hide(b, col=HIDE, **k): return pants(b, col, k.pop('ease', (6, 7, 9, 11, 9)), gloss=.55, fold=k.pop('fold', .5), hem=k.pop('hem', 210), boots=0., ankles=False, **k)
def buckled(b, col='26242A', tall=290): shoes(b, 'ankle', col, tall=tall, trim=None, gloss=.55)
def number_band(b): return armbands(b, (.36,), 34, 'F0ECE6', None)
def top_hat(C, col, ribbon): brimmed(C, col, ribbon, 44, 128, 12, 0, name='Top hat', gloss=.4)


def rf109a():
    b, h, C = who('rf109a', 'W', 'tan', 0, up=32, smile=0., lipstick='8E3A3A'); hair(C, 'wavy', '1C1618', low=165); earrings(C, 'C9C7CC'); inner(b, '26242A', 'scoop'); t = biker(b, '8E2430', open=52, hem=1060); mane(t, C, '1C1618', 1280, wave=8); chain(b, 'C9C7CC'); hide(b, belt='26242A'); buckled(b); return b
def rf109b():
    b, h, C = who('rf109b', 'Mh', 'pale', 5, up=20, beard='full', bcol='D0CAC4', brow='A8A29C', age=.5, smile=0.); hair(C, 'long', 'BEB8B2', 1.05, low=110); bandana(C, 'A82A34'); shirt(b, HIDE, 'long', tuck=True, gloss=.5, fit=1.1); v = Top(b, 'Denim waistcoat', '4A6696', hem=960, ease=1.5, inner=15, neck='deep', sleeve=None, open=54, tuck=False, fold=.5); v.make(arms=False); v.collar('shirt'); v.pocket(104, 1350, (44, 46)); p = pants(b, '34323A', (22, 24, 26, 26, 20), gloss=.4, hem=110, boots=1.1, belt='26242A'); kneepads(b, p, '3A383E', '34323A') if 0 else None; shoes(b, 'boot', '5A3E30', '2E2622'); return b
def rf109c():
    b, h, C = who('rf109c', 'W', 'dark', 2, up=34, smile=.1); hair(C, 'curls', '1A1210', side=22); earrings(C); t = Top(b, 'Suit', 'E0A820', hem=1026, ease=.5, neck='shirt', sleeve='long', arm=.5, fold=.5, gloss=.5, pattern=side_panels('2E2C32', 40, 130), armband=armbands(b, (.02, 1.02), 46, '2E2C32', None)); b.neck(); t.make(); t.collar('stand'); t.zip(1462); p = pants(b, '2E2C32', (8, 9, 11, 12, 10), gloss=.5, fold=.4, hem=220, boots=0., ankles=False, belt='26242A', pattern=sidestripe('E0A820', 30)); kneepads(b, p, '4A4850'); buckled(b, tall=300); return b
def rf109d():
    b, h, C = who('rf109d', 'M', 'fair', 3, up=34, smile=0.); hair(C, 'under', 'A8A6AE'); inner(b, '34323A'); biker(b, '2E40A0', open=46, hem=1000, glove=('26242A', 20)); hide(b, '3A3840', ease=(14, 15, 17, 18, 14), fold=.8, belt='26242A'); buckled(b, '2E2A2C'); return b


def rf110a():
    b, h, C = who('rf110a', 'W', 'brown', 0, up=34, smile=.3, lipstick='8E3A34'); hair(C, 'curly', 'A8622E', low=165); earrings(C, r=16); tank(b, 'B02A38', 'scoop', .5, tuck=True) if 0 else inner(b, 'B02A38', 'scoop'); t = jacket(b, '56709A', open=60, under=None, collar='shirt', cuff='roll', sleeve='three', hem=1080, zip=None, pockets='chest'); mane(t, C, 'A8622E', 1250, wave=10); chain(b); jeans(b, '56709A', 'flare', belt='6A4028', buckle='D9B25A'); bangles(b); heels(b, 'D8A848'); return b
def rf110b():
    b, h, C = who('rf110b', 'M', 'fair', 1, up=34, brow='1E1A1C', smile=0.); hair(C, 'quiff', '1C181C'); glasses(C, '26242A', 'square', lens='26242A'); tee(b, 'EEE8DE', fit=.6, tuck=True, ink=tattoo('8A3A40', .9)); chain(b, 'C9C7CC'); p = jeans(b, '34406A', 'straight', belt='6A4028', buckle='D9B25A', roll=48, hem=130, boots=0., ankles=False); keys(b, p, -100); wallet_chain(b, p); watch(b, 'C9C7CC'); shoes(b, 'boot', '6A3A2A', 'C8A878'); return b
def rf110c():
    b, h, C = who('rf110c', 'W', 'fair', 3, up=28, smile=.1); hair(C, 'bob', '1C171C', low=92); earrings(C, 'C9C7CC'); jacket(b, '34323A', open=26, under=('3A3840', 'crew'), collar='stand', cuff='rib', hem=1010, pockets='', pattern=panel('D8407A', 'EEEAE4', 1600, 1360), armband=check_sleeve(), ccol='D8407A'); cargos(b, '3E3C44', belt='26242A'); shoes(b, 'sneaker', 'D8D4DA', 'EEEAE4', stripe='D8407A'); return b
def rf110d():
    b, h, C = who('rf110d', 'Mh', 'dark', 6, up=26, beard='full', bcol='B0ACAA', brow='5A5654', age=.4, smile=.1); hair(C, 'short curls', '9A9694', top=12, side=9); glasses(C, 'C9A050', 'square', lens='A87A3A'); shirt(b, '34409A', 'short', tuck=False, hem=880, fit=1.2, pattern=lambda c, P, b: lay(c, lin('EEE4D0'), ramp(np.abs(np.abs(P[0])-74)-24, 1, -1)*(P[1] > b.centre(P[2]))*(b.flat(P[2]) < 1470)), armband=cufftape(b, 'EEE4D0', .5, 4)); slacks(b, '46404A', fit=1.4); watch(b, GOLD); shoes(b, 'low', 'EEE6D8', '5A3426', toe='6A3A2A'); return b


LACE = flowers(('4A464E', '55505A'), 40)
def rf111a():
    b, h, C = who('rf111a', 'W', 'pale', 3, up=34, smile=-.1, lipstick='3A1E2A'); hair(C, 'shag', '241E26', low=165); t = dress(b, '2E2A30', 800, 'crew', 'long', .3, 70, legs=True, shoe=200, pattern=mix(LACE, lambda c, P, b: [lay(c, lin('4A2448'), 1.*(b.flat(P[2]) < 1010)), lay(c, lin('241E26'), .85*ramp((b.flat(P[2]) % 62), 54, 60)*(b.flat(P[2]) < 1010))] and None), paint=lambda c, P: lay(c, lin('34303A'), .85*np.ones(len(c)))); mane(t, C, '5A2A7A', 1330, wave=7); necklace(b, 'C9C7CC', 3, 1440); shoes(b, 'boot', '26242A', 'C9C7CC' if 0 else '1E1C20', tall=250); return b
def rf111b():
    b, h, C = who('rf111b', 'Mt', 'dark', 2, up=26, beard='goatee', smile=-.1); g = hair(C, 'back', '241816', top=11, side=8); inner(b, '7A2430', 'crew', 'turtle', pattern=CABLE('5A1822')); t = coat(b, HIDE, 300, 52, None, 'lapel', flare=52, gloss=.75); mane(t, C, '241816', 1290, 26, wave=2, wide=.8); chain(b, 'C9C7CC'); slacks(b, '34323A', belt='26242A', hem=200, ankles=False, boots=0.); buckled(b); return b
def rf111c():
    b, h, C = who('rf111c', 'Wh', 'tan', 0, up=30, smile=0., belly=False, lipstick='6A1E2E'); hair(C, 'bob', '1C171C', low=92); earrings(C, 'C9C7CC'); t = dress(b, '6A1A34', 430, 'crew', 'three', .5, 6, gloss=.5, armband=armbands(b, (.5,), 400, '2E2A30', None), pattern=mix(panel('2E2A30', None, 1600, 1400), panel('2E2A30', None, 490, 0)), paint=tights('46343A')); necklace(b, 'C9C7CC', 5, 1440); bangles(b, 'C9C7CC'); heels(b); return b
def rf111d():
    b, h, C = who('rf111d', 'Ms', 'pale', 1, up=30, brow='8A7040', smile=-.1); hair(C, 'messy', 'D8BC78'); t = knit(b, '3E3A40', fit=1.6, hem=930, pattern=mix(tweed('55505A'), dirt('221E24', .3, .05)), collar=None); necklace(b, 'C9C7CC', 3, 1400); cargos(b, '34323A', pattern=lambda c, P, b: lay(c, lin('55525A'), ramp(np.abs(P[2]-b.N[2]-90)-9, 1, -1)), hem=230, boots=0., ankles=False); wrists(b); buckled(b); return b
def wrists(b, col='26242A'): watch(b, col, col); watch(b, col, col, left=False)


def rf112a():
    b, h, C = who('rf112a', 'Wt', 'brown', 2, up=36, smile=.3, lipstick='8E3A5A'); hair(C, 'dreads', '9A78C8', low=165); earrings(C, r=14); t = tank(b, 'A070C8', 'scoop', .5, tuck=True, gloss=.5, pattern=sequins('E8D0F4')); mane(t, C, '9A78C8', 1200, wave=2); chain(b); shorts(b, 'B8B6BE', hem=700, shoe=240, gloss=.7); wrists(b, 'B890D8'); shoes(b, 'boot', 'C8DC1E', '34323A', tall=240); return b
def rf112b():
    b, h, C = who('rf112b', 'Mt', 'tan', 1, up=32, beard='goatee', smile=.1); hair(C, 'curls', '1C1618', side=14, top=22); glasses(C, '26242A', 'square', lens='26242A'); shirt(b, '3A3466', 'short', open=44, tuck=False, hem=940, under='EEE4D0', pattern=flowers(('E0702A', 'E8B888'), 96, leaf='4A6A5A'), ink=tattoo('34343E', .7)); p = shorts(b, '3E3A46', hem=600, shoe=150); p.cargo(720, (60, 62)); fanny(b, p, '7A4A9A', 0); wrists(b, 'C8B030'); socks(b, 'EEEAE4', 230); shoes(b, 'sneaker', '6A4A9A', 'EEEAE4', stripe='EEEAE4', tall=130); return b
def rf112c():
    b, h, C = who('rf112c', 'W', 'fair', 1, up=36, brow='7A4A2A', smile=.5, lipstick='B0504A'); hair(C, 'curly', '8E4A24', low=165); [flower(C, q, a, .92) for q, a in (('E0B030', 0.), ('C86AA8', .5), ('F0E8E0', -.5), ('D8602A', 1.05), ('9A5AB8', -1.05), ('E0B030', 1.6), ('C86AA8', -1.6))]; t = tee(b, 'E8DCC4', 'vee', 'short', .8, tuck=True, pattern=flowers(('D0C0A0', 'D8CAB0'), 40)); mane(t, C, '8E4A24', 1290, wave=9); necklace(b, GOLD, 5, 1400); b.nobelt = True; skirt(b, '7A2E6A', 230, 90, pattern=mix(swirls(('D8702A', 'E0A030', '4A2A6A'), 130), flowers(('E08A2A', 'C84A3A'), 90)), shoe=200); bangles(b); shoes(b, 'ankle', '6A4028'); return b
def rf112d():
    b, h, C = who('rf112d', 'Mt', 'gold', 4, up=18, beard='goatee', smile=.1); hair(C, 'buzz', 'E0D0A0'); tee(b, 'D8602A', fit=1.4, hem=920, pattern=tie_dye()); cargos(b, '5E6638', ease=(28, 32, 34, 32, 26)); wrists(b, 'A070C8'); shoes(b, 'sneaker', 'D8D0C0', 'EEEAE4', stripe='E0B030'); return b


P1 = paint_marks()
def rf113a():
    b, h, C = who('rf113a', 'W', 'dark', 2, up=44, smile=.3); hair(C, 'puff', '2E4A9A', low=.6, n=74); earrings(C, r=14); t = tee(b, 'E08A2A', tuck=True, glove=('4A4448', 30)); dungarees(b, t, '4A6496', rags=P1, hem=150, boots=0., roll=40, ankles=False); shoes(b, 'sneaker', 'E8E0D0', 'EEEAE4', stripe='E0A030', tall=140); return b
def rf113b():
    b, h, C = who('rf113b', 'M', 'gold', 3, up=30, beard='goatee', smile=0.); hair(C, 'topknot', '1E191C'); t = hoodie(b, '46424A', fit=1.5, hem=940, sleeve='three', pattern=paint_marks(much=.14)); respirator(b, t, 'B88AA8', 'C8C0C8'); cargos(b, '6A6040', pattern=P1); wrists(b); shoes(b, 'boot', '46383A', '2A2426'); return b
def rf113c():
    b, h, C = who('rf113c', 'Wh', 'fair', 1, up=38, brow='8A4424', smile=.1, belly=False, lipstick='A8433E'); hair(C, 'updo', 'A84A20'); bandana(C, 'A82A3A', knot='front'); glasses(C, '26242A', 'square'); earrings(C); coat(b, '7A7E5E', 780, 50, ('E8DCC8', 'scoop'), 'shirt', cuff='roll', sleeve='rolled', flare=22, pattern=P1); jeans(b, '46404A', 'loose', belt='26242A', roll=44, hem=150, boots=0., ankles=False, pattern=P1); watch(b); shoes(b, 'boot', '7A4E30', '3A2A22'); return b
def rf113d():
    b, h, C = who('rf113d', 'Ms', 'fair', 3, up=30, smile=0.); hair(C, 'messy', 'B8B6BC', 1.05); beanie(C, '34323A'); jacket(b, '5E3A78', open=44, under='E8E0D4', collar='stand', cuff='rib', hem=990, fit=1.7, pockets='slit', pattern=P1); chain(b, 'C9C7CC'); cargos(b, '3A3840', ease=(36, 40, 40, 34, 26), pattern=paint_marks(much=.16)); shoes(b, 'sneaker', 'D8D0DA', 'EEEAE4', stripe='7A4A9A'); return b


PLUM = '55207A'
def rf114a():
    b, h, C = who('rf114a', 'W', 'dark', 2, up=130, crown=1720, smile=.2, lipstick='8E2A3A'); hair(C, 'curls', '1A1210', 1.05, side=24, top=4, nape=24); top_hat(C, PLUM, GOLD); earrings(C); v = slipover(b, PLUM, 'EEE8E0', None, tie='bow:26242A', buttons=GOLD, hem=1000); coat(b, PLUM, 480, 58, None, 'lapel', fit=1.3, inner=14, flare=14, glove=('ECE8E4', 30), pattern=piping(GOLD, 62, (1240, 480), 3), armband=cufftape(b, GOLD, 1.72, 6)); slacks(b, PLUM, belt=None, fit=.6); heels(b); return b
def rf114b():
    b, h, C = who('rf114b', 'Mh', 'pale', 5, up=80, crown=1720, beard='walrus', bcol='C8C4C2', brow='8A8684', age=.5, smile=.5); hair(C, 'curls', 'C0BCBA', 1.05, side=14, top=4, nape=14); brimmed(C, '34323A', '26242A', 38, 74, 16, 0, name='Bowler'); v = slipover(b, '9A2430', 'EEEAE6', None, tie='bow:9A2430', buttons=GOLD, hem=980, pattern=flowers(('7A1822', 'B83A40'), 40)); jacket(b, '34323A', open=70, under=None, collar='lapel', cuff='coat', hem=850, fit=1.4, inner=14, zip=None, pockets='hip'); slacks(b, '34323A', belt=None, fit=1.3, pattern=stripes('6A6872', 18, .09)); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf114c():
    b, h, C = who('rf114c', 'W', 'fair', 3, up=30, smile=0., lipstick='B02A34'); hair(C, 'bob', '1A161A', low=92); t = dress(b, 'A81E2A', 740, 'vee', 'three', .8, 14, gloss=.55, pattern=mix(sequins('F0A0A0'), bands((1050,), 10, '7A141E', None)), paint=tights('3E363C')); t.collar('lapel', '26242A'); buttons2(t, [1120, 1060], 40, GOLD, 9); bangles(b); heels(b); return b
def rf114d():
    b, h, C = who('rf114d', 'M', 'brown', 4, up=52, beard='goatee', smile=.1); hair(C, 'curls', '1C1614', 1.05, side=16, top=4, nape=16); brimmed(C, '8A868C', '34323A', 38, 58, 8, 10); ck = checks('8A8490', 60, .2); v = slipover(b, '5A5460', '3E3C44', 'rolled', tie='8A2430', buttons='C9A050', hem=985, pattern=ck); slacks(b, '3A3840', belt=None); watch(b, GOLD); shoes(b, 'boot', '5A3228', '2E2220'); return b


def rf115a():
    b, h, C = who('rf115a', 'Wh', 'pale', 5, up=46, smile=.6, belly=False, brow='A89A80', lipstick='C04A50'); hair(C, 'curls', 'E8DCC0', side=38, top=36, nape=34); earrings(C); t = blazer(b, '7AB094', 'EEE6D6', None, button=GOLD, hem=900, pattern=mix(tweed('9AC8B0'), piping('EEE6D6', 8, (1240, 900), 3)), armband=number_band(b)); necklace(b, 'EEE8DE', 11, 1450); b.nobelt = True; skirt(b, '7AB094', 500, 6, pattern=tweed('9AC8B0')); sling(b, t, '5A3E30', (40, 26, 44), -1, 1010) if 0 else None; bangles(b); shoes(b, 'loafer', 'E8E0D0', 'C8B898'); return b
def rf115b():
    b, h, C = who('rf115b', 'M', 'dark', 2, up=34, beard='goatee', smile=.3); hair(C, 'curls', '1A1210', side=16, top=26); glasses(C, 'C9A050', 'round'); blazer(b, 'A8845A', 'EEEAE4', 'bow:7A2442', square='7A2442', pattern=herring('86643E'), armband=number_band(b)); slacks(b, '7A7078', belt=None); shoes(b, 'low', '6A2E28', gloss=.7); return b
def rf115c():
    b, h, C = who('rf115c', 'W', 'brown', 0, up=30, smile=.1, lipstick='7E2A34'); hair(C, 'bun', '1A1412'); earrings(C); inner(b, '26242A', 'scoop'); blazer(b, '7A2EA0', None, open=36, button=None, collar=None, armband=number_band(b)); chain(b); wide_legs(b, '7A2EA0', 66).belt_on('26242A', 'D9B25A', 16, 1.); shoes(b, 'low', '26242A', gloss=.7); return b
def rf115d():
    b, h, C = who('rf115d', 'Mh', 'fair', 5, up=28, brow='A8A4A6', age=.5, smile=.6); hair(C, 'side', 'C8C6CA'); glasses(C, '26242A', 'square'); blazer(b, '34386A', 'EEEAE6', 'E0B030', square='E0B030', button=GOLD, armband=number_band(b)); slacks(b, '34386A', belt=None, fit=1.2); shoes(b, 'loafer', '6A2E22', gloss=.75, stripe='D9B25A'); return b


def rf116a():
    b, h, C = who('rf116a', 'Wt', 'dark', 2, up=28, smile=.2); hair(C, 'pony', '1A1210', 1.05, low=330, n=30); baseball(C, 'A83A44'); earrings(C); shirt(b, '8E3A48', 'rolled', tuck=False, hem=930, pattern=checks('E8DCC8', 56, .35)); utility(b, 'C0A87A', 60); cargos(b, '66683A'); watch(b); shoes(b, 'boot', '9A6A40', '3A2E26'); return b
def rf116b():
    b, h, C = who('rf116b', 'Mo', 'fair', 6, up=44, beard='full', bcol='C8C4C2', brow='8A8684', age=.5, smile=0.); hair(C, 'crop', 'B8B4B2', 1.05); bucket(C, '6E7048', '55583A'); glasses(C, '6A6872', 'round'); shirt(b, 'E8DEC8', 'rolled', tuck=False, hem=920); utility(b, '5E6636', 60); cargos(b, '6A6064'); wrists(b); shoes(b, 'boot', '9A6A40', '3A2E26'); return b
def rf116c():
    b, h, C = who('rf116c', 'W', 'tan', 0, up=32, smile=.2); hair(C, 'puff', '5A3A28', 1.0, low=.8, n=60); sun_visor(C, '3E52A0'); earrings(C); hoodie(b, 'E0B820', open=24, under='D8D4D4', hem=1000, sleeve='three'); p = shorts(b, '34406E', hem=680, shoe=80); fanny(b, p, '3A3E50', 0); watch(b); shoes(b, 'sneaker', 'C8C4BC', 'EEEAE4', stripe='E0B030'); return b
def rf116d():
    b, h, C = who('rf116d', 'Mt', 'fair', 1, up=28, beard='stubble', smile=.2, brow='34241E'); hair(C, 'curls', '34241E', 1.05, side=18, top=6, nape=20); baseball(C, '6A6E48'); tank(b, 'C85A2A', 'crew', .7, tuck=False, hem=940); v = Top(b, 'Denim waistcoat', '56709A', hem=960, ease=1.4, inner=13, neck='deep', sleeve=None, open=46, tuck=False, fold=.6); v.make(arms=False); v.collar('shirt'); v.pocket(104, 1350, (44, 46)); p = shorts(b, '66683A', hem=580, shoe=300); p.cargo(700, (60, 62)); watch(b); shoes(b, 'wellie', '4A4C52', trim='E0B030'); return b


def rf117a():
    from cast.a118_126 import belt_over
    red, leather, pearl = 'BA202D', '961828', 'FFF0D8'
    from vintage_hair import style
    from vintage_dress import fit
    from vintage_purse import purse
    features = [((48,-132,20,15),(2.4,3,2)), ((47,-191,21,21),(-4,0,1)),
                ((0,-178,23,10),(2,3.5,0)), ((0,-216,18,12),(-1,3,3)),
                ((45,-104,9,8),(1,0,2.3))]
    b, h, C = who('rf117a', 'W', 'brown', 2, up=48, smile=.30, k=1.08,
                  features=features, eyes='28160F', brows=(3.5,.94,3.2), blush=.45,
                  lipstick='B71026', open=.48, lashes=True, vary=.22)
    style(b,C)
    t = fit(b,red,pearl)
    t.buttons([1325,1265,1205,1145], pearl, r=8)
    belt_over(b, t, leather, GOLD, 1110, 25)
    t.patch('Buckle inset', lambda u,v: np.maximum(abs(u)-17, abs(v)-19),
            0, 1110, 4, leather, (19, 21), lift=10)
    a = np.linspace(0, 2*np.pi, 181)
    r = b.nr+4
    strand = np.c_[r*np.sin(a), b.mid+r*np.cos(a), b.real(1532-23*np.cos(a))]
    b.rope('Pearl choker', [(strand, 6.5+2.2*np.cos(a*24))], pearl, .52, 0., 'chest', 920)
    bangles(b)
    heels(b, red)
    x, f = b.leg_line(149)
    w, d = b.leg_r(149)
    a = np.linspace(0, 2*np.pi, 43)
    b.rope('Ankle straps', [(np.c_[s*(x+(w+2)*np.cos(a)), f+(d+2)*np.sin(a), 149+0*a], 7)
                            for s in (-1, 1)], leather, .6, 0., 'shin', 400)
    purse(b,t)
    from vintage_dress import silhouette, finish_portrait
    silhouette()
    finish_portrait()
    return b

def rf117b():
    b, h, C = who('rf117b', 'Mo', 'pale', 5, up=34, beard='walrus', bcol='E4E0DE', brow='B8B4B2', age=.6, smile=0.); hair(C, 'crop', 'D8D4D2', 1.05); flat_cap(C, '9A7E58', True); glasses(C, 'C9A050', 'round'); hb = herring('5A4030'); blazer(b, '7E5E44', 'EEE4D4', '7A2430', square='7A2430', pattern=hb); slacks(b, '7E5E44', belt=None, pattern=hb, roll=30, hem=100); shoes(b, 'low', '5A3024', gloss=.65); return b
def rf117c():
    b, h, C = who('rf117c', 'W', 'fair', 1, up=66, smile=.1, lipstick='D08078', brow='3A2620'); hair(C, 'updo', '3A2420', top=44, side=16); glasses(C, 'EEEAE4', 'square', lens='34303A'); earrings(C, 'EEEAE4', r=13); t = dress(b, 'C84A6A', 720, 'crew', None, .7, 44, pattern=swirls(size=250), collar='stand', shoe=280); wrists(b, 'EEEAE4'); shoes(b, 'wellie', 'EEE8E0', 'D8D0C4', gloss=.75); return b
def rf117d():
    b, h, C = who('rf117d', 'Mt', 'tan', 4, up=40, beard='tash', smile=.1); hair(C, 'quiff', '1A1618'); shirt(b, '1E9A9E', 'short', fit=1.1, pattern=lambda c, P, b: lay(c, lin('EEE4D0'), ramp(np.abs(np.abs(P[0])-74)-24, 1, -1)*(P[1] > b.centre(P[2]))*(b.flat(P[2]) < 1460)), armband=cufftape(b, '34323A', .5, 14), under='EEE8E0', open=14); slacks(b, '3E3A44', belt='26242A', fit=1.4, roll=32, hem=96); watch(b, GOLD); shoes(b, 'low', '26242A', 'EEE4D0', toe='EEE8DC'); return b
