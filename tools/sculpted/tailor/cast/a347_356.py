"""Fruit stands, beach volleyball, bossa nova, trail guides, preachers, theorists, protesters, paparazzi, mascots, cosplay."""
from dress import *
from extras import backpack_straps, barefeet, binoculars, bucket, buttons2, camera, cape, card, cord, elbow_pads, goggles, kerchief, megaphone, on, poncho, sandals, straps, tote, witch_hat
from kit import cap, ell, spline, ss, su
from tops import band, baseball, brimmed, crown
from prints import brocade, chest_mark, flowers, frogs, sequins
from cast.a118_126 import belt_over
from cast.a227_236 import tie_apron
from cast.a237_246 import bodice, tab
GOLD, CREAM, INK, BLACK, SILVER_, WHITE_ = 'E0A93A', 'E8DCC4', '34323A', '1E1C20', 'C9C7CC', 'F0ECE4'
yoke = lambda col, z=1400: (lambda c, P, b: lay(c, lin(col), 1.*(b.flat(P[2]) > z)))
sleeves = lambda col: (lambda c, h, a: lay(c, lin(col), 1.+0*h))


def rf347a():
    b, h, C = who('rf347a', 'W', 'dark', 0, up=64, smile=0.); hair(C, 'afro', '1E1614', side=16, top=40, nape=12); band(C, .95, 'D8A02E', 14, 9); earrings(C, r=8); t = tee(b, '46424A', tuck=True); p = shorts(b, '45434C', hem=560, shoe=60); apron(b, t, 'E0B03A', 620, p=p, pattern=flowers(('D8742E', 'F0E0A0'), 76, 11, '4A6A34')); bow_back(b, t, 'E0B03A'); sandals(b, '5A3A2A', None); return b
def rf347b():
    b, h, C = who('rf347b', 'M', 'tan', 0, up=26, smile=.7); hair(C, 'curls', '26201F', 1.05, side=9, top=6, nape=8); brimmed(C, 'E0C47E', '2E4AA0', 78, 50); t = tee(b, 'B8B0B4'); p = shorts(b, '45434E', hem=450, shoe=60); apron(b, t, '2E4AA8', 520, p=p); bow_back(b, t, '2E4AA8'); sandals(b, '5A3A2A', None); return b
def rf347c():
    b, h, C = who('rf347c', 'Wo', 'brown', 0, up=32, smile=.3, age=.4); hair(C, 'bun', '26201F'); earrings(C, r=6); t = shirt(b, '4A8488', 'short', pattern=dirt('B8906A', .2, .02)); p = jeans(b, '4A4446', roll='8A8286', hem=200); tie_apron(b, t, p, 'C8902E', 640, 'C8902E'); hip_bag(b, on(b, t), -168, '5A3428', GOLD, GOLD, (32, 24, 40), 30); sandals(b, '6A3E2A', None); return b
def rf347d():
    b, h, C = who('rf347d', 'Mh', 'fair', 5, up=28, smile=.4, age=.9, brow='7A6A60'); hair(C, 'braid', '8A6A5A', low=220); t = shirt(b, 'B8A898', 'rolled'); p = shorts(b, '4A4244', hem=300, shoe=60, ease=(24, 26, 30, 34, 32)); apron(b, t, '7A1E34', 520, p=p); bow_back(b, t, '7A1E34'); sandals(b, '5A3A2A', None); return b


def beach(b, col, trim, side, legs, low=600, line=None): t = tank(b, col, 'tank', .6, hem=960, trim=trim, pattern=side_panels(side, 88, 128) if side else None); shorts(b, legs, hem=low, shoe=20, ease=(14, 16, 20, 24, 20), pattern=sidestripe(line or trim, 8)); barefeet(b); return t
def rf348a():
    b, h, C = who('rf348a', 'W', 'dark', 0, up=36, smile=.5); hair(C, 'curls', '1E1614', side=8, top=26, nape=6); band(C, .95, '1E9AA0', 12, 9); earrings(C, r=5); beach(b, '1EA8AC', '45434E', '45434E', '45434E', 590, '1EA8AC'); return b
def rf348b():
    b, h, C = who('rf348b', 'M', 'fair', 1, up=36, smile=.8, brow='A8803E'); hair(C, 'curls', 'C89A54', side=8, top=30, nape=7); beach(b, '2E365E', 'D8802E', 'D8802E', '2E365E', 580); return b
def rf348c():
    b, h, C = who('rf348c', 'Wt', 'pale', 0, up=5, smile=-.3); hair(C, 'buzz', '5A4A44', top=1., side=1., nape=1.); earrings(C, r=4); beach(b, '7A1E34', 'B0A49E', 'B0A49E', '9A8E8A', 610, '7A1E34'); return b
