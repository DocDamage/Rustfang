"""Nail technicians, clergy, convent and abbey, congregation, weddings, funerals, cyclists, scooter riders, street performers and buskers."""
from dress import *
from extras import beret, buttons2, card, flower, cord, drawstring, edge_bands, flat_cap, headscarf, heels, instrument, kerchief, poncho, posy, straps, veil
from tops import helmet, brimmed
from cast.a118_126 import belt_over
from cast.a149_158 import wrists_
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'


def files(b, t, x=0, z=1010):
    for i, c in enumerate(('E8A0A8', 'A8C0E8', 'E8C8A0')): plate(b, t, x-20+i*20, z, c, (5, 22), metal=0., name='Nail file %d' % i)
def rf237a():
    b, h, C = who('rf237a', 'Wh', 'fair', 0, up=5, belly=True, smile=.7, brow='4A3A34'); hair(C, 'buzz', '7A6A5E', top=1., side=1., nape=1.); earrings(C); t = tee(b, '24706E', 'vee', 'rolled', 1.3, hem=800, flare=20, armband=lambda c, h, a: (lay(c, lin('3A2E34'), 1.*(np.abs(h-215) < 30)), lay(c, lin('E0604A'), ramp(np.hypot(((a*1.+28) % 56)-28, h-215)-15, 1, -1)*(1.)), lay(c, lin('F0C8A0'), ramp(np.hypot(((a*1.+28) % 56)-28, h-215)-4, 1, -1))) and None); p = slacks(b, '45414A', belt=None, fit=1.3, hem=130, ankles=False); apron(b, t, '3E3A42', 690, p=p); bow_back(b, t, INK); shoes(b, 'loafer', INK); return b
def rf237b():
    b, h, C = who('rf237b', 'M', 'tan', 1, up=36, smile=.4, brow='A8803E'); hair(C, 'curls', 'D8B064', side=5, top=28, nape=5); t = shirt(b, 'ACA6C4', 'short', collar='stand', buttons='6A688A', armband=armbands(b, (.6,), 5, '4A5AA0', None)); p = slacks(b, '45434E', belt=None); apron(b, t, '30489A', 640, p=p); bow_back(b, t, '30489A'); shoes(b, 'low', BLACK); return b
def rf237c():
    b, h, C = who('rf237c', 'Wt', 'tan', 0, up=30, smile=.6, lipstick='A8433E'); hair(C, 'updo', '8A3428'); earrings(C); t = shirt(b, '4A3444', 'short', tuck=False, hem=880, buttons=None, collar='stand', flare=14, pattern=mix(bands((892,), 5, 'D8A03A', None), frogs('D8A03A', (1440, 1370, 1300, 1230), 0) if 0 else piping('D8A03A', 62, (1500, 1070), 3)), armband=armbands(b, (.6,), 6, 'D8A03A', None)); p = slacks(b, '523A50', belt=None, fit=1.2); waist(b, t, '52406E', 800); belt_over(b, t, INK, GOLD, 1070, 18); shoes(b, 'loafer', '3A2E34'); return b
def rf237d():
    b, h, C = who('rf237d', 'Mh', 'brown', 0, up=28, smile=.7); hair(C, 'bun', '1E1816', top=12, side=8); t = shirt(b, 'A4D8B4', 'short', tuck=False, hem=880, collar='stand', buttons='E8E4DC', fit=1.2); p = slacks(b, '2E4C38', belt=None, fit=1.3); apron(b, t, '2A4E34', 660, p=p, edging='F0E4C8'); bow_back(b, t, 'F0E4C8'); shoes(b, 'sneaker', 'EEE4D0', CREAM); return b


def tab(b): s = Top(b, 'Clerical collar', 'F6F2EC', hem=1010, ease=.4, neck='crew', sleeve=None, fold=.4); s.make(arms=False); s.collar('stand', size=.7)
def cleric(b, coat_=False, **k):
    tab(b)
    if coat_: return inner(b, '2A282E', 'crew', ease=.55)
    return shirt(b, '2A282E', buttons='1A181C', collar=None, **k)
