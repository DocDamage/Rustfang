"""Bramble, beekeeper of Honey Run."""
from night import *

SHEET, GROUND = '14_Drivers.png', 956
PAGE = dict(cols=[(72, 233, 392, 32), (815, 920, 1030, 38), (1136, 1298, 1452, 32)], feet=487)
FUR, DENIM, STRAW, MUZZLE, LEATHER = rgb(0x6e4431), rgb(0xb67f2e), rgb(0xcfa152), rgb(0xc4a582), 0x4a3026

def build(sheet):
    f = Person(sheet, 'bramble', .00214); f.axis_of_head(363, 1510, 0, -32); fur = pelt(f, FUR, 0x2c1812, 8., light=0x94644a)
    trunk = [(226, 290, 436, 880, 1072), (256, 246, 482, 868, 1094), (300, 212, 514, 850, 1114), (350, 202, 524, 812, 1126), (400, 198, 528, 764, 1132), (450, 188, 538, 738, 1132), (500, 180, 546, 728, 1134), (550, 176, 550, 735, 1130), (600, 172, 554, 752, 1124), (650, 176, 550, 768, 1100), (708, 226, 500, 806, 1064)]
    f.pose(trunk, arm=[('top', 200, 262, 30), ('shoulder', 178, 300, 46), (150, 360, 48), ('elbow', 122, 430, 50), (106, 500, 52), (98, 570, 48), ('wrist', 98, 620, 36)], others={'left': [(526, 262, 30), (548, 300, 46), (576, 360, 48), (606, 430, 50), (620, 500, 52), (626, 570, 48), (626, 620, 36)]}, arm_side=[(1000, 262, 46), (1000, 300, 62), (1000, 360, 72), (992, 425, 82), (960, 500, 72), (934, 570, 56), (922, 620, 44)],
           leg=[('hip', 262, 650, 86), (244, 720, 84), ('knee', 236, 775, 82), (236, 830, 76), (238, 866, 76), (236, 898, 66), ('ankle', 222, 916, 66), (212, 935, 80), (210, 955, 86)], leg_others={'left': [(466, 650, 86), (470, 720, 84), (466, 775, 82), (462, 830, 80), (460, 866, 82), (462, 898, 70), (474, 916, 70), (484, 935, 84), (486, 955, 90)]},
           leg_side=[(650, 758, 1108), (720, 790, 1062), (775, 815, 1058), (830, 848, 1060), (866, 866, 1050), (898, 866, 1046), (916, 808, 1038), (935, 798, 1036), (955, 796, 1036)],
           neck=244, chin=252, crown=104, head_col=950, face_col=960, shoulder_col=996, waist=510, hip=620, arm_x=212, leg_x=112, chest=360)
    def checks(t, art):
        """The shirt behind his arm was never drawn: there the checks above it go on as their own mirror image."""
        x, y = np.moveaxis(t.get('side'), -1, 0); a = np.abs(np.degrees((t.get('angle')+np.pi) % (2*np.pi)-np.pi)); hidden = ink.shape(x, y, [(862, 374), (1084, 374), (1084, 478), (915, 478)], 1.)*ink.cover(np.abs(a-90)-42, 4)
        return ink.over(art, f.tone(f.sheet.sample(x, 748-y, art=f.sheet.cloth())), hidden).astype('f')
    w = f.trunk_weights(); art = f.art(side='lit', heal=f.sleeves(8, 420, 6)+side_arm(f, 8, DENIM, 260)+[('front', [(436, 500), (566, 530), (566, 714), (436, 714)], DENIM), ('side', [(780, 500), (890, 468), (1075, 468), (1075, 524), (998, 530), (998, 712), (790, 700)], DENIM)], over=checks); f.torso(art); f.neck(76, 880, 1050, FUR, top=214, paint=fur); f.arms(turn=54, joint=rgb(0x6f6c8a)); f.legs(paint=f.art(turn=60, heal=[('front', [(436, 520), (620, 520), (620, 750), (556, 762), (530, 714), (440, 714)], DENIM), ('back', [(1240, 640), (1345, 640), (1352, 772), (1240, 772)], DENIM), ('back', [(1664, 640), (1770, 640), (1770, 772), (1660, 772)], DENIM), ('side', [(780, 520), (1004, 520), (1000, 722), (790, 712)], DENIM)])); f.hands(2.0, FUR, wide=.96, paint=fur, claw=(24, 0x3a2a24))
    for q in (-1, 1):
        j = (q+1)//2; f.cuff('arm', q, 396, 452, 7, 5, 'rolled sleeve', density=1.2, paint=f.cloth(0xcfc0a8, .68, 9)); f.cuff('leg', q, 850, 904, 7, 3, 'turn-up', density=1.2)
        claws(f, f'toe claw {q}', [(q*(f.leg_x+u), 940, z) for u, z in ((-52, 814), (-18, 798), (18, 798), (52, 814))], 24, 6, f'foot{j}', 0x3a2a24, curl=(0, -.5, .3), out=(0, .1, 1))
        f.patch(f'shirt collar {q}', 'front', [((x if q < 0 else 726-x), y) for x, y in ((266, 228), (300, 250), (278, 262), (258, 284), (252, 252))], f.body, 6, 3, bones='chest', density=1.3)
        f.rod(f'brace {q}', f.lie(f.body, 'front', [(363+q*108, 236), (363+q*102, 270), (363+q*96, 314), (363+q*94, 344)], 6), [15]*4, w, f.cloth(DENIM*1.04, .62, 9), flat=.25, n=16); box(f, f'brace buckle {q}', (q*94, 330, f.lie(f.body, 'front', [(363+q*94, 330)], 10)[0][2]), (17, 13, 5), w, f.metal(LEATHER, 1.5)); button(f, f'bib stud {q}', 'front', 363+q*92, 350, 7, f.body, w, 0x8a6a3a, 8)
    f.patch('bib', 'front', [(272, 334), (454, 334), (462, 360), (488, 420), (516, 470), (530, 502), (196, 502), (212, 470), (238, 420), (264, 360)], f.body, 5, 3, bones=w, density=1.4, n=44); f.patch('bib pocket', 'front', [(286, 358), (440, 356), (442, 384), (462, 470), (400, 474), (380, 398), (288, 394)], f.body, 10, 2, bones=w, density=1.4, n=26); f.patch('bib patch', 'front', [(258, 406), (340, 402), (342, 472), (256, 476)], f.body, 9, 1.5, bones=w, density=1.4, n=18)
    f.drape('belt', f.body, {'front': [(176, 508), (270, 532), (362, 540), (450, 524), (552, 496)], 'back': [(1330, 500), (1420, 478), (1514, 468), (1610, 474), (1700, 494)]}, {'front': [(176, 540), (270, 562), (362, 568), (450, 552), (552, 526)], 'back': [(1330, 530), (1420, 506), (1514, 496), (1610, 502), (1700, 522)]}, 'hips', out=7, thick=7, lining=0x33241a, seg=56, step=7, paint=f.cloth(LEATHER, .55, 9)); z = f.lie(f.body, 'front', [(392, 548)], 14)[0][2]; box(f, 'buckle', (28, 548, z), (23, 21, 6), 'hips', f.metal(0x8a7050, 1.5)); box(f, 'buckle hole', (28, 548, z-5), (13, 12, 4), 'hips', f.flat(0x2e2018))
    for q, v in ((-1, 540), (1, 526)): z = f.lie(f.body, 'front', [(363+q*124, v)], 10)[0][2]; box(f, f'belt loop {q}', (q*124, v, z), (10, 26, 8), 'hips', f.cloth(DENIM, .6, 7))
    honey_pot(f, (156, 602, 792), 47); head(f, fur); return f

