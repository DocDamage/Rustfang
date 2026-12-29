"""Matsuri guests, platform marshals, ramen and manga shops, Emirati residents, hotel staff, desert guides, yacht crew, travellers, the souk."""
from dress import *
from extras import buttons2, cord, epaulettes, handbag, head_wrap, headscarf, kerchief, on, sandals, straps, tote, veil, wide_sleeves
from tops import band, brimmed, kepi, peaked
from prints import brocade, flowers, shells, frogs
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a317_326 import kimono
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def yukata(b, col, neck, pattern, sash_, bow=None):
    """A cotton summer kimono, straight to the ankle, with a broad sash tied behind."""
    def cross(c, P, b):
        z = b.flat(P[2]); e = P[0]-(z-1120)*.30; front = P[1] > b.centre(P[2]); lay(c, lin(neck), 1.*front*(np.abs(e) < 13)*(z > 1085)*(z < 1490)); lay(c, lin(col)*.4, .7*front*ln(P[0]+60, 3)*(z < 1060))
    t = dress(b, col, 190, 'vee', 'three', .9, 16, shoe=60, pattern=mix(pattern, cross)); wide_sleeves(b, col, None, 118, .3); belt_over(b, t, sash_, sash_, 1120, 58); bow_back(b, t, bow or sash_, 1130, 2.1); return t
def rf327a():
    b, h, C = who('rf327a', 'Wh', 'brown', 0, up=30, belly=False, smile=.1); hair(C, 'bun', '1E1816'); earrings(C, r=5); yukata(b, '1E4A30', 'E8D8B0', flowers(('EADCB4', 'E8E0C8'), 120, 7, '8A9A4A'), 'E8DCB8'); sandals(b, 'D8B88A', None); return b
def rf327b():
    b, h, C = who('rf327b', 'Mo', 'tan', 5, up=36, smile=.7, age=1., brow='8A5A3E'); hair(C, 'curls', '9A5236', side=20, top=24, nape=18); inner(b, 'E8DCC4', 'crew', hem=960); waves = shells(('8AC8A0', '4E2444'), 74); jacket(b, '4E2240', open=60, under=None, collar=None, hem=880, fit=1.4, sleeve='short', zip=None, pockets='', trim='8AC8A0', pattern=mix(lambda c, P, b: (lambda d: (waves(d, P, b), lay(c, d, 1.*(b.flat(P[2]) < 960))))(c.copy()) and None, piping('8AC8A0', 66, (1480, 880), 8)), armband=armbands(b, (.56,), 14, '8AC8A0', None)); shorts(b, '3E3438', hem=390, shoe=60, ease=(24, 26, 28, 32, 30)); sandals(b, '4A3A30', None); return b
def rf327c():
    b, h, C = who('rf327c', 'W', 'dark', 0, up=36, smile=.8); hair(C, 'updo', '1E1816'); earrings(C, r=8); yukata(b, '2E3254', 'E8DCC4', argyle_('D8692A', 'E8DCC4'), 'D8622A'); sandals(b, '8A3A2A', None); return b
def argyle_(a, b_):
    """Nested diamonds in two colours."""
    def fn(c, P, b): w, h = wrap(P, b); d = np.abs(((w+48) % 96)-48)/48+np.abs(((h+66) % 132)-66)/66; lay(c, lin(a), 1.*(np.abs(d-.92) < .09)); lay(c, lin(b_), 1.*(np.abs(d-.62) < .08))
    return fn
def rf327d():
    b, h, C = who('rf327d', 'Mh', 'fair', 0, up=30, smile=.7); hair(C, 'curls', '34241F', side=7, top=20, nape=6); t = kimono(b, '4A4650', 'D8A84A', wide=False, sleeve='short'); shorts(b, '4A4650', hem=480, shoe=60, ease=(24, 28, 32, 36, 32)); cord(b, t, 'D8A84A', 70, 110, 1070); sandals(b, 'D8B04A', None); return b


