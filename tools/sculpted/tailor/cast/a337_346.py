"""Marina walks, metro, resort spa, exhibition hosts, carnival, samba, Rio beach, football supporters, surf teachers, cable cars."""
from dress import *
from extras import barefeet, bucket, card, cord, kerchief, on, plumes, sandals, sash, scarf, veil, whistle
from tops import baseball, brimmed, sun_visor
from prints import brocade, fringe, frogs, sequins
from cast.a118_126 import belt_over
from cast.a237_246 import drum
from cast.a247_256 import vchev
from cast.a307_316 import deco
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def rf337a():
    b, h, C = who('rf337a', 'W', 'fair', 0, up=32, smile=0.); hair(C, 'braid', '5A3828', low=240); earrings(C, r=5); t = dress(b, '2A4A38', 170, 'crew', None, .5, 80, shoe=60, pattern=mix(pleats(30, .35), bands((184,), 9, 'C8803A', None))); belt_over(b, t, 'C8803A', 'C8803A', 1080, 9); sandals(b, '7A4A34', None); return b
def rf337b():
    b, h, C = who('rf337b', 'M', 'tan', 5, up=32, smile=.4, age=.6, brow='A89A74'); hair(C, 'side', 'D0C4A0', side=8, top=24); t = shirt(b, '2A5236', 'short', tuck=False, hem=900, buttons=CREAM); t.pocket(100, 1345, (44, 46)); slacks(b, 'E4DAC4', belt=None, fit=1.1); shoes(b, 'loafer', '7A3E2A'); return b
def rf337c():
    b, h, C = who('rf337c', 'Wo', 'dark', 0, up=34, smile=.4, age=.4); hair(C, 'curls', '34302F', 1.05, side=18, top=6, nape=14); brimmed(C, 'D8B878', 'A83A2A', 84, 52); earrings(C, r=5); shirt(b, 'A83A2C', 'short', buttons=CREAM); wide_legs(b, 'CDB07E', 200, fold=.8); sandals(b, '7A4A30', None); return b
def rf337d():
    b, h, C = who('rf337d', 'Mt', 'brown', 0, up=32, smile=.7); hair(C, 'curls', '26201F', side=8, top=26, nape=6); polo(b, '34365E', trim='C8642E', ccol='C8642E', hem=920, pattern=mix(bands((1250,), 24, 'C8642E', None), bands((1205,), 22, CREAM, None))); shorts(b, 'C09E68', hem=520, shoe=100); shoes(b, 'sneaker', 'E0E0E8', CREAM, stripe='34365E'); return b


def rf338a():
    b, h, C = who('rf338a', 'Wo', 'fair', 5, up=36, smile=.4, age=.7, brow='5A5050'); hair(C, 'curls', '6A5E5C', side=8, top=28, nape=6); inner(b, 'EEE4D4', 'crew'); t = coat(b, '3E5236', 480, 54, None, 'shirt', fit=1.1, flare=30, button='2A3A24', sleeve='rolled', cuff='roll'); card(b, t, 6, 1200, ribbon='7A4030', col='7A2E2A'); joggers(b, 'BC9A6C', hem=150); sandals(b, '7A4A30', None); return b
def rf338b():
    b, h, C = who('rf338b', 'M', 'fair', 1, up=34, smile=.4, brow='7A3A22'); hair(C, 'bob', '9A4E2A', low=54); t = tee(b, 'EEE6DA', hem=950); backpack(b, t, '3E3E4A', (118, 64, 170), 1260); shorts(b, '45444E', hem=490, shoe=100, ease=(20, 24, 30, 36, 32)); socks(b, '3A3A44', 170); shoes(b, 'sneaker', '2E6A84', '2A2C34', stripe='4AB0C8'); return b
def rf338c():
    b, h, C = who('rf338c', 'W', 'tan', 1, up=36, smile=.2, brow='6A2E20'); hair(C, 'updo', '943E24'); earrings(C, SILVER_, 7); shirt(b, 'EADCC4', 'short'); wide_legs(b, '7E1E30', 210, pattern=pleats(24, .3), belt='5A2A24', buckle=GOLD); bangles(b); sandals(b, 'B07A4A', None); return b
