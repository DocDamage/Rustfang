"""Backpackers, chess regulars, dog groomers, and the services: army, marines, navy, air force, coast guard, space force."""
from dress import *
from prints import chess
from extras import armour, bedroll, field_cap, sailor_hat, side_cap
from cast.a057_063 import bangles, naval, white_cap
from cast.a073_081 import wings
GOLD, BLK, NAVY = 'E0A93A', '34323A', '2E3250'
def chevrons(col, edge=None): return lambda c, h, a: [lay(c, lin(col), ramp(np.abs(h-112-i*15-np.abs(a)*.42)-4, .8, -.8)*(np.abs(a) < 48)) for i in range(3)] and None
def ribbons(b, t, x=98, z=1402): t.patch('Ribbons', lambda u, v: np.maximum(np.abs(u)-25, np.abs(v)-11), x, z, 2.6, lambda u, v: np.array([lin(q) for q in ('B8323E', 'E0B030', '3A5AA8', '4A7A4A')])[(np.floor((u+30)/9)+np.floor((v+20)/11)*2).astype(int) % 4], (26, 12), .3)


def rf118a():
    b, h, C = who('rf118a', 'W', 'pale', 1, up=30, brow='9A4A22', smile=.4, freckles=50, eyes='green'); hair(C, 'braid', 'B8541E', low=230); shades_up(C); t = tank(b, '3A383E', tuck=True); v = utility(b, 'A8966E', 62); backpack(b, v, '5A6236', (124, 82, 200), 1290, '4A5030'); p = shorts(b, 'A83E34', hem=650, shoe=100, roll=None); p.cargo(740, (56, 50)); socks(b, 'E0D8C8', 230); watch(b); shoes(b, 'boot', '7A6250', '3A3436'); return b
def rf118b():
    b, h, C = who('rf118b', 'Mh', 'dark', 4, up=28, beard='full', smile=.2); hair(C, 'short curls', '1A1210'); t = jacket(b, '34406A', open=0, under='D8D0C4', collar='hood', cuff='rib', hem=930, fit=1.5); backpack(b, t, 'E0702A', (140, 86, 210), 1290); pants(b, '3E3A40', (24, 26, 28, 26, 20), hem=84); shoes(b, 'boot', '6A5A50', '3A3436'); return b
def rf118c():
    b, h, C = who('rf118c', 'Wo', 'fair', 5, up=26, brow='7A7678', smile=.3, age=.2); hair(C, 'bob', 'A09CA2', low=84); t = jacket(b, 'E0B01E', open=26, under='6A4A7A', collar='hood', cuff='rib', hem=920, fit=1.5); backpack(b, t, '5E3E78', (122, 80, 190), 1290); cargos(b, '8E78A8'); shoes(b, 'boot', '6A5A64', '3A3436'); return b
def rf118d():
    b, h, C = who('rf118d', 'M', 'dark', 2, up=34, beard='goatee', smile=.2); hair(C, 'puff', '241816', low=.9, n=62); band(C, .95, '3E5EA8', 15, 14); t = tank(b, '5E7034', fit=.8, hem=960, ink=tattoo('241E28', .8)); necklace(b, 'D8C8A0', 5, 1420); backpack(b, t, '55603A', (124, 80, 180), 1260); bedroll(b, t); p = shorts(b, 'A89468', hem=570, shoe=100, belt='3A3A34'); p.cargo(700, (60, 60)); wrists(b, '34302C'); socks(b, 'E0D8C8', 220); shoes(b, 'boot', '8A5E3A', '3A3436'); return b
def wrists(b, col='26242A'): watch(b, col, col); watch(b, col, col, left=False)


