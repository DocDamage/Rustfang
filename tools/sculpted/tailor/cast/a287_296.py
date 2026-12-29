"""Dance teachers, bowling leagues, arcade staff, aquatics, submariners, shipyard, lobster boats, researchers, dairy and orchard."""
from dress import *
from extras import barefeet, card, cord, ear_defenders, flat_cap, goggles, kerchief, medal, on, straps, weld_mask, whistle
from tops import baseball, beanie, brimmed
from prints import spots
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a257_266 import wellies
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))

sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def wrapped(b, col, trim, sleeve, hem=940):
    """A wrap top: one front laid across the other and tied at the side."""
    def cross(c, P, b):
        z = b.flat(P[2]); e = P[0]-(z-1190)*.42; front = P[1] > b.centre(P[2]); lay(c, lin(trim), 1.*front*(np.abs(e) < 6)*(z > 1085))
        lay(c, lin(col)*.5, .5*front*ramp(np.abs(e+13), 9, 1)*(z > 1085))
    t = tee(b, col, 'vee', sleeve, .8, hem=hem, trim=trim, pattern=cross); cord(b, t, trim, 74, 170, 1085); return t
def rf287a():
    b, h, C = who('rf287a', 'Wh', 'brown', 0, up=36, belly=False, smile=0.); hair(C, 'curls', '1E1816', side=6, top=26, nape=5); earrings(C); wrapped(b, '2E4A34', 'B0603A', 'three', 960); joggers(b, '4A4652', hem=300); shoes(b, 'loafer', '26242A', BLACK); return b
def rf287b():
    b, h, C = who('rf287b', 'Mt', 'brown', 0, up=28, smile=.6); hair(C, 'short curls', '26201F', top=16, side=8); tee(b, '7E1E30', tuck=True, fit=.65); p = joggers(b, '55525E', '8A2A3E', hem=110); shoes(b, 'loafer', '26242A', BLACK); return b
def rf287c():
    b, h, C = who('rf287c', 'Wh', 'dark', 5, up=36, belly=True, smile=.8, age=.5, brow='3A3436'); hair(C, 'curls', '4A464C', side=14, top=24, nape=12); earrings(C, r=7); wrapped(b, '2A4260', 'C8683A', 'short', 900); leggings(b, INK, hem=110); socks(b, 'C8562E', 330, 90, rings=('A84426', 'A84426', 'A84426')); shoes(b, 'loafer', '26242A', BLACK); return b
def rf287d():
    b, h, C = who('rf287d', 'Mh', 'fair', 5, up=28, smile=.5, age=.6, brow='4A4648'); hair(C, 'twin', '55525A', low=230); hoodie(b, '1E5458', sleeve=None, zip=True, hem=930); joggers(b, '403E48', '2A8A88', hem=100); shoes(b, 'sneaker', '5A2A34', INK, stripe='C84A4A'); return b


def bowl(b, col, stripe, legs, tuck=False, collar=None, belt=None, zs=(1500, 900), x=(48, 82), edge=None, **k):
    bars = lambda c, P, b: (lay(c, lin(stripe), 1.*(np.abs(P[0]) > x[0])*(np.abs(P[0]) < x[1])*(P[1] > b.centre(P[2]))), edge and lay(c, lin(edge), 1.*(np.abs(np.abs(P[0])-x[1]-8) < 8)*(P[1] > b.centre(P[2])))) and None
    t = shirt(b, col, 'short', tuck=tuck, hem=1010 if tuck else 900, pattern=bars, ccol=collar or col, **k); p = slacks(b, legs, belt=belt, fit=1.15); return t, p
def rf288a():
    b, h, C = who('rf288a', 'W', 'tan', 0, up=32, smile=0.); hair(C, 'braid', '5A3024', low=230); earrings(C, r=5); bowl(b, '46424A', 'E0A42E', '46424C', True, 'E0A42E', '46424C', armband=armbands(b, (.6,), 5, 'E8D8B8', None)); watch(b, BLACK, BLACK, left=False); shoes(b, 'sneaker', 'E8DCC0', CREAM, stripe='E0A42E'); return b
def rf288b():
    b, h, C = who('rf288b', 'Mt', 'brown', 0, up=4, smile=.2); bowl(b, '1E4430', 'E8DCC4', '3A3A3E', edge='C8682E'); shoes(b, 'sneaker', '24402E', CREAM, stripe='E8DCC4'); return b