def rf238a():
    b, h, C = who('rf238a', 'W', 'dark', 0, up=28, smile=-.1); hair(C, 'updo', '1E1614'); tab(b); t = dress(b, '34365E', 150, 'crew', 'long', .8, 110, shoe=70, pattern=piping('B8623A', 5, (1500, 150), 2.4), paint=tights('2A282E'), armband=armbands(b, (1.86,), 8, 'B8623A', None)); belt_over(b, t, '3E4070', '3E4070', 1085, 34); shoes(b, 'loafer', INK); return b
def rf238b():
    b, h, C = who('rf238b', 'Mt', 'tan', 0, up=28, smile=.5); hair(C, 'fade', '26201F', top=18); cleric(b, True); suit(b, '24425E', None, None, open=20, button=INK, square='C8553A'); return b
def rf238c():
    b, h, C = who('rf238c', 'Wh', 'tan', 5, up=34, belly=False, smile=-.1, age=.6, brow='4A4648'); hair(C, 'curls', '4A474E', side=18, top=22, nape=16); cleric(b, True); suit(b, '4A3E72', None, None, open=20, button=GOLD); return b
def rf238d():
    b, h, C = who('rf238d', 'Mh', 'fair', 1, up=28, smile=.7, brow='6A3A24'); hair(C, 'side', '6A3422', top=18, side=6); t = cleric(b, fit=1.1); slacks(b, '2E2A32', belt=BLACK, buckle=SILVER_, fit=1.2); straps(b, t, '2A7278', lambda c, u, z: (lay(c, lin('E09A4A'), 1.*(np.abs(np.abs(u)-19) < 2.5)), lay(c, lin('D85A3A'), ramp(np.abs(u)*1.3+np.abs(((z+35) % 70)-35)-19, 1, -1)), lay(c, lin('F0D8A8'), ramp(np.abs(u)*1.3+np.abs(((z+35) % 70)-35)-7, 1, -1)), lay(c, lin('D85A3A'), 1.*(z < 850))), 25, 820, None, 78, 'Stole', None); shoes(b, 'low', BLACK, gloss=.6); return b


def habit(b, col, hem, trim=None, sleeve='long', fit=1.2, flare=55): return dress(b, col, hem, 'crew', sleeve, fit, flare, shoe=60, paint=tights('3A343A'), pattern=bands((hem+12,), 7, trim, None) if trim else None, armband=armbands(b, (1.86,), 7, trim, None) if trim else None)
def rf239a():
    b, h, C = who('rf239a', 'Wo', 'brown', 6, up=22, smile=.6, age=1., brow='8A8684'); t = habit(b, '363A60', 210); headscarf(b, C, 'F2EDE4', low=1452, tight=4); veil(b, C, t, '2E3154', 1240, lift=22, band_='F2EDE4'); cord(b, t, 'B8622E', 56); shoes(b, 'loafer', INK); return b
def rf239b():
    b, h, C = who('rf239b', 'Mh', 'fair', 0, up=30, smile=.7); hair(C, 'curls', '4A2A22', side=8, top=22, nape=8); t = habit(b, '55302A', 130, '8A2A34', 'long', 1.4); poncho(b, 'A08474', 1270, .25, pattern=lambda c, P, b, e: lay(c, lin('8A2A34'), 1.*(e < 14)), name='Capelet', over=t); cord(b, t); shoes(b, 'boot', '7A2430'); return b
def rf239c():
    b, h, C = who('rf239c', 'W', 'tan', 0, up=22, smile=0.); t = habit(b, '5A2844', 140, 'B8AC98'); headscarf(b, C, 'F2EDE4', low=1395, tight=4); veil(b, C, t, '55243E', 1130, lift=22, band_='F2EDE4'); cord(b, t, x=-56); shoes(b, 'loafer', INK); return b
def rf239d():
    b, h, C = who('rf239d', 'Mo', 'tan', 5, up=26, smile=.4, age=.8, brow='4A4648'); t = habit(b, '3A5630', 120, 'D8C89A', 'long', 1.5); headscarf(b, C, '34502C', low=1470, tight=34); poncho(b, '34502C', 1350, .3, name='Capelet', over=t); cord(b, t); shoes(b, 'boot', '5A3E2C'); return b