def rf348d():
    b, h, C = who('rf348d', 'Mh', 'brown', 5, up=22, smile=.4, age=.5); hair(C, 'braid', '4A464A', low=20); band(C, .95, 'C8662E', 13, 7); beach(b, '24502E', 'C8763A', None, '24502E', 540); return b


def rf349a():
    b, h, C = who('rf349a', 'Wh', 'tan', 0, up=36, belly=False, smile=0., lipstick='9A4034'); hair(C, 'pixie', '4A2A22', top=34, side=10); earrings(C, r=6); t = tank(b, '6A6A34', 'vee', .5, tuck=True, trim='D8904E'); belt_over(b, t, 'E09A5E', 'E09A5E', 1065, 18); cord(b, t, 'E09A5E', 74, 220, 1065); wide_legs(b, '6A6A34', 80); shoes(b, 'loafer', 'C8964E', gloss=.5); return b
def rf349b():
    b, h, C = who('rf349b', 'Mh', 'brown', 0, up=30, smile=.7); hair(C, 'curls', '1E1816', side=7, top=22, nape=6); blazer(b, 'EADCC4', '34305E', None, open=50, button='6A4A34', square='D8902E', armband=armbands(b, (1.93,), 9, '34305E', None)); slacks(b, '34325A', belt=None, fit=1.2); shoes(b, 'low', '6A3626'); return b
def rf349c():
    b, h, C = who('rf349c', 'Wo', 'fair', 5, up=36, smile=.4, age=.5, brow='A89A6E', lipstick='A8433E'); hair(C, 'curls', 'D8CC9E', side=10, top=30, nape=8); earrings(C, SILVER_, 5); dress(b, '7E1A26', 330, 'scoop', 'short', .5, 80, shoe=60, gloss=.55); shoes(b, 'loafer', '6A1A22', gloss=.7); return b
def rf349d():
    b, h, C = who('rf349d', 'Mh', 'tan', 0, up=4, smile=.5); polo(b, '4E3026', tuck=False, hem=980, trim='7A88A8', ccol='7A88A8', pattern=CABLE('38201A')); slacks(b, '463430', belt=None, fit=1.2); shoes(b, 'low', '4A2620'); return b


def trail(b, legs, hem=520, belt=None, sock='C8623A'): p = shorts(b, legs, hem=hem, shoe=150, belt=belt, ease=(20, 24, 30, 34, 30)); p.cargo(); socks(b, sock, 230, 120); shoes(b, 'boot', '6A4A3A', '2A2628', 'C8763A', tall=170); return p
def rf350a():
    b, h, C = who('rf350a', 'Wo', 'dark', 5, up=36, smile=.4, age=.6, brow='4A4648'); hair(C, 'curls', '55525A', side=8, top=28, nape=7); earrings(C, r=5); t = shirt(b, 'E0C89A', 'short', tuck=False, hem=930); backpack(b, t, '3A4A34', (90, 50, 130), 1270); trail(b, '3A5038', 560); watch(b); return b
def rf350b():
    b, h, C = who('rf350b', 'M', 'fair', 0, up=34, smile=.6); hair(C, 'curls', '34241F', side=9, top=28, nape=8); t = shirt(b, '8E9E74', 'short', tuck=False, hem=930); straps(b, t, '4A2A3A', half=11, low=1150, clip=None); binoculars(b, t); trail(b, 'BC9A62', 500, sock='4A2448'); return b
def rf350c():
    b, h, C = who('rf350c', 'Wh', 'tan', 0, up=32, belly=False, smile=0.); hair(C, 'bun', '1E1816'); earrings(C, r=4); t = polo(b, '244A5E', tuck=True, sleeve='long', armband=lambda c, h_, a: lay(c, lin('E4DAC8'), 1.*(h_ > b.run[3]*.62))); backpack(b, t, 'B04E28', (100, 56, 150), 1265); trail(b, '9A7A50', 540, INK, 'B8B0AC'); return b
def rf350d():
    b, h, C = who('rf350d', 'Mh', 'brown', 5, up=24, smile=.7, age=1., brow='8A8684'); hair(C, 'braid', '6A5A52', 1.05, low=210); brimmed(C, 'D8B878', 'C8662E', 80, 50); t = shirt(b, '7E9668', 'short', pattern=yoke('3E4670', 1420)); t.pocket(98, 1345, (46, 48)); trail(b, '3E4470', 480, INK, 'D8702E'); return b


def rf351a():
    b, h, C = who('rf351a', 'Wt', 'pale', 0, up=34, smile=0.); hair(C, 'curls', '34201E', side=7, top=26, nape=6); tab(b); t = coat(b, '5E1E2C', 330, 0, None, 'lapel', fit=1.15, flare=44, button=None, pattern=dirt('B08A74', .12, .03)); poncho(b, '5E1E2C', 1270, .12, name='Capelet', over=t); belt_over(b, t, '4A2A20', GOLD, 1065); hip_bag(b, on(b, t), 165, 'A88A64', '6A4A34', '6A4A34', (44, 26, 56), 40); shoes(b, 'boot', INK, tall=260); return b
