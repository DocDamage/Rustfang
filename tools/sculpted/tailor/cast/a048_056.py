"""Grandparents, park rangers, arborists, coaches, lifeguards, parking officers, tow crews, snowploughs and signals."""
from dress import *


def rf048a():
    b, h, C = who('rf048a', 'Wo', 'dark', 6, up=34, brow='8A8684', age=.5, smile=.4, wide=1.08); hair(C, 'curls', 'C6C2C4', side=26, top=26); glasses(C, '8A6AB8', 'round'); earrings(C); dress(b, '34365E', 430, 'vee', None, .6, 90, pattern=flowers(('E0B088', '9A70B8'), 74)); k = cardigan(b, 'E0AE20', 44, 1000, sleeve='three', pattern=CABLE('B08210')); tote(b, k, '6A3E86', -1, (110, 40, 88), 990); watch(b); shoes(b, 'loafer', 'E0D8CC', 'EEE8E0'); return b
def rf048b():
    b, h, C = who('rf048b', 'Mh', 'pale', 6, up=14, beard='tash', bcol='C9C6C4', brow='A8A4A2', age=.6, smile=.7); hair(C, 'ring', 'C6C2C0', side=16); glasses(C, '4A3A32', 'square'); inner(b, 'E8E0D4', 'shirt', 'shirt', checks('8A7A7E', 40, .4)); cardigan(b, '6E1E30', 52, 920, pattern=CABLE('4A101E')); slacks(b, 'B4925C', belt='5A3426', fit=1.4, hem=70); watch(b, 'C9C7CC'); shoes(b, 'low', '5A2E22'); return b
def rf048c():
    b, h, C = who('rf048c', 'Wo', 'gold', 5, up=22, brow='8A8684', age=.7, smile=1.); hair(C, 'bun', '9A969A'); inner(b, 'E6DCC4', 'crew', None, CABLE('B8A888')); t = jacket(b, 'A02434', open=34, under=None, collar='stand', cuff='band', hem=905, fit=1.6, pattern=quilted('6A1220', 70), zip=None); kerchief(b, t, '3A4660', flowers(('C8404E', 'E0D0B0'), 26), size=1.2); tote(b, t, '34405E', -1, (130, 44, 120), 940); wide_legs(b, '2E2C34', 50, hem=110); shoes(b, 'sneaker', 'E6E2DE', 'F0ECE8', stripe=None); return b
def rf048d():
    b, h, C = who('rf048d', 'Mo', 'olive', 6, up=46, beard='long', bcol='DCD8D4', brow='A8A4A2', age=.7, smile=.3); turban(C, '34449A'); glasses(C, 'B08A4A', 'round'); v = slipover(b, '4E3E4A', 'ECE4D4', 'rolled', buttons='B08A4A', hem=980, pattern=tweed('8A7A80')); slacks(b, 'B08E5E', belt=None, roll=34, hem=70); watch(b); shoes(b, 'low', '6A3426'); return b


def park(b, top='C0A67C', sleeve='long', mic=True): t = shirt(b, top, sleeve, buttons='6A5A3A'); t.pocket(100, 1335, (44, 50)); shields(b, t, '34603E', 'E8C860'); plate(b, t); mic and radio(b, t); return t
def ranger_hat(C): brimmed(C, '6A5E3E', '3A3428', 72, 70, 5, 16)
def rf049a():
    b, h, C = who('rf049a', 'W', 'brown', 2, up=36, smile=.1); hair(C, 'bun', '1A1312', 1.1); ranger_hat(C); earrings(C, kind='stud'); park(b); p = cargos(b, '3E523C'); duty(b, p, '2A282D', buckle='D9B25A'); shoes(b, 'boot', '5E4030', '3A302C'); return b
def rf049b():
    b, h, C = who('rf049b', 'Mt', 'tan', 4, up=36, beard='walrus', smile=.1); hair(C, 'crop', '1E1816', 1.1); ranger_hat(C); park(b, sleeve='rolled'); p = cargos(b, '3E523C'); duty(b, p, '2A282D', buckle='D9B25A'); watch(b); shoes(b, 'boot', '5E4030', '3A302C'); return b