def rf240a():
    b, h, C = who('rf240a', 'W', 'fair', 1, up=36, smile=-.1, brow='A8803E', lipstick='A83A3A'); hair(C, 'curls', 'D8B674', side=18, top=26, nape=12); earrings(C, r=6); t = shirt(b, '5A2A48', 'short', buttons=GOLD, armband=armbands(b, (.6,), 15, '94A070', None)); skirt(b, '5A2A48', 330, 70, pattern=pleats(30, .5)); belt_over(b, t, '4A2038', '4A2038', 1050, 16); kerchief(b, t, '94A070', tails=False, size=.8); heels(b, INK); return b
def rf240b():
    b, h, C = who('rf240b', 'Mh', 'brown', 0, up=30, smile=.7, brow='7A5030'); hair(C, 'curls', 'B8803E', side=5, top=16, nape=5); suit(b, '661A28', 'F0ECE4', '7A2232', open=48, button=None, vest='B8A48C', square='F0E0C0', shoe='4A2A22'); return b
def rf240c():
    b, h, C = who('rf240c', 'Wo', 'brown', 5, up=34, smile=.5, age=.5, brow='4A4648'); hair(C, 'curls', '55525A', side=12, top=24, nape=8); earrings(C); skirt(b, '45414A', 330, 6); t = blazer(b, '45424C', 'C8C4C8', None, button=INK); poncho(b, '227A8A', 1200, .3, pattern=lambda c, P, b, e: (lay(c, lin('E8D8B0'), 1.*((np.abs(e-22) < 4)+(np.abs(e-96) < 4) > 0)), lay(c, lin('E8D8B0'), ramp(np.abs(np.abs(((b.turned(P)*3+30) % 60)-30)+np.abs(e-59)-22)-4, 1, -1)), lay(c, lin('D8A03A'), ramp(np.abs(((b.turned(P)*3+30) % 60)-30)+np.abs(e-59)-9, 1, -1))) and None, fringe='227A8A', name='Shawl', over=t); badge(b, t, 74, 1440, GOLD, .7, 'round') if 0 else None; heels(b, INK); return b
def rf240d():
    b, h, C = who('rf240d', 'M', 'fair', 5, up=26, smile=.4, age=.8, brow='4A4648'); hair(C, 'bun', '6A686E', top=12, side=8); slipover(b, '55243C', 'F0E8D8', 'long', tie='6A9A4A', pattern=bands((985,), 7, '8A9A5A', None)); slacks(b, '3E3C46', belt=None); shoes(b, 'low', BLACK); return b


def rf241a():
    b, h, C = who('rf241a', 'Wt', 'brown', 0, up=32, smile=.2, lipstick='8A3440'); hair(C, 'curls', '3A221E', side=5, top=24, nape=5); earrings(C); t = dress(b, '942A58', 420, 'vee', 'short', .5, 130, shoe=70, gloss=.4); belt_over(b, t, '8E9A62', '8E9A62', 1090, 20); bow_back(b, t, '8E9A62', 1080, 1.6); watch(b, 'F0E8D8', 'F0E8D8'); heels(b, '7A1E3E'); return b
def rf241b():
    b, h, C = who('rf241b', 'M', 'brown', 5, up=30, smile=.5, age=.4, brow='3A383C'); hair(C, 'side', '4A484E', side=8); t = suit(b, '45424C', 'F0ECE4', '1E8E98', open=20, button=INK); posy(b, t, 88, 1385, ('E8705A', 'F0A080'), 5, 9); return b
def rf241c():
    b, h, C = who('rf241c', 'Wh', 'brown', 0, up=34, belly=False, smile=0., lipstick='8E3A3A'); hair(C, 'curls', '3A2420', side=18, top=26, nape=18); earrings(C, 'E8E4E0'); t = dress(b, 'F0DEC0', 150, 'scoop', 'short', .5, 170, shoe=70, gloss=.35); belt_over(b, t, '5A4628', GOLD, 1090, 17); veil(b, C, t, 'EFE8DE', 1290, back=-85, lift=30, wide=.8); heels(b, 'EFE4D0'); return b
