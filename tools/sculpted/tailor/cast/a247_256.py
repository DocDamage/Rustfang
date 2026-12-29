"""Journalists, camera operators, influencers, livestreamers; referees, football, baseball, soccer and hockey players, cheerleaders."""
from dress import *
from extras import backpack_straps, buttons2, card, drawstring, ear_defenders, on, shin_guards, shoulder_pads, straps, whistle
from tops import baseball, helmet
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'


def field_jacket(b, col, under, uc, open_=44, sleeve='rolled', **k): inner(b, under, 'shirt' if uc else 'crew', uc); return jacket(b, col, open=open_, under=None, hem=k.pop('hem', 900), fit=1.15, sleeve=sleeve, zip=None, pockets=('hip', 'chest'), **k)
def rf247a():
    b, h, C = who('rf247a', 'Wo', 'tan', 5, up=32, smile=.2, age=.6, brow='6A5A50'); hair(C, 'updo', '7A6256'); earrings(C); t = field_jacket(b, '5A3444', '8AA07A', 'shirt'); card(b, t, 10, 1230, ribbon='D8D4C8'); radio(b, t, 104, 1410); cargos(b, '55523E', belt='6A4030', buckle=GOLD); shoes(b, 'boot', '7A4A30'); return b
def rf247b():
    b, h, C = who('rf247b', 'M', 'dark', 0, up=32, smile=.3); hair(C, 'short curls', '1E1614', top=18, side=6); t = field_jacket(b, 'A8927A', '7A2A2A', None); card(b, t, 10, 1290, ribbon='7A2A34'); sling(b, t, '7A2A34', (88, 34, 74), 1, 960, strap='7A2A34'); slacks(b, '403A40', belt=None); watch(b, SILVER_); shoes(b, 'boot', '7A4A30'); return b
def rf247c():
    b, h, C = who('rf247c', 'W', 'tan', 0, up=30, smile=0.); hair(C, 'updo', '34241F'); earrings(C); t = field_jacket(b, '5A3A2A', '5A84C0', 'shirt', 40); card(b, t, 10, 1240, ribbon='3A6AB0'); cargos(b, 'B88E54', belt='6A4030', buckle=GOLD); shoes(b, 'boot', '6A3E2A'); return b
def rf247d():
    b, h, C = who('rf247d', 'Mh', 'fair', 1, up=34, smile=.8); hair(C, 'messy', '4A3026'); t = shirt(b, '7A2236', 'rolled', fit=1.2); v = utility(b, '9A8A60', 10, None); card(b, v, 100, 1380); slacks(b, '4A5268', belt='6A4030', buckle=GOLD, fit=1.2); shoes(b, 'boot', '7A4A2A'); return b


def rig_(b, t, p, col=INK, belt=INK): harness(b, t, p, col, loops=False, wide=20, thighs=False)
def rf248a():
    b, h, C = who('rf248a', 'W', 'fair', 0, up=4, smile=-.1); earrings(C, r=7); t = tee(b, '45424A', tuck=True, armband=armbands(b, (.5,), 7, '2A9A98', None)); p = cargos(b, '46424C'); rig_(b, t, p); [hip_bag(b, p, s*158, INK, '2A9A98', '2A9A98', (34, 26, 54), 6) for s in (1, -1)]; shoes(b, 'boot', BLACK); return b
def rf248b():
    b, h, C = who('rf248b', 'Mt', 'tan', 1, up=28, smile=.4, brow='5A3A28'); hair(C, 'crop', '6A4630', top=16); t = shirt(b, '5A5A80', 'short'); p = cargos(b, '403C48', cuffed=False, hem=66); rig_(b, t, p, 'C8882A'); shoes(b, 'boot', INK); return b
def rf248c():
    b, h, C = who('rf248c', 'Wo', 'fair', 5, up=32, smile=.6, age=.5, brow='7A4030'); hair(C, 'updo', '8A3A28'); ear_defenders(C, INK, INK, 26); t = shirt(b, 'D8982A', 'rolled'); p = cargos(b, '4A4650'); rig_(b, t, p); [hip_bag(b, p, s*158, INK, '6A6870', '6A6870', (40, 26, 44), 8) for s in (1, -1)]; watch(b); shoes(b, 'boot', '5A3E32'); return b