def rf351b():
    b, h, C = who('rf351b', 'M', 'dark', 5, up=28, smile=.4, age=.9, brow='5A565A'); hair(C, 'curls', '55525A', side=7, top=18, nape=6); suit(b, '4A4244', 'D8C8AC', 'B8862E', open=0, button='5A3E2E', shoe='5A3428', pattern=tweed('6A5E5C')); return b
def rf351c():
    b, h, C = who('rf351c', 'Wt', 'brown', 0, up=34, smile=.4); hair(C, 'wavy', '4A2C26', low=90); earrings(C, r=6); t = dress(b, '4E2E24', 190, 'crew', 'long', .8, 70, shoe=160, collar='stand'); t.buttons([1000, 900, 800, 700, 600, 500, 400, 300], GOLD, r=7); belt_over(b, t, '5A3826', GOLD, 1065); poncho(b, '5A88C0', 1170, .35, pattern=lambda c, P, b, e: (lay(c, lin('34385A'), 1.*(np.abs(e-52) < 26)), lay(c, lin('D8B890'), 1.*(np.abs(e-52-9*np.sin(P[0]*.09+P[1]*.05)) < 5))) and None, fringe='E0D0B0', over=t); shoes(b, 'boot', '5A3A2A', tall=240); return b
def rf351d():
    b, h, C = who('rf351d', 'M', 'dark', 0, up=26, smile=.4); hair(C, 'fade', '1E1614', top=14); inner(b, '8A2020', 'crew', hem=1010); tab(b); t = jacket(b, 'C8AA7C', open=44, under=None, hem=920, sleeve='short', zip=None, button='6A4A2E', pockets='chest', fit=1.1); camera(b, t, INK, 1130); slacks(b, '3E3C44', belt=None, fit=1.1); shoes(b, 'boot', '5A3E30'); return b


def theorist(b, under, col, legs, sleeve='rolled', **k): t = shirt(b, under, sleeve, tuck=False, hem=980); v = utility(b, col, 40, None); p = cargos(b, legs, **k); return t, v, p
def rf352a():
    b, h, C = who('rf352a', 'Wh', 'fair', 5, up=36, belly=False, smile=.1, age=.9, brow='5A565A'); hair(C, 'wavy', '5A5458', low=80); glasses(C, GOLD, 'round'); t, v, p = theorist(b, '5A2040', '6A6A4E', '46284A'); card(b, v, 6, 1250, ribbon='8A7A4A', col='C8D0D4'); shoes(b, 'boot', '6A3E2E'); return b
def rf352b():
    b, h, C = who('rf352b', 'M', 'fair', 1, up=34, smile=-.2, brow='7A3A22'); hair(C, 'bob', '9A4A2A', low=36); hoodie(b, '8AB89A', pocket=False, sleeve='rolled'); utility(b, '55203E', 46, None); cargos(b, '4A4E32'); watch(b); shoes(b, 'boot', '6A4030'); return b
def rf352c():
    b, h, C = who('rf352c', 'W', 'dark', 0, up=36, smile=.4); hair(C, 'curls', '26201F', side=10, top=28, nape=7); glasses(C, GOLD, 'round'); t, v, p = theorist(b, '3A3C62', 'C08A30', '6A6234'); tote(b, v, 'D8CCB8', 1, mark='6A6258'); shoes(b, 'boot', '7A4A30'); return b
def rf352d():
    b, h, C = who('rf352d', 'M', 'dark', 5, up=26, smile=-.2, age=.5, brow='8A8684'); hair(C, 'buzz', 'A8A4A4', 1.1); baseball(C, '3A5068', None); t, v, p = theorist(b, 'A8442E', '24405A', '3E3C44', cuffed=False, hem=66); shoes(b, 'boot', '6A3E2E'); return b


def rf353a():
    b, h, C = who('rf353a', 'Wh', 'fair', 1, up=36, belly=False, smile=0., brow='A8803E'); hair(C, 'curls', 'D8B45E', side=18, top=26, nape=12); earrings(C, r=5); tee(b, 'E0762E', tuck=False, hem=960); t = jacket(b, '4E5434', open=48, under=None, hem=960, zip=None, button=GOLD, pockets='chest', pattern=flowers(('E0702E', 'E8D0A0'), 128, 4, '8A8A4A')); buttons2(t, [1370], 88, 'F0ECE4', 14); jeans(b, '3E4052', hem=100); shoes(b, 'sneaker', 'B8B0AC', CREAM, stripe='6A6870'); return b
def rf353b():
    b, h, C = who('rf353b', 'M', 'pale', 5, up=26, smile=-.1, age=.8, brow='4A4648'); hair(C, 'bun', '6A676C', top=10, side=7); inner(b, '5A2A3E', 'crew'); t = jacket(b, '7A8460', open=44, under=None, hem=900, sleeve='rolled', zip=None, button='4A4E34', pockets=('hip', 'chest')); buttons2(t, [1370], 88, 'F0ECE4', 14); slacks(b, '3E3E46', belt=None); megaphone(b, b.trousers); shoes(b, 'boot', '6A4A34'); return b
