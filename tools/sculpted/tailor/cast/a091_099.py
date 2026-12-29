"""Attorneys, estate agents, fire investigators, detectives, security, funeral directors, welders, roofers, locksmiths."""
from dress import *
from extras import weld_mask
from cast.a039_047 import biker
from cast.a057_063 import bangles
from cast.a048_056 import RUB
GOLD, BLK, YEL = 'E0A93A', '34323A', 'E0CC30'
def shield_badge(b, p, x=-105): hip_bag(b, p, x, 'E0A93A', '8A6420', '8A6420', (17, 7, 21), 6)
def turn_out(b, col, tape=YEL, **k): return workcoat(up=False, b=b, col=col, open=k.pop('open', 46), under=k.pop('under', '3A3C50'), collar='shirt', tape=tape, hem=k.pop('hem', 905), **k)


def rf091a():
    b, h, C = who('rf091a', 'W', 'dark', 6, up=34, brow='7A7674', smile=.1, age=.1, lipstick='8E3A34'); hair(C, 'dreads', 'B4B0B2', low=150); earrings(C); t = blazer(b, '1E5A58', 'EADFC8', None, button=GOLD); mane(t, C, 'B4B0B2', 1290, wave=2); sling(b, t, '6A3A28', (62, 30, 84), -1, 960); wide_legs(b, '1E5A58', 62); heels(b, '4A2A22'); return b
def rf091b():
    b, h, C = who('rf091b', 'M', 'fair', 6, up=28, brow='6A6668', smile=.1, age=.2); hair(C, 'back', '8A878C'); glasses(C, 'C9A050', 'round'); st = stripes('8A8694', 20, .08); blazer(b, '3A3846', 'EEEAE6', '8A2A3A', square='EEEAE6', pattern=st); slacks(b, '3A3846', belt=None, pattern=st); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf091c():
    b, h, C = who('rf091c', 'Wt', 'tan', 0, up=34, smile=.2, lipstick='8E2A3A'); hair(C, 'curly', '241A1A', low=165); earrings(C); t = dress(b, '6A1E34', 480, 'crew', None, .4, 4); j = jacket(b, '34323A', open=70, under=None, collar='lapel', cuff='roll', sleeve='three', hem=1090, zip=None, pockets='', fit=.9); mane(j, C, '241A1A', 1290, wave=9); tote(b, j, '34323A', -1, (110, 14, 74), 900); bangles(b); heels(b, '6A1E34'); return b
def rf091d():
    b, h, C = who('rf091d', 'M', 'olive', 1, up=30, beard='full', smile=.1); hair(C, 'back', '1A1416'); inner(b, 'B8A0D8', 'shirt', 'shirt'); t = blazer(b, '7A7680', None, open=34, button=None, collar=None, square='B8A0D8'); sling(b, t, '6A3E2A', (112, 38, 80), -1, 900); slacks(b, '7A7680', belt='5A3426', buckle='D9B25A'); shoes(b, 'low', '5A3426', gloss=.7); return b


def rf092a():
    b, h, C = who('rf092a', 'W', 'fair', 1, up=36, brow='A8803A', smile=.3, lipstick='A82A2E'); hair(C, 'curly', 'D8B05C', low=160); t = dress(b, 'A82630', 470, 'shirt', None, .4, 4, collar='shirt', pattern=bands((1050,), 14, '8A1C26', None)); mane(t, C, 'D8B05C', 1340, wave=9); chain(b); bangles(b); heels(b, 'A82630'); return b
def rf092b():
    b, h, C = who('rf092b', 'M', 'dark', 2, up=30, smile=.3); hair(C, 'fade', '1A1210'); glasses(C, '26242A', 'round'); inner(b, 'EEE6D8', 'shirt', 'shirt'); blazer(b, '6A82BC', None, open=40, button=None, collar=None, square='EEEAE6'); p = slacks(b, 'C8A878', belt='6A4028', buckle='D9B25A', fit=.8); keys(b, p, -70); shoes(b, 'low', '6A3E28', gloss=.6); return b
