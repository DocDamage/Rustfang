"""Athletic trainers, ticket desks; roadies, sound, lighting and backstage, merchandise, stagehands; scuba divers and anglers."""
from dress import *
from extras import air_tank, bandana, bucket, buttons2, card, ear_defenders, goggles, headlamp, keys, on, sash, straps
from tops import baseball, kepi
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'


def bags(b, p, col=INK, trim='6A6870', size=(40, 26, 40), low=8): [hip_bag(b, p, s*158, col, trim, trim, size, low) for s in (1, -1)]
def rf257a():
    b, h, C = who('rf257a', 'Wt', 'dark', 0, up=26, smile=.1); hair(C, 'fade', '1E1614', top=16); earrings(C, r=5); polo(b, '24606E', tuck=True, pattern=piping('E0805A', 78, (1500, 1385), 3), armband=armbands(b, (.58,), 5, 'E0805A', None)); p = cargos(b, '46424E', belt=INK); bags(b, p, INK, 'E07A5A'); shoes(b, 'sneaker', '2A7A84', CREAM, stripe='E0705A'); return b
def rf257b():
    b, h, C = who('rf257b', 'Mh', 'fair', 5, up=32, smile=.6, age=.8, brow='6A6664'); hair(C, 'curls', '6A686C', side=12, top=16, nape=8); t = polo(b, '6A7038', tuck=True, trim='D8A04A', armband=armbands(b, (.58,), 5, 'D8A04A', None)); p = slacks(b, '463E40', belt=INK, fit=1.2); bags(b, p); sling(b, t, '5A6A34', (64, 30, 60), 1, 960, strap='4A3A34'); watch(b); shoes(b, 'sneaker', '55525A', CREAM); return b
def rf257c():
    b, h, C = who('rf257c', 'W', 'tan', 0, up=36, smile=.1); hair(C, 'curls', '26201F', side=6, top=30, nape=5); earrings(C); polo(b, '244A38', tuck=True, trim='D8903A', pattern=piping('D8903A', 78, (1500, 1385), 3)); p = joggers(b, '46424C'); drawstring_(b, p); bags(b, p, INK, 'E8E4DC'); wrists__(b); shoes(b, 'sneaker', INK, CREAM); return b
def drawstring_(b, p): from extras import drawstring; drawstring(b, p)
def wrists__(b, col='EEE8DC'): watch(b, col, col); watch(b, col, col, left=False)
def rf257d():
    b, h, C = who('rf257d', 'M', 'fair', 0, up=34, smile=.6); hair(C, 'front', '3A2822', top=24, side=12); polo(b, '2A48B0', tuck=True, trim='A8A8B8', pattern=lambda c, P, b: lay(c, lin('A8A8B8'), 1.*(b.flat(P[2]) > 1452))); p = slacks(b, '45434E', belt=INK); bags(b, p, INK, 'E8E4DC', (30, 22, 32)); shoes(b, 'sneaker', '9AA0C0', CREAM, stripe='3A50B0'); return b


def rf258a():
    b, h, C = who('rf258a', 'Wh', 'brown', 5, up=34, belly=True, smile=.1, age=.6, brow='6A5A54'); hair(C, 'curls', '6A5850', side=14, top=22, nape=10); earrings(C); v = vested(b, '3E404E', 'EED8B8', 'bow:B0502E', 'short', buttons='B8623A', legs='2E445A', shoe=('low', '4A3630'), hem=940, pattern=bands((956,), 5, 'C8703A', None)); plate(b, v, 92, 1370, GOLD, (26, 10)); hip_bag(b, b.trousers, -165, '8A3E28', GOLD, '6A2A1A', (38, 28, 48), 30); return b
def rf258b():
    b, h, C = who('rf258b', 'M', 'fair', 0, up=46, smile=.6); hair(C, 'fade', '6A5A50', 1.1, top=4); kepi(C, '2E7A7A', None, 62, None, stripes('D8604A', 34, .5)); v = vested(b, '1E585E', WHITE_, 'bow:E0604A', 'short', buttons=GOLD, legs='3E3A44', hem=950, pattern=mix(piping('E0705A', 60, (1500, 950), 3), bands((966,), 5, 'E0705A', None))); plate(b, v, 94, 1365, GOLD, (24, 9)); return b
