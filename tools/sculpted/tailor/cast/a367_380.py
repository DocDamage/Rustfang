"""Contest eaters, living statues, impersonators, horror fans, chalk artists, poets, treasure hunters, birdwatchers, toy dealers, roller derby, escape rooms, flash mobs, puppeteers, midnight films."""
from dress import *
from extras import binoculars, buttons2, cape, card, cord, ear_defenders, elbow_pads, epaulettes, kerchief, keys, on, posy, scarf, skates, straps, wide_sleeves, wreath
from kit import box, cap, ell, si, spline, su
from tops import band, beanie, brimmed, crown, helmet, kepi
from prints import brocade, checks, chest_mark, fringe, frogs, mends, paint_marks, paws, sequins
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a237_246 import bodice
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
CHALK = paint_marks(('E0D0B0', 'D87A9A', '7AB0D0', 'E0B860'), .16, .03)
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))
front = lambda P, b: P[1] > b.centre(P[2])


def eater(b, col, trim, mark, side=None, ribbon='F0E8DC', sleeve=None):
    t = tee(b, col, 'crew', 'short', .9, hem=970, trim=trim, pattern=side_panels(side) if side else None, armband=sleeves(sleeve) if sleeve else None)
    c0, line = lin('EFE4CE'), lin(trim); y = lambda P: b.flat(P[2]); edge = lambda P: np.maximum(np.maximum(np.abs(P[0])-90, 1165-y(P)+.0022*P[0]**2), y(P)-1462+.6*np.maximum(60-np.abs(P[0]), 0))
    def paint(P, n): c = np.tile(c0, (len(P[0]), 1)); mark(c, P[0], y(P)-1300); lay(c, line, .8*(np.abs(edge(P)+7) < 2)); return c
    b.add('Paper bib', lambda P: si(np.abs(t.plain(P)-4.5)-1.8, np.maximum(edge(P), b.centre(P[2])-P[1]), 2), (-110, b.mid-40, b.real(1140)), (110, b.mid+330, b.real(1475)), 2., paint, .2, 0., 'chest', 900, 1.); bow_back(b, t, ribbon, 1490, .8); return t
def rf367a():
    b, h, C = who('rf367a', 'W', 'dark', 0, up=56, smile=.3); hair(C, 'puff', '1E1614'); earrings(C, r=4); chili = lambda c, x, z: (lay(c, lin('C8302A'), 1.*(np.hypot((x+z*.6)/42, (z-x*.45+.008*(x+z*.6)**2)/11) < 1)), lay(c, lin('4A7A34'), 1.*(np.hypot(x-34, z-26) < 9))) and None; eater(b, '46322E', '7AB0E0', chili, sleeve='7AB0E0'); joggers(b, '44322E', '7AB0E0'); shoes(b, 'sneaker', '5A8AC0', CREAM, stripe=CREAM); return b
def rf367b():
    b, h, C = who('rf367b', 'Mt', 'tan', 5, up=26, smile=.3, age=.8, brow='6A6260'); hair(C, 'braid', '6A5A54', low=240)
    def burger(c, x, z): lay(c, lin('D8923E'), 1.*(np.hypot(x/44, z/38) < 1)*(np.abs(z) < 34)); lay(c, lin('5A2E1E'), 1.*(np.abs(x) < 45)*(np.abs(z+10) < 8)); lay(c, lin('E8B830'), 1.*(np.abs(x) < 45)*(np.abs(z-1) < 3.5)); lay(c, lin('5A8A3A'), 1.*(np.abs(x) < 46)*(np.abs(z-7-2*np.sin(x*.3)) < 3.5))
    eater(b, '34386A', 'E0A030', burger); shorts(b, '34386A', hem=520, shoe=100, pattern=sidestripe('E0A030', 9)); socks(b, WHITE_, 230, rings=('E0A030',)); shoes(b, 'sneaker', '34386A', CREAM, stripe='E0A030'); return b
def rf367c():
    b, h, C = who('rf367c', 'W', 'tan', 0, up=32, smile=.4); hair(C, 'bun', '34221E'); earrings(C, r=4); rolls = lambda c, x, z: lay(c, lin('B8602E'), 1.*(np.hypot(((x+22) % 44)-22, ((z+20) % 40)-20) < 11)); eater(b, '3A4EB0', 'E8DCD0', rolls, '8A8AA0'); shorts(b, '9A98A0', hem=580, shoe=100, pattern=sidestripe('3A4EB0', 8)); socks(b, WHITE_, 230, rings=('3A4EB0',)); shoes(b, 'sneaker', '3A4EB0', CREAM, stripe=CREAM); return b
def rf367d():
    b, h, C = who('rf367d', 'Mh', 'fair', 0, up=36, smile=.8); hair(C, 'curls', '26201F', side=10, top=30, nape=8); wing = lambda c, x, z: lay(c, lin('B8562E'), 1.*(np.hypot((x-z*.5)/40, (z+x*.35-8)/18) < 1)*(np.sin(z*.55-x*.2) > -.55)); eater(b, '24482E', 'D8762E', wing); joggers(b, '3E3C44', 'D8762E'); shoes(b, 'sneaker', '3A5A34', CREAM, stripe='D8762E'); return b


def rf368a():
    """Everything on a living statue is one metal, skin and all but the face paint is matt."""
    br = 'A8743A'; b, h, C = who('rf368a', 'Wh', ('A8743A', '8A5A32', '7A4E2A', '5A3820', '8A5030'), 0, up=30, belly=False, smile=-.2, brow='4A2E1A', lips='6A4024'); hair(C, 'bun', '5E3A20'); wreath(C, 'C08A44', .6); t = dress(b, br, 130, 'scoop', None, .7, 90, shoe=60, gloss=.55, pattern=pleats(28, .5)); belt_over(b, t, '7A4E26', 'C08A44', 1080, 14); [b.rope('Drape %d' % s, [(np.c_[s*np.linspace(150, 210, 9), b.mid-20-20*np.sin(np.linspace(0, 3, 9)), np.linspace(b.real(1440), b.real(780), 9)], np.array([10, 16, 22, 26, 28, 28, 26, 20, 6.]))], br, .5, .2, 'chest', 300, 1., sides=8) for s in (1, -1)]; sandals(b, '7A4E26', None); return b
