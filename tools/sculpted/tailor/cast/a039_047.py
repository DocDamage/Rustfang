"""Hotel doors, groceries, runners, tourists, skaters, parents, jazz, galleries and the night."""
from dress import *
GOLD, YEL, GREY = 'E0A93A', 'E2E03A', 'C2C1C6'


def greatcoat(b, col, tie, glove=None, hem=420, belt=True):
    s = inner(b, 'E8E4E2', 'crew', 'shirt') if 0 else Top(b, 'Shirt', 'E8E4E2', hem=1010, ease=.5, neck='crew', sleeve=None, fold=.5); b.neck(); s.make(arms=False); s.collar('shirt', size=.86, worn_under=True); necktie(b, s, tie)
    t = coat(b, col, hem, 0, None, 'lapel', 1.2, flare=40, button=None, glove=glove, pattern=piping(GOLD), armband=cufftape(b, GOLD, 1.72, 7), inner=8); buttons2(t, [1290, 1200, 1110], 50, GOLD, 10); b.nobelt = True; return t
def rf039a():
    b, h, C = who('rf039a', 'Mt', 'dark', 6, up=30, beard='tash', bcol='C9C6C4', brow='8A8684', age=.4, smile=0.); hair(C, 'buzz', 'A8A4A2', 1.12); peaked(C, '7E2434', '1E1C20'); greatcoat(b, '7E2434', '2A282D'); slacks(b, '34303A'); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf039b():
    b, h, C = who('rf039b', 'W', 'brown', 2, up=40, smile=.7); g = hair(C, 'back', '1A1214', 1.0, line='woman'); braid(g, C.at(np.array(1.9), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -50, -150), (6, -50, -260), (8, -46, -360)], 28, 10, tie='B8323E'); pillbox(C, '7E2434'); earrings(C); t = greatcoat(b, '7E2434', '2A282D'); plate(b, t, 92, 1390); slacks(b, '2E2C34'); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf039c():
    b, h, C = who('rf039c', 'M', 'fair', 1, up=32, eyes='green', brow='A8783A', smile=.8); hair(C, 'curls', 'D0A050', 1.1, side=12, nape=10); peaked(C, '26382E', '1E1C20'); greatcoat(b, '2A3C32', '2A282D', ('EEEAE8', 30)); slacks(b, '26382E', pattern=sidestripe(GOLD, 9)); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf039d():
    b, h, C = who('rf039d', 'Wo', 'fair', 5, up=30, brow='A8A29A', smile=.4, age=.3, lipstick='A83238'); hair(C, 'bob', 'D8D4CE', 1.12, low=78); peaked(C, '1E4632', '1E1C20'); greatcoat(b, '1E4632', 'D8A040', ('2A282D', 30)); slacks(b, '2E2C34'); shoes(b, 'low', '1E1C20', gloss=.85); return b


def rf040a():
    b, h, C = who('rf040a', 'Wh', 'tan', 0, up=24, smile=.8, belly=False); g = hair(C, 'back', '1C1414', line='woman'); braid(g, C.at(np.array(1.8), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -54, -150), (6, -54, -250), (8, -46, -360)], 30, 10, tie='E0B030'); band(C, .78, 'E0B030', 16, 16, name='Hair band', slope=.1); polo(b, 'E0B030', tuck=True); v = utility(b, '2E5E62', 52); plate(b, v, 98, 1392, 'F0D890'); jeans(b, '3A363E', 'straight'); shoes(b, 'sneaker', 'E2DEDA', 'EEEAE6', stripe=None); return b
def rf040b():
    b, h, C = who('rf040b', 'Mh', 'fair', 1, up=34, brow='9A5E2E', smile=.8); hair(C, 'curls', 'B87A3E', side=20, nape=14); polo(b, '6A7E3E', tuck=True); v = utility(b, '1E4850', 50); plate(b, v, 98, 1392, 'F0D890'); jeans(b, '6E6A70', 'straight', belt='2A282D'); watch(b); shoes(b, 'sneaker', '3E5A5E', 'E2DEDA', stripe='E2DEDA'); return b
