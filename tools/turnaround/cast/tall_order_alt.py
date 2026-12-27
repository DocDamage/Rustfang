"""The Rigging Witch: Olive Oyl strung up again with rope, blocks and hooks."""
from night import *

SHEET, GROUND = '04_Drivers.png', 1056
PAGE = dict(cols=[(70, 253, 402, 504), (822, 910, 1046, 514), (1122, 1280, 1446, 508)], feet=996)
HAIR, RED, SKIRT, GOLDEN, WOOD, ROPE = rgb(0x2b2627), rgb(0x9c3a34), rgb(0x463b3d), rgb(0xb98a2e), 0xa87a3c, 0xb8935a

def build(sheet):
    f = Person(sheet, 'tall-order', .00214); f.axis_of_head(408, 1547, 0, -23); skin = rgb(0xdcc4b0)
    trunk = [(202, 388, 424, 936, 968), (218, 372, 442, 916, 978), (246, 370, 444, 900, 978), (276, 378, 438, 900, 966), (300, 384, 432, 908, 956), (325, 384, 432, 908, 958), (360, 370, 446, 906, 986), (420, 350, 468, 910, 1012), (478, 356, 460, 920, 1008)]
    f.pose(trunk, arm=[('top', 346, 216, 20), ('shoulder', 322, 246, 36), (270, 330, 18), ('elbow', 218, 412, 30), (176, 530, 18), ('wrist', 135, 644, 34)],
           leg=[('hip', 356, 470, 22), (350, 550, 20), ('knee', 343, 640, 21), (335, 720, 18), (328, 792, 20), (325, 814, 40), (322, 870, 44), ('ankle', 318, 912, 46), (290, 960, 74), (282, 1052, 85)],
           leg_others={'left': [(440, 470, 22), (440, 550, 20), (446, 640, 21), (455, 720, 18), (460, 792, 20), (463, 814, 40), (466, 870, 44), (470, 912, 46), (492, 960, 78), (497, 1052, 88)], 'back right': [(1600, 470, 22), (1606, 550, 20), (1612, 640, 21), (1618, 720, 18), (1624, 792, 20), (1628, 814, 42), (1626, 870, 42), (1630, 912, 44), (1648, 960, 70), (1650, 1052, 76)], 'back left': [(1508, 470, 22), (1502, 550, 20), (1496, 640, 21), (1488, 720, 18), (1480, 792, 20), (1476, 814, 42), (1474, 870, 42), (1470, 912, 44), (1452, 960, 70), (1450, 1052, 74)]},
           leg_side=[(470, 948, 1002), (550, 950, 1000), (640, 948, 1004), (720, 954, 1002), (792, 948, 1008), (814, 932, 1028), (870, 936, 1026), (912, 916, 1030), (960, 826, 1040), (1052, 810, 1048)],
           neck=202, chin=178, crown=101, head_col=940, face_col=946, shoulder_col=956, waist=318, hip=420, arm_x=86, leg_x=70, chest=250)
    w = f.trunk_weights(); f.torso(f.art(side='lit', heal=f.sleeves(0, 60, 3, RED)+[('side', [(895, 262), (1000, 262), (1000, 480), (895, 480)], SKIRT)])); f.neck(12, 932, 958, skin, top=150); bare = [(v, [(a, 440), (b, 440), (b, 700), (a, 700)], 0x9a7038) for v, a, b in (('front', 190, 600), ('back', 1370, 1740), ('side', 900, 1200))]; f.legs(paint=f.art(turn=56)); f.hands(1.5, skin, sides=())
    S, E, W = f.rows_['shoulder'], f.rows_['elbow'], f.rows_['wrist']; X, z = f.arm_x, f.shoulder_col; iron = f.metal(0x7a5444, 1.5)
    for q in (-1, 1):
        j = (q+1)//2; a, h, b = f'arm{j}', f'hand{j}', f'wrist{j}'
        f.blob(f'puff {q}', (q*(X-4), 244, z), (46, 42, 52), lambda P, g, j=j: {f'clavicle{j}': np.full(P.shape[:2], .45), f'arm{j}': np.full(P.shape[:2], .55)}, lambda t, q=q: f.tone(f.sheet.sample(np.where(t.N[..., 2] > -.2, 408-86-t.P[..., 0]/f.k*q*-1-X*-1 if q < 0 else 408+86+t.P[..., 0]/f.k-X, 1548-(86 if q > 0 else -86)-(t.P[..., 0]/f.k-q*X)), f.ground-t.P[..., 1]/f.k)), n=15, seg=24, power=2.2, density=1.3)
        for i in range(2):
            s = (i-.5)*2; twist = lambda y0, y1, r0, bones: rope(f, f'cord {q} {i} {y0:.0f}', [(q*X+s*(r0+5*np.sin(np.pi*t))*np.cos(t*5), y0+(y1-y0)*t, z+s*(r0+5*np.sin(np.pi*t))*np.sin(t*5)) for t in np.linspace(0, 1, 9)], 7.5, bones, ROPE, 24, n=30)
            twist(S+24, E-20, 7, a); twist(E+22, W-26, 7, h); twist(W+30, W+62, 6, b)
        pulley(f, f'elbow block {q}', (q*X, E, z), 31, 15, f'elbow{j}'); pulley(f, f'wrist block {q}', (q*X, W, z), 38, 17, b)
        for y, bone in ((E+34, h), (W+44, b)): f.add(torus(f'lashing {q} {y:.0f}', f.at(q*X, y, z), (.1, 1, 0), 11*f.k, 5*f.k, 18, 7, bones=bone, paint=f.ringed(ROPE, .55, 9)))
        f.links(f'shackle {q}', [(q*X, W+58, z), (q*X, W+80, z), (q*X, W+106, z)], 13, b, 0x7a5444, .32)
        f.blob(f'hook eye {q}', (q*X, W+114, z), (13, 14, 11), b, iron)
        f.rod(f'hook {q}', [(q*X, W+112, z), (q*(X+34), W+122, z-6), (q*(X+56), W+158, z-10), (q*(X+48), W+204, z-12), (q*(X+16), W+240, z-12)], [10, 13, 14, 9, .5], b, iron, seg=10, n=26, flat=.7); f.rod(f'hook thumb {q}', [(q*X, W+112, z), (q*(X-32), W+118, z-6), (q*(X-50), W+146, z-10), (q*(X-40), W+186, z-12), (q*(X-16), W+206, z-12)], [10, 12, 12, 8, .5], b, iron, seg=10, n=24, flat=.7)
        for y in (640, 684, 790): f.cuff('leg', q, y-9, y+9, 6, 0, 'iron band', paint=f.metal(0x7a5a44, 1.4))
        f.cuff('leg', q, 806, 836, 6, 4, 'boot top'); f.cuff('leg', q, 1020, 1052, 3, 2, 'sole'); shoe_lace(f, 'lace', q, 846, 930, 6, f'shin{j}', w=20)
        rope(f, f'shoulder rope {q}', [(q*24, 212, 1004), (q*44, 206, 984), (q*46, 200, 950), (q*46, 220, 906), (q*50, 270, 892), (q*44, 330, 896), (q*30, 372, 896)], 5.5, w, ROPE, 34)
        rope(f, f'loose end {q}', [(q*52, 232, 902), (q*70, 282, 898), (q*72, 330, 902), (q*78, 356, 900)], 3.5, w, ROPE, 16)
    tail = chain(f, ['skirt0', 'skirt1', 'skirt2'], 'hips', [(0, 400, 990), (0, 500, 1050), (0, 600, 1096), (0, 720, 1130)], 'cloth', 1, .9); wv = f.skirt_weights(400, 700, .6, tail); art = f.art(turn=54, heal=[('side', [(895, 330), (975, 330), (965, 480), (895, 480)], SKIRT)])
    f.drape('underskirt', [(326, 386, 430, 908, 958), (400, 340, 476, 912, 1010), (500, 306, 520, 922, 1070), (600, 290, 540, 926, 1106), (720, 284, 548, 930, 1140)], 330, ragged(-180, 180, 45, 600, 706, 5), wv, lining=0x211a1e, thick=3, seg=84, step=12, paint=f.cloth(SKIRT*.8, .5, 9), density=.9)
    f.drape('skirt', [(322, 384, 432, 906, 960), (360, 352, 466, 904, 990), (420, 312, 510, 908, 1040), (500, 280, 534, 916, 1092), (600, 262, 556, 922, 1130)], 326, [(d, 508+34*np.sin(d*.05+.4)+np.clip(abs(d)-60, 0, 120)*.42) for d in range(-180, 181, 6)], wv, lining=GOLDEN*.55, trim=GOLDEN*.8, thick=4, seg=84, step=9, paint=art, density=1.3)
    fringe(f, 'streamer', around(136, 452, 906, 1080, 21), 190, 15, 17, wv, f.folds(SKIRT, .5, 2.), 11, .2, .3, sway=.3); fringe(f, 'streamer short', around(150, 510, 912, 1110, 21), 120, 14, 12, wv, f.folds(SKIRT*.85, .5, 2.), 13, .16, .3, sway=.35)
    f.drape('belt', f.body, 302, 330, 'spine', out=5, thick=5, lining=0x33241a, seg=36, step=6, paint=f.cloth(0x7a5430, .5, 8)); box(f, 'buckle', (3, 316, 900), (15, 16, 5), 'spine', f.metal(0xa07c44, 1.4)); box(f, 'buckle hole', (3, 316, 895), (8, 9, 3), 'spine', f.flat(0x4a3220))
    for i, p in enumerate(([(-46, 330, 900), (-60, 396, 892), (-96, 448, 902), (-124, 460, 930)], [(26, 330, 900), (52, 392, 886), (84, 426, 896), (108, 452, 926)], [(20, 340, 898), (34, 420, 886), (50, 476, 890), (58, 500, 894)], [(-34, 296, 966), (-42, 370, 1008), (-10, 452, 1052), (30, 380, 1016), (36, 296, 966)], [(-40, 340, 968), (-46, 430, 1030), (-56, 520, 1074)])): rope(f, f'swag {i}', p, 5, wv if p[-1][1] > 400 else 'spine', ROPE, 30)
    for q in (-1, 1): rope(f, f'cross {q}', [(q*40, 206, 978), (0, 256, 988), (-q*34, 300, 966)], 4.5, w, ROPE, 18)
    ruff(f, 'collar', (13, 934, 962, 208, 202), (32, 912, 980, 230, 218), lambda a, v: (3.5*np.abs(np.cos(a*6))*v, 1.5*np.sin(a*12)*v), 0xe4d8c4, seg=96, thick=2.5, dark=.78)
    head(f, skin); return f

