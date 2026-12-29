"""Bouncers, cocktail servers, singers, guitarists, drag artists, tattooists, hairdressers, models and designers."""
from dress import *
from cast.a039_047 import biker, suit
from cast.a057_063 import showdress
BLK, GOLD = '34323A', 'E0A93A'


def tape_measure(b, t, low=1060):
    """A tailor's tape hanging round the neck."""
    c0 = lin('E0B428')
    def fn(P): zf = b.flat(P[2]); a = np.abs(P[0]); x = np.interp(zf, (low, 1400, 1500, 1540), (66, 64, b.nr+4, b.nr+2)); return si(np.abs(t.plain(P)-8)-2, np.maximum(np.maximum(np.abs(a-x)-11, b.real(low)-P[2]), np.maximum(P[2]-b.real(1530), b.mid-P[1])), 1.5)
    b.add('Tape measure', fn, (-120, b.mid-10, b.real(low)-4), (120, b.mid+260, b.real(1536)), 2., lambda P, n: (lambda c: (lay(c, lin('3A3020'), .8*((P[2]/14 % 1) < .16)), c)[1])(np.tile(c0, (len(P[0]), 1))), .3, 0., 'torso', 700, 1.1)
def rf064a():
    b, h, C = who('rf064a', 'Wt', 'dark', 2, up=12, smile=-.1); hair(C, 'buzz', '15100E'); earrings(C, kind='stud'); polo(b, BLK, tuck=True, fit=.5); p = cargos(b, '3A363E'); duty(b, p, '26242A', gun=False); watch(b); shoes(b, 'boot', '26242A'); return b
def rf064b():
    b, h, C = who('rf064b', 'Mh', 'pale', 6, up=6, beard='full', bcol='B8B2AE', brow='8A8684', age=.3, smile=-.3, wide=1.06); jacket(b, '4A4838', open=54, under='34323A', collar=None, cuff='rib', hem=970, gloss=.6, zip=None, pockets='slit', trim='2E2C28'); slacks(b, '34303A', fit=1.4); shoes(b, 'boot', '26242A'); return b
def rf064c():
    b, h, C = who('rf064c', 'W', 'fair', 1, up=24, brow='9A7A4A', smile=-.1); hair(C, 'twin', 'C8A05A', low=250); earrings(C, 'C9C7CC'); inner(b, '26242A', 'scoop'); blazer(b, '34323A', None, open=44, button=None, collar=None); jeans(b, '34323A', 'slim', belt='26242A', hem=170, boots=0., ankles=False); shoes(b, 'boot', '26242A'); return b
def rf064d():
    b, h, C = who('rf064d', 'Mt', 'olive', 1, up=24, beard='goatee', smile=-.1, wide=1.06); hair(C, 'topknot', '1A1614'); polo(b, BLK, tuck=True, fit=.6, ink=tattoo('3A2A24', .9)); cargos(b, '3A363E', belt='26242A'); shoes(b, 'boot', '26242A'); return b


def rf065a():
    b, h, C = who('rf065a', 'W', 'tan', 0, up=36, smile=.2, brow='5A2A20', lipstick='A8302E'); hair(C, 'curly', '7A2E20', low=165); earrings(C, r=14); t = dress(b, '1E5E3E', 700, 'scoop', None, .35, 14, gloss=.6); mane(t, C, '7A2E20', 1330, wave=9); half_apron(b, '34323A', 790); chain(b); bangles(b); heels(b); return b
