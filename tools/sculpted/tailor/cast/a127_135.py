"""Army officers, fighter pilots, combat medics, military police, flight deck crew, honour guards, federal agents, and armed response."""
from dress import *
from extras import armour, field_cap, mane, side_cap
from cast.a057_063 import white_cap
from cast.a118_126 import ARMY, DESERT, GOLD, NAVY, SPACE, belt_over, chevrons, fatigues, field, mix2, ribbons
MC = camo(('5E6238', '7A5A3A', '3A3A2E', '8A7A54')); GREEN, DARK = '4E5238', '2A2A32'
def aiguillette(b, t, col=GOLD, side=-1):
    """Gold cords looped from the shoulder to the chest."""
    for i, (dx, dz) in enumerate(((0, 0), (14, -34))):
        u = np.linspace(0, 1, 26); x = side*(150-(74+dx)*u); z = 1424-(60+dz*-1)*np.sin(u*np.pi)**.8-36*u; f = t.onto(x, z, t.plain); b.rope('Cord %d' % i, [(np.c_[x, f+6+i*3, b.real(z)], 4.2)], col, .5, .6, 'chest', 420, 1., sides=6)
def uniform(b, col, shirt_, tie, belt=None, hem=850, cuffs=GOLD, epaul=None):
    t = blazer(b, col, shirt_, tie, hem=hem, button=GOLD, armband=armbands(b, (1.74,), 4, cuffs, None) if cuffs else None); t.pocket(100, 1335, (42, 42), button=GOLD); ribbons(b, t, 98, 1392); epaulettes(b, t, epaul or col, GOLD, n=1); belt and belt_over(b, t, *belt); return t
def crossed(c='F0ECE8', mark='C22E34', w=30, h=26):
    a, m = lin(c), lin(mark); return lambda u, v: np.where(((np.minimum(np.abs(u), np.abs(v)) < 5.5) & (np.maximum(np.abs(u), np.abs(v)) < 16))[:, None], m, a)
def cross_patch(b, t, x=0, z=1330, w=30, h=26, c='F0ECE8', mark='C22E34', back=False): t.patch('Medical patch %d' % back, lambda u, v: np.maximum(np.abs(u)-w, np.abs(v)-h), x, z, 3, crossed(c, mark), (w, h), .25, back=back)
def label(txt, col='F0ECE8', x=0, z=1345, size=34, back=False): return spell(txt, col, x, z, size, back)


def rf127a():
    b, h, C = who('rf127a', 'Wo', 'dark', 5, up=30, brow='7A7674', smile=.6, age=.2, lipstick='8E3A34'); hair(C, 'curly', 'A8A4A6', 1.05, low=70); side_cap(C, GREEN); earrings(C, r=8); t = uniform(b, GREEN, 'D0B88E', '5A4630', (GREEN, GOLD)); shields(b, t, '7A2E26', GOLD); slacks(b, 'CDAE80', belt=None); shoes(b, 'low', '5A2A22', gloss=.8); return b
def rf127b():
    b, h, C = who('rf127b', 'M', 'tan', 1, up=30, beard='goatee', smile=0.); hair(C, 'crop', '1E1614', 1.05); peaked(C, NAVY); t = uniform(b, '34406E', 'EEEAE4', '26262E', ('34406E', GOLD)); aiguillette(b, t); shields(b, t, '7A2E26', GOLD); slacks(b, '34406E', belt=None, pattern=sidestripe(GOLD, 13)); shoes(b, 'low', '1E1C20', gloss=.9); return b
def rf127c():
    b, h, C = who('rf127c', 'W', 'fair', 1, up=30, brow='7A4226', smile=0., lipstick='A8433E'); hair(C, 'bun', '8A4A2A', 1.05); side_cap(C, GREEN); earrings(C, r=8); t = uniform(b, GREEN, 'D0B88E', '5A4630', (GREEN, GOLD)); shields(b, t, '7A2E26', GOLD); skirt(b, 'CDAE80', 560, 6); heels(b, '7A342A'); return b
