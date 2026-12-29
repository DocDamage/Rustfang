"""Kitchens, bakeries, flower shops, fish stalls, hotels, casinos, cabs and airlines."""
from dress import *
from cast.a057_063 import naval, white_cap, bangles
GOLD, WHITE, BLK = 'E0A93A', 'ECE8E4', '34323A'
FLOUR = splashes('F0ECE6', 11)


def chefcoat(b, col=WHITE, sleeve='rolled', trim=None, buttons='2A282D', ink=None, hem=930, **k): t = shirt(b, col, sleeve, tuck=hem > 1000, hem=hem, buttons=None, collar='stand', trim=trim, fit=1.1, ink=ink, **k); buttons2(t, [1400, 1330, 1260, 1190], 42, buttons, 8); return t
def rf073a():
    b, h, C = who('rf073a', 'W', 'dark', 2, up=158, smile=.2); hair(C, 'curls', '2A1A16', 1.0, side=20, top=10, nape=22); toque(C); earrings(C, kind='stud'); t = chefcoat(b); p = slacks(b, 'B0ACAE', belt=None, pattern=checks('4A464C', 26, .5), fit=1.3); half_apron(b, WHITE, 520, top=b.belt+60); shoes(b, 'low', '26242A'); return b
def rf073b():
    b, h, C = who('rf073b', 'M', 'gold', 3, up=30, smile=-.1); hair(C, 'crop', '1A1618', 1.02, top=8); beanie(C, '3A383E', high=14, cuff=False); chefcoat(b, '46444C', ink=tattoo('3A2A30', .5), hem=1026); slacks(b, '34303A', belt=None, fit=1.2); half_apron(b, '6E4A2E', 500, top=b.belt+30); shoes(b, 'low', '26242A'); return b
def rf073c():
    b, h, C = who('rf073c', 'Ws', 'fair', 1, up=32, brow='9A6E3A', smile=.4); hair(C, 'bun', 'D0A050', 1.05); bandana(C, '8E2438'); t = chefcoat(b, sleeve='short', hem=1026); p = jeans(b, '3A4462', roll=36, hem=88, boots=0.); apron(b, t, '7A2038', low=560, p=p); shoes(b, 'sneaker', 'E8E4DE', 'F0ECE8', stripe=None); return b
def rf073d():
    b, h, C = who('rf073d', 'Mh', 'dark', 6, up=146, beard='walrus', bcol='C9C6C4', brow='6A6664', age=.4, smile=.2); hair(C, 'buzz', 'A8A4A2', 1.0); toque(C, high=138); t = chefcoat(b, sleeve='long', trim=WHITE, armband=armbands(b, (1.72,), 5, '3A5AA8', None), hem=880, cuff='coat'); slacks(b, '34303A', belt=None, fit=1.3); shoes(b, 'low', '26242A'); return b


def rf074a():
    b, h, C = who('rf074a', 'Wh', 'pale', 0, up=36, brow='8A4A26', smile=1., freckles=60, blush=.4); hair(C, 'updo', 'A8542A'); bow_band(C, 'E8E0D0'); t = shirt(b, '46588E', 'rolled', tuck=False, hem=900, pattern=checks('C8CCD8', 40, .5)); p = jeans(b, '46587E', 'loose', roll=44, hem=92, boots=0.); apron(b, t, 'E0D2B0', low=560, p=p); shoes(b, 'loafer', '9A6434', '6A4022'); return b
def rf074b():
    b, h, C = who('rf074b', 'Mh', 'olive', 4, up=30, beard='walrus', smile=.1); hair(C, 'crop', '4A4644', 1.05); beret(C, 'ECE4D8'); polo(b, 'ECE4D8', tuck=True, fit=1.); slacks(b, 'E8E0D4', belt=None, pattern=stripes('5A5458', 24, .2), fit=1.2); half_apron(b, '9A2E38', 600, pattern=FLOUR, top=b.belt+20); shoes(b, 'low', '26242A'); return b
