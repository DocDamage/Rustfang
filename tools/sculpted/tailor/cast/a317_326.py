"""Buffet staff, sportsbook clerks, limousine dispatch, conventions, Tokyo: commuters, shrine, sushi, Harajuku, arcade, delivery."""
from dress import *
from extras import bow_band, buttons2, card, cord, delivery_box, ear_defenders, kerchief, keys, on, poncho, sandals, sash, straps, tote, wide_sleeves
from tops import band, beanie, helmet, peaked
from prints import argyle, chess, rips, mends
from cast.a073_081 import chefcoat
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a247_256 import mix2, vchev
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def buffet(b, col, trim, legs, ap, low, tie, buttons=None, glove=None, edging=None, shoe=BLACK):
    t = chefcoat(b, col, 'short', trim, buttons or trim, hem=1026, glove=glove, armband=armbands(b, (.58,), 7, trim, None)); slacks(b, legs, belt=None, fit=1.15); half_apron(b, ap, low, top=b.belt+30, pattern=bands((low+9,), 5, edging, None) if edging else None); bow_back(b, t, tie); shoes(b, 'low', shoe); return t
def rf317a():
    b, h, C = who('rf317a', 'Wt', 'tan', 0, up=30, smile=0.); hair(C, 'bob', '26201F', 1.05, low=20); surgeon_cap(C, 'EEE8E2', '1E6A6E'); t = buffet(b, 'EEE8E2', '1E7A80', '1E4E50', 'EEE8E2', 690, 'EEE8E2', 'C8C4C0', edging='1E7A80'); kerchief(b, t, 'D8604E'); return b
def rf317b():
    b, h, C = who('rf317b', 'Mh', 'dark', 5, up=28, smile=.4, age=.8, brow='6A6668'); hair(C, 'curls', '7A777A', side=6, top=18, nape=5); t = buffet(b, 'EEE8E2', 'EEE8E2', 'E8E2DE', 'EEE8E2', 480, '4A3630', '3A3438', edging='4A3630', shoe='5A3A2E'); kerchief(b, t, '6A9AD8'); return b
def rf317c():
    b, h, C = who('rf317c', 'W', 'fair', 0, up=34, smile=0.); hair(C, 'pixie', '5A3826', top=32, side=10); earrings(C, r=4); buffet(b, 'EEE8E2', 'D8A02E', '45424C', 'EEE8E2', 700, 'EEE8E2', GOLD, glove='F0ECE8'); return b
def rf317d():
    b, h, C = who('rf317d', 'M', 'tan', 1, up=26, smile=.7, brow='A8803E'); hair(C, 'curls', 'D0A85A', 1.05, side=14, top=8, nape=10); beanie(C, 'EEE8E0', high=12, cuff=False); buffet(b, 'EEE8E2', '24482E', 'E8E2DC', 'EAD8A8', 560, '24482E', GOLD, edging=GOLD); return b


def rf318a():
    b, h, C = who('rf318a', 'Wo', 'dark', 5, up=36, smile=.7, age=.7, brow='4A4648'); hair(C, 'curls', '55525A', side=18, top=24, nape=14); earrings(C, r=6); v = vested(b, '7E1E30', 'EADCC0', 'bow:34364A', 'short', legs='4E4A58', hem=960); plate(b, v, 104, 1360, GOLD, (22, 9)); hip_bag(b, on(b, v), -165, '5A3228', CREAM, CREAM, (32, 24, 48), 26); return b
def rf318b():
    b, h, C = who('rf318b', 'Mh', 'tan', 0, up=28, smile=.4); hair(C, 'braid', '5A3A28', low=200); ear_defenders(C, INK, INK, 28); v = vested(b, '5E5C66', 'EADCC4', 'D8A02E', 'short', legs='403A44', hem=950, buttons=INK); plate(b, v, 104, 1360, GOLD, (22, 9)); return b
def rf318c():
    b, h, C = who('rf318c', 'Wh', 'tan', 0, up=4, belly=True, smile=.5, lipstick='A0443A'); earrings(C, r=7); v = vested(b, '1E4850', 'EADFC8', None, 'short', legs='403C44', hem=940, pattern=bands((950,), 6, 'D8705A', None)); kerchief(b, v, 'D8685A'); plate(b, v, 104, 1360, GOLD, (22, 9)); return b