def rf040c():
    b, h, C = who('rf040c', 'Wo', 'olive', 6, up=20, brow='5A5456', age=.5, smile=.9, wide=1.1); g = hair(C, 'back', '8E8A8C', line='woman'); braid(g, C.at(np.array(1.8), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -54, -140), (6, -54, -230), (8, -46, -330)], 30, 9, tie='B8323E'); t = tee(b, 'D8922A', 'crew', 'three', 1., hem=720, pattern=bands((750,), 16, 'F0D08A', None), armband=armbands(b, (1.15,), 12, 'F0D08A', None)); v = Top(b, 'Waistcoat', '8E2430', hem=860, ease=1.4, inner=16, neck='deep', sleeve=None, tuck=False, fold=.6); v.make(arms=False); v.pocket(118, 1010, (52, 50), False); card(b, v, ribbon='2A282D'); joggers(b, '34303A', hem=110, pattern=None); watch(b, GOLD); shoes(b, 'sneaker', '6A666A', '8A868A', stripe=None); return b
def rf040d():
    b, h, C = who('rf040d', 'Ms', 'deep', 2, up=30, smile=.8); hair(C, 'dreads', '1A1210', low=56, line='man'); tee(b, 'E0B030', fit=1.2, hem=930); v = utility(b, '2E4678', 52); plate(b, v, 98, 1392, 'F0D890'); cargos(b, '2E2A30', cuffed=False, ease=(30, 30, 30, 28, 22)); watch(b, '5A3A28'); shoes(b, 'sneaker', 'A8A4A8', 'E2DEDA', stripe='3E5A8A'); return b


NEON = 'C8DC30'
def rf041a():
    b, h, C = who('rf041a', 'W', 'dark', 6, up=44, brow='6A6466', smile=.4, age=.2); hair(C, 'puff', '9E9A9C'); band(C, .98, NEON, 12, 15, name='Headband'); earrings(C); jacket(b, 'E05A48', open=0, under='2A2A34', collar='stand', cuff='rib', hem=1000, sleeve='three', zip='D8D8DC', pockets='slit'); leggings(b, '46404E', hem=330, pattern=sidestripe('B8B4C0', 3)); b.bare_legs(420, 70); watch(b, NEON); shoes(b, 'sneaker', NEON, 'E8E6DC', stripe='8A9A20'); return b
def rf041b():
    b, h, C = who('rf041b', 'Mt', 'gold', 3, up=30, smile=.2); hair(C, 'under', '1C171A'); tank(b, '2E4E9E', 'tank', .6, pattern=side_panels('D8DCE8', 0, 10)); s = shorts(b, '34323E', hem=640, legs=False, pattern=sidestripe(NEON, 5)); leggings(b, '3E3A46', hem=96, name='Tights', pattern=sidestripe('B8B4C0', 3)); watch(b); shoes(b, 'sneaker', NEON, 'E8E6DC', stripe='8A9A20'); return b
def rf041c():
    b, h, C = who('rf041c', 'Ws', 'fair', 1, up=30, brow='4A2A1E', smile=.9); hair(C, 'pony', '4A2A1E', low=230); glasses(C, 'E8E4E2', 'square', lens='3A6AC0'); tank(b, '2E8A90', 'tank', .35, pattern=side_panels('D8E8E8', 0, 8)); shorts(b, '6A2E62', hem=720, ease=(10, 10, 14, 20, 22)); socks(b, 'E8E4E2', 170); watch(b); shoes(b, 'sneaker', '8AA0B8', 'E8E6E2', stripe='3A5A8A'); return b
def rf041d():
    b, h, C = who('rf041d', 'Mt', 'tan', 6, up=32, beard='stubble', bcol='5A5456', brow='3A3436', smile=.5, age=.2); hair(C, 'short curls', '7E7A7C'); band(C, .98, 'B05A62', 12, 22, name='Headband'); hoodie(b, '6E2434', zip=True, sleeve='three', armband=armbands(b, (.5,), 8, 'D8D4D8', None)); shorts(b, '34364E', hem=600, pattern=sidestripe('D8D4D8', 4)); socks(b, 'E8E4E2', 190); watch(b); shoes(b, 'sneaker', NEON, 'E8E6DC', stripe='8A9A20'); return b