def rf092c():
    b, h, C = who('rf092c', 'Wh', 'gold', 5, up=28, brow='6A6668', smile=.5, belly=False, lipstick='A8433E'); hair(C, 'bob', '8A878C', low=96); t = shirt(b, 'C8881E', 'rolled', gloss=.5, fit=1.4); chain(b, 'C9A050'); card(b, t, 0, 1230, ribbon='26242A', col=GOLD, face=GOLD, edge=GOLD); wide_legs(b, 'E8DCC8', 62).belt_on('26242A', 'D9B25A', 16, 1.); watch(b, GOLD); shoes(b, 'low', 'E8DCC8', gloss=.5); return b
def rf092d():
    b, h, C = who('rf092d', 'Mh', 'tan', 4, up=30, beard='full', bcol='4A4446', smile=.4); hair(C, 'back', '2A2628'); ck = checks('C8A89A', 74, .16); inner(b, 'E08AA8', 'shirt', 'shirt'); blazer(b, '7A5E54', None, open=40, button=None, collar=None, square='E08AA8', pattern=ck); slacks(b, '7A5E54', belt='4A2E26', pattern=ck); shoes(b, 'loafer', '6A2228', gloss=.8, stripe='D9B25A'); return b


def rf093a():
    b, h, C = who('rf093a', 'Wo', 'fair', 5, up=44, brow='A8A4A2', smile=0.); hair(C, 'curls', 'D0CCCA', 1.1, side=16, top=8, nape=18); helmet(C, 'E8E4DC', 'fire', 'C8A030'); front_badge(C, 'E0A93A'); t = turn_out(b, '38363C'); badge(b, t, 100, 1390); p = cargos(b, 'B08A54', belt='26242A', pattern=knees('6A5A4A')); shoes(b, 'boot', '4A3A32', '2A2422'); return b
def rf093b():
    b, h, C = who('rf093b', 'Mt', 'tan', 4, up=24, beard='tash', smile=0.); hair(C, 'fade', '1A1416'); t = polo(b, '7A2430', tuck=True, fit=.6); badge(b, t, 98, 1390); cargos(b, '46444E', belt='26242A'); watch(b); shoes(b, 'boot', '34302E', '221E1E'); return b
def rf093c():
    b, h, C = who('rf093c', 'W', 'dark', 2, up=28, smile=0.); hair(C, 'puffs', '2A1A18', 1.05); baseball(C, '9A2430'); earrings(C); t = jacket(b, '343A5E', open=0, under=None, collar='stand', cuff='rib', hem=1000, pockets='', armband=sleeve_line('E8E4DE', 4)); badge(b, t, 96, 1390); radio(b, t, -110, 1410); p = cargos(b, '46444E'); p.belt_on('26242A', 'C9C7CC', 22, 2.); [hip_bag(b, p, x, '5A5A3A', '2A2A22', '8A8A5A', (38, 24, 36), 18) for x in (170, -170)]; shoes(b, 'boot', '4A3A32', '2A2422'); return b
def rf093d():
    b, h, C = who('rf093d', 'Mh', 'fair', 6, up=44, beard='full', bcol='B8B4B2', brow='7A7674', age=.4, smile=0.); hair(C, 'crop', 'A8A4A2', 1.1); helmet(C, '4A4648', 'fire', 'A8A4A0'); front_badge(C, '8A867E'); glasses(C, '26242A', 'square'); t = turn_out(b, '5A483E', lines=(1230,), hem=860); badge(b, t, 100, 1390); cargos(b, '6A6444', belt='26242A', pattern=dirt('4A4430', .4)); shoes(b, 'boot', '4A3A30', '2A2422'); return b


def rf094a():
    b, h, C = who('rf094a', 'W', 'fair', 3, up=32, smile=0.); hair(C, 'messy', '1C171A', low=None); inner(b, 'ECE6DA', 'shirt', 'shirt'); t = coat(b, '4A4650', 330, 60, None, 'lapel', flare=52, belt=None); p = slacks(b, '34323A', belt='26242A', buckle='D9B25A'); shield_badge(b, p, 70); shoes(b, 'ankle', '4A302C', gloss=.6); return b
def rf094b():
    b, h, C = who('rf094b', 'Mh', 'dark', 6, up=22, beard='full', bcol='8E8A8A', brow='4A4648', age=.3, smile=-.1); hair(C, 'short curls', '8A8688', top=10, side=8); s = shirt(b, '92A0DC', 'rolled', tuck=False, hem=930); s.pocket(104, 1360, (42, 48), False, both=False); necktie(b, s, '7A2A34', True); badge(b, s, 0, 1250, size=1.1); slacks(b, '46404A', fit=1.3); shoes(b, 'low', '4A2E28', gloss=.6); return b