def rf353c():
    b, h, C = who('rf353c', 'Wh', 'pale', 1, up=50, belly=True, smile=0., brow='6A2418'); hair(C, 'updo', '8A2A1E', side=12, top=34); tee(b, 'E4D8C4', tuck=False, hem=960); t = jacket(b, '34482E', open=56, under=None, hem=890, sleeve='rolled', zip=None, button='1E2A1A', pockets='chest', armband=armbands(b, (.7,), 14, 'EAE0D0', None)); buttons2(t, [1370], 92, 'F0ECE4', 14); jeans(b, '45454E', roll='A8A4AC', hem=170); shoes(b, 'sneaker', '8A9A84', CREAM, stripe='34482E'); return b
def rf353d():
    b, h, C = who('rf353d', 'Mt', 'brown', 0, up=34, smile=.2); hair(C, 'curls', '34221E', side=9, top=28, nape=8); hand = lambda c, P, b: (lambda x, z, f: lay(c, lin('D8A02E'), 1.*f*(np.minimum.reduce([np.hypot(x/38, (z+18)/38)-1]+[np.maximum(np.abs(x*np.cos(a)-(z+18)*np.sin(a))-7.5, np.abs((x*np.sin(a)+(z+18)*np.cos(a))-r)-26)/30 for a, r in ((-.5, 50), (-.17, 62), (.12, 62), (.42, 52), (1.1, 40))]) < 0)))(P[0], b.flat(P[2])-1270, P[1] > b.centre(P[2])); t = tee(b, '3E3668', hem=900, fit=1.1, pattern=hand); buttons2(t, [1385], 92, 'F0ECE4', 14); cargos(b, '55502E', cuffed=False, hem=66); shoes(b, 'boot', '4A3A34'); return b


def press(b, under, col, legs, z=1180, crew=True, strap=INK, **k):
    t = (tee if crew else shirt)(b, under, 'short' if crew else 'rolled', tuck=False, hem=980); v = utility(b, col, 24, None); camera(b, v, z=z, strap=strap); return v, cargos(b, legs, **k)
def rf354a():
    b, h, C = who('rf354a', 'Wt', 'fair', 0, up=32, smile=-.1); hair(C, 'twin', '26201F', low=220); v, p = press(b, '8AAE8A', '5A2442', '463E44', 1120); shoes(b, 'sneaker', '5A5A54', '2A2A30', stripe='8AC8A8'); return b
def rf354b():
    b, h, C = who('rf354b', 'Mt', 'fair', 0, up=28, smile=.4); hair(C, 'curls', '26201F', side=4, top=18, nape=4); v, p = press(b, '6A9AD8', '4A342C', '3E3C44', cuffed=False, hem=66); hip_bag(b, p, 158, INK, '6A9AD8', '6A9AD8', (24, 24, 40), 24); shoes(b, 'sneaker', '3A383E', CREAM, stripe=CREAM); return b
def rf354c():
    b, h, C = who('rf354c', 'W', 'tan', 0, up=28, smile=0.); hair(C, 'curls', '4A2E22', 1.05, side=14, top=6, nape=10); baseball(C, '3446A0', None); glasses(C, BLACK, 'square', '26242A'); v, p = press(b, '3A44A0', '9A948E', '4E4E5E'); hip_bag(b, p, -160, INK, INK, INK, (28, 22, 38), 14); watch(b); shoes(b, 'sneaker', '8A8890', CREAM, stripe='4A4A54'); return b
def rf354d():
    b, h, C = who('rf354d', 'M', 'dark', 5, up=28, smile=.6, age=.8, brow='5A565A'); hair(C, 'curls', '55525A', side=9, top=20, nape=8); v, p = press(b, '7A1E2E', '4E4C54', '3A383E', 1110, False, cuffed=False, hem=66); watch(b); shoes(b, 'boot', '5A3E30'); return b


# ---- mascot suits: a costume head over the performer's own, mitts and big soft feet
def costume(b, col, belly=None, seam=None, mitt=None, fit=1.7, dress_=None):
    patch = lambda c, P, b: (belly and lay(c, lin(belly), 1.*(P[1] > b.centre(P[2]))*(np.hypot(P[0]/92, (b.flat(P[2])-1180)/210) < 1))) and None
    t = tee(b, col, 'crew', 'long', fit, tuck=False, hem=960, pattern=patch); joggers(b, col, hem=90, ease=(30, 34, 36, 36, 26)); mitt and mitts(b, mitt); return t