def rf258c():
    b, h, C = who('rf258c', 'W', 'fair', 0, up=30, smile=.6, lipstick='A8433E'); hair(C, 'updo', '34261F'); earrings(C); v = vested(b, '1E4230', 'F0E4CC', 'bow:26242A', 'long', buttons=GOLD, legs='3E3A44', hem=950, gloss=.4); plate(b, v, 92, 1370, GOLD, (22, 8)); return b
def rf258d():
    b, h, C = who('rf258d', 'M', 'fair', 1, up=36, smile=.6); hair(C, 'messy', '4A2E26'); v = vested(b, '5A2444', 'B8DCC0', 'bow:34262E', 'short', buttons=GOLD, legs='3E3A44', hem=960); plate(b, v, 94, 1365, GOLD, (24, 9)); hip_bag(b, b.trousers, -150, INK, '6AB09A', '6AB09A', (20, 14, 40), 26); return b


def rf259a():
    b, h, C = who('rf259a', 'Wh', 'brown', 0, up=4, belly=False, smile=.2); hair(C, 'buzz', '34261F', top=1.2, side=1.2, nape=1.2); earrings(C); t = shirt(b, '8A262C', 'short', fit=1.1); t.pocket(98, 1345, (42, 44)); p = cargos(b, '7E6A58', belt='4A3028', buckle=GOLD, pattern=knees('46403E')); coil(b, p, -165, '26242A'); shoes(b, 'boot', '46362E'); return b
def rf259b():
    b, h, C = who('rf259b', 'M', 'brown', 0, up=30, smile=.3); hair(C, 'short curls', '1E1816', top=16, side=5); tee(b, '45444C', tuck=True, glove=('5A4238', 40)); utility(b, '9A3A2A', 40, None); cargos(b, '403E46', cuffed=False, hem=66, belt=INK); shoes(b, 'boot', INK); return b
def rf259c():
    b, h, C = who('rf259c', 'W', 'fair', 0, up=34, smile=0.); hair(C, 'pony', '34241F', low=170); earrings(C, r=6); tee(b, INK, tuck=True); utility(b, '6A2A3A', 30, None); p = cargos(b, '4A4656', belt='5A3A2E', buckle=GOLD); hip_bag(b, p, -155, 'E0B02E', INK, INK, (22, 18, 26), 14); shoes(b, 'boot', '7A4630'); return b
def rf259d():
    b, h, C = who('rf259d', 'Mh', 'fair', 1, up=30, smile=.6, age=.5, brow='8A4426'); hair(C, 'dreads', 'A0522E', low=4); t = shirt(b, '552A46', 'short', buttons=CREAM, pattern=lambda c, P, b: lay(c, lin('B8D0B0'), 1.*(np.abs(b.flat(P[2])-1415+.25*np.abs(P[0])) < 4))); t.pocket(100, 1335, (44, 46)); p = cargos(b, '403A44', belt=INK, buckle=SILVER_, cuffed=False, hem=66); rag(b, p, -130, '9AD0A8', 925); shoes(b, 'boot', INK); return b


def rf260a():
    b, h, C = who('rf260a', 'Wt', 'fair', 0, up=30, smile=0.); hair(C, 'bob', '26201F', low=56); ear_defenders(C, INK, '3A4A9A', 34); tee(b, '2E2C34', tuck=True, fit=1.); p = cargos(b, INK, belt=INK); fanny(b, p); shoes(b, 'sneaker', '2E2C34', '46444C'); return b
def rf260b():
    b, h, C = who('rf260b', 'M', 'brown', 5, up=32, smile=.4, age=.6, brow='6A3424'); hair(C, 'dreads', '7E3A24', low=130); ear_defenders(C, 'C8703A', INK, 34); tee(b, '2E2C34', tuck=True); p = cargos(b, INK, belt=BLACK, buckle=SILVER_, cuffed=False, hem=66); hip_bag(b, p, 158, INK, 'C8703A', 'C8703A', (18, 14, 34), 10); shoes(b, 'boot', BLACK); return b
