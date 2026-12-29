"""Students, commuters, retired neighbours, weekend shoppers, city clerks and building inspectors."""
from dress import *


def rf017a():
    b, h, C = who('rf017a', 'Ms', 'fair', 1, up=30, smile=.6); hair(C, 'messy', '1A1210', side=16); w = 'E6DCC8'; t = jacket(b, '7E2634', open=52, under=(w, 'crew'), collar=None, cuff='rib', zip=None, trim=w, pockets='slit', pattern=bands((972, 990), 4, w, None)); hoodcol = Top(b, 'Hood', w, hem=1000, ease=1.4, neck='crew', sleeve=None); hoodcol.collar('hood', w); headphones(b, C); backpack(b, t, '2E2E36'); jeans(b, '5A6C98', 'loose', hem=80); shoes(b, 'sneaker', 'B0303A', 'E6E2DE', stripe='E6E2DE'); return b
def rf017b():
    b, h, C = who('rf017b', 'W', 'brown', 4, up=40, smile=.7); g = hair(C, 'back', '1E1311', line='woman'); [bun(g, C.at(np.array(.75), np.array(1.45*s), 14), 40, name=f'Bun {s}') for s in (1, -1)]; earrings(C); t = puffer(b, '9CC0A2', None, hem=1040, collar=None); hd = Top(b, 'Hood', 'B890C4', hem=1000, ease=1.7, neck='crew', sleeve=None); hd.collar('hood', 'B890C4'); backpack(b, t, '34343C'); skirt(b, '3A3E58', 800, 60, checks('B8A070', 40, .4), legs=False); leggings(b, '3E3036'); shoes(b, 'sneaker', '6E4E8E', 'E8E4E0', stripe='E8E4E0'); return b
def rf017c():
    b, h, C = who('rf017c', 'Ms', 'dark', 2, up=42, smile=.2, beard='soul'); hair(C, 'fade', '15100E', top=30, side=4); glasses(C, '1E1C20', 'round'); t = hoodie(b, 'D8682A', fit=1.4); sling(b, t, '2C2C32', (76, 26, 46), -1, 1180, front=150); cargos(b, '5E6440', boots=.8, hem=95); shoes(b, 'sneaker', 'D8D4CE', 'E8E4E0', stripe='D8682A'); return b
def rf017d():
    b, h, C = who('rf017d', 'W', 'pale', 3, up=26, eyes='green', brow='8E4420', smile=1., freckles=40); hair(C, 'wavy', 'B05A2A', low=80); glasses(C, '2A2426', 'round'); br = '7A4A2A'; t = tee(b, '2A5E5A', sleeve='long', cuff='rib', tuck=True, fit=1.2); p = pants(b, br, (34, 34, 32, 28, 22), pattern=cords(), roll=44, hem=70, boots=0.); bib(b, t, br); backpack(b, t, 'D29A2E'); shoes(b, 'sneaker', '3E6E6A', 'E2DED6', stripe='D8D4CE'); return b