def rf338d():
    b, h, C = who('rf338d', 'M', 'fair', 0, up=32, smile=.5); hair(C, 'curls', '1E1816', side=8, top=26, nape=7); t = shirt(b, '2A5476', 'short', tuck=False, hem=800, collar='stand', buttons=None, flare=14, armband=armbands(b, (.6,), 7, 'B8603A', None)); t.buttons([1430, 1385, 1340], CREAM, r=5); hip_bag(b, on(b, t), -160, '8A4A2E', GOLD, GOLD, (24, 16, 34), 40); slacks(b, 'C8AA7A', belt=None); shoes(b, 'sneaker', '34587A', CREAM, stripe=CREAM); return b


def spa(b, col, trim, legs, hem, shoe=INK, toggles=False, sleeve='short'):
    """A side-fastened tunic with a standing collar."""
    edge = lambda c, P, b: (lambda z, f: lay(c, lin(trim), 1.*f*np.where(z > 1330, np.abs(P[0]-(1455-z)*.62) < 5, np.abs(P[0]-78) < 5)))(b.flat(P[2]), P[1] > b.centre(P[2])) and None
    t = shirt(b, col, sleeve, tuck=False, hem=hem, collar='stand', ccol=trim, buttons=None, flare=14, pattern=edge, armband=armbands(b, (.6 if sleeve == 'short' else .98,), 9, trim, None)); slacks(b, legs, belt=None, fit=1.1); shoes(b, 'loafer', shoe); return t
def rf339a():
    b, h, C = who('rf339a', 'Wt', 'fair', 0, up=4, smile=0.); spa(b, '36324E', 'C87A34', '36324E', 850); return b
def rf339b():
    b, h, C = who('rf339b', 'Mt', 'fair', 0, up=32, smile=.5); hair(C, 'curls', '26201F', side=10, top=28, nape=7); spa(b, 'EEE6DE', '7A1E34', '5E5A64', 840); return b
def rf339c():
    b, h, C = who('rf339c', 'Wo', 'dark', 5, up=36, smile=.1, age=.9, brow='6A6668'); hair(C, 'bun', '8A5A48'); earrings(C, r=5); t = spa(b, 'EADFC4', '2A5234', '2A5234', 780, '3A5A34', sleeve='three'); cord(b, t, '2A5234', 90, 230, 1075); bangles(b); return b
def rf339d():
    b, h, C = who('rf339d', 'M', 'dark', 0, up=28, smile=.3); hair(C, 'short curls', '1E1614', top=18, side=6); t = shirt(b, '24482E', 'short', tuck=False, hem=840, collar='stand', ccol='24482E', buttons=None, armband=armbands(b, (.6,), 6, 'B8763A', None)); t.zip(1450, col='1A3422'); slacks(b, '24482E', belt=None); shoes(b, 'loafer', '4A3024'); return b


def rf340a():
    b, h, C = who('rf340a', 'Wh', 'brown', 0, up=34, belly=False, smile=0.); hair(C, 'short curls', '1E1614', top=24, side=5); earrings(C, r=5); t = blazer(b, '3A3660', 'E4DCE0', None, open=30, button=GOLD, pattern=bands((850,), 5, 'D8A050', None)); kerchief(b, t, 'B88A3A'); card(b, t, 6, 1240, ribbon='D8D8E0'); slacks(b, '3A3660', belt=None, fit=1.2); shoes(b, 'loafer', INK, gloss=.6); return b
def rf340b():
    b, h, C = who('rf340b', 'Mh', 'fair', 0, up=28, smile=.4); hair(C, 'side', '26201F', side=7); t = blazer(b, '6A6438', 'EEE4D4', None, open=26, button='4A4626', square='D8702E'); card(b, t, 6, 1240, ribbon='D8602E'); slacks(b, '45404A', belt=None, fit=1.2); shoes(b, 'low', BLACK); return b
def rf340c():
    b, h, C = who('rf340c', 'Wo', 'dark', 5, up=36, smile=0., age=.5, brow='6A5E50'); hair(C, 'curls', 'A08E74', side=14, top=26, nape=8); earrings(C, SILVER_, 6); t = blazer(b, '4A2E26', '5A98D8', None, open=26, button='2A1A16', hem=760, armband=armbands(b, (1.94,), 8, '5A98D8', None)); card(b, t, 6, 1220, ribbon='C8C8D0'); slacks(b, '4A2E26', belt=None); shoes(b, 'loafer', '6A3E2E', gloss=.5); return b