def rf260c():
    b, h, C = who('rf260c', 'W', 'tan', 0, up=28, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=7); tee(b, '2E2C34', tuck=True); headphones_(b, C); p = cargos(b, INK, belt=BLACK, buckle=SILVER_); hip_bag(b, p, -158, INK, '8A8890', '8A8890', (18, 14, 38), 10); shoes(b, 'boot', BLACK); return b
def headphones_(b, C, col='7A2A24'): from extras import headphones; headphones(b, C, col)
def rf260d():
    b, h, C = who('rf260d', 'M', 'fair', 5, up=34, smile=.8, age=.6, brow='8A4426'); hair(C, 'bob', 'B0542A', low=50); ear_defenders(C, 'E4DED0', '4A5A3E', 34); t = tee(b, '2E2C34', tuck=True); p = cargos(b, INK, cuffed=False, hem=66); harness(b, t, p, '3E5A3A', loops=False, wide=18, thighs=False); radio(b, t, 112, 1420, cord=False); shoes(b, 'boot', BLACK); return b


def rf261a():
    b, h, C = who('rf261a', 'W', 'fair', 1, up=38, smile=-.1, brow='9A7A3E'); hair(C, 'curls', 'C09650', side=24, top=30, nape=26); t = tee(b, '55525C', tuck=True); p = cargos(b, '46424A', pattern=knees('8A7E70')); straps(b, t, '8A2E34'); toolbelt(b, p, '4A3A34', belt=INK); fan(b, p); shoes(b, 'boot', INK); return b
def fan(b, p):
    z = b.real(925); f = b.centre(z)+118; x = -(b.ring(z)[0]*.86)
    for i, c in enumerate(('D83A3A', 'E0802E', 'E0C02E', '4AA05A', '3A78C8', '8A4AA8')): a = -.75+i*.3; b.rope('Gel %d' % i, [(np.array([[x, f+i*1.5, z+10], [x+np.sin(a)*46, f+4+i*1.5, z+10-np.cos(a)*46], [x+np.sin(a)*92, f+6+i*1.5, z+10-np.cos(a)*92]]), np.array([4., 10., 14.]))], c, .5, 0., 'hips', 110, 1., sides=6)
def rf261b():
    b, h, C = who('rf261b', 'Mh', 'dark', 5, up=32, smile=.6, age=.4); hair(C, 'curls', '34262A', side=12, top=20, nape=8); headlamp(C); t = shirt(b, '2E5470', 'short', pattern=lambda c, P, b: lay(c, lin('C8703A'), 1.*(np.abs(b.flat(P[2])-1430) < 4))); t.pocket(100, 1340, (44, 46)); p = cargos(b, '403C46', buckle=SILVER_, cuffed=False, hem=66); toolbelt(b, p, '4A302A', belt='6A4030'); shoes(b, 'boot', '46362E'); return b
def rf261c():
    b, h, C = who('rf261c', 'W', 'tan', 0, up=4, smile=-.1); earrings(C, r=7); t = shirt(b, '34503A', 'short'); p = cargos(b, '46424C'); harness(b, t, p, 'E0CDA4', loops=False, wide=17); bags(b, p, INK, 'E0B02E', (28, 22, 42), 20); shoes(b, 'boot', BLACK); return b
def rf261d():
    b, h, C = who('rf261d', 'Mh', 'tan', 5, up=28, smile=.6, age=.5, brow='5A3426'); hair(C, 'side', '7A4634', top=18, side=5); inner(b, '4A4850', 'crew'); jacket(b, '552444', open=40, under=None, hem=930, sleeve='short', zip=None, fit=1.15, pockets=('chest',), pattern=piping('B8D0B8', 46, (1500, 930), 3), armband=armbands(b, (.6,), 5, 'B8D0B8', None)); p = cargos(b, '463C44', belt=INK, buckle=SILVER_, cuffed=False, hem=66); hip_bag(b, p, -165, '6A4634', 'E0B02E', 'E0B02E', (28, 22, 40), 24); rag(b, p, -112, '3E5A48', 900); shoes(b, 'boot', INK); return b