def rf248d():
    b, h, C = who('rf248d', 'Mt', 'brown', 0, up=34, smile=.6, brow='8A6A3A'); hair(C, 'curls', 'C8A468', side=5, top=24, nape=5); t = shirt(b, 'A8ACC8', 'short', armband=armbands(b, (.6,), 9, '3A5AC0', None)); p = cargos(b, '3E3C46', cuffed=False, hem=66); rig_(b, t, p); hip_bag(b, p, -158, INK, '3A5AC0', '3A5AC0', (40, 28, 56), 8); shoes(b, 'boot', BLACK); return b


def rf249a():
    b, h, C = who('rf249a', 'W', 'tan', 0, up=4, smile=0., lipstick='B0503A'); glasses(C, 'C9A050', 'round', lens='34323A'); earrings(C, r=15); inner(b, WHITE_, 'scoop'); t = jacket(b, 'C8862A', open=64, under=None, collar='stand', ccol='5A4A7A', cuff='rib', hem=1040, zip=None, pockets=('slit',)); chain(b); cargos(b, '4A3466', belt='4A3466', ease=(24, 32, 42, 50, 40)); shoes(b, 'sneaker', 'EEE4D0', CREAM, stripe='E0A02E'); return b
def rf249b():
    b, h, C = who('rf249b', 'Mo', 'fair', 5, up=26, smile=.8, age=.9, brow='6A6664'); hair(C, 'braid', '7A787E', low=30); inner(b, WHITE_, 'crew', hem=930); t = jacket(b, '2A48B0', open=44, under=None, collar='stand', cuff='rib', hem=950, zip=None, pockets=('slit',), pattern=lambda c, P, b: lay(c, lin('A8A6B0'), 1.*(b.flat(P[2])-.3*np.abs(P[0]) < 1290)), armband=armbands(b, (.75,), 60, 'A8A6B0', None)); sling(b, t, INK, (80, 28, 40), 1, 1180, strap=INK, front=1); cargos(b, '403C46', cuffed=False, hem=66, ease=(24, 30, 36, 42, 36)); shoes(b, 'sneaker', '3A50B0', CREAM, stripe=CREAM); return b
def rf249c():
    b, h, C = who('rf249c', 'W', 'brown', 0, up=28, smile=0., lipstick='7A342E'); hair(C, 'pony', '1E1816', low=170); earrings(C, r=14); inner(b, WHITE_, 'scoop'); coat(b, 'C8A46A', 720, 60, None, 'lapel', fit=1.1, flare=26, button=None, ccol='3E3A40', pattern=mix(lambda c, P, b: lay(c, lin('A03A34'), 1.*(b.flat(P[2]) > 1330+.4*np.abs(P[0]))), lambda c, P, b: lay(c, lin('3E3A40'), 1.*(b.flat(P[2]) < 850))), armband=lambda c, h, a: (lay(c, lin('A03A34'), 1.*(h < 260)), lay(c, lin('3E3A40'), 1.*(h > 420))) and None); wide_legs(b, '403C44', 80); shoes(b, 'sneaker', 'D8CCB8', CREAM, stripe='B0402E'); return b
def rf249d():
    b, h, C = who('rf249d', 'Mh', 'fair', 1, up=34, smile=.9, brow='8A3A1E'); hair(C, 'bob', 'A8481E', low=60); tee(b, WHITE_, hem=930, fit=1.2); jacket(b, INK, open=60, under=None, hem=1060, sleeve='short', zip=None, pockets=('chest',), pattern=piping('2AB0B0', 78, (1500, 1060), 4), armband=armbands(b, (.6,), 6, '2AB0B0', None)); chain(b, 'C9C7CC', r=5.); cargos(b, INK, ease=(24, 32, 40, 46, 36)); watch(b, SILVER_, SILVER_); shoes(b, 'sneaker', 'D8F0EC', CREAM, stripe='2AB0B0'); return b


