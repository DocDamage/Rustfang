"""Graffiti artists, street racers, bikers, pickpockets, panhandlers, fortune tellers, ghost hunters, explorers, storm chasers, UFO spotters."""
from dress import *
from extras import binoculars, buttons2, camera, card, cord, goggles, headlamp, on, poncho, respirator, scarf, straps, tote
from tops import band, beanie, helmet, scarf_round_head
from prints import brocade, chest_mark, frogs, mends, paint_marks, quilted
from cast.a118_126 import belt_over
from cast.a237_246 import bodice
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
PAINT = paint_marks(('E0702E', '3AA0B8', 'D8C8A8', 'C84A86'), .12, .045)
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def cans(b, p, xs, cols=('C84A86', 'E0A93A', '3AA0B8', '8A5AB0')):
    """Spray cans standing in loops on the belt."""
    z = b.real(985); w, d = b.ring(z)[0]+34, b.ring(z)[1]+30; m = b.centre(z)
    for i, x in enumerate(xs): a = np.radians(x); q = np.array([w*np.sin(a), m+d*np.cos(a), z]); b.rope('Spray can %d' % i, [(np.array([q-[0, 0, 40], q+[0, 0, 34]]), 13.), (np.array([q+[0, 0, 34], q+[0, 0, 50]]), 7.)], INK if i % 2 else 'B8B4B4', .5, .3, 'hips', 120, 1., sides=10); b.rope('Can lid %d' % i, [(np.array([q+[0, 0, 44], q+[0, 0, 58]]), 8.)], cols[i % len(cols)], .4, 0., 'hips', 60, 1., sides=10)
def rf357a():
    b, h, C = who('rf357a', 'Wt', 'tan', 0, up=30, smile=.5); hair(C, 'braid', '1E1816', low=30); earrings(C, r=5); hoodie(b, 'C8922E', sleeve='short', hem=1010, pattern=PAINT); p = cargos(b, '45424A', belt=INK, buckle=SILVER_, pattern=PAINT); cans(b, p, (-75, -52, -30, 30, 52, 75)); shoes(b, 'sneaker', 'D8C8A8', CREAM, stripe='C8922E'); return b
def rf357b():
    b, h, C = who('rf357b', 'Mh', 'brown', 5, up=32, smile=.6, age=.8, brow='6A5A50'); hair(C, 'curls', '5A4A44', side=5, top=26, nape=4); inner(b, 'DCCBAA', 'crew'); hoodie(b, '3A3C5E', open=52, sleeve='short', hem=960, lining='E0762E', pattern=PAINT); p = cargos(b, '423E44', pattern=PAINT); hip_bag(b, p, -160, 'B89A74', '6A4A34', '6A4A34', (34, 28, 52), 20); shoes(b, 'sneaker', '34323A', 'E0762E', stripe='E0762E'); return b
def rf357c():
    b, h, C = who('rf357c', 'W', 'brown', 0, up=40, smile=.1); hair(C, 'curls', '1E1816', side=18, top=32, nape=12); earrings(C, r=5); inner(b, '8A8690', 'crew'); t = hoodie(b, '40408A', open=36, sleeve='rolled', hem=950, pattern=PAINT); tote(b, t, 'DCCDB4', 1, mark='C84A86'); cargos(b, '45424E', pattern=PAINT); shoes(b, 'sneaker', '40408A', CREAM, stripe=CREAM); return b
def rf357d():
    b, h, C = who('rf357d', 'M', 'brown', 0, up=28, smile=.4); hair(C, 'braid', '2A1E1A', low=260); t = hoodie(b, '2A4A30', sleeve='short', hem=940, fit=1.4, pattern=PAINT); respirator(b, t, '8A8A90'); cargos(b, '403C3E', pattern=PAINT); shoes(b, 'sneaker', '2E2C30', 'E0762E', stripe='E0762E'); return b


