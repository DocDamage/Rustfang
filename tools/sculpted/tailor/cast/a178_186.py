"""School and campus, the canteen, campus security, and the water park."""
from dress import *
from extras import bow_band, camera, card, flat_cap, kerchief, necklace, tote, whistle
from cast.a100_108 import straw
from cast.a149_158 import wrists_
GOLD, CREAM, INK = 'E0A93A', 'EEEAE4', '34323A'


def rf178a():
    b, h, C = who('rf178a', 'Ws', 'tan', 0, up=46, smile=0.); hair(C, 'curls', '241A1C', side=36, top=34, nape=46); earrings(C); t = hoodie(b, '6E7442', fit=1.3, hem=950); backpack(b, t, 'C87A34', (100, 66, 140), 1270); jeans(b, '6A84B8', 'loose'); shoes(b, 'sneaker', 'E8DCD0', CREAM, stripe='D8703A'); return b
def rf178b():
    b, h, C = who('rf178b', 'M', 'brown', 0, up=24, smile=.5); hair(C, 'buzz', '1E1816'); inner(b, 'F0ECE4', 'crew'); t = shirt(b, '2E8C9A', 'rolled', tuck=False, open=46, buttons=None, hem=920, pattern=checks('1E2E3E', 44, .4)); backpack(b, t, INK, (112, 72, 170), 1270); jeans(b, '34343E'); shoes(b, 'sneaker', INK, CREAM, stripe=CREAM); return b
def rf178c():
    b, h, C = who('rf178c', 'Ws', 'tan', 0, up=28, smile=.1); hair(C, 'twin', '1E1618', low=230); earrings(C, r=7); inner(b, 'B03038', 'crew', hem=960); t = jacket(b, '4E6694', open=46, under=None, hem=980, zip=None, pockets=('chest',)); backpack(b, t, 'A82E34', (104, 68, 150), 1270); slacks(b, 'C89A5E', belt=None, fit=.9); shoes(b, 'sneaker', 'A82E34', CREAM, stripe=CREAM); return b
def rf178d():
    b, h, C = who('rf178d', 'M', 'brown', 0, up=38, smile=.6); hair(C, 'front', '2A1A16', top=28); t = polo(b, 'E8DCC0', sleeve='long', fit=1.2, trim='EEE8DC', pattern=stripes('7A2436', 92, .5, upright=False), armband=lambda c, h, a: lay(c, lin('7A2436'), 1.*((h/92 % 1) < .5))); backpack(b, t, '4A4E70', (108, 70, 160), 1270); cargos(b, '4A4A5E', cuffed=False, hem=66); shoes(b, 'sneaker', 'A83A44', CREAM, stripe=CREAM); return b


def rf179a():
    b, h, C = who('rf179a', 'Wo', 'fair', 6, up=36, brow='8A6A44', smile=.3, age=.4, lipstick='A84A44'); hair(C, 'curls', 'B8925E', side=26, top=24, nape=26); glasses(C, 'A8443A', 'square'); inner(b, 'F0DCC0', 'crew'); t = blazer(b, '6A6236', None, None, open=20, button=None, pattern=mix(tweed('4A4420'), mends(('8A4A2A',), 34, 1, 5))); kerchief(b, t, 'E8B88A', size=1.); sling(b, t, '9A5228', (70, 28, 64), 1, 930, strap='9A5228'); slacks(b, '46404A', belt=None); shoes(b, 'loafer', '5A2A22', gloss=.6); return b
def rf179b():
    b, h, C = who('rf179b', 'M', 'dark', 5, up=28, brow='6A6664', smile=.5, age=.5); hair(C, 'short curls', '8A8688', top=14, side=6); glasses(C, '4A3A34', 'round'); inner(b, '2A6470', 'vee'); t = blazer(b, '7A5638', 'ECE8E4', 'D8604A', open=40, button=None, pattern=tweed('55381F')); slacks(b, '3A3640', belt=None); sling(b, t, '9A5228', (78, 30, 66), 1, 930, strap='9A5228'); shoes(b, 'low', '7A3E22', gloss=.7); return b