def rf250a():
    b, h, C = who('rf250a', 'Wh', 'brown', 0, up=36, belly=False, smile=.2); hair(C, 'curls', '1E1816', side=6, top=30, nape=5); earrings(C); inner(b, INK, 'crew'); t = hoodie(b, '2A4232', open=44, sleeve='short', hem=950, pattern=piping('D8903A', 80, (1500, 950), 3)); radio(b, t, 104, 1420, cord=False); slacks(b, '55525A', belt=None, fit=1.8, hem=110, roll=34); shoes(b, 'sneaker', 'D8CCB4', CREAM, stripe='4A6A3E'); return b
def rf250b():
    b, h, C = who('rf250b', 'M', 'fair', 1, up=36, smile=.4, brow='4A3026'); hair(C, 'front', '4A3228', top=30, side=5); t = hoodie(b, '6E6874', lining='D89A2E', sleeve='short', hem=960); straps(b, t, INK, half=12, low=1230, name='Camera straps', clip=None); hip = plate(b, t, 0, 1240, INK, (30, 22), metal=0.); cargos(b, '46424C'); watch(b); shoes(b, 'sneaker', 'D89A2E', '4A4850', stripe=INK); return b
def rf250c():
    b, h, C = who('rf250c', 'Wo', 'fair', 5, up=34, smile=.7, age=.6, brow='4A4648'); hair(C, 'pixie', '4E4A50', top=30, side=14, nape=8); earrings(C); tee(b, 'D8703A', tuck=True); t = hoodie(b, '6A6040', open=62, lining='D8703A', sleeve='short', hem=1050, pocket=False); p = cargos(b, '4A4450', belt=INK, buckle=SILVER_); [hip_bag(b, p, s*158, 'E4DED4', INK, INK, (26, 18, 50), 10) for s in (1, -1)]; watch(b); shoes(b, 'sneaker', 'EEE4D4', CREAM, stripe='E0804A'); return b
def rf250d():
    b, h, C = who('rf250d', 'M', 'tan', 1, up=32, smile=.6, brow='7A3420'); hair(C, 'dreads', '8A3C22', low=6); inner(b, 'E0C89A', 'crew'); hoodie(b, 'A03A2E', open=44, lining='D8B88A', sleeve='short', hem=950); chain(b); p = cargos(b, '403C44'); hip_bag(b, p, -160, 'A8824A', INK, INK, (30, 26, 60), 20); shoes(b, 'sneaker', 'B0402E', CREAM, stripe=CREAM); return b


def ref(b, trim=INK, sleeve='short', legs='3E3A46', **k): t = polo(b, WHITE_, sleeve, tuck=True, trim=trim, pattern=stripes('2A282E', 46, .5), **k); whistle(b, t); return t
RAGS = lambda c, h, a: lay(c, lin('2A282E'), 1.*((a % 46) < 23))
def rf251a():
    b, h, C = who('rf251a', 'Wh', 'dark', 0, up=30, belly=True, smile=0.); hair(C, 'updo', '1E1816'); earrings(C); ref(b, '2A9A98', armband=mix2(RAGS, armbands(b, (.58,), 9, '2A9A98', None))); slacks(b, '3E3A46', belt=BLACK, buckle=SILVER_, fit=1.2); shoes(b, 'sneaker', INK, '2A9A98', stripe='2A9A98'); return b
def mix2(*f): return lambda c, h, a: [q(c, h, a) for q in f] and None
def rf251b():
    b, h, C = who('rf251b', 'M', 'tan', 0, up=26, smile=.7); hair(C, 'fade', '1E1816', 1.1, top=8); baseball(C, INK); ref(b, armband=mix2(RAGS, armbands(b, (.58,), 9, INK, None))); slacks(b, '34323C', belt=BLACK, buckle=SILVER_, pattern=sidestripe(WHITE_, 9)); shoes(b, 'low', BLACK); return b
def rf251c():
    b, h, C = who('rf251c', 'Wt', 'fair', 1, up=32, smile=-.1, brow='7A2E22'); hair(C, 'updo', '8A3424'); earrings(C); t = ref(b, '5A2A44', armband=mix2(RAGS, armbands(b, (.58,), 9, '9AA87A', None))); plate(b, t, 96, 1375, 'E0C02E', (18, 14), metal=0.); shorts(b, '3E3A40', hem=600, shoe=110, belt=BLACK); socks(b, '5A2844', 400, rings=('9AA87A', '9AA87A')); watch(b); shoes(b, 'low', INK); return b