def rf042a():
    b, h, C = who('rf042a', 'Mh', 'pale', 4, up=26, brow='C09A6A', smile=1., wide=1.05); hair(C, 'crop', 'C8A468', 1.12); bucket(C); t = shirt(b, '2E7E88', 'short', tuck=False, hem=900, fit=1.3, pattern=flowers(('E0705A', 'E8E0C8', 'D8C840'), 96, leaf='7AA858')); camera(b, t); sling(b, t, '6E5A44', (76, 28, 50), 1, 960); s = shorts(b, 'A8865A', hem=600, shoe=140); s.cargo(700, (62, 62)); socks(b, 'E8E4DE', 170); sandals(b); watch(b, 'C9C7CC'); return b
def rf042b():
    b, h, C = who('rf042b', 'Wo', 'olive', 6, up=26, brow='4A4042', smile=.9, wide=1.1); hair(C, 'curls', '4A4246', 1.05, side=24, nape=24); brimmed(C, 'DCC08A', '2E4058', 74, 52, 8, 0); glasses(C, '2A2226', 'round', lens='2A2A30'); earrings(C); t = tee(b, 'EADFC8', 'vee', 'three', 1.4, hem=700, pattern=mix(flowers(('C8404E', 'D88A4A'), 92, leaf='6A8A7A'), bands((715,), 12, 'D88A80', None))); camera(b, t); pants(b, 'E6DCC8', (30, 30, 32, 28, 22), hem=300, boots=0., fold=.8); b.bare_legs(420, 70); sandals(b, '7A4E30', None); watch(b, GOLD); return b
def rf042c():
    b, h, C = who('rf042c', 'Mo', 'dark', 6, up=26, beard='goatee', bcol='C9C6C4', brow='8A8684', age=.5, smile=.9); hair(C, 'buzz', 'B0ACAA', 1.1); brimmed(C, 'DCC08A', '6A2E2E', 44, 48, 12, 8); glasses(C, '4A3226', 'round'); t = shirt(b, 'C08A2A', 'short', tuck=False, hem=900, fit=1.2, pattern=flowers(('EADFC8', 'EADFC8'), 90)); camera(b, t); slacks(b, 'DCCEB4', belt=None, fit=1.3); watch(b, 'C9C7CC'); shoes(b, 'sneaker', 'A82E38', 'E8E4E0', stripe='E8E4E0'); return b
def rf042d():
    b, h, C = who('rf042d', 'Ws', 'gold', 3, up=26, smile=1., blush=.3); hair(C, 'twin', '241A1C', 1.05, low=210); bucket(C, 'E0D2B4'); t = coat(b, 'E0B020', 730, 34, ('E0D4C0', 'crew'), 'hood', cuff='rib', flare=26); camera(b, t, z=1260); backpack(b, t, '8A2A34'); jeans(b, '46628E', 'loose', roll=44, hem=88, boots=0.); shoes(b, 'sneaker', 'A8323E', 'E8E0D4', stripe='E8E0D4'); return b


def rf043a():
    b, h, C = who('rf043a', 'Ws', 'fair', 2, up=26, smile=-.2, eyes='grey'); hair(C, 'shag', '4A2A62', 1.05, low=150); beanie(C, '34323A'); tee(b, '3A363C', fit=1.6, hem=860, sleeve='short', arm=1.8, pattern=chest_mark('D8702A', 'bolt', 0, 1240, 90), ink=lambda c, h_, a, t=None: (long_under(b, 'E8E4DE')(c, h_, a, t), lay(c, lin('2A282D'), 1.*((h_/20 % 1) < .5)*(h_ < b.reach('long')-6))) and None); p = jeans(b, '3E3A42', 'loose', pattern=rips(), ease=None) if 0 else pants(b, '3E3A42', (44, 44, 40, 32, 24), pattern=rips(), hem=70); wallet_chain(b, p); chain(b, 'C9C7CC'); shoes(b, 'sneaker', '2A282D', 'EEEAE4', stripe='EEEAE4'); return b
