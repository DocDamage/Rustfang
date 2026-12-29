"""Boat owners, marina mechanics, paddleboarders, beach holidays, stadium ushers, groundskeepers, kit managers, umpires, tennis and track."""
from dress import *
from extras import air_tank, bandana, barefeet, card, ear_defenders, headphones, kerchief, necklace, sandals, shoulder_pads, straps, tote
from tops import band, baseball, helmet, sun_visor
from prints import palms
from cast.a064_072 import tape_measure
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
def bags(b, p, col=INK, trim='6A6870', size=(40, 26, 40), low=8): return [hip_bag(b, p, s*158, col, trim, trim, size, low) for s in (1, -1)]


def rf267a():
    b, h, C = who('rf267a', 'Wh', 'fair', 5, up=34, belly=False, smile=.8, age=.6, brow='4A4648'); hair(C, 'curls', '4E4A50', side=10, top=22, nape=6); earrings(C, r=6); t = shirt(b, '7A9AE0', 'rolled', buttons=None); kerchief(b, t, '34385E', stripes('F0ECE4', 26, .3), size=1.1); slacks(b, '4A2E28', belt='7A4A30', buckle=GOLD, fit=1.3); shoes(b, 'sneaker', '7A4A3A', CREAM); return b
def rf267b():
    b, h, C = who('rf267b', 'M', 'brown', 0, up=26, smile=.3); hair(C, 'bun', '1E1816', top=12, side=8); inner(b, WHITE_, 'shirt', 'shirt'); knit(b, '244E64', 'vee', fit=1.1, trim='C8703A', pattern=CABLE('17384A')); slacks(b, 'C8A468', belt=None); shoes(b, 'low', '7A3E2A', CREAM); return b
def rf267c():
    b, h, C = who('rf267c', 'W', 'tan', 1, up=34, smile=0., brow='A8803E'); hair(C, 'curls', 'D8B878', side=14, top=28, nape=8); earrings(C, r=6); inner_ = shirt(b, WHITE_, 'short'); v = Top(b, 'Sailing waistcoat', 'B8562A', hem=950, ease=.9, inner=10, neck='shirt', sleeve=None, tuck=False, pattern=side_panels('34385E', 80, 130)); v.make(arms=False); v.collar('stand'); v.zip(1450); slacks(b, '3A3E60', belt=None, hem=120); shoes(b, 'loafer', 'C08A4A', CREAM); return b
def rf267d():
    b, h, C = who('rf267d', 'M', 'fair', 0, up=32, smile=.4); hair(C, 'side', '26201F', side=8); blazer(b, 'DCCDB0', '7A9A7A', None, open=46, button='6A4A34', hem=880); slacks(b, '5E2438', belt='6A4030', buckle=GOLD); shoes(b, 'loafer', '7A4A2E', CREAM); return b


def rf268a():
    b, h, C = who('rf268a', 'Wh', 'brown', 5, up=36, belly=False, smile=.6, age=.7, brow='8A7A64'); hair(C, 'curls', 'A89A7E', side=20, top=24, nape=16); t = coverall(b, '24505A', under=WHITE_, sleeve='rolled', pattern=yoke('8A9A6A', 1520), armband=armbands(b, (.98,), 22, '8A9A6A', None)); shoes(b, 'boot', '4A3630'); return b
def rf268b():
    b, h, C = who('rf268b', 'Mt', 'fair', 0, up=24, smile=0.); hair(C, 'braid', '1E1816', low=60); coverall(b, '3A4E6A', sleeve='rolled', pattern=mix(lambda c, P, b: lay(c, lin('D8843A'), 1.*(np.abs(b.flat(P[2])-1445) < 4)), sidestripe('D8843A', 6), dirt('A8602E', .15, .02)), hem=70, boots=.98); rag(b, b.trousers, -140, 'B8602E', 930); shoes(b, 'boot', INK); return b