def rf049c():
    b, h, C = who('rf049c', 'W', 'fair', 6, up=36, brow='8A8684', age=.2, smile=.1); g = hair(C, 'back', '8E8A8C', 1.05, line='woman'); braid(g, C.at(np.array(1.85), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -50, -150), (6, -50, -260), (8, -46, -350)], 27, 9); ranger_hat(C); t = jacket(b, '34523A', open=44, under=('C0A67C', 'shirt'), cuff='band', hem=985, zip=None, pockets='chest'); shields(b, t, '34603E', 'E8C860'); radio(b, t); p = cargos(b, 'A8906A'); duty(b, p, '2A282D', buckle='D9B25A'); shoes(b, 'boot', '5E4030', '3A302C'); return b
def rf049d():
    b, h, C = who('rf049d', 'Ms', 'fair', 3, up=36, smile=.7); hair(C, 'side', '1C1818', 1.1); ranger_hat(C); t = jacket(b, '3E5E3E', open=38, under=('C0A67C', 'shirt'), cuff='band', hem=940, zip=None, pockets='chest hip'); shields(b, t, 'E0D8B0', '34603E'); radio(b, t); cargos(b, 'B49068', belt='2A282D', buckle='D9B25A'); shoes(b, 'boot', '5E4030', '3A302C'); return b


def climber(b, t, p, col='3A3A40'): harness(b, t, p, col, 'D08A3A')
CHAPS = lambda col, knee='46444C': mix(lambda c, P, b: lay(c, lin(col), 1.*(P[1] > b.leg_line(P[2])[1]-14)*(b.flat(P[2]) < 800)), knees(knee, 58, 70))
def rf050a():
    b, h, C = who('rf050a', 'Mt', 'fair', 1, up=38, eyes='blue', beard='full', bcol='B8763A', brow='9A5E2E', smile=.1); hair(C, 'crop', 'B8763A', 1.1); hardhat(C, 'D8702A'); ear_defenders(C, 'D8702A'); t = shirt(b, '4A5238', 'rolled', glove=('C8922E', 16), tuck=True); p = pants(b, '46444A', (22, 24, 26, 26, 20), pattern=CHAPS('E0702A'), blouse=True, hem=130, boots=1.1); climber(b, t, p); shoes(b, 'boot', '3A3638'); return b
def rf050b():
    b, h, C = who('rf050b', 'Ws', 'dark', 2, up=38, smile=.3); hair(C, 'pony', '1A1212', 1.05, low=330); helmet(C, 'A8C830', 'bike'); earrings(C); t = tee(b, '3E5240', sleeve='three', tuck=True); p = pants(b, 'E0602A', (20, 22, 22, 22, 18), pattern=knees('46444C'), blouse=True, hem=130, boots=1.1); climber(b, t, p); watch(b); shoes(b, 'boot', '4A4240', '2A2628', 'D0A02E'); return b
def rf050c():
    b, h, C = who('rf050c', 'Mt', 'dark', 2, up=38, beard='short', smile=0.); hair(C, 'buzz', '15100E', 1.1); helmet(C, '3A64A0', 'bike'); ear_defenders(C, 'E08A2A'); t = shirt(b, '5E5E38', 'rolled', glove=('C8922E', 16)); t.pocket(100, 1330, (44, 50)); p = cargos(b, '5E5E38'); climber(b, t, p, 'D0602A'); shoes(b, 'boot', '5E4030', '3A302C'); return b
def rf050d():
    b, h, C = who('rf050d', 'W', 'pale', 0, up=38, brow='8E4420', smile=.4, eyes='green'); g = hair(C, 'back', 'A84A22', 1.05, line='woman'); braid(g, C.at(np.array(1.9), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -50, -150), (6, -50, -240), (8, -46, -320)], 27, 9); helmet(C, 'E6E4E2', 'bike'); ear_defenders(C, 'E08A2A'); t = shirt(b, '7A767E', 'rolled', glove=('4A4640', 16)); t.pocket(94, 1330, (42, 48)); p = pants(b, HV, (22, 24, 24, 24, 20), pattern=mix(knees('46444C'), bands((262, 330), 13, SILVER, None)), blouse=True, hem=130, boots=1.1); climber(b, t, p); shoes(b, 'boot', '4A4240', '2A2628', 'D0A02E'); return b