def rf318d():
    b, h, C = who('rf318d', 'M', 'brown', 0, up=30, smile=.5); hair(C, 'short curls', '1E1614', top=20, side=6); v = vested(b, '1E4456', 'EADCC4', '9A2A28', 'rolled', legs='3E3A40', hem=960); plate(b, v, 104, 1360, GOLD, (22, 9)); return b


def rf319a():
    b, h, C = who('rf319a', 'W', 'fair', 0, up=34, smile=0.); hair(C, 'pixie', '6A2E20', 1.1, top=6, side=8); peaked(C, '34323A', strip='D8A02E'); earrings(C, r=4); t = suit(b, '3E3A44', WHITE_, 'D8902E', open=0, button=GOLD, shoe=BLACK, armband=armbands(b, (1.85,), 5, 'D8A02E', None)); radio(b, t, 120, 1400); return b
def rf319b():
    b, h, C = who('rf319b', 'M', 'dark', 5, up=20, smile=.4, age=.8, brow='6A666A'); hair(C, 'braid', '6A676C', low=10); t = blazer(b, '34385E', WHITE_, 'D8702E', open=0, square=WHITE_, armband=lambda c, h_, a: lay(c, lin('EEE8DC'), 1.*(h_ > b.run[4]-30)*(h_ < b.run[4]+50))); p = slacks(b, '34385E', belt=None); hip_bag(b, on(b, t), -160, INK, INK, INK, (16, 14, 44), 0); shoes(b, 'low', BLACK, gloss=.7); return b
def rf319c():
    b, h, C = who('rf319c', 'Wh', 'pale', 1, up=34, belly=True, smile=0., brow='5A2A22'); hair(C, 'updo', '6A2420'); earrings(C, SILVER_, 6); t = blazer(b, '45434F', 'B8B4BC', None, open=0, button=INK); sash(b, t, 'C8CAD4', side=-1, half=34); slacks(b, '45434F', belt=None, fit=1.2); shoes(b, 'loafer', '26242C', gloss=.6); return b
def rf319d():
    b, h, C = who('rf319d', 'M', 'fair', 1, up=30, smile=.5, brow='A8803E'); hair(C, 'side', 'D0A850', side=8, top=26); t = blazer(b, '5A1E3A', 'D8C8D0', '26242C', open=0, square=WHITE_); slacks(b, '5A1E3A', belt=None); hip_bag(b, on(b, t), -160, INK, INK, INK, (16, 14, 44), 0); shoes(b, 'low', BLACK, gloss=.7); return b


def rf320a():
    b, h, C = who('rf320a', 'Wo', 'tan', 5, up=36, smile=.6, age=.5, brow='8A7458'); hair(C, 'curls', 'A88A64', side=20, top=26, nape=16); earrings(C, r=5); t = blazer(b, '6A2444', '8A9068', None, open=44, button=INK, collar=None); card(b, t, 6, 1240, ribbon='A8A0B0'); slacks(b, '45404A', belt=INK, buckle=GOLD, fit=1.1); tote(b, t, '8A9464', -1, (130, 60, 150), 760, strap='6A2444'); shoes(b, 'low', '5A4034'); return b
def rf320b():
    b, h, C = who('rf320b', 'M', 'tan', 0, up=30, smile=.4); hair(C, 'side', '26201F', side=8, top=24); t = polo(b, '2A3AA8', tuck=True); card(b, t, 6, 1240, ribbon='8A8898'); backpack(b, t, '5E5C68', (112, 60, 160), 1270); slacks(b, '45414C', belt=INK, buckle=SILVER_, fit=1.1); shoes(b, 'sneaker', 'C8C8D0', CREAM, stripe='3A4AB0'); return b
def rf320c():
    b, h, C = who('rf320c', 'Wh', 'dark', 0, up=30, belly=False, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=4); t = shirt(b, '7AA0E0', 'short'); card(b, t, 6, 1220, ribbon='7A3A34'); slacks(b, '5A342A', belt=INK, buckle=SILVER_, fit=1.25); shoes(b, 'low', INK); return b
