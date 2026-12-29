"""Cabin crews, baggage, truckers, bike messengers, chauffeurs, vets, dog walkers, reporters and photographers."""
from dress import *
from cast.a039_047 import biker
from cast.a057_063 import bangles
from cast.a048_056 import RUB
GOLD, BLK, DENIM = 'E0A93A', '34323A', '4E6690'
def wings(b, t): plate(b, t, 96, 1385, GOLD, (28, 7), 'E0A93A', name='Wings')
def leads(b, p, x=165, cols=('C8382E', '3A78B8', 'E0A828')):
    for i, c in enumerate(cols): coil2(b, p, x, c, i)
def coil2(b, p, x, col, i):
    """A dog lead hung in a loop from the belt."""
    z = p.belt-14; y = b.centre(z)+34+26*i; s = np.sign(x); f = np.array([s*(b.ring(z)[0]+p.seat+6-3*i*i), y, z]); t = np.linspace(0, 2*np.pi, 60); g = 20*np.sin(t); b.rope('Lead %d' % i+('L' if s > 0 else 'R'), [(np.c_[f[0]-s*.45*g+s*(6+3*i), f[1]+.89*g, z-66-8*i+(64+8*i)*np.cos(t)], 5.)], col, .35, 0., 'hips', 240, .9, sides=6)


def rf082a():
    b, h, C = who('rf082a', 'W', 'dark', 2, up=36, smile=.4, lipstick='A83A34'); hair(C, 'updo', '1E1412'); earrings(C); t = dress(b, 'D8602A', 480, 'crew', 'short', .4, 4, pattern=bands((1050,), 14, 'B04A1E', None)); kerchief(b, t, 'E8D8B0', flowers(('D8602A', '5A2A44'), 30)); wings(b, t); watch(b, GOLD); heels(b, '4A2A3E'); return b
def rf082b():
    b, h, C = who('rf082b', 'M', 'fair', 1, up=32, brow='A8803A', smile=.2); hair(C, 'curls', 'D0A858', side=12); v = slipover(b, '34406A', 'ECE6DC', 'long', buttons=GOLD, hem=975); kerchief(b, v, 'E0A830', size=.9); wings(b, v); slacks(b, '34406A', belt=None); shoes(b, 'low', '3E2226', gloss=.8); return b
def rf082c():
    b, h, C = who('rf082c', 'Wh', 'fair', 0, up=40, smile=.5, belly=False, lipstick='A83238'); hair(C, 'bob', '2E2224', low=90); pillbox(C, '1E6A6E'); earrings(C); t = blazer(b, '1E7074', 'EEE6D8', None, button=GOLD, pattern=piping(GOLD, 8, (1240, 838), 3), armband=cufftape(b, GOLD, 1.74, 4)); kerchief(b, t, 'E0B040', size=1.1); wings(b, t); slacks(b, '3A3A50', belt=None); watch(b, GOLD); heels(b); return b
def rf082d():
    b, h, C = who('rf082d', 'M', 'olive', 1, up=30, beard='full', smile=.3); hair(C, 'short curls', '1C1614'); t = blazer(b, '5A2042', 'EEEAE6', '7A3050', button=GOLD); wings(b, t); epaulettes(b, t, '5A2042', 'C9C7CC', n=1); slacks(b, 'A8A0AA', belt=None); shoes(b, 'low', '5A2420', gloss=.8); return b


MUFF = 'E0B820'
def rf083a():
    b, h, C = who('rf083a', 'Ws', 'tan', 0, up=30, smile=0.); g = hair(C, 'back', '2A1C1A'); braid(g, C.at(np.array(1.9), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -60, -160), (6, -56, -280)], 28, 9); ear_defenders(C, MUFF); t = tank(b, '3A3C60', 'scoop', .7, tuck=True); hivis(b, HV, SILVER, 'E0702A', open=30); cargos(b, '3A3C58', pattern=RUB); watch(b); shoes(b, 'boot', '9A6434', '4A3020'); return b