def rf043b():
    b, h, C = who('rf043b', 'Ms', 'dark', 1, up=24, beard='soul', smile=.6); hair(C, 'dreads', '241614', 1.05, low=110, line='man'); baseball(C, '4E6E46', back=True); tee(b, 'EAE0CE', fit=1.1, arm=1.5, hem=960); j = Top(b, 'Jersey', '5A2E82', hem=860, ease=1.6, inner=8, neck='tank', sleeve=None, tuck=False, trim='E0B030', pattern=mix(side_panels('E0B030', 0, 26), jersey_number('23', 'E8DCC0', 'E0B030'))); j.make(arms=False); chain(b); shorts(b, '7A90B8', hem=470, ease=(40, 40, 40, 34, 24)); socks(b, 'E8E4DE', 230); shoes(b, 'sneaker', '2A282D', 'EEEAE4', stripe='EEEAE4'); return b
def rf043c():
    b, h, C = who('rf043c', 'Ms', 'gold', 3, up=24, smile=.1); hair(C, 'shag', '1E181C', 1.05, low=70); baseball(C, 'B02E38'); hoodie(b, 'E0A020', fit=1.7, hem=930); pants(b, '46587E', (52, 50, 46, 36, 26), hem=66); shoes(b, 'sneaker', '34323A', 'EEEAE4', stripe='EEEAE4'); return b
def rf043d():
    b, h, C = who('rf043d', 'Ms', 'pale', 1, up=34, eyes='green', brow='A8481E', smile=.4); hair(C, 'curls', 'C2521E', side=22, nape=18); shirt(b, '2E4E3A', 'rolled', under='E8E0D0', open=50, tuck=False, hem=890, fit=1.4, pattern=checks('D8C08A', 60, .5)); chain(b, 'E8E4DE'); p = pants(b, '3A363E', (44, 42, 38, 32, 24), hem=70); p.cargo(); wallet_chain(b, p); shoes(b, 'sneaker', '34323A', 'EEEAE4', stripe='EEEAE4'); return b


def rf044a():
    b, h, C = who('rf044a', 'M', 'olive', 1, up=48, beard='full', smile=.7); turban(C, '34406E'); u = 'A0B0D8'; t = jacket(b, 'B07A2A', open=48, under=(u, 'crew'), collar=None, cuff='band', zip=None, pockets='chest', pattern=cords('7A4E14', 10)); Top(b, 'Hood', u, hem=1000, ease=1.5, neck='crew', sleeve=None).collar('hood', u); backpack(b, t, '3E4670'); jeans(b, '34323A'); shoes(b, 'sneaker', 'C83E34', 'EEEAE4', stripe='EEEAE4'); return b
def rf044b():
    b, h, C = who('rf044b', 'W', 'pale', 0, up=30, eyes='green', brow='8E3E1E', smile=1.); hair(C, 'curls', '9E3E1E', side=24, nape=20); shades_up(C); t = coat(b, '5E6034', 830, 46, None, 'hood', cuff='roll', sleeve='rolled', flare=14); u = Top(b, 'Striped top', 'EAE4DA', hem=1000, ease=.4, neck='crew', sleeve=None, pattern=stripes('4A4C60', 32, .35, False)); b.neck(); u.make(arms=False); backpack(b, t, 'D8B48A'); jeans(b, '4E6690', roll=40, hem=90, boots=0.); shoes(b, 'sneaker', 'D8CEC0', 'EEEAE4', stripe='3E5A8A'); return b
def rf044c():
    b, h, C = who('rf044c', 'Mh', 'pale', 4, up=14, brow='9A6E44', smile=.9, age=.1); hair(C, 'ring', 'A8784A', side=16); t = shirt(b, 'D8D4D8', 'rolled', tuck=False, hem=900, fit=.8, pattern=checks('4A62A0', 50, .45)); v = Top(b, 'Padded waistcoat', '46424C', hem=950, ease=1.6, inner=14, neck='deep', sleeve=None, open=34, tuck=False, fold=.3, puff=62); v.make(arms=False); v.collar('stand'); s = shorts(b, 'B08E62', hem=590, shoe=150); s.cargo(695, (58, 58)); socks(b, 'E8E4DE', 180); watch(b); shoes(b, 'sneaker', '46587E', 'E2DEDA', stripe='D8D4D0'); return b