def rf320d():
    b, h, C = who('rf320d', 'Mt', 'pale', 0, up=32, smile=.6, brow='6A4430'); hair(C, 'braid', '8A5A3A', low=220); t = polo(b, '403E48', tuck=True, armband=armbands(b, (.58,), 5, '2A9A98', None)); card(b, t, 6, 1220, ribbon='2AA8A0'); p = slacks(b, 'B8904E', belt='4A3228', buckle=SILVER_, fit=1.15); hip_bag(b, p, -160, INK, '2A9A98', '2A9A98', (34, 24, 50), 20); shoes(b, 'low', INK); return b


def rf321a():
    b, h, C = who('rf321a', 'W', 'brown', 0, up=36, smile=0., lipstick='7A2E34'); hair(C, 'curls', '34201C', side=16, top=26, nape=12); earrings(C, r=7); inner(b, '7A1E30', 'shirt', 'shirt'); t = coat(b, 'B8987A', 600, 0, None, 'lapel', fit=1.2, flare=40, button=None, armband=armbands(b, (1.7,), 8, '8A6A50', None)); buttons2(t, [1240, 1160, 980], 54, '4A3630', 9); belt_over(b, t, 'A88868', '5A4030', 1065); slacks(b, '463C42', belt=None); shoes(b, 'loafer', '6A1A24', gloss=.7); return b
def rf321b():
    b, h, C = who('rf321b', 'M', 'fair', 5, up=30, smile=.5, age=.7, brow='8A7A64'); hair(C, 'curls', 'A89474', side=8, top=20, nape=6); suit(b, '2E3A42', WHITE_, '6A2A24', open=0, square=WHITE_, shoe=BLACK); return b
def rf321c():
    b, h, C = who('rf321c', 'W', 'fair', 0, up=34, smile=.1, lipstick='A8534E'); hair(C, 'wavy', '3A2422', low=150); earrings(C, r=5); inner(b, 'EEE6D4', 'shirt', 'shirt'); t = jacket(b, '3E3C5A', open=30, under=None, collar='lapel', hem=1050, fit=.9, zip=None, button=GOLD, pockets='', cuff='coat'); kerchief(b, t, 'D8602E', size=.8); slacks(b, '3E3C5A', belt='7A4A34', buckle=GOLD, hem=130); shoes(b, 'loafer', '34282E', gloss=.6); return b
def rf321d():
    b, h, C = who('rf321d', 'M', 'tan', 0, up=28, smile=.6); hair(C, 'short curls', '26201F', top=18, side=6); t = shirt(b, '7AA8E8', 'short'); necktie(b, t, '5A2A24'); t.pocket(100, 1345, (44, 46)); slacks(b, '4A3630', belt='6A3428', buckle=GOLD, fit=1.1); shoes(b, 'low', '5A3428'); return b


def kimono(b, col, neck, trim=None, wide=True, sleeve='three'):
    """A crossed front, its collar band laid one side over the other, with wide or plain sleeves."""
    def cross(c, P, b):
        z = b.flat(P[2]); e = P[0]*(1.)-(z-1120)*.30; front = P[1] > b.centre(P[2]); lay(c, lin(neck), 1.*front*(np.abs(e) < 13)*(z > 1085)*(z < 1490)); lay(c, lin(col)*.5, .5*front*ramp(np.abs(np.abs(e)-14), 3, .5)*(z > 1085))
    t = tee(b, col, 'vee', sleeve, 1.05, tuck=True, trim=neck, pattern=cross); wide and wide_sleeves(b, col, trim); return t
def hakama(b, t, col, hem=150, tie=None):
    """The pleated skirt-trousers, their band tied in front in a flat bow."""
    skirt(b, col, hem, 66, pattern=pleats(18, .6), fold=.7); belt_over(b, t, tie or col, tie or col, 1080, 20); f = float(t.onto([0.], [1080.], t.plain)[0]); z = b.real(1080); L = []
    for s in (1, -1): L += [(spline(np.array([(0, f+12, z), (s*44, f+16, z+20), (s*74, f+10, z+2), (s*44, f+14, z-14), (0, f+12, z)], float), 20), 6.), (np.array([[s*4, f+12, z-6], [s*18, f+16, z-60], [s*26, f+22, z-128]]), np.array([6., 9., 10.]))]
    b.rope('Front bow', L, tie or col, .15, 0., 'hips', 700, 1., sides=8)