def rf094c():
    b, h, C = who('rf094c', 'W', 'fair', 1, up=34, brow='8A3E22', smile=.1, lipstick='A8433A'); inner(b, '2A5A42', 'crew', 'turtle'); hair(C, 'wavy', 'A8481E', low=165); earrings(C); t = biker(b, '34323A', open=54, hem=1050); mane(t, C, 'A8481E', 1270, wave=9); chain(b, GOLD, drop=1330); jeans(b, '4A6294', 'flare', belt='6A4028', buckle='D9B25A'); shoes(b, 'ankle', '6A3A2A'); return b
def rf094d():
    b, h, C = who('rf094d', 'M', 'tan', 1, up=34, beard='stubble', smile=.1); hair(C, 'curls', '1E1818', side=18, top=24); inner(b, '6A2236', 'shirt', 'shirt'); blazer(b, 'A87E50', None, open=42, button=None, collar=None, pattern=herring('8A6238'), square='6A2236'); p = jeans(b, '3A4060', 'slim', belt='6A4028', buckle='D9B25A'); shield_badge(b, p, 80); shoes(b, 'low', '7A4428', gloss=.6); return b


def rf095a():
    b, h, C = who('rf095a', 'Wt', 'brown', 2, up=20, smile=0.); hair(C, 'fade', '1A1210'); earrings(C); t = polo(b, '3A3840', tuck=True, fit=.4, trim='8A8890'); p = cargos(b, '3E3C44'); duty(b, p, gun=False); watch(b); shoes(b, 'boot', '26242A', tall=230); return b
def rf095b():
    b, h, C = who('rf095b', 'Mh', 'pale', 6, up=30, beard='full', bcol='E0DCDA', brow='B0ACAA', age=.5, smile=.1); hair(C, 'buzz', 'D0CCCA', 1.05); peaked(C, '2E3454'); s = shirt(b, 'C4C2CC'); s.pocket(102, 1360, (46, 48)); necktie(b, s, '2E3454'); epaulettes(b, s, '2E3454', n=0); badge(b, s, 100, 1420, size=.8); p = slacks(b, '2E3454'); radio(b, s, -170, 1100) if 0 else hip_bag(b, p, -175, '26242A', '4A4850', '8A8890', (24, 18, 50), 20); watch(b); shoes(b, 'low', '1E1C20', gloss=.8); return b
def rf095c():
    b, h, C = who('rf095c', 'Wh', 'olive', 5, up=30, brow='34302E', smile=.2, belly=False, lipstick='8E3A3E'); hair(C, 'bun', '3A3638'); glasses(C, '26242A', 'square'); earrings(C); inner(b, 'EEE4D0', 'shirt', 'shirt'); t = blazer(b, '7A2442', None, open=38, button=None, collar=None); card(b, t, ribbon='26242A'); radio(b, t, 120, 1420); slacks(b, '34323A'); watch(b, GOLD); shoes(b, 'loafer', '26242A', gloss=.8, stripe='D9B25A'); return b
def rf095d():
    b, h, C = who('rf095d', 'Ms', 'fair', 3, up=34, smile=0.); hair(C, 'messy', '1A171C'); jacket(b, '34323A', open=30, under='3A3840', collar='stand', cuff='rib', hem=970, fit=1.6, pattern=bands((1330,), 17, SILVER, None), armband=armbands(b, (.45, 1.45), 14, SILVER, None), gloss=.4); cargos(b, '46444C', belt='26242A', hem=100, boots=.8); shoes(b, 'sneaker', '55525A', 'A8A4AA', stripe='8A868E'); return b


LACE = flowers(('55505A', '4A4650'), 46)
def rf096a():
    b, h, C = who('rf096a', 'W', 'deep', 6, up=30, brow='34302E', smile=0., lipstick='8E2A34'); hair(C, 'updo', '55525A'); earrings(C, 'E8E4DC'); beret(C, '26242A', 1); t = blazer(b, '3E3C44', None, open=0, collar=None, hem=890, pattern=tweed('5A5862')); necklace(b, 'EEE8DE', 13, 1450); b.nobelt = True; skirt(b, '3E3C44', 420, 5, pattern=tweed('5A5862'), paint=tights('3A2A2A')); watch(b, GOLD); heels(b); return b