def rf018a():
    b, h, C = who('rf018a', 'Ws', 'brown', 2, up=76, smile=.16, lipstick='863D35')
    g = Hair(C, '1B1211', line='woman', top=14, side=10, nape=8, comb='back', locks=None)
    g.make(g.drawn(.88, 3.1, loose=False))
    bun(g, C.at(np.array(.88), np.array(3.1), 17), 66, turns=3.6)
    gold = 'E7B552'
    glasses(C, '24181A', 'square')
    earrings(C, gold, 17)

    # Open gabardine trench with a rain shield and a half-belt tied in back.
    beneath(b, ('526D62', 'shirt'), 68)
    t = Top(b, 'Coat', 'C18649', hem=325, ease=1.14, inner=9, neck='lapel',
            sleeve='long', cuff='coat', open=68, tuck=False, flare=74,
            fold=.68, trim='AD733D', arm=.72)
    t.make()
    t.collar('lapel', 'CD9557')
    epaulettes(b, t, 'AD733D', n=0)
    t.buttons([1144, 972, 800], '44251B', x=-103, r=13)
    t.buttons([1144], '44251B', x=103, r=13)
    t.patch('Storm flap', lambda u, v: np.maximum(np.abs(u)-162, np.abs(v)-95+.08*np.abs(u)),
            0, 1328, 7, 'CE9354', (168, 104), back=True, hang='chest', tris=720)
    t.patch('Coat half belt', lambda u, v: np.maximum(np.abs(u)-119, np.abs(v)-20),
            0, 1140, 6, 'AB6D34', (146, 26), back=True)
    t.patch('Belt end', lambda u, v: np.maximum(np.abs(u+.05*v)-22, np.abs(v)-211+.3*u),
            14, 906, 8, 'C48341', (44, 230), lift=-1, back=True, hang='coat', tris=480)
    t.patch('Belt knot', lambda u, v: np.maximum(np.abs(u-.20*v)-21, np.abs(v)-24),
            0, 1140, 12, 'D29A57', (32, 27), lift=7, back=True)

    # Each sleeve carries a real webbing band and a brass frame with a tongue.
    reach = t.reach-69
    wrist = np.array([np.interp(reach, b.run, axis) for axis in b.arm.T])
    for side in (-1, 1):
        centre = wrist*[side, 1, 1]
        def cuff(P, metal=False):
            d, l, angle = b.along(P)
            v, w = l-reach, d-t.wide(l)
            if not metal:
                return si(np.abs(w-4)-4, np.abs(v)-15, 2)
            u = np.radians(angle-48)*d
            frame = np.abs(np.maximum(np.abs(u)-17, np.abs(v)-17))-3.5
            pin = np.maximum(np.abs(u+6)-12, np.abs(v)-2)
            return si(np.abs(w-10)-3.5, np.minimum(frame, pin), 1.6)
        b.add('Sleeve strap', cuff, centre-89, centre+89, 2.4, '93592D', .3, 0., 'fore', 400, 1.)
        b.add('Sleeve buckle', lambda P: cuff(P, True), centre-89, centre+89, 1.8, gold, .7, 1., 'fore', 270, 1.)

    # Turn the satchel clasp to follow the hip and raise it clear of the flap.
    sling(b, t, '482726', (110, 39, 92), 1, 902, strap='382020', front=38)
    centre = np.array([b.ring(b.real(902))[0]+63, b.cp[1]+72, b.real(902)-20])
    def clasp(P):
        x, y, z = [P[i]-centre[i] for i in range(3)]
        u = y*np.cos(.62)-x*np.sin(.62)
        v = x*np.cos(.62)+y*np.sin(.62)
        rim = np.abs(np.maximum(np.abs(u)-16, np.abs(z+23)-18))-4
        return si(np.abs(v-50)-4, np.minimum(rim, np.hypot(u, z+23)-7), 2)
    b.add('Satchel clasp', clasp, centre+[-4,-4,-54], centre+[70,68,12],
          1.4, gold, .7, 1., 'hips', 320, 1.)
    # Pants tests clearance 60 mm below the hem. Extend only its invisible
    # fitting surface, so the end cap of the coat cannot cut across the calves.
    t.rows.insert(0, (t.low-90, *t.rows[0][1:]))
    slacks(b, '373032', belt='231719', buckle=gold, boots=0., hem=145, fold=.36)
    k = b.foot()
    shoes(b, 'loafer', '251D1C', gloss=.52, tall=110, k=k)
    # A curved tongue over the instep, with a brass bit across it.
    for side in (-1, 1):
        def instep(x, y, z):
            return np.array([side*(b.F[0]+8+k*(.94*x+.342*y)),
                             b.F[1]+2+k*(.94*y-.342*x), k*.94/1.14*z])
        q = instep(0, 64, 84)
        b.add('Loafer tongue', lambda P: ell(P, q, (36*k, 42*k, 27*k)),
              q-52, q+52, 1.6, '312626', .48, 0., 'shin', 260, 1.)
        xs = np.linspace(-36, 36, 19)
        b.rope('Loafer bit', [(np.array([instep(x, 76, 116-.028*x*x) for x in xs]), 4.)],
               gold, .7, 1., 'shin', 170, 1., sides=8)
    return b
