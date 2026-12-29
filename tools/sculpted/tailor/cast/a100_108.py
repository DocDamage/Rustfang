"""Pest control, beach, surfers, yacht guests, gym, yoga, roller dancers, BMX riders and streetball players.
Swimwear and bare torsos on the sheets are dressed here in swim dresses, rash vests and fitted tops."""
from dress import *
from extras import barefeet, dust_mask, respirator, skates, sprayer
from cast.a057_063 import bangles
from cast.a048_056 import RUB
GOLD, BLK, NAVY = 'E0A93A', '34323A', '2E3458'
def straw(C, ribbon='34406A', wide=104): brimmed(C, 'D8B87C', ribbon, wide, 56, -8, 4, name='Straw hat')
def trunks(b, col, pattern=None, hem=600, edge=None, **k): return shorts(b, col, hem=hem, shoe=60, pattern=mix(pattern, bands((hem+16,), 8, edge, None) if edge else None), **k)
def hoops(b, col, line='EEE8DC', hem=570, shoe=60): return shorts(b, col, hem=hem, shoe=shoe, ease=(26, 28, 34, 38, 34), pattern=mix(bands((hem+18,), 5, line, None), sidestripe(line, 6)))
def jersey(b, col, trim=None, pattern=None, over=False, hem=930):
    """A loose basketball vest, alone or over a tee."""
    if not over: return tank(b, col, 'tank', 1.3, hem=hem, trim=trim, pattern=pattern)
    v = Top(b, 'Jersey', col, hem=hem, ease=1.3, inner=9, neck='tank', sleeve=None, tuck=False, fold=.8, trim=trim, pattern=pattern); v.make(arms=False); return v
def wrists(b, col): watch(b, col, col); watch(b, col, col, left=False)


def rf100a():
    b, h, C = who('rf100a', 'Wt', 'brown', 2, up=30, smile=.5); hair(C, 'puffs', '1E1412', 1.05); baseball(C, 'E0B820'); earrings(C); t, p = coverall(b, 'C0A07A', sleeve='rolled', under='34344A', glove=('E0B820', 60), belt='26242A', legs=dirt('8A6A4A', .3)); sprayer(b, t); shoes(b, 'boot', '34302E'); return b
def rf100b():
    b, h, C = who('rf100b', 'M', 'fair', 6, up=30, beard='full', bcol='A86A3A', brow='8A5430', smile=0.); hair(C, 'crop', '9A5A30', 1.05); baseball(C, '55663E'); t, p = coverall(b, '6A7A4E', sleeve='rolled', belt='4A3226'); sprayer(b, t, 'DAD2C4'); respirator(b, t); shoes(b, 'boot', '5E3E2C'); return b
def rf100c():
    b, h, C = who('rf100c', 'W', 'gold', 3, up=32, smile=0.); hair(C, 'pony', '1C171C', low=300, n=30); earrings(C); t = polo(b, '34489A', tuck=True, trim='8A9AD0', glove=('4A4850', 14)); dust_mask(b, t); cargos(b, '46444E', belt='26242A'); shoes(b, 'sneaker', '5E5468', '34323A', stripe='8A7AA0'); return b
def rf100d():
    b, h, C = who('rf100d', 'Mt', 'olive', 4, up=26, beard='full', smile=0.); beanie(C, '34406A'); t, p = coverall(b, 'E8E4E0', collar='hood', glove=('1E7A74', 70), cargo=False, legs=dirt('C8A880', .25)); respirator(b, t); shoes(b, 'boot', '6A4430'); return b


def rf101a():
    b, h, C = who('rf101a', 'W', 'tan', 0, up=34, smile=.4, lipstick='A8504A'); hair(C, 'curly', '3A2420', low=165); shades_up(C, 'C9A050'); earrings(C, r=14); t = dress(b, '1E9A9A', 640, 'scoop', None, .6, 70); mane(t, C, '3A2420', 1260, wave=9); chain(b); bangles(b); barefeet(b, 'C89A5A', 'D8A848', 'strappy'); return b
def rf101b():
    b, h, C = who('rf101b', 'Mh', 'fair', 4, up=10, beard='short', bcol='A8A09A', brow='6A5A4E', age=.3, smile=.1); hair(C, 'ring', '6A5444'); glasses(C, '26242A', 'square', lens='26242A'); shirt(b, 'E8E0D0', 'short', tuck=False, hem=900, open=50, under='ECE8E2', fit=1.3, pattern=stripes('6A8AB4', 44, .42)); trunks(b, 'A82A34', flowers(('F0E4D0', 'E8C8A0'), 110, leaf='4A6A4A'), 600); watch(b, GOLD); flipflops(b, '3A2A26'); return b
