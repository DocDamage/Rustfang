"""Boxers, volleyball, swim coaches, arena announcers, cinema ushers, projectionists, costume and make-up, promoters, festival medics."""
from dress import *
from extras import backpack_straps, buttons2, card, kerchief, on, sash, straps, whistle
from prints import frogs
from tops import kepi, sun_visor
from cast.a064_072 import tape_measure
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a267_276 import bags, straps_ as towel
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
def wraps(b, col='F0E8DC'): watch(b, col, col); watch(b, col, col, left=False)


def boxer(b, top, legs, band_, side=None, boot=INK, lace=None, sleeve=None, glove=None, gloss=.55):
    t = tank(b, top, 'tank', .5, tuck=True, glove=glove) if sleeve is None else tee(b, top, 'crew', sleeve, .6, tuck=True, glove=glove); shorts(b, legs, hem=560, shoe=200, ease=(22, 26, 34, 42, 38), gloss=gloss, pattern=mix(sidestripe(side or band_, 11), bands((1015, 985), 17, band_, None))); shoes(b, 'boot', boot, '26242A', lace or CREAM, tall=280); return t
def rf277a():
    b, h, C = who('rf277a', 'W', 'brown', 0, up=36, smile=0.); hair(C, 'curls', '6A3422', side=8, top=30, nape=6); earrings(C, r=8); boxer(b, '244A34', 'D8843A', 'B8602A', boot='24402E', lace='D8843A'); jacket(b, '1E4A34', open=66, under=None, collar=None, hem=760, fit=1.1, sleeve='short', zip=None, pockets='', gloss=.6, pattern=piping('D8843A', 78, (1500, 760), 5), armband=armbands(b, (.6,), 7, 'D8843A', None)); wraps(b); return b
def rf277b():
    b, h, C = who('rf277b', 'Mt', 'tan', 0, up=30, smile=.4); hair(C, 'curls', '3A2622', side=6, top=20, nape=5); boxer(b, 'B8B4B8', '6A1E40', '7ACA9A', boot='4A2A34'); wraps(b); return b
def rf277c():
    b, h, C = who('rf277c', 'Wt', 'pale', 0, up=34, smile=-.1); hair(C, 'curls', '26201F', side=8, top=26, nape=6); boxer(b, '244A34', '1E4430', 'EEE4D0', boot='24402E', glove='1E5A3A'); return b
def rf277d():
    b, h, C = who('rf277d', 'Mh', 'dark', 1, up=26, smile=.5, brow='9A8A5A'); hair(C, 'short curls', 'D8C48A', top=16, side=5); boxer(b, '4A302A', '46302A', '6AA8E8', boot='4A302A', lace='8AB8E8'); hoodie(b, '4A302A', sleeve=None, zip=True, lining='6AA8E8', hem=1000, pocket=False); wraps(b); return b


def volley(b, col, trim, legs, side=None, sleeve='short', low=600, pads=INK, sock=WHITE_, st=210, armband=None, neck='vee'): t = tee(b, col, neck, sleeve, .7, hem=970, trim=trim, pattern=side_panels(side) if side else piping(trim, 82, (1500, 1385), 3), armband=armband or armbands(b, (.58,), 5, trim, None)); shorts(b, legs, hem=low, shoe=100, ease=(14, 16, 20, 26, 22), pattern=sidestripe(trim, 8)); socks(b, pads, 470, 330); return t
def rf278a():
    b, h, C = who('rf278a', 'W', 'tan', 1, up=36, smile=0., brow='A8803E'); hair(C, 'curls', 'D8B674', side=14, top=28, nape=8); volley(b, 'A8362A', 'EEE0C8', INK, INK, None); shoes(b, 'sneaker', 'C84A3A', CREAM, stripe=CREAM); return b
def rf278b():
    b, h, C = who('rf278b', 'M', 'tan', 0, up=26, smile=.3); hair(C, 'bun', '26201F', top=10, side=8); volley(b, '6A1A30', 'E0D0C8', '6A1A30'); shoes(b, 'sneaker', 'C8BCC0', CREAM, stripe='6A1A30'); return b