def rf119a():
    b, h, C = who('rf119a', 'Wo', 'dark', 5, up=42, brow='8A8684', smile=.3, age=.3, lipstick='8E3A34'); hair(C, 'updo', 'D8D4D2'); glasses(C, '4A3A6A', 'round'); earrings(C); t = coat(b, '5E2E68', 430, 42, '3A3640', 'lapel', flare=44, pattern=tweed('7A4A84')); scarf(b, t, 'E0B020', None, 1, 330, 1.1); sling(b, t, 'D8C8A8', (92, 34, 84), -1, 900, strap='8A5A38'); wide_legs(b, '3E3A44', 56); shoes(b, 'low', '7A2E26', gloss=.6); return b
def rf119b():
    b, h, C = who('rf119b', 'Mh', 'fair', 5, up=34, beard='walrus', bcol='E4E0DE', brow='B8B4B2', age=.6, smile=0.); hair(C, 'crop', 'C8C4C2', 1.05); flat_cap(C, '7A6048', True); v = slipover(b, '6E5038', 'EAE0D0', 'rolled', tie='8A2430', buttons='3A2A20', hem=970, pattern=tweed('8A6A4E')); scarf(b, v, 'EEE4CC', chess(size=26), 1, 380, 1.); slacks(b, '5A3E34', belt=None, fit=1.4); shoes(b, 'low', '5A2A22', gloss=.7); return b
def rf119c():
    b, h, C = who('rf119c', 'Ws', 'fair', 3, up=32, smile=0., lipstick='A8433E'); hair(C, 'pixie', '1C171A', top=26); glasses(C, '26242A', 'square'); earrings(C); inner(b, '34323A', 'crew', 'turtle'); cardigan(b, '7A8428', 44, 960, 1.6, pattern=CABLE('5A6418')); b.nobelt = True; skirt(b, 'EEE4CC', 620, 44, pattern=chess(size=38), paint=tights('46343A'), shoe=150); shoes(b, 'boot', '26242A', 'C99A3A'); return b
def rf119d():
    b, h, C = who('rf119d', 'M', 'tan', 1, up=36, beard='stubble', smile=0.); hair(C, 'curls', '1A1416', side=20); t = knit(b, '3A343C', collar='turtle', sleeve='three', fit=.8, tuck=True); sling(b, t, '3A3034', (84, 32, 76), -1, 930, strap='6A4432'); slacks(b, '5A4038', belt='6A4028', buckle='D9B25A', fit=.8, pattern=checks('C8703A', 46, .14)); watch(b, 'C9C7CC'); shoes(b, 'ankle', '34282C', gloss=.6); return b


def rf120a():
    b, h, C = who('rf120a', 'Wh', 'fair', 1, up=34, brow='8A4A5A', smile=.3, belly=False, lipstick='B0506A'); hair(C, 'curly', 'D8809A', low=78); earrings(C); t = tee(b, '8A5AAE', 'vee', 'short', 1.1, hem=860, pattern=paws('E0C8EA', 100), ink=tattoo('4A3A5A', .7)); chain(b); slacks(b, '3E3A42', fit=1.1); shoes(b, 'loafer', '2E2C32', '26242A'); return b
def rf120b():
    b, h, C = who('rf120b', 'Mh', 'dark', 4, up=6, beard='full', bcol='B0ACAA', brow='5A5654', age=.3, smile=.4); hair(C, 'ring', '8A8684'); glasses(C, 'A8743A', 'square'); t = shirt(b, '6A7048', 'rolled', tuck=False, hem=900, pattern=checks('D8C8A0', 52, .3)); p = cargos(b, '9A8468', cuffed=False, hem=230, boots=0., ankles=False); apron(b, t, '1E5E64', 640, p=p); rag(b, p, -150, 'E0C8A0', 950); watch(b); shoes(b, 'wellie', '46484E', 'D8A828', trim='E0B030'); return b
def rf120c():
    b, h, C = who('rf120c', 'W', 'fair', 3, up=28, smile=0.); hair(C, 'bob', '6AA088', low=92); earrings(C); t = tee(b, 'E0B426', 'vee', 'short', 1.1, hem=880, pattern=flowers(('F0E6D4', '46424A'), 74)); p = slacks(b, '3E3A44', belt=None, hem=230, roll=40, ankles=False, boots=0.); b.bare_legs(360, 60); hip_bag(b, p, -160, '34323A', '55525A', 'D8407A', (46, 28, 52), 30); watch(b); shoes(b, 'loafer', 'EEE8DE', 'EEEAE4'); return b