def rf051a():
    b, h, C = who('rf051a', 'W', 'tan', 0, up=28, smile=.4); hair(C, 'pony', '1A1618', low=300); earrings(C, kind='stud'); t = tracksuit(b, '34427A', legs='34385A'); badge(b, t, 92, 1392, 'E8E0C8', shape='shield') if 0 else plate(b, t, 92, 1392, 'E8E0C8', (15, 18)); whistle(b, t, 'E0A830'); watch(b); shoes(b, 'sneaker', 'E6E2DE', 'F0ECE8', stripe=None); return b
def rf051b():
    b, h, C = who('rf051b', 'Mh', 'fair', 6, up=20, brow='6A6666', age=.3, smile=.6); hair(C, 'under', '8E8A8C', side=4); t = polo(b, 'A8242C', armband=sleeve_line('E8E4E2')); whistle(b, t); joggers(b, '3A363E', 'E8E4E2', boots=.8); watch(b); shoes(b, 'sneaker', 'E6E2DE', 'F0ECE8', stripe=None); return b
def rf051c():
    b, h, C = who('rf051c', 'Wt', 'pale', 1, up=30, eyes='green', brow='9E4A22', smile=1., freckles=60); hair(C, 'puff', 'B4552A'); sun_visor(C, '3E4C74'); t = polo(b, 'A8C838', trim='A8C838'); whistle(b, t); shorts(b, '34406A', hem=660, pattern=sidestripe('E8E4E2', 7)); watch(b); shoes(b, 'sneaker', 'C8D0B0', 'EEEAE4', stripe='8AA02E'); return b
def rf051d():
    b, h, C = who('rf051d', 'Ms', 'tan', 1, up=30, beard='goatee', smile=.7); hair(C, 'messy', '1C1616'); t = tracksuit(b, '127A7E', open=22, under='E8E4E0'); whistle(b, t, 'E0A830'); watch(b); shoes(b, 'sneaker', 'D8DCD8', 'F0ECE8', stripe='E0702A'); return b


RED = 'C82E34'
def rf052a():
    b, h, C = who('rf052a', 'M', 'tan', 1, up=34, brow='9A6E3A', smile=.1); hair(C, 'curls', 'C8A060', side=20); sun_visor(C, RED); t = tank(b, RED, 'tank', .6); whistle(b, t); p = shorts(b, RED, hem=600, pattern=sidestripe('E8E4E2', 6), shoe=40); drawstring(b, p); fanny(b, p); flipflops(b); return b
def rf052b():
    b, h, C = who('rf052b', 'W', 'tan', 0, up=28, smile=.7); hair(C, 'pony', '4A2E22', low=260); sun_visor(C, RED); t = tank(b, RED, 'tank', .35); whistle(b, t); p = shorts(b, RED, hem=720, ease=(10, 10, 14, 20, 20), pattern=sidestripe('E8E4E2', 5), shoe=40); drawstring(b, p); fanny(b, p); sandals(b, 'A8242C', None); return b
def rf052c():
    b, h, C = who('rf052c', 'Mt', 'brown', 2, up=26, smile=.1); hair(C, 'fade', '15100E'); t = tee(b, 'E8E4E0', fit=.5, tuck=True, armband=sleeve_line(RED, 9)); whistle(b, t); p = shorts(b, RED, hem=620, pattern=sidestripe('E8E4E2', 6), shoe=40); drawstring(b, p); fanny(b, p, RED); sandals(b, 'A8242C', None); return b
def rf052d():
    b, h, C = who('rf052d', 'Ws', 'fair', 3, up=26, smile=.7); hair(C, 'bob', '1C171C', low=70); sun_visor(C, 'E0B030'); t = tee(b, RED, fit=.4, tuck=False); whistle(b, t, 'E0A830'); p = shorts(b, '34406A', hem=720, ease=(10, 10, 14, 20, 20), pattern=sidestripe('E8E4E2', 5)); drawstring(b, p); fanny(b, p); watch(b); shoes(b, 'sneaker', 'E6E2DE', 'F0ECE8', stripe=RED); return b


PB = '363C70'
def parkcoat(b, **k): return jacket(b, PB, open=0, under=('92A0D6', 'crew'), cuff='rib', hem=975, pattern=mix(bands((1262,), 15, LEMON, SILVER)), armband=armbands(b, (.62,), 15, LEMON, SILVER), **k)
def printer(b, p, x=-160): p.belt_on('2A282D', 'C9C7CC', 22, 2.); hip_bag(b, p, x, '34323A', 'E8E6E8', 'E8E6E8', (38, 30, 62), 40)
def rf053a():
    b, h, C = who('rf053a', 'Wt', 'dark', 4, up=24, smile=0.); hair(C, 'dreads', '1E1412', 1.05, low=66); baseball(C, PB); earrings(C); parkcoat(b); p = cargos(b, '3A3C58', cuffed=False); printer(b, p); shoes(b, 'boot', '3A363C'); return b
