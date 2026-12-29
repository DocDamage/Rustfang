"""Ferry decks, harbour pilots, docks, water rescue, the stage, the bar and the decks."""
from dress import *
NAVY, GOLD, YEL = '34385E', 'E0A93A', 'E0AE20'
RAIL = dict(boots=1.1, blouse=True, hem=130)
LEGTAPE = bands((262,), 15, SILVER, None)


def rf057a():
    b, h, C = who('rf057a', 'W', 'tan', 0, up=24, smile=.1); hair(C, 'curls', '1A1618', 1.05, side=16, top=10, nape=16); beanie(C, NAVY); t = hoodie(b, NAVY, pocket=False, hem=900, glove=('3A383E', 14), armband=armbands(b, (.75,), 14, SILVER, None)); lifevest(b, 'E0702A'); cargos(b, NAVY, pattern=mix(knees('2A2C48'), LEGTAPE)); shoes(b, 'boot', '4A3A34', '8A6A48', 'D0A02E'); return b
def rf057b():
    b, h, C = who('rf057b', 'Mh', 'pale', 6, up=24, beard='full', bcol='C9C6C4', brow='A8A4A2', age=.5, smile=.1); beanie(C, NAVY); knit(b, NAVY, 'crew', 'rolled', collar='turtle', pattern=CABLE('1E2240'), hem=900); lifevest(b, YEL); cargos(b, '34323A', pattern=LEGTAPE, gloss=.5); shoes(b, 'boot', 'C08A34', '8A6028', '8A6028'); return b
def rf057c():
    b, h, C = who('rf057c', 'Wo', 'dark', 6, up=24, brow='8A8684', age=.3, smile=.2); hair(C, 'curly', 'B0ACB0', 1.05, low=150); beanie(C, 'E0702A'); earrings(C); t = hoodie(b, '4A4868', pocket=False, sleeve='three'); dungarees(b, t, YEL, rags=mix(knees('4A484E'), LEGTAPE), **RAIL); lifevest(b, '4A4C78', tape='C9C7CC'); shoes(b, 'boot', '4A3A34', '3A302C'); return b
def rf057d():
    b, h, C = who('rf057d', 'M', 'dark', 2, up=36, smile=.8); hair(C, 'afro', '1A1210', top=30, side=24, nape=16); t = jacket(b, YEL, open=0, under=('4A4850', 'crew'), collar='hood', cuff='rib', hem=900, gloss=.45, zip=None, armband=armbands(b, (.75,), 14, SILVER, None)); lifevest(b, 'C8322E'); cargos(b, YEL, pattern=mix(knees('4A484E'), LEGTAPE), gloss=.45); shoes(b, 'boot', '34323A'); return b