def rf127d():
    b, h, C = who('rf127d', 'Mt', 'gold', 5, up=26, smile=-.1, age=.2); hair(C, 'buzz', '4A4648', 1.05); field_cap(C, 'A08E62', ARMY); t = field(b, 'A08E62', ARMY); harness(b, t, None, '4A3626', loops=False) if False else backpack_straps(b, t, '4A3626', 70, 1180, 10); t.patch('Field glasses case', lambda u, v: np.maximum(np.abs(u)-34, np.abs(v)-42), 0, 1190, 30, lambda u, v: np.where((np.abs(v-12) < 2)[:, None], lin('241A14'), lin('4A3626')), (36, 44), .4); shields(b, t, '7A2E26', GOLD); fatigues(b, 'A08E62', ARMY); return b


def flightsuit(b, col, sleeve='long', patch='A8323E', boot='26242A', **k): t, p = coverall(b, col, sleeve=sleeve, **k); shields(b, t, patch, '2A2A30'); plate(b, t, 98, 1400, '34406A', (26, 14)); shoes(b, 'boot', boot, tall=230); return t, p
def gforce(b, t, p, col): return harness(b, t, p, col)
def rf128a():
    b, h, C = who('rf128a', 'W', 'gold', 3, up=30, smile=0., lipstick='A8433E'); hair(C, 'braid', '1A171C', low=270); glasses(C, '3A383E', 'round', '5A3A44'); t, p = flightsuit(b, '5E6640', cuff='rib'); plate(b, t, -98, 1400, 'A8323E', (24, 18)); return b
def rf128b():
    b, h, C = who('rf128b', 'Mt', 'fair', 1, up=30, beard='tash', smile=-.1); hair(C, 'short', '5A3A26'); t, p = flightsuit(b, '66704E', 'rolled'); v = lifevest(b, '7A7880', '4A4850', None, 1040); plate(b, v, 98, 1400, '34406A', (26, 14)); gforce(b, v, p, '8A8890'); return b
def rf128c():
    b, h, C = who('rf128c', 'W', 'dark', 2, up=32, smile=0.); hair(C, 'curls', '1A1210', side=14, top=18, nape=8); earrings(C); glasses(C, '26242A', 'round', '2A2A32'); t, p = flightsuit(b, '34406A', 'rolled', armband=chevrons(GOLD)); gforce(b, t, p, 'A89878'); return b
def rf128d():
    b, h, C = who('rf128d', 'M', 'tan', 0, up=28, smile=0.); hair(C, 'fade', '1A1618'); flightsuit(b, 'C8A070'); return b


def medic(b, col, pat, boot='7A5A3E', **k): t = field(b, col, pat, 'rolled', **k); p = fatigues(b, col, pat, boot, belt='3A3830'); return t, p
def rf129a():
    b, h, C = who('rf129a', 'W', 'tan', 0, up=44, smile=0.); hair(C, 'bun', '1E1816', 1.05); helmet(C, '66684A', 'skate', gloss=.15); t, p = medic(b, '6A6844', MC); v = armour(b, '6E6E4C'); cross_patch(b, v); backpack(b, v, '5E6640', (122, 76, 180), 1290); cross_patch(b, v, 0, 1330, c='5E6640', mark='F0ECE8', back=True) if False else None; watch(b); return b
def rf129b():
    b, h, C = who('rf129b', 'Mt', 'dark', 4, up=4, beard='full', bcol='8A8684', smile=0., age=.2); hair(C, 'buzz', '3A3230', top=1, side=1, nape=1); t, p = medic(b, '6A6844', MC, 'B08A54'); v = armour(b, 'B08E5A'); cross_patch(b, v, 90, 1390, 24, 22); sling(b, v, 'B08E5A', (96, 40, 70), -1, 900, strap='7A5236'); watch(b); return b