def rf368b():
    sv = 'B4B2B8'; b, h, C = who('rf368b', 'M', 'fair', 1, up=26, smile=.1, brow='8A6A3E'); hair(C, 'curls', 'C8A85E', side=7, top=20, nape=6); joints = lambda c, h_, a: (lay(c, lin('6A686E'), .7*(np.abs(((h_/15) % 1)-.5) < .14)*(np.abs(h_-b.run[3]) < 62)), lay(c, lin('C8642E'), 1.*(np.abs(h_-b.run[5]*.36) < 11))) and None; t = jacket(b, sv, open=0, under=None, collar='stand', hem=1000, glove='A8A6AC', zip=None, pockets='', gloss=.65, fit=1.6, armband=joints); b.rope('Neck ring', [(np.c_[(b.nr+44)*np.cos(np.linspace(0, 6.284, 50)), b.mid+(b.nr+40)*np.sin(np.linspace(0, 6.284, 50)), np.full(50, b.real(1500))], 13.)], '9A98A0', .8, .9, 'chest', 400, 1., sides=10)
    p = joggers(b, sv, hem=200, ease=(26, 28, 30, 30, 22), gloss=.65, pattern=mix(lambda c, P, b: lay(c, lin('6A686E'), .7*(np.abs(((P[2]/16) % 1)-.5) < .14)*(np.abs(P[2]-b.N[2]) < 74)), lambda c, P, b: lay(c, lin('C8642E'), 1.*(np.abs(P[2]-250) < 12)))); belt_over(b, t, '8A888E', 'D8D6DA', 1050, 14); z = b.real(1300); f = float(t.onto([0.], [1300.], t.plain)[0]); b.add('Chest unit', lambda P: box((P[0], P[1]-f-12, P[2]-z), (0, 0, 0), (58, 18, 44), 6), (-64, f-14, z-52), (64, f+38, z+52), 2., 'A4A2A8', .6, .5, 'chest', 200, 1.); b.rope('Unit knobs', [(np.array([[x, f+30, z+q], [x, f+38, z+q]]), 7.) for x in (-34, -11, 11, 34) for q in (-14, 16)], 'C8642E', .5, 0., 'chest', 120, 1., sides=8); backpack(b, t, 'A8A6AC', (130, 80, 170), 1250); shoes(b, 'boot', 'A8A6AC', '8A888E', tall=280); return b
def rf368c():
    st = 'CFC9C4'; b, h, C = who('rf368c', 'Wh', 'brown', 0, up=30, belly=False, smile=0.); hair(C, 'bun', '26201F'); wreath(C, 'E4DEDA', .2); t = dress(b, st, 200, 'crew', 'short', .8, 110, shoe=60, collar='stand', glove='DCD6D2', pattern=mix(dirt('9A948F', .10, .02), pleats(18, .3))); apron(b, t, 'E0DAD5', 360, p=on(b, t), pattern=mix(dirt('A8A29D', .10, .02), lambda c, P, b: lay(c, lin('9A948F'), .9*(np.abs(np.sin(P[0]*.05)*np.sin(b.flat(P[2])*.05)) > .82)*(b.flat(P[2]) < 560)))); bow_back(b, t, '7A2A3E'); shoes(b, 'boot', 'C4BEB9', 'A8A29D', 'E4DEDA', tall=240); return b
def rf368d():
    br = 'A8642E'; b, h, C = who('rf368d', 'M', 'tan', 5, up=36, smile=0., age=.7, brow='6A6260'); hair(C, 'crop', '7A7274', 1.05); kepi(C, br, '7A4420', 40); t = shirt(b, br, 'long', tuck=False, hem=990, collar='stand', buttons=None, gloss=.6, armband=armbands(b, (1.85,), 5, '7A4420', None)); b.add('Sailor collar', lambda P: si(np.abs(t.plain(P)-5)-2.4, np.maximum(np.maximum(1330-b.flat(P[2]), np.abs(P[0])-150), P[1]-b.mid-10+(b.flat(P[2]) > 1500)*80), 3), (-170, b.mid-300, b.real(1310)), (170, b.mid+60, b.real(1530)), 2.4, lambda P, n: (lambda c: (lay(c, lin('D8944E'), 1.*(np.abs(b.flat(P[2])-1346) < 3)), c)[1])(np.tile(lin(br), (len(P[0]), 1))), .6, .2, 'chest', 500, 1.); kerchief(b, t, 'B87038'); p = slacks(b, br, belt=None, fit=1.4, gloss=.6); buttons2(t, [1020], 46, 'D8944E', 9); shoes(b, 'low', '7A4420', gloss=.7); return b


def rays(a, b_=None, z0=1060, n=11): return lambda c, P, b: (lambda q: (lay(c, lin(a), 1.*(np.abs(((q*n) % 1)-.5) < .17)), b_ and lay(c, lin(b_), 1.*(np.abs(((q*n+.5) % 1)-.5) < .06))) and None)(np.arctan2(P[0], np.abs(b.flat(P[2])-z0)+70)/np.pi)
def rf369a():
    b, h, C = who('rf369a', 'Wo', 'dark', 5, up=34, smile=.6, age=.6, brow='4A4648'); hair(C, 'braid', '55525A', low=230); earrings(C, r=8); t = shirt(b, 'B0301E', 'long', tuck=True, buttons=GOLD, gloss=.4, pattern=mix(rays('E0A93A'), sequins('F0C860', 14, .18)), armband=lambda c, h_, a: lay(c, lin(GOLD), 1.*(np.abs(((a/40.) % 1)-.5) < .2)*(h_ > b.run[4]))); belt_over(b, t, GOLD, 'F0C860', 1060, 16); jeans(b, 'B0301E', 'flare', gloss=.4, pattern=lambda c, P, b: lay(c, lin(GOLD), 1.*(np.abs(((np.arctan2(np.abs(P[0])-b.N[0], P[1]-b.N[1])*2.2) % 1)-.5) < .16)*(P[2] < b.N[2]+240))); shoes(b, 'boot', GOLD, 'B8842E', gloss=.7); return b
def rf369b():
    b, h, C = who('rf369b', 'M', 'fair', 0, up=40, smile=.5); hair(C, 'quiff', '26201F'); blazer(b, '7A1E30', 'EFE6D6', None, open=30, button=GOLD, lapel='2E3050', square=WHITE_, trim='E8DCC8', armband=armbands(b, (1.9,), 4, 'E8DCC8', None)); slacks(b, '3E4056', belt=BLACK, buckle=GOLD); shoes(b, 'low', BLACK, gloss=.8); return b
def rf369c():
    b, h, C = who('rf369c', 'Wh', 'fair', 1, up=36, belly=False, smile=.5, brow='7A3420', lipstick='A8323A'); hair(C, 'curls', 'A8482A', side=22, top=30, nape=18); t = jacket(b, '4A1E4A', open=0, under=None, collar='stand', size=1.6, ccol='7A9A5A', hem=850, zip=None, pockets='', flare=30, gloss=.4, pattern=mix(piping(GOLD, 78, (1440, 850), 5), bands((866,), 6, GOLD, None), chest_mark(GOLD, 'star', 0, 1420, 30)), armband=armbands(b, (1.75,), 26, '7A9A5A', None)); belt_over(b, t, '7A9A5A', GOLD, 1055, 20); leggings(b, '4A2048', hem=300); shoes(b, 'boot', '55204E', '3A1838', gloss=.5, tall=330); return b