def rf358a():
    b, h, C = who('rf358a', 'Wh', 'fair', 0, up=36, belly=True, smile=.7); hair(C, 'pixie', '4A2A22', top=36, side=5); earrings(C, r=6); t = tank(b, '403C42', 'scoop', .5, tuck=True, pattern=CABLE('2A282D')); necklace_(b); p = cargos(b, '5A2448', pattern=sidestripe('A8B070', 12)); kneepads(b, p); tied(b, p, '5A2448'); watch(b); shoes(b, 'boot', INK); return b
def necklace_(b): chain(b, GOLD, 1440)
def rf358b():
    b, h, C = who('rf358b', 'M', 'fair', 1, up=34, smile=.5, brow='8A6A3E'); hair(C, 'curls', 'C8AA6E', side=8, top=26, nape=7); jacket(b, '1E5068', open=0, under=None, collar='stand', cuff='rib', hem=965, trim='143848', pockets='slit', pattern=mix(quilted('143848', 58), yoke('B8502E', 1430))); cargos(b, '40424A', cuffed=False, hem=66); shoes(b, 'boot', INK); return b
def rf358c():
    b, h, C = who('rf358c', 'Wt', 'fair', 0, up=28, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=5); check = lambda c, h_, a: (lambda on, k: (lay(c, lin('EEE4D0'), 1.*on), lay(c, lin('2A262A'), 1.*on*(k > 0))) and None)(1.*(np.abs(a) < 42)*(h_ < b.run[3]*1.35), ((np.floor(h_/24)+np.floor(a/21)) % 2)); coverall(b, '7A1E2A', pattern=piping('E0D0B8', 78, (1440, 60), 4), armband=check); kneepads(b, b.trousers, INK); shoes(b, 'boot', INK, tall=250); return b
def rf358d():
    b, h, C = who('rf358d', 'M', 'dark', 0, up=30, smile=.1); hair(C, 'bun', '1E1614', top=12, side=8); jacket(b, '2A5030', glove=INK, open=0, under=None, collar='stand', hem=970, sleeve='rolled', pockets='slit', pattern=yoke('C8803A', 1445), armband=lambda c, h_, a: lay(c, lin('C8803A'), 1.*(np.abs(a) < 26))); p = slacks(b, '3A3A42', belt=None, pattern=knees('2C2A30')); shoes(b, 'boot', INK); return b


def biker_legs(b, col='34323A', belt=True, gloss=.5): p = slacks(b, col, belt=INK if belt else None, buckle=SILVER_, fit=1.05, gloss=gloss, pattern=knees('26242A')); shoes(b, 'boot', BLACK, tall=260); return p
def rose(c, P, b):
    x, z = P[0], b.flat(P[2])-1230; back = P[1] < b.centre(P[2]); r = np.hypot(x, z); a = np.arctan2(z, x); lay(c, lin('4A7A3A'), 1.*back*(np.hypot((np.abs(x)-52)/30, (z+30)/16) < 1)); lay(c, lin('A82A34'), 1.*back*(r < 48+5*np.cos(5*a))); lay(c, lin('5A1420'), 1.*back*(r < 46)*(np.abs(np.sin(r*.26+a*1.5)) < .28))
def rf359a():
    b, h, C = who('rf359a', 'Wt', 'tan', 0, up=36, smile=0.); hair(C, 'wavy', '3E2620', low=60); earrings(C, r=6); tee(b, '2E4A34', 'crew', 'long', .6, tuck=True); v = Top(b, 'Leather waistcoat', '302E34', hem=985, ease=1., inner=12, neck='vee', sleeve=None, open=26, tuck=False, gloss=.5, pattern=rose); v.make(arms=False); v.collar('lapel'); biker_legs(b); return b
