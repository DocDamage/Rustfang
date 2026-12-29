"""Deli counters, bike taxis, theatre tourists, doormen, Vegas revue, illusionists, casino acts, officiants, luxury shoppers, wedding guests."""
from dress import *
from extras import buttons2, cape, card, epaulettes, handbag, heels, kerchief, necklace, on, paper_hat, plumes, poncho, ruff, sandals, sash, scarf, straps, tote
from tops import band, helmet, peaked
from prints import brocade, frogs, fringe, palms, sequins, swirls
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a247_256 import vchev
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def deli(b, C, shirt_, ap, tie, low=560, hat=True, stripe='8AA08A', p_col='E4DEDC', pattern=None, edging=None):
    hat and paper_hat(C, stripe=stripe); t = shirt(b, shirt_, 'short'); p = slacks(b, p_col, belt=None, fit=1.2); apron(b, t, ap, low, p=p, pattern=pattern, edging=edging); bow_back(b, t, tie); shoes(b, 'low', INK); return t, p
def rf307a():
    b, h, C = who('rf307a', 'Wo', 'brown', 5, up=60, smile=.5, age=.7, brow='5A5658'); hair(C, 'curls', '6E6A6C', 1.05, side=12, top=6, nape=8); earrings(C, r=5); deli(b, C, 'EEE6E0', '2A5A38', '2A5A38', 600, stripe='2A5A38'); return b
def rf307b():
    b, h, C = who('rf307b', 'Mh', 'tan', 0, up=60, smile=.8); hair(C, 'crop', '4A2E22', 1.05); two = lambda c, P, b: (lambda m: lay(c, lin('8AC8A0'), 1.*m*(np.abs(((P[0]+13) % 52)-26) < 13)))(b.flat(P[2]) > 1110); deli(b, C, 'EEE6E0', '6A1E48', '8AC8A0', 600, stripe='8AC8A0', pattern=two); return b
def rf307c():
    b, h, C = who('rf307c', 'Wh', 'pale', 0, up=24, belly=True, smile=-.1); hair(C, 'bun', '34221E', 1.05); surgeon_cap(C, '2A4A60', 'B8543A'); earrings(C, r=4); deli(b, C, 'EEE8E2', 'F0EAE4', '2A4A60', 580, False); return b
def rf307d():
    b, h, C = who('rf307d', 'M', 'tan', 0, up=60, smile=.4); hair(C, 'crop', '34221E', 1.05); t, p = deli(b, C, 'EEE8E4', 'EEE4DA', '1E7A80', 440, stripe='1E7A80'); card(b, t, 92, 1370, face='C84A3A'); return b


def rider(b, C, hat, col, **k): helmet(C, hat, 'bike', INK); return jacket(b, col, open=0, under=None, collar='stand', hem=k.pop('hem', 945), glove=k.pop('glove', INK), zip=SILVER_, **k)
def rf308a():
    b, h, C = who('rf308a', 'Wo', 'tan', 5, up=30, smile=.2, age=.5, brow='6A6668'); hair(C, 'curls', '7A777C', 1.05, side=14, top=6, nape=12); t = rider(b, C, '7A1E30', '7E1E34', hem=900, pattern=side_panels('55525E', 84, 130)); fanny(b, on(b, t), '7A4028', 0); cargos(b, '45445A'); shoes(b, 'sneaker', '55525C', CREAM, stripe='8A8890'); return b
def rf308b():
    b, h, C = who('rf308b', 'M', 'pale', 0, up=30, smile=.5); hair(C, 'braid', '26201F', 1.05, low=40); rider(b, C, 'C8C4C8', '24503A', pattern=vchev('E8D8B8', 1290)); slacks(b, '3E3C44', belt=None, hem=110); shoes(b, 'sneaker', '8A8478', CREAM, stripe='4A4A50'); return b
def rf308c():
    b, h, C = who('rf308c', 'Wh', 'fair', 0, up=30, belly=True, smile=0.); hair(C, 'crop', '34221E', 1.05, line='woman'); helmet(C, '3A7AD0', 'bike', INK); tee(b, '46404A', tuck=False, hem=950, glove=INK, armband=armbands(b, (.6,), 9, '4A88D8', None)); hivis(b, 'D8E02E', 'B8B8C0', up=92); shorts(b, '463C40', hem=330, shoe=90); socks(b, '3E3A44', 170); shoes(b, 'sneaker', '6A88B0', CREAM, stripe='3A3A44'); return b