def rf053b():
    b, h, C = who('rf053b', 'Ms', 'tan', 1, up=24, beard='goatee', smile=.4); hair(C, 'curls', '1E1614', 1.05, side=16, top=12); baseball(C, '34449A'); t = polo(b, PB, tuck=True, pattern=bands((1262,), 15, SILVER, None)); whistle(b, t); p = cargos(b, '3E3A42', cuffed=False); printer(b, p); watch(b); shoes(b, 'low', '3A363C'); return b
def rf053c():
    b, h, C = who('rf053c', 'W', 'fair', 5, up=24, brow='8A8684', age=.2, smile=.2); hair(C, 'pixie', 'B8B4B6', 1.05); baseball(C, '363C5E'); t = shirt(b, '92A0D6', 'rolled', armband=armbands(b, (.62,), 12, LEMON, SILVER)); t.pocket(94, 1330, (42, 48)); epaulettes(b, t, '7A88C0', n=0); p = slacks(b, '3A3C58', belt=None); printer(b, p, 160); watch(b); shoes(b, 'low', '2A282D'); return b
def rf053d():
    b, h, C = who('rf053d', 'Mh', 'dark', 6, up=24, beard='walrus', bcol='C9C6C4', brow='8A8684', age=.4, smile=-.1); hair(C, 'short curls', 'C2BEBC', 1.05, side=10, top=8); baseball(C, 'E6E2DC', '363C5E'); t = parkcoat(b); radio(b, t); p = slacks(b, '34323E', belt=None, fit=1.2); printer(b, p); shoes(b, 'boot', '2A282D'); return b


WORK = ('B8862E', 16); RUB = dirt('A8764A', .4)
def rf054a():
    b, h, C = who('rf054a', 'Mt', 'fair', 1, up=24, beard='walrus', bcol='3A2A20', smile=0.); hair(C, 'shag', '4A3628', 1.05, low=46, line='man'); baseball(C, '4A464A', back=True); tee(b, '3E3A40', tuck=True, fit=.6, glove=WORK); hivis(b, HV, SILVER, open=40); jeans(b, '566684', 'loose', pattern=RUB); shoes(b, 'boot', '7A4E30', '3A302C'); return b
def rf054b():
    b, h, C = who('rf054b', 'Wt', 'dark', 4, up=40, smile=0.); hair(C, 'puff', '6E2A20'); earrings(C); shirt(b, '46587E', 'rolled', glove=WORK); hivis(b, HV, SILVER, open=36); jeans(b, '4A6090', 'loose', pattern=RUB); shoes(b, 'boot', '7A4E30', '3A302C'); return b
def rf054c():
    b, h, C = who('rf054c', 'Ms', 'tan', 1, up=28, beard='full', smile=0.); hair(C, 'messy', '1A1514'); workcoat(b, under=('403E5A', 'shirt'), hem=960, glove=('8A5A34', 16)); cargos(b, '403E5A', cuffed=False); shoes(b, 'boot', '4A3A34', '2A2628', 'D0A02E'); return b
def rf054d():
    b, h, C = who('rf054d', 'Ws', 'fair', 0, up=24, smile=.1); g = hair(C, 'back', '4A2A1E', 1.05, line='woman'); braid(g, C.at(np.array(1.9), np.array(3.1), 12), [(0, 0, 0), (0, -34, -60), (4, -60, -150), (6, -56, -250)], 27, 8); baseball(C, '3A383E', back=True); hoodie(b, '46444E', sleeve='three', pocket=False, glove=WORK, fit=1.); hivis(b, OR, LEMON, SILVER, open=44); cargos(b, '6A6C70', cuffed=False, pattern=RUB); shoes(b, 'boot', '7A4E30', '3A302C'); return b