def rf251d():
    b, h, C = who('rf251d', 'Mt', 'tan', 1, up=30, smile=.7, brow='A8803E'); hair(C, 'curls', 'D0B078', side=5, top=18, nape=5); ref(b, sleeve='long', armband=mix2(RAGS, armbands(b, (.62,), 34, 'E0702A', None))); slacks(b, '3E404E', belt=BLACK, fit=1.1); shoes(b, 'sneaker', INK, 'C9C7CC'); return b


def footballer(b, col, bands_, legs, trim, belt=BLACK, pads=None, sock=None, rings=(), side=None, neck='vee', shoe=INK, hem=400, top_=400, glove=None):
    t = tee(b, col, neck, 'short', .75, tuck=True, trim=trim, glove=glove, armband=armbands(b, (.40, .56), 11, bands_, None)); shoulder_pads(b, t, col); p = shorts(b, legs, hem=hem, shoe=110, belt=belt, ease=(10, 12, 16, 18, 14), pattern=mix(knees(pads or legs), sidestripe(side, 11) if side else None)); socks(b, sock or col, top_, rings=rings); shoes(b, 'low', shoe, CREAM); return t, p
def rf252a():
    b, h, C = who('rf252a', 'Wt', 'pale', 0, up=36, smile=0.); hair(C, 'curls', '34261F', side=14, top=26, nape=10); footballer(b, '46503A', 'E0A05A', '46503A', 'E0A05A', pads='3A4430', sock='E8DCC8', rings=('E0A05A', 'E0A05A'), top_=300, hem=440); watch(b, INK, 'D8D4C8'); return b
def rf252b():
    b, h, C = who('rf252b', 'Mt', 'brown', 0, up=26, smile=.6); hair(C, 'bun', '1E1816', top=8, side=6); footballer(b, '9A3226', 'E8CFA0', 'C8A468', '9A3226', pads='B89458', sock='34302E', belt='3A2A26', neck='crew'); return b
def rf252c():
    b, h, C = who('rf252c', 'W', 'brown', 0, up=44, smile=0., brow='5A2418'); hair(C, 'puffs', '7A2E20'); earrings(C); footballer(b, '1E4A50', 'E86A4A', 'EEE6D8', '1E4A50', pads='D8CEBE', sock='1E4A50', side='B8443A', glove='D85A48', top_=300); return b
def rf252d():
    b, h, C = who('rf252d', 'Mh', 'tan', 1, up=26, smile=.5); hair(C, 'fade', '1E1816', top=14); t, p = footballer(b, '46302C', '7AA0E8', '46302C', '7AA0E8', pads='3A2824', sock='3A2A2A', rings=('7AA0E8', '7AA0E8')); return b


def ballplayer(b, trim, sock, rings=(), hem=330, belt=None, under=None, col='EFE4CE', **k): t = shirt(b, col, 'short', collar=None, buttons=trim, pattern=piping(trim, 13, (1530, 1000), 2.6), armband=armbands(b, (.58,), 7, trim, None), fit=1.1, **k); p = shorts(b, col, hem=hem, shoe=110, belt=belt or trim, ease=(18, 20, 24, 26, 20), pattern=sidestripe(trim, 6)); socks(b, sock, hem+60, rings=rings, at=96); shoes(b, 'low', INK, CREAM); return t, p
def rf253a():
    b, h, C = who('rf253a', 'W', 'brown', 0, up=26, smile=0.); hair(C, 'braid', '34221E', 1.1, low=230); baseball(C, '2E3458', 'D8703A'); earrings(C); ballplayer(b, 'D8804A', '2E3454', ('E0703A', 'E0703A'), belt='2E3454'); return b
def rf253b():
    b, h, C = who('rf253b', 'M', 'fair', 0, up=24, smile=.7); hair(C, 'braid', '1E1816', low=200); t, p = ballplayer(b, '7A3A54', '5A2A44', belt='5A2A44'); v = Top(b, 'Chest protector', '5E2A48', hem=1110, ease=1., inner=16, neck='crew', sleeve=None, tuck=False, trim='A8C0A0', pattern=mix(quilted('2E1424', 74), bands((1120,), 7, 'A8C0A0', None))); v.make(arms=False); shin_guards(b, p, '5E2A48', high=560, slim=66); return b