def rf308d():
    b, h, C = who('rf308d', 'Mt', 'dark', 0, up=30, smile=.6); hair(C, 'braid', '4A2A20', 1.05, low=220); rider(b, C, '4A4850', '34385A', pattern=yoke('C8602A', 1440)); slacks(b, '403E48', belt=None, hem=110); shoes(b, 'boot', '4A4850'); return b


def rf309a():
    b, h, C = who('rf309a', 'W', 'brown', 0, up=34, smile=.1); hair(C, 'bob', '26201F', low=40); earrings(C, r=7); tee(b, 'EEE6D8', tuck=True, pattern=stripes('34323E', 30, .3, False)); t = jacket(b, '2E3EA0', open=52, under=None, hem=900, fit=1.1, sleeve='rolled', zip=None, button=CREAM, pockets='chest'); jeans(b, '8E8A94', belt='6A4030', buckle=GOLD, roll='A8A4AC', hem=150); tote(b, t, 'E2D4B8', 1, mark='7A4AA8'); bangles(b); shoes(b, 'sneaker', '3A4AA8', CREAM, stripe=CREAM); return b
def rf309b():
    b, h, C = who('rf309b', 'M', 'fair', 5, up=30, smile=.7, age=.6, brow='5A4A40'); hair(C, 'crop', '6A5A50'); inner(b, 'E4DAC4', 'crew'); t = jacket(b, '34502E', open=40, under=None, collar='stand', hem=940, zip=GOLD); scarf(b, t, 'E8DCC0', stripes('24482E', 46, .5, False)); slacks(b, 'B89A62', belt=None, fit=1.2); shoes(b, 'sneaker', '7A4A34', CREAM); return b
def rf309c():
    b, h, C = who('rf309c', 'W', 'dark', 0, up=70, smile=.6); hair(C, 'afro', '1E1614'); earrings(C, r=6); tee(b, 'EEE6D8', tuck=True, pattern=stripes('34323E', 30, .25, False)); t = hoodie(b, 'C88A24', open=46, under=None, hem=900, sleeve='rolled', pocket=False); card(b, t, 6, 1230, ribbon=INK, col='6A2434'); jeans(b, '45434E', roll='7A7882', hem=150); bangles(b, '7A3E2A'); shoes(b, 'sneaker', 'E0C890', CREAM, stripe=GOLD); return b
def rf309d():
    b, h, C = who('rf309d', 'Mt', 'fair', 0, up=32, smile=.7, brow='6A3E2A'); hair(C, 'braid', '7A4A30', low=220); inner(b, '9AD0B0', 'crew', hem=980); t = jacket(b, '5E2448', open=44, under=None, hem=915, fit=1., sleeve='short', zip=None, button=CREAM, pockets='chest'); sling(b, t, '7A4030', (44, 26, 48), 1, 950); shorts(b, 'B8965E', hem=530, shoe=100); socks(b, WHITE_, 200); shoes(b, 'sneaker', '6A4A5E', CREAM, stripe='9AB08A'); return b


def greatcoat(b, col, trim, hem, shirt_=WHITE_, tie='26242A', belt=False, zs=(1240, 1160, 1080), cuff=None, legs=INK, lapel=None):
    u = inner(b, shirt_, 'shirt', 'shirt'); tie and necktie(b, u, tie); t = coat(b, col, hem, 0, None, 'lapel', fit=1.1, flare=22, button=None, ccol=lapel, armband=armbands(b, (1.8,), 6 if not cuff else 24, cuff or trim, None)); buttons2(t, zs, 54, GOLD, 9); belt and belt_over(b, t, col, trim, 1065, 14); slacks(b, legs, belt=None, pattern=None); shoes(b, 'low', BLACK, gloss=.7); return t
def rf310a():
    b, h, C = who('rf310a', 'Wt', 'brown', 0, up=40, smile=0., lipstick='7A2E3A'); hair(C, 'curls', '1E1816', 1.1, side=10, top=5, nape=8); peaked(C, '4A1E3E', strip='7A8A5A'); earrings(C, r=5); t = cadet(b, '4E2444', '8A9A6A', '4A2440', cuffs=None); buttons2(t, [1330, 1250, 1170, 1090], 54, GOLD, 9); epaulettes(b, t, 'D8A02E', 'B87A1E'); shoes(b, 'low', BLACK, gloss=.7); return b
