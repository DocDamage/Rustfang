"""The railway and the restaurant: engineers, porters, transit police, travellers; servers, dishwashers, cooks, hosts, fast food and managers."""
from dress import *
from extras import card, cook_buttons, epaulettes, flat_cap, head_wrap, kerchief, keys, poncho, posy, scarf, buttons2
from tops import kepi, peaked, sun_visor
from wear import pouches
from cast.a118_126 import belt_over
GOLD, CREAM, INK, BLACK = 'E0A93A', 'EEEAE4', '34323A', '1E1C20'


def engineer(C, col, pattern=None): return peaked(C, col, '26262C', badge=None, strip=col) if pattern is None else flat_cap(C, col, pattern)
def rf197a():
    b, h, C = who('rf197a', 'W', 'brown', 0, up=34, smile=0.); g = stripes('3A3E66', 13, .4); hair(C, 'curls', '3A2422', 1.05, side=12, nape=8); kepi(C, '8A90B4', None, 58, '3E4468', g, 1.10); t = shirt(b, '8A8A98', 'rolled'); dungarees(b, t, '7A80A8', cargo=True, rags=g); shoes(b, 'boot', '5A3628'); return b
def rf197b():
    b, h, C = who('rf197b', 'Mt', 'brown', 0, up=32, smile=.6, brow='6A2E1A'); hair(C, 'curls', '7A3420', 1.05, side=8, nape=8); kepi(C, '7A88B4', None, 58, '3E4468', stripes('3A4470', 13, .4), 1.10); t = shirt(b, '82828E', 'rolled'); epaulettes(b, t, 'D8902E', 'D8902E', 0); dungarees(b, t, '2E3860', hem=62); shoes(b, 'boot', INK); return b
def rf197c():
    b, h, C = who('rf197c', 'Wh', 'fair', 0, up=34, belly=False, smile=.5); hair(C, 'curls', '3E2622', 1.05, side=26, nape=26); kepi(C, '4A5A44', None, 54, '3A4634', None, 1.10); t = shirt(b, 'C08A4A', 'rolled'); dungarees(b, t, '3E5038', cargo=True); radio(b, t, 104, 1370); shoes(b, 'boot', INK); return b
def rf197d():
    b, h, C = who('rf197d', 'M', 'tan', 5, up=30, smile=.4, age=.6, brow='4A3A34'); hair(C, 'braid', '4E3A38', 1.05, low=230); kepi(C, '6A7498', None, 54, '3E4468', None, 1.10); inner(b, '6E7488', 'shirt', 'shirt'); jacket(b, 'B87A3E', open=40, under=None, hem=940, zip=None, pockets=('hip', 'chest'), ccol='6A2A2A'); jeans(b, '5A6684', belt='3A2824'); shoes(b, 'low', '6A3E28'); return b


def rf198a():
    b, h, C = who('rf198a', 'Wo', 'dark', 5, up=32, smile=.1, age=.2, brow='6A6664'); hair(C, 'bun', '8A868A', 1.05); from extras import pillbox; pillbox(C, '4A4E2A', 'C8903A'); t = cadet(b, '4A4E2A', 'C8903A', '3E3A42', 760); tag(b, t, 118, 1000); shoes(b, 'boot', '5A3226'); return b