def rf340d():
    b, h, C = who('rf340d', 'M', 'tan', 0, up=26, smile=.6); hair(C, 'bun', '26201F', top=12, side=8); t = cadet(b, '8A1E2C', 'EADCC8', 'B0A294', hem=850, buttons='C8C4C0'); card(b, t, 98, 1330); shoes(b, 'low', '5A3424'); return b


def carnival(b, top, trim, legs, cols=None, pattern=None, hem=900, neck='crew', glitter='F4E0A0'):
    t = tank(b, top, neck, .5, hem=hem, trim=trim, gloss=.4, pattern=mix(pattern, sequins(glitter, 16, .16))); cols and plumes(b, cols); return t
def rf341a():
    b, h, C = who('rf341a', 'W', 'fair', 1, up=40, smile=.8, brow='A8803E', lipstick='B8505A'); hair(C, 'updo', 'D8B870'); earrings(C, r=7); t = carnival(b, '6A4A1E', GOLD, INK, ('E0A42E', '3E3A48'), mix(brocade('E0B040', 60), deco('F0C860', 6)), 960); skirt(b, 'D8A02E', 640, 90, pattern=mix(fringe('B87A1E', 1010, 900), fringe('B87A1E', 880, 760), pleats(34, .4)), shoe=60); bangles(b); shoes(b, 'loafer', 'D8A02E', gloss=.6); return b
def rf341b():
    b, h, C = who('rf341b', 'Mt', 'brown', 0, up=28, smile=.8); hair(C, 'short curls', '1E1614', top=18, side=6); tank(b, '1E5A68', 'crew', .4, tuck=True); v = Top(b, 'Beaded waistcoat', '7A4A2E', hem=990, ease=1., inner=9, neck='vee', sleeve=None, open=30, tuck=False, pattern=mix(deco('D8602E', 9), deco('E8DCC0', 4), sequins('F0D890', 13, .3))); v.make(arms=False); slacks(b, '1E4E64', belt=None, fit=1.1, pattern=sidestripe('D8702E', 9)); watch(b, 'D8C49A', 'D8C49A'); watch(b, 'D8C49A', 'D8C49A', left=False); shoes(b, 'low', BLACK, gloss=.6); return b
def rf341c():
    b, h, C = who('rf341c', 'Wh', 'tan', 1, up=34, belly=False, smile=0., brow='6A2E20', lipstick='A0403A'); hair(C, 'wavy', '9A4226', low=40); earrings(C, r=7); t = carnival(b, '1E4A2E', GOLD, INK, None, brocade('E8CC80', 70), 980); belt_over(b, t, 'D8A02E', 'F0C860', 1065, 18); skirt(b, '2A5A38', 520, 100, pattern=mix(stripes('D8A84A', 60, .4), stripes('C8622E', 60, .16)), shoe=60); shoes(b, 'loafer', 'D8A02E', gloss=.6); return b
def rf341d():
    b, h, C = who('rf341d', 'M', 'dark', 1, up=28, smile=.7, brow='A08A54'); hair(C, 'short curls', 'D0B878', top=18, side=6); t = shirt(b, 'A02A22', 'short', collar='stand', buttons=None, pattern=mix(brocade('E0B868', 76), sequins('F0D890', 15, .15))); plumes(b, ('C8D0DC', 'E0B868'), 7, 200, .5); belt_over(b, t, 'E0D0B0', SILVER_, 1055, 16); slacks(b, 'A02A22', belt=None, fit=1.15, pattern=mix(brocade('E0B868', 96), sidestripe('E0B868', 12))); shoes(b, 'loafer', '8A2A22'); return b


def zigzag(a, b_, z=1420): return lambda c, P, b: (lambda q: (lay(c, lin(a), 1.*(np.abs(q) < 26)), lay(c, lin(b_), 1.*(np.abs(q-10*np.abs(((P[0]/22.) % 2)-1)*2+10) < 5))))(b.flat(P[2])-z) and None
def zigarm(a, b_): return lambda c, h, an: (lambda q: (lay(c, lin(a), 1.*(np.abs(q) < 22)), lay(c, lin(b_), 1.*(np.abs(q-9*np.sin(np.radians(an)*7)) < 4.5))))(h-.52*ARM) and None
ARM = 300.
def rf342a():
    b, h, C = who('rf342a', 'W', 'dark', 0, up=36, smile=0.); hair(C, 'pixie', '34221E', top=34, side=6); earrings(C, r=9); polo(b, 'D8962A', tuck=True, trim='5A5E80', ccol='5A5E80', armband=zigarm('E8DCC4', '4A4E78')); p = joggers(b, '34345A', 'D8962A', hem=100); tambourine(b, p); shoes(b, 'sneaker', 'E4DCCC', CREAM, stripe='4A4A6A'); return b