def head(f, skin):
    H = [(101, 9, 926, 962), (108, 23, 912, 974), (120, 31, 904, 982), (134, 33, 900, 983), (148, 30, 894, 976), (160, 22, 884, 956), (169, 14, 875, 936), (177, 7, 872, 912), (181, 3, 878, 896)]
    f.head(H, skin, eyes=[(395, 101, 9, 9), (422, 101, 9, 9)], mouth=dict(x=[398, 403, 409, 415, 420], y=[131, 128, 127, 128, 131], drop=8), turn=60, density=3.3, brow=5,
           area=[(382, 92), (396, 82), (420, 82), (434, 92), (440, 110), (434, 130), (418, 150), (409, 156), (398, 150), (382, 130), (376, 110)], side_area=[(866, 112), (904, 108), (932, 118), (934, 136), (922, 150), (926, 182), (868, 186)])
    snout(f, 'nose', [(0, 138, 902), (0, 150, 886), (0, 158, 872), (0, 160, 866)], [5, 5.5, 4, .5], rgb(0xc8604c), n=14)
    f.cap([(0, 107), (24, 112), (44, 124), (66, 132), (88, 150), (120, 164), (180, 168)], 2.5, paint=f.art(turn=48)); wound = f.combed(HAIR, 0x100c0e, 20); hair = f.strands(HAIR, 0x100c0e)
    for q in (-1, 1):
        f.blob(f'side bun {q}', (q*34, 156, 936), (13, 15, 18), 'face', wound, 'face', n=11, seg=18, density=1.5)
        for i, (a, b, c) in enumerate(((52, 148, 62), (58, 158, 66), (54, 170, 62), (46, 178, 50), (56, 140, 58))): f.lock([(q*38, 156, 936), (q*a, b, 936+i*4), (q*c, b+10*(i-1), 940+i*6)], [2.4, 1.6, .3], hair, n=9)
    f.blob('back bun', (0, 150, 998), (21, 21, 22), 'face', wound, 'face', n=13, seg=20, density=1.5)