def headset(C, col=INK): ear_defenders(C, col, col, 30)
def rf262a():
    b, h, C = who('rf262a', 'W', 'brown', 0, up=36, smile=0.); hair(C, 'curls', '1E1816', side=16, top=26, nape=10); headset(C, '3E4A6A'); inner(b, '55525E', 'crew'); t = jacket(b, '2E2A2E', open=36, under=None, hem=890, fit=1.1, sleeve='rolled', zip=None, pockets=('hip', 'chest'), pattern=lambda c, P, b: lay(c, lin('3A5A8A'), 1.*(np.abs(b.flat(P[2])-1462) < 9))); plate(b, t, 100, 1385, '4A7AB8', (20, 26), metal=0.); p = cargos(b, INK, belt=BLACK, buckle=SILVER_); shoes(b, 'boot', INK); return b
def rf262b():
    b, h, C = who('rf262b', 'Mt', 'tan', 0, up=5, smile=.3); hair(C, 'buzz', '26201F', top=1.2, side=1.2, nape=1.2); headset(C); inner(b, '2A282E', 'crew'); t = jacket(b, '4E4A54', open=44, under=None, hem=900, fit=1.1, sleeve='short', zip=None, pockets=('hip', 'chest')); card(b, t, 6, 1240, ribbon='3A6A4A', col='3A6A4A'); cargos(b, '2E2C34', cuffed=False, hem=66); shoes(b, 'boot', INK); return b
def rf262c():
    b, h, C = who('rf262c', 'W', 'tan', 1, up=36, smile=0.); hair(C, 'curls', '2E2220', side=14, top=26, nape=10); headset(C, 'C8922E'); inner(b, '4E4A52', 'crew'); jacket(b, '2E2A2E', open=34, under=None, hem=930, fit=1.1, sleeve='rolled', zip=None, pockets=('hip', 'chest'), lining='C8922E'); p = cargos(b, INK, belt=BLACK, buckle=SILVER_); rag(b, p, 128, 'E0B02E', 925); hip_bag(b, p, -158, INK, 'E0B02E', 'E0B02E', (22, 18, 42), 16); watch(b); shoes(b, 'boot', BLACK); return b
def rf262d():
    b, h, C = who('rf262d', 'Mh', 'fair', 5, up=26, smile=.8, age=.8, brow='6A6664'); hair(C, 'braid', '6A686E', low=20); headset(C); inner(b, INK, 'shirt', 'shirt'); jacket(b, '2E2A2E', open=40, under=None, hem=800, fit=1.2, sleeve='rolled', zip=None, pockets=('hip', 'chest'), pattern=mix(piping('B0543A', 48, (1500, 800), 3), bands((812,), 4, 'B0543A', None))); slacks(b, '2E2C34', belt=INK, buckle=SILVER_, fit=1.2); shoes(b, 'boot', BLACK); return b


def rf263a():
    b, h, C = who('rf263a', 'Wh', 'tan', 0, up=34, belly=True, smile=.4); hair(C, 'pixie', '3A2822', top=30, side=5); earrings(C); t = tee(b, '4E4A58', fit=1.2, hem=960, pattern=chest_mark('E0A02E', 'round', 30, 1330, 46)); sash(b, t, 'D8982A', ('C8442E', '3A8A7A', '7A3A6A', '3A6AB0', 'E07A2E', '4A8A3E', 'B83A5A', '3A5A9A')); p = jeans(b, '4E4A5E', 'loose', roll=30, hem=100); fanny(b, p, '5A3428'); shoes(b, 'boot', '7A4630'); return b
def rf263b():
    b, h, C = who('rf263b', 'M', 'dark', 1, up=26, smile=.7); hair(C, 'curls', '1E1816', 1.1, side=8, top=8, nape=10); baseball(C, 'A8322E', 'E8D0A0'); tee(b, '403E46', fit=1., pattern=mix(chest_mark('F0E4CC', 'round', 0, 1310, 46), chest_mark('C8402E', 'round', 0, 1322, 30))); p = cargos(b, 'D0A050', cuffed=False, hem=66); fanny(b, p, '9A2E2A'); shoes(b, 'low', INK, CREAM); return b