def rf268c():
    b, h, C = who('rf268c', 'Wt', 'dark', 0, up=4, smile=.1); earrings(C, r=8); t = shirt(b, '3A3C62', 'rolled'); p = cargos(b, '3E4470'); bib(b, t, '4A8AC8', high=1360); shoes(b, 'boot', '4A3630'); return b
def rf268d():
    b, h, C = who('rf268d', 'M', 'brown', 0, up=34, smile=.4); hair(C, 'curls', '3A2822', side=12, top=22, nape=10); coverall(b, '403E48', under=WHITE_, sleeve='rolled', pattern=mix(yoke('1E98A0', 1430), sidestripe('1E98A0', 7)), belt=INK, buckle=SILVER_, hem=70, boots=.98, cargo=False); hip_bag(b, b.trousers, -150, 'B8985A', '6A5030', '6A5030', (40, 20, 20), 6); shoes(b, 'boot', BLACK); return b


def paddle(b, sleeve, col, vest, trim=INK, legs=None, low=560, tape=None, line=None):
    rash(b, col, None, sleeve, legs=legs, low=low, line=line); v = lifevest(b, vest, trim, tape or lin(vest)*1.1 if tape else SILVER, 1010); return v
def rf269a():
    b, h, C = who('rf269a', 'Wo', 'dark', 5, up=28, smile=.4, age=.7, brow='5A565A'); hair(C, 'bun', '5A575E'); earrings(C, r=6); paddle(b, 'long', '1E6064', 'E0605A', legs='3A3C68', low=330); barefeet(b); return b
def rf269b():
    b, h, C = who('rf269b', 'Mh', 'fair', 0, up=28, smile=.7); hair(C, 'bun', '1E1816', top=14, side=8); paddle(b, 'long', '24506A', 'A84A34', legs='463E42', low=520); shoes(b, 'ankle', INK, tall=120); return b
def rf269c():
    b, h, C = who('rf269c', 'W', 'brown', 0, up=34, smile=.7); hair(C, 'curls', '34221E', side=8, top=26, nape=6); sun_visor(C, 'D8702A'); paddle(b, 'short', '3A3A6A', 'D8742A', trim='34385E', legs='3E406E', low=590); shoes(b, 'ankle', '3A3C62', tall=120); return b
def rf269d():
    b, h, C = who('rf269d', 'Mt', 'fair', 1, up=34, smile=.7, brow='8A3E22'); hair(C, 'bob', 'A84E26', low=50); paddle(b, 'short', '8AD8A0', '5E2A4E', legs=INK, low=520, line='8AD8A0'); barefeet(b); return b


def rf270a():
    b, h, C = who('rf270a', 'W', 'fair', 0, up=32, smile=.2, lipstick='A8433E', brow='6A2E20'); hair(C, 'long', '6A3224', low=200); earrings(C); t = dress(b, '8A1E30', 390, 'scoop', None, .5, 90, shoe=60, pattern=palms('E8C89A')); t.buttons([1300, 1220, 1140, 1000, 900, 800, 700, 600, 500], CREAM, r=7); sandals(b, 'D8C09A', None); return b
def rf270b():
    b, h, C = who('rf270b', 'Mh', 'dark', 0, up=22, smile=.4); hair(C, 'fade', '1E1614', top=10); shirt(b, 'E0AC24', 'short', tuck=False, hem=920, buttons='F4E4B8', pattern=palms('5A5650')); shorts(b, '45414A', hem=520, shoe=60, ease=(20, 24, 30, 36, 32)); sandals(b, '4A2E26', None); return b