def rf241d():
    b, h, C = who('rf241d', 'M', 'brown', 0, up=32, smile=.4, age=.2); hair(C, 'curls', '1E1816', side=6, top=20, nape=6); s = inner(b, WHITE_, 'shirt', 'shirt', ease=.4); w = Top(b, 'Waistcoat', 'EEE2C8', hem=970, ease=.6, inner=4, neck='vee', sleeve=None, tuck=False); w.make(arms=False); w.buttons([1240, 1170, 1100, 1030], GOLD, r=6); t = coat(b, '3E3A44', 560, 56, None, 'lapel', fit=.9, flare=16, button=None, pattern=None); buttons2(t, [1240, 1160], 86, GOLD, 8); from_bow(b, s, '1E98A0'); slacks(b, '3E3A44', belt=None); shoes(b, 'low', BLACK, gloss=.8); return b
def from_bow(b, s, col): necktie(b, s, 'bow:'+col)


def rf242a():
    b, h, C = who('rf242a', 'W', 'brown', 0, up=46, smile=-.3, lipstick='6A2A30'); hair(C, 'bun', '1E1816', 1.05); beret(C, '2E2A32'); flower(C, '3A343E') if 'flower' in globals() else None; earrings(C); inner(b, '2A262C', 'shirt', 'shirt'); skirt(b, '3A343C', 320, 70, paint=tights('2E2830')); t = blazer(b, '3A343C', None, open=30, button=GOLD, hem=900); heels(b, BLACK); return b
def rf242b():
    b, h, C = who('rf242b', 'M', 'brown', 0, up=30, smile=-.3, brow='4A2A20'); hair(C, 'braid', '4A2A20', low=230); suit(b, '3A3840', '9AB4E0', '6A3A34', open=20, button=INK, armband=armbands(b, (.75,), 34, '121014', None), shoe='3A2620'); return b
def rf242c():
    b, h, C = who('rf242c', 'Wh', 'brown', 1, up=36, belly=False, smile=-.3); hair(C, 'curls', '4A2C24', side=8, top=28, nape=6); earrings(C); skirt(b, '3A323A', 330, 70, paint=tights('2E2830')); t = blazer(b, '382F38', '2A262C', None, open=30, button=GOLD, hem=900); badge(b, t, 92, 1385, 'C88A4A', .7); heels(b, BLACK); return b
def rf242d():
    b, h, C = who('rf242d', 'Mo', 'fair', 6, up=28, smile=-.4, age=.9, brow='4A4648'); hair(C, 'curls', '4A474C', side=12, top=16, nape=8); s = inner(b, WHITE_, 'shirt', 'shirt'); necktie(b, s, '7A2A40'); coat(b, '2E2A32', 470, 24, None, 'lapel', fit=1.05, flare=22, button=INK); slacks(b, '34303A', belt=None); shoes(b, 'low', BLACK, gloss=.7); return b


def rf243a():
    b, h, C = who('rf243a', 'W', 'tan', 1, up=38, smile=.7); hair(C, 'curls', '3A2622', 1.1, side=5, top=8, nape=5); helmet(C, 'E8B020', 'bike', gloss=.5); t = rash(b, '3E3C46', 'E0A92E', 'short', legs=('3E3C46', 110) if 0 else None, hem=985, zip=True) if 0 else shirt(b, '3E3C46', 'short', buttons=None, collar='stand', tuck=False, hem=980, fit=.6, pattern=side_panels('E0A92E', 66, 100), glove=('2A282E', 40)); sling(b, t, 'E0A020', (74, 34, 46), 1, 960, strap='34302E'); leggings(b, '3E3C46', pattern=knees('34323C')); shoes(b, 'sneaker', '4A4852', 'E0A92E', stripe='E0A92E'); return b
def rf243b():
    b, h, C = who('rf243b', 'Mh', 'dark', 1, up=38, smile=.6, brow='4A2A20'); hair(C, 'dreads', '7A3220', 1.1, low=30); helmet(C, '55525C', 'bike', gloss=.5); t = tee(b, '34323A', hem=985, fit=.7); shorts(b, '3A3842', hem=600, shoe=110, ease=(8, 8, 8, 8, 8)); poncho(b, '2E8A8E', 830, .3, pattern=lambda c, P, b, e: lay(c, lin('E0705A'), 1.*(e < 14)), name='Rain cape', over=t); watch(b, INK, INK); socks(b, INK, 210, rings=('C9C7CC',)); shoes(b, 'sneaker', '2E2C32', BLACK); return b