def rf129c():
    b, h, C = who('rf129c', 'W', 'pale', 1, up=44, brow='8E3E22', smile=.1); hair(C, 'curly', '9A3E1E', 1.05, low=70); helmet(C, 'B89A66', 'skate', gloss=.15); t = shirt(b, 'C8A876', 'rolled', buttons=None, armband=armbands(b, (.42,), 34, 'F0ECE8', None)); t.pocket(98, 1345, (42, 44)); p = cargos(b, 'C8A876'); harness(b, t, p, '4A3A2A', loops=False); hip_bag(b, p, -160, 'A8323E', 'F0ECE8', 'F0ECE8', (50, 30, 46)); shoes(b, 'boot', '5A3A2E'); return b
def rf129d():
    b, h, C = who('rf129d', 'M', 'gold', 3, up=34, smile=0.); hair(C, 'spiky', '1A171C'); t = shirt(b, '3E4468', 'rolled', buttons=None); v = armour(b, '7E7C84'); cross_patch(b, v, 0, 1360); cargos(b, '3E4468', belt='2A282D'); watch(b); shoes(b, 'boot', '26242A'); return b


MP = lambda b: (lambda s: lambda c, h, a: (lay(c, lin('26262C'), ramp(np.abs(h-150)-32, 1, -1)), lay(c, lin('F0ECE8'), 1.*s(h, a))) and None)(lambda h, a: (np.abs(h-150) < 13) & ((np.abs(np.abs(a)-6) < 2.4) | (np.abs(np.abs(a)-21) < 2.4) | ((np.abs(np.abs(a)-13) < 7) & (np.abs(h-143) < 2.6))) & (np.abs(a) < 24))
def rf130a():
    b, h, C = who('rf130a', 'W', 'dark', 2, up=28, smile=0.); hair(C, 'curly', '1A1210', 1.05, low=80); field_cap(C, '5E6A3E', SPACE, GOLD); t = field(b, '5E6A3E', SPACE, armband=MP(b)); radio(b, t); shields(b, t, '26262C', GOLD, h=40); p = fatigues(b, '5E6A3E', SPACE, '26242A'); belt_over(b, t, '26242A', '3A383E'); return b
def rf130b():
    b, h, C = who('rf130b', 'Mt', 'fair', 5, up=30, beard='walrus', bcol='8A8684', brow='6A6664', age=.4, smile=0.); hair(C, 'buzz', '8A8684', 1.05); white_cap(C); t = shirt(b, 'E8DEC8', 'short', armband=MP(b)); t.pocket(98, 1345, (44, 44)); badge(b, t, shape='shield'); epaulettes(b, t, '2A2A32', GOLD); shields(b, t, '26262C', GOLD, h=60); p = slacks(b, '3A3842', belt=None, pattern=sidestripe(GOLD, 7)); duty(b, p, buckle=GOLD); watch(b); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf130c():
    b, h, C = who('rf130c', 'W', 'gold', 3, up=28, smile=0.); hair(C, 'bun', '1A171C', 1.05); baseball(C, '34406A', logo=GOLD); t = shirt(b, '3A4470', 'rolled', buttons=None, armband=MP(b)); v = armour(b, '2E2E38', label('MP', x=86, z=1395, size=22)); shields(b, t, '26262C', GOLD, h=40); p = cargos(b, '3A4470'); duty(b, p); watch(b); shoes(b, 'boot', '26242A', tall=230); return b
def rf130d():
    b, h, C = who('rf130d', 'Mt', 'tan', 1, up=28, beard='goatee', smile=0.); hair(C, 'buzz', '1E1816', 1.05); field_cap(C, 'D0B68C', DESERT, '26262C'); t = shirt(b, 'D0B68C', 'rolled', buttons=None, pattern=DESERT, armband=MP(b)); t.pocket(98, 1345, (44, 44)); shields(b, t, '26262C', GOLD, h=40); p = fatigues(b, 'D0B68C', DESERT); duty(b, p); return b