def rf179c():
    b, h, C = who('rf179c', 'W', 'brown', 0, up=30, smile=0., lipstick='8A3A34'); hair(C, 'bun', '1E1618'); earrings(C); inner(b, 'F0E8DC', 'shirt', 'shirt'); k = cardigan(b, '6A1E34', 48, 360, 1.4, pattern=CABLE('4A1224')); slacks(b, '55525C', belt='8A5230', buckle=GOLD); sling(b, k, '9A5228', (60, 28, 54), 1, 950, strap='9A5228'); shoes(b, 'low', '7A2A2A', gloss=.6); return b
def rf179d():
    b, h, C = who('rf179d', 'M', 'brown', 0, up=34, smile=.6); hair(C, 'side', '261C1C', top=24); inner(b, '7A8450', 'vee'); t = blazer(b, '6A2E44', 'EEE8E0', None, open=36, button=None, pattern=stripes('4A1E30', 26, .14)); slacks(b, '3E3640', belt=None); sling(b, t, '9A5228', (66, 28, 58), 1, 940, strap='9A5228'); shoes(b, 'low', '6A3424', gloss=.7); return b


def pin(b, col, line, shirt_='EEE8E0', tie=None, shoe='26242A', **k): return suit(b, col, shirt_, tie, pattern=stripes(line, 30, .10) if line else None, shoe=shoe, **k)
def rf180a():
    b, h, C = who('rf180a', 'Wh', 'brown', 5, up=36, belly=False, brow='4A4648', smile=-.1, age=.2, lipstick='8A2A34'); hair(C, 'curls', '5E5A60', side=26, top=24, nape=26); earrings(C); t = pin(b, '34486A', '8A9ABC', button='D8D0C0'); kerchief(b, t, 'D8602A', size=1.); card(b, t, 0, 1220, ribbon='E8DCC0'); return b
def rf180b():
    b, h, C = who('rf180b', 'Mt', 'tan', 1, up=28, brow='1E1816', smile=.3); hair(C, 'side', '3A261E', side=6); t = pin(b, '1E4232', None, 'EEE8E0', '26242A', square='EEE8E0'); card(b, t, -96, 1330); return b
def rf180c():
    b, h, C = who('rf180c', 'W', 'brown', 0, up=30, smile=.1, lipstick='7A2A34'); hair(C, 'braid', '4A2A20', low=230); earrings(C); t = pin(b, '4A4460', None, 'EEE4E0', lapel='7A2440', button=GOLD); return b
def rf180d():
    b, h, C = who('rf180d', 'Mt', 'fair', 5, up=6, brow='7A6A5A', smile=.6, age=.4); hair(C, 'ring', 'B89A7A', top=1, side=2, nape=2); t = pin(b, '4E4A2E', None, 'EEE8E0', 'E0801E', shoe='7A3E22'); card(b, t, 96, 1330); return b


def bears(cols=('C88A4A', '9A5A34', 'E0B030'), size=92): return lambda c, P, b: (lambda x, y: (lay(c, lin(cols[0]), ramp(np.minimum.reduce([np.hypot(x, y)-13, np.hypot(np.abs(x)-10, y-11)-5.5, np.hypot(x/1.1, y+20)-10]), 1, -1)), lay(c, lin('F0DCC0'), ramp(np.hypot(x, y+3)-5, 1, -1)), lay(c, lin('2A2024'), ramp(np.hypot(np.abs(x)-5, y-3)-1.8, .8, -.8))) and None)(*(lambda u, v: (((u/size+.5*(np.floor(v/size) % 2)) % 1-.5)*size, (v/size % 1-.5)*size))(*wrap(P, b)))
def rf181a():
    b, h, C = who('rf181a', 'W', 'fair', 1, up=38, brow='A8803A', smile=.3, freckles=20); hair(C, 'updo', 'D0A05A'); t = scrubset(b, 'F0E4C8', '3E6A44', legs='3A6E48', pattern=bears(('B8703A',)), shoe=('sneaker', 'E8E0D0', CREAM)); return b