def rf278c():
    b, h, C = who('rf278c', 'W', 'pale', 0, up=28, smile=0.); hair(C, 'bun', '26201F'); t = tee(b, '34503E', 'vee', 'short', .7, hem=960, trim=CREAM, pattern=side_panels('E0D8C8', 80, 122)); leggings(b, '4A464E', hem=110, pattern=mix(lambda c, P, b: lay(c, lin('34503E'), 1.*(P[2] > b.real(660))), lambda c, P, b: lay(c, lin(CREAM), 1.*(np.abs(P[2]-b.real(660)) < 5)), knees('2E2C32'))); shoes(b, 'sneaker', 'E4DECC', CREAM, stripe='4A6A54'); return b
def rf278d():
    b, h, C = who('rf278d', 'Mt', 'dark', 0, up=28, smile=.4); hair(C, 'short curls', '1E1614', top=16, side=6); volley(b, '1E4A2C', 'D8843A', '1E4A2C', sock=INK); shoes(b, 'boot', INK, tall=170); return b


def coach(b, col, line, legs=None, **k): return tracksuit(b, col, line, legs, **k)
def rf279a():
    b, h, C = who('rf279a', 'Wh', 'fair', 0, up=36, belly=False, smile=0., age=.3); hair(C, 'curls', '34262A', side=16, top=24, nape=10); sun_visor(C, 'E0A02A'); t = coach(b, '4A4650', 'E0A02A', pattern=yoke('E0A02A', 1450)); whistle(b, t); shoes(b, 'sneaker', 'D8D4C8', CREAM, stripe='6A6870'); return b
def rf279b():
    b, h, C = who('rf279b', 'M', 'dark', 0, up=28, smile=.4, brow='8A7A54'); hair(C, 'short curls', 'D8C490', top=16, side=5); t = coach(b, '2E3258', 'D8642E'); towel(b, t, 'F0E8D8', 'D8642E'); whistle(b, t); shoes(b, 'sneaker', 'C8C4CC', CREAM, stripe='D8642E'); return b
def rf279c():
    b, h, C = who('rf279c', 'Wo', 'dark', 5, up=4, smile=.1, age=.7, brow='4A4040'); hair(C, 'buzz', '6A6468', top=1.2, side=1.2, nape=1.2); t = coach(b, '6A1E34', 'E8DCD4', legs='55526E'); whistle(b, t); p = on(b, t); hip_bag(b, p, -160, INK, SILVER_, SILVER_, (20, 14, 22), 0); shoes(b, 'sneaker', 'C8C4CC', CREAM, stripe='6A6890'); return b
def rf279d():
    b, h, C = who('rf279d', 'M', 'fair', 1, up=28, smile=.5, brow='5A3A28'); hair(C, 'crop', '7A5238'); knit(b, 'A8A4A8', collar='stand', fit=.9); v = Top(b, 'Coach waistcoat', '7A1E34', hem=960, ease=1.1, inner=12, neck='shirt', sleeve=None, tuck=False, pattern=side_panels('A8A4A8', 84, 124)); v.make(arms=False); v.collar('stand'); v.zip(1450); whistle(b, v); slacks(b, '3E3A42', belt=None, pattern=sidestripe('8A2A3E', 8)); shoes(b, 'sneaker', 'A8A0A8', CREAM, stripe='7A1E34'); return b


def rf280a():
    b, h, C = who('rf280a', 'Wh', 'fair', 1, up=36, belly=False, smile=0., brow='A8803E'); hair(C, 'curls', 'D0A862', side=18, top=26, nape=14); earrings(C, r=8); t = blazer(b, '2E305A', WHITE_, None, open=0, button=None, lapel='8A88A0', armband=armbands(b, (1.8,), 26, '3A50C0', None)); buttons2(t, [1240, 1160, 1080], 52, GOLD, 9); sash(b, t, '3450C0', side=-1, half=34); slacks(b, '34325A', belt=None, fit=1.2); shoes(b, 'boot', INK); return b