def tambourine(b, p, x=-1):
    z = b.real(930); w = b.ring(z)[0]*.96+16; f = b.centre(z)+20; r = 72; t = np.linspace(0, 2*np.pi, 50); ring = lambda q, o=0: np.c_[0*t-(w+14+o), f+q*np.cos(t), z-40+q*np.sin(t)]
    b.rope('Tambourine rim', [(ring(r), 11.)], 'B8803E', .5, 0., 'hips', 500, 1., sides=8); b.add('Tambourine skin', lambda P: np.maximum(np.hypot(P[1]-f, P[2]-z+40)-r, np.abs(P[0]+w+16)-3), (-w-26, f-r-6, z-46-r), (-w-6, f+r+6, z-34+r), 1.8, 'EADFC4', .3, 0., 'hips', 160, 1.); b.rope('Jingles', [(np.array([[-(w+24), f+(r+3)*np.cos(a), z-40+(r+3)*np.sin(a)], [-(w+4), f+(r+3)*np.cos(a), z-40+(r+3)*np.sin(a)]]), 8.) for a in np.linspace(0, 6.28, 7)[:-1]], 'D8C480', .8, 1., 'hips', 200, 1., sides=10)
def rf342b():
    b, h, C = who('rf342b', 'M', 'fair', 0, up=28, smile=.9); hair(C, 'bun', '26201F', top=14, side=8); t = shirt(b, '3A363E', 'short', tuck=False, hem=950, buttons=GOLD, armband=zigarm('D89A2E', '3A3038'), pattern=piping('D89A2E', 40, (1440, 950), 4)); p = slacks(b, '403C44', belt=None, pattern=sidestripe('D89A2E', 9)); harness(b, t, p, '9A9AA4', loops=False, thighs=False); shoes(b, 'low', BLACK, gloss=.6); return b
def rf342c():
    b, h, C = who('rf342c', 'Wo', 'tan', 5, up=36, smile=0., age=.8, brow='A8926A'); hair(C, 'curls', 'C8B088', side=18, top=26, nape=14); earrings(C, r=5); shirt(b, 'A03A2A', 'short', pattern=zigzag('E8D8B4', '2A5A5A', 1385), armband=armbands(b, (.56,), 14, 'E8D8B4', None)); p = slacks(b, 'C8A46C', belt='6A3A2A', buckle=GOLD, fit=1.2); hip_bag(b, p, -165, '6A3A2A', GOLD, GOLD, (38, 24, 46), 14); shoes(b, 'sneaker', '7A3A34', CREAM, stripe='2A5A5A'); return b
def rf342d():
    b, h, C = who('rf342d', 'M', 'dark', 0, up=32, smile=.5); hair(C, 'curls', '1E1614', side=7, top=24, nape=6); t = shirt(b, '24502E', 'short', tuck=False, hem=930, ccol='DCD0A0', buttons='1A3A22', armband=zigarm('E0D4A8', '4A7A4A')); woven(b, t); slacks(b, 'E8E0CC', belt=None, pattern=sidestripe('24502E', 8)); shoes(b, 'sneaker', '24502E', CREAM); return b
def woven(b, t): sash(b, t, 'E0D4A8', ('4A7A4A', 'A8803E'), side=-1, half=22)


def rf343a():
    b, h, C = who('rf343a', 'Wt', 'fair', 0, up=30, smile=.1, lipstick='B8504A'); hair(C, 'twin', '1E1816', 1.05, low=190); brimmed(C, 'D8B874', 'D8962A', 88, 48); t = tee(b, 'D8962A', tuck=True); p = shorts(b, '6E6A74', hem=580, shoe=60, ease=(18, 20, 26, 32, 28)); half_apron(b, '2A6A74', 700); bow_back(b, t, '2A6A74'); hip_bag(b, on(b, t), -172, 'D8962A', '8A5A24', '8A5A24', (40, 30, 48), 30); sandals(b, '4A342A', None); return b