def rf096b():
    b, h, C = who('rf096b', 'Mo', 'pale', 6, up=22, brow='B8B4B2', age=.6, smile=0.); hair(C, 'back', 'D8D4D2', top=10); v = slipover(b, 'A8A4AC', 'EEEAE6', None, tie='26242A', buttons='6A6670', hem=1000); t = coat(b, '34323A', 440, 60, None, 'lapel', fit=1.5, inner=16, flare=12, glove=('B8B4BC', 30)); slacks(b, '6A6870', belt=None, pattern=stripes('A8A4AC', 16, .16)); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf096c():
    b, h, C = who('rf096c', 'W', 'pale', 1, up=38, brow='4A1E22', smile=0., lipstick='8E2230'); hair(C, 'updo', '5A1E26'); t = dress(b, '34323A', 270, 'crew', 'long', .4, 130, collar='turtle', pattern=LACE); plate(b, t, 0, 1450, 'C9A050', (12, 15)); heels(b); return b
def rf096d():
    b, h, C = who('rf096d', 'Mh', 'tan', 4, up=22, beard='goatee', bcol='6A6466', brow='34302E', smile=0.); hair(C, 'fade', '4A4648'); blazer(b, '4E2240', 'EEEAE6', '26242A', square='26242A'); slacks(b, '4E2240', belt=None, fit=1.2); shoes(b, 'low', '26242A', gloss=.8); return b


def rf097a():
    b, h, C = who('rf097a', 'Wt', 'fair', 3, up=70, smile=0.); hair(C, 'puff', '1E181A', 1.05); bandana(C, 'A82630'); weld_mask(C); t = shirt(b, 'E0D8C8', 'rolled', glove=('B07A34', 60)); p = cargos(b, '4A4852'); apron(b, t, '8A4A22', 600, p=p); shoes(b, 'boot', '7A4426', '3A2A22'); return b
def rf097b():
    b, h, C = who('rf097b', 'Mo', 'pale', 5, up=70, beard='full', bcol='D0CCCA', brow='A8A4A2', age=.6, smile=0.); hair(C, 'crop', 'C8C4C2', 1.05); weld_mask(C); t = shirt(b, '7A2A30', 'long', pattern=checks('34302E', 40, .4)); p = dungarees(b, t, '8A5E30', cargo=False, rags=dirt('4A3420', .5)); jacket(b, '3E5290', open=80, under=None, collar='shirt', ccol='E0D4BC', cuff='band', hem=1000, zip=None, pockets='chest', fit=1.7, inner=20, glove=('C88A30', 50)); shoes(b, 'boot', '5A3A28', '2E2420'); return b
def rf097c():
    b, h, C = who('rf097c', 'W', 'brown', 2, up=30, smile=.2); hair(C, 'puffs', '241816', 1.05); bandana(C, 'B0502A', flowers(('E0A83A', '4A6A4A'), 34)); shades_up(C); hoodie(b, '46444E', open=0, under='E8E4DE', fit=.7, sleeve=None, pocket=False) if 0 else inner(b, '46444E', 'crew'); t = jacket(b, 'C0602A', open=50, under=None, collar='shirt', cuff='rib', hem=1010, zip=None, pockets='chest', gloss=.35); jeans(b, '46587E', 'loose', belt='6A4028', buckle='D9B25A', roll=46, hem=190, boots=0., ankles=False, pattern=RUB); shoes(b, 'boot', '7A2A2E', '3A2020', tall=210); return b
def rf097d():
    b, h, C = who('rf097d', 'Mh', 'gold', 4, up=70, beard='goatee', smile=0.); hair(C, 'buzz', '1E181A', 1.05); weld_mask(C); t = shirt(b, '46444E', 'rolled'); p = cargos(b, '46444E', cuffed=False); apron(b, t, 'D09A24', 420, p=p); shoes(b, 'boot', '3A3236', '221E20'); return b