def rf018b():
    b, h, C = who('rf018b', 'Mh', 'gold', 3, up=26, smile=.3); hair(C, 'back', '2A2628'); glasses(C, '2A282D', 'square'); t = blazer(b, '363852', tie='7A2E4A', square='E8E4E2', button='22222C'); sling(b, t, '5E382C', (100, 34, 74), 1, 930); slacks(b, '363852'); shoes(b, 'low', '242228'); return b
def rf018c():
    b, h, C = who('rf018c', 'Wo', 'fair', 5, up=26, brow='A8A29A', age=.4, smile=.5, eyes='blue'); hair(C, 'bob', 'D8D2C6', low=78); earrings(C, kind='stud'); pw = tweed('B08AA8'); t = blazer(b, '6A3558', 'E8DCC4', pattern=pw, button='2E1E2A'); kerchief(b, t, 'D8C49A', flowers(('8A4A6A', 'B86A3A'), 24)); tote(b, t, '6A4030', 1); slacks(b, '6A3558', pattern=pw, boots=0., hem=110); heels(b, '26222A'); return b
def rf018d():
    b, h, C = who('rf018d', 'M', 'brown', 2, up=40, smile=.2); hair(C, 'fade', '15100E', top=28); t = coat(b, '6A3E2C', 440, 62, ('2A2A30', 'turtle'), flare=34, button=None); sling(b, t, '5E382C', (88, 32, 66), 1, 950); slacks(b, '7E7A80', boots=0., hem=120); shoes(b, 'ankle', '1E1C20'); return b


def rf019a():
    b, h, C = who('rf019a', 'Mh', 'pale', 6, up=30, beard='walrus', bcol='D2CECB', brow='B8B4B0', age=.7, smile=.5); hair(C, 'crop', 'C8C4C0', 1.15); flat_cap(C, '6A4A3A', 1); slipover(b, 'C08A2E', 'E8DEC8', 'rolled', pattern=argyle('6A4028', 'D8A83E')); slacks(b, '5E6044', belt='2A282D'); shoes(b, 'low', '7A4A30'); return b
def rf019b():
    b, h, C = who('rf019b', 'Wo', 'fair', 6, up=28, brow='8E8A88', age=.5, smile=.8); hair(C, 'wavy', 'A8A4A4', low=72); glasses(C, '4A4046', 'round'); t = coat(b, '3E6A6C', 360, 40, 'E6DCC8', collar='hood', flare=50); scarf(b, t, 'E6D8C0', flowers(('B04A5A', '8A3A4A'), 40, leaf='6A7A4A'), -1, 420); slacks(b, 'D2BC98', belt=None, boots=0., hem=90); shoes(b, 'loafer', 'B0703A', '3A2A20'); return b
def rf019c():
    b, h, C = who('rf019c', 'Mo', 'fair', 5, up=26, brow='A8A4A2', age=.7, smile=.8); hair(C, 'crop', 'C2BEBC', 1.15); flat_cap(C, '6E6A6A', 1); glasses(C, '8A7A6A', 'round'); jacket(b, '59603C', open=40, under=('9A5236', 'shirt'), ccol='4A3428', cuff='coat', zip=None, hem=930, pattern=quilted('363C22')); slacks(b, '86603C'); shoes(b, 'sneaker', 'B8B0A8', 'E2DED8', stripe='8A8488'); return b
def rf019d():
    b, h, C = who('rf019d', 'Wh', 'dark', 6, up=34, brow='8A8684', age=.4, smile=.9); hair(C, 'curls', 'C6C2C0', side=26); glasses(C, '4A3A3E', 'square'); w = 'E8DCD0'; t = jacket(b, '6E2A40', open=0, under='D8D0C8', collar='stand', cuff='rib', armband=lambda c, h_, a: lay(c, lin(w), 1.*(np.abs(np.abs(a)-9) < 4.5)*(np.cos(np.radians(a)) > 0))); scarf(b, t, '7A8A3E', None, -1, 240, .8); joggers(b, '6E2A40', w); watch(b, 'E0B040'); shoes(b, 'sneaker', 'C2BCB8', 'E2DED8', stripe='8A8488'); return b