def rf243c():
    b, h, C = who('rf243c', 'Wh', 'fair', 5, up=38, belly=True, smile=.6, age=.7, brow='6A6664'); hair(C, 'braid', '7A7270', 1.1, low=230); helmet(C, '3A5A48', 'bike', gloss=.5); t = shirt(b, '34493A', 'short', buttons=None, collar='stand', tuck=False, hem=960, fit=.8, pattern=piping('D8703A', 70, (1460, 960), 3)); t.zip(1500); joggers(b, '45434C', hem=130); cuffbands(b); shoes(b, 'boot', INK); return b
def cuffbands(b): return None
def rf243d():
    b, h, C = who('rf243d', 'M', 'brown', 0, up=38, smile=.7); hair(C, 'curls', '3A2420', 1.1, side=10, top=8, nape=14); helmet(C, 'A8A4AA', 'bike', gloss=.5); t = shirt(b, '6E6C34', 'short', buttons=None, collar='stand', tuck=False, hem=965, fit=.8, pattern=mix(piping('D8903A', 72, (1460, 965), 3), lambda c, P, b: lay(c, c*.55, ramp(np.abs(((b.flat(P[2])+26) % 52)-26)-2.4, 1, -1)*(b.flat(P[2]) < 1400)*(np.abs(P[0]) < 118))), armband=armbands(b, (.58,), 5, 'D8903A', None)); t.zip(1500); leggings(b, '45434C'); shoes(b, 'sneaker', '3A3840', '8A8890'); return b


def rf244a():
    b, h, C = who('rf244a', 'W', 'fair', 5, up=38, smile=0., brow='4A4648'); hair(C, 'curls', '6A686E', 1.1, side=8, top=8, nape=10); helmet(C, 'B8B4BC', 'bike', gloss=.5); jacket(b, '30409A', open=34, under=('4A4852', 'crew'), collar='stand', cuff='rib', hem=965, zip=None, pockets=('slit',), pattern=lambda c, P, b: lay(c, lin('A8A4AC'), 1.*(b.flat(P[2])+.35*np.abs(P[0]) > 1500)), armband=armbands(b, (.16,), 46, 'A8A4AC', None)); joggers(b, '4A4650', hem=120); shoes(b, 'sneaker', 'A8A4AC', CREAM, stripe='3A50A8'); return b
def rf244b():
    b, h, C = who('rf244b', 'Mt', 'fair', 5, up=38, smile=.8, age=.6, brow='4A4648'); hair(C, 'curls', '5A5256', 1.1, side=10, top=8, nape=12); helmet(C, '2A5038', 'bike', gloss=.5); jacket(b, '2C5236', open=0, under=None, collar='stand', cuff='rib', hem=955, zip='E8E0D0', pockets=('slit',), armband=sleeve_line('F0E4C8', 11)); p = slacks(b, '45434C', belt=None); kneepads(b, p, '2E2C34', '2E2C34'); shoes(b, 'sneaker', '2E5A3E', CREAM, stripe=CREAM); return b
def rf244c():
    b, h, C = who('rf244c', 'Wh', 'brown', 0, up=38, belly=False, smile=.1); hair(C, 'curls', '26201F', 1.1, side=14, top=8, nape=16); helmet(C, '8A9A78', 'bike', gloss=.5); jacket(b, '5E2848', open=0, under=None, collar='stand', cuff='rib', hem=965, pockets=('slit',), pattern=lambda c, P, b: (lambda u: (lay(c, lin('E8E4E0'), 1.*(np.abs(u) < 24)), lay(c, lin('A8A8B0'), 1.*(np.abs(u) < 11))))(P[0]*np.where(P[1] > b.centre(P[2]), 1., -1.)*1.*.66+(b.flat(P[2])-1270)*.72) and None); joggers(b, '4A4650', hem=120); shoes(b, 'sneaker', 'D8CCB4', CREAM, stripe='6A8A5A'); return b
def rf244d():
    b, h, C = who('rf244d', 'Mh', 'tan', 0, up=38, smile=.4); hair(C, 'buzz', '26201F', top=2, side=2, nape=2); helmet(C, '3E4278', 'bike', 'E0762A', gloss=.5); t = jacket(b, '3E4066', open=0, under=None, collar='stand', cuff='rib', hem=945, pockets=('slit',), pattern=bands((960,), 9, 'E0762A', None), armband=sleeve_line('E0762A', 8)); sling(b, t, 'E0762A', (90, 32, 60), 1, 1040, strap='E0762A'); slacks(b, '4A4652', belt=None, fit=1.2); shoes(b, 'sneaker', '6A6874', CREAM, stripe='E0762A'); return b