def rf288c():
    b, h, C = who('rf288c', 'Wh', 'tan', 5, up=36, belly=False, smile=.8, age=.4, brow='A8884E'); hair(C, 'curls', 'D0B07A', side=20, top=26, nape=16); earrings(C, r=6); t, p = bowl(b, 'A02E28', 'EADCC0', '42383C'); kerchief(b, t, 'E8DCC4', stripes('A83A30', 18, .4), size=.8); shoes(b, 'sneaker', 'A83A34', CREAM, stripe='EADCC0'); return b
def rf288d():
    b, h, C = who('rf288d', 'M', 'fair', 1, up=34, smile=.7, age=.3, brow='A8803E'); hair(C, 'side', 'D8B868', side=8, top=26); bowl(b, '5A2444', '8AD0A0', '3E3A40', True, belt=INK); watch(b); shoes(b, 'sneaker', '4A2A34', CREAM, stripe='EADCC0'); return b


def rf289a():
    b, h, C = who('rf289a', 'W', 'tan', 0, up=36, smile=0.); hair(C, 'wavy', '3E2622', low=130); earrings(C); dots = mix(spots('C8385A', 66, 9), spots('7AC8A0', 47, 5)); vested(b, '5A2444', '8AC8A0', None, 'short', legs='5A2444', hem=950, pattern=dots); hip_bag(b, b.trousers, -165, '7A4A2E', GOLD, GOLD, (32, 22, 42), 10); shoes(b, 'sneaker', '8AC0A0', CREAM); return b
def rf289b():
    b, h, C = who('rf289b', 'M', 'fair', 5, up=30, smile=.5, age=.8, brow='6A6664'); hair(C, 'curls', 'A89A84', side=8, top=20, nape=6); point = lambda c, P, b: (lambda e: (lay(c, lin('5E6078'), 1.*(e > 0)), lay(c, lin('5AC0B8'), 1.*(np.abs(e) < 4))))(b.flat(P[2])-1395+.22*np.abs(P[0])) and None; shirt(b, '7E1E30', 'short', pattern=point, buttons=CREAM, armband=armbands(b, (.6,), 6, '5AC0B8', None)); p = slacks(b, '55525C', belt=INK, buckle=GOLD); hip_bag(b, p, -160, INK, GOLD, GOLD, (30, 20, 36), 10); shoes(b, 'sneaker', '3A3034', INK, stripe=GOLD); return b
def rf289c():
    b, h, C = who('rf289c', 'Wh', 'brown', 0, up=36, belly=True, smile=.9); hair(C, 'curls', '1E1816', side=18, top=26, nape=14); earrings(C, r=8); t = shirt(b, '1E5E68', 'short', ccol='E0707A', pattern=piping(CREAM, 76, (1440, 1000), 3), armband=armbands(b, (.56,), 16, 'E0707A', None)); [medal(b, t, x, z, c) for x, z, c in ((92, 1370, 'E0B040'), (120, 1345, 'E07A5A'))]; p = joggers(b, '463A40', hem=130); hip_bag(b, p, -175, 'D8606E', GOLD, GOLD, (38, 24, 42), 10); shoes(b, 'sneaker', 'D8707A', CREAM); return b
def rf289d():
    b, h, C = who('rf289d', 'M', 'fair', 0, up=36, smile=.7, brow='6A2E20'); hair(C, 'curls', '8E3A22', side=8, top=30, nape=6); shirt(b, '3E3C46', 'short', ccol='E0A42E', buttons=GOLD, armband=lambda c, h_, a: lay(c, lin('E0A42E'), 1.+0*h_) or lay(c, lin('B87A20'), .8*((np.sin(h_*.16)*np.sin(np.radians(a)*5+h_*.07)) > .55))) ; p = slacks(b, '3E3A44', belt=INK, buckle=SILVER_); hip_bag(b, p, -155, '7A3E2A', INK, INK, (36, 24, 42), 10); shoes(b, 'sneaker', 'D8A02E', INK, stripe=INK); return b


def rf290a():
    b, h, C = who('rf290a', 'W', 'tan', 0, up=32, smile=0.); hair(C, 'wavy', '34221E', low=120); t = rash(b, '55284A', None, 'long', legs='55284A', low=580, neck='shirt', line='B8A8B4', zip=SILVER_); whistle(b, t, ribbon=INK); barefeet(b); return b