def rf198b():
    b, h, C = who('rf198b', 'Mt', 'brown', 0, up=32, smile=.3); hair(C, 'crop', '1E1614', 1.05); peaked(C, '7A1E32', strip='E8D8B8', badge=None); t = blazer(b, '7A1E34', 'EEE8E0', '2A2830', button=GOLD, hem=720, fit=1., pattern=bands((730,), 6, 'E0C890', None), armband=armbands(b, (1.78,), 7, 'E0C890', None)); tag(b, t, 120, 960, 'E8C89A'); slacks(b, '34323A', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b
def rf198c():
    b, h, C = who('rf198c', 'W', 'tan', 0, up=32, smile=.3, lipstick='A8433E'); hair(C, 'braid', '3E2622', 1.05, low=230); peaked(C, '1E4434', strip='C87A34', badge=None); inner(b, 'B85A2A', 'vee'); t = coat(b, '1E4434', 640, 34, 'EEE4D4', 'lapel', fit=1., flare=22, button=None, pattern=mix(bands((650,), 5, 'D8843A', None), piping('D8843A', 74, (1500, 640), 3)), armband=armbands(b, (1.75,), 16, 'B85A2A', None)); buttons2(t, [1240, 1160], 62, GOLD, 8); tag(b, t, 124, 960); slacks(b, '3E3A40', belt=None, fit=.8, boots=1.2); shoes(b, 'boot', BLACK); return b
def rf198d():
    b, h, C = who('rf198d', 'Mh', 'dark', 0, up=30, smile=.6); hair(C, 'short curls', '1E1614', top=10, side=6); t = cadet(b, '8A2A28', 'D8B070', '3A3438', 740, pattern=mix(frogs('D8B070'), lambda c, P, b: lay(c, lin('C8964E'), 1.*(b.flat(P[2]) > 1440)*(np.abs(P[0]) > 110)))); tag(b, t, 126, 950, 'E8C89A'); shoes(b, 'low', BLACK, gloss=.7); return b


KIT = [(-118, (32, 20, 46), 0), (120, (32, 20, 46), 0), (165, (22, 18, 44), 0), (-165, (24, 18, 48), 0), (100, (36, 20, 48), 1), (-100, (36, 20, 48), 1)]
def patrol(b, p): p.belt_on(INK, 'C9C7CC', 24, 3., False); pouches(b, p, KIT, INK, '8E8C94')
def rf199a():
    b, h, C = who('rf199a', 'Wh', 'dark', 2, up=34, smile=-.2); hair(C, 'pixie', '4A2420', top=28, side=6); t = jacket(b, 'EE6A1E', open=0, under=None, collar='stand', cuff='band', hem=930, zip='C9C7CC', pockets=('chest',), pattern=mix(lambda c, P, b: lay(c, lin('3A3A5E'), 1.*(b.flat(P[2]) > 1420)), bands((1290, 1110), 15, 'D0CED4', None)), armband=armbands(b, (.75, 1.45), 14, 'D0CED4', None)); radio(b, t, 104, 1400); p = cargos(b, '3E3A58'); belt_over(b, t, INK, 'C9C7CC', 1045, 24); shoes(b, 'boot', INK); return b
def rf199b():
    b, h, C = who('rf199b', 'M', 'fair', 0, up=32, smile=.3, brow='1E181A'); hair(C, 'crop', '1E1A1C', 1.05); peaked(C, '34325A', strip='8A2A3A'); t = shirt(b, '34325A', 'long'); necktie(b, t, '26242E'); epaulettes(b, t, '6A6A86', '6A6A86', 0); t.pocket(98, 1345, (42, 44)); p = slacks(b, '34325A', belt=None, pattern=sidestripe('8A2A3A', 6), boots=1.2); patrol(b, p); shoes(b, 'boot', INK); return b
def rf199c():
    b, h, C = who('rf199c', 'Wo', 'tan', 5, up=34, smile=0., age=.4, brow='6A6664'); hair(C, 'bun', '6A686E'); v = slipover(b, '1E4E42', '8A92C0', 'short', tie='26282E', hem=1010, pattern=CABLE('123A30')); badge(b, v, 92, 1370, GOLD, .8, 'shield'); p = slacks(b, '3A3856', belt=None, boots=1.2); patrol(b, p); shoes(b, 'boot', INK); return b
def rf199d():
    b, h, C = who('rf199d', 'M', 'pale', 1, up=30, smile=.8, brow='6A3A24'); hair(C, 'curls', '8A4E2A', side=4, top=16, nape=4); t = shirt(b, 'E0CCA4', 'short'); necktie(b, t, '2E3A5E'); epaulettes(b, t, '8A2A34', '8A2A34', 0); t.pocket(98, 1345, (42, 44)); badge(b, t, 98, 1400, GOLD, .9, 'shield'); p = slacks(b, '2E3860', belt=None); patrol(b, p); watch(b); shoes(b, 'boot', BLACK); return b


def rf200a():
    b, h, C = who('rf200a', 'Wh', 'brown', 0, up=32, belly=False, smile=.1); hair(C, 'bun', '1E181A'); earrings(C, r=8); t = jacket(b, '1E4E5E', open=0, under=None, collar='stand', cuff='rib', hem=965); scarf(b, t, 'E0602E', None, 0, 10, 1.7); sling(b, t, '6A3A28', (78, 34, 62), 1, 930, strap='6A3A28'); slacks(b, '4A464E', belt=None, fit=1.4); shoes(b, 'boot', 'A84A28', 'D8C4A8'); return b
def rf200b():
    b, h, C = who('rf200b', 'Mt', 'fair', 1, up=36, smile=.5, brow='A8783A'); hair(C, 'curls', 'E0AC58', side=10, top=26, nape=10); inner(b, 'C88A1E', 'crew', hem=930, pattern=CABLE('A86E14')); t = jacket(b, '6E6A74', open=46, under=None, cuff='rib', hem=945, zip=None, pockets=('slit',)); sling(b, t, 'D89A2E', (70, 44, 70), 1, 900, strap='6A3A28'); slacks(b, '463C40', belt=None, fit=1.2); shoes(b, 'low', '9A5028'); return b
def rf200c():
    b, h, C = who('rf200c', 'Wo', 'pale', 5, up=38, smile=.1, age=.5, brow='6A6664'); hair(C, 'curls', '55525A', side=14, top=28, nape=10); t = blazer(b, '5A2A4A', 'E8D8C8', None, button='8A5A3A'); t.pocket(100, 1350, (36, 38), both=False); kerchief(b, t, 'A8D0B0', size=.9); sling(b, t, '6A3A28', (54, 28, 50), 1, 950, strap='6A3A28'); slacks(b, '4A464E', belt=None, hem=90, roll=26, boots=1.2); shoes(b, 'boot', '6A4030'); return b
def rf200d():
    b, h, C = who('rf200d', 'M', 'tan', 5, up=36, beard='stubble', smile=.6); hair(C, 'curly', '2E2422', low=10); inner(b, 'EEE4CC', 'shirt', 'shirt'); t = shirt(b, '3A5434', 'rolled', tuck=False, open=46, buttons=None, hem=930); backpack(b, t, '4E6038', (124, 78, 176), 1270, strap='7A4A2A'); bedroll(b, t, '5A6A40', 1480) if 0 else None; p = slacks(b, 'B07A3E', belt='6A3A24', buckle=GOLD, fit=1.3); fanny(b, p, '6A3A28', 40); watch(b); shoes(b, 'boot', '7A5030'); return b


def rf201a():
    b, h, C = who('rf201a', 'Wh', 'tan', 0, up=32, belly=False, smile=.1, lipstick='A8433E'); hair(C, 'braid', '4A2A22', low=230); earrings(C, r=7); t = shirt(b, 'F0E4CC', 'rolled'); slacks(b, '46424C', belt=None, fit=1.2); waist(b, t, '2A4E38', 640); shoes(b, 'low', BLACK, gloss=.6); return b
def rf201b():
    b, h, C = who('rf201b', 'M', 'dark', 0, up=4, smile=.6); hair(C, 'buzz', '2A1E1A', top=1.4, side=1.4, nape=1.4); t = shirt(b, 'F0E8D8', 'rolled'); necktie(b, t, 'bow:7A2030'); slacks(b, '34323A', belt=None); waist(b, t, '7A2034', 560); shoes(b, 'low', BLACK, gloss=.7); return b
def rf201c():
    b, h, C = who('rf201c', 'W', 'fair', 1, up=32, smile=.6, brow='6A2E1A', lipstick='A84A3E'); hair(C, 'updo', '7E3020'); earrings(C, r=8); t = shirt(b, 'F0E4CC', 'rolled'); kerchief(b, t, '2AA09A', size=.9); slacks(b, '3E3A44', belt=None); b.nobelt = True; skirt(b, '46424C', 640, 74, pattern=mix(pleats(26, .45), bands((650,), 5, '3AB0A8', None)), legs=False); bow_back(b, t, '46424C', 1050); shoes(b, 'low', BLACK, gloss=.6); return b
def rf201d():
    b, h, C = who('rf201d', 'M', 'tan', 0, up=32, smile=.6, brow='A8783A'); hair(C, 'curls', 'D8A458', side=5, top=20, nape=5); t = shirt(b, 'D0DCC0', 'rolled'); necktie(b, t, 'bow:5A2448'); slacks(b, '3E3A44', belt=None); waist(b, t, '5E2A46', 620); shoes(b, 'boot', BLACK); return b


def wash(b, shirt_, apr, low=480, legs='3E3A44', **k): t = shirt(b, shirt_, 'short', tuck=False, hem=940, **k); p = slacks(b, legs, belt=None, fit=1.2); apron(b, t, apr, low, p=p); bow_back(b, t, apr); shoes(b, 'boot', INK); return t, p
def rf202a():
    b, h, C = who('rf202a', 'W', 'fair', 0, up=36, smile=0.); hair(C, 'curls', '3A2422', side=10, top=30, nape=5); earrings(C, r=7); wash(b, 'C8A878', '2E4A6E', glove='E0602E'); return b
def rf202b():
    b, h, C = who('rf202b', 'M', 'brown', 5, up=28, smile=.6, age=.6, brow='6A6664'); hair(C, 'crop', '8A8684', 1.05); surgeon_cap(C, 'A8A4AC', pattern=lambda c, th, ph: lay(c, lin('6A6670'), 1.*(np.sin(ph*30)*np.sin(th*26) > .2))); wash(b, 'A0D4A8', '5E2A54', 420); return b
def rf202c():
    b, h, C = who('rf202c', 'Wh', 'pale', 0, up=38, belly=False, smile=.8); hair(C, 'curls', '2A2022', side=28, top=28, nape=32); t = shirt(b, 'C8B4A4', 'long', tuck=False, hem=940, armband=lambda c, h, a: (lay(c, lin('E8942E'), 1.*(h > 190)), lay(c, lin('F4D8A0'), 1.*(h > 190)*(np.sin(h*.05+2*np.sin(np.radians(a*2))) > .72))) and None); p = slacks(b, '3E3A54', belt=None, fit=1.2); apron(b, t, '5E5E2E', 470, p=p); bow_back(b, t, '5E5E2E'); shoes(b, 'boot', INK); return b
def rf202d():
    b, h, C = who('rf202d', 'M', 'brown', 1, up=30, smile=.2, brow='7A5230'); hair(C, 'curls', 'B8803E', side=4, top=18, nape=4); t, p = wash(b, '8A9A5E', '5A1E30', 450); rag(b, p, -165, 'F0E4C8', 925); return b


def rf203a():
    b, h, C = who('rf203a', 'W', 'brown', 0, up=30, smile=.7); hair(C, 'curls', '2A1C1C', 1.05, side=16, nape=30); bandana(C, '2A9A8E', spots('8AD0C0', 26, 5)); from cast.a073_081 import chefcoat; chefcoat(b, hem=930); slacks(b, '3E3A4A', belt=None, fit=1.2); shoes(b, 'boot', INK); return b
def rf203b():
    b, h, C = who('rf203b', 'M', 'brown', 0, up=28, smile=.1, brow='A8884A'); hair(C, 'braid', 'D8B870', low=30); from cast.a073_081 import chefcoat; t = chefcoat(b, sleeve='short', hem=930, trim='9A2A30', pattern=piping('9A2A30', 74, (1500, 930), 4), armband=armbands(b, (.6,), 8, '9A2A30', None)); t.collar if 0 else None; slacks(b, '3E3E4A', belt=None); shoes(b, 'boot', INK); return b
def rf203c():
    b, h, C = who('rf203c', 'Wh', 'dark', 2, up=6, belly=False, smile=-.1); hair(C, 'buzz', '1E1614', top=2, side=2, nape=2); earrings(C, r=7); from cast.a073_081 import chefcoat; t = chefcoat(b, hem=930); p = slacks(b, '3E3A4E', belt=None, fit=1.4); apron(b, t, 'E8DCC4', 600, p=p, pattern=stripes('3A6A80', 46, .5), edging='D8604A'); bow_back(b, t, '3A6A80'); shoes(b, 'boot', INK); return b
def rf203d():
    b, h, C = who('rf203d', 'M', 'gold', 5, up=32, smile=.4, age=.6, brow='9A4A24'); hair(C, 'bob', 'B85A28', low=64); from cast.a073_081 import chefcoat; chefcoat(b, sleeve='short', buttons='7A2A4A', hem=930); slacks(b, '6E2246', belt=None); shoes(b, 'boot', INK); return b


def rf204a():
    b, h, C = who('rf204a', 'Wh', 'tan', 0, up=4, belly=False, smile=.6, lipstick='B02A34'); earrings(C, r=7); t = blazer(b, '1E4E50', 'F0ECE4', None, lapel='26242C', button=GOLD); kerchief(b, t, 'E0503A', size=1.); posy(b, t, 96, 1400, ('E0B030', 'F0D060')); slacks(b, '34323A', belt=None); heels(b, BLACK); return b
def rf204b():
    b, h, C = who('rf204b', 'Mo', 'brown', 6, up=32, smile=.6, age=.9, brow='8A7A64'); hair(C, 'curls', 'B8A88A', side=10, top=20, nape=8, recede=.1); vested(b, '4E2646', 'B8E0C0', '26242C', 'long', buttons='B8A0B0'); return b
def rf204c():
    b, h, C = who('rf204c', 'W', 'fair', 1, up=32, smile=0., brow='6A2E1A', lipstick='A8433E'); hair(C, 'bob', '9A421E', low=70); v = vested(b, '3E2A24', CREAM, None, 'long', legs='46302A', shoe=('loafer', '3A2420')); kerchief(b, v, '6AA0E0', size=.9); poncho(b, '46302A', 1240, pattern=edge_bands(('6AA0E0',)), name='Shoulder cape', over=v); return b
def rf204d():
    b, h, C = who('rf204d', 'M', 'brown', 0, up=30, smile=.7); hair(C, 'short curls', '1E1614', top=16, side=5); vested(b, '8A1E2E', 'F0E4CC', 'bow:26242C', 'long', pattern=argyle('9A2A3A', '7A1626', 'D88A5A', 34, 44)); return b


def rf205a():
    b, h, C = who('rf205a', 'Wo', 'fair', 5, up=36, smile=.6, age=.6, brow='8A7A64'); hair(C, 'curls', 'A89070', side=24, top=20, nape=22); sun_visor(C, 'C85A34'); polo(b, '2A4A78', trim='D8703A', tuck=True); slacks(b, '3E3A40', belt=INK, buckle='C9C7CC'); shoes(b, 'boot', INK); return b
def rf205b():
    b, h, C = who('rf205b', 'M', 'brown', 0, up=28, smile=.4); hair(C, 'buzz', '1E1614'); sun_visor(C, '2A5A3E'); polo(b, '26543A', tuck=True, armband=armbands(b, (.5,), 34, 'D8802E', None)); slacks(b, '3A3A40', belt=INK, buckle='C9C7CC'); shoes(b, 'boot', INK); return b
def rf205c():
    b, h, C = who('rf205c', 'Wt', 'brown', 2, up=40, smile=.4); hair(C, 'spiky', '2A1A1A'); earrings(C, r=7); sun_visor(C, '3A8A90'); t = polo(b, '1E6A70', trim='D8604A', tuck=True); badge(b, t, 92, 1390, GOLD, .5, 'round'); slacks(b, '3E3A40', belt=INK, buckle='C9C7CC'); shoes(b, 'boot', INK); return b
def rf205d():
    b, h, C = who('rf205d', 'Mh', 'fair', 0, up=30, smile=.6, brow='2A2020'); hair(C, 'curls', '2A2024', side=10, top=14, nape=10); sun_visor(C, '7A2A54'); polo(b, '7A2A54', trim='A8C070', tuck=True); p = slacks(b, '3E3A40', belt=INK, buckle='C9C7CC', fit=1.2); hip_bag(b, p, -150, INK, 'EEEAE4', 'EEEAE4', (30, 18, 40), 26); shoes(b, 'boot', INK); return b


def rf206a():
    b, h, C = who('rf206a', 'W', 'dark', 5, up=34, smile=.1, age=.1, brow='4A4648'); hair(C, 'curls', '55525A', side=8, top=20, nape=5); earrings(C); slipover(b, '3E3A5A', 'D8A02E', 'rolled', hem=740, buttons=GOLD, flare=16); slacks(b, '3E3A54', belt=None); keys(b, v, -120, z=930) if 0 else None; watch(b, GOLD); shoes(b, 'loafer', '4A3024', gloss=.7); return b
def rf206b():
    b, h, C = who('rf206b', 'Mt', 'fair', 0, up=30, beard='stubble', smile=.5, brow='2A2020'); hair(C, 'side', '3A2824', side=5); t = blazer(b, '1E4A46', 'F0ECE4', 'E0705A', open=34, button=None, pattern=checks('7AB0A8', 62, .05)); p = slacks(b, '3E3A40', belt='3A2824', buckle=GOLD); keys(b, p, -70); shoes(b, 'low', '3A2824', gloss=.7); return b
def rf206c():
    b, h, C = who('rf206c', 'W', 'fair', 0, up=34, smile=.1, lipstick='B02A34'); hair(C, 'updo', '3A2426'); earrings(C, r=7); t = shirt(b, 'F0E4CC', 'rolled'); kerchief(b, t, '2A9AA8', size=.8); p = slacks(b, '3E3A42', belt='6A3A28', buckle=GOLD); keys(b, p, -125); watch(b, GOLD); shoes(b, 'loafer', '3A2624', gloss=.7); return b
def rf206d():
    b, h, C = who('rf206d', 'Mh', 'dark', 5, up=28, smile=1., age=.5, brow='4A4644'); hair(C, 'side', '6A5E5A', top=16, side=8, recede=.1); shirt(b, 'F0C89A', 'rolled', pattern=braces('5A5E3A', 15, 92)); p = slacks(b, '463A3C', belt=None, fit=1.2); keys(b, p, -130); shoes(b, 'low', '5A3024', gloss=.6); return b