def rf270c():
    b, h, C = who('rf270c', 'Wo', 'brown', 6, up=32, smile=.5, age=.9, brow='4A3E44'); hair(C, 'curls', '4A3440', side=5, top=26, nape=4); earrings(C); necklace(b); s = dress(b, '5A2446', 560, 'scoop', None, .4, 30, shoe=60); lace = lambda c, P, b: (lambda x, z: (lay(c, lin('B8A88A'), ramp(np.abs(np.hypot(x, z)-30)-3, 1, -1)), lay(c, lin('A8946E'), ramp(np.abs(np.hypot(x, z)-12)-3, 1, -1)), lay(c, lin('A8946E'), .8*(np.abs(np.sin(np.arctan2(z, x)*4)) < .25)*(np.hypot(x, z) < 28)*(np.hypot(x, z) > 13))))(((b.turned(P)*2.6+38) % 76)-38, ((b.flat(P[2])+38) % 76)-38) and None; t = cardigan(b, 'F0E4CC', 64, 700, 1.3, sleeve='three', pattern=mix(lace, bands((712,), 8, '8AB09A', None))); bangles(b); sandals(b, 'E0D0B0', None); return b
def rf270d():
    b, h, C = who('rf270d', 'M', 'tan', 0, up=32, smile=.4); hair(C, 'curls', '3A2820', side=6, top=24, nape=5); inner(b, WHITE_, 'crew'); t = jacket(b, '1E5468', open=50, under=None, hem=900, sleeve='short', zip=None, pockets=('chest',), fit=1.05); straps(b, t, 'F0E6D4', lambda c, u, z: lay(c, lin('D8703A'), 1.*((np.abs(z-1210) < 9)+(np.abs(z-1180) < 5) > 0)), 34, 1150, None, 88, 'Towel', None, 6.); shorts(b, 'A8402A', hem=580, shoe=60); flipflops(b, '6A4030'); return b


def rf271a():
    b, h, C = who('rf271a', 'W', 'brown', 0, up=36, smile=.5); hair(C, 'curls', '1E1816', side=18, top=26, nape=12); earrings(C); v = vested(b, '3A3650', '1E8088', None, 'short', legs='3E3A54', hem=930); card(b, v, 6, 1290, ribbon='D8803A'); hip_bag(b, b.trousers, -165, '2A7A88', 'E8DCC4', 'E8DCC4', (34, 22, 46), 30); return b
def rf271b():
    b, h, C = who('rf271b', 'M', 'dark', 0, up=30, smile=.6); hair(C, 'fade', '1E1614', top=14); sun_visor(C, 'A02A34'); t = polo(b, '9A2430', tuck=True, pattern=yoke('D8B88A', 1450), armband=armbands(b, (.58,), 6, 'D8B88A', None)); card(b, t, 6, 1250, ribbon='34323A'); slacks(b, '3E3A44', belt=INK, buckle=SILVER_); shoes(b, 'low', BLACK); return b
def rf271c():
    b, h, C = who('rf271c', 'W', 'tan', 1, up=36, smile=.4, brow='A8803E'); hair(C, 'curls', 'D0A458', side=14, top=28, nape=8); earrings(C, r=7); t = polo(b, '2E4A64', tuck=True, trim='D8703A', ccol='2E4A64', armband=armbands(b, (.58,), 6, 'D8703A', None)); card(b, t, 6, 1240, ribbon='D8703A'); p = slacks(b, '3A3C54', belt='7A4030', buckle=GOLD); hip_bag(b, p, -155, 'D0602E', INK, INK, (20, 16, 44), 24); shoes(b, 'low', INK); return b
def rf271d():
    b, h, C = who('rf271d', 'Mh', 'fair', 1, up=34, smile=.4, brow='7A3420'); hair(C, 'bob', '94441E', low=50); shirt(b, 'EADCC0', 'short', fit=1.2); v = Top(b, 'Usher waistcoat', '24482E', hem=930, ease=1.3, inner=13, neck='shirt', sleeve=None, tuck=False, pattern=bands((944,), 5, 'E8D8B8', None)); v.make(arms=False); v.collar('stand'); v.zip(1430); v.pocket(112, 1050, (50, 50), False); card(b, v, 6, 1280, ribbon='34323A'); slacks(b, '3E3A48', belt=None, fit=1.2); shoes(b, 'low', BLACK); return b


