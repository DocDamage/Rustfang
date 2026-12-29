"""People who use walkers and white canes, expectant parents, executives and bank staff; factory, warehouse, plumbing, electrical, ventilation."""
from dress import *
from extras import buttons2, card, ear_defenders, kerchief, keys, respirator, scarf
from cast.a118_126 import belt_over
GOLD, CREAM, INK, BLACK, SILVER_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))


def rf217a():
    b, h, C = who('rf217a', 'W', 'brown', 1, up=36, smile=.1); hair(C, 'curls', '5A3420', side=12, top=28, nape=8); earrings(C, r=6); inner(b, 'F0E8DC', 'crew'); hoodie(b, '3A5038', open=44, hem=960); joggers(b, '46424C'); shoes(b, 'sneaker', '6A5A4A', CREAM, stripe='C87A4A'); return b
def rf217b():
    b, h, C = who('rf217b', 'Mo', 'fair', 6, up=30, smile=.7, age=1., brow='A8806A', wide=1.05); hair(C, 'side', 'A86A44', top=18, side=14, recede=.12); inner(b, '8AB0E0', 'shirt', 'shirt'); jacket(b, '5E3228', open=14, under=None, collar='stand', cuff='rib', hem=950, zip=None, pockets=('slit',)); slacks(b, '3E3A42', belt=None, fit=1.2); shoes(b, 'low', '6A3A28'); return b
def rf217c():
    b, h, C = who('rf217c', 'W', 'tan', 0, up=36, smile=.1); hair(C, 'curls', '2E1E1C', side=14, top=28, nape=10); inner(b, 'F0E8DC', 'crew'); hoodie(b, '5A6040', open=44, hem=930); slacks(b, '4A4650', belt=None); shoes(b, 'sneaker', 'D0D0B4', CREAM, stripe='6A8A5A'); return b
def rf217d():
    b, h, C = who('rf217d', 'Mt', 'dark', 0, up=28, smile=.5); hair(C, 'bun', '1E1816'); inner(b, 'C8C4C4', 'crew'); jacket(b, '343C68', open=20, under=None, collar='stand', cuff='rib', hem=955, zip=None, pockets=('slit',), pattern=lambda c, P, b: lay(c, lin('D8843A'), 1.*(np.abs(b.flat(P[2])-1420+.25*np.abs(P[0])) < 5))); slacks(b, '3E3C46', belt=None); shoes(b, 'sneaker', '3E4260', CREAM); return b


def rf218a():
    b, h, C = who('rf218a', 'W', 'fair', 1, up=34, smile=.1); hair(C, 'curls', '6E3E26', side=8, top=24, nape=8); earrings(C); t = coat(b, '34509A', 430, 0, None, 'lapel', fit=1.1, flare=44, button=None); belt_over(b, t, '2A427E', SILVER_, 1070, 20); buttons2(t, [1290, 1200, 960, 870], 48, INK, 9); joggers(b, '9A94A0', boots=1.1, hem=140); shoes(b, 'boot', '3E2A28'); return b
def rf218b():
    b, h, C = who('rf218b', 'M', 'tan', 5, up=26, smile=.5, age=.6, brow='4A4648'); hair(C, 'braid', '55525A', low=20); inner(b, '1E9AA0', 'crew', hem=960); jacket(b, '3E3C48', open=42, under=None, hem=940, zip=None, pockets=('hip', 'chest'), pattern=yoke('45424E')); slacks(b, '3A3842', belt=None); shoes(b, 'low', INK); return b
def rf218c():
    b, h, C = who('rf218c', 'Wo', 'dark', 5, up=34, smile=.5, age=.4, brow='4A4648'); hair(C, 'curls', '45424A', side=10, top=22, nape=6); inner(b, 'C88A2A', 'crew', pattern=CABLE('9A661A')); t = jacket(b, '6E6470', open=42, under=None, hem=940, zip=None, pockets=('hip', 'chest'), sleeve='rolled', cuff='roll'); sling(b, t, 'D8982E', (70, 30, 56), 1, 920, strap='D8982E'); slacks(b, '45414A', belt=None); shoes(b, 'sneaker', '55505A', INK); return b