def rf369d():
    b, h, C = who('rf369d', 'M', 'brown', 0, up=20, smile=.7); hair(C, 'braid', '1E1614', 1.05, low=20); brimmed(C, '34325A', 'D8702E', 36, 58, 4, 0, name='Straw boater'); t = blazer(b, '34365A', 'EFE6D6', 'bow:D8622E', open=44, button=GOLD, hem=960, vest='C8622E', armband=armbands(b, (1.92,), 9, 'EFE6D6', None)); slacks(b, '403E48', belt=None, fit=1.7); shoes(b, 'low', 'E8DCC4', '34323A', gloss=.6, toe=BLACK); return b


def skull(cx=0, z=1290, k=1., col='B8B4B0', dark='26242A'):
    def fn(c, P, b): x, y = (P[0]-cx)/k, (b.flat(P[2])-z)/k; f = front(P, b); lay(c, lin(col), 1.*f*((np.hypot(x/44, (y-12)/42) < 1)+(np.abs(x) < 26)*(np.abs(y+34) < 17) > 0)); lay(c, lin(dark), 1.*f*((np.hypot((np.abs(x)-18)/12, (y-4)/13) < 1)+(np.abs(x)+.6*np.abs(y+18) < 7)+(np.abs(y+38) < 11)*(np.abs(((x+6) % 12)-6) < 1.3)*(np.abs(x) < 25) > 0))
    return fn
def bat(cx, z, k, col): return lambda c, P, b: (lambda x, y: lay(c, lin(col), 1.*front(P, b)*((np.hypot(x/9, y/14) < 1)+(np.abs(x) < 52)*(y < 16-.22*np.abs(x)+4*np.sin(np.abs(x)*.13))*(y > -8-7*np.abs(np.cos(x*.09))+.1*np.abs(x)) > 0)))((P[0]-cx)/k, (b.flat(P[2])-z)/k)
def rf370a():
    b, h, C = who('rf370a', 'Wh', 'tan', 0, up=36, belly=False, smile=.3); hair(C, 'pixie', '3E2620', top=36, side=6); earrings(C, r=5); t = tee(b, '34323A', hem=950, pattern=skull()); from extras import poncho; ribs = lambda c, P, b, e: (lay(c, lin('9A98A8'), 1.*(np.abs(np.sin(np.arctan2(P[1]-b.mid, P[0])*7)) < .07)), lay(c, lin('2E44A8'), 1.*(e < 8))) and None; poncho(b, '2E2C36', 1290, .25, pattern=ribs, name='Bat cape', over=t); card(b, t, 6, 1210, ribbon='2E44C0'); jeans(b, '4A4850'); shoes(b, 'sneaker', '2E44A8', CREAM); return b
def scaled(C, col='6A7A4E'):
    """A rubber monster hood: scales over the skull, a ridge and two fins."""
    crown(C, 16, lambda ph: np.interp(np.abs(ph), (0, .8, 1.5, 2.2, 3.15), (1.12, 1.2, 1.62, 2.0, 2.15)), 8, 'Monster hood', col, .4, lambda c, th, ph: lay(c, lin(col)*.45, .7*(np.abs(np.sin(ph*13)*np.sin(th*15)) < .16))); L = []
    for s in (1, -1):
        for i, a in enumerate(np.linspace(-.7, .8, 6)): p = np.asarray(C.at(np.array(1.62), np.array(s*1.6), 18), float).ravel(); q = p+np.array([s*78*np.cos(a*.8), -30, 74*np.sin(a)]); L.append((np.array([p, (p+q)/2, q]), np.array([12., 11., 4.])))
    for ph in np.linspace(-.9, 2., 8): p = np.asarray(C.at(np.array(abs(ph)), np.array(0. if ph < 0 else np.pi), 20), float).ravel(); L.append((np.array([p, p+[0, -6, 22]]), np.array([10., 3.])))
    C.b.rope('Fins', L, '7E8E5A', .4, 0., 'head', 700, 1., sides=8)
def rf370b():
    b, h, C = who('rf370b', 'Mh', 'tan', 5, up=26, smile=.2, age=.6); scaled(C); t = tee(b, '34323A', hem=900, fit=1.1, pattern=mix(lambda c, P, b: lay(c, lin('7A2A4A'), .8*front(P, b)*(np.hypot(P[0]/100, (b.flat(P[2])-1250)/84) < 1)), skull(-44, 1290, .8, '8A9A7A'), skull(44, 1290, .8, '8A9A7A'))); card(b, t, 6, 1180, ribbon='7A2A4A'); cargos(b, '4A2038', cuffed=False, hem=66); shoes(b, 'sneaker', '6A646A', CREAM); return b
def rf370c():
    b, h, C = who('rf370c', 'W', 'tan', 0, up=34, smile=0.); hair(C, 'curls', '1E1816', side=9, top=30, nape=7); earrings(C, r=5); t = tee(b, '3E3A40', hem=960, pattern=mix(bat(0, 1300, 1.3, '4A8AC0'), skull(0, 1345, .5))); card(b, t, 6, 1190, ribbon='5AA8E0'); sling(b, t, '26242C', (62, 26, 88), 1, 900, strap='26242C'); jeans(b, '40466A', roll='8A8EA4', hem=170); shoes(b, 'boot', INK, '1A181C', '5AA8E0'); return b
def rf370d():
    b, h, C = who('rf370d', 'Mt', 'dark', 0, up=24, smile=.4); hair(C, 'fade', '1E1614', top=14); tee(b, '2E2C32', hem=970); wolf = lambda c, P, b: (lambda x, y, k: (lay(c, lin('2A7A80'), 1.*k*((np.hypot(x/56, y/62) < 1)+(np.abs(np.abs(x)-40)+.4*np.abs(y-66) < 20) > 0)), lay(c, lin('1A181C'), 1.*k*(np.hypot(x/27, (y+34)/24) < 1)), lay(c, lin('C83A2E'), 1.*k*((np.hypot((np.abs(x)-22)/11, (y-16)/6) < 1)+(np.hypot(x/15, (y+36)/13) < 1) > 0))) and None)(P[0], b.flat(P[2])-1220, P[1] < b.centre(P[2])); v = Top(b, 'Patched waistcoat', '45424A', hem=940, ease=1.1, inner=12, neck='vee', sleeve=None, open=44, tuck=False, pattern=mix(wolf, skull(-100, 1290, .5, '4AB0A8'), bat(100, 1370, .6, 'C83A2E'), chest_mark('C83A2E', 'round', 100, 1290, 24))); v.make(arms=False); v.collar('shirt'); card(b, v, 6, 1200, ribbon='2A9A98'); slacks(b, '3E3C46', belt=None, fit=1.1); shoes(b, 'boot', '2E2C32', '1E7A78', '2A9A98'); return b