def rf359b():
    b, h, C = who('rf359b', 'Mh', 'tan', 5, up=28, smile=.6, age=.8, brow='5A565A'); hair(C, 'curls', '5A585E', side=8, top=20, nape=7); tee(b, '1E5058', 'crew', 'short', tuck=False, hem=960); v = Top(b, 'Club waistcoat', '34303A', hem=930, ease=1.2, inner=13, neck='vee', sleeve=None, open=52, tuck=False, gloss=.45, pattern=yoke('D8603A', 1425)); v.make(arms=False); v.collar('shirt'); [b.rope('Chain %d' % i, [(np.c_[x, v.onto(x, z+0*x, v.plain)+6, [b.real(q) for q in z-14*(1-(x/56)**2)]], 3.6)], SILVER_, .8, 1., 'chest', 120, 1., sides=6) for i, z in enumerate((1290, 1200, 1110)) for x in [np.linspace(-56, 56, 14)]]; biker_legs(b); return b
def tassels(b, t, col):
    """A leather fringe along the back of both arms and across the shoulders."""
    L = []
    for s in (1, -1):
        for q in np.linspace(.12, .9, 22): p = np.array([np.interp(q*b.run[5], b.run, b.arm[:, j]) for j in range(3)])*[s, 1, 1]; r = float(np.ravel(b.arm_r(np.array([max(q*b.run[5], 60)])))[0])+13; L.append((np.array([p+[s*r*.75, -r*.6, 0], p+[s*(r*.8+6), -r*.62-4, -34], p+[s*(r*.7), -r*.66, -78]]), np.array([4., 4., 3.])))
    b.rope('Sleeve fringe', L, col, .3, 0., 'arms', 900, 1., sides=5)
    xs = np.linspace(-150, 150, 26); z = b.real(1335); f = np.full(26, b.mid-300.)
    for _ in range(70): f = np.minimum(f+np.clip(t.plain([xs, f, 0*xs+z]), -4, 30)*.7, b.centre(z)-8)
    b.rope('Back fringe', [(np.array([[x, g-5, z], [x, g-7, b.real(1235)]]), 4.) for x, g in zip(xs, f)], col, .3, 0., 'chest', 400, 1., sides=5)
def rf359c():
    b, h, C = who('rf359c', 'Wh', 'fair', 0, up=32, belly=False, smile=.2); hair(C, 'braid', '5A3828', low=200); earrings(C, r=5); inner(b, '9AC8A0', 'crew'); t = jacket(b, '4A2A3A', open=30, under=None, collar='lapel', hem=975, gloss=.4, zip=SILVER_, pattern=lambda c, P, b: lay(c, lin('8AC8B0'), 1.*(np.abs(b.flat(P[2])-1405+.18*np.abs(P[0])) < 3)*(P[1] < b.centre(P[2])))); tassels(b, t, '3E2230'); biker_legs(b, '3E343A'); return b
def rf359d():
    b, h, C = who('rf359d', 'Mt', 'tan', 5, up=30, smile=.3, age=.7, brow='4A484C'); hair(C, 'curls', '55535A', side=9, top=24, nape=8); jacket(b, '34343A', open=0, under=None, collar='stand', hem=960, gloss=.4, pockets='slit', pattern=mix(yoke('3A4EA8', 1430), lambda c, P, b: lay(c, lin('8A8A92'), 1.*(np.abs(b.flat(P[2])-1412) < 16)), side_panels('55555E', 70, 110)), armband=lambda c, h_, a: (lay(c, lin('3A4EA8'), 1.*(h_ < b.run[3]*.8)*(np.abs(a) < 60)), lay(c, lin('1E1E24'), 1.*(np.abs(((h_/16) % 1)-.5) < .12)*(h_ > b.run[3]))) and None); biker_legs(b, '34343A', False); return b


def rf360a():
    b, h, C = who('rf360a', 'W', 'fair', 0, up=38, smile=-.1); hair(C, 'wavy', '4E2E26', low=60); earrings(C, r=5); inner(b, '4A7AB0', 'crew'); t = coat(b, 'BC8A4A', 560, 60, None, 'lapel', fit=1.35, flare=40, button=None, armband=armbands(b, (1.7,), 6, '8A5E2E', None), pattern=yoke('B07E40', 1370)); buttons2(t, [1240, 1130, 1020], 74, '4A2E22', 11); slacks(b, '4A302E', belt=None, fit=1.3, hem=90); shoes(b, 'low', '5A3626'); return b