def honey_pot(f, c, r):
    """A clay honey pot hung from the belt, boiling over a little."""
    x, y, z = c; clay, honey = hexed(0xcdb794), hexed(0xc87a1e)
    def paint(t):
        d = (t.P-f.at(*c))/f.k; a = np.arctan2(d[..., 0]*.9+d[..., 2]*.3, d[..., 2]); run = 14+11*np.sin(a*5+.7)+6*np.sin(a*9); k = ink.over(f.cloth(clay, .72, 8)(t), honey, ink.cover(-(d[..., 1]-r*.95+run), .8)); k = ink.over(k, INK, ink.cover(np.abs(d[..., 1]-r*.95+run)-1.1, .5))
        for i, j in ((0, 0), (.55, .32), (-.55, .32), (0, .64), (.55, -.32), (0, -.64)): q = np.hypot(d[..., 0]-i*r*.44, d[..., 1]+r*.28-j*r*.44); k = ink.over(ink.over(k, INK, ink.cover(q-r*.15, .5)*(d[..., 2] > 0)), hexed(0xd99a2c), ink.cover(q-r*.115, .5)*(d[..., 2] > 0))
        return k
    f.drum('honey pot', (x, y-r*1.2, z), (x, y+r*1.28, z), [(0, r*.72), (.06, r*.84), (.14, r*.8), (.17, r*.66), (.26, r*.72), (.42, r*.95), (.6, r), (.8, r*.86), (.95, r*.62), (1, r*.56)], 'hips', paint, seg=26, up=(0, 0, 1), density=1.6); f.drum('honey top', (x, y-r*1.18, z), (x, y-r*1.24, z), [(0, r*.66), (1, r*.6)], 'hips', f.flat(honey), seg=20, up=(0, 0, 1)); drips(f, 'pot honey', [(x+r*.2, y-r*1.14, z-r*.84, r*.9), (x-r*.3, y-r*1.14, z-r*.8, r*.55)], 'hips', 0xd88a22, half=6)
    f.rod('pot cord', [(x-r*.5, y-r*1.6, z+10), (x-r*.2, y-r*1.3, z-4), (x, y-r*.98, z-r*.74)], [5, 5, 4], 'hips', f.cloth(LEATHER), n=9); f.add(torus('pot tie', f.at(x, y-r*.8, z), (0, 1, 0), r*.7*f.k, 4*f.k, 24, 6, bones='hips', paint=f.cloth(LEATHER)))

