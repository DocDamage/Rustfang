"""The resort and the casino: concessions, guests, slot and poker players, high rollers, pit bosses, cashiers, valets, hosts; ticket inspectors."""
from dress import *
from extras import buttons2, card, epaulettes, flat_cap, headphones, kerchief, keys, medal, necklace, paper_hat, pillbox, posy
from tops import peaked, sun_visor
from cast.a118_126 import belt_over
GOLD, CREAM, INK, BLACK = 'E0A93A', 'EEEAE4', '34323A', '1E1C20'


def rf187a():
    b, h, C = who('rf187a', 'Wo', 'brown', 5, up=36, smile=0., age=.7, brow='8A8684'); hair(C, 'curls', 'B8A080', 1.05, side=16, nape=12); paper_hat(C, stripe='8A2434'); t = shirt(b, '7A2436', 'short', armband=armbands(b, (.6,), 6, CREAM, None)); slacks(b, '3E3A44', belt=None); waist(b, t, 'E8D8BC'); shoes(b, 'boot', INK); return b
def rf187b():
    b, h, C = who('rf187b', 'M', 'brown', 0, up=30, smile=.4); hair(C, 'short curls', '1E1614', top=12, side=5); v = vested(b, 'A83A30', CREAM, 'bow:26242C', 'short', pattern=stripes('D0705A', 30, .12), shoe=None); waist(b, v, 'E8D0A4'); shoes(b, 'boot', INK); return b
def rf187c():
    b, h, C = who('rf187c', 'Wt', 'tan', 0, up=30, smile=0.); hair(C, 'bun', '1A1518'); sun_visor(C, '7AC0A0'); t = polo(b, '6A2A4A', trim='8AC8B0', tuck=True); p = slacks(b, '3E3A44', belt=None); waist(b, t, '8AC8B0'); toolbelt(b, p, '5A3028', belt='7A4A30'); shoes(b, 'boot', INK); return b
def rf187d():
    b, h, C = who('rf187d', 'M', 'fair', 0, up=34, smile=.4, brow='2A1E1C'); hair(C, 'messy', '3A2620'); sun_visor(C, '3A5038'); t = polo(b, 'EEE4CC', trim='2E4A34', tuck=True); slacks(b, '3E3A40', belt=None); waist(b, t, '2E4A34'); shoes(b, 'boot', INK); return b


def rf188a():
    b, h, C = who('rf188a', 'Wh', 'fair', 0, up=34, belly=False, smile=.2, lipstick='A8433E'); hair(C, 'wavy', '3E2622', low=80); tee(b, '55593A', 'scoop', 'short', .5, tuck=True); b.nobelt = True; skirt(b, 'E8994A', 470, 26, pattern=flowers(('5E6A34', '6E7A3A'), 130, leaf='4A5A2E'), shoe=60); sandals(b, '6A4030', None, 'strappy'); return b
def rf188b():
    b, h, C = who('rf188b', 'Mh', 'fair', 0, up=34, smile=.5, brow='1E1816'); hair(C, 'curls', '1E1A1C', side=8, top=20, nape=6); t = shirt(b, 'EEE6D4', 'short', tuck=False, hem=890, pattern=lambda c, P, b: (lay(c, lin('5A7AC0'), 1.*(np.abs(np.abs(P[0])-86) < 20)), lay(c, lin('E8E4E0'), 1.*(np.abs(np.abs(P[0])-86) < 14)*(np.sin(P[2]*.16+np.abs(P[0])*.2) > .3))) and None); shorts(b, '8A8490', hem=540, shoe=60); sandals(b, '4A3428', None, 'strappy'); return b
def rf188c():
    b, h, C = who('rf188c', 'Wh', 'brown', 0, up=36, belly=False, smile=.1, brow='A8803A', lipstick='8A3A34'); hair(C, 'curly', 'E0B860', low=40); earrings(C, r=7); inner(b, '6A2A4E', 'scoop'); k = Top(b, 'Beach robe', '8AB86A', hem=740, ease=1.5, inner=9, neck='deep', sleeve='three', open=52, tuck=False, flare=26, pattern=mix(tweed('6A9A50'), bands((752,), 7, CREAM, None)), armband=armbands(b, (1.24,), 7, CREAM, None)); shorts(b, '6A2A4E', hem=620, shoe=50); k.make(); k.pocket(120, 930, (44, 46), False); sandals(b, '8AB86A', None, 'slide'); return b