def rf290b():
    b, h, C = who('rf290b', 'Mh', 'dark', 5, up=22, smile=.4, age=.8, brow='8A8684'); hair(C, 'buzz', '6A686A', 1.1); flat_cap(C, '6A7A4A'); t = tee(b, '55284E', fit=1., hem=920, pattern=side_panels('7A8A54', 92, 140)); whistle(b, t); shorts(b, '3E3A42', hem=560, shoe=60, pattern=sidestripe('8A9A5E', 7)); sandals(b, '5A6A3E', None); return b
def rf290c():
    b, h, C = who('rf290c', 'Wt', 'tan', 1, up=36, smile=.8, brow='A8803E'); hair(C, 'curls', 'D0AC68', side=14, top=28, nape=8); t = tee(b, '2A3E9A', 'crew', fit=.6, hem=970, pattern=side_panels('B8B8C4', 84, 124)); whistle(b, t); shorts(b, '2A3E9A', hem=590, shoe=120, ease=(12, 12, 14, 16, 14), pattern=side_panels('B8B8C4', 130, 400)); p = on(b, t); [hip_bag(b, p, x, 'B8BCC8', '2A3E9A', '2A3E9A', (30, 24, 34), -10) for x in (-160, -88, 88, 160)]; shoes(b, 'ankle', '2A3A5A', tall=120); return b
def rf290d():
    b, h, C = who('rf290d', 'M', 'fair', 0, up=32, smile=.4); hair(C, 'fade', '2A201F', top=26, side=5); rash(b, '34344E', 'D8702A', 'short', arm='D8702A', legs='34344E', low=560, neck='shirt', zip=SILVER_); barefeet(b); return b


def boiler(b, col, line=None, sleeve='long', boot=INK, **k): r = coverall(b, col, sleeve=sleeve, cargo=k.pop('cargo', False), hem=70, boots=.98, pattern=(lambda c, P, b: lay(c, lin(line), 1.*(np.abs(b.flat(P[2])-1448) < 4))) if line else None, **k); shoes(b, 'boot', boot); return r
def rf291a():
    b, h, C = who('rf291a', 'Wo', 'brown', 5, up=26, smile=.2, age=.8, brow='5A565A'); hair(C, 'bob', '6A666C', 1.05, low=44); beanie(C, '6A2E50'); boiler(b, '34385E', '5A7A8A'); return b
def rf291b():
    b, h, C = who('rf291b', 'M', 'brown', 0, up=22, smile=.4); hair(C, 'braid', '1E1816', low=20); ear_defenders(C, '2E6A7A'); boiler(b, '34406E', '2A98A8', collar='stand'); return b
def rf291c():
    b, h, C = who('rf291c', 'Wh', 'brown', 0, up=36, belly=False, smile=0.); hair(C, 'pixie', '4E2C24', top=30, side=12); earrings(C, r=5); boiler(b, '463C58'); return b
def rf291d():
    b, h, C = who('rf291d', 'M', 'fair', 1, up=34, smile=.4, brow='8A3E22'); hair(C, 'bob', 'B0562A', low=50); boiler(b, '3E446E', sleeve='rolled', under=WHITE_, boot='5E3A2A', armband=armbands(b, (.98,), 24, '6A9AE0', None)); return b


def rf292a():
    b, h, C = who('rf292a', 'Wt', 'fair', 1, up=30, smile=0., brow='6A2E20'); hair(C, 'bob', '9A4A2A', 1.05, low=30); hardhat(C, 'E0B030'); t, p = both_(b, coverall(b, '5E6240', sleeve='rolled', armband=armbands(b, (.62,), 15, 'E08A3A', None), pattern=lambda c, P, b: lay(c, lin('E08A3A'), 1.*(np.abs(np.abs(P[0])-92) < 13)*(b.flat(P[2]) > 1400)), legs=mix(bands((262, 228), 11, 'E08A3A', None), knees()))); toolbelt(b, p, '7A5236'); shoes(b, 'boot', '5A4A3A'); return b
def both_(b, r): return r if isinstance(r, tuple) else (r, b.trousers)
def rf292b():
    b, h, C = who('rf292b', 'M', 'fair', 5, up=26, smile=.6, age=.4, brow='6A3A24'); hair(C, 'curls', '8A4A2E', 1.05, side=8, nape=9, top=8); hardhat(C, '4A7AC8'); t, p = both_(b, coverall(b, '34385E', under=WHITE_, sleeve='rolled', pattern=yoke('5A8AD0', 1410), hem=70, boots=.98)); toolbelt(b, p, '6A3E2E'); shoes(b, 'boot', '5A342A'); return b