def rf181b():
    b, h, C = who('rf181b', 'Mt', 'brown', 1, up=34, brow='6A3A20', smile=.6); hair(C, 'bob', '9A4E26', low=60, gap=.95); scrubset(b, '8AB0E0', '6A8AC8', legs='4A302C', pattern=bears(), shoe=('sneaker', '3A3234', '26242A')); return b
def rf181c():
    b, h, C = who('rf181c', 'Wh', 'brown', 0, up=34, belly=False, smile=.1, lipstick='8A3A34'); hair(C, 'wavy', '4A2E26', low=76); earrings(C); inner(b, '46645E', 'vee', hem=900, pattern=bears(('B8604A',))); cardigan(b, '9A4030', 58, 1050, 1.4, sleeve='three', pattern=CABLE('6A2820')); cargos(b, '55465A', cuffed=False, hem=66); shoes(b, 'sneaker', 'C8B0B0', CREAM); return b
def rf181d():
    b, h, C = who('rf181d', 'Mh', 'fair', 5, up=30, brow='3A3436', smile=.8, age=.3); hair(C, 'curls', '4E4A50', side=18, top=16, nape=14); t = scrubset(b, 'B0D8C0', '7AAA94', legs='46466A', pattern=bears(('D8A04A',)), shoe=('boot', INK)); hip_bag(b, b.trousers, -150, 'D8982E', '8A5A1E', '8A5A1E', (32, 24, 40), 30); return b


def cook(b, shirt_, apr, low=560, legs='3A363E', shoe=INK, trim=None, **k):
    t = shirt(b, shirt_, 'short', tuck=False, hem=940, **k); p = slacks(b, legs, belt=None, fit=1.2); apron(b, t, apr, low, p=p); bow_back(b, t, apr); shoes(b, 'boot', shoe); return t, p
def rf182a():
    b, h, C = who('rf182a', 'W', 'brown', 2, up=32, smile=.2, brow='2E4A4E'); hair(C, 'bob', '3E6A70', 1.05, low=40); surgeon_cap(C, '4A9A94'); earrings(C, r=7); cook(b, '2E6E70', 'EEE0C4', 600); return b
def rf182b():
    b, h, C = who('rf182b', 'Mt', 'brown', 0, up=34, smile=.5, brow='6A2E1A'); hair(C, 'curly', 'A84A22', 1.05, low=36); flat_cap(C, 'E4D4B4'); t, p = cook(b, 'A83A2C', 'D8BE94', 460, '46343A'); rag(b, p, -150, 'A82A34', 930); return b
def rf182c():
    b, h, C = who('rf182c', 'Mh', 'pale', 1, up=30, smile=-.1, brow='5A2A1E'); hair(C, 'curls', '7A3A24', side=16, top=8, nape=16); bandana(C, 'E0602A', spots('E0602A', 40, 1)); cook(b, '34385E', 'EED8B4', 460, '3A3E60'); return b
def rf182d():
    b, h, C = who('rf182d', 'M', 'tan', 0, up=30, smile=.3); hair(C, 'crop', '1E1816', 1.05); surgeon_cap(C, 'EEE4D0'); cook(b, 'EEE4D0', '4E5630', 470, '3A3438', pattern=None, armband=armbands(b, (.4, .55), 6, 'D8703A', None)); return b


def guard(b, p, radio_=True): p.belt_on(INK, 'C9C7CC', 22, 2.); pouches(b, p, [(125, (20, 14, 32), 0), (70, (18, 14, 30), 1), (-70, (18, 14, 30), 1)], INK, '8E8C94'); radio_ and hip_bag(b, p, -170, '26262C', '4A4A52', '4A4A52', (18, 16, 40), 26)
def rf183a():
    b, h, C = who('rf183a', 'Wh', 'brown', 2, up=38, belly=False, smile=.6); hair(C, 'curls', '1E1614', 1.05, side=16); helmet(C, '34409A', 'bike'); t = polo(b, '2E3C9A', fit=1., tuck=True, pattern=piping('E0D8C0', 62, (1500, 1400), 3)); badge(b, t, 96, 1360, GOLD, .9, 'shield'); p = cargos(b, '46424E'); guard(b, p); shoes(b, 'boot', INK); return b