def rf188d():
    b, h, C = who('rf188d', 'Mh', 'tan', 5, up=32, smile=.4, age=.4, brow='2A2422'); hair(C, 'back', '3E3C42'); g = palms('E8DCB8'); shirt(b, '1E5038', 'short', tuck=False, hem=900, pattern=g); shorts(b, '1E5038', hem=540, shoe=60, pattern=g); sandals(b, '4A3428', None, 'strappy'); return b


def rf189a():
    b, h, C = who('rf189a', 'W', 'brown', 1, up=30, smile=0., brow='5A2A1A', lipstick='8A3A34'); hair(C, 'bob', '9A3E1E', low=80); inner(b, 'EEE0C4', 'crew'); tee(b, 'EEE0C4', sleeve='long', fit=.8, hem=1000); v = Top(b, 'Quilted waistcoat', '2A4A36', hem=960, ease=1.2, inner=13, neck='vee', sleeve=None, tuck=False, pattern=mix(quilted('1A3224', 40), piping('D8703A', 60, (1500, 960), 3))); v.make(arms=False); v.collar('stand'); v.zip(1440); card(b, v, 0, 1210, ribbon='D8703A', col='5AA070'); jeans(b, '34405E', 'loose'); shoes(b, 'low', '6A3A28'); return b
def rf189b():
    b, h, C = who('rf189b', 'Mh', 'fair', 5, up=34, smile=.6, age=.6, brow='6A4030'); hair(C, 'curls', '8A4A34', side=12, top=20, nape=12, recede=.14); t = shirt(b, '3A3A6A', 'short', tuck=False, hem=890, pattern=lambda c, P, b: lay(c, lin('E0A02E'), 1.*(np.abs(np.abs(P[0])-62) < 26))); card(b, t); slacks(b, '46404A', belt=None, fit=1.4); shoes(b, 'low', '6A3A28'); return b
def rf189c():
    b, h, C = who('rf189c', 'Wh', 'fair', 1, up=6, belly=False, smile=.3); hair(C, 'buzz', '5A4A42', top=2, side=2, nape=2); earrings(C, r=8); inner(b, 'EEE8DC', 'crew'); t = shirt(b, 'C8502A', 'short', tuck=False, open=48, buttons=None, hem=930, pattern=piping(CREAM, 62, (1500, 930), 3), armband=armbands(b, (.6,), 5, CREAM, None)); card(b, t, 0, 1240, ribbon='3A4A8A', col='E8B84A'); p = jeans(b, '3A4470', 'loose', belt='8A5230', buckle=GOLD, roll=36); keys(b, p, 130); shoes(b, 'sneaker', 'D8602A', CREAM, stripe=CREAM); return b
def rf189d():
    b, h, C = who('rf189d', 'M', 'tan', 0, up=34, beard='stubble', smile=.7); hair(C, 'side', '2A1E1C', top=24); inner(b, 'F0ECE4', 'crew'); t = jacket(b, '2A4A78', open=44, under=None, collar='stand', cuff='rib', trim='A84A2E', hem=965, zip=None, pockets=('slit',), gloss=.6); badge(b, t, 100, 1360, 'E0602A', 1.1, 'round'); slacks(b, '5A3E34', belt='3A2420', buckle=GOLD); shoes(b, 'low', '6A3422', gloss=.6); return b


def rf190a():
    b, h, C = who('rf190a', 'Wh', 'brown', 1, up=32, belly=False, smile=.3, brow='6A3020'); hair(C, 'bob', '9A4A2A', low=64); glasses(C, '7A3A2A', 'round'); v = vested(b, '1E4A50', CREAM, None, 'rolled', shoe=('loafer', '4A3028')); kerchief(b, v, 'D8604A', size=.9); return b
def rf190b():
    b, h, C = who('rf190b', 'M', 'fair', 1, up=30, smile=.3, brow='6A3A24'); hair(C, 'dreads', '8A4426', low=70); headphones(b, C, '3A302E', True); vested(b, '5A5E34', 'E8A070', None, 'rolled', shoe=('low', '6A3020')); return b