def bodice(b, col, under, sleeve='rolled', trim=None, buttons=GOLD, hem=955, **k): s = shirt(b, under, sleeve, buttons=None, fit=.75); v = Top(b, 'Bodice', col, hem=hem, ease=1., inner=13, neck='vee', sleeve=None, tuck=False, trim=trim, **k); v.make(arms=False); v.buttons([1270, 1200, 1130, 1060], buttons, r=7); return v
def rf245a():
    b, h, C = who('rf245a', 'W', 'fair', 0, up=36, smile=.1); hair(C, 'braid', '5A3024', low=230); v = bodice(b, '34492E', 'EFE0C0', trim='A87038'); p = slacks(b, '5A2A48', belt='7A4A2E', buckle=GOLD, fit=1.5, hem=150, roll=26); balls(b, p); shoes(b, 'boot', '6A4630'); return b
def balls(b, p):
    L = []
    w = b.ring(p.belt-34)[0]
    for i, u in enumerate((-.92, -.68, -.44, .44, .68, .92)):
        x = u*w; z = p.belt-34; f = 330.
        for _ in range(80): f -= np.clip(p.waist([np.array([x*1.]), np.array([f]), np.array([z])])[0], -4, 30)*.7
        L.append((i, x, f+24, z))
    for i, x, f, z in L: b.add('Juggling ball %d' % i, lambda P, x=x, f=f, z=z: np.sqrt((P[0]-x)**2+(P[1]-f)**2+(P[2]-z)**2)-23, (x-26, f-26, z-26), (x+26, f+26, z+26), 2., ('B8402E', '3E6A44', 'E0A02E')[i % 3], .45, 0., 'hips', 160, 1.)
def rf245b():
    b, h, C = who('rf245b', 'M', 'pale', 5, up=30, smile=.7, age=.4, brow='4A2E26'); hair(C, 'side', '5A3226', side=5, top=20); t = tee(b, 'F0ECE4', sleeve='three', fit=.7, tuck=True, pattern=stripes('2E2A32', 56, .5, upright=False), armband=lambda c, h, a: lay(c, lin('2E2A32'), 1.*((h % 56) < 28)), glove='F0ECE8'); slacks(b, '34303A', belt=None, roll=28); straps(b, t, '3454B0'); kerchief(b, t, '3454B0', size=.9); shoes(b, 'low', BLACK, gloss=.6); return b
def rf245c():
    b, h, C = who('rf245c', 'Wo', 'brown', 0, up=36, smile=.5, age=.2); hair(C, 'curly', '1E1816', low=170); v = bodice(b, '28506A', 'EFE0C0', trim='B8623A'); p = slacks(b, '244A5E', belt=None, fit=2., hem=230, blouse=True) if 0 else joggers(b, '244A5E', hem=230); belt_over(b, v, 'B8482E', 'B8482E', 1035, 34); rag(b, b.trousers, 118, 'B8482E', 960); wrists_(b); shoes(b, 'boot', '6A4630', tall=250); return b
def rf245d():
    b, h, C = who('rf245d', 'M', 'brown', 0, up=38, smile=.3, brow='A8803E'); hair(C, 'front', 'D0A04A', top=32, side=7); t = shirt(b, 'F0E4D0', 'rolled'); necktie(b, t, 'bow:B8323A'); p = slacks(b, '46424A', belt=None, fit=1.4, hem=110, roll=26); straps(b, t, '1E8E98', lambda c, u, z: lay(c, lin('F0D88A'), ramp(np.hypot(u, ((z+16) % 32)-16)-6, 1, -1))); socks(b, '1E8E98', 200); shoes(b, 'low', '26242A', 'F0E8D8', toe='F0E8D8'); return b


def rf246a():
    b, h, C = who('rf246a', 'W', 'brown', 0, up=26, smile=.4); hair(C, 'curly', '1E1816', 1.1, low=70); flat_cap(C, '55603E'); v = bodice(b, '465434', 'EFE0C0', buttons='B8803E'); harmonica(b); slacks(b, '4A3A34', belt='6A4028', buckle=GOLD, fit=1.4, hem=130, roll=26); shoes(b, 'boot', '6A4430'); return b