def straws(f, name, prof_rows, n, long, bones, color=STRAW, seed=1):
    """A frayed straw brim: loose ends round the edge of (row, left, right, front, back, power, pitch, roll)."""
    r = np.random.default_rng(seed); y, l, rr, a0, b0, p, pitch, roll_ = prof_rows
    for i in range(n):
        a = 2*np.pi*(i+r.uniform(-.3, .3))/n; s, c = np.sin(a), np.cos(a); x, z = (l+rr)/2-f.face_axis+s*(rr-l)/2, (a0+b0)/2-c*(b0-a0)/2; Y = y+pitch*c+roll_*s; L = long*r.uniform(.5, 1.3); t = r.uniform(-.35, .35); f.lock([(x*.93, Y-1, (a0+b0)/2+(z-(a0+b0)/2)*.93), (x+(s+t*c)*L*.4, Y+L*.1, z-(c-t*s)*L*.4), (x+(s+t*c)*L, Y+L*r.uniform(.1, .6), z-(c-t*s)*L)], [4, 3.4, .5], f.cloth(np.clip(color*r.uniform(.78, 1.12), 0, 1), .6, 6), bones, n=6, seg=5, name=f'{name} {i}')

def head(f, fur):
    H = [(104, 36, 906, 1022), (122, 62, 876, 1048), (142, 76, 860, 1062), (164, 84, 852, 1066), (186, 87, 850, 1066), (206, 84, 854, 1060), (226, 74, 864, 1044), (242, 56, 882, 1020), (256, 30, 906, 990)]
    f.head(H, FUR, eyes=[(332, 127, 15, 6), (394, 127, 15, 6)], turn=58, density=2.4, area=ALL, side_area=ALL, heal=[('front', [(334, 124), (392, 124), (412, 168), (404, 196), (322, 196), (314, 168)])])
    snout(f, 'muzzle', [(0, 190, 880), (0, 187, 852), (0, 183, 830), (0, 181, 814), (0, 180, 806)], [46, 39, 30, 19, 10], MUZZLE, flat=.8, n=22, density=1.7); f.rod('lower jaw', [(0, 222, 886), (0, 216, 856), (0, 208, 832), (0, 204, 820)], [42, 33, 21, 8], 'jaw', f.profiled(MUZZLE*.96, .5), section='face', seg=16, n=16, flat=.6, up=(0, 1, .2)); f.rod('mouth inside', [(0, 210, 868), (0, 205, 842), (0, 201, 822)], [32, 24, 12], 'jaw', f.flat(0x5a2420), section='face', seg=10, n=8, flat=.3, up=(0, 1, .2)); f.rod('smile', [(46, 198, 868), (30, 206, 838), (14, 201, 816), (0, 198, 810), (-14, 201, 816), (-30, 206, 838), (-46, 198, 868)], [2.]*7, 'face', f.flat(0x2a1612), section='face', seg=5, n=26)
    f.blob('nose', (0, 175, 804), (18, 13, 12), 'face', lambda t: ink.over(np.broadcast_to(rgb(0x2a1e1c), t.P.shape), rgb(0x9a8a80), ink.cover(np.hypot(t.P[..., 0]/f.k+5, (t.P[..., 1]-f.Y(169))/f.k)-3.6, .5)), 'face', n=9, seg=16, density=1.6); f.rod('nose line', [(0, 186, 801), (0, 194, 806), (0, 199, 810)], [1.8]*3, 'face', f.flat(0x2a1612), section='face', seg=5, n=6)
    beard = lambda seed: pelt(f, np.clip(MUZZLE*(1+.1*np.sin(seed*2.1)), 0, 1), 0x5a4030, 6.); f.fur('beard', [(x, 226-abs(x)*.12, 846+abs(x)*.8) for x in np.linspace(-44, 44, 9)], (.35, 1), 46, 12, 15, 'jaw', beard, section='face', rows=2, droop=.3); tuft = lambda seed: pelt(f, np.clip(FUR*(1+.12*np.sin(seed*2.1)), 0, 1), 0x2c1812, 7., light=0x94644a); f.fur('cheeks', [(84*np.sin(a), 210, 966-92*np.cos(a)) for a in np.linspace(.8, 2*np.pi-.8, 21)], (.7, .8), 60, 15, 26, 'face', tuft, section='face', rows=2, droop=.35)
    for q in (-1, 1): f.blob(f'ear {q}', (q*76, 122, 966), (22, 25, 13), 'face', fur, 'face', n=10, seg=16, density=1.3); f.blob(f'ear cup {q}', (q*76, 125, 956), (13, 15, 7), 'face', f.cloth(0x3a241c, .6, 6), 'face', n=8, seg=12)
    # Straw hat pushed back, goggles on the band
    P = (2.1, -44, 0); weave = f.art(turn=60, heal=[('front', [(296, 60), (432, 60), (432, 108), (296, 108)], STRAW), ('side', [(890, 70), (950, 80), (940, 116), (890, 110)], STRAW)]); brim = (150, 192, 534, 838, 1142, 2.1, -48, 0)
    f.stack('hat crown', [(88, 326, 400, 962, 1026, 2.1, -10, 0), (92, 308, 418, 944, 1042, 2.1, -14, 0), (104, 298, 428, 930, 1052, 2.1, -20, 0), (124, 294, 432, 916, 1056, 2.1, -26, 0), (138, 292, 434, 906, 1060, 2.1, -28, 0)], 'face', weave, seg=40, density=1.5, crease=50); f.stack('hat brim', [(134, 294, 432, 908, 1058, 2.1, -28, 0), (140, 262, 464, 888, 1086, 2.1, -36, 0), (146, 222, 504, 860, 1116, 2.1, -44, 0), brim, (154, 200, 526, 846, 1134, 2.1, -48, 0), (150, 262, 464, 890, 1084, 2.1, -38, 0), (146, 300, 426, 914, 1052, 2.1, -30, 0)], 'face', f.under(weave, 0x6e4c22), seg=48, density=1.5, crease=60)
    straws(f, 'straw', brim, 64, 20, 'face'); f.rod('hat band', [(0+72*np.sin(a), 126-27*np.cos(a), 984-74*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 25)], [9]*25, 'face', f.cloth(LEATHER, .55, 8), section='face', flat=.35, up=(0, 1, 0), n=52, seg=8)
    for q in (-1, 1): a, b = (q*31, 94, 926), (q*33, 86, 900); f.drum(f'goggle {q}', a, b, [(0, 19), (.3, 24), (.85, 24), (1, 19)], 'face', f.metal(0x8a5a30, 1.45), 'face', seg=22); f.drum(f'goggle glass {q}', b, tuple(np.array(b)*1.0+np.array([0, -1, -3])), [(-.4, 17), (1, 14)], 'face', f.crystal(0xe09a2c, 1.25, .7), 'face', seg=18)
    f.rod('goggle bridge', [(-14, 90, 912), (0, 86, 908), (14, 90, 912)], [5, 4, 5], 'face', f.metal(0x8a5a30), section='face', n=8, seg=7)