def rf343b():
    b, h, C = who('rf343b', 'Mt', 'brown', 5, up=26, smile=.6, age=.6); hair(C, 'buzz', '4A464A', 1.1); baseball(C, 'EADFC4', '24502E'); neck_flap(b, C); t = polo(b, '24502E', tuck=True, trim=CREAM, ccol='24502E'); shorts(b, '24482E', hem=470, shoe=60, ease=(20, 24, 30, 34, 30)); half_apron(b, 'EADFC4', 620); bow_back(b, t, 'EADFC4'); sandals(b, '5A3A2A', None); return b
def neck_flap(b, C, col='EADFC4'):
    """Cloth hanging from the back of a cap over the neck."""
    m = b.mid-6; z1 = float(C.at(np.array(1.35), np.array(3.1), 8)[2])-14; z0 = b.real(1486); r = 98*C.k
    b.add('Neck flap', lambda P: si(np.abs(np.hypot(P[0], P[1]-m)-r-8+.05*(z1-P[2])-4*np.sin(np.arctan2(P[0], m-P[1])*7)*np.clip((z1-P[2])/90, 0, 1))-3, np.maximum(np.maximum(P[2]-z1, z0-P[2]), P[1]-m+16), 3), (-r-70, m-r-80, z0-8), (r+70, m+30, z1+8), 2.4, col, .15, 0., 'head', 700, 1.)
def rf343c():
    b, h, C = who('rf343c', 'Wo', 'tan', 5, up=28, smile=.4, age=.8, brow='6A5E54'); hair(C, 'bun', '6A6058', 1.05); brimmed(C, 'D0AC6C', '3E4070', 78, 50); t = tank(b, 'D8A850', 'crew', .6, tuck=True); shorts(b, 'BCA078', hem=440, shoe=60); half_apron(b, '3E4470', 560); bow_back(b, t, '3E4470'); sling(b, t, '34385E', (42, 28, 46), 1, 930, strap='34385E'); sandals(b, '6A4230', None); return b
def rf343d():
    b, h, C = who('rf343d', 'Mt', 'fair', 5, up=28, smile=.7, age=.8, brow='8A8684'); hair(C, 'curls', '8E8A8E', 1.05, side=14, top=6, nape=10); brimmed(C, 'D0A868', '5A2048', 72, 50); t = tank(b, '7ACAA0', 'tank', .8, hem=960); backpack(b, t, '7AC8A0', (150, 76, 130), 1250, strap='5A2048'); shorts(b, '5E2048', hem=490, shoe=60); sandals(b, '4A342A', None); return b


def supporter(b, col, stripe, legs, wide=70, trim=None, neck='vee', hem=930, shoe=None, sock=WHITE_, low=520, cut=None): t = tee(b, col, neck, 'short', .9, hem=hem, trim=trim, pattern=stripes(stripe, wide, .5) if stripe else None); shorts(b, legs, hem=low, shoe=110, pattern=sidestripe(cut, 7) if cut else None); return t
def rf344a():
    b, h, C = who('rf344a', 'Wh', 'fair', 5, up=36, belly=False, smile=.8, age=.7, brow='4A464A'); hair(C, 'curls', '55525A', side=18, top=26, nape=14); earrings(C, r=5); t = supporter(b, '7A7C54', '5A2048', '4E1E40', 74, CREAM, low=440); scarf(b, t, '2A6A3A', stripes('E0C02E', 90, .4, False)); socks(b, WHITE_, 230, rings=('5A8A5A',)); shoes(b, 'sneaker', '6A3A5A', CREAM, stripe=CREAM); return b
def rf344b():
    b, h, C = who('rf344b', 'M', 'fair', 0, up=30, smile=.5, brow='6A3A26'); hair(C, 'crop', '7A4228'); tee(b, '4A5224', 'crew', fit=.9, hem=940, trim=CREAM, pattern=vchev('E08A3E', 1290)); shorts(b, '45404A', hem=530, shoe=100); shoes(b, 'sneaker', '5A6A34', CREAM, stripe='D8762E'); return b
def rf344c():
    b, h, C = who('rf344c', 'Wh', 'dark', 0, up=30, belly=True, smile=.4); hair(C, 'bun', '26201F'); earrings(C, r=8); t = supporter(b, '1E8088', '2E4450', '463A42', 60, 'E0604E', low=600, cut='E0604E'); woven(b, t); socks(b, '1E5A64', 250, rings=('E0604E', 'E0604E')); shoes(b, 'sneaker', '2A6A74', CREAM, stripe='E0805A'); return b