def rf360b():
    b, h, C = who('rf360b', 'Mt', 'tan', 5, up=26, smile=.5, age=.5); hair(C, 'bun', '34302F', top=10, side=8); hoodie(b, '6A2838', sleeve='rolled'); slacks(b, '55525E', belt=None, fit=1.2); shoes(b, 'low', INK); return b
def rf360c():
    b, h, C = who('rf360c', 'Wo', 'pale', 5, up=32, smile=-.3, age=1., brow='6A666A'); hair(C, 'curls', '77747A', side=18, top=24, nape=12); inner(b, 'E8DCC4', 'shirt', 'shirt'); t = cardigan(b, '6E1E28', open=10, hem=920, buttons='B8803E'); tote(b, t, 'E0D2B4', -1, (110, 30, 130), 800, '7A1E2A'); slacks(b, '8A7A70', belt=None, fit=1.25); shoes(b, 'low', '5A3424'); return b
def rf360d():
    b, h, C = who('rf360d', 'Mh', 'dark', 0, up=22, smile=.4); hair(C, 'braid', '1E1614', low=20); inner(b, 'D8C49E', 'crew'); jacket(b, '3A5434', open=50, under=None, hem=950, cuff='rib', button=None, fit=1.4, pockets='slit'); slacks(b, '403A3A', belt=None, fit=1.3); shoes(b, 'low', INK); return b


def rf361a():
    b, h, C = who('rf361a', 'W', 'pale', 1, up=30, smile=0., brow='7A3420'); hair(C, 'updo', '9A3E26'); t = shirt(b, 'DCCDB0', 'rolled', tuck=False, hem=960, buttons=None, collar='stand'); poncho(b, '7A2436', 1170, .5, pattern=lambda c, P, b, e: (lay(c, lin('C89A5A'), 1.*(np.abs(e-30) < 7)), lay(c, lin('4E1420'), .5*(np.abs(np.sin(P[0]*.16)) < .22))) and None, fringe='7A2436', name='Knitted shawl', over=t); jeans(b, '5E5C68', roll='8A8892', hem=130, pattern=mends(('8A7A6A', 'A88E70'), 34, 5)); shoes(b, 'boot', '6A4430'); return b
def rf361b():
    b, h, C = who('rf361b', 'M', 'fair', 0, up=26, smile=-.1, age=.3, beard=None, brow='6A4430'); hair(C, 'crop', '6A4632'); elbow = lambda c, h_, a: lay(c, lin('A8562E'), 1.*(np.hypot((h_-b.run[3])/46, (np.abs(a)-180)/62) < 1)); knit(b, '4E6472', 'crew', armband=elbow, pattern=mends(('B8804A',), 30, 1, 5)); slacks(b, '5A5450', belt=None, fit=1.15, pattern=mends(('9A7A52',), 30, 2)); shoes(b, 'low', '5A3A2A'); return b
def rf361c():
    b, h, C = who('rf361c', 'Wt', 'fair', 0, up=40, smile=-.1); hair(C, 'curls', '1E1816', side=16, top=30, nape=12); t = hoodie(b, '4A4C6A', pocket=False, lining='C08A30'); poncho(b, 'C08A30', 760, .55, pattern=lambda c, P, b, e: lay(c, lin('A88A74'), 1.*(np.abs(np.abs(P[0])-130) < 34)*(np.abs(e-70) < 32)), over=t); joggers(b, '4A4C68', hem=110, ease=(34, 36, 40, 42, 28)); shoes(b, 'boot', '6A4630'); return b
def rf361d():
    b, h, C = who('rf361d', 'M', 'fair', 5, up=36, beard='jaw', bcol='A89E90', smile=.2, age=.9, brow='8A7A62'); hair(C, 'curls', 'B8A07A', side=14, top=26, nape=10); inner(b, 'E4DAC8', 'crew'); jacket(b, '40485A', open=40, under=None, collar='stand', cuff='rib', trim='D8C8A8', hem=960, armband=raglan('B85A2A'), button=CREAM, zip=None, pockets='slit'); slacks(b, '55523C', belt=INK, fit=1.1); shoes(b, 'low', '6A4430'); return b