def harmonica(b): z = b.real(1475); m = b.mid+118; b.add('Harmonica', lambda P: box((P[0], P[1]-m, P[2]-z), (0, 0, 0), (52, 11, 13), 4), (-56, m-16, z-18), (56, m+16, z+18), 1.6, 'B8B4B8', .7, 1., 'chest', 160, 1.1); b.rope('Harmonica holder', [(spline(np.array([(s*52, m-2, z), (s*84, m-40, z+4), (s*78, m-96, z+30), (s*66, m-150, z+52)], float), 24), 3.) for s in (1, -1)], '8A5A34', .5, .4, 'chest', 240, 1., sides=6)
def rf246b():
    b, h, C = who('rf246b', 'Mt', 'fair', 5, up=34, smile=.7, age=.5, brow='A88A4A'); hair(C, 'curls', 'C8A860', side=6, top=24, nape=6); inner(b, 'B8B0B4', 'crew'); t = jacket(b, '4A5288', open=40, under=None, hem=940, sleeve='short', zip=None, pockets=('chest',), armband=armbands(b, (.6,), 14, '9AA4D0', None)); sling(b, t, '8A5232', (52, 26, 60), 1, 960, strap='7A4A30'); slacks(b, '45414A', belt=None, fit=1.3, hem=100, roll=30); shoes(b, 'sneaker', '4A4644', CREAM); return b
def drum(b, x=-205, z=930):
    zc = b.real(z); f = b.centre(zc)+92; r = 78; h = 78
    b.add('Drum', lambda P: np.maximum(np.hypot(P[0]-x, P[1]-f)-r-3*np.cos((P[2]-zc)*.03), np.abs(P[2]-zc)-h), (x-90, f-90, zc-h-6), (x+90, f+90, zc+h+6), 2.4, lambda P, n: mixdrum(P, zc, h), .3, 0., 'hips', 700, 1.); t = np.linspace(0, 2*np.pi, 60); L = [(np.c_[x+(r+4)*np.cos(t), f+(r+4)*np.sin(t), zc+s*(h-12)+0*t], 5.) for s in (1, -1)]; u = np.linspace(0, 2*np.pi, 200); L.append((np.c_[x+(r+5)*np.cos(u), f+(r+5)*np.sin(u), zc+(h-16)*(2/np.pi)*np.arcsin(np.sin(u*8))], 2.2)); b.rope('Drum cords', L, 'E8D8B0', .3, 0., 'hips', 1100, 1., sides=5)
def mixdrum(P, zc, h): c = np.tile(lin('7A4428'), (len(P[0]), 1)); lay(c, lin('E8D4B0'), 1.*(np.abs(P[2]-zc) > h-14)); lay(c, lin('C88A4A'), .5*(np.sin(np.arctan2(P[1], P[0])*9) > .4)*(np.abs(P[2]-zc) < h-16)); return c
def rf246c():
    b, h, C = who('rf246c', 'Wo', 'brown', 6, up=28, smile=-.1, age=.9, brow='6A6664'); hair(C, 'updo', '6A686E'); earrings(C); v = bodice(b, '7A2238', 'EFE0C0', buttons=GOLD); sling(b, v, '7A4A30', (30, 16, 30), -1, 960, strap='7A4A30'); joggers(b, '6A6478', hem=170); drum(b); shoes(b, 'boot', '7A5036'); return b
def rf246d():
    b, h, C = who('rf246d', 'M', 'dark', 0, up=26, smile=.5); hair(C, 'braid', '4A2A20', low=170); inner(b, 'F0E8D4', 'crew', hem=930); jacket(b, '2C5038', open=56, under=None, collar='stand', cuff='rib', hem=985, sleeve='short', zip=None, pockets=('slit',), pattern=bands((1000, 984), 4, 'F0E4C8', None), armband=armbands(b, (.5, .58), 4, 'F0E4C8', None)); chain(b); cargos(b, '463C3A', cuffed=True); shoes(b, 'sneaker', 'E8E0CC', CREAM, stripe='2C6A44'); return b