def rf190c():
    b, h, C = who('rf190c', 'Wo', 'dark', 5, up=36, smile=-.1, age=.4, brow='6A6664'); hair(C, 'updo', '6E6A70'); knit(b, 'C8942E', collar='turtle', fit=.6, tuck=True, pattern=stripes('A87420', 9, .3)); v = Top(b, 'Waistcoat', '3E3A54', hem=960, ease=.8, inner=10, neck='shirt', sleeve=None, open=0, tuck=False); v.make(arms=False); v.buttons([1240, 1170, 1100, 1030], '8A5A34', r=7); wide_legs(b, '3E3A54', 34); shoes(b, 'low', BLACK, gloss=.7); return b
def rf190d():
    b, h, C = who('rf190d', 'Mt', 'brown', 0, up=30, smile=0.); hair(C, 'braid', '2A1C1A', 1.05, low=230); flat_cap(C, '26405A'); vested(b, '26425A', CREAM, 'A8442E', 'rolled'); return b


def rf191a():
    b, h, C = who('rf191a', 'Wh', 'tan', 5, up=36, belly=False, smile=.8, age=.5, brow='A8884A'); hair(C, 'curly', 'E0C070', low=30); suit(b, '6E1632', 'F0E4D0', None, shoe='9A5A34', button=GOLD, gloss=.55, lapel='4A3440'); return b
def rf191b():
    b, h, C = who('rf191b', 'M', 'pale', 0, up=30, smile=.2, brow='4A3426', age=.2); hair(C, 'side', '6A4A34', side=5); suit(b, '6E6A74', 'F0EEEC', 'bow:1E1C20', trousers='2A2830', lapel='1E1C20', button='1E1C20', square='D89A2E', gloss=.45); return b
def rf191c():
    b, h, C = who('rf191c', 'W', 'fair', 0, up=34, smile=0., brow='1E181A', lipstick='A82A34'); hair(C, 'bun', '1A171C'); earrings(C, '4AA8A8', r=9); fan = lambda c, P, b: [lay(c, lin('4AA8A8'), ramp(np.minimum.reduce([np.abs(np.abs(P[0])-w)-1.8 for w in (6, 18)]+[np.where(b.flat(P[2]) > 960, np.abs(np.hypot(P[0], b.flat(P[2])-1060)-r_)-1.8, 99.) for r_ in (34, 52, 70)]+[np.where(b.flat(P[2]) < 420, np.abs(np.hypot(P[0], (b.flat(P[2])-200))-r_)-2, 99.) for r_ in (60, 100, 140)]), .8, -.8)*(P[1] > b.centre(P[2])))] and None; dress(b, '34323C', 200, 'vee', 'long', .6, 130, shoe=60, pattern=fan, gloss=.45); shoes(b, 'loafer', BLACK, gloss=.8); return b
def rf191d():
    b, h, C = who('rf191d', 'Mh', 'fair', 0, up=32, smile=.5, brow='1E181A'); hair(C, 'curls', '1C181C', side=8, top=18, nape=6); vested(b, '34386E', 'F0E4C8', 'bow:34407E', 'long', pattern=brocade('D89A34'), legs='34325A', fit=1.2); return b


def rf192a():
    b, h, C = who('rf192a', 'Wt', 'dark', 2, up=30, smile=0.); hair(C, 'curls', '1A1210', side=5, top=18, nape=4); earrings(C, r=7); t = suit(b, '5A2A4A', '6A7060', None, lapel='34202E', button=GOLD); badge(b, t, 100, 1370, GOLD, .9, 'round'); return b
def rf192b():
    b, h, C = who('rf192b', 'Mh', 'fair', 1, up=30, smile=.5, brow='5A2E1E'); hair(C, 'side', '6A3A24', side=6); t = suit(b, '3E2E6A', CREAM, '26242C', open=60, button=None, vest='D88A1E'); badge(b, t, 104, 1390, GOLD, .8, 'round'); return b
def rf192c():
    b, h, C = who('rf192c', 'W', 'brown', 2, up=4, smile=-.1); earrings(C, r=7); t = suit(b, '34343E', '4A7AC8', '8A94A8', lapel='26262E'); badge(b, t, 98, 1380, 'C9C7CC', .8, 'star'); return b
def rf192d():
    b, h, C = who('rf192d', 'Mt', 'pale', 5, up=34, smile=.7, brow='A88A4A', age=.3); hair(C, 'side', 'D8B45E', top=26); t = suit(b, '34343C', 'F0EEEC', '2A8A90'); card(b, t, 100, 1330, col='4AC0A8'); return b


