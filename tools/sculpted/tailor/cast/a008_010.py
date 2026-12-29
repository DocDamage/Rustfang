"""Street cleaners, power lineworkers and water mains crews."""
from dress import *
GREY = 'C2C1C6'


def rf008a():
    b, h, C = who('rf008a', 'Ms', 'tan', 1, beard='tash', smile=.24,
                  k=1.085, up=31, brow='241713', eyes='dark', open=.72)
    hair(C, 'curls', '231A18', hat=1.1, nape=21, side=14, n=350)
    baseball(C, '75736E', '984234', high=15, lift=15)
    yellow, trim, glove = 'F0E62F', '31313B', '383434'
    def shoulder_tape(c, P, body):
        z = body.flat(P[2])
        centre = np.interp(z, (1165, 1490), (126, 139))
        edge = np.abs(body.flatx(np.abs(P[0])) - centre)
        for width, colour in ((24, trim), (21, GREY)):
            lay(c, lin(colour), ramp(edge, width+1, width-1)*(z > 1165))
    tape = armbands(b, (.455,), 17, GREY, None)
    def sleeve(c, h, angle):
        tape(c, h, angle)
        lay(c, lin(trim), ramp(h, b.reach('short')-22, b.reach('short')-19))
    top = polo(b, yellow, tuck=False, hem=905, trim=trim, glove=(glove, 26),
               pattern=mix(shoulder_tape, bands((1165, 1056), 26, GREY, None)),
               armband=sleeve)
    top.pocket(106, 1325, (33, 30), flap=False, both=False, col='BEB9A0')

    # Raised hook-and-loop tabs on the gloves, with worn pull strips.
    wrist = b.run[5]-10
    radius = float(b.arm_r(wrist))+6
    def strap(P):
        d, h, a = b.along(P)
        shell = si(np.abs(d-radius)-5, np.abs(h-wrist)-17, 3)
        tab = si(np.abs(d-radius-4)-4, np.maximum(np.abs(h-wrist)-11, np.abs(a)*.65-24), 2)
        return np.minimum(shell, tab)
    def edging(P, n):
        d, h, a = b.along(P)
        c = np.tile(lin(glove), (len(d), 1))
        lay(c, lin('655F58'), (np.abs(a)<28)*(d>radius+5)*ramp(np.abs(h-wrist), 7, 5))
        return c
    for side in (-1, 1):
        centre = b.arm[5]*[side, 1, 1]
        b.add('Cuff '+('L' if side>0 else 'R'), strap, centre-78, centre+78,
              1.65, edging, .32, 0., 'fore', 420, 1.3)

    p = shorts(b, '50503B', hem=535, shoe=142, fold=1.1)
    p.cargo(709, (78, 98))
    socks(b, 'EEECE7', 335, rings=('39394A', '39394A'), at=21)
    shoes(b, 'boot', '704A31', '372E29', 'B88955', toe='855A3A')
    # Follow the inward lean of his shins above the instep. Keep the laces
    # on the tongue and the sole fixed under his wide stance.
    import bpy
    for name in ('Shoes', 'Laces'):
        mesh = bpy.context.scene.objects[name].data
        xyz = np.empty(len(mesh.vertices)*3, 'f4')
        mesh.vertices.foreach_get('co', xyz)
        x, y, z = xyz.reshape(-1, 3).T
        lean = ramp(z, .075, .204)
        x -= np.sign(x)*.024*lean
        y += .008*lean
        mesh.vertices.foreach_set('co', xyz)
        mesh.update()
    return b

def rf008b():
    b, h, C = who('rf008b', 'W', 'olive', 2, smile=.9); hair(C, 'bun', '1E1614'); sun_visor(C, '7E3448'); shirt(b, '6A2E44', 'three', cuff='rib', tuck=False, hem=1000, glove=('8A8480', 16)); hivis(b); cargos(b, '4A4248', boots=.8, hem=100); shoes(b, 'sneaker', '7E5A62', 'C9C4C4', 'E0DCDA', stripe=None); return b
def rf008c():
    b, h, C = who('rf008c', 'Mh', 'fair', 4, beard='full', bcol='3A3234', smile=1., brow='2A2220'); hair(C, 'crop', '2A2220', 1.2); beanie(C, '46443E'); y = 'E0B820'
    coat(b, y, hem=770, open=0, under='3A3A3E', collar='hood', cuff='rib', button='8A7020', flare=22, gloss=.4, pattern=mix(bands((1245, 1000), 20, GREY, None), braces(GREY, 17, 96)), armband=armbands(b, (1.,), 20, GREY, None)); cargos(b, '46503C', hem='wellie', ease=(26, 26, 26, 26, 22)); shoes(b, 'wellie', '4E6A3E'); return b