def peasant(b, bod, blouse, over, under, trim, lace=GOLD, waist_='6A3E28'):
    s = bodice(b, bod, blouse, 'short', trim=lace); skirt(b, under, 210, 110, pattern=mix(bands((230, 330), 7, trim, None), pleats(24, .4))); skirt(b, over, 480, 150, legs=False, name='Overskirt', pattern=mix(bands((500,), 10, trim, None), pleats(20, .4))); belt_over(b, s, waist_, GOLD, 1055, 16); return s
def rf362a():
    b, h, C = who('rf362a', 'Wh', 'tan', 1, up=36, belly=False, smile=0., brow='8A5E36'); hair(C, 'curls', 'C89A5E', 1.05, side=15, top=6, nape=4); scarf_round_head(C, '2A5058', chest_like('D8B060')); earrings(C, r=9); s = peasant(b, '2A4A48', 'EADCC0', 'B8502E', '2A5054', 'D8A84A'); cord(b, s, 'D8904A', 70, 240, 1050); shoes(b, 'boot', '6A3E28', tall=260); return b
def chest_like(col): return lambda c, P, b=None: lay(c, lin(col), 1.*((np.sin(P[0]*.12)*np.sin(P[2]*.12+1)*np.cos(P[1]*.1)) > .62))
def rf362b():
    b, h, C = who('rf362b', 'M', 'fair', 5, up=34, smile=.3, age=.7, brow='5A4438'); hair(C, 'side', '5A453A', side=9, top=26); u = shirt(b, 'EADFC8', 'long', open=20, buttons=None); belt_over(b, u, 'D8702E', 'D8702E', 1050, 24); cord(b, u, 'D8702E', -60, 220, 1050); v = Top(b, 'Long waistcoat', '34304E', hem=480, ease=1.1, inner=14, neck='vee', sleeve=None, open=84, tuck=False, flare=30, pattern=mix(piping('D8903A', 92, (1450, 480), 5), bands((496,), 6, 'D8903A', None))); v.make(arms=False); v.collar('lapel'); slacks(b, '403C42', belt=None); shoes(b, 'boot', '4A3228'); return b
def rf362c():
    b, h, C = who('rf362c', 'Wh', 'dark', 1, up=30, belly=False, smile=0., brow='4A221A'); hair(C, 'curls', '5A2A20', side=8, top=24, nape=7); earrings(C, r=9); s = peasant(b, '5A3428', '5A8AC8', '5A8AC8', '4E2E26', 'E0B050', 'B8804A', '5A3424'); hip_bag(b, on(b, s), -165, '46689A', GOLD, GOLD, (42, 26, 48), 30); shoes(b, 'boot', '5A3626', tall=240); return b
def rf362d():
    b, h, C = who('rf362d', 'Mt', 'brown', 0, up=30, smile=.6); hair(C, 'fade', '1E1614', top=16); earrings(C, r=5); u = shirt(b, 'EADFC8', 'long', open=26, buttons=None); belt_over(b, u, '7A2438', '7A2438', 1050, 26); cord(b, u, '7A2438', -50, 240, 1050); vines = lambda c, P, b: (lambda x, z: (lay(c, lin('D8923A'), 1.*(z < 900)*(np.abs(np.sin(x*.07+1.4*np.sin(z*.05))*np.sin(z*.06+1.2*np.cos(x*.05))) < .10)*(z > 640)), lay(c, lin('D8923A'), 1.*(P[1] < b.centre(P[2]))*(np.abs(x-14*np.sin(z*.03)) < 4)*(z < 1330)), lay(c, lin('D8923A'), 1.*(P[1] < b.centre(P[2]))*(np.hypot(x, z-1360) < 26+9*np.cos(8*np.arctan2(z-1360, x))))))(P[0], b.flat(P[2])) and None; coat(b, '26442E', 620, 74, None, 'lapel', fit=1.2, flare=44, button=GOLD, pattern=mix(vines, piping('D8923A', 86, (1450, 620), 4)), armband=armbands(b, (1.7,), 20, 'D8923A', None)); slacks(b, '403434', belt=None); shoes(b, 'boot', '5A3626', tall=300); return b