def sticks(b, p, xs, z=930):
    """Coloured chalks standing out of the pockets."""
    zr = b.real(z); w, d, m = b.ring(zr)[0]+40, b.ring(zr)[1]+40, b.centre(zr); cols = ('E87A9A', 'E8D070', '7AC0D8', '9AD08A', 'F0E8E0')
    for i, x in enumerate(xs): a = np.radians(x); q = np.array([w*np.sin(a), m+d*np.cos(a), zr]); b.rope('Chalk %d' % i, [(np.array([q, q+[4*np.sin(i*2), 0, 46]]), 6.5)], cols[i % 5], .1, 0., 'hips', 40, 1., sides=8)
def rf371a():
    b, h, C = who('rf371a', 'Wo', 'tan', 5, up=34, smile=0., age=1., brow='5A565A'); hair(C, 'bun', '6A676E'); earrings(C, SILVER_, 5); t = shirt(b, 'C08A2E', 'rolled'); p = jeans(b, '46486E', roll='7A7E9A', hem=190, pattern=CHALK); apron(b, t, '8AB8A8', 560, p=p, pattern=CHALK, edging='C8863E'); bow_back(b, t, '8AB8A8'); sticks(b, p, (-34, -28, -22, -4, 4, 22, 28, 34), 900); shoes(b, 'boot', '5A4038'); return b
def rf371b():
    b, h, C = who('rf371b', 'M', 'fair', 5, up=28, smile=.5, age=.8, brow='7A4A34'); hair(C, 'locks', '9A4A32', low=6); inner(b, 'E08A6A', 'crew'); t = shirt(b, '46606A', 'short', open=10, pattern=CHALK); t.pocket(98, 1345, (46, 48)); p = jeans(b, '45424A', belt='6A3E2A', buckle=GOLD, pattern=CHALK); [hip_bag(b, p, x, '7A5238', GOLD, GOLD, (44, 26, 50), 14) for x in (-160, 160)]; sticks(b, p, (-76, -70, -64, 64, 70, 76), 1000); shoes(b, 'boot', '5A463A'); return b
def rf371c():
    b, h, C = who('rf371c', 'W', 'dark', 0, up=64, smile=0.); hair(C, 'puff', '1E1614'); band(C, .92, '1E9A94', 13, 8); earrings(C, r=5); t = tee(b, '2AA098', tuck=True); p = dungarees(b, t, '46424A', cargo=True, rags=CHALK); kneepads(b, p, '2A7A78', INK); shoes(b, 'boot', '4A4440'); return b
def rf371d():
    b, h, C = who('rf371d', 'Mh', 'fair', 1, up=32, smile=.8, brow='8A3E22'); hair(C, 'bob', 'A84A2A', low=60); t = shirt(b, 'D8BC98', 'rolled'); p = slacks(b, 'A03A22', belt=None, fit=1.4, pattern=CHALK); rain = lambda c, P, b: [lay(c, lin(q), 1.*(b.flat(P[2]) <= z)) for z, q in ((1400, 'B8302A'), (1290, 'D8702E'), (1190, 'E0B838'), (1080, '4A8A3E'), (970, '3A7AB0'), (850, '4A5AA8'), (740, '6A4A90'))] and None; apron(b, t, 'B8302A', 600, p=p, pattern=mix(rain, CHALK)); bow_back(b, t, '6A3A7A'); sticks(b, p, (-34, -28, -22, 22, 28, 34), 860); shoes(b, 'boot', '5A3830'); return b


def rf372a():
    b, h, C = who('rf372a', 'Wo', 'brown', 5, up=30, smile=.5, age=.9, brow='7A777A'); hair(C, 'curls', '8E8A8E', side=8, top=24, nape=7); inner(b, '55525A', 'crew'); t = shirt(b, '2E5058', 'rolled', tuck=False, hem=900, open=40); kerchief(b, t, 'D8605A', size=.9); sling(b, t, '8A4A28', (50, 28, 62), 1, 920); jeans(b, '3E4066', 'loose', roll='7A7E98', hem=180); shoes(b, 'sneaker', '8A7A6A', CREAM); return b
def rf372b():
    b, h, C = who('rf372b', 'Mt', 'brown', 0, up=26, beard='full', bcol='1E1614', smile=.4); hair(C, 'locks', '3E2620', 1.05, low=16); from extras import beret; beret(C, 'C8602E'); inner(b, 'E8DCC4', 'scoop'); jacket(b, '34365A', open=52, under=None, hem=930, sleeve='short', zip=None, button='D8904A', trim='D8904A', pockets='chest', fit=1.1); chain(b, GOLD, 1420); slacks(b, '3E3634', belt='5A3828', buckle=GOLD, fit=1.1); watch(b); shoes(b, 'sneaker', '34365A', 'E8D8B8', stripe='D8702E'); return b
def rf372c():
    b, h, C = who('rf372c', 'Wt', 'pale', 0, up=34, smile=0., brow='5A3024'); hair(C, 'braid', '6A3426', low=260); inner(b, 'E4D8C8', 'crew'); t = jacket(b, '7A2434', open=52, under=None, hem=1080, sleeve='rolled', zip=None, button=GOLD, pockets='chest', pattern=cords('4E1420', 9)); posy(b, t, 96, 1370, (GOLD, 'C87A2E'), 4, 8); slacks(b, '5E5866', belt='5A3424', buckle=GOLD, fit=1.5, hem=130); shoes(b, 'boot', '7A2A34', tall=270); return b
def rf372d():
    b, h, C = who('rf372d', 'Mt', 'dark', 5, up=30, smile=.3, age=.8, brow='4A4648'); hair(C, 'side', '4E4A4E', side=10, top=24); inner(b, '9A938C', 'crew', 'turtle'); jacket(b, '5E1426', open=56, under=None, collar='lapel', hem=850, zip=None, button='3A0C18', gloss=.5, fit=1.05, cuff='coat'); slacks(b, '3E343A', belt=None, fit=1.3); shoes(b, 'low', '5A3626'); return b