def rf193a():
    b, h, C = who('rf193a', 'Wo', 'brown', 5, up=34, smile=.4, age=.4, brow='4A3A34'); hair(C, 'curls', '5E4640', side=10, top=24, nape=8); v = vested(b, '4A4A28', CREAM, None, 'rolled'); kerchief(b, v, 'E07A2E', size=1.); plate(b, v, 92, 1330, GOLD, (22, 7)); return b
def rf193b():
    b, h, C = who('rf193b', 'Mt', 'tan', 0, up=32, smile=.7); hair(C, 'curls', '2A2426', side=5, top=22, nape=5); v = vested(b, '6E1E2E', 'D0C4BC', 'bow:26242C', armband=armbands(b, (.62,), 9, '6A3A24', None)); plate(b, v, 92, 1330, GOLD, (22, 7)); return b
def rf193c():
    b, h, C = who('rf193c', 'W', 'fair', 0, up=34, smile=.1, lipstick='A8433E'); hair(C, 'wavy', '3A2422', low=72); v = vested(b, '4E3428', '7AA0E0', 'bow:2A2A3A', 'short', legs='4E3428', hem=900); plate(b, v, 92, 1330, GOLD, (22, 7)); return b
def rf193d():
    b, h, C = who('rf193d', 'M', 'fair', 0, up=28, smile=.5, brow='1E181A'); hair(C, 'bun', '1C181C'); v = vested(b, '34345E', CREAM, 'D8902E', 'long', pattern=piping(GOLD, 60, (1500, 965), 3)); plate(b, v, 92, 1330, GOLD, (22, 7)); return b


def rf194a():
    b, h, C = who('rf194a', 'Wh', 'fair', 1, up=36, belly=False, smile=0., brow='A8803A', lipstick='B02A34'); hair(C, 'curly', 'E8C46A', 1.05, low=44); pillbox(C, '5E2440', 'C8C890'); t = cadet(b, '5E2440', 'C8C890', '5A2A44', 890); belt_over(b, t, '2A2024', GOLD, 1050, 20); from extras import poncho; poncho(b, '5E2440', 1290, pattern=edge_bands(('C8C890',)), name='Shoulder cape', over=t); keys(b, b.trousers, -130); shoes(b, 'low', BLACK, gloss=.7); return b
def rf194b():
    b, h, C = who('rf194b', 'Mh', 'dark', 0, up=32, smile=.4); hair(C, 'buzz', '1E1614', 1.05); peaked(C, '34343E', strip=GOLD); t = shirt(b, '34343E', 'short', tuck=False, hem=940, buttons=None, collar='stand', pattern=mix(frogs(GOLD), piping(GOLD, 0, (1520, 940), 3)), armband=armbands(b, (.58,), 12, GOLD, None)); epaulettes(b, t, GOLD); p = slacks(b, '34343E', belt=None, fit=1.2); keys(b, p, -130); shoes(b, 'boot', BLACK); return b
def rf194c():
    b, h, C = who('rf194c', 'W', 'tan', 5, up=36, smile=.4, age=.3); hair(C, 'curls', '4A3234', side=12, top=28, nape=8); v = slipover(b, '26466A', CREAM, 'short', hem=965, pattern=piping('D8604A', 74, (1500, 965), 3)); v.zip(1440); p = slacks(b, '46424C', belt='6A3A28', buckle=GOLD); keys(b, p, -125); shoes(b, 'low', '3A2824'); return b
def rf194d():
    b, h, C = who('rf194d', 'M', 'brown', 1, up=36, smile=.3, brow='6A2E1A'); hair(C, 'bob', '8E3E20', 1.05, low=56); pillbox(C, '1E5A3E', 'F0E4CC'); t = jacket(b, '2E2E36', open=0, under=None, collar='stand', cuff='band', hem=970, zip=None, pockets=(), pattern=panel('EADCC0', GOLD) if 0 else (lambda c, P, b: lay(c, lin('EADCC0'), 1.*(np.abs(P[0]) < 62)*(P[1] > b.centre(P[2])))), armband=armbands(b, (1.75, 1.86), 7, GOLD, None)); buttons2(t, [1400, 1320, 1240, 1160, 1080], 44, GOLD, 9); epaulettes(b, t, GOLD, GOLD, 0); p = slacks(b, '34343C', belt='5A3A28', buckle=GOLD); keys(b, p, 130); shoes(b, 'boot', BLACK); return b