def rf363a():
    b, h, C = who('rf363a', 'Wo', 'fair', 5, up=34, smile=.1, age=.6, brow='6A3428'); hair(C, 'pixie', '7A3E2E', top=28, side=9); t = jacket(b, '40506A', open=0, under=None, collar='hood', hem=860, zip='D8702E', trim='D8702E', pockets=('hip', 'chest'), lining='2A2A34'); belt_over(b, t, INK, SILVER_, 1055); hip_bag(b, on(b, t), 160, '55352A', '4AC8A0', 'D8702E', (32, 24, 46), 20); cargos(b, '3E3A44'); shoes(b, 'boot', '7A4A30'); return b
def rf363b():
    b, h, C = who('rf363b', 'M', 'dark', 0, up=30, smile=-.1); hair(C, 'curls', '1E1614', side=6, top=22, nape=6); t = jacket(b, '36343C', open=0, under=None, hem=1000, cuff='rib', pockets='chest', pattern=yoke('6A1E2A', 1425)); radio(b, t, 120, 1430); cargos(b, '34323A', belt=INK, buckle=SILVER_, cuffed=False, hem=66); shoes(b, 'boot', BLACK); return b
def rf363c():
    b, h, C = who('rf363c', 'Wh', 'pale', 0, up=42, belly=True, smile=0.); hair(C, 'curls', '26201F', side=22, top=32, nape=14); t = jacket(b, '38343E', open=0, under=None, collar='stand', ccol='3A50B8', hem=940, pockets='slit', pattern=mix(yoke('3A50B8', 1430), piping('A8A4AC', 84, (1420, 940), 3))); camera(b, t, INK, 1240, '3A50B8'); cargos(b, '3E3A44'); shoes(b, 'boot', INK); return b
def rf363d():
    b, h, C = who('rf363d', 'M', 'tan', 1, up=32, smile=.4, brow='7A3E26'); hair(C, 'bob', 'A85632', low=44); headlamp(C, lift=42, th=1.02); t = jacket(b, '5A5862', open=0, under=None, collar='stand', hem=1000, pockets='chest', pattern=yoke('6A2030', 1415)); p = cargos(b, '3A383E', belt=INK, buckle=SILVER_, cuffed=False, hem=66); [hip_bag(b, p, x, INK, SILVER_, SILVER_, (32, 24, 40), 14) for x in (-160, 160)]; shoes(b, 'boot', INK); return b


def rf364a():
    b, h, C = who('rf364a', 'W', 'brown', 0, up=30, smile=0.); hair(C, 'braid', '1E1816', low=160); earrings(C, r=5); inner(b, 'E8DCC8', 'crew'); t = jacket(b, '46522E', open=44, under=None, hem=1020, sleeve='rolled', zip=None, button='2E361E', pockets='chest'); backpack(b, t, '7A5230', (110, 62, 160), 1260, strap='D8C8A4'); cargos(b, 'A0522E', belt='5A3424', buckle=GOLD); watch(b); shoes(b, 'boot', '7A6038'); return b
def rf364b():
    b, h, C = who('rf364b', 'Mh', 'tan', 0, up=22, smile=.6); hair(C, 'curls', '34221E', 1.05, side=8, top=4, nape=8); helmet(C, '2A9A94', 'site', 'E0602E'); headlamp(C, 'E0602E', lift=58); inner(b, '1E7A78', 'crew'); jacket(b, 'C89A5E', open=46, under=None, hem=900, sleeve='rolled', zip=None, button='7A5230', pockets=('hip', 'chest')); cargos(b, '463E3C', belt='4A3228', buckle=SILVER_, cuffed=False, hem=66); watch(b); shoes(b, 'boot', 'B8702E', '2A8A84', 'E0602E'); return b