def rf020a():
    b, h, C = who('rf020a', 'Wh', 'gold', 3, up=24, smile=1., blush=.3); hair(C, 'wavy', '1C171C', low=70); t = jacket(b, '8E2836', open=44, under=None, hem=1015, cuff='roll', sleeve='three', zip=None, pockets='chest', button='D9B25A') if 0 else None; u = Top(b, 'Striped top', 'E8E2DA', hem=1010, ease=.5, neck='crew', sleeve=None, pattern=stripes('2E3450', 34, .45, False)); b.neck(); u.make(arms=False); t = jacket(b, '8E2836', open=52, under=None, hem=1015, cuff='roll', sleeve='rolled', zip=None, pockets='chest'); tote(b, t, '9A80C0', -1); wide_legs(b, 'DCC8A0', 95, hem=230); b.bare_legs(b.real(300), 70); shoes(b, 'sneaker', '4A5A46', 'E2DED6', stripe=None); return b
def rf020b():
    b, h, C = who('rf020b', 'Mh', 'tan', 4, up=30, beard='chin', smile=.9); hair(C, 'fade', '1A1210', top=24, side=5); t = shirt(b, '2E4A48', 'short', under='E8E4DE', open=56, tuck=False, hem=930, pattern=flowers(('D85A3A', 'E8C8A0', 'E07A4A'), 92, leaf='4E8A62')); chain(b); tote(b, t, 'E2D8C4', -1); s = shorts(b, '6A6870', hem=590); s.cargo(700, (56, 56)); watch(b, '7A4A30'); shoes(b, 'loafer', '4A4A46', 'D8D4CC'); return b
def rf020c():
    b, h, C = who('rf020c', 'W', 'dark', 2, up=30, smile=.4); g = hair(C, 'pony', '5E2A28', low=420); earrings(C); c = 'B4C850'; w = 'EEEAD8'; t = jacket(b, c, open=30, under='ECE8E4', hem=1030, cuff='rib', pockets='', armband=lambda k, h_, a: lay(k, lin(w), 1.*(np.abs(np.abs(a)-8) < 5)*(np.cos(np.radians(a)) > 0))); tote(b, t, 'E8DCC0', -1, base='3A3E5A'); pants(b, c, (40, 40, 34, 26, 18), pattern=sidestripe(w), boots=.9, fold=.7); shoes(b, 'sneaker', 'E6E2DE', 'F0ECE8', stripe=None); return b
def rf020d():
    b, h, C = who('rf020d', 'Mo', 'fair', 6, up=22, beard='short', bcol='A8A29E', brow='8A8480', smile=.4); hair(C, 'pony', 'B8B2AC', low=130, recede=.05); t = jacket(b, '7A4A2C', open=44, under=('E8E2D8', 'shirt'), hem=990, cuff='roll', zip=None, pockets='chest'); tote(b, t, 'E2D4B8', -1); jeans(b, '3E4660', roll=40, belt='3A2A24'); watch(b); shoes(b, 'boot', 'B07A40', '8A5A30', 'C99A5A'); return b


def rf021a():
    b, h, C = who('rf021a', 'Wh', 'tan', 6, up=26, brow='3A2E30', age=.3, smile=.7, belly=False); hair(C, 'bun', '5E5458'); earrings(C); t = Top(b, 'Shirt', 'E6DCC8', hem=1026, ease=.7, neck='crew', sleeve=None); b.neck(); t.make(arms=False); k = Top(b, 'Cardigan', '5E2C46', hem=850, ease=1.2, inner=9, neck='deep', sleeve='three', cuff='rib', open=52, tuck=False); k.make(); card(b, t, ribbon='3A4A8A'); scarf(b, k, 'E0A830', spots('F0D080', 40, 5), 1, 380, .75); slacks(b, '4A444E'); watch(b); heels(b); return b