def marshal(b, col, trim, legs, sleeve='long', tie=INK, glove='F0ECE8', shirt_=WHITE_, belt=None):
    if sleeve == 'long': t = blazer(b, col, shirt_, tie, open=0, button=GOLD, glove=glove, armband=armbands(b, (1.8,), 7, trim, None))
    else: u = inner(b, shirt_, 'shirt', 'shirt'); necktie(b, u, tie); t = jacket(b, col, open=0, under=None, collar='lapel', hem=890, fit=.95, sleeve='short', zip=None, pockets=('hip', 'chest'), glove=glove, cuff='coat', armband=armbands(b, (.6,), 7, trim, None)); t.buttons([1240, 1160, 1080, 1000], GOLD, r=8)
    belt and belt_over(b, t, belt, GOLD, 1065, 16); slacks(b, legs, belt=None, fit=1.1); shoes(b, 'low', BLACK, gloss=.7); return t
def rf328a():
    b, h, C = who('rf328a', 'Wh', 'dark', 0, up=34, belly=False, smile=0., lipstick='7A342E'); hair(C, 'pixie', '4A2A22', 1.1, top=6, side=8); peaked(C, '3A3842', strip='D8A02E'); earrings(C, r=4); t = marshal(b, '3E3C46', 'D8A02E', '3E3C46', belt='3E3C46'); plate(b, t, 100, 1375, GOLD, (24, 8)); return b
def rf328b():
    b, h, C = who('rf328b', 'M', 'dark', 0, up=34, smile=.3); hair(C, 'fade', '1E1614', 1.1, top=5); peaked(C, '2E305A', strip='D8A02E'); t = marshal(b, '34365E', 'D8A02E', '34365E', 'short', belt=BLACK); epaulettes(b, t, '34365E', 'D8A02E'); return b
def rf328c():
    b, h, C = who('rf328c', 'Wo', 'dark', 5, up=34, smile=-.1, age=.8, brow='6A666A'); hair(C, 'curls', '6E6A70', 1.1, side=8, top=5, nape=7); peaked(C, '34323A', strip='C8702A'); marshal(b, '55523A', 'D8803A', '3E3A44', 'short', tie='3A3A44'); return b
def rf328d():
    b, h, C = who('rf328d', 'Mh', 'pale', 1, up=34, smile=.7, brow='A8703E'); hair(C, 'curls', 'B87A3E', 1.1, side=8, top=5, nape=8); peaked(C, '2E3640', strip='1E9A9A'); t = marshal(b, '3E404A', '1E9A9A', '3E404A', tie='1E9A9A', belt=BLACK); hip_bag(b, on(b, t), -165, INK, INK, INK, (18, 16, 44), 6); return b


def rf329a():
    b, h, C = who('rf329a', 'Wh', 'brown', 0, up=30, belly=True, smile=.7); hair(C, 'twin', '34201C', 1.05, low=180); head_wrap(C, 'E8D8B8', stripes('C85A3A', 16, .35)); t = tee(b, 'A8362A', 'vee', 'short', 1.1, hem=900); p = slacks(b, '45434E', belt=None, fit=1.4, hem=300); tie_apron(b, t, p, '3E3C48', 560, '3E3C48', edging='6A6872'); shoes(b, 'loafer', INK); return b
def rf329b():
    b, h, C = who('rf329b', 'Mh', 'tan', 0, up=30, smile=.3); hair(C, 'curls', '26201F', side=6, top=18, nape=6); t = shirt(b, '7AA0E0', 'rolled'); p = slacks(b, '3E3E48', belt=None, fit=1.2); apron(b, t, '5E3422', 560, p=p); bow_back(b, t, '4A2A1C'); shoes(b, 'low', BLACK); return b