def rf083b():
    b, h, C = who('rf083b', 'Mh', 'dark', 6, up=8, beard='full', bcol='B0ACAA', brow='4A4644', age=.3, smile=-.1); ear_defenders(C, MUFF); workcoat(b, 'E0702A', 34, '3A3840', 'shirt', ccol='3A383E', hem=950); cargos(b, '5E5A48'); shoes(b, 'boot', '26242A'); return b
def rf083c():
    b, h, C = who('rf083c', 'Ws', 'pale', 1, up=32, brow='9A4A22', smile=.1, freckles=50, eyes='green'); hair(C, 'curls', 'B8541E', side=22, nape=18); ear_defenders(C, MUFF); polo(b, HV, tuck=True, trim='34385E', glove=('3A383E', 14), pattern=mix(bands((1190,), 15, SILVER, None), braces(SILVER, 13))); s = shorts(b, '3A3C58', hem=620, belt='26242A', shoe=150); s.cargo(730, (58, 60)); socks(b, '3A3C58', 150); shoes(b, 'sneaker', '5A5A5E', '34323A', stripe=None); return b
def rf083d():
    b, h, C = who('rf083d', 'M', 'tan', 1, up=32, beard='stubble', smile=.1); hair(C, 'curls', '1A1614', side=18); ear_defenders(C, MUFF); t = tee(b, '46444E', sleeve='three', tuck=True, fit=.9); dungarees(b, t, '2E5AA8', cargo=True, rags=RUB, boots=1.1, blouse=True, hem=110); hivis(b, HV, SILVER, 'E0702A', open=64); shoes(b, 'boot', '4A464C'); return b


def rf084a():
    b, h, C = who('rf084a', 'Wt', 'fair', 1, up=28, brow='A8843A', smile=.4); hair(C, 'twin', 'D8B468', 1.05, low=300); baseball(C, '34406A', 'E0D8C8'); shirt(b, 'A82E34', 'rolled', under='E8DCC8', open=40, tuck=False, hem=930, pattern=buffalo()); chain(b); jeans(b, '5A7298', 'flare', belt='6A3E28', buckle='D9B25A', pattern=RUB); watch(b); shoes(b, 'boot', 'A05A34', '5A3220'); return b
def rf084b():
    b, h, C = who('rf084b', 'Mo', 'dark', 6, up=26, beard='full', bcol='B8B4B2', brow='6A6664', age=.6, smile=0.); hair(C, 'buzz', 'A8A4A2', 1.05); baseball(C, 'B8A486', '6A4A34'); coverall(b, '55586E', sleeve='rolled', under='6A6E3A', cargo=False, hem=110, pattern=RUB); shoes(b, 'boot', '8A5A34', '4A3020'); return b
def rf084c():
    b, h, C = who('rf084c', 'W', 'tan', 0, up=32, smile=.1); hair(C, 'pony', '2E1E1A', low=300, n=30); earrings(C); t = tee(b, 'E8DCC8', pattern=stripes('6A4A3E', 44, .36, False), tuck=True, fit=.6); v = Top(b, 'Padded waistcoat', '7A2434', hem=1000, ease=1.5, inner=14, neck='deep', sleeve=None, open=36, tuck=False, fold=.3, puff=62); v.make(arms=False); v.collar('stand'); p = jeans(b, '4A4C60', 'straight', belt='5A3426', buckle='D9B25A', hem=120, boots=0., ankles=False); keys(b, p); watch(b); shoes(b, 'boot', '7A2E2E', '3A2020'); return b
def rf084d():
    b, h, C = who('rf084d', 'Mt', 'olive', 4, up=48, beard='full', smile=.1, wide=1.04); turban(C, '34409A'); t = shirt(b, '46548E', 'rolled', pattern=checks('E0D4B8', 60, .5)); t.pocket(100, 1335, (44, 48)); cargos(b, 'A87E48', belt='4A3020', buckle='D9B25A'); watch(b, 'C9C7CC'); shoes(b, 'boot', '5E3E2C', '3A2A22'); return b