def rf218d():
    b, h, C = who('rf218d', 'Mh', 'fair', 1, up=32, smile=.7, brow='6A3420'); hair(C, 'curls', '7A3E22', side=5, top=18, nape=5); knit(b, '34583A', fit=1.4, pattern=bands((1330,), 14, 'D8703A', None)); slacks(b, '45434C', belt=None, fit=1.2); shoes(b, 'sneaker', '9A4A2E', CREAM, stripe=CREAM); return b


def rf219a():
    b, h, C = who('rf219a', 'Wh', 'brown', 0, up=34, belly=92, smile=0., brow='7A4028'); hair(C, 'bob', 'A8643E', low=72); t = dress(b, '1E565A', 430, 'scoop', 'short', .8, 70, shoe=70, trim='D8805A', armband=armbands(b, (.6,), 7, 'D8805A', None), pattern=bands((1270,), 7, 'D8805A', None)); shoes(b, 'loafer', '4A2E2A'); return b
def rf219b():
    b, h, C = who('rf219b', 'Wh', 'brown', 2, up=36, belly=92, smile=.1); hair(C, 'pixie', '4A2A24', top=30, side=5); t = tee(b, 'B8664A', tuck=True); dungarees(b, t, '44583A'); shoes(b, 'boot', '46322E'); return b
def rf219c():
    b, h, C = who('rf219c', 'Wh', 'brown', 0, up=32, belly=92, smile=.4, lipstick='8A2A34'); hair(C, 'bun', '1E181A'); earrings(C); t = tee(b, '8A2436', 'vee', 'three', 1., hem=800, flare=34); belt_over(b, t, '74182A', '74182A', 1210, 16); watch(b, CREAM); joggers(b, '46425A', boots=1.1, hem=130); shoes(b, 'boot', '3E2C2A'); return b
def rf219d():
    b, h, C = who('rf219d', 'Wh', 'fair', 1, up=36, belly=92, smile=.6, brow='A8803E'); hair(C, 'curls', 'D0A05A', side=20, top=26, nape=18); inner(b, 'A8D0B0', 'scoop', hem=930); jacket(b, '5A2846', open=60, under=None, collar='hood', lining='8ABAA0', hem=880, zip=None, pockets=('hip',)); leggings(b, '3E3840'); shoes(b, 'boot', '7A5438'); return b


def rf220a():
    b, h, C = who('rf220a', 'Wh', 'fair', 5, up=36, belly=False, smile=-.1, age=.7, brow='6A6664'); hair(C, 'updo', '7A787E'); t = suit(b, '2A5068', 'B8402E', None, button='8A5A34'); kerchief(b, t, 'B8402E', size=.9); belt_over(b, t, '24465C', GOLD, 1070, 18); return b
def rf220b():
    b, h, C = who('rf220b', 'M', 'fair', 0, up=26, smile=.2, brow='1E181A'); hair(C, 'braid', '1E1A1C', low=20); s = Top(b, 'Shirt', 'F0ECE4', hem=1010, ease=.55, neck='crew', sleeve=None, fold=.5); b.neck(); s.make(arms=False); s.collar('shirt', size=.86, worn_under=True); necktie(b, s, 'D8703A', hole=VEES['vee']); w = Top(b, 'Waistcoat', '34386A', hem=985, ease=.7, inner=4, neck='vee', sleeve=None, tuck=False); w.make(arms=False); w.buttons([1240, 1170, 1100, 1030], '6A6A8A', r=6); coat(b, '2E3260', 520, 44, None, 'lapel', fit=1., flare=22, button=None, arm=.7); slacks(b, '34386A', belt=None); shoes(b, 'low', BLACK, gloss=.85); return b
def rf220c():
    b, h, C = who('rf220c', 'W', 'tan', 0, up=36, smile=0., lipstick='A8433E'); hair(C, 'pixie', '4E2C20', top=24, side=12, nape=8); earrings(C, r=7); suit(b, '1E5034', 'B8502A', None, button=GOLD, gloss=.15, shoe='1E3A2A'); return b