def no_hands(b):
    """Takes away the wearer's own hands, which nobody sees inside the big ones."""
    import bpy, bmesh
    A = b.arm[5]; d = b.arm[6]-A; d = d/np.linalg.norm(d)
    for ob in [o for o in bpy.context.scene.collection.objects if o.name.startswith('Arms')]:
        bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if np.dot(np.array([abs(v.co.x), -v.co.y, v.co.z])*1000-A, d) > 12], context='VERTS')
        bm.to_mesh(ob.data) if len(bm.faces) > 20 else bpy.data.objects.remove(ob); bm.free()
def mitts(b, col, claw=False):
    A = b.arm[5]; H = b.arm[6]; d = (H-A)/np.linalg.norm(H-A); c = A+d*62; c0 = lin(col)
    def fn(P):
        M = (np.abs(P[0]), P[1], P[2])
        if claw: d1 = su(ell(M, c-[0, 0, 30], (46, 62, 92)), cap(M, A-d*20, A+d*20, 40), 20); return ss(d1, cap(M, c+[0, 10, -62], c+[0, 34, -140], 6, 30), 8)
        return su(su(cap(M, A-d*24, A+d*10, 44), ell(M, c, (40, 50, 66)), 16), ell(M, c+[-4, 46, 14], (20, 24, 34)), 12)
    X = c[0]+90; b.add('Costume hands', fn, (-X, c[1]-110, c[2]-150), (X, c[1]+120, A[2]+60), 2.8, lambda P, n: np.tile(c0, (len(P[0]), 1)), .2, 0., 'fore', 1600, 1.); no_hands(b)
def big_feet(b, col, toes=3, long=1.):
    X, F = b.F[0]+8, b.F[1]+18; c0 = lin(col)
    def fn(P): u, f, z = np.abs(P[0])-X, P[1]-F, P[2]; d = np.maximum(ell((u, f, z), (0, 20, 26), (84, 150*long, 72)), 2-z); return d+4*np.exp(-(((u+28) % 56)-28.)**2/30)*(f > 70*long) if toes else d
    b.add('Costume feet', fn, (-X-100, F-160, 0), (X+100, F+200*long, 112), 3., lambda P, n: np.tile(c0, (len(P[0]), 1)), .15, 0., 'shin', 1800, 1.)
def suit_head(b, col, paint, parts=(), r=(138, 128, 132), up=112, gloss=.1):
    """The big soft head: one round shape and whatever is joined to it, painted in millimetres from its middle."""
    import bpy
    G = 1.16; m, z = b.mid+6, b.chin+up*.72-20; c0 = lin(col); loc = lambda P: (P[0]/G, (P[1]-m)/G, (P[2]-z)/G)
    [bpy.data.objects.remove(o) for o in list(bpy.context.scene.collection.objects) if o.get('hang') in ('head', 'hair')]      # the wearer's own
    def fn(P):
        q = loc(P); d = ell(q, (0, 0, 0), r)
        for c, s, k in parts: d = su(d, ell((np.abs(q[0]), q[1], q[2]), c, s), k)
        return d*G
    def coat_(P, n): q = loc(P); c = np.tile(c0, (len(q[0]), 1)); paint(c, *q, n); return c
    b.add('Costume head', fn, (-290, m-250, z-220), (290, m+340, z+380), 3., coat_, gloss, 0., 'head', 6000, 1.); return m, z+20
def eyes_(c, x, f, z, at=(48, 26), r=(27, 36), look=(-4, 0), lid=None):
    u, v = np.abs(x)-at[0], z-at[1]; on = f > 30; lay(c, lin('2A2020'), 1.*on*(np.hypot(u/(r[0]+5), v/(r[1]+5)) < 1)); lay(c, lin('F6F2EC'), 1.*on*(np.hypot(u/r[0], v/r[1]) < 1)); lay(c, lin('1E1818'), 1.*on*(np.hypot((u-look[0])/(r[0]*.62), (v-look[1])/(r[1]*.66)) < 1)); lay(c, lin('F6F2EC'), 1.*on*(np.hypot(u-look[0]+5, v-look[1]-12) < 7))