def rf120d():
    b, h, C = who('rf120d', 'M', 'tan', 1, up=34, beard='tash', smile=.3); hair(C, 'curls', '1C1618', side=16); t = tee(b, 'E0705A', sleeve='three', tuck=True, fit=.9); dungarees(b, t, '34406A', cargo=False, hem=110, blouse=True, boots=.8); shoes(b, 'sneaker', '4A4850', 'EEEAE4', stripe='EEEAE4'); return b


ARMY = camo(('8A7448', '5E5A36', 'C8B488', '4A3E2A')); DESERT = camo(('C8AC80', 'A8845A', 'E0CCA4'), .06); WOOD = camo(('4A5E34', '6A5236', '26282A', '3A4A5E'), .06); TIGER = camo(('8A8674', '5E6A72', 'B8AC94'), .05); SPACE = camo(('5E6A38', '8A7A48', '3E4A2A'), .045)
def field(b, col, pat, sleeve='long', open=0, hem=930, **k): t = shirt(b, col, sleeve, tuck=False, hem=hem, buttons=None, pattern=pat, fit=1.15, **k); t.pocket(100, 1345, (46, 46)); return t
def fatigues(b, col, pat, boot='B08A54', **k): p = cargos(b, col, pattern=pat, **k); shoes(b, 'boot', boot, '6A5030', 'C8A468'); return p
def rf121a():
    b, h, C = who('rf121a', 'W', 'dark', 2, up=26, smile=-.1); hair(C, 'bun', '1A1210', 1.05); field_cap(C, 'A08E62', ARMY); t = field(b, 'A08E62', ARMY); shields(b, t, '4A5434', '2E3224', both=False); plate(b, t, 100, 1408, '6A6040', (28, 6), metal=0.); fatigues(b, 'A08E62', ARMY); return b
def rf121b():
    b, h, C = who('rf121b', 'Mt', 'fair', 1, up=44, smile=-.1); hair(C, 'buzz', '4A3828', 1.05); helmet(C, 'A08E62', 'skate', gloss=.15); t = field(b, 'A08E62', ARMY); armour(b, '9A8A5E', ARMY); p = fatigues(b, 'A08E62', ARMY); kneepads(b, p, '8A7A52', '5E5638'); return b
def rf121c():
    b, h, C = who('rf121c', 'W', 'tan', 0, up=26, smile=-.1); hair(C, 'braid', '1E1614', 1.05, low=260); field_cap(C, 'A08E62', ARMY); t = field(b, 'A08E62', ARMY, 'rolled'); fatigues(b, 'A08E62', ARMY); return b
def rf121d():
    b, h, C = who('rf121d', 'Mt', 'gold', 3, up=24, smile=0.); hair(C, 'fade', '1A171A'); t = tee(b, '7A7448', fit=.6, tuck=True); backpack(b, t, '6A6440', (128, 84, 200), 1290); p = fatigues(b, 'A08E62', ARMY, belt='7A6A44', buckle='4A4434'); watch(b); return b


def rf122a():
    b, h, C = who('rf122a', 'W', 'tan', 0, up=30, smile=-.1); hair(C, 'bun', '1E1614', 1.05); side_cap(C, '55573A'); t = shirt(b, '646444', 'short', fit=.8, armband=chevrons('B83A3A')); t.pocket(98, 1350, (42, 44)); plate(b, t, 98, 1412, GOLD, (12, 10)); slacks(b, '55573A', buckle='E0A93A'); shoes(b, 'low', '26201E', gloss=.85); return b