def tabi(b): sandals(b, 'C8A070', 'F0ECE8')
def rf322a():
    b, h, C = who('rf322a', 'Wt', 'fair', 1, up=34, smile=0., brow='8A6A44'); hair(C, 'wavy', 'B8946A', low=60); t = kimono(b, 'EEE8EA', '5A6A80'); hakama(b, t, 'C8301E'); straps(b, t, 'E0D0A8', lambda c, u, z: lay(c, lin('5A9A84'), 1.*(np.abs(u) > 26)), 32, 700, None, 88, 'Vest panels', None); tabi(b); return b
def rf322b():
    b, h, C = who('rf322b', 'M', 'fair', 5, up=26, smile=.4, age=.6, brow='4A4648'); hair(C, 'crop', '5A565A'); t = kimono(b, 'EEE8EA', '4A5668', '2A8A98'); hakama(b, t, 'A8A6B0', 200); cord(b, t, '1E98A8', 50, 170, 1290); tabi(b); return b
def rf322c():
    b, h, C = who('rf322c', 'Wh', 'tan', 0, up=30, belly=False, smile=.3); hair(C, 'bun', '4A2A22'); t = kimono(b, 'EEE8EA', '55586A'); hakama(b, t, 'C02A1E'); tabi(b); return b
def rf322d():
    b, h, C = who('rf322d', 'M', 'tan', 0, up=100, smile=.4); hair(C, 'curls', '26201F', 1.05, side=8, top=5, nape=6); court_hat(C); t = kimono(b, 'E8DCBC', 'D8C89A', 'C8AE72'); hakama(b, t, '55602E', 200); half_apron(b, 'E8DCBC', 640, bands((652,), 6, 'C8A860', None)); tabi(b); return b
def court_hat(C):
    """A tall, soft, rounded black hat worn at the shrine."""
    from tops import crown
    crown(C, 14, lambda ph: 1.0+0*ph, 74, 'Court hat', '26242A', .5)


def itamae(b, t, col, low, tie): half_apron(b, col, low, top=b.belt+30); belt_over(b, t, tie, tie, 1070, 16); bow_back(b, t, tie)
def rf323a():
    b, h, C = who('rf323a', 'Wt', 'brown', 0, up=28, smile=0.); hair(C, 'braid', '34201C', low=220); band(C, .95, '1E6A80', 15, 7); t = kimono(b, 'E4DAD0', '5A5A78', wide=False, sleeve='short'); slacks(b, '3E3A48', belt=None, fit=1.2); itamae(b, t, '34365E', 450, '1E6A80'); shoes(b, 'low', BLACK); return b
def rf323b():
    b, h, C = who('rf323b', 'M', 'fair', 0, up=26, smile=.7); hair(C, 'curls', '26201F', 1.05, side=10, top=6, nape=9); beanie(C, 'E8DEC8', high=12, cuff=False); t = kimono(b, 'EADFC8', '24482E', wide=False, sleeve='short'); slacks(b, '3E3A44', belt=None); itamae(b, t, '24482E', 620, '24482E'); shoes(b, 'low', BLACK); return b
def rf323c():
    b, h, C = who('rf323c', 'Wo', 'fair', 5, up=26, smile=-.1, age=1., brow='5A565A'); hair(C, 'bun', '5A575E'); t = tee(b, 'C8BEBC', 'vee', 'short', 1.1, tuck=True); p = slacks(b, '3E3A4C', belt=None, fit=1.2); apron(b, t, '34345E', 480, p=p); belt_over(b, t, '7A1E38', '7A1E38', 1070, 11); bow_back(b, t, '7A1E38'); shoes(b, 'low', BLACK); return b
def rf323d():
    b, h, C = who('rf323d', 'Mh', 'dark', 0, up=30, smile=.5); hair(C, 'short curls', '1E1614', top=18, side=6); band(C, .95, 'EEE8E2', 11, 7); t = kimono(b, 'EEE6E0', '2A4A70', wide=False, sleeve='short'); slacks(b, '3A363E', belt=None, fit=1.2); itamae(b, t, '1E4668', 540, '1E4668'); shoes(b, 'low', BLACK); return b