def rf272a():
    b, h, C = who('rf272a', 'W', 'brown', 5, up=36, smile=.4, age=.4, brow='4A3E3C'); hair(C, 'pixie', '4A3E3E', top=30, side=8); earrings(C, r=7); t = shirt(b, '5A6038', 'rolled'); t.pocket(98, 1345, (44, 46)); p = cargos(b, 'B08A50', belt='8A3428', buckle=GOLD, pattern=knees('8A6A3A')); bags(b, p, 'C8A870', '7A4A30', (46, 28, 40)); shoes(b, 'boot', '7A4A2E'); return b
def rf272b():
    b, h, C = who('rf272b', 'M', 'brown', 0, up=26, smile=.4); hair(C, 'curls', '26201F', 1.1, side=8, top=6, nape=8); baseball(C, '6A6E3E', 'A89060'); t = shirt(b, '6E7040', 'short', pattern=piping('D8A04A', 74, (1470, 1440), 3), armband=armbands(b, (.6,), 6, 'D8A04A', None)); t.pocket(98, 1345, (44, 46)); cargos(b, '4E4A32', belt='4A3A30', buckle=SILVER_, cuffed=False, hem=66, pattern=knees('6A4A30')); shoes(b, 'boot', '6A4A34'); return b
def rf272c():
    b, h, C = who('rf272c', 'Wt', 'brown', 0, up=36, smile=0.); hair(C, 'curly', '1E1816', low=170); earrings(C, r=6); t = shirt(b, 'B0562A', 'rolled'); dungarees(b, t, '4A4C68', cargo=True, rags=stripes('A8A8BC', 24, .12)); shoes(b, 'boot', '7A4A30'); return b
def rf272d():
    b, h, C = who('rf272d', 'M', 'brown', 5, up=5, smile=.4); hair(C, 'buzz', '26201F', top=1.2, side=1.2, nape=1.2); ear_defenders(C, '2AA8A0'); t = shirt(b, '8EA882', 'short', pattern=lambda c, P, b: lay(c, lin('2A9A98'), 1.*(np.abs(b.flat(P[2])-1440) < 4))); t.pocket(98, 1345, (44, 46)); cargos(b, '46424E', belt=INK, buckle=SILVER_, cuffed=False, hem=66, pattern=knees('5E5A66')); shoes(b, 'boot', '6A4A34'); return b


def rf273a():
    b, h, C = who('rf273a', 'Wt', 'pale', 0, up=5, smile=.9, brow='4A3A34'); hair(C, 'buzz', '5A4A42', top=1., side=1., nape=1.); earrings(C, r=4); t = tracksuit(b, '24462E', 'D8A04A', pattern=piping('D8A04A', 80, (1500, 1385), 3)); bags(b, on_(b, t), '4A3A34', 'A8683A', (34, 24, 46)); shoes(b, 'sneaker', 'D8D4CC', CREAM, stripe='4A6A54'); return b
def on_(b, t): from extras import on; return on(b, t)
def rf273b():
    b, h, C = who('rf273b', 'Mh', 'fair', 5, up=32, smile=.7, age=.5, brow='A8844E'); hair(C, 'curls', 'C0A070', side=12, top=20, nape=8); t = tracksuit(b, '4A2E2A', '7AA0E8', pattern=yoke('7AA0E8', 1455)); p = on_(b, t); bags(b, p, '34262A', '5A4A4A', (34, 24, 36)); straps_(b, t); shoes(b, 'sneaker', 'C8C8CC', CREAM, stripe='6A6A74'); return b
def straps_(b, t, col='F0E8D8', edge='7AA0E8'): straps(b, t, col, lambda c, u, z: lay(c, lin(edge), 1.*(np.abs(z-1210) < 7)), 34, 1180, None, 88, 'Towel', None, 6.)
def rf273c():
    b, h, C = who('rf273c', 'Wh', 'tan', 0, up=36, belly=False, smile=0.); hair(C, 'pixie', '4A2A2E', top=32, side=6); earrings(C); t = tracksuit(b, '7A1E34', 'E0C8B8', legs='4E4860', pattern=yoke('5A4E60', 1440)); bags(b, on_(b, t), INK, '8A8890', (38, 26, 36)); shoes(b, 'sneaker', 'D0C8CC', CREAM, stripe='6A5A74'); return b