def rf074c():
    b, h, C = who('rf074c', 'Wo', 'dark', 6, up=40, brow='4A4244', age=.3, smile=.7, wide=1.12); hair(C, 'curls', '7A767A', side=16); head_wrap(C, 'E0A820'); earrings(C); t = tee(b, 'E8C860', 'vee', 'three', 1.4, hem=660, arm=1.5, armband=armbands(b, (1.12,), 16, 'C08A3A', 'E8C860')); p = wide_legs(b, 'E4DACA', 60); apron(b, t, '4A6448', low=600, p=p); shoes(b, 'sneaker', 'E8E4DE', 'F0ECE8', stripe=None); return b
def rf074d():
    b, h, C = who('rf074d', 'M', 'gold', 3, up=26, smile=-.1); hair(C, 'bun', '1C171C'); t = knit(b, '8E2A34', 'crew', 'rolled', pattern=CABLE('5E1620'), hem=960); p = jeans(b, '6A4A36', 'loose', roll=44, hem=150, boots=0., ankles=False); apron(b, t, '46587E', low=560, p=p); shoes(b, 'boot', '3E2A30'); return b


def rf075a():
    b, h, C = who('rf075a', 'W', 'tan', 0, up=34, smile=.8, lipstick='A8483E'); hair(C, 'curly', '241A1A', low=160); earrings(C); t = tee(b, 'E090A8', 'scoop', 'three', .7, tuck=True, arm=2.4); mane(t, C, '241A1A', 1320, wave=9); p = jeans(b, '6A86B0', roll=40, hem=90, boots=0.); apron(b, t, '5E6A3A', low=640, p=p); posy(b, t, -80, 1010, ('E88AA0', 'F0ECE6')); bangles(b); chain(b); shoes(b, 'sneaker', 'E8DCD0', 'F0ECE8', stripe=None); return b
def rf075b():
    b, h, C = who('rf075b', 'Mt', 'dark', 6, up=24, beard='full', bcol='B8B4B2', brow='6A6664', age=.4, smile=.3); hair(C, 'short curls', '8E8A8A', side=9, top=12); glasses(C, 'C89A40', 'round'); t = shirt(b, 'E8E0D6', 'rolled', pattern=stripes('6A7494', 26, .16)); kerchief(b, t, 'A8402A'); p = slacks(b, 'B0905E', belt=None, roll=34, hem=84); apron(b, t, '3A4A86', low=620, p=p); posy(b, t, -74, 1010, ('E8B428', 'F0D060')); posy(b, t, 74, 1010, ('F0ECE6', '7A6AB0')); watch(b, 'C9C7CC'); shoes(b, 'low', '7A3A28'); return b
def rf075c():
    b, h, C = who('rf075c', 'Wh', 'pale', 0, up=36, brow='8E4420', smile=.8, freckles=40, belly=False, lipstick='B0483E'); hair(C, 'curly', 'B04E22', 1.05, low=90); brimmed(C, 'D8B46A', 'B0482E', 84, 50, 10, 0); t = dress(b, 'EEE2C8', 420, 'scoop', 'short', .8, 90, arm=2.4, pattern=flowers(('C8485A', 'E08A80'), 66, leaf='7A8A54')); apron(b, t, 'B4482E', low=680, p=None); posy(b, t, -80, 1010, ('F4F0E8', 'F0E8D8')); posy(b, t, 80, 1010, ('C86A98', 'E0A0B8')); chain(b); bangles(b); shoes(b, 'loafer', '5A2A22'); return b
def rf075d():
    b, h, C = who('rf075d', 'M', 'fair', 1, up=36, smile=.1, brow='8A7A8A'); hair(C, 'messy', 'B49ACC'); t = shirt(b, 'EAE2D4', 'rolled', ink=tattoo('3A4A40', .5)); dungarees(b, t, '5A6A3A', cargo=True, roll=34, hem=150, boots=0., ankles=False); posy(b, t, 60, 1330, ('F0A8C0',), n=3); watch(b, '6A4030'); shoes(b, 'boot', '26242A'); return b


def rf076a():
    b, h, C = who('rf076a', 'Wt', 'gold', 3, up=30, smile=.4); hair(C, 'bun', '1A1618'); bandana(C, 'B84A4E'); t = shirt(b, '46444E', 'rolled', tuck=False, hem=900, glove=('2E52A0', 60)); p = pants(b, '46444E', (22, 24, 24, 24, 20), hem='wellie', blouse=True); apron(b, t, 'E6DCC8', low=430, p=p); shoes(b, 'wellie', '2E4A9A'); return b