def deckhat(C, col): helmet(C, col, 'skate', 'EEEAE4', gloss=.4); ear_defenders(C, 'A8A498', '3A383E', 34); goggles(C, True, '4A5058', '2A282D', '2A282D', 40)
def deckvest(b, col): v = lifevest(b, col); plate(b, v, 98, 1400, GOLD, (26, 6)); return v
def rf131a():
    b, h, C = who('rf131a', 'W', 'tan', 0, up=44, smile=0.); hair(C, 'bun', '241A18', 1.05); deckhat(C, '3A7A48'); t = tee(b, '2E7040', sleeve='rolled', tuck=True, fit=.8, armband=armbands(b, (.55, .72), 9, 'E8DEC8', None)); plate(b, t, 90, 1370, 'E8DEC8', (28, 6), metal=0.); cargos(b, 'B8986A', belt='2E2A2C'); shoes(b, 'boot', '34302E'); return b
def rf131b():
    b, h, C = who('rf131b', 'Mh', 'dark', 4, up=44, beard='full', bcol='5A5654', smile=0.); hair(C, 'buzz', '2A2422', 1.05); deckhat(C, 'E0B020'); shirt(b, 'B8986A', 'rolled', buttons=None); deckvest(b, 'E0B020'); cargos(b, 'B8986A', belt='2E2A2C'); shoes(b, 'boot', '4A3A34'); return b
def rf131c():
    b, h, C = who('rf131c', 'W', 'fair', 1, up=44, brow='8E3E22', smile=0., lipstick='A8433E'); hair(C, 'bob', '9A3222', 1.05, low=60); deckhat(C, '6A3A78'); t = tee(b, '7A3E84', sleeve='rolled', tuck=True, fit=.8, glove=('2E2C32', 26), armband=armbands(b, (.55, .72), 9, 'E8DEC8', None)); plate(b, t, 90, 1370, 'E8DEC8', (28, 6), metal=0.); cargos(b, '46444E', belt='2E2A2C'); shoes(b, 'boot', '26242A'); return b
def rf131d():
    b, h, C = who('rf131d', 'Mh', 'gold', 3, up=44, smile=0.); hair(C, 'buzz', '1A171C', 1.05); deckhat(C, '2E4EA0'); shirt(b, '34508E', 'rolled', buttons=None, glove=('C8902E', 26)); deckvest(b, '2E54B0'); cargos(b, 'C8A878', belt='2E2A2C'); shoes(b, 'boot', '5A4034'); return b


def rf132a():
    b, h, C = who('rf132a', 'W', 'fair', 3, up=30, smile=0., lipstick='A8433E'); hair(C, 'bun', '1C171C', 1.05); peaked(C, NAVY); earrings(C, r=8); t = coat(b, NAVY, 230, 0, None, 'stand', fit=.9, flare=70, glove=('EEEAE4', 20), pattern=mix(piping(GOLD, 46, (1400, 230), 4), bands((250,), 7, GOLD, None)), armband=armbands(b, (1.62, 1.80), 5, GOLD, None)); buttons2(t, [1330, 1250, 1170, 1090], 34, GOLD, 8); aiguillette(b, t); epaulettes(b, t, NAVY, GOLD, n=1); shields(b, t, 'A8323E', GOLD, both=False) if False else badge(b, t, 100, 1395, 'A8323E', .9, 'shield'); b.bare_legs(260, 80, paint=tights('26242A')); shoes(b, 'boot', '1E1C20', gloss=.8); return b
def rf132b():
    b, h, C = who('rf132b', 'M', 'brown', 2, up=30, beard='goatee', smile=0.); hair(C, 'buzz', '1A1210', 1.05); white_cap(C); t = coat(b, NAVY, 850, 0, None, 'stand', fit=1., flare=10, button=GOLD, armband=cufftape(b, 'B8323E', 1.74, 4), pattern=bands((866,), 4, 'B8323E', None)); t.pocket(100, 1345, (44, 44), button=GOLD); epaulettes(b, t, NAVY, 'B8323E', n=1); badge(b, t, 100, 1400, 'A8323E', .9, 'shield'); belt_over(b, t, 'EEEAE4', GOLD); slacks(b, NAVY, belt=None, pattern=sidestripe('B8323E', 12)); shoes(b, 'low', '1E1C20', gloss=.9); return b