def naval(b, sl='34323E', hem=840, rings=(1.62, 1.72, 1.82)): t = blazer(b, '2E3050', 'E8E6E4', '26262C', button=None, hem=hem, armband=armbands(b, rings, 5, GOLD, None)); buttons2(t, [1270, 1190, 1110], 46, GOLD, 9); slacks(b, sl, belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return t
def white_cap(C): peaked(C, 'E8E5E0', '1E1C20', strip='22222A')
def rf058a():
    b, h, C = who('rf058a', 'Mt', 'dark', 6, up=30, beard='short', bcol='D8D4D0', brow='8A8684', age=.5, smile=-.1); hair(C, 'buzz', 'C6C2C0', 1.1); white_cap(C); naval(b, '3E3A44', 790); return b
def rf058b():
    b, h, C = who('rf058b', 'Ws', 'fair', 3, up=30, smile=.4); hair(C, 'bun', '1C171C', 1.05); white_cap(C); naval(b, '2E3050'); return b
def rf058c():
    b, h, C = who('rf058c', 'Mt', 'tan', 1, up=30, beard='full', smile=.3); hair(C, 'crop', '2A1C18', 1.05); white_cap(C); t = shirt(b, 'ECE8E6', 'short', tuck=True); t.pocket(100, 1335, (44, 50)); epaulettes(b, t, '2A2A40'); slacks(b, '34365A', buckle='D9B25A'); watch(b, 'C9C7CC'); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf058d():
    b, h, C = who('rf058d', 'Wo', 'dark', 6, up=30, brow='6A6466', age=.4, smile=.2, wide=1.14); hair(C, 'curls', 'A8A4A8', 1.05, side=20, nape=18); white_cap(C); earrings(C); naval(b, '55505A', 790); return b


def rf059a():
    b, h, C = who('rf059a', 'W', 'fair', 1, up=30, brow='9A6E3A', smile=.1); hair(C, 'pixie', 'D0A458', 1.05); hardhat(C, 'B8282E'); inner(b, 'E8E4DE'); u = Top(b, 'Shirt back', 'E8E4DE', hem=1010, ease=.5, neck='crew', sleeve=None); dungarees(b, u, '46587E', cargo=True, rags=RUB, **RAIL); jacket(b, 'B07A2A', open=70, under=None, collar='hood', ccol='9A969A', cuff='roll', sleeve='rolled', zip=None, hem=960, glove=WORK, pockets='hip', inner=16); shoes(b, 'boot', '7A4E30', '3A302C'); return b
def rf059b():
    b, h, C = who('rf059b', 'M', 'tan', 1, up=30, beard='short', smile=.2); hair(C, 'curls', '1A1514', 1.05, side=16, top=10, nape=16); hardhat(C, '3A68A8'); shirt(b, '8E2A30', 'rolled', tuck=False, hem=900, pattern=buffalo(), glove=('4A4640', 16)); hivis(b, HV, SILVER, 'E0702A', open=30); cargos(b, '5E5644', pattern=RUB); shoes(b, 'boot', '6E4A30', '3A302C', 'D0A02E'); return b
def rf059c():
    b, h, C = who('rf059c', 'Wt', 'tan', 0, up=30, smile=.2); hair(C, 'twin', '1C1618', 1.05, low=230); hardhat(C, '3E6A4A'); earrings(C); workcoat(b, 'E0662A', 26, ('46444C', 'crew'), 'hood', glove=('4A4640', 16), hem=960); cargos(b, '6E6870'); shoes(b, 'boot', '6E4A30', '3A302C', 'D0A02E'); return b
def rf059d():
    b, h, C = who('rf059d', 'Mh', 'pale', 1, up=30, beard='long', bcol='A8542A', brow='8E4420', smile=.1); hair(C, 'curls', 'A8542A', 1.05, side=18, top=8, nape=18); hardhat(C, 'E0A828'); t = knit(b, '3E3A40', 'crew', 'rolled', tuck=True, hem=1026, pattern=CABLE('2A272C'), glove=WORK); dungarees(b, t, '46587E', cargo=True, rags=RUB, **RAIL); shoes(b, 'boot', '7A4E30', '3A302C'); return b


def rescue(b, col, vest, pad='3A3842', tape=True, boot='2E2C32', line=None, trim='2A282D'):
    t, p = coverall(b, col, under='2E2C34', glove=('34323A', 26), collar='stand', zip=None, cuff='rib', armband=armbands(b, (.75,), 14, SILVER, None) if tape else sleeve_line(line, 3), legs=mix(knees(pad, 66, 86), LEGTAPE if tape else sidestripe(line, 5)), cargo=tape); p.belt_on('2A282D', 'C9C7CC', 24, 2.); lifevest(b, vest, trim); shoes(b, 'boot', boot); return p
def rf060a():
    b, h, C = who('rf060a', 'M', 'fair', 3, up=34, smile=-.1); hair(C, 'front', '1C171A', 1.05, top=12); helmet(C, 'C8322E', 'bike'); rescue(b, 'C02E30', YEL); return b
def rf060b():
    b, h, C = who('rf060b', 'Wt', 'dark', 2, up=34, smile=0.); hair(C, 'curly', '1A1210', 1.05, low=130); helmet(C, 'E8E4E0', 'bike'); rescue(b, 'E0602A', '3A3840', trim='8A868E'); return b
def rf060c():
    b, h, C = who('rf060c', 'Mt', 'tan', 1, up=34, beard='full', smile=.1); hair(C, 'crop', '1E1614', 1.05); helmet(C, 'E0A828', 'bike'); p = rescue(b, '34365A', 'E0702A', '55525C', False, '34323A', YEL); kneepads(b, p); return b
def rf060d():
    b, h, C = who('rf060d', 'Ws', 'fair', 1, up=34, smile=.4, eyes='blue', brow='A8783A'); hair(C, 'pony', 'D8B06A', 1.05, low=190); helmet(C, 'C8322E', 'bike'); rescue(b, YEL, '34406E'); return b


# The stage: glittering costumes that cover them, with tights and dance shoes.
def showdress(b, col, hem=700, hi='F4F0E0', tail=None, tight=None, shoe='E0A93A', sleeve=None, glove=None): d = dress(b, col, hem, 'scoop', sleeve, .35, 60, pattern=mix(sequins(hi), fringe(tail, hem+95, hem-20) if tail else None), gloss=.5, paint=tights(tight) if tight else None, glove=glove); heels(b, shoe); return d
def showman(b, vest, under, trousers='26242A', open=46, pattern=None, hem=965, boot='34201E', gloss=.45, sleeve='long'): t = tee(b, under, sleeve=sleeve, tuck=True, fit=.45); v = Top(b, 'Stage waistcoat', vest, hem=hem, ease=1.05, inner=9, neck='lapel', sleeve=None, open=open, tuck=False, pattern=pattern, gloss=gloss, flare=26); v.make(arms=False); slacks(b, trousers, buckle='D9B25A', gloss=.45); shoes(b, 'boot', boot); return v
def rf061a():
    b, h, C = who('rf061a', 'Wt', 'dark', 2, up=34, smile=1., lipstick='A83242'); hair(C, 'pony', '1E1412', low=330); earrings(C, r=14); showdress(b, '146A70', 720, tail='1E8A8A', tight='6A4634'); bangles(b); return b
def rf061b():
    b, h, C = who('rf061b', 'Mt', 'tan', 1, up=28, beard='goatee', smile=.5); hair(C, 'quiff', '1C1614'); showman(b, '6E1E30', '26242A', pattern=quilted('45101E', 44)); chain(b); watch(b); return b
def rf061c():
    b, h, C = who('rf061c', 'W', 'fair', 1, up=34, smile=.7, brow='9A7A4A', lipstick='B02838'); hair(C, 'curly', 'E6D6A8', low=74); earrings(C, 'D8D8DC', r=13); showdress(b, 'A8303E', 690, tail='D8D4DC', tight='C8967A', shoe='C9C7CC'); bangles(b, 'C9C7CC'); return b
def rf061d():
    b, h, C = who('rf061d', 'Mt', 'brown', 2, up=34, beard='jaw', smile=.4); hair(C, 'short curls', '17110F'); v = showman(b, 'E8E0D2', '26242A', hem=560, pattern=quilted('C9BEA8', 60), boot='E8E4DE'); buttons2(v, [1190, 1110], 74, GOLD); return b
def rf061e():
    b, h, C = who('rf061e', 'Ws', 'fair', 3, up=28, smile=.2, lipstick='B04058'); hair(C, 'bob', '34449A', low=86); earrings(C, 'D8D8DC', r=12); showdress(b, '2E4EB0', 740, tight='2E3560', shoe='C9C7CC', sleeve='three'); return b
def rf061f():
    b, h, C = who('rf061f', 'Wh', 'brown', 2, up=44, smile=.5, brow='6A3420', lipstick='8E2A40'); hair(C, 'curly', '8E4424', low=150); earrings(C, r=15); showdress(b, '7A2A62', 640, tail='D8A038', tight='7A4A34'); bangles(b); return b
def rf061g():
    b, h, C = who('rf061g', 'W', 'pale', 0, up=32, smile=.2, eyes='green', brow='9E4A22', freckles=50, lipstick='B04A3A'); hair(C, 'pony', 'C05A22', low=250); earrings(C, r=14); showdress(b, '34402A', 720, hi='E0B848', tail='C89A3A', tight='D8A88A'); bangles(b); return b
def rf061h():
    b, h, C = who('rf061h', 'W', 'tan', 0, up=30, smile=.2, lipstick='A83A32'); hair(C, 'long', '1A1618', low=168); flower(C, 'E8702A'); earrings(C, r=14); t = showdress(b, 'E0B020', 700, tail='F0D060', tight='B07A54', shoe='E0602A'); mane(t, C, '1A1618', 1180, wave=2); return b
def rf061i():
    b, h, C = who('rf061i', 'Wt', 'tan', 0, up=36, smile=.2, lipstick='A84A48'); hair(C, 'curly', '3A241C', low=165); earrings(C, 'E8E4E8', r=14); t = showdress(b, 'C07A78', 700, tail='E8C8BC', tight='B07A5A', shoe='D8A090'); mane(t, C, '3A241C', 1330, wave=9); bangles(b, 'D8B0A0'); return b
def rf061j():
    b, h, C = who('rf061j', 'Wt', 'dark', 2, up=16, smile=.1, brow='C8B080'); hair(C, 'buzz', 'E0D0A0'); earrings(C, 'D8D8DC', r=13); showdress(b, 'E8E8EC', 740, hi='A8D8F0', tight='E8E8EC'); shoes(b, 'wellie', 'ECE9E6', gloss=.7) if 0 else None; return b
def rf061k():
    b, h, C = who('rf061k', 'W', 'tan', 0, up=32, smile=.5, lipstick='B83038'); hair(C, 'curly', '4A2018', low=165); flower(C, 'E05A60'); earrings(C); t = dress(b, 'C03A42', 650, 'scoop', None, .5, 100, pattern=flowers(('F0DCC8', 'F0C0B0'), 70)); mane(t, C, '4A2018', 1330, wave=9); heels(b, 'A8242C'); return b
def rf061l():
    b, h, C = who('rf061l', 'Wt', 'fair', 0, up=34, smile=.2, lipstick='A82A3A'); hair(C, 'curly', '1C171C', low=66); earrings(C, 'D8D8DC', r=12); showdress(b, '5E2A80', 700, hi='D8C0F0', tail='B8B0C8', tight='C8967A', shoe='2A2226', glove=('5E2A80', 200)); return b


def rf062a():
    b, h, C = who('rf062a', 'W', 'tan', 0, up=34, smile=.2, lipstick='A82A34'); hair(C, 'curly', '1C171A', low=130); flower(C); earrings(C, r=14); tank(b, '34323A', 'vee', .4, ink=tattoo('6E2A34', .55), tuck=False, hem=990); chain(b); shorts(b, '6E1E30', hem=700, paint=tights('3E3438')); bangles(b); shoes(b, 'boot', '2A282D'); return b
def rf062b():
    b, h, C = who('rf062b', 'M', 'dark', 6, up=34, beard='goatee', bcol='A8A4A2', brow='5A5456', age=.3, smile=.4); hair(C, 'short curls', '6A6666'); glasses(C, 'D8A84A', 'round'); slipover(b, '6E1E30', 'ECE4D4', 'rolled', 'bow:26242A', buttons='D9B25A', hem=980); slacks(b, '34303A', belt=None); watch(b); shoes(b, 'low', '3A2A26'); return b
def rf062c():
    b, h, C = who('rf062c', 'Wh', 'gold', 3, up=26, smile=.3, lipstick='A84A42'); hair(C, 'bob', '7A2E22', low=84); earrings(C, r=13); tee(b, '4A3A86', 'vee', 'rolled', 1., tuck=True, cuff='roll'); slacks(b, '34303A', belt=None, roll=36, hem=80); half_apron(b, '6A4228', 690); chain(b); watch(b, GOLD); shoes(b, 'loafer', '2E2226', stripe='D9B25A'); return b
def rf062d():
    b, h, C = who('rf062d', 'Mh', 'pale', 1, up=34, beard='walrus', bcol='A8582A', brow='8E4A22', smile=.5); hair(C, 'curls', 'B0622E', side=16); t = tee(b, 'E8E0D0', tuck=True, pattern=stripes('4A4450', 30, .36, False)); p = jeans(b, '3E4C74', 'loose', roll=44, hem=150, boots=0.); apron(b, t, '6A4228', low=600, p=p); watch(b, 'C9C7CC'); shoes(b, 'boot', '6E3E28', '3A302C'); return b


def rf063a():
    b, h, C = who('rf063a', 'W', 'dark', 2, up=26, smile=.1); hair(C, 'back', '2A46B0', line='woman'); earrings(C, 'D8D8DC', r=14); t = tank(b, 'C2C1C8', 'tank', .35, tuck=True, gloss=.7); mane(t, C, '2A46B0', 1080, n=44, wave=1.); headphones(b, C); p = pants(b, '3A363E', (44, 46, 44, 36, 26), belt='C9C7CC', hem=66); p.cargo(); bangles(b, 'C9C7CC'); wallet_chain(b, p); shoes(b, 'sneaker', 'D8D4D0', 'EEEAE4', stripe='8A868E'); return b
def rf063b():
    b, h, C = who('rf063b', 'Mt', 'tan', 1, up=8, beard='short', smile=-.1); glasses(C, '1E1C20', 'round', lens='202026'); t = jacket(b, 'D8A020', open=56, under='ECE8E2', collar='hood', cuff='rib', hem=990, pockets='slit'); headphones(b, C); chain(b); p = joggers(b, '7A7480', None); drawstring(b, p); watch(b); shoes(b, 'sneaker', 'C8C2BC', 'EEEAE4', stripe='4A464E'); return b
def rf063c():
    b, h, C = who('rf063c', 'Wt', 'fair', 1, up=36, smile=0., lipstick='8E3A5A', brow='7A4A5A'); hair(C, 'under', 'D87AA0', top=30); earrings(C, 'D8D8DC'); dress(b, '6A2E7E', 660, 'scoop', None, .3, 6, paint=tights('4A3A40')); biker(b, '34323A', open=70, hem=1060); headphones(b, C); shoes(b, 'boot', '2A282D', tall=300); return b
def rf063d():
    b, h, C = who('rf063d', 'Ms', 'fair', 1, up=30, smile=.1, brow='A8885A'); hair(C, 'messy', 'E0C88A'); glasses(C, 'C9C7CC', 'round'); t = Top(b, 'Jersey', '1E5640', hem=860, ease=2.1, neck='vee', sleeve='short', tuck=False, trim='E8E0C8', arm=2., pattern=jersey_number('22', 'F0E6D0'), armband=armbands(b, (.45, .62), 9, 'E8E0C8', None)); b.neck(); t.make(); headphones(b, C); pants(b, '7A92B8', (48, 46, 44, 36, 26), hem=66); watch(b); shoes(b, 'sneaker', 'E2DEDA', 'EEEAE4', stripe='3E5A8A'); return b
from cast.a039_047 import biker
from cast.a048_056 import RUB, WORK