def rf329c():
    b, h, C = who('rf329c', 'Wt', 'brown', 0, up=50, smile=0.); hair(C, 'updo', '6A2E22'); band(C, .92, '1E98A0', 16, 7); earrings(C, r=5); t = kimono(b, '403E46', '1E98A0', wide=False, sleeve='short'); joggers(b, '3E3C44', hem=280); half_apron(b, '45434C', 660, top=b.belt+30); belt_over(b, t, '2AA8A8', '2AA8A8', 1070, 18); bow_back(b, t, '2AA8A8', 1060, 1.4); shoes(b, 'loafer', BLACK); return b
def rf329d():
    b, h, C = who('rf329d', 'Mo', 'fair', 5, up=34, smile=.7, age=1., brow='8A6A50'); hair(C, 'curls', 'A0623E', side=20, top=24, nape=16); t = kimono(b, 'D0C0AC', '6A1E2A', wide=False, sleeve='short'); slacks(b, '403A42', belt=None); half_apron(b, '7A2430', 580, top=b.belt+30); bow_back(b, t, '6A1E2A'); shoes(b, 'low', BLACK); return b


def clerk(b, shirt_, ap, legs, sleeve='short', low=600, tie=None, back=True, shoe=('low', INK), collar=True):
    t = shirt(b, shirt_, sleeve); p = slacks(b, legs, belt=None, fit=1.2); (tie_apron(b, t, p, ap, low, tie) if tie else (apron(b, t, ap, low, p=p), bow_back(b, t, ap))); shoes(b, *shoe); return t, p
def pin(b, t, x, z, col): buttons2(t, [z], x, col, 13)
def rf330a():
    b, h, C = who('rf330a', 'Wt', 'pale', 0, up=34, smile=.6); hair(C, 'short curls', '1E1816', top=24, side=5); earrings(C, r=5); clerk(b, '9A98A0', '2E3E94', '45434E', tie='2E3E94', shoe=('sneaker', '8A98B8', CREAM)); return b
def rf330b():
    b, h, C = who('rf330b', 'M', 'tan', 5, up=36, smile=.1, age=.8, brow='6A4434'); hair(C, 'bob', '9A5A42', low=50, gap=.95); inner(b, 'C8B8A0', 'shirt', 'shirt'); t = knit(b, '7A1E2A', 'vee', fit=1.3); p = slacks(b, '9A8878', belt=None); tie_apron(b, t, p, '3E3A42', 560, 'B8A48E'); shoes(b, 'low', INK); return b
def rf330c():
    b, h, C = who('rf330c', 'W', 'dark', 0, up=30, smile=.5); hair(C, 'bun', '26201F'); earrings(C, r=4); clerk(b, '8ABA8A', '5A2848', '4A3E44', 'rolled', 520, '5A2848', shoe=('low', '4A3428')); return b
def rf330d():
    b, h, C = who('rf330d', 'Mh', 'fair', 1, up=30, smile=.7, brow='5A3424'); hair(C, 'crop', '6A3A26'); clerk(b, '7AA8E8', '5E3422', '3E3E4C', 'short', 540, shoe=('boot', BLACK)); return b


def vines(c, P, b):
    """Embroidered flowers on a winding stem down both edges of the front."""
    x, z, f = np.abs(P[0]), b.flat(P[2]), P[1] > b.centre(P[2]); lay(c, lin('6A8A4A'), 1.*f*(np.abs(x-26-8*np.sin(z*.1)) < 2.6)); lay(c, lin('C87A3A'), 1.*f*(np.hypot(x-26, ((z+30) % 60)-30) < 11))
def rf331a():
    b, h, C = who('rf331a', 'Wh', 'dark', 0, up=30, belly=False, smile=.3); dress(b, '2A282E', 110, 'crew', 'long', 1.1, 90, shoe=60, pattern=vines, armband=armbands(b, (1.6,), 30, 'A8703A', None)); wide_sleeves(b, '2A282E', 'C87A3A', 110, .4); shoes(b, 'loafer', INK); headscarf(b, C, '2A282E'); return b
def rf331b():
    b, h, C = who('rf331b', 'M', 'tan', 0, up=30, smile=.4); hair(C, 'crop', '26201F', 1.0); t = dress(b, 'EEF0F6', 120, 'crew', 'long', .9, 26, shoe=60); ghutra(b, C, t, 'EEF0F6'); sandals(b, '6A3E2A', None); return b