def rf076b():
    b, h, C = who('rf076b', 'Mh', 'pale', 6, up=26, beard='long', bcol='D2CECB', brow='A8A4A2', age=.5, smile=.1); beanie(C, '34406E'); t = knit(b, 'D8C8A0', 'crew', 'rolled', tuck=True, hem=1026, pattern=CABLE('B0A078')); waders(b, t, 'E0702A'); return b
def rf076c():
    b, h, C = who('rf076c', 'Ws', 'dark', 2, up=36, smile=.1); hair(C, 'puff', '1A1210'); bandana(C, '3A6AB8'); earrings(C); t = tee(b, 'ECE8E2', pattern=stripes('3A4A7A', 26, .42, False), tuck=True, fit=.6); p = pants(b, '3E3C48', (30, 32, 32, 28, 22), hem='wellie', blouse=True, gloss=.6); apron(b, t, 'E0B020', low=460, p=p); shoes(b, 'wellie', '34323E'); return b
def rf076d():
    b, h, C = who('rf076d', 'M', 'tan', 1, up=8, beard='goatee', smile=0.); t = hoodie(b, 'A8A4AA', pocket=False, sleeve='three', tuck=False, hem=1010, glove=('C02A30', 50)) if 0 else hoodie(b, 'A8A4AA', pocket=False, sleeve='three', hem=1010, glove=('C02A30', 50)); waders(b, t, '2E8A84'); return b


def rf077a():
    b, h, C = who('rf077a', 'Wh', 'tan', 0, up=30, smile=.8, belly=False); hair(C, 'bun', '241A1C'); t = dress(b, '6E9A80', 430, 'shirt', 'short', .8, 50, collar='shirt', trim='ECE6DA'); t.buttons([1440, 1380, 1310, 1240], 'ECE6DA', r=5); half_apron(b, 'ECE4D4', 640); plate(b, t, 96, 1392, 'ECE6DA', metal=0.); watch(b); shoes(b, 'low', '4A3A36'); return b
def rf077b():
    b, h, C = who('rf077b', 'Ms', 'fair', 0, up=34, brow='6A4028', smile=.1); hair(C, 'side', '7A4E32'); t = shirt(b, '8A2438', 'short', tuck=False, hem=930, collar='stand', buttons=None); plate(b, t, 96, 1392, 'ECE6DA', metal=0.); p = slacks(b, BLK, belt=None); half_apron(b, '2E2C32', 660, top=b.belt+30); shoes(b, 'low', '26242A'); return b
def rf077c():
    b, h, C = who('rf077c', 'Wt', 'dark', 2, up=30, smile=.1); hair(C, 'updo', '1E1412'); earrings(C); polo(b, '7A48A0', tuck=True, glove=('E0B820', 30)); cargos(b, '3A3C58', cuffed=False); half_apron(b, '34323A', 720, top=b.belt+20); shoes(b, 'sneaker', '5A4A70', 'D8D4D0', stripe=None); return b
def rf077d():
    b, h, C = who('rf077d', 'Mh', 'olive', 6, up=22, beard='tash', bcol='9A9694', brow='5A5654', age=.3, smile=0.); hair(C, 'back', 'A8A4A2'); t = shirt(b, '6A88D0', 'short', collar='stand', buttons='E8E4E0', trim='ECE8E4'); plate(b, t, 96, 1392, 'E8E4E0', metal=0.); p = slacks(b, '3A363E', belt='26242A', fit=1.2); rag(b, p, -150, 'ECE4D4', 990); watch(b); shoes(b, 'low', '26242A'); return b


def cross_keys(b, t, x=96, z=1385): badge(b, t, x, z, GOLD, .7)
def rf078a():
    b, h, C = who('rf078a', 'W', 'dark', 6, up=36, brow='5A5456', age=.2, smile=.5, lipstick='7E2A34'); hair(C, 'updo', '9A9698'); earrings(C); t = blazer(b, '5A2348', None, collar=None, button=GOLD, hem=930); kerchief(b, t, 'E0B870', flowers(('7E2434', '9A3A30'), 30), size=1.2); cross_keys(b, t); b.nobelt = True; skirt(b, '5A2348', 420, 4); watch(b, GOLD); heels(b, '6A2438'); return b