def rf101c():
    b, h, C = who('rf101c', 'Wt', 'pale', 1, up=34, brow='8A4424', smile=.4, freckles=30, lipstick='B03A3A'); hair(C, 'curly', 'B04A1E', 1.05, low=165); straw(C); t = tank(b, '2E3464', 'scoop', .5, tuck=True, pattern=spots('EEE8E0', 40, 7)); mane(t, C, 'B04A1E', 1300, wave=9); b.nobelt = True; skirt(b, 'E0B830', 420, 44, pattern=spots('F0E0A0', 70, 9)); watch(b, GOLD); barefeet(b, 'C8A070', 'EEE8DC', 'strappy', thick=30); return b
def rf101d():
    b, h, C = who('rf101d', 'Mt', 'dark', 2, up=24, beard='goatee', smile=.1); hair(C, 'fade', '1A1210'); tank(b, 'EEEAE4', fit=.3); chain(b, 'D8D4D0'); trunks(b, 'E0B820', hem=660, edge='EEEAE4'); barefeet(b, '26242A', '34323A', 'slide', thick=20); return b


SUIT = '34364A'
def rf102a():
    b, h, C = who('rf102a', 'W', 'tan', 1, up=34, brow='9A7A48', smile=.3); hair(C, 'wavy', 'D0A860', low=165); t = tank(b, 'E0685E', 'scoop', .15, tuck=True); mane(t, C, 'D0A860', 1300, wave=8); chain(b); p = leggings(b, SUIT, hem=100, pattern=sidestripe('E0604E', 3)); tied(b, p, SUIT); bangles(b, '6A4A34'); barefeet(b); return b
def rf102b():
    b, h, C = who('rf102b', 'Mt', 'tan', 4, up=36, beard='goatee', smile=.1); hair(C, 'topknot', '1C1616'); tank(b, '34323A', fit=.25, ink=tattoo('2A2A34', 1.)); necklace(b, 'E0D0B0', 5, 1420); trunks(b, '1E8A9E', flowers(('F0E8D8', 'E8DCC0'), 110, leaf='146A7A'), 560); wrists(b, '4A342A'); barefeet(b); return b
def rf102c():
    b, h, C = who('rf102c', 'Ws', 'gold', 3, up=30, smile=.1); hair(C, 'shag', '1C171C', low=120); t = tee(b, '4E2E78', sleeve='short', fit=.15, tuck=True, arm=.3, pattern=side_panels('D8409A', 50, 110), armband=armbands(b, (.3,), 60, 'D8409A', None), gloss=.4); t.zip(1462, 1300); shorts(b, '4E2E78', hem=640, shoe=60, ease=(3, 3, 4, 5, 6), fold=.2, gloss=.4, pattern=sidestripe('D8409A', 16)); wrists(b, '34323A'); barefeet(b); return b
def rf102d():
    b, h, C = who('rf102d', 'Mo', 'fair', 6, up=32, brow='A8A4A2', age=.6, smile=0.); hair(C, 'curls', 'C0BCBA', side=24); k = knit(b, '1E6A6E', collar='stand', fit=.2, tuck=True, arm=.3, pattern=mix(panel('34363E', None, 1440, 1180) if 0 else None, side_panels('2A5A5E', 60, 100)), gloss=.4); leggings(b, '1E6A6E', hem=80, pattern=mix(knees('34363E'), sidestripe('C8C0A0', 2))); barefeet(b); return b


def rf103a():
    b, h, C = who('rf103a', 'W', 'brown', 2, up=44, smile=.1, lipstick='8E3A3A'); hair(C, 'curly', '1E1412', 1.05, low=110); straw(C, 'E8D8B0', 96); earrings(C, r=14); tank(b, 'EEE6D6', 'vee', .5, tuck=True); wide_legs(b, 'EEE6D6', 74).belt_on(GOLD, 'F0C860', 22, 2., False); bangles(b); barefeet(b, 'C89A4A', GOLD, 'slide', thick=34); return b