def ghutra(b, C, t, col, low=1200): veil(b, C, t, col, low); [band(C, th, '26242A', 7, 13, 'Agal %d' % i, slope=.12) for i, th in enumerate((.80, .90))]
def rf331c():
    b, h, C = who('rf331c', 'Wo', 'tan', 5, up=30, smile=.3, age=.8, brow='6A6668'); dress(b, '34303A', 130, 'crew', 'long', .9, 60, shoe=60, pattern=piping('7A1E30', 78, (1440, 130), 3), armband=armbands(b, (1.55,), 40, 'B8A898', None)); headscarf(b, C, '8A2030'); shoes(b, 'loafer', '4A2A2A'); return b
def rf331d():
    b, h, C = who('rf331d', 'Mh', 'tan', 0, up=30, smile=.3); hair(C, 'crop', '26201F', 1.0); t = dress(b, 'D8B484', 120, 'crew', 'long', .95, 26, shoe=60); ghutra(b, C, t, 'F0EEF2'); sandals(b, '6A3E2A', None); return b


def rf332a():
    b, h, C = who('rf332a', 'W', 'pale', 0, up=4, smile=0., lipstick='B0504A'); t = shirt(b, 'EADCC0', 'short', tuck=False, hem=850, collar='stand', buttons=GOLD, flare=16, armband=armbands(b, (.6,), 7, '34365E', None)); kerchief(b, t, 'D89A2E', stripes('B87A1E', 26, .3)); slacks(b, '34345E', belt=None); shoes(b, 'loafer', '8A7A54'); return b
def rf332b():
    b, h, C = who('rf332b', 'Mh', 'tan', 0, up=40, smile=.5); hair(C, 'braid', '4A2E22', 1.05, low=200); kepi(C, '8A1E2A', 'D8A02E'); cadet(b, '7E1A26', 'D8A02E', '9A8A7E'); shoes(b, 'low', '5A3424'); return b
def rf332c():
    b, h, C = who('rf332c', 'Wh', 'fair', 5, up=34, belly=True, smile=.4, age=.7, brow='7A5A48'); hair(C, 'updo', '9A5A40'); earrings(C, r=6); v = vested(b, '24402E', 'EEE6D8', None, 'rolled', legs='24402E', hem=790, pattern=mix(piping('C8762E', 8, (1300, 790), 3), bands((800,), 5, 'C8762E', None)), buttons='C8762E'); kerchief(b, v, 'C8662E'); return b
def rf332d():
    b, h, C = who('rf332d', 'M', 'brown', 5, up=34, smile=.2, age=.4); hair(C, 'side', '26201F', side=6, top=26); cadet(b, '1E4658', 'C87A3A', '1E4658', hem=840, cuffs='C87A3A'); shoes(b, 'low', '5A3424'); return b


def rf333a():
    b, h, C = who('rf333a', 'Wh', 'tan', 0, up=34, belly=False, smile=.6); hair(C, 'curls', 'A8704A', side=20, top=20, nape=16); earrings(C, r=8); hoodie(b, 'C8AC84', pocket=False, hem=860, lining='2E4AA0', pattern=side_panels('7A7884', 92, 140)); cargos(b, 'BC9C70'); shoes(b, 'boot', '8A6A4A'); return b
def rf333b():
    b, h, C = who('rf333b', 'Mt', 'brown', 0, up=24, smile=.3); hair(C, 'bun', '1E1816', top=12, side=8); t = shirt(b, 'C8A878', 'short'); t.pocket(98, 1345, (46, 48)); epaulettes(b, t, 'B8966A', 'B8966A'); kerchief(b, t, '4A9AE0', size=.9); cargos(b, '55382C', belt='4A3028', buckle=GOLD, hem=300, boots=1.2); watch(b); shoes(b, 'boot', '8A6A44', tall=330); return b