def rf273d():
    b, h, C = who('rf273d', 'Mt', 'dark', 1, up=24, smile=.6); hair(C, 'curls', '4A2A20', side=4, top=14, nape=4); t = tracksuit(b, '1E3440', 'D8704A', pattern=side_panels('2A8A88', 74, 130)); bags(b, on_(b, t), INK, '6A6870', (36, 26, 42)); shoes(b, 'sneaker', '34505A', CREAM, stripe='D8704A'); return b


def umpire(b, col, trim, legs='46424C', line=None, cap=None, C=None): baseball(C, cap or col, None); t = polo(b, col, tuck=True, trim=trim, ccol=col, pattern=piping(line, 80, (1500, 1385), 3) if line else None, armband=mix_(armbands(b, (.52,), 5, trim, None), armbands(b, (.58,), 6, WHITE_, None))); p = slacks(b, legs, belt=BLACK, buckle=SILVER_, fit=1.1); shoes(b, 'low', BLACK); return t, p
def mix_(*f): return lambda c, h, a: [q(c, h, a) for q in f] and None
def rf274a():
    b, h, C = who('rf274a', 'W', 'pale', 0, up=26, smile=0.); hair(C, 'crop', '3A2822', 1.1, line='woman'); t, p = umpire(b, '3E3C48', 'D8A04A', '55505A', cap=INK, C=C); v = Top(b, 'Chest protector', '46444E', hem=1090, ease=1., inner=16, neck='crew', sleeve=None, tuck=False, pattern=quilted('24222A', 60)); v.make(arms=False); return b
def rf274b():
    b, h, C = who('rf274b', 'Mt', 'brown', 5, up=26, smile=.4, age=.7, brow='6A6664'); hair(C, 'curls', '6A686E', 1.1, side=8, top=6, nape=8); t, p = umpire(b, '2E3462', 'D8803A', '3E3A40', 'D8803A', C=C); hip_bag(b, p, -158, INK, 'D8B88A', 'D8B88A', (34, 24, 44), 10); return b
def rf274c():
    b, h, C = who('rf274c', 'Wh', 'dark', 0, up=26, belly=False, smile=0.); hair(C, 'curls', '34201E', 1.1, side=8, top=6, nape=8); earrings(C, r=7); umpire(b, '3A5070', 'C8D0E0', '4A4650', cap=INK, C=C); return b
def rf274d():
    b, h, C = who('rf274d', 'M', 'fair', 1, up=26, smile=.3, brow='A8803E'); hair(C, 'curls', 'B88A44', 1.1, side=8, top=6, nape=10); t, p = umpire(b, '5A2A44', '8AB0A0', '4A4650', cap='4A2438', C=C); cage(b, p); return b
def cage(b, p, x=165):
    z = b.real(905); f = b.centre(z)+70; L = []
    for i in range(5): u = np.linspace(-1.2, 1.2, 14); L.append((np.c_[0*u+x+b.S[0]*0+34*np.cos(u)+b.ring(z)[0]-120, f+52*np.sin(u), 0*u+z+52-i*26], 4.))
    for y in (-26, 0, 26): v = np.linspace(-58, 58, 12); L.append((np.c_[x+b.ring(z)[0]-120+32-.004*v*v, f+y+0*v, z+v], 4.))
    b.rope('Face cage', L, '26242A', .5, .3, 'hips', 700, 1., sides=6)


def tennis(b, trim, line=None, collar=None, skirt_=True, hem=930):
    t = polo(b, 'F2EEE8', trim=collar or trim, hem=1000 if skirt_ else hem, tuck=False, pattern=piping(line, 80, (1500, 1385), 3) if line else None, armband=armbands(b, (.58,), 7, trim, None)); skirt(b, 'F2EEE8', 600, 60, pattern=pleats(20, .35)) if skirt_ else shorts(b, 'F2EEE8', hem=590, shoe=110, pattern=sidestripe(line or trim, 6)); return t