def rf280b():
    b, h, C = who('rf280b', 'M', 'brown', 5, up=26, smile=.4, age=.6, brow='4A4648'); hair(C, 'bun', '55525A', top=12, side=8); suit(b, '3E3E46', WHITE_, 'bow:E0A02E', open=22, button=INK, square='E0A02E', lapel='26262E', shoe=BLACK); return b
def rf280c():
    b, h, C = who('rf280c', 'Wt', 'tan', 0, up=34, smile=.6, lipstick='A8433E'); hair(C, 'braid', '6A3A26', low=230); earrings(C); t = blazer(b, '2E4A34', WHITE_, None, open=22, button=GOLD, lapel='C8803A', armband=armbands(b, (1.8,), 6, 'D8903A', None)); joggers(b, '463A3E', hem=120); shoes(b, 'low', '3A2422'); return b
def rf280d():
    b, h, C = who('rf280d', 'M', 'dark', 0, up=28, smile=.9); hair(C, 'short curls', '1E1614', top=16, side=6); blazer(b, '1E505E', WHITE_, 'bow:C8502E', open=22, button=INK, lapel='1E343E', gloss=.4); slacks(b, '3A363E', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b


def torch(b, p, x=-150): return hip_bag(b, p, x, '2A282E', SILVER_, SILVER_, (14, 14, 50), 14)
def rf281a():
    b, h, C = who('rf281a', 'W', 'brown', 0, up=40, smile=0., lipstick='7A342E'); hair(C, 'bun', '1E1816', 1.05); kepi(C, '34386A', 'D8A02E'); earrings(C, r=5); t = blazer(b, '34386A', WHITE_, 'bow:D8A02E', open=0, button=None, armband=armbands(b, (1.8,), 6, 'D8A02E', None), pattern=bands((850,), 5, 'D8A02E', None)); buttons2(t, [1240, 1160, 1080], 50, GOLD, 9); p = slacks(b, '34386A', belt=None, pattern=sidestripe('D8A02E', 7)); torch(b, on(b, t)); shoes(b, 'loafer', BLACK); return b
def rf281b():
    b, h, C = who('rf281b', 'M', 'tan', 1, up=40, smile=.6, brow='7A3A22'); hair(C, 'bob', 'A8522A', 1.05, low=30); kepi(C, '8A1E34', '55587A'); t = cadet(b, '8A1E34', '6A6E90', '55526A', buttons='D8A02E', cuffs='D8A02E', pattern=frogs('D8A02E', half=46)); torch(b, on(b, t)); shoes(b, 'low', BLACK); return b
def rf281c():
    b, h, C = who('rf281c', 'W', 'brown', 0, up=40, smile=.1, lipstick='8E3A34'); hair(C, 'pixie', '4A2A22', 1.05, top=10, side=8); kepi(C, 'A83228', '6A1E1E'); earrings(C, r=5); t = shirt(b, 'A02E2A', 'short', tuck=False, hem=920, collar='stand', buttons=GOLD, flare=8, pattern=mix(bands((933,), 5, 'E0A93A', None), piping('E0A93A', 16, (1500, 920), 3)), armband=armbands(b, (.6,), 6, 'E0A93A', None)); necktie(b, t, 'bow:2A282E'); slacks(b, '3E3A40', belt=None, pattern=sidestripe('D8A02E', 6)); torch(b, on(b, t), 150); shoes(b, 'low', BLACK); return b
def rf281d():
    b, h, C = who('rf281d', 'Mh', 'fair', 6, up=38, smile=.6, age=1., brow='8A8684'); hair(C, 'curls', '8A888C', 1.05, side=20, top=6, nape=10); kepi(C, '24502E', 'E8DCC0', 40); t = blazer(b, '24482E', WHITE_, 'bow:2A3A2E', open=0, button=None, pattern=mix(frogs('E0A93A', (1230, 1160, 1090), 40), bands((850,), 5, 'E8DCC0', None)), armband=armbands(b, (1.78,), 6, 'E8DCC0', None)); slacks(b, '3E3838', belt=None, fit=1.2); shoes(b, 'low', BLACK, gloss=.7); return b


def rf282a():
    b, h, C = who('rf282a', 'Wt', 'brown', 0, up=34, smile=0.); hair(C, 'braid', '34221E', low=230); earrings(C); t = shirt(b, 'D88A4A', 'rolled'); dungarees(b, t, '6A6236', cargo=True, roll=28, hem=120); shoes(b, 'boot', '6A3E2A'); return b
def rf282b():
    b, h, C = who('rf282b', 'Mh', 'brown', 5, up=28, smile=.5, age=.5, brow='4A4648'); hair(C, 'side', '4A484E', side=8); t = shirt(b, '6A6878', 'short', pattern=lambda c, P, b: lay(c, lin('8A2A3E'), 1.*(np.abs(b.flat(P[2])-1445) < 4)), armband=armbands(b, (.6,), 6, '8A2A3E', None)); t.pocket(100, 1340, (44, 46)); p = slacks(b, '403C48', belt=INK, buckle=SILVER_, fit=1.2); hip_bag(b, p, -158, '7A342A', INK, INK, (32, 24, 50), 26); shoes(b, 'low', '34302E'); return b
def rf282c():
    b, h, C = who('rf282c', 'W', 'fair', 1, up=32, smile=0., brow='6A2E20'); hair(C, 'bun', '7A3424'); earrings(C, r=6); coverall(b, '2E5036', sleeve='short', belt='7A4A2E', buckle=GOLD, cargo=False); shoes(b, 'boot', '7A3E2A'); return b
def rf282d():
    b, h, C = who('rf282d', 'M', 'fair', 5, up=32, smile=.6, age=.7, brow='8A7A64'); hair(C, 'curls', 'A89A80', side=8, top=22, nape=6); inner(b, 'D8C8A0', 'shirt', 'shirt'); cardigan(b, '7E261E', 20, 920, 1.2, buttons='C8A060', pattern=CABLE('561610')); slacks(b, '463E44', belt=None); shoes(b, 'low', '5A3428'); return b


TAPE = lambda c, u, z: lay(c, lin('4A3A1E'), 1.*((z % 14) < 2.4)*(u > 0))
def tape(b, t, col='A8D8A0'): straps(b, t, col, TAPE, 11, 1080, None, 88, 'Tape measure', None)
def rf283a():
    b, h, C = who('rf283a', 'Wo', 'brown', 5, up=36, smile=.7, age=.4, brow='3A3436'); hair(C, 'curls', '3E393E', side=8, top=28, nape=6); earrings(C); t = shirt(b, '55284A', 'rolled'); tape(b, t); p = slacks(b, '403A44', belt=None); half_apron(b, '5E2E52', 800); bow_back(b, t, '46203C'); hip_bag(b, p, -170, '7A4030', GOLD, GOLD, (24, 18, 40), 16); shoes(b, 'low', INK); return b
def rf283b():
    b, h, C = who('rf283b', 'Mh', 'fair', 5, up=30, smile=.6, age=.7, brow='4A4648'); hair(C, 'side', '6A686C', side=14, top=18); t = shirt(b, 'E8D8BC', 'rolled'); v = utility(b, '2A4E70', 40, None); tape(b, v, 'E0B82E'); slacks(b, '46424E', belt='6A4030', buckle=GOLD, fit=1.2); shoes(b, 'low', '34302E'); return b
def rf283c():
    b, h, C = who('rf283c', 'W', 'tan', 0, up=4, smile=.1); earrings(C, r=6); t = shirt(b, '3A409A', 'rolled'); p = cargos(b, '46424C'); tie_apron(b, t, p, '3E3A40', 640, '55505A'); tape(b, t, 'E0C83A'); rag(b, p, 150, '3A50B0', 925); shoes(b, 'boot', INK); return b
def rf283d():
    b, h, C = who('rf283d', 'Mh', 'fair', 1, up=34, smile=.7, brow='9A7A4E'); hair(C, 'curls', 'C09A60', side=14, top=26, nape=10); t = shirt(b, '24908E', 'rolled'); p = slacks(b, '463E48', belt=None, fit=1.2); apron(b, t, '463E48', 620, p=p); bow_back(b, t, '463E48'); tape(b, t, 'E8DC9A'); watch(b, 'A83A34', 'A83A34'); shoes(b, 'low', INK); return b


def brushes(b, p, x=-158, col='7A4030'):
    c, out = hip_bag(b, p, x, col, lin(col)*.6, lin(col)*.8, (44, 26, 48), 20)
    side = np.array([out[1], -out[0]]); L = []; T = []
    for i, w in enumerate((-26, -9, 9, 26)): q = c[:2]+side*w; z = np.linspace(c[2]+30, c[2]+84+8*(i % 2), 6); L.append((np.c_[0*z+q[0], 0*z+q[1], z], 3.6)); T.append((np.c_[[q[0]]*4, [q[1]]*4, z[-1]+np.array([0, 10, 22, 32])], np.array([5., 9., 10., 4.])))
    b.rope('Brush handles', L, '2A282E', .5, 0., 'hips', 160, 1., sides=6); b.rope('Brush hair', T, 'E0C8A8', .1, 0., 'hips', 220, 1., sides=8)
def rf284a():
    b, h, C = who('rf284a', 'W', 'brown', 0, up=36, smile=0., lipstick='7A342E'); hair(C, 'pixie', '34221E', top=34, side=10); earrings(C); t = shirt(b, 'E8D8C4', 'rolled'); p = cargos(b, '46424A'); tie_apron(b, t, p, '34505E', 650, '9A5230'); brushes(b, p); hip_bag(b, p, 158, 'A8482E', '6A2A1A', '6A2A1A', (28, 26, 34), 20); shoes(b, 'boot', BLACK); return b
def rf284b():
    b, h, C = who('rf284b', 'Mh', 'tan', 0, up=30, smile=.5); hair(C, 'curls', '34241F', side=5, top=18, nape=5); t = shirt(b, '1E9A9A', 'short'); p = slacks(b, '463C46', belt=None, fit=1.2); apron(b, t, '463C44', 620, p=p); bow_back(b, t, '463C44'); brushes(b, p, -170, INK); shoes(b, 'boot', '34302E'); return b
def rf284c():
    b, h, C = who('rf284c', 'Wh', 'dark', 0, up=4, belly=False, smile=.5, lipstick='8E3A44'); earrings(C); t = shirt(b, '6A6470', 'short'); p = slacks(b, '55525E', belt=None, fit=1.4); apron(b, t, '3E3A42', 660, p=p, strap=False, edging=GOLD); straps(b, t, 'D8A02E', half=12, low=1330, x=80, name='Apron straps', clip=None); bow_back(b, t, 'D8A02E'); brushes(b, p, -170); shoes(b, 'boot', INK); return b
def rf284d():
    b, h, C = who('rf284d', 'M', 'fair', 5, up=30, smile=.5, age=.6, brow='4A4648'); hair(C, 'curls', '5A585E', side=8, top=20, nape=6); shirt(b, '8AA07E', 'short'); v = Top(b, 'Work waistcoat', '5E2A46', hem=1010, ease=1., inner=11, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.collar('stand'); v.zip(1440); v.pocket(96, 1330, (44, 48)); p = slacks(b, '34323A', belt=None); half_apron(b, '3A363C', 640); bow_back(b, v, '3A363C', 1040); brushes(b, p, -165, INK); shoes(b, 'boot', BLACK); return b


def rf285a():
    b, h, C = who('rf285a', 'Wo', 'fair', 5, up=36, smile=0., age=.7, brow='9A8A6A', lipstick='A8433E'); hair(C, 'curls', 'D8CBA8', side=14, top=26, nape=10); earrings(C, 'C9C7CC'); t = blazer(b, '7A7682', '5A2444', None, open=26, button=GOLD, gloss=.65); card(b, t, 6, 1250, ribbon='34323A'); slacks(b, '5E2444', belt=None); shoes(b, 'loafer', '26202A', gloss=.7); return b
def rf285b():
    b, h, C = who('rf285b', 'M', 'fair', 1, up=36, smile=.4, brow='9A7A4E'); hair(C, 'curls', 'C0A060', side=10, top=30, nape=8); t = blazer(b, 'C8882A', WHITE_, None, open=40, button=INK, lapel='34285A', square='F0E8D8'); card(b, t, 6, 1250, ribbon='34285A'); slacks(b, '34265A', belt=None, gloss=.45); shoes(b, 'low', BLACK, gloss=.7); return b
def rf285c():
    b, h, C = who('rf285c', 'Wh', 'tan', 0, up=36, belly=False, smile=.1); hair(C, 'curls', '26201F', side=16, top=26, nape=12); earrings(C, r=13); tee(b, 'B0502E', tuck=True); t = jacket(b, '24465A', open=56, under=None, collar='lapel', hem=1050, fit=1., sleeve='rolled', zip=None, pockets=''); card(b, t, 6, 1240, ribbon='34323A'); joggers(b, '24465A', hem=140); shoes(b, 'boot', BLACK); return b
def rf285d():
    b, h, C = who('rf285d', 'Mh', 'brown', 0, up=4, smile=0., brow='1E1816'); t = blazer(b, '34365A', 'C0602E', None, open=44, button=INK); card(b, t, 6, 1240, ribbon='B8543A'); slacks(b, '34365A', belt=INK, buckle=SILVER_, fit=1.2); shoes(b, 'low', BLACK, gloss=.7); return b


def pack(b, t, col, strap=INK, mark=None): return backpack(b, t, col, (112, 66, 160), 1270, strap=strap)
def rf286a():
    b, h, C = who('rf286a', 'Wt', 'brown', 0, up=34, smile=.1); hair(C, 'curls', '26201F', side=5, top=28, nape=5); earrings(C, r=7); t = shirt(b, 'E0A82A', 'short', pattern=bands((1330, 1160), 15, 'C8C8D0', None), armband=armbands(b, (.4,), 14, 'C8C8D0', None)); p = cargos(b, '3E3C5E', belt=INK, buckle=GOLD); pack(b, t, '2E2C34'); hip_bag(b, p, 158, INK, '7AB0E0', '7AB0E0', (28, 26, 54), 16); watch(b); shoes(b, 'boot', INK); return b
def rf286b():
    b, h, C = who('rf286b', 'M', 'dark', 5, up=22, smile=.6, age=.8, brow='6A6664'); hair(C, 'braid', '4E4A50', low=40); t = jacket(b, '5A9ADC', open=0, under=None, collar='hood', hem=920, pattern=bands((1300, 1110), 19, 'D4D6DC', None), armband=armbands(b, (.6, 1.25), 18, 'D4D6DC', None)); pack(b, t, '34405A'); cargos(b, '4A302A', cuffed=False, hem=66); shoes(b, 'boot', '34302E'); return b
def rf286c():
    b, h, C = who('rf286c', 'Wh', 'dark', 5, up=32, belly=True, smile=0., age=.7, brow='5A4A44'); hair(C, 'curls', '6A5648', side=12, top=20, nape=8); earrings(C, r=5); t = shirt(b, '1E9890', 'short', tuck=False, hem=940, fit=1.2, pattern=mix(side_panels(INK, 92, 134), bands((1330,), 14, 'C8D0D4', None)), armband=armbands(b, (.48,), 14, 'C8D0D4', None)); pack(b, t, '2E2C34'); p = cargos(b, '46424E'); hip_bag(b, on(b, t), -40, '1E8880', INK, INK, (76, 28, 42), 24); shoes(b, 'boot', '4A4448'); return b
def rf286d():
    b, h, C = who('rf286d', 'M', 'fair', 1, up=34, smile=.4, brow='8A3E22'); hair(C, 'bob', 'A84E22', low=64); shirt(b, '2A4A62', 'short'); v = Top(b, 'Medic waistcoat', '34343C', hem=990, ease=1.1, inner=13, neck='shirt', sleeve=None, tuck=False, pattern=bands((1190, 1110), 12, 'C8602E', None)); v.make(arms=False); v.zip(1430); v.pocket(98, 1330, (42, 44)); radio(b, v, 112, 1420); pack(b, v, 'B8502E'); cargos(b, '3E3A44', cuffed=False, hem=66); shoes(b, 'boot', INK); return b