def rf132c():
    b, h, C = who('rf132c', 'W', 'fair', 1, up=30, brow='A8803A', smile=0.); hair(C, 'bun', 'C89A54', 1.05); peaked(C, GREEN); t = blazer(b, '585C40', 'C8B890', '4A4A34', hem=850, button=GOLD, glove=('EEEAE4', 20), armband=armbands(b, (1.74,), 4, GOLD, None)); t.pocket(100, 1335, (42, 42), button=GOLD); badge(b, t, 100, 1400, 'A8323E', .9, 'shield'); epaulettes(b, t, GREEN, GOLD, n=1); belt_over(b, t, 'EEEAE4', GOLD); slacks(b, '585C40', belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf132d():
    b, h, C = who('rf132d', 'M', 'tan', 1, up=30, beard='tash', smile=0.); hair(C, 'curly', '1C1618', 1.05, low=40); white_cap(C); t = coat(b, 'ECE8E2', 850, 0, None, 'stand', fit=1., flare=10, armband=armbands(b, (1.68, 1.76), 4, GOLD, None)); buttons2(t, [1330, 1240, 1150, 1060], 42, GOLD, 9); epaulettes(b, t, '26262E', GOLD); aiguillette(b, t); badge(b, t, 100, 1395, '2A2A34', .9, 'shield'); slacks(b, 'ECE8E2', belt=None); shoes(b, 'low', '1E1C20', gloss=.9); return b


BADGE = lambda b, p: plate(b, b.trousers, 0, 1010, GOLD, (12, 16)) if False else keys(b, p, -70, GOLD)
def raid(b, under, open=52): t = jacket(b, '2E3866', open=open, under=under, cuff='rib', hem=960, fit=1.3, zip=None, pattern=mix(label('FBI', GOLD, 100, 1385, 17), label('FBI', GOLD, 0, 1330, 62, True))); return t
def rf133a():
    b, h, C = who('rf133a', 'W', 'tan', 0, up=28, smile=0., brow='4A2E22'); g = hair(C, 'pony', '5A3626', low=270); inner(b, 'E8E4E0', 'shirt', 'shirt'); raid(b, None); p = jeans(b, '3E4870', 'slim', belt='34282A', buckle='D9B25A'); keys(b, p, 70, GOLD); shoes(b, 'boot', '5A3028'); return b
def rf133b():
    b, h, C = who('rf133b', 'Mt', 'dark', 4, up=24, beard='full', bcol='A09C9A', smile=0., age=.3); hair(C, 'short curls', '8A8684'); t = blazer(b, '46404A', 'ECE8E4', '7A2A34', open=40, button=None); p = slacks(b, '46404A', buckle='D9B25A'); badge(b, t, 102, 1400, GOLD, .5); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf133c():
    b, h, C = who('rf133c', 'W', 'fair', 3, up=30, smile=0., lipstick='A8433E'); hair(C, 'bob', '1E1A1E', 1.05, low=60); baseball(C, '2E3866', logo=GOLD); inner(b, '3E3A42', 'shirt', 'shirt'); raid(b, None); slacks(b, 'C8A46E', belt='4A3024', buckle='D9B25A'); shoes(b, 'low', '6A3E26'); return b
def rf133d():
    b, h, C = who('rf133d', 'Mt', 'gold', 3, up=26, smile=0.); hair(C, 'fade', '1A171C'); shirt(b, '7E7A86', 'rolled', buttons=None); armour(b, '2E3252', mix(label('FBI', GOLD, -50, 1370, 22), label('FBI', GOLD, 0, 1370, 36, True))); cargos(b, '4A4650', belt='26242A'); shoes(b, 'boot', '34302E'); return b


def rf134a():
    b, h, C = who('rf134a', 'W', 'dark', 2, up=34, smile=.1, lipstick='7A342E'); hair(C, 'curls', '1E1412', side=30, top=20, nape=40); earrings(C); inner(b, '26242A', 'scoop'); necklace(b); t = blazer(b, '6E6A72', None, None, open=36, button=None, pattern=tweed('4A464E')); p = slacks(b, '2A282E', belt='2A2226', buckle=GOLD); sling(b, t, '4A3030', (80, 34, 62), -1, 930, strap='4A3030'); shoes(b, 'low', '26242A', gloss=.7); return b
def rf134b():
    b, h, C = who('rf134b', 'M', 'fair', 1, up=34, beard='stubble', brow='2E2220', smile=0.); hair(C, 'messy', '2E2220'); t = jacket(b, '4A4236', open=46, under='D8BE98', pockets=('hip', 'chest'), hem=900, zip=None); sling(b, t, '6A4836', (92, 36, 74), -1, 900, strap='7A5640'); jeans(b, '44527A', belt='4A3024'); shoes(b, 'boot', '6A3E26'); return b
def rf134c():
    b, h, C = who('rf134c', 'W', 'fair', 3, up=30, smile=0., lipstick='A8433E'); hair(C, 'bun', '1A171C'); glasses(C, '26242A', 'square'); shirt(b, 'C8D0E4', None, buttons=None) if False else inner(b, 'C8D0E4', 'shirt', 'shirt'); v = Top(b, 'Suit', '2E3250', hem=960, ease=.8, inner=5, neck='lapel', sleeve=None, tuck=False, fold=.6); v.make(arms=False); v.collar('lapel', '2E3250', .8); coat(b, 'D8BC8A', 400, 58, None, 'hood', flare=30, cuff='coat', inner=16); slacks(b, '2E3250', belt=None, fit=.8, hem=110); shoes(b, 'loafer', '26242A', gloss=.7); return b
def rf134d():
    b, h, C = who('rf134d', 'Mt', 'fair', 5, up=22, brow='8A8684', smile=-.1, age=.4); hair(C, 'short', 'B8B4B2'); inner(b, '2E2C36', 'shirt', 'shirt'); t = blazer(b, '6E5644', None, None, open=46, button=None, pattern=mix(herring('3E3028'), tweed('8A7058'))); slacks(b, 'C8A46E', belt='5A3426', buckle=GOLD); watch(b); shoes(b, 'low', '5A3022', gloss=.6); return b


def swat(b, col, boot='26242A', sleeve='rolled', glove=None, kit='2E2C34', knee=True, pants=None):
    t = shirt(b, col, sleeve, buttons=None, glove=glove); v = armour(b, kit, label('SWAT', 'EEEAE4', 0, 1372, 34)); shields(b, t, '26262C', 'EEEAE4'); p = cargos(b, pants or col, belt=None); duty(b, p); knee and kneepads(b, p, '2A282E', '26242A'); shoes(b, 'boot', boot, tall=230); return t, v, p
def rf135a():
    b, h, C = who('rf135a', 'W', 'dark', 2, up=44, smile=0.); hair(C, 'locks', '1A1210', 1.05, low=190); helmet(C, '34406A', 'skate', gloss=.25); goggles(C, True, '3A4650', '2A282D', '2A282D', 40); swat(b, '34406A'); return b
def rf135b():
    b, h, C = who('rf135b', 'Mh', 'fair', 1, up=44, beard='full', brow='2A2220', smile=-.1); hair(C, 'buzz', '2A2220', 1.05); helmet(C, '3A3840', 'skate', gloss=.25); swat(b, '403C44', glove=('26242A', 30), knee=False); return b
def rf135c():
    b, h, C = who('rf135c', 'W', 'tan', 0, up=34, smile=0., lipstick='A8433E'); hair(C, 'curly', '1C171C', low=50); earrings(C, 'C9C7CC', r=8); swat(b, '4A5A40', sleeve='long'); return b
def rf135d():
    b, h, C = who('rf135d', 'M', 'gold', 3, up=28, smile=0.); hair(C, 'fade', '1A171C'); t, v, p = swat(b, '5E5C6A', glove=('26242A', 30), knee=False); radio(b, v, 130, 1480, aerial=True); return b