def rf324a():
    b, h, C = who('rf324a', 'Wt', 'fair', 1, up=36, smile=0., brow='A8803E', lipstick='B85A5A'); hair(C, 'curls', 'E0C070', side=20, top=28, nape=18); earrings(C, r=6); inner(b, '8AC8A8', 'crew', hem=1020); t = jacket(b, '8E2426', open=50, under=None, collar='stand', hem=1000, fit=1.5, pattern=bands((1240,), 38, 'E0C898', None), armband=armbands(b, (.75,), 36, 'E0C898', None)); skirt(b, '46424E', 600, 60, pattern=mix(checks('26242C', 40, .5), pleats(20, .3)), shoe=90); socks(b, 'B08AC0', 330, 90, rings=('9A74AC', '9A74AC', '9A74AC')); shoes(b, 'sneaker', 'C8453E', CREAM, stripe=CREAM); return b
def rf324b():
    b, h, C = who('rf324b', 'Mh', 'fair', 0, up=32, smile=.6); hair(C, 'curls', '1E1816', side=9, top=28, nape=7); knit(b, '6E7030', 'crew', fit=1.6, hem=900, trim='C8662E', pattern=stripes('34303A', 116, .5, False), armband=lambda c, h_, a: lay(c, lin('34303A'), 1.*(np.sin(h_*.054) > 0))); p = shorts(b, '3A363E', hem=400, shoe=110, ease=(28, 32, 38, 46, 44)); socks(b, 'B8622E', 190); shoes(b, 'boot', BLACK, tall=170); return b
def rf324c():
    b, h, C = who('rf324c', 'W', 'dark', 0, up=36, smile=0., lipstick='6E2A34'); hair(C, 'updo', '26201F'); bow_band(C, '8AC8A8'); earrings(C, SILVER_, 6); t = dress(b, '55204A', 560, 'crew', 'long', .7, 110, paint=tights('3A3440'), collar='stand', shoe=60, pattern=bands((574, 600), 10, '26202A', None)); t.buttons([1380, 1300, 1220, 1140, 1060], 'C8C4D0', r=7); necktie(b, t, 'bow:8AD0B0'); shoes(b, 'boot', BLACK, tall=260); return b
def rf324d():
    b, h, C = who('rf324d', 'M', 'dark', 5, up=4, smile=.5, age=.9, brow='6A6668'); earrings(C, r=4); inner(b, 'D8921E', 'crew', hem=960); t = jacket(b, '3A3668', open=46, under=None, collar='stand', hem=1000, fit=1.3, sleeve='short', zip=None, pockets='chest'); p = cargos(b, '3A3840'); harness(b, t, p, INK, loops=False, thighs=False); watch(b, GOLD); shoes(b, 'sneaker', 'C8862A', CREAM, stripe='3A3668'); return b


def rf325a():
    b, h, C = who('rf325a', 'Wh', 'dark', 5, up=36, belly=True, smile=.7, age=.5, brow='3A3436'); hair(C, 'curls', '3E393E', side=16, top=26, nape=12); earrings(C, r=6); t = shirt(b, 'D8942A', 'short', armband=armbands(b, (.6,), 6, '34385E', None)); p = slacks(b, '34385E', belt=None, fit=1.4); tie_apron(b, t, p, '34406E', 640, '34406E', edging='D8A02E'); keys(b, p, -120); shoes(b, 'sneaker', '4A4E78', CREAM); return b
def rf325b():
    b, h, C = who('rf325b', 'Mh', 'pale', 0, up=30, smile=.6); hair(C, 'curls', '34241F', side=7, top=20, nape=6); t = polo(b, '6A1A2E', tuck=True, trim='C8B0A8', pattern=lambda c, P, b: (lambda z: lay(c, lin('E0D0C8'), 1.*(np.abs(z-1290) < 22)*(np.sign(z-1290)*np.sin(P[0]*.14) > 0)))(b.flat(P[2])), armband=lambda c, h_, a: lay(c, lin('E0D0C8'), 1.*(np.abs(h_-b.run[3]*.5) < 22)*(np.sign(h_-b.run[3]*.5)*np.sin(np.radians(a)*6) > 0))); slacks(b, '403A42', belt=INK, buckle=SILVER_, fit=1.2); shoes(b, 'sneaker', '5A5058', CREAM); return b