def rf310b():
    b, h, C = who('rf310b', 'Mt', 'dark', 0, up=34, smile=.2); hair(C, 'crop', '8A5A34', 1.1); peaked(C, '24402E', strip='B86A2E'); greatcoat(b, '24422E', 'C87A2E', 560); return b
def rf310c():
    b, h, C = who('rf310c', 'Wo', 'fair', 5, up=34, smile=.7, age=.8, brow='7A777C'); hair(C, 'braid', '7A777C', 1.1, low=200); peaked(C, '34365A', strip='D8A02E'); t = greatcoat(b, '3E4066', GOLD, 700, belt=True, legs='3E4066'); poncho(b, '3E4066', 1230, .08, pattern=edge_bands_('D8A02E'), name='Capelet', over=t); return b
def edge_bands_(col): return lambda c, P, b, e: lay(c, lin(col), 1.*(e < 11))
def rf310d():
    b, h, C = who('rf310d', 'M', 'dark', 0, up=34, smile=.4); hair(C, 'curls', '26201F', 1.1, side=6, top=5, nape=6); peaked(C, '55525E', strip='7A1E2E'); t = greatcoat(b, '55525E', '8A2434', 850, tie='34303A', cuff='7A1E2E', legs='55525E', lapel='7A1E2E'); epaulettes(b, t, '7A1E2E', 'D8A02E'); return b


def deco(col, more=6): return lambda c, P, b: (lambda z, a: lay(c, lin(col), 1.*(np.abs(((a*more+.5) % 1)-.5) < .10)*(z > 1085)*(z < 1440)))(b.flat(P[2]), np.arctan2(np.abs(P[0]), np.abs(b.flat(P[2])-1060)+1)) and None
def rf311a():
    b, h, C = who('rf311a', 'W', 'brown', 0, up=36, smile=0., lipstick='7A2E34'); hair(C, 'curls', '34221E', side=5, top=28, nape=5); earrings(C, r=10); t = tank(b, '34305A', 'crew', .5, tuck=True, pattern=deco('D8A02E')); ruff(b, '3A3664'); slacks(b, '34305E', belt='D8A02E', buckle=GOLD, hem=110, pattern=sidestripe('D8A02E', 9)); bangles(b); shoes(b, 'boot', '34305A'); return b
def rf311b():
    b, h, C = who('rf311b', 'Mh', 'pale', 0, up=30, smile=.7); hair(C, 'curls', '26201F', side=6, top=22, nape=6); t = shirt(b, '1E4A3A', 'long', buttons=None, pattern=mix(deco('D8903A', 5), frogs('D8A02E', (1330, 1260, 1190, 1120), 40)), armband=armbands(b, (1.78,), 26, 'D8903A', None)); plumes(b, ('1E5A44', 'D8803A')); slacks(b, '403A40', belt=None, pattern=sidestripe('D8903A', 8), fit=1.1); shoes(b, 'low', BLACK, gloss=.7); return b
def rf311c():
    b, h, C = who('rf311c', 'Wh', 'dark', 0, up=34, belly=False, smile=.2, lipstick='7A2E34'); hair(C, 'short curls', '1E1614', top=20, side=5); earrings(C, r=9); t = tank(b, '5A5A2A', 'crew', .5, hem=900, pattern=mix(deco('E8A060', 5), fringe('E8B888', 1445, 1330), fringe('E8B888', 1010, 900)), gloss=.4); slacks(b, '5E5E2E', belt=None, fit=1.2, gloss=.4, pattern=sidestripe('E09A5A', 16)); bangles(b); shoes(b, 'loafer', 'D8A02E', gloss=.7); return b