def rf103b():
    b, h, C = who('rf103b', 'M', 'fair', 6, up=30, brow='6A6668', smile=.3, age=.2); hair(C, 'back', '7E7A7E'); glasses(C, '6A4A2A', 'square'); inner(b, 'EEEAE4', 'shirt', 'shirt'); blazer(b, '34406E', None, open=38, button=None, collar=None, square='EEEAE4'); slacks(b, 'E8DCC4', belt='6A4028', buckle='D9B25A', roll=30, hem=100); watch(b); shoes(b, 'loafer', '6A4028', 'EEEAE0', stripe='C8A070'); return b
def rf103c():
    b, h, C = who('rf103c', 'W', 'tan', 0, up=44, smile=.2, lipstick='A8433E'); hair(C, 'curly', '34201C', 1.05, low=165); straw(C, 'EEE0C0', 104); earrings(C); t = dress(b, 'E8CC48', 110, 'vee', None, .4, 60, pattern=bands((1050,), 12, 'C8A430', None)); mane(t, C, '34201C', 1290, wave=9); chain(b); bangles(b); barefeet(b, 'A8703A', 'C08A4A', 'strappy'); return b
def rf103d():
    b, h, C = who('rf103d', 'Mh', 'tan', 5, up=32, beard='full', bcol='E0DCDA', brow='B8B4B2', age=.5, smile=.3); hair(C, 'curls', 'D8D4D2', side=18, top=18); glasses(C, '26242A', 'square', lens='26242A'); polo(b, 'EEE8DC', tuck=False, hem=920, trim=NAVY, pattern=stripes(NAVY, 44, .45, False)); shorts(b, 'E0604E', hem=590, shoe=80); watch(b); shoes(b, 'loafer', '6A4028', 'EEEAE0'); return b


def rf104a():
    b, h, C = who('rf104a', 'Wt', 'tan', 0, up=34, smile=.1); hair(C, 'pony', '1E1818', low=290, n=34); earrings(C); tank(b, '7A1E3A', 'tank', .15, tuck=True); chain(b); shorts(b, '7A1E3A', hem=700, shoe=70, ease=(3, 3, 4, 6, 8), fold=.2, gloss=.35, pattern=sidestripe('EEE8E0', 5)); watch(b); shoes(b, 'sneaker', '8A2A44', 'EEEAE4', stripe='EEEAE4'); return b
def rf104b():
    b, h, C = who('rf104b', 'Mt', 'dark', 4, up=6, beard='full', smile=-.1, wide=1.12); tank(b, 'E0A020', fit=.6, tuck=False, hem=990, ink=tattoo('241E28', .9)); p = joggers(b, '46444E'); p.belt_on('2A282D', 'C9C7CC', 44, 5., False); watch(b); shoes(b, 'sneaker', '34323A', '4A4850', stripe='E0A020'); return b
def rf104c():
    b, h, C = who('rf104c', 'W', 'fair', 1, up=30, brow='6A6668', smile=0.); hair(C, 'under', 'BCB8BE'); t = tank(b, '2E48A8', 'scoop', .15, tuck=True); leggings(b, '1E5E68', hem=110); b.bare_legs(180, 70); sling(b, t, '3A3444', (130, 60, 74), -1, 930); watch(b); shoes(b, 'sneaker', 'C8C8D0', 'EEEAE4', stripe='2E48A8'); return b
def rf104d():
    b, h, C = who('rf104d', 'M', 'tan', 1, up=30, beard='stubble', smile=.1); hair(C, 'curls', '1A1416', side=18); tank(b, '3E3C44', fit=1.2, hem=900); chain(b); shorts(b, '8A868E', hem=620, shoe=70, pattern=sidestripe('EEEAE4', 5)); watch(b); shoes(b, 'sneaker', 'A8A6AE', 'EEEAE4', stripe='C8D838'); return b


def rf105a():
    b, h, C = who('rf105a', 'W', 'dark', 2, up=52, smile=.4); hair(C, 'topknot', '241614'); earrings(C, r=14); t = tee(b, '8A4668', 'vee', 'three', .4, tuck=True); necklace(b); p = wide_legs(b, '3A363E', 100, hem=40); p.belt_on('8A4668', '8A4668', 24, 4., False); bangles(b); barefeet(b); return b
def rf105b():
    b, h, C = who('rf105b', 'M', 'tan', 6, up=34, beard='full', bcol='A8A4A2', brow='5A5654', age=.4, smile=.3); hair(C, 'topknot', '8E8A8A'); tank(b, '5E6E34', fit=.9, hem=960); necklace(b, '6A4630', 5, 1340); p = pants(b, 'D8C49A', (30, 34, 40, 44, 40), hem=66, boots=0., ankles=False, pattern=tweed('B89A6A')); drawstring(b, p); wrists(b, '5A3A2A'); barefeet(b); return b