def rf078b():
    b, h, C = who('rf078b', 'Mt', 'fair', 1, up=28, brow='A8803A', smile=.2); hair(C, 'side', 'D8B060'); st = stripes('7A7680', 14, .1); t = blazer(b, '3A3840', 'EEEAE6', '5A2338', button=None, pattern=st, square='EEEAE6'); buttons2(t, [1230, 1150], 46, GOLD, 9); cross_keys(b, t); slacks(b, '3A3840', belt=None, pattern=st); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf078c():
    b, h, C = who('rf078c', 'W', 'brown', 4, up=26, smile=.4, lipstick='8E3A3A'); hair(C, 'bob', '1C181C', low=96); earrings(C); t = blazer(b, '1E5450', 'EEE8E0', None, button=GOLD, hem=880); kerchief(b, t, 'E0A830', size=1.1); plate(b, t, 96, 1392); slacks(b, '1E5450', belt=None, fit=.8); heels(b); return b
def rf078d():
    b, h, C = who('rf078d', 'Mh', 'fair', 3, up=22, smile=.8); hair(C, 'back', '1E1A1E'); glasses(C, '26242A', 'square'); t = jacket(b, '6E1A2C', open=0, under=('EEEAE6', 'crew'), collar='stand', ccol='6E1A2C', cuff='coat', hem=860, zip=None, button=GOLD, armband=cufftape(b, GOLD, 1.74, 5), pattern=piping(GOLD, 14, (1500, 860), 3), gloss=.4, fit=1.1, trim='6E1A2C'); slacks(b, BLK, belt=None, fit=1.2); shoes(b, 'low', '1E1C20', gloss=.85); return b


def rf079a():
    b, h, C = who('rf079a', 'W', 'fair', 0, up=34, smile=.2, brow='4A2A20', lipstick='A8302E'); hair(C, 'curly', '4A2A22', low=120); earrings(C, 'D8D8DC'); v = slipover(b, 'A82A30', 'ECE4D8', 'long', buttons=GOLD, hem=985, pattern=quilted('6E141C', 40)); slacks(b, BLK, belt=None, fit=.6); heels(b); return b
def rf079b():
    b, h, C = who('rf079b', 'Mh', 'dark', 6, up=6, beard='full', bcol='A8A4A2', brow='5A5654', age=.2, smile=.1); v = slipover(b, '1E5E3E', 'ECE4D8', 'long', 'bow:26242A', buttons=GOLD, hem=970); slacks(b, BLK, belt=None, fit=1.2); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf079c():
    b, h, C = who('rf079c', 'W', 'tan', 0, up=30, smile=.2, lipstick='A8382E'); hair(C, 'pony', '3A221C', low=280); earrings(C); b.shoulders(); v = Top(b, 'Waistcoat', BLK, hem=990, ease=.4, neck='vee', sleeve=None, tuck=False, fold=.5, trim=GOLD); v.make(); v.buttons([1390, 1310, 1230, 1150], GOLD, r=6); b.nobelt = True; skirt(b, BLK, 450, 4); chain(b); bangles(b); heels(b); return b