def rf183b():
    b, h, C = who('rf183b', 'M', 'fair', 1, up=32, brow='6A2E1A', smile=.1); hair(C, 'curls', '8E3A1E', 1.05, side=10, nape=10); flat_cap(C, '4A3432'); t = polo(b, '6A90D0', fit=.8, tuck=True, trim='3A2A2A'); badge(b, t, 96, 1360, 'C8502E', .9, 'shield'); p = cargos(b, '4A302A'); guard(b, p); shoes(b, 'boot', '2E2422'); return b
def rf183c():
    b, h, C = who('rf183c', 'Wt', 'dark', 2, up=34, smile=.1); hair(C, 'curls', '1E1614', side=20, top=26, nape=12); inner(b, INK, 'shirt', 'shirt'); t = jacket(b, '6E2434', open=46, under=None, collar='hood', hem=880, zip=None, pattern=bands((1330,), 4, 'D8A0A0', None), pockets=('hip',)); p = cargos(b, '46424E'); guard(b, p); shoes(b, 'boot', INK); return b
def rf183d():
    b, h, C = who('rf183d', 'M', 'fair', 5, up=30, brow='A88A5A', smile=.6, age=.4); hair(C, 'curls', 'C8A872', side=8, top=16, nape=8); polo(b, '1E5450', fit=.9, tuck=True); v = hivis(b, 'E8705A', 'D8D8DC', None); badge(b, v, 96, 1380, GOLD, .9, 'shield'); p = cargos(b, '46465A'); guard(b, p); watch(b, 'C9C7CC'); shoes(b, 'boot', INK); return b


def rf184a():
    b, h, C = who('rf184a', 'W', 'tan', 2, up=34, smile=0.); hair(C, 'curls', '2A1A1A', side=12, top=22, nape=8); goggles(C, False, '5A6A8A', '34384E', '34384E'); rash(b, '34406E', 'D8982E', 'short', None, '34406E', low=600, line='D8982E'); watch(b, CREAM, CREAM); barefeet(b); return b
def rf184b():
    b, h, C = who('rf184b', 'M', 'dark', 5, up=26, smile=.5, age=.7, brow='6A6260'); hair(C, 'dreads', '5A4A46', 1.05, low=20); surgeon_cap(C, '8A2434'); rash(b, 'D8CDB8', '8A2434', 'short', None, '8A2434', low=520, line='E0D8CC'); watch(b, CREAM, CREAM); barefeet(b); return b
def rf184c():
    b, h, C = who('rf184c', 'W', 'fair', 1, up=36, smile=.1, brow='3A2620'); hair(C, 'pixie', '4A2A22', top=30, side=6); rash(b, '3A4430', '8A9A4A', 'long', None, '3A4430', low=600, line='D8703A', neck='crew', zip='D8D4D0').collar('stand'); barefeet(b); return b
def rf184d():
    b, h, C = who('rf184d', 'Mh', 'brown', 0, up=30, smile=.3); hair(C, 'short curls', '2A1E1C', top=16, side=10); rash(b, '5E2A54', '8AB07A', 'short', '8AB07A', '5E2A54', low=600, line='8AB07A', hem=960); watch(b, '8AB07A', '8AB07A'); barefeet(b); return b


def rf185a():
    b, h, C = who('rf185a', 'Wt', 'tan', 2, up=36, smile=.7, brow='8A6A3A'); hair(C, 'curls', 'B8904E', side=22, top=20, nape=22); __import__('tops').sun_visor(C, '5AA88A'); tee(b, 'A0D4AC', 'crew', 'long', .7, hem=970, armband=raglan('5E3464')); shorts(b, '5E3464', hem=620, shoe=70, pattern=mix(bands((632,), 5, 'A0D4AC', None), sidestripe('A0D4AC', 6))); shoes(b, 'sneaker', '5A3A5A', '34323A'); return b