def finder(b, p, xs=(-160, 160), col='7A6038', torch=True): [hip_bag(b, p, x, col, GOLD, GOLD, (36, 26, 46), 14) for x in xs]; torch and b.rope('Pinpointer', [(np.array([[b.ring(b.real(980))[0]+42, b.centre(b.real(980))-14, b.real(890)], [b.ring(b.real(980))[0]+38, b.centre(b.real(980))-14, b.real(1010)]]), 11.)], 'E0702A', .4, 0., 'hips', 120, 1., sides=10)
def rf373a():
    b, h, C = who('rf373a', 'Wt', 'dark', 0, up=5, smile=0.); hair(C, 'buzz', '2A1E1A', top=1.5, side=1.5, nape=1.5); ear_defenders(C, 'E0702A'); t = tank(b, '2E3250', 'tank', .4, tuck=True); p = cargos(b, 'B88A50', belt='4A3A2E', buckle=SILVER_); harness(b, t, p, '7A6A42', loops=False, thighs=False); kneepads(b, p); finder(b, p); watch(b); shoes(b, 'boot', '4A4238'); return b
def rf373b():
    b, h, C = who('rf373b', 'Mt', 'tan', 5, up=30, smile=.5, age=.8, brow='5A585C'); hair(C, 'curls', '6A686E', side=9, top=22, nape=7); shirt(b, '45508A', 'rolled'); utility(b, 'C88A2E', 26, None); p = cargos(b, '6A5240', belt='4A3228', buckle=GOLD, cuffed=False, hem=66); finder(b, p, (-160,)); shoes(b, 'boot', '6A4A34'); return b
def rf373c():
    from extras import headphones
    b, h, C = who('rf373c', 'W', 'tan', 0, up=36, smile=.2); hair(C, 'pixie', '3E2822', top=36, side=9); shirt(b, '9A3428', 'rolled', pattern=checks('5A1A18', 40, .3)); v = utility(b, 'C8AA74', 30, None); headphones(b, C); p = cargos(b, '55403A', belt='6A3E2A', buckle=GOLD, hem=290, boots=1.2); finder(b, p); shoes(b, 'boot', 'B8925A', '4A3428', tall=330); return b
def rf373d():
    b, h, C = who('rf373d', 'Mt', 'dark', 0, up=22, smile=.4); hair(C, 'braid', '1E1614', low=20); tee(b, 'D8962A', tuck=False, hem=1000); v = Top(b, 'Field waistcoat', '55535C', hem=960, ease=1.3, inner=13, neck='shirt', sleeve=None, tuck=False); v.make(arms=False); v.collar('stand', size=1.3); v.zip(1450, col=SILVER_); p = cargos(b, '4E4C56', belt=INK, buckle=SILVER_, cuffed=False, hem=66); finder(b, p, (), torch=True); shoes(b, 'boot', INK); return b


def birder(b, under, col, legs, sleeve='rolled', boots='6A4A34', **k): shirt(b, under, sleeve, tuck=False, hem=980); v = utility(b, col, 24, None); binoculars(b, v); p = cargos(b, legs, **k); shoes(b, 'boot', boots); return v, p
def rf374a():
    b, h, C = who('rf374a', 'Wt', 'tan', 1, up=36, smile=0., brow='8A6A3E'); hair(C, 'curls', 'D0B478', side=12, top=32, nape=8); earrings(C, r=4); birder(b, 'C8A878', '2A4A2E', '3A4A30', belt=None); watch(b); return b
def rf374b():
    b, h, C = who('rf374b', 'M', 'pale', 5, up=28, smile=.5, age=.9, brow='77747A'); hair(C, 'bun', '6A686E', top=14, side=10); v, p = birder(b, '9A3424', 'D8C8A0', '5A6238', cuffed=False, hem=66); hip_bag(b, p, -158, '6A3A2A', GOLD, GOLD, (32, 22, 44), 14); return b
def rf374c():
    b, h, C = who('rf374c', 'W', 'brown', 0, up=28, smile=0.); hair(C, 'curls', '1E1816', 1.05, side=8, top=4, nape=8); brimmed(C, 'C8B48A', '3A4EA0', 86, 48); v, p = birder(b, 'A8A4B0', '5E6A3A', '5E5448', 'short', '5A4A3E'); watch(b, '2E44C0', '2E44C0'); return b
def rf374d():
    b, h, C = who('rf374d', 'Mh', 'tan', 0, up=28, smile=.6); hair(C, 'side', '34302F', side=8, top=24); inner(b, 'E4D8C4', 'crew', 'turtle'); t = jacket(b, '7A1E2C', open=16, under=None, collar='hood', hem=830, fit=1.6, button=SILVER_, zip=None, pockets='hip'); binoculars(b, t); slacks(b, '3E4430', belt=None, fit=1.4); shoes(b, 'boot', '5A4030'); return b


def bears(c, P, b):
    from prints import wrap
    u, v = wrap(P, b); w = np.floor(v/62); x = ((u+31*(w % 2)) % 62)-31; y = (v % 62)-31; lay(c, lin('D8B888'), 1.*((np.hypot(x/9, (y+5)/11) < 1)+(np.hypot(x, y-11) < 8.5)+(np.hypot(np.abs(x)-7, y-18) < 3.6)+(np.hypot(np.abs(x)-10, y+13) < 4.6) > 0))
def rf375a():
    b, h, C = who('rf375a', 'Wh', 'pale', 0, up=40, belly=True, smile=.7); hair(C, 'curls', '3E2620', side=22, top=30, nape=14); shirt(b, '6A2040', 'rolled', tuck=False, hem=990); v = utility(b, '6E6E4A', 40, None); buttons2(v, [1370], 100, '5AB0A0', 12); jeans(b, '3E4068', 'loose', belt='5A3424', buckle=GOLD, roll='8A8EA4', hem=150); shoes(b, 'boot', '7A3A2A'); return b
def rf375b():
    b, h, C = who('rf375b', 'Mt', 'dark', 0, up=28, smile=.3, age=.3); hair(C, 'curls', '5A2E22', side=5, top=20, nape=5); t = shirt(b, '6A2050', 'rolled'); dungarees(b, t, '3A5074', rags=mends(('B8906A', 'A03A34'), 34, 4)); shoes(b, 'boot', '5A4030'); return b
def rf375c():
    b, h, C = who('rf375c', 'Wh', 'pale', 0, up=36, belly=False, smile=0., lipstick='8A2A3A'); hair(C, 'wavy', '2A2230', low=200); earrings(C, r=5); vested(b, '7A1E2C', 'D8C4A4', None, 'rolled', legs='55505E', hem=930, pattern=bears, shoe=('boot', '6A3E2E')); return b