def rf311d():
    b, h, C = who('rf311d', 'M', 'fair', 1, up=36, smile=1., brow='8A3E22'); hair(C, 'curls', 'A84E2A', side=16, top=24, nape=18); inner_ = shirt(b, WHITE_, 'short', collar='stand', buttons=GOLD); necktie(b, inner_, 'bow:D8606A'); t = coat(b, '1E4E5A', 480, 64, None, 'lapel', fit=.95, flare=40, ccol='D8707A', pattern=sequins('E8E0C8', 20, .18), button=GOLD); slacks(b, '1E4250', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b


def tails(b, col, vest, tie, legs, hem=520, lapel=None, pattern=None, cuff=None, edge=None):
    """Evening dress: waistcoat and bow tie under a long open coat."""
    slipover(b, vest, WHITE_, 'short', tie=tie, buttons=GOLD, hem=970); rim = bands((hem+10,), 6, edge, None) if edge else None
    t = coat(b, col, hem, 66, None, 'lapel', fit=.95, inner=18, flare=30, ccol=lapel, button=GOLD, pattern=mix(pattern, rim), armband=armbands(b, (1.8,), 24, cuff, None) if cuff else None)
    slacks(b, legs, belt=None); shoes(b, 'low', BLACK, gloss=.7); return t
def rf312a():
    b, h, C = who('rf312a', 'Wh', 'fair', 0, up=36, belly=False, smile=0., brow='3A2622'); hair(C, 'pixie', '4A2E2A', top=32, side=6); earrings(C, r=6); blazer(b, '34283A', WHITE_, None, open=40, button=GOLD, lapel='8A1E34', vest='8A1E30'); cape(b, '7E1A2C', 330, 'D8B070'); slacks(b, '3A2E3E', belt=None, fit=1.2); shoes(b, 'boot', '34202A', gloss=.6); return b
def rf312b():
    b, h, C = who('rf312b', 'M', 'fair', 0, up=4, smile=.4, brow='26201F'); tails(b, '4E2450', '8AC09A', 'bow:8AC09A', '3E3640', lapel='6A3A6E'); return b
def rf312c():
    b, h, C = who('rf312c', 'Wt', 'dark', 0, up=34, smile=0., lipstick='6E2A2E'); hair(C, 'curls', '1E1816', side=10, top=30, nape=7); earrings(C, r=6); b.shoulders(); b.arms(None, None); inner(b, WHITE_, 'shirt', 'shirt'); v = Top(b, 'Long waistcoat', '2A262E', hem=560, ease=1., inner=8, neck='vee', sleeve=None, tuck=False, open=0, flare=30, pattern=mix(lambda c, P, b: lay(c, lin('8E2028'), 1.*(np.abs(P[0]) < 58)*(P[1] > b.centre(P[2]))*(b.flat(P[2]) > 980)), frogs('D8A02E', (1240, 1180, 1120, 1060), 34), bands((572,), 5, 'D8A02E', None))); v.make(arms=False); joggers(b, '34303A', hem=120); watch(b, SILVER_, SILVER_); watch(b, SILVER_, SILVER_, left=False); shoes(b, 'boot', BLACK, gloss=.6); return b
def rf312d():
    b, h, C = who('rf312d', 'M', 'dark', 0, up=24, smile=.3); hair(C, 'braid', '1E1816', low=60); earrings(C, r=4); tails(b, '46302A', '4A302A', 'bow:4A7AC8', '3E3036', 500, '4A70B8', pattern=brocade('8A6A48', 74), cuff='4A70B8', edge='4A70B8'); return b


def rf313a():
    b, h, C = who('rf313a', 'W', 'fair', 0, up=36, smile=0., lipstick='A0303A'); hair(C, 'curls', '26201F', side=6, top=30, nape=6); earrings(C, r=8); t = blazer(b, '9A2626', INK, None, open=20, button=GOLD, collar=None, lapel='D8A85A', armband=lambda c, h_, a: lay(c, lin('E0C080'), .9*(np.abs(np.abs(a)-150) < 26)*(np.sin(h_*.75) > -.2))); wide_legs(b, '9A2626', 70, pattern=sidestripe('D8A85A', 8)); shoes(b, 'loafer', BLACK); return b
def rf313b():
    b, h, C = who('rf313b', 'M', 'tan', 5, up=30, smile=.7, age=.6, brow='4A3E3A'); hair(C, 'side', '6A6260', side=8); suit(b, '4A3024', WHITE_, 'bow:4A90E0', open=22, button=GOLD, lapel='5A9AE8', square=WHITE_, shoe=BLACK); return b
def rf313c():
    b, h, C = who('rf313c', 'Wh', 'tan', 1, up=36, belly=False, smile=0., brow='A8803E', lipstick='A8433E'); hair(C, 'curls', 'D8BC80', side=18, top=28, nape=14); earrings(C, r=7); t = blazer(b, '1E4A50', '1E4A50', None, open=18, button=GOLD, lapel='D8705A', collar=None, armband=armbands(b, (1.75,), 28, 'D8705A', None)); wide_legs(b, '1E4A50', 70); bustle(b, t); shoes(b, 'loafer', INK); return b
def bustle(b, t, col='1E5A60', edge='E0805A'):
    """Scalloped tiers hanging from the back of the waist."""
    z0 = b.belt+6; w = b.ring(b.belt)
    for i, low in enumerate((790, 640, 490)):
        z1 = b.real(low); half = 118+i*8
        def depth(P): return b.centre(b.crotch)+b.ring(b.crotch+60)[1]-70-(2-i)*9-.10*(z0-P[2])
        def scal(P): return z1+16*np.cos(P[0]*.085)**2*1.3
        b.add('Bustle %d' % i, lambda P, d=depth, s=scal, h=half: si(np.abs(P[1]-d(P)+.0014*P[0]**2*-1+4*np.cos(P[0]*.17))-4, np.maximum(np.maximum(P[2]-z0, s(P)-P[2]), np.abs(P[0])-h*(1-.25*ramp(P[2], z0-160, z0))), 4), (-half-20, w[1]-330, z1-10), (half+20, b.mid+20, z0+10), 2.6, lambda P, n, s=scal: scale_paint(P, s, col, edge), .35, 0., 'coat', 700, 1.)
def scale_paint(P, s, col, edge): c = np.tile(lin(col), (len(P[0]), 1)); lay(c, lin(col)*.55, .5*ramp(np.cos(P[0]*.17), .4, 1.)); lay(c, lin(edge), 1.*(P[2]-s(P) < 11)); return c
def rf313d():
    b, h, C = who('rf313d', 'Mt', 'pale', 1, up=34, smile=.5, brow='7A3420'); hair(C, 'curls', '9A3E22', side=10, top=26, nape=10); t = blazer(b, '6A1830', WHITE_, 'bow:7A1E30', open=26, button=None, lapel='3A3440', gloss=.45); slacks(b, '45434E', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b


def rf314a():
    b, h, C = who('rf314a', 'Wo', 'fair', 5, up=30, smile=.6, age=.8, brow='6A666A'); hair(C, 'bun', '6E6A70'); earrings(C, r=5); t = dress(b, '34365A', 200, 'crew', 'long', .6, 50, collar='stand'); t.buttons([1400, 1300, 1200, 1100, 1000, 900, 800, 700, 600, 500, 400], '4A4E7A', r=6); straps(b, t, 'E8DCC0', lambda c, u, z: (lambda q: (lay(c, lin('B8502E'), 1.*(np.hypot(u, q) < 12)), lay(c, lin('5A7A44'), 1.*(np.hypot(np.abs(u)-9, np.abs(q)-20) < 6))))(((z+36) % 72)-36) and None, 30, 520, None, 62, 'Stole', None); shoes(b, 'loafer', INK); return b
def rf314b():
    b, h, C = who('rf314b', 'Mh', 'tan', 0, up=4, smile=.6); suit(b, '9AD0B0', WHITE_, 'bow:1E9A8E', open=24, button=INK, lapel='3E3A44', square='1E9A8E', shoe=BLACK); return b
def rf314c():
    b, h, C = who('rf314c', 'W', 'tan', 1, up=32, smile=0., brow='6A2E20', lipstick='A0443A'); hair(C, 'bob', '94401F', low=46); earrings(C, r=7); suit(b, '24422E', 'EADFC8', None, open=26, button='D8803A', lapel='C8702E', shoe=BLACK, armband=armbands(b, (1.75,), 14, 'C8702E', None), pattern=yoke_flowers('D8803A')); return b
def yoke_flowers(col): return lambda c, P, b: (lambda z, x: lay(c, lin(col), 1.*(np.abs(z-1425-16*np.cos(x*.055)) < 4)*(np.abs(x) < 170)))(b.flat(P[2]), P[0])
def rf314d():
    b, h, C = who('rf314d', 'M', 'brown', 0, up=34, smile=.7); hair(C, 'curls', '34241F', side=7, top=28, nape=6); t = suit(b, '34305A', WHITE_, 'D8B060', trousers='3A3440', open=20, button=GOLD, lapel='34305A', shoe='5A3A2A', pattern=yoke_flowers('D8A050'), armband=armbands(b, (1.8,), 6, 'D8A050', None)); return b


def rf315a():
    b, h, C = who('rf315a', 'Wo', 'fair', 5, up=36, smile=.4, age=.4, brow='3A3436'); hair(C, 'curls', '4A464C', side=14, top=26, nape=8); earrings(C, r=7); t = shirt(b, '1E5070', 'short'); kerchief(b, t, 'D8642E', stripes(CREAM, 30, .3)); wide_legs(b, 'E8DCC4', 110, belt='7A4A2E', buckle=GOLD); bangles(b); shoes(b, 'loafer', '8A4A2A'); return b
def rf315b():
    b, h, C = who('rf315b', 'M', 'fair', 0, up=34, smile=.4); hair(C, 'curls', '34241F', side=7, top=28, nape=6); blazer(b, 'B87A3E', '1E8098', None, open=46, button='5A3A24'); slacks(b, '3E3C46', belt=INK, buckle=SILVER_); shoes(b, 'loafer', '2A2226', gloss=.6); return b
def rf315c():
    b, h, C = who('rf315c', 'Wh', 'dark', 1, up=34, belly=False, smile=0., brow='6A2418', lipstick='8E3A34'); hair(C, 'bob', '9A3A1E', low=40); earrings(C, r=8); t = shirt(b, 'E0CDA8', 'short', tuck=False, hem=880, buttons=GOLD, flare=16); t.pocket(98, 1340, (46, 48)); t.pocket(118, 960, (54, 50)); belt_over(b, t, 'D8C49A', GOLD, 1065); wide_legs(b, '7A1A28', 88); handbag(b, t, '6A1A28'); shoes(b, 'loafer', '7A2A1E'); return b
def rf315d():
    b, h, C = who('rf315d', 'M', 'brown', 0, up=32, smile=.3); hair(C, 'side', '26201F', side=8, top=26); suit(b, 'D0AE82', 'A8381E', None, open=46, button='6A4A2E', shoe='5A3424'); return b


def rf316a():
    b, h, C = who('rf316a', 'Wo', 'dark', 5, up=36, smile=.4, age=.4, brow='6A5A44'); hair(C, 'curls', 'B09468', side=14, top=26, nape=8); earrings(C, r=6); t = tank(b, '46424C', 'vee', .5, tuck=True, gloss=.4); sash(b, t, 'D8A02E', side=-1, half=32); wide_legs(b, '46424C', 90, gloss=.4); shoes(b, 'loafer', '6A4034'); return b
def rf316b():
    b, h, C = who('rf316b', 'M', 'fair', 0, up=32, smile=.5); hair(C, 'curls', '34241F', side=7, top=24, nape=6); shirt(b, '5A2048', 'short', tuck=False, hem=915, buttons=CREAM, pattern=palms('8AA890')); shorts(b, '46444E', hem=560, shoe=100); watch(b); shoes(b, 'sneaker', 'E8E4E4', CREAM); return b
def rf316c():
    b, h, C = who('rf316c', 'Wh', 'dark', 0, up=70, belly=False, smile=.9, lipstick='8E3A44'); hair(C, 'afro', '1E1614', side=30, top=36, nape=24); band(C, .82, '7AC8D8', 9, 10); earrings(C, 'D8D8E0', 8); t = tee(b, '34324A', 'vee', 'short', 1.1, tuck=True, gloss=.35); belt_over(b, t, '1E9AA8', SILVER_, 1065, 20); wide_legs(b, '34324A', 80, gloss=.35); shoes(b, 'loafer', '1E98A8', gloss=.6); return b
def rf316d():
    b, h, C = who('rf316d', 'M', 'fair', 5, up=4, smile=.6, age=.9, brow='6A5A50'); t = shirt(b, 'EADCC0', 'short'); necktie(b, t, '6A1A28', True); slacks(b, '6A1A28', belt='5A3A2A', buckle=GOLD); watch(b, GOLD, left=False); shoes(b, 'low', '4A2A24'); return b