def rf253c():
    b, h, C = who('rf253c', 'W', 'fair', 1, up=26, smile=0., brow='A8803E'); hair(C, 'curls', 'C89A52', 1.1, side=10, top=8, nape=12); baseball(C, '4A4E5A', '2A9A98'); earrings(C, r=6); t, p = ballplayer(b, '2AA0A0', INK, belt=INK, hem=250); hip_bag(b, p, 150, INK, '2AA0A0', '2AA0A0', (28, 20, 48), 20); return b
def rf253d():
    b, h, C = who('rf253d', 'Mh', 'fair', 1, up=26, smile=.7); hair(C, 'side', '4A2E24', 1.1, side=8, top=8); baseball(C, '5E2A48', '8ABAA0'); ballplayer(b, '6A2E50', '5E2A48', ('8ABAA0', 'EEE4D4'), belt='5E2A48'); return b


def striker(b, col, shorts_, trim, sock, rings=(), neck='vee', side=None, glove=None, armband=None, line=None): t = tee(b, col, neck, 'short', .8, hem=960, trim=trim, glove=glove, armband=armband or armbands(b, (.58,), 6, trim, None), pattern=side_panels(side) if side else piping(trim, 82, (1480, 960), 3)); shorts(b, shorts_, hem=610, shoe=110, ease=(18, 20, 26, 32, 28), pattern=sidestripe(line or trim, 8)); socks(b, sock, 420, rings=rings); shoes(b, 'low', INK, trim); return t
def rf254a():
    b, h, C = who('rf254a', 'W', 'dark', 0, up=28, smile=0.); hair(C, 'bun', '1E1614'); earrings(C, r=6); striker(b, '2E4A64', '2E4A64', 'D8703A', '2E4A64', ('D8703A', 'D8703A'), armband=armbands(b, (.42,), 20, 'E8E0D4', 'D8703A')); return b
def rf254b():
    b, h, C = who('rf254b', 'Mt', 'brown', 0, up=28, smile=.4, brow='8A6A3A'); hair(C, 'short curls', 'B8965E', top=14, side=5); striker(b, '5E2848', '5E2848', '9AD8B0', '5E2848', ('9AD8B0',), 'crew', glove='A8E0BC'); return b
def rf254c():
    b, h, C = who('rf254c', 'Wt', 'brown', 0, up=38, smile=0.); hair(C, 'curls', '26201F', side=18, top=28, nape=14); striker(b, INK, INK, '1E98A0', '1E98A0', side='1E98A0'); return b
def rf254d():
    b, h, C = who('rf254d', 'M', 'fair', 1, up=34, smile=.7, brow='8A3E22'); hair(C, 'curly', 'A84E22', low=40); t = tee(b, 'E0A82A', 'vee', 'long', .8, hem=960, trim=INK, armband=lambda c, h, a: lay(c, lin(INK), 1.*(h > 205))); shorts(b, INK, hem=600, shoe=110, ease=(18, 20, 26, 32, 28)); socks(b, 'E0A82A', 420); shoes(b, 'low', INK, 'E0A82A'); return b


def skater(b, col, a, b_, neck='vee', glove=None, lace=True, legs='3A3842', sock=None, at=(1010, 975), arm=(.95, 1.12), hem=930, trim=None): t = knit(b, col, neck, fit=1.6, hem=hem, trim=trim or b_, glove=glove, pattern=mix(bands((at[0],), 17, a, None), bands((at[1],), 17, b_, None)), armband=mix2(armbands(b, (arm[0],), 17, a, None), armbands(b, (arm[1],), 17, b_, None))); p = cargos(b, legs, ease=(30, 34, 36, 30, 10), hem=440, cuffed=False, boots=0., ankles=False) if 0 else shorts(b, legs, hem=430, shoe=200, ease=(28, 32, 38, 40, 30)); socks(b, sock or col, 470, 160, rings=(a, b_, a), at=112); shoes(b, 'boot', BLACK, SILVER_, tall=200); return t, p
def rf255a():
    b, h, C = who('rf255a', 'W', 'brown', 0, up=36, smile=0.); hair(C, 'curls', '1E1816', side=10, top=28, nape=6); skater(b, '3A3A68', 'E0A02E', 'EEE4D0', glove=INK); return b