def rf364c():
    b, h, C = who('rf364c', 'W', 'dark', 0, up=30, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=5); inner(b, '3A3C5A', 'shirt', 'shirt'); jacket(b, 'B8862E', open=48, under=None, hem=1080, sleeve='rolled', zip=None, button='6A4A20', pockets='chest', pattern=dirt('7A5A2E', .15, .03)); p = cargos(b, '45466A', belt='5A3828', buckle=SILVER_); kneepads(b, p); [hip_bag(b, p, x, '6A4630', GOLD, GOLD, (32, 24, 42), 14) for x in (-160, 160)]; shoes(b, 'boot', '4A3E3C'); return b
def rf364d():
    b, h, C = who('rf364d', 'Mt', 'fair', 5, up=32, smile=.2, age=.8, brow='A08A5E'); hair(C, 'curls', 'D0BC8A', side=8, top=24, nape=7); inner(b, '7A2A34', 'crew'); jacket(b, '6E7684', open=50, under=None, hem=1000, sleeve='rolled', zip=None, button='4A505E', pockets='chest'); p = cargos(b, 'A88A5E', belt='6A3E2A', buckle=GOLD, cuffed=False, hem=66); hip_bag(b, p, -160, '6A3626', GOLD, GOLD, (42, 26, 50), 14); shoes(b, 'boot', '6A3E2A'); return b


def shell_(b, col, hem=900, z='B9B6BC', open=0, under=None, lining=None, **k): return jacket(b, col, open=open, under=under, collar='hood', hem=hem, zip=z, fit=1.4, lining=lining, pockets=k.pop('pockets', 'slit'), **k)
def rf365a():
    b, h, C = who('rf365a', 'W', 'tan', 0, up=36, smile=0.); hair(C, 'pixie', '5E3020', top=34, side=9); patch = lambda c, h_, a: lay(c, lin('34385A'), 1.*((h_ < b.run[3]*.55)+(np.hypot((h_-b.run[3])/52, (np.abs(a)-180)/90) < 1) > 0)); t = shell_(b, 'D8622A', pattern=yoke('34385A', 1425), armband=patch); radio(b, t, 100, 1400, 'E0A93A'); cargos(b, '34385A'); shoes(b, 'boot', INK); return b
def rf365b():
    b, h, C = who('rf365b', 'Mt', 'tan', 5, up=28, smile=.4, age=.6); hair(C, 'bun', '34302F', top=12, side=9); goggles(C, True, '5A6A7A', INK, INK); shell_(b, '2E4AA8', pattern=yoke('8A8C98', 1400), armband=lambda c, h_, a: lay(c, lin('8A8C98'), 1.*(np.abs(a) < 36))); cargos(b, '403C44', cuffed=False, hem=66); shoes(b, 'boot', '5A5248'); return b
def rf365c():
    b, h, C = who('rf365c', 'Wh', 'pale', 1, up=34, belly=False, smile=.4, brow='8A3E22'); hair(C, 'bob', 'A84E2A', low=50); t = shell_(b, '55284E', z='8AC8A0', pattern=piping('8AC8A0', 84, (1430, 900), 4), armband=armbands(b, (.6, 1.8), 6, '8AC8A0', None)); backpack(b, t, '3E3C46', (110, 64, 150), 1260); belt_over(b, t, INK, '8AC8A0', 1050, 12); radio(b, t, -120, 1420, aerial=True); cargos(b, '4E3450', pattern=sidestripe('8AC8A0', 5)); shoes(b, 'boot', '4A5048'); return b