def rf292c():
    b, h, C = who('rf292c', 'W', 'pale', 0, up=28, smile=0.); hair(C, 'curls', '34221E', 1.05, side=16, nape=14, top=8); hardhat(C, 'D8962E'); t, p = both_(b, coverall(b, '46465A', under=WHITE_, armband=sleeves('6A2434'), legs=knees('4A3A3A'))); toolbelt(b, p, '34262A', belt='34262A'); shoes(b, 'boot', INK); return b
def rf292d():
    b, h, C = who('rf292d', 'Mt', 'dark', 0, up=22, smile=.5); hair(C, 'buzz', '1E1614', 1.05); hardhat(C, 'E8B82A'); t, p = both_(b, coverall(b, '3E3E48', hem=70, boots=.98, armband=armbands(b, (.7,), 16, '1EB0A8', None))); harness(b, t, p, '1EA8A0', wide=20); shoes(b, 'boot', INK); return b


def rf293a():
    b, h, C = who('rf293a', 'Wt', 'brown', 5, up=36, smile=0., age=.3, brow='A8884E'); hair(C, 'curls', 'C8A878', side=14, top=26, nape=8); t = knit(b, '34502E', 'crew', 'rolled', tuck=True, hem=1026, pattern=CABLE('24381E')); waders(b, t, 'C8582A', '24402E', True, '2E3A2A'); coil(b, b.trousers, -175, 'D8C49A'); return b
def rf293b():
    b, h, C = who('rf293b', 'Mt', 'pale', 0, up=32, smile=.6); hair(C, 'curls', '34241F', side=6, top=24, nape=6); t = knit(b, '244E5C', 'crew', 'rolled', tuck=True, hem=1026, glove=('E0604E', 60)); waders(b, t, 'E8B420', '5A342A', True, '4A3230'); return b
def rf293c():
    b, h, C = who('rf293c', 'Wh', 'brown', 0, up=30, belly=False, smile=0.); hair(C, 'braid', '26201F', low=230); earrings(C, r=5); t = hoodie(b, '6A1E2A', pocket=False, hem=1010); waders(b, t, 'C88A2A', '3E3A40', True, '4A3230'); return b
def rf293d():
    b, h, C = who('rf293d', 'M', 'tan', 5, up=34, smile=.4, age=.4, brow='7A3E26'); hair(C, 'bob', '9A5230', low=50, gap=.95); t = knit(b, '5A2450', 'crew', 'rolled', tuck=True, hem=1026, armband=armbands(b, (.9,), 9, 'B8C0C0', None)); waders(b, t, 'E0861E', '3E4448', True, 'C8701A'); return b


def lab(b, shirt_, col='F0EEF0', hem=600, tie=None, collar='shirt', legs=INK, belt=None, shoe=INK, cuff=None):
    inner(b, shirt_, 'shirt' if collar == 'shirt' else 'crew', collar if collar != 'crew' else None); t = coat(b, col, hem, 50, None, 'lapel', flare=30, button='B8B4B0', armband=armbands(b, (1.95,), 10, cuff, None) if cuff else None); card(b, t, 96, 1330); slacks(b, legs, belt=belt); shoes(b, 'low', shoe); return t
def rf294a():
    b, h, C = who('rf294a', 'W', 'fair', 1, up=36, smile=0., brow='A8803E'); hair(C, 'curls', 'C8A868', side=20, top=26, nape=18); lab(b, '1E5A60', 'EADFC8', 610, legs='46424A', belt=INK); return b
def rf294b():
    b, h, C = who('rf294b', 'Mt', 'dark', 0, up=22, smile=.7); hair(C, 'braid', '1E1816', low=10); glasses(C, 'C8C4CC', 'square'); lab(b, '8A2430', legs='8A7662', belt=INK, cuff='8A2430'); return b
def rf294c():
    b, h, C = who('rf294c', 'W', 'dark', 0, up=32, smile=0.); hair(C, 'short curls', '1E1614', top=22, side=5); earrings(C, r=9); lab(b, '5A88C8', collar='turtle', legs='4A302A', cuff='4A78B8'); return b