def rf355a():
    b, h, C = who('rf355a', 'W', 'fair', 0, up=20); t = costume(b, 'A84E24', 'E8D0A0', mitt='B8622E')
    def face(c, x, f, z, n): lay(c, lin('EAD8B4'), 1.*(f > 20)*(np.hypot(x/92, (z+58)/54) < 1)); lay(c, lin('EAD8B4'), 1.*(f > 0)*(np.hypot((np.abs(x)-88)/24, (z-150)/60) < 1)); eyes_(c, x, f, z); lay(c, lin('2A1E1C'), 1.*(f > 120)*(np.hypot(x/19, (z+22)/13) < 1)); lay(c, lin('5A1E1E'), 1.*(f > 60)*(np.abs(z+66-.012*x*x) < 7)*(np.abs(x) < 36)); lay(c, lin('B8842E'), 1.*(z > 112)*(np.hypot(x, f) < 92)); lay(c, lin('8A5E1E'), .6*(z > 112)*(np.hypot(x, f) < 92)*((np.abs(np.sin((x+f)*.12)) < .25)+(np.abs(np.sin((x-f)*.12)) < .25) > 0))
    m, z = suit_head(b, 'B0562A', face, [((0, 104, -46), (62, 52, 42), 34), ((92, -4, 130), (30, 20, 74), 22), ((122, 6, -44), (52, 44, 38), 26), ((0, 0, 118), (92, 88, 42), 4), ((0, 0, 162), (9, 9, 26), 6)]); big_feet(b, 'A84E24')
    kerchief(b, t, '34406A'); u = np.linspace(0, 1, 30); b0 = b.centre(b.crotch+80)+b.ring(b.crotch+80)[1]; b.rope('Tail', [(spline(np.array([(0, b0+30, b.crotch+70), (0, b0-110, b.crotch+90), (0, b0-170, b.crotch+250), (0, b0-120, b.crotch+390), (0, b0-60, b.crotch+350)], float), 30), 26+62*np.sin(np.pi*u**.8)+4)], 'B0562A', .1, 0., 'hips', 1600, 1., sides=18); return b
def rf355b():
    b, h, C = who('rf355b', 'Mh', 'fair', 0, up=20); t = costume(b, '7E849C', 'E8DCC0', fit=1.9)
    def face(c, x, f, z, n): eyes_(c, x, f, z, (40, 34), (25, 34)); lay(c, lin('E8A02A'), 1.*(f > 108)*(np.abs(x) < 80)*(z < 14)*(z > -76)); lay(c, lin('A8302A'), 1.*(f > 108)*(np.hypot(x/40, (z+44)/13) < 1)); lay(c, lin('C8402E'), 1.*(z > 128)*(((z-128) % 44) < 20)); lay(c, lin('E0B040'), 1.*(z > 226))
    m, z = suit_head(b, 'EEE8DC', face, [((0, 128, -14), (54, 86, 24), 10), ((0, 118, -54), (40, 62, 18), 8), ((0, 0, 140), (66, 66, 24), 6), ((0, 0, 186), (42, 42, 60), 6), ((0, 0, 240), (24, 24, 28), 4)]); big_feet(b, 'E8A02A', 3, 1.1); kerchief(b, t, 'B8302E'); L = []
    for s in (1, -1):
        for i, q in enumerate(np.linspace(.35, 1., 8)): p = np.array([np.interp(q*b.run[5], b.run, b.arm[:, j]) for j in range(3)])*[s, 1, 1]; v = np.linspace(0, 1, 7); L.append((np.c_[p[0]+s*(24+26*v), p[1]-34-60*v, p[2]+20-(120+14*i)*v], 5+17*np.sin(np.pi*np.clip(v*.9+.08, 0, 1))))
    b.rope('Wing feathers', L, '4A4C5C', .15, 0., 'arms', 1400, 1., sides=8); mitts(b, '3A3C48'); return b
def rf355c():
    b, h, C = who('rf355c', 'Wh', 'fair', 0, up=20); t = costume(b, '8A1E38', 'B8B0B8', mitt='8A1E38', fit=1.9)
    def face(c, x, f, z, n): lay(c, lin('D88A94'), 1.*(f > 0)*(np.hypot((np.abs(x)-92)/20, (z-150)/44) < 1)); eyes_(c, x, f, z, (52, 14), (28, 40)); lay(c, lin('2A1016'), 1.*(f > 80)*(np.abs(z+44-.014*x*x) < 3+16*(np.abs(x) < 34)*(z < -44+.014*x*x))*(np.abs(x) < 46)); lay(c, lin('F4EEE6'), 1.*(f > 80)*(np.abs(np.abs(x)-24)+.5*np.abs(z+50) < 8)*(z < -40)); lay(c, lin('4A1020'), 1.*(f > 110)*(np.hypot(x/10, (z+16)/7) < 1))
    m, z = suit_head(b, '8A1E38', face, [((94, -4, 138), (34, 18, 74), 22), ((0, 88, -40), (56, 48, 34), 30)], (146, 130, 136)); big_feet(b, '8A1E38'); jacket(b, '34467A', open=70, under=None, collar='stand', hem=990, fit=2.1, inner=14, zip=None, button=CREAM, pockets='slit', armband=armbands(b, (1.75,), 9, CREAM, None), pattern=bands((1005,), 7, CREAM, None))
    b.rope('Stalk', [(spline(np.array([(0, m, z+128), (-6, m, z+168), (6, m, z+196)], float), 10), 7.)], '5A3A22', .3, 0., 'head', 80, 1.); b.add('Leaf', lambda P: ell(P, (52, m, z+206), (56, 22, 6), ry=-14), (-20, m-30, z+170), (120, m+30, z+240), 2., '5A7A34', .3, 0., 'head', 200, 1.); wings(b); no_hands(b); return b