def rf105c():
    b, h, C = who('rf105c', 'Wt', 'tan', 0, up=30, smile=.2); hair(C, 'braid', '1E181A', low=330); earrings(C); tank(b, 'E0A020', 'scoop', .15, tuck=True); leggings(b, '6A3454', hem=300); b.bare_legs(420, 60); wrists(b, '5A3A2A'); barefeet(b); return b
def rf105d():
    b, h, C = who('rf105d', 'M', 'tan', 1, up=30, beard='short', smile=.2); hair(C, 'curls', '1E181A', side=16); tank(b, 'ECE4D6', fit=1.3, hem=840); necklace(b, '6A4630', 3, 1340); pants(b, '3E4682', (54, 62, 70, 58, 26), blouse=True, hem=140, boots=0., ankles=False); b.bare_legs(230, 60); wrists(b, '5A3A2A'); barefeet(b); return b


STRIPE = stripes('8A3A8E', 40, .3, False)
def rf106a():
    b, h, C = who('rf106a', 'W', 'brown', 2, up=84, smile=.6, lipstick='A8433E'); hair(C, 'afro', '2A1816', top=92, side=88, nape=62); earrings(C, r=14); tank(b, 'E08A2A', 'vee', .3, tuck=True, pattern=mix(stripes('EEE4D0', 48, .5, False), STRIPE)); chain(b); shorts(b, '6A3A9A', hem=700, shoe=250, belt='8A5A34', buckle='D9B25A', ease=(6, 7, 9, 12, 12)); socks(b, 'EEEAE0', 390, 200, ('8A3A8E', 'E08A2A')); bangles(b); skates(b, 'E0A820', '8A3A8E'); return b
def rf106b():
    b, h, C = who('rf106b', 'M', 'fair', 4, up=34, beard='tash', bcol='34241E', brow='34241E', smile=.4); hair(C, 'messy', '3A2822'); glasses(C, 'C9A050', 'round', lens='B87A3A'); tank(b, 'E0B820', fit=.3, tuck=True, trim='34406A'); chain(b, pendant=None); jeans(b, '4A6294', 'flare', belt='6A4028', buckle='D9B25A', ankles=False); wrists(b, 'B0402E'); skates(b, 'E8DCC8', 'E0702A', 'A83A2A', tall=150); return b
def rf106c():
    b, h, C = who('rf106c', 'Wt', 'fair', 1, up=34, brow='A8884A', smile=.5, lipstick='C0506A'); hair(C, 'puffs', 'E0C888'); earrings(C); t = jacket(b, 'D84A84', open=16, under='EEEAE4', collar='stand', cuff='rib', hem=1040, sleeve='three', armband=sleeve_line('EEEAE4'), pockets=''); p = shorts(b, '2A9A9E', hem=700, shoe=250, ease=(6, 7, 9, 12, 12), pattern=bands((712,), 5, 'EEEAE4', None)); kneepads(b, p, 'D8D0C0', '34323A'); socks(b, 'EEEAE0', 370, 200, ('D84A84', 'D84A84')); skates(b, 'D84A84', '2A9A9E'); return b
def rf106d():
    b, h, C = who('rf106d', 'Mh', 'dark', 4, up=22, beard='full', smile=.4); hair(C, 'short curls', '1A1210', top=10, side=8); band(C, .95, 'B82A34', 14, 14); jersey(b, '3A4AA8', 'EEE8DC', jersey_number('34', 'EEE8DC', 'B82A34', back=False)); hoops(b, 'C02A34', shoe=250); wrists(b, 'B82A34'); socks(b, 'EEEAE0', 370, 200, ('3A5AB0', '3A5AB0')); skates(b, 'EEE6D8', '3A5AB0', 'E0702A'); return b


def rf107a():
    b, h, C = who('rf107a', 'Ws', 'fair', 3, up=34, smile=0.); hair(C, 'bob', 'D8487A', 1.1, low=70); helmet(C, '6A3A9A', 'skate', gloss=.4); tee(b, 'E07A20', fit=1.3, hem=960, pattern=chest_mark('F0E0C8', 'round', 0, 1310, 44)); chain(b, 'C9C7CC'); p = cargos(b, '4A464E', belt='6A3A9A'); kneepads(b, p); wrists(b, '2A282D'); shoes(b, 'sneaker', 'EEEAE4', 'EEEAE4', stripe='6A3A9A', tall=140); return b