def rf333c():
    b, h, C = who('rf333c', 'Wh', 'fair', 0, up=28, belly=False, smile=0.); hair(C, 'bun', '26201F', 1.05); brimmed(C, 'D8B884', '8A3A2E', 70, 50); earrings(C, r=6); t = shirt(b, '2E587A', 'rolled'); t.pocket(98, 1345, (46, 48)); p = cargos(b, 'B8925E', belt='6A3A2E', buckle=GOLD); [hip_bag(b, p, s*160, '9A4A2E', SILVER_, SILVER_, (36, 26, 52), 14) for s in (1, -1)]; shoes(b, 'boot', '6A4030'); return b
def rf333d():
    b, h, C = who('rf333d', 'M', 'tan', 5, up=32, smile=.5, age=.7, brow='4A4648'); hair(C, 'side', '5A585E', side=8, top=26); shirt(b, 'EADCC0', 'short'); utility(b, 'BC9A66', 26, None); slacks(b, '34502E', belt='7A4A34', buckle=GOLD); watch(b); shoes(b, 'boot', '8A6240'); return b


def yacht(b, legs, hem=520, belt=None, shoe=('8A3E2A', CREAM)): p = shorts(b, legs, hem=hem, shoe=90, belt=belt, ease=(18, 20, 24, 28, 24)); shoes(b, 'loafer', *shoe); return p
def rf334a():
    b, h, C = who('rf334a', 'Wh', 'pale', 0, up=36, belly=False, smile=0.); hair(C, 'curls', '34221E', side=16, top=26, nape=12); earrings(C, r=5); t = polo(b, '2A4A60', tuck=True, trim='A84A34', ccol='A84A34'); p = yacht(b, 'C8A46C', 500); cord(b, t, 'E8D8B0', -10, 120, 1035); return b
def rf334b():
    b, h, C = who('rf334b', 'M', 'tan', 0, up=32, smile=.5); hair(C, 'braid', '5A3424', low=220); t = shirt(b, 'EAE8EE', 'short'); t.pocket(98, 1345, (44, 46)); epaulettes(b, t, '34325A', 'D8803A', 3); yacht(b, '34365E', 540, INK, ('34385A', CREAM)); return b
def rf334c():
    b, h, C = who('rf334c', 'Wo', 'fair', 5, up=36, smile=.5, age=.7, brow='A8946A'); hair(C, 'curls', 'D8CBA0', side=14, top=28, nape=8); earrings(C, r=5); polo(b, 'EADCC4', tuck=True, trim='6A6A34', ccol='6A6A34'); yacht(b, '6A6A34', 480, '6A3A2A', ('B8864E', CREAM)); return b