def wings(b, col='A83A50'):
    z = b.real(1350); back = b.centre(z)+b.ring(z)[1]-26; L = [(spline(np.array([(s*60, back, z), (s*170, back-46, z+60), (s*250, back-64, z+10), (s*262, back-66, z-60)], float), 18), 9.) for s in (1, -1)]; b.rope('Wing bones', L, '6A1A2E', .3, 0., 'chest', 300, 1., sides=8)
    def fn(P): u, v = np.abs(P[0]), P[2]-z; e = np.maximum(np.maximum(60-u, u-255), np.maximum(v-60*np.sin(np.clip((u-60)/190, 0, 1)*2.2)-4, -70-.10*(u-60)+26*np.abs(np.sin((u-60)*.048))-v)); return si(np.abs(P[1]-back+.27*(u-60))-3.5, e, 3)
    b.add('Wing skin', fn, (-262, back-80, z-110), (262, back+20, z+76), 2.6, col, .3, 0., 'chest', 900, 1.)
def rf355d():
    b, h, C = who('rf355d', 'M', 'fair', 0, up=20); red = 'D03A2A'; t = costume(b, red, 'E8B070', fit=1.3)
    def face(c, x, f, z, n): eyes_(c, x, f, z, (46, 34), (27, 30), (-5, -4)); lay(c, lin('8A1E1A'), 1.*(f > 20)*(np.abs(z-74+.45*(np.abs(x)-46)*-1) < 7)*(np.abs(np.abs(x)-46) < 34)); lay(c, lin('4A1214'), 1.*(f > 60)*(np.hypot(x/58, (z+40)/30) < 1)*(z < -26)); lay(c, lin('E88A7A'), 1.*(f > 60)*(np.hypot(x/30, (z+62)/11) < 1))
    m, z = suit_head(b, red, face, [((112, -10, -50), (50, 46, 34), 24), ((0, 60, -62), (80, 62, 34), 26)], (118, 116, 112)); b.rope('Feelers', [(spline(np.array([(s*34, m+40, z+92), (s*52, m+60, z+170), (s*112, m+50, z+206), (s*150, m+30, z+176)], float), 20), np.linspace(9, 5, 20)) for s in (1, -1)], red, .3, 0., 'head', 400, 1., sides=8)
    mitts(b, red, True); shorts(b, '55203E', hem=560, shoe=0, legs=False, ease=(44, 48, 54, 60, 54), gloss=.5, pattern=sidestripe('E8DCC0', 9)); belt_over(b, t, '7AA88A', '7AA88A', 1045, 24); shoes(b, 'boot', '5A2448', '26202A', CREAM, tall=280)
    def shell(P): v = (b.real(1330)-P[2]); return si(ell((P[0], P[1]-b.centre(P[2])-b.ring(b.real(1150))[1]+20, P[2]-b.real(1130)), (0, 0, 0), (120, 62, 240))-7*np.abs(np.sin(v*.055)), -(b.real(1400)-P[2]), 4)
    b.add('Shell plates', shell, (-130, b.mid-300, b.real(880)), (130, b.mid+10, b.real(1390)), 3., red, .35, 0., 'chest', 1600, 1.); return b


def bracers(b, col, edge=GOLD, low=.35):
    """Stiff cuffs from the wrist to the middle of the forearm."""
    c0, c1 = lin(col), lin(edge); h0, h1 = b.run[3]+low*(b.run[5]-b.run[3]), b.run[5]-6
    b.add('Bracers', lambda P: (lambda q, h, a: si(np.abs(q-b.arm_r(np.clip(h, 60, None))-9-6*ramp(h, h1, h0))-4, np.maximum(h0-h, h-h1), 3))(*b.along(P, 6)), (-np.abs(b.arm[:, 0]).max()-70, b.mid-150, b.real(760)), (np.abs(b.arm[:, 0]).max()+70, b.mid+190, b.real(1200)), 2.4, lambda P, n: (lambda h, c: (lay(c, c1, 1.*((h < h0+9)+(h > h1-9) > 0)), c)[1])(b.along(P, 6)[1], np.tile(c0, (len(P[0]), 1))), .4, .2, 'fore', 900, 1.)
def pauldrons(b, col, edge=GOLD, n=3):
    """Overlapping plates over each shoulder."""
    c0, c1 = lin(col), lin(edge); S = np.array([b.S[0]+4, b.mid, b.real(1440)])
    for i in range(n): c = S+[14+15*i, 0, -22-34*i]; b.add('Shoulder plate %d' % i, lambda P, c=c: si(np.abs(ell((np.abs(P[0]), P[1], P[2]), c, (72-4*i, 92-3*i, 52)))-4, c[2]-16-P[2], 4), (-c[0]-90, c[1]-110, c[2]-30), (c[0]+90, c[1]+110, c[2]+66), 2.6, lambda P, n_, c=c: (lambda k: (lay(k, c1, 1.*(P[2] < c[2]-5)), k)[1])(np.tile(c0, (len(P[0]), 1))), .45, .25, 'arms' if i else 'chest', 700, 1.)