def rf275a():
    b, h, C = who('rf275a', 'Wh', 'brown', 0, up=34, belly=False, smile=0.); hair(C, 'curls', '34221E', side=12, top=24, nape=6); sun_visor(C, 'EEEAE4'); earrings(C, r=8); tennis(b, '34509A', collar='F2EEE8'); socks(b, WHITE_, 250, rings=('34509A', '34509A')); shoes(b, 'sneaker', 'D8D6DA', CREAM); return b
def rf275b():
    b, h, C = who('rf275b', 'M', 'dark', 0, up=32, smile=.4); hair(C, 'short curls', '1E1614', top=20, side=6); tennis(b, '1E7A7A', skirt_=False); watch(b, '1E98A0', '1E98A0'); watch(b, '1E98A0', '1E98A0', left=False); socks(b, WHITE_, 230); shoes(b, 'sneaker', 'EEEAEA', CREAM, stripe='1E98A0'); return b
def rf275c():
    b, h, C = who('rf275c', 'W', 'tan', 1, up=36, smile=0., brow='9A7A3E'); hair(C, 'curls', 'C09650', side=14, top=26, nape=8); sun_visor(C, 'EEEAE4'); earrings(C); tennis(b, 'E0A080', collar='2A5038'); socks(b, WHITE_, 210); shoes(b, 'sneaker', 'E8E4DC', CREAM, stripe='2A6A44'); return b
def rf275d():
    b, h, C = who('rf275d', 'Mh', 'fair', 1, up=32, smile=.6, brow='A8803E'); hair(C, 'curls', 'D0A858', side=6, top=22, nape=6); tennis(b, '6A6878', 'D8B04A', '6A6878', False, 920); socks(b, WHITE_, 260, rings=('6A7AA0', 'D8B04A')); shoes(b, 'sneaker', 'E4E0E0', CREAM, stripe='D8B04A'); return b


def runner(b, col, trim, legs, side=None, low=600, sock=INK, shoe=INK, sole='D8703A'): tank(b, col, 'tank', .55, hem=970, trim=trim, pattern=side_panels(side) if side else None); shorts(b, legs, hem=low, shoe=80, ease=(12, 14, 18, 22, 18), pattern=mix(bands((low+12,), 6, trim, None), sidestripe(trim, 7))); shoes(b, 'sneaker', shoe, sole, stripe=trim)
def rf276a():
    b, h, C = who('rf276a', 'W', 'brown', 0, up=36, smile=0.); hair(C, 'curls', '4A2A22', side=8, top=30, nape=6); runner(b, '3E3E64', 'D8803A', '3A3C5E', 'C8702E'); hip_bag(b, b.trousers, -150, 'D8A06A', INK, INK, (16, 14, 36), 0); return b
def rf276b():
    b, h, C = who('rf276b', 'Mt', 'brown', 0, up=22, smile=.4); hair(C, 'braid', '1E1816', low=20); runner(b, '7A1E3A', '8A2A44', '55587A', '55587A', 610, shoe='5A2A3E', sole=INK); return b
def rf276c():
    b, h, C = who('rf276c', 'Wt', 'pale', 0, up=36, smile=0.); hair(C, 'curls', '34221E', side=8, top=30, nape=6); runner(b, '1E5E68', 'E07A5A', INK, None, 560, sole='E07A5A'); return b
def rf276d():
    b, h, C = who('rf276d', 'M', 'tan', 0, up=30, smile=.4, brow='4A2E22'); hair(C, 'braid', '5A3826', low=230); band(C, .95, '8AA06A', 14, 6); runner(b, '6A2440', '9AB07A', '6A2440', '9AB07A', 610, shoe='6A2A3E', sole='8AA06A'); socks(b, '8AA06A', 190); return b