def rf107b():
    b, h, C = who('rf107b', 'M', 'dark', 2, up=30, beard='goatee', smile=.1); hair(C, 'dreads', '1E1412', 1.1, low=70); helmet(C, 'C02A34', 'skate', gloss=.4); hoodie(b, 'EEE6D8', fit=1.7, hem=950, pattern=mix(stripes('34364E', 150, .36, False), stripes('B8343A', 75, .22, False))); cargos(b, 'B08A54', ease=(28, 32, 36, 34, 28), hem=90, boots=.7); shoes(b, 'sneaker', '34323A', 'EEEAE4', stripe='EEEAE4'); return b
def rf107c():
    b, h, C = who('rf107c', 'Wt', 'fair', 1, up=34, brow='A8884A', smile=-.1); hair(C, 'under', 'E0C070'); earrings(C); hoodie(b, '34323A', sleeve=None, fit=.9, hem=1000, zip=True, ink=tattoo('3A3A4A', .7)); p = shorts(b, '6E6A40', hem=600, shoe=200); p.cargo(720, (60, 62)); wrists(b, '26242A'); socks(b, '4A4850', 420, 200); kneepads(b, p, '34323A') if 0 else None; shoes(b, 'boot', '34302E', '26242A', 'C99A3A'); return b
def rf107d():
    b, h, C = who('rf107d', 'M', 'tan', 1, up=36, beard='tash', smile=.2); hair(C, 'curls', '241C1C', 1.1, side=20, top=6); helmet(C, 'E8E0D0', 'skate', gloss=.4); chain(b, 'C9C7CC'); knit(b, 'B02A34', fit=1.4, hem=960, pattern=mix(panel('34323A', 'EEE4D4', 1420, 1130), lambda c, P, b: lay(c, lin('EEE4D4'), ramp(np.abs(P[0]*.7+b.flat(P[2])-1270+34*np.sign(P[0]))-15, 1, -1)*(np.abs(P[0]) < 130)))); p = jeans(b, '4E6694', 'loose', roll=40, hem=130, boots=0., ankles=False); kneepads(b, p, 'D8D0C0', '34323A'); shoes(b, 'sneaker', 'B8303A', 'EEEAE4', stripe='EEEAE4', tall=140); return b


def rf108a():
    b, h, C = who('rf108a', 'Wt', 'dark', 2, up=34, smile=0.); hair(C, 'braid', '1A1210', low=360); earrings(C); jersey(b, 'B82A34', 'EEE8DC'); chain(b); hoops(b, '3A3840'); wrists(b, '26242A'); socks(b, 'EEEAE4', 230); shoes(b, 'sneaker', 'C0303A', 'EEEAE4', stripe='EEEAE4', tall=140); return b
def rf108b():
    b, h, C = who('rf108b', 'Mh', 'tan', 4, up=6, beard='goatee', bcol='8A868A', brow='4A4648', smile=-.1); band(C, .95, '26242A', 14, 6); tee(b, 'EEE8DE', fit=1.2, hem=910); jersey(b, '1E7A7E', 'EEE8DC', over=True, hem=940); hoops(b, '46444C', '1E7A7E'); wrists(b, '26242A'); socks(b, 'EEEAE4', 230); shoes(b, 'sneaker', 'EEEAE4', 'EEEAE4', stripe='1E6A6E', tall=140); return b
def rf108c():
    b, h, C = who('rf108c', 'W', 'fair', 1, up=36, brow='9A7A48', smile=.1); hair(C, 'puff', 'D0A860', low=.8); earrings(C); tank(b, '6A3A8E', 'tank', .8, hem=1000, trim='EEE8DC'); hoops(b, 'E0A820', '6A3A8E'); wrists(b, 'EEEAE4'); socks(b, 'EEEAE4', 230); shoes(b, 'sneaker', '6A3A8E', 'EEEAE4', stripe='EEEAE4', tall=140); return b
def rf108d():
    b, h, C = who('rf108d', 'M', 'gold', 3, up=44, smile=0.); hair(C, 'quiff', '1A171C'); tank(b, '2A5A3A', 'tank', .9, tuck=True, trim='EEE8DC', ink=long_under(b, 'EEEAE6')); hoops(b, '2A5A3A'); socks(b, 'EEEAE4', 230); shoes(b, 'sneaker', 'EEEAE4', 'EEEAE4', stripe='2A5A3A', tall=140); return b