def rf356a():
    b, h, C = who('rf356a', 'Wh', 'tan', 0, up=30, belly=False, smile=.3); hair(C, 'bun', '1E1816'); band(C, .8, GOLD, 5, 6, gloss=.7); shirt(b, '5A3428', 'long', fit=.8); v = Top(b, 'Moth breastplate', '8A3426', hem=940, ease=1., inner=12, neck='crew', sleeve=None, tuck=False, gloss=.45, pattern=mix(bands((1330, 1150, 960), 5, GOLD, None), deco_())); v.make(arms=False); skirt(b, '5A3428', 520, 70, pattern=pleats(14, .5)); belt_over(b, v, '4A2A1E', GOLD, 1050); eye = lambda c, P, b: (lambda x, z: (lay(c, lin('8A2E22'), 1.*(np.hypot((x-52)/34, (z-1000)/52) < 1)), lay(c, lin('E8D0A0'), 1.*(np.hypot((x-52)/20, (z-1000)/32) < 1)), lay(c, lin('4A1E18'), 1.*(np.hypot((x-52)/9, (z-1000)/15) < 1))))(np.abs(P[0]), b.flat(P[2])) and None; k = cape(b, 'DCC094', 380, '8A2E22'); k.pattern = mix(k.pattern, eye); pauldrons(b, '8A3426'); bracers(b, '8A3426'); shoes(b, 'boot', '6A3626', tall=300); return b
def deco_(): return lambda c, P, b: lay(c, lin(GOLD), 1.*(np.abs(np.abs(P[0])-34-.12*(b.flat(P[2])-1150)) < 3)*(P[1] > b.centre(P[2])))
def rf356b():
    b, h, C = who('rf356b', 'M', 'brown', 5, up=34, smile=.3, age=.8, brow='6A6668'); hair(C, 'crop', '6A676C'); goggles(C, True, 'C89A4E', '8A5A2E', '4A2E20'); t = jacket(b, '34509A', open=0, under=None, collar='shirt', ccol='E0D4C4', hem=1000, zip=None, pattern=frogs(GOLD, (1300, 1220, 1140), 36), pockets='', armband=armbands(b, (1.75,), 24, 'E0D4C4', None)); p = cargos(b, '3E3C44', belt='5A3828', buckle=GOLD); harness(b, t, p, '6A4028', GOLD, False, thighs=False); shoes(b, 'boot', '5A3828', tall=280); return b
def rf356c():
    b, h, C = who('rf356c', 'W', 'brown', 0, up=20, smile=.2, lipstick='7A342E'); hair(C, 'bun', '1E1816', 1.05); witch_hat(C, '3A3868', 'D8A02E'); earrings(C, r=5); bolt = lambda c, P, b: (lambda u, z: lay(c, lin('E0B030'), 1.*(np.abs(u+np.where(z > 0, .5, .5)*z*.4-np.where(z > 0, 6, -6)) < 7)*(np.abs(z) < 34)))(((P[0]+50) % 100)-50, b.flat(P[2])-800) and None; s = bodice(b, '34325E', 'EADFC8', 'short', trim=GOLD); skirt(b, '3A3868', 470, 130, pattern=mix(bolt, bands((690, 560), 7, GOLD, None), pleats(26, .4))); poncho(b, '46508A', 1330, .1, pattern=lambda c, P, b, e: (lay(c, lin('7A94C8'), 1.*(np.abs(e-26-8*np.sin(np.arctan2(P[1], P[0])*14)) < 6)), lay(c, lin(GOLD), 1.*(e < 7))) and None, name='Storm cape', over=s); belt_over(b, s, 'D8A02E', 'D8A02E', 1065, 17); cord(b, s, 'D8A02E', 74, 220, 1065); stocking(b, '34303A'); shoes(b, 'boot', '5A3A2A', tall=260); return b
def rf356d():
    b, h, C = who('rf356d', 'Mh', 'fair', 1, up=30, smile=.5, brow='6A4026'); hair(C, 'crop', '7A4A2C'); t = hoodie(b, '55204A', pocket=False, hem=700, fit=1.2, lining='55204A', flare=30, pattern=mix(bands((712,), 6, '9AC8A8', None), lambda c, P, b: lay(c, lin('9AC8A8'), 1.*(np.abs(np.abs(P[0])-62) < 4)*(P[1] > b.centre(P[2]))))); belt_over(b, t, '5A3424', GOLD, 1065); pauldrons(b, '7A4A2E', '9AC8A8', 2); bracers(b, '6A3E28', '9AC8A8'); joggers(b, '463438', hem=200); shoes(b, 'boot', '6A4030', tall=300); return b