def rf122b():
    b, h, C = who('rf122b', 'M', 'dark', 2, up=26, beard='soul', smile=-.1); hair(C, 'buzz', '1A1210', 1.05); white_cap(C); t = coat(b, NAVY, 850, 0, None, 'stand', fit=1., flare=10, button=GOLD, armband=mix2(chevrons('E0A93A'), cufftape(b, 'B8323E', 1.74, 4)), pattern=bands((866,), 4, 'B8323E', None)); t.pocket(100, 1345, (44, 44), button=GOLD); belt_over(b, t, 'EEEAE4', GOLD); slacks(b, NAVY, belt=None, pattern=sidestripe('B8323E', 12)); shoes(b, 'low', '1E1C20', gloss=.9); return b
def mix2(*f): return lambda c, h, a: [q(c, h, a) for q in f] and None
def belt_over(b, t, col, buckle, z=1050, half=22):
    """A belt worn round the outside of a coat."""
    zc = b.real(z); g = lambda P: t.plain((P[0], P[1], np.clip(P[2], zc-half, zc+half))); w = b.ring(b.belt); f = float(t.onto([0.], [z], t.plain)[0]); c0 = lin(col)
    b.add('Coat belt', lambda P: si(np.abs(g(P)-3)-4, np.abs(P[2]-zc)-half, 3), (-w[0]-90, b.centre(zc)-260, zc-half-4), (w[0]+90, b.centre(zc)+280, zc+half+4), 2.2, col, .4, 0., 'torso', 900, 1.); b.add('Coat buckle', lambda P: box((P[0], P[1]-f-7, P[2]-zc), (0, 0, 0), (25, 5, half+3), 4), (-29, f-2, zc-half-7), (29, f+16, zc+half+7), 1.6, buckle, .7, 1., 'torso', 90, 1.1)
def rf122c():
    b, h, C = who('rf122c', 'W', 'fair', 1, up=26, brow='A8803A', smile=0.); hair(C, 'bun', 'C89A54', 1.05); earrings(C); field_cap(C, 'D0B68C', DESERT, '3A3430'); field(b, 'D0B68C', DESERT, 'rolled'); fatigues(b, 'D0B68C', DESERT); return b
def rf122d():
    b, h, C = who('rf122d', 'Mt', 'gold', 4, up=26, smile=-.1); hair(C, 'buzz', '1A171A', 1.05); field_cap(C, '55603E', WOOD, '1E1E20'); field(b, '55603E', WOOD); fatigues(b, '55603E', WOOD); return b


def sailor(b, col, collar, tie, stripe='EEEAE4', cuff=None):
    """A jumper with a square collar and a knotted neckerchief."""
    t = tee(b, col, 'vee', 'long', 1., hem=960, pattern=lambda c, P, b: (lambda zf, a, back: (lay(c, lin(collar), 1.*back*(zf > 1365)*(a < 150)), [lay(c, lin(stripe), .95*back*ramp(np.abs(np.maximum(a-150, 1365-zf)+q)-2.2, .8, -.8)) for q in (9, 18)], lay(c, lin(collar), 1.*(~back)*(np.abs(a-(zf-1380)*.62-8) < 26)*(zf > 1395))) and None)(b.flat(P[2]), b.flatx(np.abs(P[0])), P[1] < b.centre(P[2])), armband=armbands(b, (1.74, 1.80), 4, cuff or stripe, None)); kerchief(b, t, tie, size=1.35); return t