def rf334d():
    b, h, C = who('rf334d', 'Mt', 'pale', 0, up=30, smile=.6); hair(C, 'curls', '1E1816', side=7, top=22, nape=6); shirt(b, 'EEE6D8', 'short', tuck=False, hem=980); v = Top(b, 'Crew waistcoat', '24482E', hem=930, ease=1.4, inner=13, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.collar('stand'); v.zip(1450, col=SILVER_); yacht(b, '34365E', 480, None, ('7A3E2E', CREAM)); return b


def rf335a():
    b, h, C = who('rf335a', 'Wh', 'tan', 0, up=34, belly=False, smile=.1); hair(C, 'braid', '4E2C22', low=220); earrings(C, r=5); t = suit(b, '9A9298', '2E3A9A', None, open=24, button=GOLD, shoe='2E3458', pattern=tweed('6A646E')); handbag(b, t, '2E3A7A'); return b
def rf335b():
    b, h, C = who('rf335b', 'M', 'dark', 5, up=24, smile=.4, age=.8, brow='6A666A'); hair(C, 'braid', '55525A', low=10); t = suit(b, '46243E', WHITE_, '5A9A6A', trousers='34323E', open=0, square='8AC09A', shoe='6A2A24'); handbag(b, t, '4A2A24'); return b
def rf335c():
    b, h, C = who('rf335c', 'W', 'dark', 0, up=36, smile=0., lipstick='7A2A34'); hair(C, 'updo', '5A2A20'); earrings(C, r=5); wrap_ = lambda c, P, b: (lambda z, f: (lay(c, lin('8A2A3E')*.45, .8*f*ln(P[0]-(z-1080)*.42, 5)*(z > 1080)),))(b.flat(P[2]), 1.*(P[1] > b.centre(P[2]))) and None; t = tee(b, '7E2036', 'vee', 'long', .8, hem=900, gloss=.6, pattern=wrap_); cord(b, t, '7E2036', 74, 190, 1075); slacks(b, '55525E', belt=None); handbag(b, t, '34344A'); shoes(b, 'loafer', '34282E', gloss=.6); return b
def rf335d():
    b, h, C = who('rf335d', 'Mt', 'tan', 5, up=30, smile=.5, age=.4); hair(C, 'curls', '34302F', side=7, top=20, nape=6); t = blazer(b, '3A3E2A', 'E0A070', None, open=46, button='5A4A2E'); slacks(b, 'B0A084', belt='4A2E24', buckle=SILVER_, fit=1.15); handbag(b, t, '4A3024'); shoes(b, 'low', '4A2A24'); return b


def rf336a():
    b, h, C = who('rf336a', 'Wo', 'dark', 5, up=36, smile=0., age=.8, brow='4A4648'); hair(C, 'curls', '55525A', side=12, top=26, nape=8); t = shirt(b, 'CDB184', 'rolled', tuck=False, hem=480, fit=1.2, collar='stand', buttons='8A6A44', flare=30); joggers(b, '4E5068', hem=130); shawl(b, t, '7A1E2E', 'D8A860'); sandals(b, '6A3E2A', None); return b
def shawl(b, t, col, mark):
    """A long patterned wrap round the shoulders with both ends hanging in front."""
    from extras import poncho
    poncho(b, col, 1240, -.1, name='Shawl', over=t); straps(b, t, col, lambda c, u, z: (lay(c, lin(mark), 1.*(np.abs(((z+22) % 44)-22)+np.abs(u) < 14)), lay(c, lin(mark), 1.*(np.abs(((z+50) % 100)-50) < 3))) and None, 40, 760, None, 92, 'Shawl ends', None)
def rf336b():
    b, h, C = who('rf336b', 'M', 'tan', 1, up=34, smile=.2, brow='7A3A22'); hair(C, 'bob', 'A85028', low=48); shirt(b, 'EADFC8', 'short', tuck=False, hem=720, collar='stand', buttons='5A60A0', flare=20, pattern=lambda c, P, b: lay(c, lin('6A70B0'), 1.*(np.abs(P[0]) < 16)*(b.flat(P[2]) > 1210)*(P[1] > b.centre(P[2]))), armband=armbands(b, (.56,), 16, '6A70B0', None)); joggers(b, '8E8890', hem=130); sandals(b, 'A8602E', None); return b
def rf336c():
    b, h, C = who('rf336c', 'W', 'fair', 0, up=34, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=8); inner(b, 'E8D8BC', 'shirt'); coat(b, '1E4A60', 420, 64, None, None, fit=1.1, flare=44, button=None, sleeve='three', pattern=mix(brocade('C87A3A', 96), piping('C8703A', 74, (1480, 420), 9), bands((440,), 16, 'C8703A', None)), armband=armbands(b, (.98,), 18, 'C8703A', None)); joggers(b, '9A3E24', hem=150); shoes(b, 'loafer', '5A3428'); return b
def rf336d():
    b, h, C = who('rf336d', 'Mh', 'tan', 0, up=28, beard='tash', bcol='4A2A20', smile=.4); hair(C, 'crop', '6A3828'); vested(b, '24482E', 'EADCC0', None, 'rolled', buttons='C8762E', legs='D0A86E', hem=930, pattern=bands((940,), 5, 'C8762E', None), fit=1.25, shoe=('low', '5A3626')); return b