def rf065b():
    b, h, C = who('rf065b', 'M', 'brown', 0, up=26, beard='tash', smile=.5); hair(C, 'side', '1A1412'); blazer(b, 'E6D8BC', 'EEEAE6', 'bow:7E2434', square='7E2434'); slacks(b, '34323A', belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf065c():
    b, h, C = who('rf065c', 'Wt', 'dark', 2, up=26, smile=.3, lipstick='8E3A34'); hair(C, 'short curls', '1A1210', line='woman'); earrings(C, r=14); b.nobelt = True; t = tank(b, 'D8A030', 'tank', .5, tuck=True, gloss=.6); t.collar('turtle'); skirt(b, '34323A', 400, 4); half_apron(b, '3E3A42', 800); bangles(b); heels(b, 'D8A030'); return b
def rf065d():
    b, h, C = who('rf065d', 'Mt', 'fair', 1, up=28, beard='tash', bcol='C8A050', brow='A8803A', smile=.4); hair(C, 'side', 'D8B460'); slipover(b, '3A4470', 'ECE8EA', 'rolled', '7E2A34', buttons='D9B25A', hem=975); slacks(b, '3A363E', belt=None, fit=1.2); shoes(b, 'low', '2E2826'); return b


def rf066a():
    b, h, C = who('rf066a', 'Wh', 'brown', 0, up=36, smile=.5, belly=False, lipstick='A8323A'); hair(C, 'curly', '4A2A24', low=84); earrings(C, 'D8D8DC', r=13); dress(b, '2A3A9A', 90, 'scoop', None, .3, 100, pattern=sequins('A8C0F8'), gloss=.55, glove=('1E2660', 200)); necklace(b, 'D8D8DC'); shoes(b, 'loafer', 'C9C7CC', gloss=.7); return b
def rf066b():
    b, h, C = who('rf066b', 'Mt', 'dark', 6, up=20, beard='short', bcol='D0CCC8', brow='8A8684', age=.4, smile=.2); hair(C, 'short curls', 'B8B4B2', side=8, top=11); blazer(b, '4E1A48', 'EEE8E0', 'bow:26242A', lapel='26242A', square='EEE8E0', gloss=.4); slacks(b, '4E1A48', belt=None); shoes(b, 'low', '1E1C20', gloss=.9); return b
def rf066c():
    b, h, C = who('rf066c', 'W', 'fair', 3, up=30, smile=.2, brow='6A6668', lipstick='A83038'); hair(C, 'pixie', 'C2BEC4', top=28); earrings(C, 'D8D8DC'); dress(b, '2A282E', 700, 'scoop', None, .7, 70, pattern=FEATHER); necklace(b, 'D8D8DC'); bangles(b, 'C9C7CC'); heels(b, 'A8242C'); return b
FEATHER = lambda c, P, b: (lambda g: (lay(c, lin('6A6872'), .55*ramp(g, .35, .95)), lay(c, lin('121014'), .7*ramp(g, -.3, -.9))) and None)(np.sin(P[2]*.16+3*np.abs(np.sin(np.radians(b.turned(P)*9)))+np.sin(b.turned(P)*.3)))
def rf066d():
    b, h, C = who('rf066d', 'M', 'tan', 1, up=36, beard='stubble', smile=.2); hair(C, 'curls', '1E1616', side=20); inner(b, '9E1E34', 'shirt', 'shirt'); blazer(b, 'E2D4B4', None, open=48, button=None, collar=None, square='9E1E34'); jeans(b, 'E2D4B4', 'flare', belt='6A3E28', buckle='D9B25A'); chain(b); shoes(b, 'loafer', '5A2E22'); return b


def rf067a():
    b, h, C = who('rf067a', 'Ws', 'pale', 1, up=36, smile=-.1, brow='1E181C', lipstick='7E2434'); hair(C, 'shag', '1E1A20', low=150, top=30); t = tank(b, '6A1E2C', 'scoop', .3, tuck=True, pattern=mix(stripes('3A101A', 40, .08), panel('2A282D', None, 1600, 1392)), ink=tattoo('2A3040', .7)); mane(t, C, '1E1A20', 1340, wave=9); p = jeans(b, '2E2C34', 'slim', belt='26242A', pattern=rips('E0B090'), hem=170, boots=0., ankles=False); wallet_chain(b, p); chain(b, 'C9C7CC'); watch(b); shoes(b, 'boot', '26242A', tall=280); return b
def rf067b():
    b, h, C = who('rf067b', 'Mh', 'fair', 6, up=26, beard='full', bcol='8A8684', brow='6A6664', smile=-.1); hair(C, 'wavy', '9A9694', low=150, line='man'); t = tee(b, '2A282D', fit=.8, hem=960, ink=tattoo('2A3040', .8), pattern=chest_mark('B09A7A', 'round', 0, 1260, 60)); v = Top(b, 'Denim vest', '5A7294', hem=950, ease=1.3, inner=10, neck='deep', sleeve=None, open=70, tuck=False, fold=.8); v.make(arms=False); v.collar('shirt'); v.pocket(120, 1330, (44, 46), col='8E3038'); v.pocket(120, 1080, (46, 50)); p = jeans(b, '3A363C', 'loose'); wallet_chain(b, p); watch(b); shoes(b, 'boot', '4A3830', '2A2628'); return b
def rf067c():
    b, h, C = who('rf067c', 'Wt', 'dark', 2, up=70, smile=-.1); hair(C, 'mohawk', 'B8481E'); earrings(C, 'C9C7CC', r=13); tank(b, 'A8C028', 'tank', .3, tuck=True); chain(b, 'C9C7CC'); b.nobelt = True; skirt(b, '34323A', 760, 14, paint=tights('4A3630'), gloss=.65); bangles(b, 'C9C7CC'); shoes(b, 'boot', '26242A', tall=270); return b
def rf067d():
    b, h, C = who('rf067d', 'Ms', 'fair', 3, up=34, smile=-.1); hair(C, 'messy', '5A3A78'); knit(b, '8E2A30', 'crew', 'long', 2., hem=880, pattern=stripes('34262C', 74, .42, False)); chain(b, 'C9C7CC'); p = jeans(b, '7A8AA4', 'loose', pattern=rips('E0B48A')); wallet_chain(b, p); shoes(b, 'sneaker', '26242A', 'EEEAE4', stripe='EEEAE4'); return b


def rf068a():
    b, h, C = who('rf068a', 'Wh', 'fair', 0, up=60, smile=.5, belly=False, brow='7A2A5A', lipstick='B82A5A', blush=.4); hair(C, 'curly', 'E070A8', low=120, top=56, side=34, n=80); earrings(C, 'D8D8DC', r=15); dress(b, '7A2EA0', 420, 'scoop', None, .3, 6, pattern=sequins('F0C8F8'), gloss=.55); necklace(b, 'D8D8DC'); bangles(b, 'C9C7CC'); heels(b, '6A2A90'); return b
def rf068b():
    b, h, C = who('rf068b', 'Mt', 'dark', 2, up=60, beard='short', smile=.3, lipstick='8E3A4A', lashes=True); hair(C, 'curls', 'E0CC98', top=52, side=30); earrings(C, 'D8D8DC'); g = sequins('E8EEFF', 20, .7); blazer(b, '2A42B0', 'ECE8F0', 'bow:26242A', lapel='26242A', pattern=g, gloss=.5); jeans(b, '2A42B0', 'flare', pattern=g, gloss=.5); shoes(b, 'ankle', '1E1C20', gloss=.85); return b
def rf068c():
    b, h, C = who('rf068c', 'Wt', 'fair', 1, up=60, smile=.4, brow='A84A1E', lipstick='B02A3A', blush=.4); hair(C, 'curls', 'D8622A', top=54, side=24); earrings(C, '3EA07A', r=13); g = mix(sequins('D8B04A', 24, .4), piping(GOLD, 50, (1240, 420), 6)); inner(b, '1E5A40', 'scoop', pattern=sequins('D8B04A')); leggings(b, '6A4A3E', hem=250, boots=0.); t = coat(b, '1E5A40', 470, 60, None, 'lapel', flare=70, pattern=g, armband=armbands(b, (1.75,), 24, GOLD, None), ccol=GOLD, gloss=.45); buttons2(t, [1200, 1120], 74, GOLD); shoes(b, 'wellie', 'D8A838', '8A6A28', gloss=.75); return b
def rf068d():
    b, h, C = who('rf068d', 'Mt', 'olive', 0, up=56, beard='goatee', smile=.3, lipstick='A8323E', lashes=True); hair(C, 'curls', '1E7E8A', top=50, side=12); earrings(C); t, p = coverall(b, 'B02034', collar='shirt', cuff='band', cargo=False, zip=None, belt='3A2A24', buckle='D9B25A', ease=(34, 40, 42, 40, 24), gloss=.65, arm=1.5); chain(b); [t.b.add('Ruffle '+str(i)+('L' if s > 0 else 'R'), lambda P, s=s, i=i: frill(P, b, s, i), (min(s*150, s*430), b.S[1]-150, b.S[2]-90), (max(s*150, s*430), b.S[1]+150, b.S[2]+190), 2.4, 'B02034', .65, 0., 'arm', 700, 1.1) for i in (0, 1) for s in (1, -1)]; shoes(b, 'boot', '26242A'); return b
def frill(P, b, s, i): x = P[0]*s-b.S[0]+30; y = P[1]-b.S[1]; z = P[2]-b.S[2]-26-14*i; u = np.hypot(x-10, y*.9); a = np.arctan2(y, x-10); return si(np.abs(z-(.30+.16*i)*u-(9+3*i)*np.sin(a*5)*ramp(u, 40, 150))*.75-3, np.maximum(u-(150-14*i), 24-u), 2)


def rf069a():
    b, h, C = who('rf069a', 'Ws', 'tan', 0, up=28, smile=.1); hair(C, 'bob', '1E1A1C', low=80); tank(b, 'E8E0D2', 'tank', .35, tuck=True, ink=tattoo('3A4050', .8)); p = pants(b, '3A363E', (40, 40, 38, 32, 22), belt='4A3228', buckle='D9B25A', blouse=True, hem=130, boots=1.1); wallet_chain(b, p); watch(b); shoes(b, 'boot', '4A302A'); return b
def rf069b():
    b, h, C = who('rf069b', 'Mt', 'dark', 6, up=8, beard='full', bcol='9A9694', brow='4A4644', age=.2, smile=0., wide=1.05); glasses(C, '26242A', 'square'); t = tank(b, '34323A', 'scoop', .6, ink=tattoo('1E1412', .9)); p = joggers(b, '3A363E', None, boots=1.1, hem=130); apron(b, t, '7A4A2A', low=520, p=p); watch(b); shoes(b, 'boot', '6E3E28', '3A302C'); return b
def rf069c():
    b, h, C = who('rf069c', 'Wh', 'pale', 1, up=30, smile=.2, brow='8E4420', freckles=50, lipstick='A84040'); hair(C, 'puffs', 'A8482A'); earrings(C); b.nobelt = True; t = tee(b, '34323A', 'scoop', 'short', 1.1, tuck=True, ink=tattoo('3A4A60', .7)); chain(b); p = skirt(b, '8E2A30', 330, 4, pattern=checks('26242A', 60, .4)); watch(b); shoes(b, 'boot', '26242A'); return b
def rf069d():
    b, h, C = who('rf069d', 'M', 'gold', 3, up=36, smile=0.); hair(C, 'under', '1E7A90', top=28); b.shoulders(); v = Top(b, 'Waistcoat', '34323A', hem=975, ease=.8, neck='vee', sleeve=None, tuck=False, fold=.6); v.make(ink=tattoo('5A3040', .8)); v.buttons([1420, 1350, 1280, 1210, 1140], '8A868E', r=5); p = pants(b, '5A5644', (34, 36, 36, 32, 22), belt='26242A', blouse=True, hem=110, boots=.8); p.cargo(); wallet_chain(b, p); watch(b); shoes(b, 'sneaker', 'D8CEBE', 'EEEAE4', stripe='4A464E'); return b


def shears(b, p, x=-150): p.belt_on('4A3228', 'D9B25A', 18, 2.); hip_bag(b, p, x, '34282A', 'D9B25A', 'D9B25A', (44, 24, 58), 30)
def rf070a():
    b, h, C = who('rf070a', 'W', 'dark', 2, up=34, smile=.2, lipstick='7E2A44'); hair(C, 'curls', '5A2E7E', side=20); earrings(C, r=15); t, p = coverall(b, '2E2C34', sleeve='rolled', cargo=False, belt='26242A', buckle='D9B25A', zip='D9B25A', gloss=.65); chain(b); bangles(b); shoes(b, 'ankle', '26242A', gloss=.7); return b
def rf070b():
    b, h, C = who('rf070b', 'M', 'fair', 1, up=36, brow='A8803A', smile=.2); hair(C, 'curls', 'D8B468', side=18); jacket(b, '3A3A86', open=46, under='EEE8DC', collar='shirt', cuff='roll', sleeve='rolled', hem=1060, zip=None, pockets='chest'); chain(b); p = wide_legs(b, 'E4D8C0', 64, hem=84); shears(b, p); watch(b, GOLD); shoes(b, 'loafer', '26242A', stripe='D9B25A'); return b
def rf070c():
    b, h, C = who('rf070c', 'Wh', 'fair', 5, up=36, brow='8A8684', smile=.5, belly=False, lipstick='B03038'); hair(C, 'curls', 'A8A4A8', side=30, top=26); bow_band(C, 'A8283A'); glasses(C, '26242A', 'square'); t = coat(b, '5E6A34', 700, 0, None, 'shirt', cuff='hem', sleeve='short', trim='E8E0CC', flare=20, belt=None, button=None, ink=None) if 0 else dress(b, '5E6A34', 700, 'shirt', 'short', 1., 20, legs=False, collar='shirt', trim='E8E0CC', ink=tattoo('3A4A50', .5), pattern=bands((1050,), 16, '45502A', None)); leggings(b, '34323A', hem=110); chain(b); watch(b); shoes(b, 'sneaker', 'D8D0C0', 'EEEAE4', stripe='8A8A5A'); return b
def rf070d():
    b, h, C = who('rf070d', 'Mt', 'tan', 4, up=26, beard='walrus', smile=.3); hair(C, 'back', '1C1616'); t = shirt(b, 'ECE4D4', 'rolled', ink=tattoo('3A3040', .7)); p = slacks(b, '3E3A44', belt=None, pattern=stripes('8A868E', 24, .08), roll=36, hem=84); apron(b, t, '5A3A2A', low=690, p=p); rag(b, p, -150, 'E8E0D2', 960); watch(b); shoes(b, 'low', '4A302A'); return b


def rf071a():
    b, h, C = who('rf071a', 'Ws', 'dark', 2, up=6, smile=-.1); earrings(C, r=14); t = dress(b, 'E0B820', 660, 'scoop', None, .4, 40, gloss=.45); s = scarf_drape(b, t); bangles(b, 'C9C7CC'); heels(b, 'C9C7CC'); return b
def scarf_drape(b, t):
    """A long fold of the same cloth falling from one hip."""
    x0 = 120.; f = float(t.plain([np.array([x0]), np.array([b.centre(b.belt)+120.]), np.array([b.real(960)])])[0]); y = b.centre(b.belt)+120-f; top, low = b.real(1010), b.real(330)
    def fn(P): u = (top-P[2])/(top-low); w = 34+62*np.clip(u, 0, 1)**.8; x = P[0]-x0-26*u; g = 9*np.sin(x*.11+1.)*np.clip(u*2, .3, 1); return si(np.abs(P[1]-y-8-20*u-g)*.75-3.2, np.maximum(np.abs(x)-w, np.maximum(P[2]-top, low+x*1.1-P[2])), 2)
    b.add('Drape', fn, (0, y-40, low-120), (270, y+70, top+6), 2.4, 'E0B820', .45, 0., 'coat', 1200, 1.05)
def rf071b():
    b, h, C = who('rf071b', 'Ms', 'fair', 1, up=26, brow='B8A078', smile=-.1); hair(C, 'crop', 'E0D4B4', top=16); inner(b, '26242A', 'crew', 'turtle'); blazer(b, '7088C8', None, open=0, collar=None, fit=1.7, hem=790, arm=1.4); wide_legs(b, '7088C8', 74); shoes(b, 'loafer', '26242A', stripe='D9B25A'); return b
def rf071c():
    b, h, C = who('rf071c', 'W', 'fair', 0, up=32, brow='6A3420', smile=.1, lipstick='A83A34'); hair(C, 'wavy', '7A3420', low=165); earrings(C, r=12); t = dress(b, '2A282E', 90, 'scoop', None, .35, 110, gloss=.55); mane(t, C, '7A3420', 1360, wave=7); bangles(b); shoes(b, 'loafer', 'D8A838', gloss=.7); return b
def rf071d():
    b, h, C = who('rf071d', 'M', 'dark', 2, up=16, beard='goatee', smile=0.); hair(C, 'back', '1A1210', top=9, side=7, nape=8); jacket(b, 'D8602A', open=44, under='ECE8E2', collar='shirt', cuff='band', hem=1050, zip=None, pockets='chest', fit=1.6); wide_legs(b, '4A403E', 78).belt_on('26242A', 'C9C7CC', 18, 1.); shoes(b, 'low', '26242A', gloss=.7); return b


def rf072a():
    b, h, C = who('rf072a', 'Wo', 'fair', 5, up=24, brow='6A6668', smile=.1, lipstick='B02A34'); hair(C, 'bob', 'C6C2C4', low=88, line='fringe') if 0 else hair(C, 'bob', 'C6C2C4', low=88); glasses(C, '26242A', 'round'); st = stripes('55525C', 14, .12); t = coat(b, '34323A', 760, 0, None, 'turtle', fit=2.1, flare=70, sleeve='three', pattern=st); tape_measure(b, t); bangles(b, 'C9C7CC'); wide_legs(b, '34323A', 62, hem=210, pattern=st); shoes(b, 'ankle', '26242A', gloss=.6); return b
def rf072b():
    b, h, C = who('rf072b', 'M', 'olive', 1, up=36, beard='full', smile=.2); hair(C, 'curls', '1C1614', side=24); glasses(C, 'D8A84A', 'round'); f = flowers(('D88A6A', 'E0B080'), 80, leaf='8A5A3A'); inner(b, 'EEE4D2', 'shirt', 'shirt'); t = blazer(b, '6A1E34', None, open=44, button=None, collar=None, pattern=f); tape_measure(b, t); slacks(b, '6A1E34', pattern=f, belt=None); watch(b, GOLD); shoes(b, 'loafer', '4A2222', stripe='D9B25A'); return b
def rf072c():
    b, h, C = who('rf072c', 'Wt', 'tan', 0, up=36, smile=.2, lipstick='8E2A4A'); hair(C, 'curly', '4E2A78', low=165); earrings(C, r=13); b.shoulders(); st = stripes('6A6672', 16, .12); v = Top(b, 'Waistcoat', '34323A', hem=985, ease=.5, neck='vee', sleeve=None, tuck=False, fold=.6, pattern=st); v.make(ink=tattoo('3A3A50', .5)); v.buttons([1400, 1330, 1260, 1190, 1120], '8A868E', r=5); mane(v, C, '4E2A78', 1260, wave=9); tape_measure(b, v); wide_legs(b, '34323A', 74, pattern=st); bangles(b); shoes(b, 'sneaker', 'E2DAD0', 'EEEAE4', stripe='A8242C'); return b
def rf072d():
    b, h, C = who('rf072d', 'Mh', 'pale', 6, up=6, beard='short', bcol='B8B2AE', brow='6A6664', smile=0.); glasses(C, '26242A', 'square'); t = coat(b, '3E4870', 640, 0, ('E8E0D0', 'crew'), 'shirt', cuff='roll', sleeve='rolled', flare=14, button='8A7A5A', pattern=splashes()); tape_measure(b, t); jeans(b, '3A4260', 'loose', roll=40, hem=150, boots=0., ankles=False); watch(b); shoes(b, 'boot', '6E3E28', '3A302C'); return b