def rf195a():
    b, h, C = who('rf195a', 'W', 'pale', 1, up=38, smile=.1, brow='3A2420', lipstick='B02A34'); hair(C, 'pixie', '4A2A24', top=32, side=5); suit(b, '5A2246', 'F0ECE8', 'bow:7AC0A0', lapel='2A2028', button=GOLD); return b
def rf195b():
    b, h, C = who('rf195b', 'Mt', 'fair', 5, up=34, smile=.7, age=.7, brow='6A6060'); hair(C, 'side', '6E6466', top=24, side=12); suit(b, 'A83226', 'F0ECE8', 'bow:26242C', trousers='3A3234', lapel='26222A', button='26222A', square='F0ECE8'); return b
def rf195c():
    b, h, C = who('rf195c', 'Wh', 'brown', 0, up=36, belly=False, smile=.2, brow='6A2E1A', lipstick='8A3A34'); hair(C, 'curly', '9A4420', low=50); suit(b, '1E4E52', 'EEDCC0', None, shoe='B87A3A', lapel='1A2A30', button=GOLD, armband=armbands(b, (1.85,), 5, 'E0704A', None)); return b
def rf195d():
    b, h, C = who('rf195d', 'M', 'brown', 0, up=36, smile=.2); hair(C, 'front', '241A1C', top=28); suit(b, '3A3848', 'F0ECE8', 'bow:8A2434', open=46, vest='7A2434', button=None, square='F0ECE8'); return b


def rf196a():
    b, h, C = who('rf196a', 'Wt', 'brown', 0, up=34, smile=0., lipstick='7A2A34'); hair(C, 'curly', '2A1C1E', 1.05, low=44); pillbox(C, '7A2434', '2E2A34'); earrings(C, r=6); t = blazer(b, '3A3844', 'E8DCD0', '7A2434', button=GOLD, armband=armbands(b, (1.76,), 6, '8A2A3A', None)); p = slacks(b, '3A3844', belt=None); sling(b, t, '7A4028', (34, 22, 60), -1, 930, strap='7A4028'); shoes(b, 'low', BLACK, gloss=.7); return b
def rf196b():
    b, h, C = who('rf196b', 'Mo', 'brown', 6, up=6, smile=.6, age=1., brow='8A8684'); hair(C, 'ring', '8A8684', top=1, side=4, nape=4); vested(b, '2E3460', '9AD8CC', 'E0704A', 'short', legs='2E3460', shoe=('low', '3A2824'), belt=INK, pattern=piping('8AC8C0', 60, (1500, 965), 3)); p = b.trousers; hip_bag(b, p, -160, INK, '55555E', '55555E', (24, 18, 38), 24); hip_bag(b, p, 160, 'C8503A', 'E8E0D8', 'E8E0D8', (22, 18, 42), 24); return b
def rf196c():
    b, h, C = who('rf196c', 'Wh', 'fair', 0, up=32, belly=False, smile=.1); hair(C, 'curly', '3A2428', 1.05, low=44); peaked(C, '5A2A44', strip='C8D8C0', badge=GOLD); v = slipover(b, '5A2A44', 'B8D0B0', 'short', hem=965, pattern=piping('C8D8C0', 66, (1440, 965), 2.4)); v.zip(1440); p = slacks(b, '5A2A44', belt=None); hip_bag(b, p, -160, INK, '6A8A7A', '6A8A7A', (24, 18, 40), 24); shoes(b, 'boot', INK); return b
def rf196d():
    b, h, C = who('rf196d', 'M', 'fair', 0, up=32, smile=.7, brow='1E181A'); hair(C, 'crop', '1E1A1C', 1.05); peaked(C, '5E1E38', strip=GOLD); t = blazer(b, '6A2240', 'E8DCD0', '4A5A2E', button=GOLD, armband=armbands(b, (1.70, 1.82), 7, GOLD, None)); epaulettes(b, t, '6A2240', GOLD); belt_over(b, t, INK, GOLD, 1050, 20); p = slacks(b, '3A3640', belt=None); hip_bag(b, p, -165, INK, '6A8A7A', '6A8A7A', (24, 18, 44), 24); shoes(b, 'low', BLACK, gloss=.7); return b