def rf008d():
    b, h, C = who('rf008d', 'W', 'fair', 0, eyes='grey', brow='4A3450', smile=.5); hair(C, 'pixie', '5E4274', side=14, flare=18); band(C, .86, 'D8702A', 15, 27, name='Headband'); o = 'E06E26'
    polo(b, o, tuck=True, trim='3A3438', glove=('3A3830', 16), pattern=mix(bands((1190, 1110), 15, 'E2E03A', GREY), braces('E2E03A', 17, 86), braces(GREY, 9, 86)), armband=armbands(b, (.42,), 12, 'E2E03A', GREY)); cargos(b, '4A4248', belt='2A282D'); shoes(b, 'boot', '3A3434', '2A2628', 'D0A02E'); return b


def rf009a():
    b, h, C = who('rf009a', 'W', 'brown', 2, up=30, smile=.2); g = hair(C, 'back', '16110F', 1.05, line='woman'); braid(g, C.at(np.array(1.8), np.array(3.1), 12), [(0, 0, 0), (0, -34, -50), (4, -50, -140), (6, -50, -250), (8, -46, -350)], 28, 10); hardhat(C, 'E9E6E0'); earrings(C); navy = '3E4470'
    t, p = coverall(b, navy, sleeve='long', zip=None, glove=('D8B024', 40), armband=armbands(b, (.75,), 17, GREY, None), legs=bands((262,), 17, GREY, None)); harness(b, t, p); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf009b():
    b, h, C = who('rf009b', 'Mt', 'dark', 6, up=30, beard='full', bcol='8E8A88', brow='4A4442', smile=.1); hair(C, 'buzz', '8A8684', 1.05); hardhat(C, 'E0A828'); navy = '36447C'
    t, p = coverall(b, navy, sleeve='long', collar='hood', zip=None, glove=('D8B024', 34), pattern=bands((1240,), 20, GREY, None), legs=bands((262,), 20, GREY, None), armband=armbands(b, (.78,), 20, GREY, None)); harness(b, t, p); radio(b, t, 118, 1400, cord=False); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf009c():
    b, h, C = who('rf009c', 'Wo', 'fair', 5, up=30, brow='7A7472', age=.55, smile=.9); hair(C, 'pixie', '8E8C90', 1.05); hardhat(C, '3E74B4', 'D8D6DA')
    t = jacket(b, 'B0803E', open=0, under='C9C0B0', hem=990, zip=None, pockets='chest', button='6A4A20', glove=('D8B024', 34), armband=armbands(b, (.78,), 19, GREY, None)); p = cargos(b, '3E4468', pattern=bands((262,), 18, GREY, None)); harness(b, t, p, '3A3438'); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf009d():
    b, h, C = who('rf009d', 'Ms', 'fair', 1, up=30, eyes='green', brow='A04E22', smile=.9, freckles=50); hair(C, 'curls', 'B4552A', 1.05, side=18, top=12, nape=14); hardhat(C, '3E74B4'); o = 'DC6A2A'
    t, p = coverall(b, o, under='34343E', glove=('D8B024', 34), armband=armbands(b, (.78,), 18, GREY, None), legs=mix(bands((262,), 18, GREY, None), knees())); harness(b, t, p, '3A3438'); shoes(b, 'boot', '6E4A30', '3A302C', 'C99A3A'); return b


def rf010a():
    b, h, C = who('rf010a', 'Mh', 'tan', 4, up=30, beard='walrus', bcol='1A1412', smile=.2, wide=1.05); hair(C, 'short curls', '1A1412', 1.05); hardhat(C, '3E74B4'); t = shirt(b, '90A4D8', 'rolled', glove=('E0682A', 40)); waders(b, t, '3A383E', '26262A'); return b
def rf010b():
    b, h, C = who('rf010b', 'Wt', 'tan', 0, up=30, smile=.3); g = hair(C, 'down' if 0 else 'back', '2E1E1A', 1.05, line='woman'); braid(g, C.at(np.array(1.8), np.array(2.5), 10), [(0, 0, 0), (22, 4, -50), (44, 50, -110), (56, 84, -180), (56, 100, -290)], 27, 9); hardhat(C, 'E9E6E0'); t = tee(b, '3E7C7C', sleeve='rolled', cuff='roll', tuck=True, fit=.9); waders(b, t, '3E3E50', '26262A'); return b
def rf010c():
    b, h, C = who('rf010c', 'Ms', 'dark', 2, up=30, beard='goatee', smile=.3); hair(C, 'fade', '120E0D', 1.05, side=8, nape=7); hardhat(C, 'E0A828'); t = shirt(b, '9E4A40', 'rolled', glove=('E0682A', 40), pattern=checks('34303A', 56, .55)); waders(b, t, '565440', '2A2A2E'); return b
def rf010d():
    b, h, C = who('rf010d', 'Wt', 'brown', 4, up=30, smile=.7); hair(C, 'curls', '1C1311', 1.05, side=20, nape=18, top=12); hardhat(C, 'E0A828'); earrings(C, r=14); t = shirt(b, 'D8702A', 'rolled', glove=('4E74B8', 40), pattern=checks('3A2A2E', 48, .55)); waders(b, t, '34504A', '26262A', pocket=True); return b