def rf375d():
    b, h, C = who('rf375d', 'Mh', 'tan', 5, up=28, smile=.7, age=1., brow='6A686C'); hair(C, 'side', '77747A', side=9, top=22); shirt(b, 'C8602E', 'rolled', pattern=checks('8A3A20', 44, .45)); v = utility(b, '34586A', 56, None); p = slacks(b, '5E3A28', belt='E8DCC4', buckle=SILVER_, fit=1.5, hem=130); [toy(b, a, q) for a, q in ((-40, '3A7AB0'), (-20, 'E0B038'), (0, 'C8302A'), (20, '3A8A4A'), (40, 'E0B038'))]; shoes(b, 'boot', '5A3E2E'); return b
def toy(b, a, col):
    z = b.real(1020); w, d = b.ring(z)[0]+30, b.ring(z)[1]+36; r = np.radians(a); q = np.array([w*np.sin(r), b.centre(z)+d*np.cos(r), z]); u = np.array([np.cos(r), -np.sin(r), 0]); b.rope('Toy car %d' % a, [(np.array([q-u*22, q+u*22]), 8.), (np.array([q-u*10+[0, 0, 8], q+u*8+[0, 0, 8]]), 7.)], col, .6, 0., 'hips', 90, 1., sides=8); n = np.array([np.sin(r), np.cos(r), 0]); b.rope('Toy wheels %d' % a, [(np.array([q+u*s*13-[0, 0, 7]+n*5, q+u*s*13-[0, 0, 7]+n*11]), 5.5) for s in (1, -1)], BLACK, .4, 0., 'hips', 50, 1., sides=8)


def derby(b, C, top, trim, legs, wheel, hat=None, side=None, pattern=None, sock=None, rings=(), neck='vee', cut=None):
    hat and helmet(C, hat, 'site'); t = tank(b, top, neck, .5, hem=970, trim=trim, pattern=mix(side_panels(side, 86, 126) if side else None, pattern)); p = shorts(b, legs, hem=560, shoe=160, ease=(12, 14, 18, 22, 18), pattern=sidestripe(cut or trim, 7)); kneepads(b, p, '26242A', '3E3C44'); elbow_pads(b); sock and socks(b, sock, 330, 150, rings); skates(b, '2A282E', wheel); return t
def rf376a():
    b, h, C = who('rf376a', 'Wt', 'tan', 0, up=30, smile=0.); hair(C, 'braid', '26201F', 1.05, low=200); derby(b, C, '24402A', 'E4D8B8', '36343A', 'E4D8B8', '2A4A30', 'E4D8B8', sock='E8DCC4', rings=('24402A', '24402A')); return b
def rf376b():
    b, h, C = who('rf376b', 'Mt', 'tan', 0, up=26, smile=.4); hair(C, 'curls', '26201F', side=4, top=22, nape=4); derby(b, C, '3E3E48', '1E9AA0', '3A3A44', '1E9AA0', None, '1E9AA0', sock='E8E4DE', rings=('1E9AA0', '1E9AA0', '1E9AA0')); return b
def rf376c():
    b, h, C = who('rf376c', 'Wh', 'tan', 0, up=30, belly=False, smile=0.); hair(C, 'crop', '26201F', 1.05); derby(b, C, '2E44A8', 'A8A4B4', '403C48', '3A50C0', '2E44A8', 'A8A4B4', sock='E8E4DE', rings=('3A50A8', '3A50A8')); return b
def bolt(col, k=1., cx=0, z=1270): return lambda c, P, b: (lambda x, y: lay(c, lin(col), 1.*((np.abs(x-.62*y-np.where(y > 0, -16, 16)) < 25*(1-np.abs(y)/125))*(np.abs(y) < 120))))((P[0]-cx)/k, (b.flat(P[2])-z)/k)
def rf376d():
    b, h, C = who('rf376d', 'M', 'tan', 1, up=30, smile=.6, brow='5A2E22'); hair(C, 'locks', '8A3626', 1.05, low=8); derby(b, C, '9A2A22', '26242A', '3A363C', 'A83A2A', 'A83228', None, bolt('EAD8B0'), 'E8DCC8', ('A83A2A', 'A83A2A')); return b


maze = lambda col: (lambda c, P, b: (lambda u, v: lay(c, lin(col), 1.*((np.abs(((u+11) % 44)-22) < 2.4)*((np.floor(v/22) % 3) > 0)+(np.abs(((v+8) % 33)-16) < 2.4)*((np.floor(u/22) % 2) > 0) > 0)))(P[0], b.flat(P[2])))
def rf377a():
    b, h, C = who('rf377a', 'W', 'pale', 0, up=32, smile=0.); hair(C, 'twin', '1E1816', low=170); earrings(C, r=4); vested(b, '26402E', 'EADFC8', None, 'rolled', legs='45424A', hem=960, pattern=maze('C89A3A'), belt='5A3828', shoe=('boot', '5A3E2E')); keys(b, b.trousers, -110); return b
def rf377b():
    b, h, C = who('rf377b', 'Mt', 'fair', 5, up=30, smile=.4, age=.3, brow='6A3E26'); hair(C, 'braid', '7A4228', low=230); v = vested(b, '6A1E28', 'DCCDB4', INK, 'rolled', legs='46403E', hem=960, belt='5A3828', shoe=('low', '5A3626')); [v.buttons([z], GOLD, r=r) for z, r in ((1330, 13), (1250, 15), (1170, 13))]; keys(b, b.trousers, 110); return b
def rf377c():
    b, h, C = who('rf377c', 'Wo', 'brown', 0, up=34, smile=.4, age=.5); hair(C, 'bun', '4A464A'); earrings(C, r=5); v = vested(b, '34305A', 'EADFC8', None, 'rolled', legs='40386A', hem=940, pattern=lambda c, P, b: (lambda x, y: lay(c, lin('D89A3A'), 1.*(np.abs(np.abs(((x+34) % 68)-34)+np.abs(((y+34) % 68)-34)-22) < 3.5)))(P[0], b.flat(P[2])), shoe=('boot', '5A3828')); kerchief(b, v, 'D89A2E', size=.9); keys(b, b.trousers, -110); return b