def rf263c():
    b, h, C = who('rf263c', 'Wo', 'pale', 5, up=4, smile=.6, age=.6, brow='8A7A6A'); earrings(C); tee(b, '7A2436', fit=.8, tuck=True, pattern=chest_mark('E0C0A0', 'round', 0, 1300, 48)); p = jeans(b, '55586E', belt='6A4030'); fanny(b, p, '6A4430'); [hip_bag(b, p, -170, c, c, c, (24, 24, 7), 34+i*16) for i, c in enumerate(('E0C02E', 'D84A8A', '3AA0A0'))]; shoes(b, 'boot', '8A7A60'); return b
def rf263d():
    b, h, C = who('rf263d', 'M', 'tan', 0, up=28, smile=.4); hair(C, 'fade', '4A2C22', top=18); inner(b, '403A40', 'crew', pattern=mix(chest_mark('D8602E', 'round', 0, 1340, 20), vm('E0A05A', 1290))); jacket(b, '2E5038', open=52, under=None, hem=1000, sleeve='short', zip=None, pockets=('chest',), pattern=lambda c, P, b: lay(c, lin('E0A05A'), 1.*(np.abs(b.flat(P[2])-1440+20*np.abs(((P[0]/38) % 2)-1)) < 8))); p = slacks(b, '463E42', belt='6A4030'); fanny(b, p, '9A5A34'); shoes(b, 'boot', '7A4A2E'); return b
vm = lambda col, z: (lambda c, P, b: lay(c, lin(col), 1.*(np.abs(b.flat(P[2])-z+.7*np.abs(np.abs(P[0])-22)) < 7)*(np.abs(P[0]) < 58)))


def crew(b, legs=INK, col='2E2C34', cuffed=True, buckle=SILVER_, belt=BLACK, **k): tee(b, col, tuck=True, fit=.9); return cargos(b, legs, belt=belt, buckle=buckle, cuffed=cuffed, **({} if cuffed else {'hem': 66}), **k)
def rf264a():
    b, h, C = who('rf264a', 'Wh', 'fair', 1, up=36, belly=False, smile=0., brow='A8803E'); hair(C, 'wavy', 'D8BC82', low=40); p = crew(b); bags(b, p, '2E3448', 'C8703A', (60, 28, 50), 26); fanny(b, p, '2E3448', 0); shoes(b, 'boot', INK); return b
def rf264b():
    b, h, C = who('rf264b', 'Mo', 'brown', 5, up=28, smile=.4, age=1., brow='6A3A28'); hair(C, 'curls', '7A3E2A', side=5, top=18, nape=5); glasses(C, '6A4A34', 'round'); p = crew(b, cuffed=False, belt='6A4030'); coil(b, p, -165, '6AB0E0') if 0 else keys(b, p, -120, '6AB0E0'); hip_bag(b, p, 158, '7A4A34', '5A3424', '5A3424', (28, 20, 34), 14); shoes(b, 'boot', INK); return b
def rf264c():
    b, h, C = who('rf264c', 'Wt', 'fair', 0, up=38, smile=.3, lipstick='A8433E'); hair(C, 'curls', '3A2622', side=22, top=26, nape=20); earrings(C); p = crew(b); [rag(b, p, s*118, 'A8482E', 900) for s in (1,)]; keys(b, p, -112); shoes(b, 'boot', BLACK); return b
def rf264d():
    b, h, C = who('rf264d', 'Mt', 'tan', 1, up=32, smile=.6, brow='A8803E'); hair(C, 'curls', 'C8A060', side=5, top=22, nape=5); p = crew(b, col='3E3C46'); kneepads(b, p, '8A8078', INK); shoes(b, 'boot', BLACK); return b