SNOW = dict(glove=('34323A', 14), hem=880)
def rf055a():
    b, h, C = who('rf055a', 'Wh', 'gold', 3, up=24, smile=.5); beanie(C, '3A3840'); t = workcoat(b, OR, 0, None, 'fur', SILVER, LEMON, ccol='C8AA84', **SNOW) if 0 else workcoat(b, OR, 0, '34323A', 'fur', SILVER, LEMON, ccol='B89A78', **SNOW); cargos(b, '3E4066', ease=(34, 36, 36, 34, 22), pattern=quilted('26284A', 80)); shoes(b, 'boot', '34323A', '242226', 'D0A02E'); return b
def rf055b():
    b, h, C = who('rf055b', 'Mh', 'pale', 6, up=24, beard='long', bcol='DCD8D4', brow='B0ACAA', age=.5, smile=.3); beanie(C, '3A3840'); workcoat(b, HV, 0, '34323A', 'hood', yoke='46444A', **SNOW); cargos(b, '3E3A42', ease=(34, 36, 36, 34, 22)); shoes(b, 'boot', '34323A', '242226', 'D0A02E'); return b
def rf055c():
    b, h, C = who('rf055c', 'Wt', 'dark', 2, up=24, smile=0., crown=None); hair(C, 'curly', '2A1A16', 1.05, low=130); beanie(C, '6E2A44', bobble='6E2A44'); earrings(C); workcoat(b, 'E0AE20', 30, ('5A565E', 'turtle'), 'fur', lines=(1140,), ccol='E8DEC8', **SNOW); cargos(b, '3E4066', ease=(34, 36, 36, 34, 22)); shoes(b, 'boot', '7A5230', '3A302C', 'D0A02E'); return b
def rf055d():
    b, h, C = who('rf055d', 'M', 'tan', 1, up=24, beard='full', smile=.1); beanie(C, '34406E'); g = '3E3C42'; u = Top(b, 'Shirt', g, hem=1010, ease=.7, neck='crew', sleeve=None); b.neck(under=('5A5860', 1500)); u.make(arms=False); p = pants(b, g, (32, 34, 34, 32, 22), blouse=True, hem=130, boots=1.1, pattern=bands((262,), 17, LEMON, SILVER)); workcoat(b, OR, 62, None, 'hood', SILVER, LEMON, hem=900); shoes(b, 'boot', '34323A', '242226', 'D0A02E'); return b


def rf056a():
    b, h, C = who('rf056a', 'Ms', 'brown', 1, up=30, beard='chin', smile=.5); hair(C, 'crop', '16100E', 1.1); hardhat(C, 'E0A828'); glasses(C, 'C9C7CC', 'square', gloss=.8); hoodie(b, '5E3448', fit=1., pocket=False); hivis(b, HV, SILVER); p = cargos(b, '6E6870', belt='2A282D'); meter(b, p); coil(b, p); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf056b():
    b, h, C = who('rf056b', 'Ws', 'fair', 3, up=30, smile=0.); hair(C, 'bob', '1C171C', 1.05, low=60); hardhat(C, 'E9E6E0'); shirt(b, '34385E', 'long', collar=None); utility(b, 'D8782A', 0, SILVER, (1230, 1120)); p = cargos(b, '55505A', belt='2A282D'); meter(b, p); coil(b, p); watch(b); shoes(b, 'boot', '7A5A34', '3A302C', 'D0A02E'); return b
def rf056c():
    b, h, C = who('rf056c', 'Mh', 'tan', 6, up=30, beard='walrus', bcol='D8D4D0', brow='B0ACAA', age=.4, smile=.1); hair(C, 'crop', 'C6C2C0', 1.1); hardhat(C, 'E9E6E0'); workcoat(b, OR, 22, ('46608E', 'shirt'), 'shirt', ccol='3A3A44', hem=990); p = cargos(b, '46587E'); p.belt_on('2A282D', 'C9C7CC', 22, 2.); meter(b, p); coil(b, p); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf056d():
    b, h, C = who('rf056d', 'Wt', 'fair', 1, up=30, smile=.7); hair(C, 'curly', '4A2E22', 1.05, low=120); hardhat(C, 'E0A828'); workcoat(b, HV, 38, ('46444E', 'shirt'), 'hood', hem=985, ccol='4A4850') if 0 else workcoat(b, HV, 38, ('46444E', 'shirt'), 'hood', hem=985); p = cargos(b, 'A8865A', belt='2A282D'); meter(b, p); coil(b, p); shoes(b, 'boot', '6E4A30', '3A302C', 'D0A02E'); return b