def rf365d():
    b, h, C = who('rf365d', 'Mh', 'brown', 0, up=20, smile=.4); hair(C, 'crop', '1E1614', 1.0); t = jacket(b, '24482E', open=0, under=None, collar='stand', hem=890, zip='D8803A', fit=1.6, pockets=('hip', 'chest'), pattern=lambda c, P, b: lay(c, lin('D8803A'), 1.*(np.abs(b.flat(P[2])-1412) < 6))); headscarf_hood(b, C, '24482E'); slacks(b, '3E3C42', belt=None, fit=1.4); shoes(b, 'boot', INK); return b
def headscarf_hood(b, C, col): from extras import headscarf; headscarf(b, C, col, None, 1500, 22, False)


def rf366a():
    b, h, C = who('rf366a', 'Wo', 'dark', 5, up=38, smile=.5, age=.8, brow='6A686C'); hair(C, 'curls', '77757C', side=14, top=30, nape=10); earrings(C, r=5); inner(b, 'E8DCC8', 'crew', 'turtle'); t = shell_(b, '6A2844', 880, open=34, lining='6E7E52', pockets=('hip', 'chest'), trim='6E7E52'); binoculars(b, t); cargos(b, '6E7A50'); shoes(b, 'boot', '6A4A34'); return b
def rf366b():
    b, h, C = who('rf366b', 'Mh', 'tan', 0, up=30, smile=.7); hair(C, 'locks', '8A2E22', low=10); t = hoodie(b, 'A02A30', pocket=False); v = Top(b, 'Padded waistcoat', '34364E', hem=960, ease=1.7, inner=15, neck='vee', sleeve=None, open=54, tuck=False, puff=64); v.make(arms=False); tube_(b, v); cargos(b, 'C89A62', cuffed=False, hem=66); shoes(b, 'boot', '6A4030'); return b
def tube_(b, v):
    from extras import sash
    sash(b, v, 'B8803A', (), side=1, half=13); z = b.real(960); w = b.ring(z)[0]+66; f = b.centre(z)+16; b.rope('Telescope', [(np.array([[w, f, z-120], [w, f, z+20]]), 20.), (np.array([[w, f, z+20], [w, f, z+100]]), 16.)], '3A3038', .5, .1, 'hips', 200, 1., sides=14); b.rope('Telescope rings', [(np.array([[w, f, q], [w, f, q+12]]), r) for q, r in ((z-122, 22.), (z+16, 21.), (z+94, 18.))], GOLD, .8, 1., 'hips', 160, 1., sides=14)
def rf366c():
    b, h, C = who('rf366c', 'W', 'pale', 1, up=24, smile=0., brow='8A3E22'); hair(C, 'curls', 'A84E2A', 1.05, side=18, top=4, nape=18); beanie(C, 'D8922E'); inner(b, 'E8DCC8', 'crew', 'turtle'); t = shell_(b, '3A3C62', 890, open=20, pattern=yoke('D8922E', 1390), pockets='hip', trim='2E3050'); sling(b, t, '4A3E5A', (92, 34, 74), 1, 900, strap='7A4A30'); cargos(b, '5E5A34'); shoes(b, 'boot', '7A4A34'); return b
def rf366d():
    b, h, C = who('rf366d', 'Mh', 'tan', 0, up=20, smile=.7); hair(C, 'curls', '34221E', 1.05, side=8, top=4, nape=8); beanie(C, '1EA898'); [alien(b, C, s) for s in (1, -1)]; tee(b, '40586E', 'crew', 'long', 1., hem=970); v = Top(b, 'Padded waistcoat', '3A363E', hem=930, ease=1.7, inner=14, neck='shirt', sleeve=None, open=30, tuck=False, puff=60, trim='1EA898'); v.make(arms=False); v.collar('stand'); binoculars(b, v); cargos(b, '66503A', cuffed=False, hem=66); shoes(b, 'boot', INK); return b
def alien(b, C, s):
    from kit import ell
    p = np.asarray(C.at(np.array(.62), np.array(s*.30), 24), float).ravel(); b.add('Hat eye %d' % s, lambda P: ell(P, p, (17, 11, 12), ry=s*22), p-[28, 22, 24], p+[28, 22, 24], 1.5, '1A181C', .7, 0., 'head', 120, 1.)