def bag(b, t, col): sling(b, t, col, (100, 40, 74), -1, 1010)
def rf085a():
    b, h, C = who('rf085a', 'Ws', 'fair', 3, up=26, smile=.1); hair(C, 'bob', '1C171C', 1.05, low=70); baseball(C, 'E0702A', 'F0E8DC'); t = jacket(b, 'B02A3A', open=0, under='E8E4E0', collar='stand', cuff='rib', hem=1000, armband=armbands(b, (.55, .70), 10, 'ECE8E4', None), pockets=''); bag(b, t, '34323A'); shorts(b, '3A3840', hem=690, ease=(3, 3, 4, 6, 8), fold=.2, gloss=.4); socks(b, 'ECE8E4', 220); watch(b); shoes(b, 'sneaker', 'B8B4B8', 'EEEAE4', stripe='6A666E'); return b
def rf085b():
    b, h, C = who('rf085b', 'M', 'fair', 1, up=34, beard='full', bcol='B0602A', brow='8E4A22', smile=.1); hair(C, 'crop', 'B0602A', 1.05); helmet(C, '3A6478', 'bike'); t = jacket(b, 'E0B01E', open=30, under='46444E', collar='hood', cuff='rib', hem=940, pockets='slit'); bag(b, t, '2E6A72'); cargos(b, '46444A', hem=110, boots=.8); shoes(b, 'sneaker', '4A464C', '3A383E', stripe='E0A820'); return b
def rf085c():
    b, h, C = who('rf085c', 'Wt', 'dark', 2, up=32, smile=.1); hair(C, 'dreads', '3E2420', 1.05, low=70); helmet(C, 'E8E6E4', 'bike'); t = polo(b, '7A3E8E', tuck=False, fit=.4, armband=armbands(b, (.62,), 6, 'ECE4DA', None)); t.zip(1462, col='D8D4D8'); bag(b, t, '5E6E3A'); leggings(b, '3E3A46', hem=200, pattern=sidestripe('8A8692', 3)); b.bare_legs(250, 70); socks(b, '3A383E', 160); watch(b); shoes(b, 'sneaker', 'D8D4CE', 'EEEAE4', stripe='4A464E'); return b
def rf085d():
    b, h, C = who('rf085d', 'Mt', 'fair', 0, up=26, beard='tash', bcol='6A4028', brow='6A4028', smile=.7); hair(C, 'curls', '7A4E30', 1.05, side=14, top=8, nape=14); baseball(C, '7E2A44', back=True); t = tee(b, 'E4D8C4', fit=1.8, hem=900, arm=1.8, ink=tattoo('3A3A4A', .7)); chain(b, 'C9C7CC'); bag(b, t, 'E0A820'); s = shorts(b, '5E5648', hem=600, shoe=150); s.cargo(720, (62, 62)); socks(b, 'ECE8E4', 210); watch(b); shoes(b, 'sneaker', '26242A', 'EEEAE4', stripe='EEEAE4'); return b


def rf086a():
    b, h, C = who('rf086a', 'Wo', 'dark', 6, up=30, brow='6A6466', smile=.1, age=.1, lipstick='7E2A30'); hair(C, 'curls', 'B0ACB0', 1.05, side=20, top=10, nape=20); brimmed(C, '34323A', '26242A', 50, 50, 8, 10); inner(b, '34323A', 'crew', 'turtle'); t = coat(b, '46444C', 330, 54, None, 'lapel', flare=56, glove=('26242A', 30), pattern=herring('5E5C66')); scarf(b, t, 'E8DCC0', None, 1, 420, .8); wide_legs(b, '3A363E', 50); shoes(b, 'low', '26242A', gloss=.8); return b