def rf220d():
    b, h, C = who('rf220d', 'Mh', 'fair', 1, up=30, smile=.6, brow='7A3A20'); hair(C, 'braid', '9A4826', low=14); suit(b, '3E3C48', 'F0E8DC', 'E0A02E', open=48, button=None, vest='3E3C48', square='E0A02E'); return b


def rf221a():
    b, h, C = who('rf221a', 'Wh', 'pale', 0, up=4, belly=False, smile=-.1, age=.2); v = vested(b, '46425A', CREAM, 'bow:7A1E3A', 'long', buttons=INK, legs='4A465A', hem=930, fit=1.2); card(b, v, 96, 1350); return b
def rf221b():
    b, h, C = who('rf221b', 'M', 'tan', 5, up=30, smile=.6, age=.6, brow='4A4648'); hair(C, 'curls', '6A686E', side=6, top=18, nape=5); t = blazer(b, '34406E', 'F0ECE4', 'C8983A', button=GOLD); card(b, t, 98, 1330); slacks(b, '46434E', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b
def rf221c():
    b, h, C = who('rf221c', 'W', 'dark', 2, up=36, smile=.1); hair(C, 'curls', '2E1C1C', side=14, top=26, nape=10); earrings(C); inner(b, 'F0E8DC', 'shirt', 'shirt'); t = Top(b, 'Cardigan', '3A3640', hem=965, ease=.9, inner=6, neck='vee', sleeve='long', cuff='rib', tuck=False, trim=GOLD, pattern=mix(piping(GOLD, 5, (1300, 965), 3), bands((990,), 4, GOLD, None)), armband=armbands(b, (1.8,), 6, GOLD, None)); t.make(); t.buttons([1240, 1170, 1100, 1030], GOLD, r=7); kerchief(b, t, 'E0A02E', size=.8); card(b, t, 96, 1340); slacks(b, '3E3A44', belt=None); shoes(b, 'loafer', '3A2422', gloss=.7); return b
def rf221d():
    b, h, C = who('rf221d', 'Mh', 'fair', 0, up=28, smile=.6, brow='2A2020'); hair(C, 'curls', '2E2422', side=3, top=16, nape=3); v = vested(b, '55592E', CREAM, 'E0802E', 'long', buttons='3E3E24', legs='463A3C', fit=1.2); card(b, v, 98, 1350); return b


def rf222a():
    b, h, C = who('rf222a', 'W', 'dark', 0, up=32, smile=0.); hair(C, 'bun', '1E1614'); ear_defenders(C, 'E0982E'); t, p = both(coverall(b, '565A2E', sleeve='rolled', pattern=piping('D8843A', 78, (1450, 1385), 4)), b); shoes(b, 'boot', '4A3A32'); return b
def both(r, b): return r if isinstance(r, tuple) else (r, b.trousers)
def rf222b():
    b, h, C = who('rf222b', 'M', 'fair', 5, up=34, smile=.6, age=.9, brow='A8744A', wide=1.03); hair(C, 'bob', 'B87A4E', low=54, gap=.95); t, p = both(coverall(b, '7A7682', under='F0ECE4', pattern=yoke('E0A02E', 1410)), b); rag(b, p, -150, 'E0B02E', 925); shoes(b, 'boot', '5E4434'); return b
def rf222c():
    b, h, C = who('rf222c', 'W', 'fair', 1, up=34, smile=0.); hair(C, 'pixie', '6A3A24', top=26, side=10); coverall(b, '8A2432', pattern=yoke('B8A08A', 1410)); shoes(b, 'boot', '46362E'); return b
def rf222d():
    b, h, C = who('rf222d', 'Mh', 'tan', 0, up=30, smile=.2); hair(C, 'curls', '26201F', side=5, top=16, nape=5); goggles(C, False, 'B8D8E8', '3A5A7A', '3A5A7A'); coverall(b, '45444E', pattern=yoke('1E9AA0', 1410), cargo=False, hem=70, boots=.98); shoes(b, 'boot', BLACK); return b


def rf223a():
    b, h, C = who('rf223a', 'Wh', 'dark', 2, up=38, belly=False, smile=0.); hair(C, 'curls', '1E1614', side=16, top=30, nape=12); tee(b, '4A4658', fit=1.); utility(b, '6E1E34', 8, 'D0CED4', (1330, 1130)); cargos(b, '4A4662'); watch(b, INK, INK); shoes(b, 'boot', '46362E'); return b
def rf223b():
    b, h, C = who('rf223b', 'M', 'pale', 5, up=30, smile=.3, age=.4, brow='4A4648'); hair(C, 'curls', '6A686E', side=5, top=20, nape=5); polo(b, '7A2A4E'); utility(b, '7E8A5A', 8, None); p = cargos(b, '46424A', cuffed=False, hem=66); kneepads(b, p, '3A3840', '3A3840'); watch(b); shoes(b, 'boot', '5E4836'); return b
def rf223c():
    b, h, C = who('rf223c', 'Wh', 'dark', 0, up=36, belly=False, smile=.1); hair(C, 'curls', '1E1614', side=12, top=24, nape=8); tee(b, '46424E', fit=1.); v = Top(b, 'Work waistcoat', '2A5C64', hem=930, ease=1.3, inner=13, neck='shirt', sleeve=None, tuck=False, pattern=mix(bands((1330,), 14, 'D8705A', None), bands((940,), 6, 'D8705A', None))); v.make(arms=False); v.collar('stand'); v.zip(1440); v.pocket(112, 1060, (48, 46)); sling(b, v, INK, (62, 28, 54), 1, 930, strap=INK); cargos(b, '46424E'); shoes(b, 'boot', INK); return b
def rf223d():
    b, h, C = who('rf223d', 'M', 'tan', 1, up=30, smile=.4, brow='7A3A20'); hair(C, 'bob', '94441E', low=60); tee(b, '6A94D8', sleeve='long', fit=1., pattern=CABLE('4A74B8')); v = Top(b, 'Work waistcoat', '46302C', hem=940, ease=1.2, inner=13, neck='shirt', sleeve=None, tuck=False, pattern=mix(bands((1300, 1130), 13, 'D0CED4', None), piping('6A94D8', 8, (1500, 940), 3), bands((950,), 5, '6A94D8', None))); v.make(arms=False); v.collar('stand', '46302C'); v.zip(1440); cargos(b, '45302C', cuffed=False, hem=66); shoes(b, 'boot', INK); return b


def rf224a():
    b, h, C = who('rf224a', 'W', 'tan', 0, up=32, smile=.1); hair(C, 'bun', '26201F'); t = shirt(b, 'C8862E', 'short'); p = dungarees(b, t, '3E4470', cargo=True); hip_bag(b, p, -155, '7A4A2A', 'D8A06A', 'D8A06A', (38, 24, 46), 24); shoes(b, 'boot', '46362E'); return b
def rf224b():
    b, h, C = who('rf224b', 'Mt', 'fair', 5, up=30, smile=.5, brow='6A4028'); hair(C, 'braid', '7A4E30', low=230); t = tee(b, 'A8CCA0', fit=.9, tuck=True); p = dungarees(b, t, '5E2A48', hem=66); hip_bag(b, p, -160, '7A5236', 'C9C7CC', 'C9C7CC', (18, 14, 54), 30); shoes(b, 'boot', '8A5A34'); return b
def rf224c():
    b, h, C = who('rf224c', 'Wh', 'brown', 0, up=36, belly=False, smile=0.); hair(C, 'curls', '3A2220', side=20, top=26, nape=18); t = shirt(b, '9A2A2E', 'rolled'); p = dungarees(b, t, 'B87E38', cargo=True); kneepads(b, p); shoes(b, 'boot', '46362E'); return b
def rf224d():
    b, h, C = who('rf224d', 'M', 'dark', 5, up=36, smile=.6, age=.8, brow='9A4A2A'); hair(C, 'curly', 'A8502A', low=56); t = shirt(b, 'B8502A', 'rolled', pattern=buffalo('4A2A2A')); p = dungarees(b, t, '2A5A6E', hem=66); watch(b, SILVER_); shoes(b, 'boot', '8A5A34'); return b


def rf225a():
    b, h, C = who('rf225a', 'W', 'fair', 1, up=36, smile=0., brow='9A7A3E'); hair(C, 'pony', 'C89A4A', low=170); t = shirt(b, '3E5038', 'rolled'); t.pocket(98, 1345, (42, 44)); p = cargos(b, '46383A'); toolbelt(b, p, '7A4A2A', both=False); coil(b, p, 165, y=-40); shoes(b, 'boot', '5A4030'); return b
def rf225b():
    b, h, C = who('rf225b', 'Mt', 'fair', 0, up=22, smile=-.1, brow='2A2422'); hair(C, 'bun', '55525A', top=8, side=4); t = shirt(b, '34408A', 'short', pattern=piping('D8982E', 78, (1470, 1440), 3), armband=armbands(b, (.6,), 5, 'D8982E', None)); t.pocket(98, 1345, (42, 44)); p = cargos(b, '3E3A42', belt=INK, buckle=SILVER_, cuffed=False, hem=66); meter(b, p); hip_bag(b, p, 160, INK, 'D8A02E', 'D8A02E', (28, 20, 40), 24); shoes(b, 'boot', INK); return b
def rf225c():
    b, h, C = who('rf225c', 'W', 'brown', 0, up=36, smile=0., lipstick='7A342E'); hair(C, 'curly', '3A2422', low=48); t = shirt(b, '2A5440', 'rolled', glove='2E5A44', pattern=lambda c, P, b: lay(c, lin(CREAM), 1.*(np.abs(b.flat(P[2])-1400+.3*np.abs(P[0])) < 5))); p = cargos(b, '463A3E'); toolbelt(b, p, INK, belt='4A3428'); shoes(b, 'boot', '46362E'); return b
def rf225d():
    b, h, C = who('rf225d', 'Mt', 'fair', 0, up=30, smile=.4, brow='2A2020'); hair(C, 'side', '2E2624', side=6); t = shirt(b, '4A6E8E', 'rolled'); p = dungarees(b, t, 'C0542A', cargo=True, hem=66) ; toolbelt(b, p, INK, belt=INK); shoes(b, 'boot', '46362E'); return b


def rf226a():
    b, h, C = who('rf226a', 'W', 'brown', 2, up=4, smile=0.); earrings(C, r=7); t, p = both(coverall(b, '3A3C68', sleeve='rolled', pattern=yoke('D8702E', 1410), hem=70, boots=.98), b); coil(b, p, -165); shoes(b, 'boot', '46362E'); return b
def rf226b():
    b, h, C = who('rf226b', 'Mt', 'brown', 1, up=34, smile=.7, brow='5A2418'); hair(C, 'dreads', '7E3620', low=4); t, p = both(coverall(b, '4E5270', sleeve='short', pattern=yoke('A82E3E', 1420), belt='4A3428', buckle=GOLD, hem=70, boots=.98), b); respirator(b, t, 'B8B4BC', '6A6670'); shoes(b, 'boot', '46362E'); return b
def rf226c():
    b, h, C = who('rf226c', 'Wh', 'brown', 0, up=30, belly=False, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=7); t, p = both(coverall(b, '2E6670', under=CREAM, sleeve='rolled', pattern=mix(knees('3E4A54'), piping('D8603A', 78, (1450, 1385), 4))), b); hip_bag(b, p, -155, '6A3A2A', 'C8D8E8', 'E0B02E', (42, 26, 50), 26); shoes(b, 'boot', '6A3E2A'); return b
def rf226d():
    b, h, C = who('rf226d', 'M', 'tan', 0, up=30, smile=.4, age=.3); hair(C, 'side', '3E3A3E', side=8); shirt(b, 'A8A4A8', 'short'); v = Top(b, 'Quilted waistcoat', '7A1E30', hem=940, ease=1.35, inner=14, neck='deep', sleeve=None, open=44, tuck=False, pattern=quilted('520F1E', 44)); v.make(arms=False); v.collar('stand'); slacks(b, '3E3A42', belt=INK, buckle=SILVER_); watch(b, SILVER_); shoes(b, 'boot', INK); return b