def rf044d():
    b, h, C = who('rf044d', 'Wt', 'dark', 2, up=30, smile=.8); hair(C, 'pony', '2A1816', low=380); earrings(C); t = knit(b, '2E5458', 'crew', 'three', fit=.6, collar='turtle', pattern=CABLE('1C383C')); v = Top(b, 'Quilted waistcoat', '6E2A40', hem=960, ease=1.35, inner=12, neck='deep', sleeve=None, tuck=False, fold=.4, pattern=quilted('45162A', 56)); v.make(arms=False); v.collar('stand'); v.zip(1462); tote(b, v, 'C88A5A', -1, (130, 44, 120), 960); jeans(b, '3E3A48', 'flare', hem=66); shoes(b, 'sneaker', 'E2D8C8', 'EEEAE4', stripe='C8506A'); return b


def suit(b, col, shirt_=None, open=50, pattern=None, wide=1.2, hem=60, **k): t = blazer(b, col, shirt_, open=open, button=None, pattern=pattern, **k); return t
def rf045a():
    b, h, C = who('rf045a', 'Mo', 'dark', 6, up=26, beard='goatee', bcol='C9C6C4', brow='8A8684', age=.4, smile=.6); hair(C, 'buzz', 'B0ACAA', 1.1); brimmed(C, '7A4A3A', '3A2420', 40, 58, 12, 12); st = stripes('A8926E', 22, .12); t = suit(b, 'DCD0B8', '6E1E30', pattern=st, square='6E1E30'); instrument(b, t, z=1230); slacks(b, 'DCD0B8', belt='4A2A24', pattern=st, fit=1.2); shoes(b, 'low', 'E8E0D0', '3A2A24', toe='6A3A2A'); return b
def rf045b():
    b, h, C = who('rf045b', 'Wt', 'tan', 0, up=30, smile=.8, lipstick='A8242E'); hair(C, 'curly', '241616', low=165); flower(C); earrings(C); t = suit(b, '7E1E30', None, collar=None, open=48) if 0 else (inner(b, 'C08E2A', 'scoop'), blazer(b, '7E1E30', None, open=50, button=None, collar=None))[1]; instrument(b, t); slacks(b, '7E1E30', belt='2A282D', buckle='D9B25A', fit=1.5); chain(b); heels(b, '2A2226'); mane(t, C, '241616', 1330, wave=9); return b
def rf045c():
    b, h, C = who('rf045c', 'M', 'gold', 3, up=30, smile=.2); hair(C, 'quiff', '1C171C'); inner(b, '2A2A30', 'crew', 'turtle'); t = blazer(b, '1E5450', None, open=46, button=None, collar=None, square='E0D0A8', gloss=.4); instrument(b, t, tilt=.18); slacks(b, '1E5450', buckle='D9B25A', fit=1.4, gloss=.35); shoes(b, 'loafer', '242228', stripe='D9B25A'); return b
def rf045d():
    b, h, C = who('rf045d', 'Ws', 'dark', 2, up=36, smile=.1); hair(C, 'curls', '1A1214', side=20); earrings(C, r=15); inner(b, 'D8B090', 'shirt', 'shirt', flowers(('A8443E', 'E8D8B8'), 40)); t = blazer(b, '2E3694', None, open=50, button=None, collar=None); buttons2(t, [1180, 1100], 84, GOLD); instrument(b, t); wide_legs(b, '2E3694', 60).belt_on('2A282D', 'D9B25A', 18, 1.); chain(b); shoes(b, 'loafer', '242228', stripe='D9B25A'); return b


def rf046a():
    b, h, C = who('rf046a', 'Wt', 'fair', 1, up=26, brow='9A6E3A', smile=.1); hair(C, 'pixie', 'C89A50'); glasses(C, '2A2226', 'round', lens='26262C'); earrings(C); t = coat(b, '2E3E96', 560, 62, '2A2A30', 'flat', fit=1.9, flare=70, cuff='roll', sleeve='three'); scarf(b, t, 'B8C020', None, 1, 330, 1.2); wide_legs(b, '34323A', 60, hem=130); heels(b); return b