def rf377d():
    b, h, C = who('rf377d', 'Mh', 'dark', 5, up=24, smile=.6, age=.9, brow='77747A'); hair(C, 'curls', '77747A', side=6, top=18, nape=5); hole = lambda c, P, b: (lambda x, y, k: (lay(c, lin('D8862E'), 1.*k*(np.abs(np.hypot(x/44, y/50)-1) < .10)), lay(c, lin('D8862E'), 1.*k*((np.hypot(x, y-12) < 15)+(np.abs(x) < 6-.12*y)*(np.abs(y+12) < 20) > 0))) and None)(P[0], b.flat(P[2])-1330, P[1] < b.centre(P[2])); v = vested(b, 'C8662A', 'EADFC8', None, 'long', legs='46403E', shoe=('low', '5A3626')); t = coat(b, '34365E', 590, 58, None, 'lapel', fit=1.25, flare=34, button=None, pattern=mix(piping('D8862E', 72, (1450, 590), 5), bands((604,), 6, 'D8862E', None), hole), armband=armbands(b, (1.75,), 8, 'D8862E', None)); buttons2(t, [1300, 1210, 1120], 74, GOLD, 13); epaulettes(b, t, '34365E', 'D8862E'); return b


def rf378a():
    b, h, C = who('rf378a', 'Wt', 'dark', 0, up=44, smile=0.); hair(C, 'pixie', '26201F', top=42, side=5); earrings(C, r=8); tee(b, '34323A', 'crew', tuck=True, fit=.5); jacket(b, '4E5434', open=40, under=None, collar='stand', cuff='rib', hem=1060, pockets='', zip=SILVER_, armband=lambda c, h_, a: lay(c, lin('D8803A'), 1.*(np.abs(((h_*.045/6.283-a/360.) % 1)-.5) < .13)*(h_ < b.run[5]*.92))); p = joggers(b, '45424C', hem=130, ease=(30, 34, 40, 44, 30), pattern=mix(side_panels('5E5E38', 74, 106), sidestripe('D8803A', 5))); from extras import drawstring; drawstring(b, p, 'D8803A'); shoes(b, 'sneaker', '5A5636', '2A282E', stripe='D8803A'); return b
def rf378b():
    b, h, C = who('rf378b', 'M', 'fair', 0, up=24, smile=.4); hair(C, 'bun', '1E1816', top=9, side=7); tracksuit(b, '2E3A5E', 'D8702E', pattern=yoke('D8702E', 1440)); shoes(b, 'sneaker', '34406A', CREAM, stripe='D8702E'); return b
def rf378c():
    b, h, C = who('rf378c', 'Wh', 'fair', 1, up=36, belly=True, smile=.6, age=.4, brow='7A3A22'); hair(C, 'bob', '9A4A2A', low=70); inner(b, 'E8DCC4', 'crew'); jacket(b, '24482E', open=40, under=None, collar='shirt', cuff='rib', hem=990, armband=sleeve_line(CREAM), pockets='slit'); wide_legs(b, '2A5034', 96, fold=1.); shoes(b, 'sneaker', '3A5A40', CREAM, stripe=CREAM); return b
def rf378d():
    b, h, C = who('rf378d', 'Mt', 'dark', 5, up=28, smile=.5, age=.7, brow='5A565A'); hair(C, 'locks', '6A2A22', low=4); tee(b, '2E48B0', 'vee', fit=1.5, hem=850, trim='D8D4DA', armband=lambda c, h_, a: lay(c, lin('D8D4DA'), 1.*((np.abs(h_-b.run[3]*.62) < 7)+(np.abs(h_-b.run[3]*.76) < 7) > 0)), pattern=spots('24389A', 13, 2.6)); joggers(b, '45454E', 'B8B4BC'); shoes(b, 'sneaker', '2E48B0', 'D8D4DA', stripe='D8D4DA'); return b


def hand_puppet(b, col, face, ears=None, body=None, x=-1):
    """A glove puppet worn on one hand, looking forward."""
    w = b.arm[5]*[x, 1, 1]; e = b.arm[6]*[x, 1, 1]; d = (e-w)/np.linalg.norm(e-w); g = w+d*74; c0, c1 = lin(col), lin(body or col)
    def fn(P):
        a = su(ell(P, g, (48, 46, 50)), cap(P, w-d*36, w+d*50, 50, 40), 10)
        for s in (1, -1): a = su(a, cap(P, w+d*22+[s*36, 16, 0], w+d*22+[s*62, 34, 16], 15), 8); a = su(a, ell(P, g+np.array([s*30, -4, 46]), (13, 10, 26 if ears == 'tall' else 15)), 8) if ears else a
        return a
    def paint(P, n): c = np.where(((np.stack(P, 1)-w)@d < 34)[:, None], c1, c0); c = np.array(c); face(c, P[0]-g[0], P[1]-g[1], P[2]-g[2]); return c
    b.add('Hand puppet', fn, np.minimum(w, g)-90, np.maximum(w, g)+95, 2.2, paint, .15, 0., 'fore', 1400, 1.)
def owl(c, x, f, z): lay(c, lin('EADFC8'), 1.*(f > 8)*(np.hypot(np.abs(x)-16, z-4) < 17)); lay(c, lin('1E1A1C'), 1.*(f > 14)*(np.hypot(np.abs(x)-15, z-4) < 8)); lay(c, lin('D8902E'), 1.*(f > 20)*(np.abs(x)+.5*np.abs(z+14) < 6))
def fox(c, x, f, z): lay(c, lin('EFE4D0'), 1.*(f > 8)*(np.hypot(np.abs(x)-15, z+16) < 18)); lay(c, lin('1E1A1C'), 1.*(f > 14)*((np.hypot(np.abs(x)-17, z-8) < 6)+(np.hypot(x, z+8) < 7) > 0))
def rf379a():
    b, h, C = who('rf379a', 'Wh', 'dark', 0, up=32, belly=False, smile=.1); hair(C, 'curls', '1E1614', side=7, top=28, nape=6); earrings(C, r=6); s = bodice(b, '2A4430', '5A2040', 'short', trim=None, buttons=None, pattern=frogs(GOLD, (1300, 1230, 1160), 30)); scal = lambda c, P, b: lay(c, lin(GOLD), 1.*(np.abs(((b.flat(P[2])-9*np.abs(np.cos(np.radians(b.turned(P)*6)))) % 90)-20) < 4)); skirt(b, '34503A', 660, 70, pattern=scal, legs=False); joggers(b, '55243E', hem=230, ease=(30, 34, 44, 52, 34)); belt_over(b, s, 'A84E3A', 'A84E3A', 1060, 18); cord(b, s, 'A84E3A', 80, 260, 1060); hand_puppet(b, '8A7A66', owl, 'short', '6A5A4A'); shoes(b, 'boot', '6A4430', tall=230); return b
def rf379b():
    b, h, C = who('rf379b', 'M', 'fair', 0, up=32, smile=.3, age=.3, brow='4A3A34'); hair(C, 'side', '5A4A44', side=9, top=28); v = vested(b, '55382C', 'EFE6D6', None, 'rolled', legs='423C40', hem=940, buttons=None, pattern=mix(brocade('3E261E', 54), frogs(GOLD, (1300, 1220, 1140), 32), piping('5A8AC0', 30, (1420, 940), 3)), shoe=('low', '5A3626')); kerchief(b, v, '6AA0D8', size=.9); from cast.a347_356 import bracers; bracers(b, '8A7A3E', GOLD, .3); return b