def rf344d():
    b, h, C = who('rf344d', 'M', 'fair', 0, up=26, smile=.6); hair(C, 'curls', '34221E', 1.05, side=14, top=6, nape=12); bucket(C, '9A2A3A', 'E8DCD4', 46); supporter(b, '6A6C88', '8E2438', '5E607E', 84, WHITE_, cut='8E2438'); socks(b, WHITE_, 200); shoes(b, 'sneaker', '7A5A74', CREAM, stripe='8E2438'); return b


def rf345a():
    b, h, C = who('rf345a', 'Wt', 'tan', 0, up=34, smile=0.); hair(C, 'locks', '8A3E26', low=120); earrings(C, r=6); t = rash(b, 'D8962A', '3E3E6A', arm='3E3E6A', legs='3E3E6A', low=570, line='D8962A'); whistle(b, t, ribbon=INK); barefeet(b); return b
def rf345b():
    b, h, C = who('rf345b', 'Mt', 'dark', 5, up=30, smile=.7, age=.8, brow='6A666A'); hair(C, 'short curls', '6A686E', top=18, side=6); rash(b, '24502E', None, arm='DCD0A8', legs='3E3E44', low=520, line='DCD0A8', neck='shirt'); watch(b); shoes(b, 'ankle', INK, tall=120); return b
def rf345c():
    b, h, C = who('rf345c', 'W', 'fair', 0, up=36, smile=0.); hair(C, 'pixie', '4E2C22', top=34, side=6); earrings(C, r=4); rash(b, 'A83A2A', None, arm='C8965E', legs='45404A', low=560, line='D8703A'); barefeet(b); return b
def rf345d():
    b, h, C = who('rf345d', 'M', 'fair', 0, up=26, smile=.4); hair(C, 'twin', '26201F', 1.05, low=60); brimmed(C, 'D0BC90', '3A6A3E', 70, 50); rash(b, '1E4A3A', None, legs='1E4A3A', low=490, line='C8662E', neck='shirt'); barefeet(b); return b


def rf346a():
    b, h, C = who('rf346a', 'W', 'dark', 0, up=36, smile=0.); hair(C, 'curls', '4A2A22', side=16, top=26, nape=12); earrings(C, r=6); t = shirt(b, '6A1E30', 'short', collar='stand', buttons=None, pattern=yoke('B8A08A', 1445), armband=armbands(b, (.6,), 6, 'D8C4A8', None)); t.zip(1450, col=SILVER_); p = slacks(b, '9A8470', belt='5A3428', buckle=GOLD); hip_bag(b, p, -155, INK, '4AA0A0', '4AA0A0', (26, 20, 46), 18); shoes(b, 'boot', INK); return b
def rf346b():
    b, h, C = who('rf346b', 'M', 'fair', 5, up=30, smile=.7, age=.8, brow='5A585C'); hair(C, 'side', '6E6C72', side=8, top=22); shirt(b, '9AA8E0', 'short', tuck=False, hem=990); v = Top(b, 'Attendant waistcoat', '34385E', hem=930, ease=1.3, inner=12, neck='shirt', sleeve=None, tuck=False, pattern=yoke('D8702E', 1410)); v.make(arms=False); v.collar('stand', '34385E'); v.zip(1450, col=SILVER_); slacks(b, '34385A', belt=None, fit=1.15); shoes(b, 'low', BLACK); return b
def rf346c():
    b, h, C = who('rf346c', 'W', 'tan', 1, up=34, smile=.1, brow='6A2E20'); hair(C, 'bob', '9A4022', low=34); sun_visor(C, '7A1E34'); polo(b, '7E1E38', tuck=True, trim=CREAM, ccol='7E1E38', pattern=yoke('55525E', 1445)); slacks(b, '55525C', belt='6A3428', buckle=GOLD); shoes(b, 'low', INK); return b
def rf346d():
    b, h, C = who('rf346d', 'Mt', 'dark', 5, up=22, smile=.4, age=.4); hair(C, 'braid', '26201F', low=20); t = shirt(b, '8A9468', 'short', pattern=yoke('5A2444', 1420), ccol='8A9468', armband=armbands(b, (.58,), 10, '5A2444', None)); card(b, t, 96, 1330); radio(b, t, -120, 1430); p = cargos(b, '46304A', belt=INK, buckle=SILVER_, cuffed=False, hem=66); watch(b); shoes(b, 'boot', INK); return b