def wetsuit(b, col, side, tank_=None, bcd=INK, sleeve=None, boot=INK, neckc=None):
    """A thick suit with coloured sides, a buoyancy jacket and air."""
    t = Top(b, 'Wetsuit', col, hem=1026, ease=.45, neck='shirt', sleeve='long', arm=.45, fold=.35, gloss=.35, pattern=side_panels(side, 74, 130), armband=lambda c, h, a: lay(c, lin(side), 1.*(np.abs(np.abs(a)-8) < 18)*(h < 330))); b.neck(); t.make(); t.collar('stand', neckc or col, size=.8); b.nobelt = True; p = pants(b, col, (7, 8, 10, 11, 8), gloss=.35, fold=.35, hem=150, boots=0., ankles=False, pattern=mix(sidestripe(side, 24), knees('2A282E'))); shoes(b, 'ankle', boot, tall=210)
    v = Top(b, 'Buoyancy vest', bcd, hem=1130, ease=.9, inner=11, neck='deep', sleeve=None, open=70, tuck=False); v.make(arms=False); harness(b, v, p, bcd, loops=False, wide=17, thighs=False, high=1300); tank_ is not None and air_tank(b, v, side=None if tank_ == 'back' else 1); return t, p
def rf265a():
    b, h, C = who('rf265a', 'W', 'tan', 1, up=36, smile=0., brow='9A7A3E'); hair(C, 'curls', 'C09448', side=16, top=26, nape=14); earrings(C, r=6); wetsuit(b, '34323A', 'D8982A', 'back'); return b
def rf265b():
    b, h, C = who('rf265b', 'M', 'brown', 5, up=24, smile=.5, age=.7, brow='5A565A'); hair(C, 'bun', '5A585E', top=5, side=4); goggles(C, True, 'A8D0E8', INK, INK, 8); wetsuit(b, '3A3440', '6A9AE0'); watch(b); return b
def rf265c():
    b, h, C = who('rf265c', 'W', 'tan', 0, up=28, smile=0.); hair(C, 'updo', '1E1816'); earrings(C, r=7); wetsuit(b, '342E38', '7A2A44', 'side'); return b
def rf265d():
    b, h, C = who('rf265d', 'Mh', 'fair', 0, up=34, smile=.7); hair(C, 'curls', '1E1816', side=10, top=24, nape=8); wetsuit(b, '1E4A64', '34323A', 'back', boot=BLACK); return b


def rf266a():
    b, h, C = who('rf266a', 'W', 'brown', 0, up=30, smile=.2); hair(C, 'curls', '1E1816', 1.1, side=10, top=6, nape=12); bucket(C, 'D0A030', 'A87A1E'); earrings(C, r=6); tee(b, 'D89A2A', tuck=True); utility(b, '6A6048', 34, None); slacks(b, '5E4A4E', belt=None, fit=1.4, hem=130, roll=26).cargo(); shoes(b, 'boot', '6A4A34'); return b
def rf266b():
    b, h, C = who('rf266b', 'Mt', 'tan', 0, up=26, smile=.3); hair(C, 'pony', '26201F', low=60); shirt(b, '1E98A0', 'short'); utility(b, '3A3842', 40, None); slacks(b, '6A6E56', belt=INK, fit=1.3, hem='wellie', pattern=knees('4A4A44')); wellies(b, INK); return b
def wellies(b, col): shoes(b, 'wellie', col)
def rf266c():
    b, h, C = who('rf266c', 'Wh', 'fair', 5, up=34, belly=True, smile=.9, age=.6, brow='4A4648'); hair(C, 'bob', '4A464C', low=36); shirt(b, '7A2A38', 'rolled', tuck=False, hem=890, fit=1.2); utility(b, '9A8454', 10, None); slacks(b, '4E5066', belt=None, fit=1.4, hem='wellie'); wellies(b, '4A5444'); return b
def rf266d():
    b, h, C = who('rf266d', 'M', 'fair', 1, up=34, smile=.7); hair(C, 'curls', '34241F', 1.1, side=8, top=8, nape=8); bucket(C, 'E0D0AC', 'C8B48A'); hoodie(b, 'E4D6B8', zip=True); utility(b, '34563A', 14, None); cargos(b, 'B09464', cuffed=True, hem=210); shoes(b, 'boot', INK, tall=230); return b