def rf379c():
    b, h, C = who('rf379c', 'W', 'brown', 1, up=38, smile=.7, brow='5A2A1E'); hair(C, 'curls', 'A84626', side=20, top=32, nape=18); earrings(C, r=7); s = bodice(b, '34305A', 'D8922E', 'short', trim=GOLD); necklace_(b); stars = lambda c, P, b: lay(c, lin(GOLD), 1.*(np.hypot(((b.turned(P)+15) % 30-15)*3.2, b.flat(P[2])-560) < 11+5*np.cos(6*np.arctan2(b.flat(P[2])-560, ((b.turned(P)+15) % 30-15)*3.2)))); skirt(b, '3A3466', 470, 110, legs=False, pattern=mix(stars, bands((486,), 7, GOLD, None), pleats(20, .3))); joggers(b, '6A5070', hem=230, ease=(26, 30, 40, 48, 32)); belt_over(b, s, 'C8602E', 'C8602E', 1060, 18); cord(b, s, 'C8602E', -70, 260, 1060); bangles(b); hand_puppet(b, 'C8562A', fox, 'tall', '9A3426'); shoes(b, 'boot', '6A3E2E', tall=230); return b
def necklace_(b): chain(b, GOLD, 1440)
def rf379d():
    b, h, C = who('rf379d', 'Mh', 'brown', 5, up=26, smile=.4, age=.7, brow='77747A'); hair(C, 'locks', '6A2E26', low=20); v = vested(b, '7A1E2C', 'E0D0B4', None, 'rolled', legs='40383A', hem=960, buttons=GOLD, shoe=('boot', '6A3E2A'))
    def jack(c, P, b): x, z = P[0], b.flat(P[2])-770; L = lambda x0, z0, x1, z1, r: (lambda t: np.hypot(x-x0-t*(x1-x0), z-z0-t*(z1-z0)) < r)(np.clip(((x-x0)*(x1-x0)+(z-z0)*(z1-z0))/((x1-x0)**2+(z1-z0)**2), 0, 1)); lay(c, lin('B84A34'), 1.*(L(-60, 120, 60, 120, 5)+(np.hypot(x/19, (z-14)/26) < 1) > 0)); lay(c, lin('E0CDA8'), 1.*((np.hypot(x, z-56) < 16)+L(-14, 28, -46, 44, 5)+L(14, 28, 44, 10, 5)+L(-8, -8, -26, -56, 6)+L(8, -8, 34, -44, 6)+L(-46, 44, -46, 118, 1.6)+L(44, 10, 50, 118, 1.6) > 0)); lay(c, lin('E0CDA8'), 1.*(np.abs(b.flat(P[2])-590) < 7))
    half_apron(b, '4A3E3E', 570, pattern=jack, top=b.belt+20); bow_back(b, v, '8A2434'); return b


def rf380a():
    b, h, C = who('rf380a', 'Wo', 'fair', 0, up=36, smile=.6, age=.4); hair(C, 'wavy', '3E3A3E', low=60); earrings(C, r=6); moon = lambda c, P, b: (lambda x, y: lay(c, lin(GOLD), 1.*front(P, b)*(np.hypot(x, y) < 28)*(np.hypot(x-12, y-7) > 24)))(P[0], b.flat(P[2])-1290); tee(b, '34323A', 'crew', tuck=True, pattern=moon); jeans(b, '3A3A52', 'flare', belt=INK, buckle=SILVER_); cape(b, '34305A', 760, 'D89A2E', 150); shoes(b, 'boot', BLACK, gloss=.5); return b
def rf380b():
    b, h, C = who('rf380b', 'Mt', 'dark', 0, up=24, smile=.3); hair(C, 'curls', '3E241C', side=4, top=16, nape=4); tee(b, '6A8AC8', hem=970); cols = ('E0D0B0', '6A9AD0', 'D8862E'); tick = lambda c, P, b: [lay(c, lin(q), 1.*(np.abs(((P[0]+38) % 76)-38) < 25)*(np.abs(((b.flat(P[2])+28) % 72)-36) < 13)*((np.floor((P[0]+38)/76)+np.floor((b.flat(P[2])+28)/72)) % 3 == i)*(np.abs(P[0]) > 40)) for i, q in enumerate(cols)] and None; v = Top(b, 'Ticket waistcoat', '4A302A', hem=950, ease=1.1, inner=12, neck='vee', sleeve=None, open=48, tuck=False, pattern=tick); v.make(arms=False); v.collar('shirt'); jeans(b, '403C42', roll='8A8690', hem=140); shoes(b, 'sneaker', INK, CREAM); return b
def rf380c():
    b, h, C = who('rf380c', 'W', 'brown', 0, up=30, smile=0.); hair(C, 'curls', '1E1614', side=6, top=26, nape=5); glasses(C, 'C83A2E', 'round', '7A3A3A'); moth = mix(lambda c, P, b: lay(c, lin('D8603A'), 1.*front(P, b)*(np.hypot(P[0], b.flat(P[2])-1380) < 26)), bat(0, 1270, 1.5, 'A8A09A')); tee(b, '38343A', tuck=True, pattern=moth); jacket(b, '1E5A5E', open=52, under=None, collar='shirt', cuff='rib', hem=1040, trim='D8906A', gloss=.5, zip=None, button=SILVER_, pockets='slit', armband=sleeve_line('D8906A')); jeans(b, '403E48', roll='8A8892', hem=130); shoes(b, 'sneaker', '34323A', CREAM, stripe='D8603A'); return b
def rf380d():
    b, h, C = who('rf380d', 'Mh', 'fair', 5, up=30, smile=.4, age=.7, brow='7A4A34'); hair(C, 'curls', '9A4A34', side=5, top=26, nape=5); saucer = lambda c, P, b: (lambda x, y: (lay(c, lin('B8B4B4'), 1.*front(P, b)*((np.hypot(x/36, y/9) < 1)+(np.hypot(x/15, (y-8)/12) < 1)*(y > 4) > 0)),))(P[0], b.flat(P[2])-1300) and None; tee(b, '3A383E', hem=950, pattern=saucer); jacket(b, '6A1428', open=66, under=None, collar='lapel', hem=850, zip=None, button='3A0C18', gloss=.5, fit=1.05, cuff='coat'); slacks(b, 'A88E70', belt=None, fit=1.4); shoes(b, 'low', '4A2A22'); return b