def rf255b():
    b, h, C = who('rf255b', 'Mt', 'dark', 0, up=26, smile=.4); hair(C, 'fade', '1E1614', top=12); t, p = skater(b, '5A2446', '6A8A64', 'EEE4D0', at=(1200, 1165), arm=(.7, .85)); shin_guards(b, p, 'EFE8DA', '4A7A60', 90, 660, 22, 1.2, 96); return b
def rf255c():
    b, h, C = who('rf255c', 'Wh', 'fair', 1, up=36, belly=False, smile=-.1, brow='4A2A20'); hair(C, 'bob', '5A2E22', 1.1, low=40); helmet(C, '2E2C34', 'skate', gloss=.5); skater(b, '9A2E32', 'E0B48A', 'E0B48A', glove=INK); return b
def rf255d():
    b, h, C = who('rf255d', 'M', 'tan', 1, up=34, smile=.5, brow='8A4426'); hair(C, 'curly', 'A8522A', low=44); skater(b, '4A5236', 'E0803A', 'EEE4D0', at=(1215, 1180), arm=(.72, .88)); return b


vchev = lambda col, z, w=20: (lambda c, P, b: lay(c, lin(col), 1.*(np.abs(b.flat(P[2])-z-.55*np.abs(P[0])) < w)))
def rf256a():
    b, h, C = who('rf256a', 'Wh', 'brown', 0, up=34, belly=False, smile=.6); hair(C, 'pixie', '3A221E', top=32, side=8); earrings(C); t = tee(b, '8A1E38', 'vee', 'short', .7, hem=1000, trim=CREAM, pattern=mix(vchev(CREAM, 1290, 20), vchev('4A4850', 1258, 16))); skirt(b, '8A1E38', 600, 60, pattern=mix(pleats(20, .6), bands((612,), 6, CREAM, None)), paint=tights('B8705A') if 0 else None); socks(b, WHITE_, 190, rings=('8A1E38',)); shoes(b, 'sneaker', 'EEE4DC', CREAM, stripe='8A1E38'); return b
def rf256b():
    b, h, C = who('rf256b', 'M', 'tan', 0, up=28, smile=.7); hair(C, 'side', '1E1816', side=6); t = tracksuit(b, '5A2444', 'E8E4DC', pattern=mix(vchev('E8E4DC', 1310, 17), vchev('8AD0A8', 1280, 13))); shoes(b, 'sneaker', 'D0E8D8', CREAM, stripe='6AB08A'); return b
def rf256c():
    b, h, C = who('rf256c', 'W', 'tan', 0, up=26, smile=0.); hair(C, 'dreads', '1E1816', low=230); t = shirt(b, '7A1E2E', 'short', collar='stand', buttons=None, fit=.6, pattern=mix(vchev(CREAM, 1290, 15)), armband=armbands(b, (.58,), 6, CREAM, None)); t.zip(1500); b.nobelt = True; joggers(b, '7A1E2E', stripe=CREAM); shoes(b, 'sneaker', 'EEDCD4', CREAM, stripe='8A2434'); return b
def rf256d():
    b, h, C = who('rf256d', 'Mt', 'fair', 1, up=32, smile=.8); hair(C, 'curls', '4A2C22', side=5, top=22, nape=5); tee(b, '34427A', 'vee', 'short', 1., hem=960, trim=WHITE_, pattern=mix(vchev('E0A02E', 1290, 20), vchev(WHITE_, 1250, 17)), armband=armbands(b, (.5, .58), 7, WHITE_, None)); shorts(b, '34427A', hem=640, shoe=110, ease=(18, 20, 26, 32, 28), pattern=sidestripe('E0A02E', 9)); socks(b, WHITE_, 240, rings=('E0A02E', '34427A')); shoes(b, 'sneaker', 'E4E4E4', CREAM, stripe='34427A'); return b