def rf079d():
    b, h, C = who('rf079d', 'M', 'gold', 3, up=36, smile=.1); hair(C, 'quiff', '1A161A'); slipover(b, '5E2A80', 'ECE4D8', 'rolled', '26242A', buttons=GOLD, hem=975, pattern=quilted('3A1656', 40)); slacks(b, BLK, belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b


def cab_card(b, t): card(b, t, ribbon='26242A')
def rf080a():
    b, h, C = who('rf080a', 'Wt', 'tan', 4, up=34, smile=.4, lipstick='A04A3E'); hair(C, 'curly', '3A2820', low=86); earrings(C); t = jacket(b, '4A72A8', open=40, under='E8DCC8', cuff='roll', sleeve='rolled', hem=990, zip=None, pockets='chest'); scarf(b, t, 'A8382E', argyle('D8A060', 'C86A4A') if 0 else checks('D89A6A', 34, .4), 1, 420, .8); wide_legs(b, '3A363E', 50, hem=100); watch(b, GOLD); shoes(b, 'boot', '4A302A'); return b
def rf080b():
    b, h, C = who('rf080b', 'Mh', 'olive', 6, up=48, beard='long', bcol='C2BEBC', brow='8A8684', age=.4, smile=.6); turban(C, '3438A0'); t = shirt(b, 'DCDCE4', 'rolled', pattern=checks('5A6AA8', 36, .5)); utility(b, '7A4A2A', 62); cab_card(b, t); slacks(b, '4A3E40', belt='26242A', buckle='D9B25A', fit=1.4); watch(b); shoes(b, 'boot', '7A4A2A', '3A302C'); return b
def rf080c():
    b, h, C = who('rf080c', 'Ws', 'dark', 2, up=34, smile=.1); hair(C, 'short curls', '1A1210', line='woman'); earrings(C); t = jacket(b, 'E0B020', open=50, under='34323A', collar='hood', cuff='rib', hem=990, zip=None, armband=sleeve_line('4A464E', 8)); cab_card(b, t); joggers(b, '4A444C', 'E8E4E0'); watch(b); shoes(b, 'sneaker', 'D8D4D0', 'EEEAE4', stripe='E0A820'); return b
def rf080d():
    b, h, C = who('rf080d', 'M', 'fair', 1, up=30, beard='stubble', bcol='A8763A', brow='9A6E3A', smile=.1); hair(C, 'curls', 'C08E4A', 1.05, side=16, top=8, nape=14); flat_cap(C, '6A5A58', tweed('4A3E3E')); inner(b, 'A85A4E', 'shirt', 'shirt', checks('E0D0B8', 36, .4), hem=900); t = jacket(b, '5A5A34', open=44, under=None, collar='shirt', hem=930, zip=None, pockets='chest hip'); cab_card(b, t); jeans(b, '3E4C74', roll=44, hem=150, boots=0., ankles=False); shoes(b, 'boot', '6E3A28', '3A302C'); return b


def wings(b, t): plate(b, t, 96, 1385, GOLD, (30, 7), 'E0A93A', name='Wings')
def rf081a():
    b, h, C = who('rf081a', 'W', 'dark', 2, up=30, smile=.4); hair(C, 'bun', '1E1412', 1.05); peaked(C, '2E2E3E', '1E1C20'); earrings(C, kind='stud'); t = blazer(b, '34343E', 'EEEAE6', '26242A', button=GOLD, armband=armbands(b, (1.60, 1.70, 1.80), 5, GOLD, None)); wings(b, t); slacks(b, '34343E', belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b
def pilot_shirt(b, sleeve): t = shirt(b, 'EEEAEA', sleeve); t.pocket(100, 1330, (42, 48)); necktie(b, t, '26242A'); epaulettes(b, t); wings(b, t); return t
def rf081b():
    b, h, C = who('rf081b', 'Mh', 'fair', 6, up=24, beard='tash', bcol='B8B4B2', brow='7A7674', age=.4, smile=.1); hair(C, 'side', 'BEBABA'); pilot_shirt(b, 'rolled'); slacks(b, '34365A', belt='26242A', buckle='D9B25A', fit=1.1); watch(b, 'C9C7CC'); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf081c():
    b, h, C = who('rf081c', 'Ws', 'dark', 2, up=30, smile=.3, lipstick='7E3030'); hair(C, 'bun', '1E1412', 1.05); peaked(C, '2E2E4E', '1E1C20'); earrings(C, kind='stud'); pilot_shirt(b, 'short'); b.nobelt = True; skirt(b, '34343E', 450, 4); watch(b, 'C9C7CC'); heels(b); return b
def rf081d():
    b, h, C = who('rf081d', 'M', 'fair', 3, up=30, smile=.2); hair(C, 'crop', '1A161A', 1.05); peaked(C, '2E3050', '1E1C20'); t = naval(b, '2E3050'); wings(b, t); return b