def rf185b():
    b, h, C = who('rf185b', 'M', 'fair', 0, up=34, smile=.6, brow='3A2A22'); hair(C, 'curls', '3E2A22', side=6, top=22, nape=6); t = tee(b, '7AB4E8', fit=.7, hem=970, armband=raglan('3E6AB8')); whistle(b, t, 'C9C7CC', INK); p = shorts(b, '46343A', hem=520, shoe=70, pattern=mix(bands((532,), 5, '7AB4E8', None), sidestripe('7AB4E8', 6))); drawstring(b, p); shoes(b, 'sneaker', '34384A', '4A8AC8', stripe='4A8AC8'); return b
def rf185c():
    b, h, C = who('rf185c', 'Wt', 'tan', 1, up=44, smile=0., lipstick='8A3A34'); hair(C, 'curly', 'D8B064', 1.05, low=40); brimmed(C, 'C8B8A4', '7A2434', 96, 50, -6, 2, name='Sun hat'); t = tee(b, '7A2234', 'crew', 'long', .6, hem=985, pattern=side_panels('D0C0B0')); t.zip(1500, 1380); p = shorts(b, '3A3840', hem=640, shoe=70, pattern=mix(bands((652,), 5, '9A2A3A', None), sidestripe('9A2A3A', 6))); drawstring(b, p); shoes(b, 'sneaker', '5A2A34', '26242A'); return b
def rf185d():
    b, h, C = who('rf185d', 'M', 'dark', 0, up=28, smile=.4); hair(C, 'fade', '26201F'); t = tee(b, 'E8842A', fit=.9, hem=940, armband=raglan('34406E')); radio(b, t, 110, 1410); shorts(b, '34406E', hem=560, shoe=60, pattern=sidestripe('E8842A', 8)); sandals(b, '34406E', None, 'strappy'); return b


def rf186a():
    b, h, C = who('rf186a', 'W', 'dark', 5, up=34, smile=.2, brow='A8884A'); hair(C, 'curls', 'D8B870', side=14, top=20, nape=12); t = shirt(b, '4E6040', 'short', pattern=piping('D8703A', 78, (1450, 1385), 4), armband=armbands(b, (.52,), 6, 'D8703A', None)); t.pocket(98, 1345, (42, 44)); p = cargos(b, '46424A', belt=INK, buckle='C9C7CC', cuffed=False, hem='wellie', boots=0., ankles=False); meter(b, p, -150, 'E0702A'); shoes(b, 'wellie', '3E4238', '2A2C28'); return b
def rf186b():
    b, h, C = who('rf186b', 'Mh', 'fair', 5, up=34, smile=.7, age=.6, brow='4A4648'); hair(C, 'curls', '55525A', side=14, top=16, nape=14); goggles(C, True, 'C8B060', 'D8982E', 'D8982E'); t = shirt(b, '7E7C84', 'short', pattern=piping('D8982E', 78, (1450, 1385), 4), armband=armbands(b, (.52,), 6, 'D8982E', None)); t.pocket(98, 1345, (42, 44)); cargos(b, '3E3E48', belt=INK, buckle='C9C7CC', cuffed=False, hem='wellie', boots=0., ankles=False); shoes(b, 'wellie', '3E3E46', '2A2A30'); return b
def rf186c():
    b, h, C = who('rf186c', 'W', 'brown', 2, up=36, smile=.4, brow='A8803A'); hair(C, 'curls', 'E0B860', side=22, top=24, nape=26); t = shirt(b, '2E4EA8', 'rolled', buttons=GOLD); t.pocket(98, 1345, (42, 44)); cargos(b, '9A9298', belt=INK, buckle='C9C7CC', cuffed=False, hem='wellie', boots=0., ankles=False); shoes(b, 'wellie', '34344A', '26262E', trim='3A5AB8'); return b
def rf186d():
    b, h, C = who('rf186d', 'Mt', 'dark', 0, up=30, smile=.5, brow='2A1E1A'); hair(C, 'short curls', '4A2A20', top=14, side=8); t = shirt(b, '7A7886', 'short', tuck=False, hem=940); p = cargos(b, '46424A', cuffed=False, hem='wellie', boots=0., ankles=False); apron(b, t, 'A82A3A', 330, p=p); bow_back(b, t, 'A82A3A'); shoes(b, 'wellie', '3E3E44', '2A2A2E'); return b