def rf325c():
    b, h, C = who('rf325c', 'W', 'fair', 1, up=34, smile=.4, brow='6A3422'); hair(C, 'bob', '9A4A28', low=30); inner(b, '6A98D8', 'shirt', 'shirt'); jacket(b, '4A3026', open=0, under=None, collar='shirt', ccol='6A98D8', hem=960, fit=1.2, zip=SILVER_, armband=sleeves('6A98D8'), pattern=bands((975,), 6, CREAM, None)); slacks(b, '55382E', belt=None, fit=1.1); shoes(b, 'sneaker', '7AA0D8', CREAM, stripe=CREAM); return b
def rf325d():
    b, h, C = who('rf325d', 'M', 'dark', 0, up=28, smile=.4); hair(C, 'fade', '1E1614', top=14); t = polo(b, '34343E', tuck=True, pattern=yoke('1E98A8', 1430), armband=armbands(b, (.6,), 7, '1E98A8', None)); p = slacks(b, '3E3C46', belt=INK, buckle=SILVER_); hip_bag(b, p, -160, '34343E', '1E98A8', '1E98A8', (32, 22, 38), 20); keys(b, p, 110, SILVER_); shoes(b, 'sneaker', INK, '1E98A8', stripe='1E98A8'); return b


def courier(b, t, box): backpack(b, t, box, (125, 80, 160), 1260, strap=INK)
def rf326a():
    b, h, C = who('rf326a', 'Wo', 'brown', 5, up=30, smile=.7, age=.8, brow='6A666A'); hair(C, 'bun', '6A676C', 1.05); helmet(C, '1E8088', 'bike', 'D8705A'); t = jacket(b, '1E6E72', open=0, under=None, collar='stand', hem=940, glove=INK, armband=mix2(armbands(b, (.3,), 40, 'E0705A', None), armbands(b, (1.8,), 5, 'E0705A', None))); courier(b, t, '1E7078'); cargos(b, '4E4C58'); shoes(b, 'sneaker', '7A7078', CREAM, stripe='E0805A'); return b
def rf326b():
    b, h, C = who('rf326b', 'Mh', 'tan', 1, up=30, smile=.7, brow='7A2E20'); hair(C, 'bob', '9A3A24', 1.05, low=30); helmet(C, '9A2E30', 'skate', 'E0D0B0'); t = jacket(b, '3E3E4E', open=0, under=None, collar='stand', hem=960, glove='34303A'); poncho(b, '9A3034', 1130, .2, pattern=lambda c, P, b, e: lay(c, lin('D8B070'), 1.*(e < 9)), name='Rain cape', over=t); cargos(b, '45444E', cuffed=False, hem=66); shoes(b, 'boot', '8A5A34'); return b
def rf326c():
    b, h, C = who('rf326c', 'Wt', 'tan', 0, up=30, smile=0.); hair(C, 'braid', '4A2A20', 1.05, low=220); helmet(C, '34323C', 'skate', '4A90D8'); t = jacket(b, '3A80C0', open=0, under=None, collar='stand', hem=940, glove=INK, pattern=lambda c, P, b: lay(c, lin('46343A'), 1.*(np.abs(P[0]) < 88)*(b.flat(P[2]) > 1080)*(P[1] > b.centre(P[2])))); courier(b, t, '4A3234'); cargos(b, '55382E'); shoes(b, 'boot', '5A3A30'); return b
def rf326d():
    b, h, C = who('rf326d', 'M', 'dark', 0, up=30, smile=.8); hair(C, 'curls', '26201F', 1.05, side=8, top=6, nape=9); helmet(C, '24482E', 'bike', 'E8DCC0'); t = jacket(b, '24422E', open=0, under=None, collar='stand', hem=940, sleeve='short', pattern=lambda c, P, b: lay(c, lin('E4D8B8'), 1.*(b.flat(P[2]) < 1230)), armband=armbands(b, (.3,), 12, 'E4D8B8', None)); courier(b, t, '24482E'); cargos(b, '3E3E46'); watch(b, INK, left=False); shoes(b, 'sneaker', '34503A', CREAM, stripe='E4D8B8'); return b