def rf021b():
    b, h, C = who('rf021b', 'Mo', 'pale', 5, up=14, brow='7A4A2E', smile=1., age=.3); hair(C, 'ring', '8A5434', side=16); glasses(C, '4A3A32', 'round'); t = shirt(b, 'E6DED8', 'rolled', pattern=checks('8A7A7E', 26, .22), buttons=None); necktie(b, t, 'bow:E0A030'); card(b, t, ribbon='3A5A9A'); slacks(b, '3E4266', belt='5A3A28'); watch(b); shoes(b, 'low', '6A4430'); return b
def rf021c():
    b, h, C = who('rf021c', 'Ws', 'brown', 4, up=34, smile=.4); hair(C, 'dreads', '1E1412', low=50, hang=(50, 18, .86, -.3)) if 0 else hair(C, 'messy', '1E1412', line='woman', side=24, top=30, nape=22, flare=22); glasses(C, '4A2E28', 'square'); earrings(C); t = shirt(b, '9CC8A6', 'rolled', under=None); card(b, t, ribbon='3A4A8A'); wide_legs(b, '46404A', 60).belt_on('2A282D', 'D9B25A', 20, 1.); watch(b, 'D9B25A'); heels(b); return b
def rf021d():
    b, h, C = who('rf021d', 'Mt', 'brown', 1, up=36, beard='chin', smile=.8); hair(C, 'short curls', '15100E', top=30, side=14); v = slipover(b, '5E2436', 'ECE6E0', 'rolled'); card(b, v, ribbon='3A4A8A'); slacks(b, '4A4650'); watch(b, 'C9C7CC'); shoes(b, 'low', '2A282D'); return b


def tape_measure(b, p, x=-120): hip_bag(b, p, x, 'E0B020', '2A282D', 'E0B020', (24, 20, 26), 6)
def rf022a():
    b, h, C = who('rf022a', 'M', 'dark', 6, up=30, beard='full', bcol='A8A4A2', brow='5A5452', smile=0.); hair(C, 'buzz', '9A9694', 1.1); hardhat(C, 'E9E6E0'); glasses(C, '2A282D', 'square'); shirt(b, '9AA4DC', 'rolled'); v = utility(b, '565A3C'); card(b, v, ribbon='3A4A8A') if 0 else None; p = slacks(b, 'B0803E', belt='6A4430', fit=1.2); tape_measure(b, p); watch(b); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf022b():
    b, h, C = who('rf022b', 'W', 'tan', 0, up=30, smile=.6); hair(C, 'pony', '1E1614', 1.05, low=190); hardhat(C, 'E9E6E0'); shirt(b, '363E68', 'rolled'); hivis(b, 'DC7A2E', 'E2E03A', 'C2C1C6', open=44); p = cargos(b, 'B49060'); tape_measure(b, p); watch(b); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf022c():
    b, h, C = who('rf022c', 'Mh', 'fair', 1, up=30, eyes='blue', beard='full', bcol='B4602E', brow='9A4E24', smile=.6); hair(C, 'crop', 'A85428', 1.1); hardhat(C, 'E0A828'); polo(b, 'D0602A', tuck=True); utility(b, '59603C', tape='C2C1C6', lines=(1160,)); p = cargos(b, '3E4260', belt='2A282D'); tape_measure(b, p); watch(b); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf022d():
    b, h, C = who('rf022d', 'Wo', 'fair', 6, up=30, brow='7A7674', smile=.9, age=.4, wide=1.12); hair(C, 'bob', '8E8C90', 1.05, low=66); hardhat(C, 'E0A828'); shirt(b, '7A90C8', 'rolled'); utility(b, '86704A'); cargos(b, '4A464E', belt='2A282D'); watch(b); shoes(b, 'boot', '6E4A30', '3A302C'); return b