def rf098a():
    b, h, C = who('rf098a', 'W', 'brown', 0, up=34, smile=0.); hair(C, 'braid', '1E1412', 1.05, low=250); hardhat(C, 'E0B020'); t = shirt(b, '3A50A0', 'rolled'); p = cargos(b, 'B08A54', pattern=RUB); toolbelt(b, p, '6A4A3A'); harness(b, t, p, 'E0B020'); watch(b); shoes(b, 'boot', '7A4E30', '3A2A22'); return b
def rf098b():
    b, h, C = who('rf098b', 'Mh', 'fair', 6, up=34, beard='walrus', bcol='D0CCCA', brow='A8A4A2', age=.5, smile=.1); hair(C, 'curls', 'C8C4C2', 1.05, side=14, top=6, nape=14); hardhat(C, '2E62B0'); shirt(b, 'A82E30', 'rolled', pattern=mix(buffalo(), braces('34323A', 18))); p = jeans(b, '55525A', 'loose', roll=36, hem=96, pattern=RUB); toolbelt(b, p); shoes(b, 'boot', '7A4E30', '3A2A22'); return b
def rf098c():
    b, h, C = who('rf098c', 'Ws', 'tan', 0, up=34, smile=0.); hair(C, 'braid', '2A1E1C', 1.05, low=280); hardhat(C, 'E8E4DC'); t, p = coverall(b, '5E6244', under='E0DCD4', sleeve='rolled', legs=dirt('D8D0C0', .25)); harness(b, t, p, 'E0702A'); shoes(b, 'boot', '8A5630', '3A2A22'); return b
def rf098d():
    b, h, C = who('rf098d', 'M', 'tan', 1, up=34, beard='stubble', smile=.1); hair(C, 'curls', '241A1A', 1.05, side=18, top=8); hardhat(C, 'B02A30'); t = hoodie(b, '7E7A84', sleeve=None, fit=.9, pocket=False, ink=tattoo('34343E', .6), hem=1000); p = jeans(b, '4E6A9A', 'loose', hem=110, boots=.8); kneepads(b, p, '8A868E'); toolbelt(b, p); shoes(b, 'boot', '6A4A34', '3A2A22'); return b


def rf099a():
    b, h, C = who('rf099a', 'W', 'fair', 3, up=26, smile=.1); hair(C, 'bob', '1C171C', low=88); t = shirt(b, '7A2438', 'rolled'); t.pocket(100, 1355, (44, 46)); p = cargos(b, '4A4650', belt='5A3A2A', buckle='D9B25A', cuffed=False); hip_bag(b, p, 165, '6A3E2A', '4A2A1E', 'D9B25A', (42, 26, 48), 20); keys(b, p, -110); watch(b); shoes(b, 'boot', '5A2228', '2E1A1C'); return b
def rf099b():
    b, h, C = who('rf099b', 'Mh', 'tan', 6, up=26, beard='walrus', bcol='D0CCCA', brow='8A8684', age=.5, smile=.3); hair(C, 'curls', 'A8A4A2', side=16, top=8); glasses(C, '26242A', 'square'); t = shirt(b, 'E4DACA', 'rolled', pattern=checks('A88A72', 42, .3)); p = slacks(b, '4A3634', belt=None, fit=1.3); apron(b, t, 'B88E54', 520, p=p); keys(b, p, -90); watch(b, GOLD); shoes(b, 'low', '4A2E24'); return b
def rf099c():
    b, h, C = who('rf099c', 'Ws', 'pale', 1, up=32, brow='8E4A24', smile=.1, freckles=40, eyes='green'); hair(C, 'pixie', 'A84E1E', top=26, side=16); earrings(C); t = tee(b, 'E4DCCC', 'vee', 'three', tuck=True); p = dungarees(b, t, '3A3E64', cargo=True); toolbelt(b, p, 'D09A24', belt='D09A24'); keys(b, p, -90); watch(b); shoes(b, 'boot', 'B08A60', '4A3A2E'); return b
def rf099d():
    b, h, C = who('rf099d', 'M', 'dark', 2, up=20, beard='full', smile=.1); hair(C, 'fade', '1A1210'); t = shirt(b, '56623E', 'rolled', under='E4DED2', open=16); t.pocket(100, 1355, (46, 50)); p = jeans(b, '5E7298', 'straight', belt='5A3A2A', buckle='D9B25A', roll=36, hem=130, boots=0., ankles=False, pattern=RUB); keys(b, p, -110); watch(b); shoes(b, 'boot', '34282A', '221C1E'); return b