def rf123a():
    b, h, C = who('rf123a', 'W', 'dark', 2, up=34, smile=0., lipstick='7A342E'); hair(C, 'bun', '1A1210', 1.05); sailor_hat(C); earrings(C); t = sailor(b, 'EEEAE4', '34385E', '26283E', cuff='34385E'); ribbons(b, t); shields(b, t, '34385E', GOLD); slacks(b, 'EEEAE4', belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf123b():
    b, h, C = who('rf123b', 'M', 'fair', 3, up=34, smile=-.1); hair(C, 'buzz', '1A171A', 1.05); sailor_hat(C); t = sailor(b, '34343E', '34343E', '26262E'); ribbons(b, t); shields(b, t, '34343E', GOLD); slacks(b, '34343E', belt=None, fit=1.4); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf123c():
    b, h, C = who('rf123c', 'W', 'tan', 0, up=26, smile=0.); hair(C, 'curly', '241A1A', 1.05, low=78); baseball(C, '34406E', logo=GOLD); earrings(C); t, p = coverall(b, '3E4672', sleeve='rolled', belt='34385E'); plate(b, t, 100, 1406, GOLD, (24, 5)); watch(b); shoes(b, 'boot', '26242A'); return b
def rf123d():
    b, h, C = who('rf123d', 'Mh', 'pale', 6, up=28, beard='full', bcol='E8E4E2', brow='C0BCBA', age=.6, smile=-.1); hair(C, 'buzz', 'D8D4D2', 1.05); white_cap(C); t = naval(b, '34343E', 840); ribbons(b, t); return b


def airman(b, col='9CB4DC', sleeve='short', epaul='2E3250'): t = shirt(b, col, sleeve, fit=.9); t.pocket(98, 1350, (42, 44)); epaulettes(b, t, epaul, 'C9C7CC', n=1); ribbons(b, t); return t
def rf124a():
    b, h, C = who('rf124a', 'W', 'pale', 1, up=30, brow='8E3E22', smile=.1, lipstick='A83A34'); hair(C, 'bun', '9A3E1E', 1.05); side_cap(C, '34406A', badge='C9C7CC'); t = airman(b); shields(b, t, '34385E', GOLD); b.nobelt = True; skirt(b, '3E4672', 540, 6); watch(b); heels(b); return b
def rf124b():
    b, h, C = who('rf124b', 'Mt', 'dark', 2, up=28, smile=-.1); hair(C, 'buzz', '1A1210', 1.05); peaked(C, '34406A', badge='C9C7CC'); t = blazer(b, '34406A', 'C8D0E4', '2E3250', button='C9C7CC'); t.pocket(100, 1335, (42, 42)); ribbons(b, t, 98, 1392); epaulettes(b, t, '34406A', 'C9C7CC', n=1); shields(b, t, '34385E', 'C9C7CC'); slacks(b, '34406A', belt=None); shoes(b, 'low', '1E1C20', gloss=.9); return b
def rf124c():
    b, h, C = who('rf124c', 'Wt', 'tan', 0, up=26, smile=0.); hair(C, 'bun', '1E1816', 1.05); field_cap(C, '9A9480', TIGER); t = field(b, '9A9480', TIGER); shields(b, t, '34406A', 'E0A93A', kind='round'); fatigues(b, '9A9480', TIGER, '8A5E3A'); return b
def rf124d():
    b, h, C = who('rf124d', 'Mt', 'fair', 4, up=4, smile=-.1); hair(C, 'buzz', '8A7058', top=2, side=2, nape=2); t, p = coverall(b, '3A3E62', sleeve='rolled', hem=84, boots=1., legs=dirt('8A5A34', .3)); headphones(b, C, 'E0B820'); shields(b, t, '34385E', GOLD); plate(b, t, -100, 1406, 'C9C7CC', (24, 5)); shoes(b, 'boot', '34302E'); return b


ANCHOR = dict(base='2E4A8A', edge='E0A93A')
def rf125a():
    b, h, C = who('rf125a', 'W', 'tan', 3, up=26, smile=0.); hair(C, 'bun', '1C171A', 1.05); baseball(C, '34406A', logo='E8E4DC'); t = shirt(b, '3A4068', 'rolled', buttons='26283E'); t.pocket(98, 1350, (42, 44)); shields(b, t, **ANCHOR); cargos(b, '3A4068', belt='26242A'); watch(b); shoes(b, 'boot', '26242A', tall=230); return b
def rf125b():
    b, h, C = who('rf125b', 'Mh', 'fair', 5, up=28, beard='walrus', bcol='C8C4C2', brow='8A8684', age=.5, smile=0.); hair(C, 'buzz', 'B8B4B2', 1.05); white_cap(C); t = airman(b, epaul='26283E'); shields(b, t, **ANCHOR); slacks(b, '34406A', buckle='E0A93A', fit=1.2); watch(b); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf125c():
    b, h, C = who('rf125c', 'W', 'dark', 2, up=30, smile=0.); g = hair(C, 'pony', '1E1412', low=360, n=30); t, p = coverall(b, 'E0702A', under='34323A', collar='stand', cuff='rib', glove=('34323A', 14), armband=armbands(b, (1.3,), 15, SILVER, None), legs=mix(knees('3E3C44', 60, 84), bands((250,), 16, SILVER, None))); lifevest(b, '3A4470', '26242A', None); shields(b, t, **ANCHOR); shoes(b, 'boot', '26242A'); return b
def rf125d():
    b, h, C = who('rf125d', 'Mt', 'tan', 1, up=26, beard='stubble', smile=0.); beanie(C, '34406A'); t = shirt(b, '3A4068', 'rolled', buttons=None); lifevest(b, 'E0702A'); shields(b, t, **ANCHOR); cargos(b, '3A4068', belt='26242A'); watch(b, '2E5AA8'); shoes(b, 'boot', '26242A'); return b


def tunic(b, hem=850):
    """A dark high-collared uniform fastened on one side."""
    def slant(c, P, b): zf = b.flat(P[2]); x = P[0]; e = x-np.interp(zf, (hem, 1100, 1400, 1500), (-70, -20, 70, 96)); on = P[1] > b.centre(P[2]); lay(c, lin('C9C7D0'), ramp(np.abs(e)-3, .8, -.8)*on); lay(c, lin('D8D6DC'), ramp(np.hypot(e-16, ((zf-20) % 62)-31)-7.5, .8, -.8)*on*(zf > 1080)*(zf < 1440))
    t = coat(b, '2E3250', hem, 0, None, 'stand', fit=1., flare=12, pattern=slant, armband=cufftape(b, 'C9C7D0', 1.74, 5)); epaulettes(b, t, '2E3250', 'C9C7D0', n=1); t.patch('Delta', lambda u, v: np.maximum(np.abs(u)-(16-v)*.42, -14-v), 100 if hem > 700 else 100, 1385, 2.6, 'D8D6DC', (16, 18), .7, 1.); return t
def rf126a():
    b, h, C = who('rf126a', 'W', 'brown', 2, up=40, smile=0.); hair(C, 'updo', '1A1210'); earrings(C, 'C9C7CC', r=8); tunic(b); slacks(b, '6A6872', belt=None, fit=.8); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf126b():
    b, h, C = who('rf126b', 'M', 'fair', 1, up=22, brow='8A5A34', smile=-.1); hair(C, 'buzz', 'A0703E'); t = field(b, '6E7446', SPACE); shields(b, t, '34385E', 'C9C7CC'); plate(b, t, 100, 1408, '34385E', (28, 6), metal=0.); fatigues(b, '6E7446', SPACE); return b
def rf126c():
    b, h, C = who('rf126c', 'Wh', 'dark', 6, up=34, brow='5A5456', smile=.1, belly=False, age=.1); hair(C, 'curls', '6E6A70', side=34, top=26, nape=28); earrings(C, 'C9C7CC', r=8); t = shirt(b, 'A8B4DC', 'rolled', fit=1.1); t.pocket(98, 1350, (42, 44)); epaulettes(b, t, '2E3250', 'C9C7CC', n=1); slacks(b, '34385A', fit=1.1); watch(b, 'C9C7CC'); shoes(b, 'low', '1E1C20', gloss=.85); return b
def rf126d():
    b, h, C = who('rf126d', 'M', 'fair', 6, up=30, brow='5A5658', smile=0., age=.2); hair(C, 'side', '7A777C'); tunic(b, 620); slacks(b, '6A6872', belt=None); shoes(b, 'low', '1E1C20', gloss=.85); return b