def rf294d():
    b, h, C = who('rf294d', 'Mo', 'fair', 5, up=32, smile=.5, age=1., brow='6A5A50'); hair(C, 'braid', '7A6254', low=220); lab(b, '2A4A3A', shoe='7A4426'); return b


def rf295a():
    b, h, C = who('rf295a', 'W', 'tan', 0, up=36, smile=0., brow='6A4E34'); hair(C, 'wavy', '9A7650', low=40); inner(b, 'E8D8B0', 'shirt', 'shirt'); t = jacket(b, '7E2A26', open=54, under=None, collar='shirt', ccol='C89A5E', hem=900, zip=None, button=GOLD, pattern=quilted('5A1A1A', 60)); jeans(b, '4A4C5E', belt=None, hem='wellie'); wellies(b, '34363A'); return b
def rf295b():
    b, h, C = who('rf295b', 'M', 'tan', 5, up=30, smile=.2, age=.4, brow='A89A74'); hair(C, 'side', 'D8C89A', side=8); t = shirt(b, 'E0B0A0', 'rolled', pattern=checks('B83A34', 44, .55)); dungarees(b, t, '2A5054', hem='wellie'); wellies(b, '34363A'); return b
def rf295c():
    b, h, C = who('rf295c', 'Wt', 'dark', 0, up=32, smile=0.); hair(C, 'short curls', '1E1614', top=24, side=5); earrings(C, r=6); t = shirt(b, 'E8DCC4', 'short', glove=('E8C840', 70)); dungarees(b, t, '2A4A2C', hem='wellie'); wellies(b, '34363A'); return b
def rf295d():
    b, h, C = who('rf295d', 'Mh', 'fair', 5, up=28, smile=.6, age=.8, brow='7A7674'); hair(C, 'curls', '8A868A', 1.1, side=14, top=6, nape=10); baseball(C, '5E6A3A', 'B09A5A'); t = shirt(b, 'E0A46A', 'rolled'); dungarees(b, t, '464E78', hem='wellie'); wellies(b, '6A6A40'); return b


def pick_bag(b, t, col, low=720):
    """The picker's pouch: a full canvas sack hung across the hips in front."""
    p = on(b, t); hip_bag(b, p, 0, col, lin(col)*.6, lin(col)*.6, (118, 50, 78), 40)
def rf296a():
    b, h, C = who('rf296a', 'W', 'brown', 0, up=32, smile=.4); hair(C, 'bun', '1E1816'); earrings(C, r=5); t = shirt(b, 'B0502A', 'rolled'); p = cargos(b, '3E3C5E'); tie_apron(b, t, p, 'A8854A', 740, 'A8854A'); shoes(b, 'boot', '6A3E2A'); return b
def rf296b():
    b, h, C = who('rf296b', 'Mh', 'fair', 1, up=26, smile=.6, brow='A8803E'); hair(C, 'curls', 'D0AC5E', 1.05, side=14, top=6, nape=12); brimmed(C, 'D8B878', 'A8603A', 66, 56); t = shirt(b, '3E5A78', 'rolled'); p = slacks(b, '55403A', belt=None, fit=1.3); tie_apron(b, t, p, 'CDA86C', 640, 'B0502A'); shoes(b, 'boot', '6A3E2A'); return b
def rf296c():
    b, h, C = who('rf296c', 'Wo', 'dark', 5, up=36, smile=.4, age=.6, brow='3E393E'); hair(C, 'curls', '4E494E', side=10, top=26, nape=8); earrings(C, r=5); t = shirt(b, '3A6A6E', 'rolled', glove=('5A3A34', 50)); p = cargos(b, '5A6038'); tie_apron(b, t, p, 'C8983E', 780, 'C8983E'); shoes(b, 'boot', '6A4434'); return b
def rf296d():
    b, h, C = who('rf296d', 'M', 'tan', 0, up=34, smile=.4); hair(C, 'curls', '34241F', side=8, top=26, nape=7); t = shirt(b, '8E2A24', 'rolled', under=WHITE_, open=8); p = slacks(b, '4E4A2C', belt=None, fit=1.15); half_apron(b, 'D8B88A', 640); straps(b, t, 'D8B88A', half=16, low=1050, clip=None); bow_back(b, t, 'D8B88A'); shoes(b, 'boot', '6A3E2A'); return b