def rf086b():
    b, h, C = who('rf086b', 'Mt', 'fair', 3, up=26, smile=.1); hair(C, 'crop', '1A161A', 1.05); peaked(C, '2E3258', '1E1C20'); blazer(b, '2E3258', 'EEEAE6', '2E3258', square='EEEAE6', button=GOLD, glove=('ECE8E6', 30)); slacks(b, '2E3258', belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf086c():
    b, h, C = who('rf086c', 'W', 'fair', 1, up=30, brow='7A3420', smile=.2, lipstick='A83238'); hair(C, 'curly', '8E3E24', 1.05, low=80); peaked(C, '5A1E2E', '3A1420'); blazer(b, '5E1E30', 'EEE8E0', None, button=GOLD, armband=cufftape(b, GOLD, 1.76, 5), square='EEE8E0'); slacks(b, '5E1E30', belt=None, fit=.8); heels(b, '4A1E26'); return b
def rf086d():
    b, h, C = who('rf086d', 'Mh', 'dark', 6, up=28, beard='tash', bcol='A8A4A2', brow='5A5654', age=.4, smile=.1); hair(C, 'buzz', '8E8A8A', 1.05); peaked(C, '34344A', '1E1C20'); s = Top(b, 'Shirt', 'EEEAE6', hem=1010, ease=.5, neck='crew', sleeve=None, fold=.5); b.neck(); s.make(arms=False); s.collar('shirt', size=.86, worn_under=True); necktie(b, s, '2E3050'); b.nobelt = True; t = coat(b, '5A565C', 430, 0, None, 'lapel', flare=36, pattern=herring('76727A')); buttons2(t, [1280, 1190, 1100], 56, GOLD, 10); epaulettes(b, t, '5A565C', GOLD, n=0); slacks(b, '34303A'); shoes(b, 'low', '1E1C20', gloss=.85); return b


def scrubs(b, col, pattern=None, legs=None, under=None, **k): t = tee(b, col, 'vee', 'short', 1.2, hem=920, pattern=pattern, **k); t.pocket(110, 1030, (48, 48), False); return t
def rf087a():
    b, h, C = who('rf087a', 'W', 'dark', 2, up=30, smile=.7); hair(C, 'dreads', '1E1412', low=120); earrings(C); g = paws('E0B8D0'); t = scrubs(b, '7A4A9A', g); stethoscope(b, t); cargos(b, '7A4A9A', pattern=g, hem=100, boots=.7); watch(b); shoes(b, 'sneaker', 'D8D4D8', 'EEEAE4', stripe='A89AB0'); return b
def rf087b():
    b, h, C = who('rf087b', 'Mh', 'tan', 6, up=30, beard='full', bcol='A8A4A2', brow='5A5654', age=.4, smile=.8, wide=1.05); hair(C, 'curls', '8E8A8A', side=22, top=20); inner(b, '34705A', 'vee', hem=930); t = coat(b, 'ECE6DE', 620, 74, None, 'lapel', flare=18); chest = badge(b, t, 110, 1370, '34705A', .8, 'round') if 0 else plate(b, t, 112, 1370, '34705A', (15, 15), metal=0.); pants(b, '34705A', (28, 28, 28, 26, 20)); shoes(b, 'loafer', '7E7E50', '5E5E3A'); return b
def rf087c():
    b, h, C = who('rf087c', 'Ws', 'gold', 3, up=28, smile=.4); hair(C, 'bob', '2A2024', low=84); glasses(C, '26242A', 'square'); t = coat(b, 'ECE8E4', 850, 36, ('3E4E90', 'vee'), 'lapel', sleeve='short', cuff='hem', flare=12); stethoscope(b, t); plate(b, t, 104, 1390, 'E0982E', (14, 12), metal=0.); slacks(b, '46548E', belt=None); watch(b); shoes(b, 'sneaker', 'ECE8E4', 'F0ECE8', stripe='B8B4C0'); return b
def rf087d():
    b, h, C = who('rf087d', 'M', 'fair', 1, up=36, beard='full', bcol='B0602A', brow='8E4A22', smile=.2); hair(C, 'curls', 'B0602A', side=20); t = scrubs(b, '46549A', ink=tattoo('2E3A4A', .5)); plate(b, t, 104, 1370, 'ECE8E4', (15, 14), metal=0.); cargos(b, '7A5A40', hem=100, boots=.8); watch(b); shoes(b, 'boot', '7A5A3A', '3A302C'); return b


def rf088a():
    b, h, C = who('rf088a', 'Wt', 'tan', 0, up=34, smile=.5); hair(C, 'updo', '2E1E1A'); earrings(C); t = hoodie(b, 'E0604E', open=34, under=('A8A4AA', 'scoop'), hem=1010, armband=armbands(b, (.5,), 14, 'F0E0D0', None)); p = leggings(b, '3A363E', hem=120); b.bare_legs(170, 70); p.belt_on('34282A', 'C9C7CC', 16, 2., False); hip_bag(b, p, -150, '4A3A36', '8A6A4A', 'D9B25A', (42, 26, 44), 20); leads(b, p); shoes(b, 'sneaker', 'E0C8C0', 'EEEAE4', stripe='C85A5A'); return b
def rf088b():
    b, h, C = who('rf088b', 'Mh', 'dark', 6, up=24, beard='full', bcol='B0ACAA', brow='5A5654', age=.3, smile=.3); beanie(C, '55525A'); glasses(C, '26242A', 'square'); shirt(b, 'A82E30', 'rolled', pattern=buffalo()); v = Top(b, 'Quilted waistcoat', '6A6E34', hem=1000, ease=1.4, inner=13, neck='deep', sleeve=None, open=46, tuck=False, fold=.4, pattern=quilted('44481E', 60)); v.make(arms=False); v.collar('stand'); p = jeans(b, '4A6090', 'loose', belt='4A3020', roll=44, hem=150, boots=0., ankles=False); hip_bag(b, p, 165, '5A3E30', '3A2820', 'D9B25A', (42, 26, 44), 20); leads(b, p, -165); shoes(b, 'boot', '5A2E26', '3A2A22'); return b
def rf088c():
    b, h, C = who('rf088c', 'W', 'fair', 1, up=30, brow='A8905A', smile=.1); hair(C, 'pixie', 'E0CC98', top=26); earrings(C, 'C9C7CC'); t = jacket(b, '7A42A0', open=20, under='46424A', collar='stand', cuff='rib', hem=1000, sleeve='long', fit=1.5, pattern=tweed('9A6AC0')); p = pants(b, '6E6848', (24, 26, 28, 26, 20), roll=40, hem=300, boots=0.); b.bare_legs(420, 150); p.cargo(); p.belt_on('34282A', 'C9C7CC', 18, 2.); hip_bag(b, p, -150, 'A8763A', '6A4A28', 'D9B25A', (42, 26, 40), 20); leads(b, p); socks(b, 'E8E4DE', 170); watch(b); shoes(b, 'sneaker', '5E5068', 'B8B0B8', stripe='8A7A9A'); return b
def rf088d():
    b, h, C = who('rf088d', 'Ms', 'fair', 3, up=30, smile=.6); hair(C, 'messy', '2A2022', 1.05, top=10); baseball(C, '3E5290'); t = hoodie(b, 'E0A820', sleeve='three', hem=1000); p = shorts(b, '4A464E', hem=640, shoe=150); p.belt_on('34282A', 'C9C7CC', 16, 2., False); hip_bag(b, p, -150, '46587E', '2E3A58', 'C9C7CC', (44, 28, 42), 20); leads(b, p, 165, ('E0602A', '3A78B8')); socks(b, 'ECE8E4', 210); shoes(b, 'sneaker', '34406A', 'EEEAE4', stripe='EEEAE4', tall=130); return b


def press_card(b, t): card(b, t, ribbon='26242A')
def rf089a():
    b, h, C = who('rf089a', 'W', 'tan', 0, up=34, smile=.2, lipstick='A8302E'); hair(C, 'curly', '2E1E1C', low=165); earrings(C); inner(b, 'E8DCC8', 'scoop'); t = blazer(b, '9A2238', None, open=40, button=None, collar=None, hem=880) if 0 else blazer(b, '9A2238', 'E8DCC8', None, button=GOLD, collar=None, hem=890); mane(t, C, '2E1E1C', 1300, wave=9); press_card(b, t); b.nobelt = True; skirt(b, '2E2C32', 520, 4); watch(b); heels(b); return b
def rf089b():
    b, h, C = who('rf089b', 'M', 'dark', 6, up=22, beard='short', bcol='B8B4B2', brow='5A5654', age=.3, smile=0.); hair(C, 'short curls', '7A7676', side=8, top=11); u = blazer(b, '34344A', 'EEEAE6', '8A2A40', hem=960) if 0 else inner(b, '34344A', 'vee', hem=1000); s = Top(b, 'Shirt', 'EEEAE6', hem=1010, ease=.3, neck='crew', sleeve=None, fold=.4); s.make(arms=False); s.collar('shirt', size=.86, worn_under=True); necktie(b, s, '8A2A40'); t = coat(b, 'B07A3A', 480, 46, None, 'lapel', flare=34); press_card(b, t); st = stripes('5A5A74', 16, .1); slacks(b, '34344A', belt=None, pattern=st); shoes(b, 'low', '6A3222', gloss=.7); return b
def rf089c():
    b, h, C = who('rf089c', 'Ws', 'fair', 3, up=26, smile=.1, lipstick='A83A3E'); hair(C, 'bob', '1C171C', low=96); earrings(C); inner(b, '34323A', 'crew', 'turtle'); t = blazer(b, '2E46A8', None, open=36, button=None, collar=None, hem=900); press_card(b, t); shorts(b, '2E46A8', hem=740, belt='26242A', paint=tights('5E5862')); shoes(b, 'ankle', '26242A', gloss=.7); return b
def rf089d():
    b, h, C = who('rf089d', 'Mh', 'fair', 0, up=32, brow='7A4E30', smile=.9, blush=.3); hair(C, 'curls', '8E5A36', side=14); glasses(C, '26242A', 'square'); s = shirt(b, 'E0DCE4', 'long', pattern=stripes('A8A4BC', 14, .14)); necktie(b, s, '8E2A40', pattern=True); t = jacket(b, '4A5580', open=44, under=None, collar='shirt', ccol='7A4E30', cuff='rib', hem=920, zip=None, pockets='chest hip', fit=1.5); press_card(b, t); slacks(b, 'B08A50', belt=None, fit=1.4); shoes(b, 'boot', '6E3A26', '3A2A22'); return b


def rf090a():
    b, h, C = who('rf090a', 'Ws', 'tan', 0, up=32, smile=.1); hair(C, 'curls', '241A1A', side=26, nape=22); earrings(C); shirt(b, 'EAE2D2', 'rolled', tuck=False, hem=920); v = utility(b, 'A8885A', 60); camera(b, v); wide_legs(b, '34323E', 84); watch(b); shoes(b, 'sneaker', 'E2DAD0', 'EEEAE4', stripe=None); return b
def rf090b():
    b, h, C = who('rf090b', 'Mh', 'pale', 6, up=30, beard='full', bcol='B8B4B2', brow='8A8684', age=.5, smile=.1); hair(C, 'crop', 'B0ACAA', 1.05); bucket(C, 'A8885A', '7A6038'); shirt(b, '46507A', 'rolled', tuck=False, hem=900); v = utility(b, 'B89660', 50); camera(b, v); cargos(b, '5E6238'); watch(b); shoes(b, 'boot', '6E3E28', '3A302C'); return b
def rf090c():
    b, h, C = who('rf090c', 'W', 'deep', 2, up=62, smile=.2, lipstick='8E3A34'); hair(C, 'afro', '1C1312'); earrings(C, r=14); inner(b, 'D8602A', 'vee', hem=1000); t = biker(b, '34323A', open=54, hem=1080, sleeve='three'); wide_legs(b, 'D8602A', 80).belt_on('B04A1E', 'B04A1E', 20, 1., False); camera(b, t, z=1130); bangles(b); shoes(b, 'ankle', '26242A'); return b
def rf090d():
    b, h, C = who('rf090d', 'Ms', 'fair', 3, up=34, brow='A88A4A', smile=0.); hair(C, 'front', 'E0CC90', top=26, side=12); t = hoodie(b, '2E5440', fit=1.7, hem=930); camera(b, t, z=1150); jeans(b, '46587E', 'loose', roll=44, hem=110, boots=0.); shoes(b, 'sneaker', 'E2D8C8', 'EEEAE4', stripe='3A383E', tall=130); return b