def rf046b():
    b, h, C = who('rf046b', 'Mo', 'fair', 5, up=24, brow='8A8684', age=.5, smile=0.); hair(C, 'side', 'C2BEBC'); glasses(C, '2A282D', 'round'); inner(b, 'A0242E', 'crew', 'turtle'); coat(b, '46444A', 440, 56, None, 'lapel', fit=1.6, flare=46, sleeve='three'); wide_legs(b, '7A665E', 60); shoes(b, 'low', '242228'); return b
def rf046c():
    b, h, C = who('rf046c', 'Wh', 'deep', 6, up=64, smile=.9, lipstick='A82E38'); head_wrap(C, 'D8822E'); glasses(C, 'C8242E', 'square'); earrings(C, r=14); necklace(b); d = dress(b, 'D0601E', 330, 'vee', 'three', 1.5, 110, pattern=shells(), arm=2.2); Pants; watch(b, GOLD); shoes(b, 'loafer', 'C89A30', '8A6A20'); return b
def rf046d():
    b, h, C = who('rf046d', 'Mh', 'pale', 4, up=8, beard='full', bcol='8A4A22', brow='7A4020', smile=.1); glasses(C, '2A282D', 'round'); inner(b, 'EAE4DA'); k = cardigan(b, 'BE842A', 70, 880, 1.8, pattern=CABLE('8A5A14')); pants(b, '5E7EA8', (52, 50, 46, 36, 26), roll=44, hem=96, boots=0.); shoes(b, 'loafer', '4A3028', '2A1E1A'); return b


def biker(b, col, open=50, under=None, sleeve='long', hem=1000, **k): return jacket(b, col, open=open, under=under, collar='lapel', cuff='coat', hem=hem, sleeve=sleeve, pockets='slit', gloss=.6, zip=None, **k)
def rf047a():
    b, h, C = who('rf047a', 'Mt', 'gold', 3, up=30, smile=-.3); hair(C, 'under', '1C171C'); u = inner(b, '9E3E48', pattern=chest_mark('D8B08A', 'round', 0, 1290, 46), hem=960); biker(b, '34323A'); jeans(b, '3A4058', roll=44, hem=150, boots=0.); shoes(b, 'boot', '6E2430', '2A2226'); return b
def rf047b():
    b, h, C = who('rf047b', 'W', 'dark', 2, up=30, smile=-.1); hair(C, 'short curls', '1E8AB0', line='woman'); earrings(C); inner(b, '2A262E', 'scoop'); biker(b, '6E3476', hem=1050, sleeve='three'); jeans(b, '3E3A42', belt='2A282D', roll=36, hem=150, boots=0.); chain(b); shoes(b, 'boot', '2A282D'); return b
def rf047c():
    b, h, C = who('rf047c', 'Ms', 'pale', 1, up=48, brow='B8945A', smile=-.1); hair(C, 'front', 'E0CC98', top=34, side=10, flare=30); inner(b, 'E8E4DC', pattern=chest_mark('2A282D', 'round', 0, 1260, 58, 'A82E48'), hem=930); jacket(b, '8E2446', open=54, under=None, collar=None, cuff='rib', zip=None, trim='2A282D', gloss=.5, pockets='slit', fit=1.6); p = jeans(b, '2E2C34', 'slim', pattern=rips('E8C0A0'), hem=150, belt='2A282D'); wallet_chain(b, p); shoes(b, 'boot', '242228'); return b
def rf047d():
    b, h, C = who('rf047d', 'Ws', 'tan', 0, up=24, smile=0.); hair(C, 'wavy', '1E1820', low=165); earrings(C); b.neck(); inner(b, '2A262E', 'scoop', hem=1090); mane(biker(b, 'A8A4A8', hem=1040), C, '1E1820', 1300, tips='6E3E8E'); chain(b); p = pants(b, '6E3E76', (44, 42, 38, 30, 20), blouse=True, hem=190); p.cargo(); drawstring(b, p, '6E3E76'); shoes(b, 'boot', '2A282D'); return b
