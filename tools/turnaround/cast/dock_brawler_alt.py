"""The Undertow, a sailor the harbour kept: claws, barnacles and a cap."""
from night import *

SHEET, GROUND = '03_Drivers.png', 1056
PAGE = dict(cols=[(18, 233, 416, 506), (830, 950, 1056, 527), (1106, 1305, 1514, 512)], feet=994, bare=410)
NAVY, SHELL, RED, ROPE = rgb(0x4d4c60), rgb(0xb0503a), rgb(0x9a3a3c), 0x9a8258

def build(sheet):
    f = Person(sheet, 'dock-brawler', .00218); f.axis_of_head(462, 1772, 0, 0)
    trunk = [(226, 372, 566, 1086, 1250), (250, 334, 606, 1052, 1276), (290, 318, 622, 1030, 1290), (340, 322, 618, 1018, 1288), (400, 330, 610, 1014, 1276), (450, 340, 600, 1014, 1256), (500, 336, 602, 1016, 1240), (545, 326, 606, 1020, 1238), (600, 314, 616, 1030, 1242), (650, 312, 618, 1040, 1242), (695, 376, 560, 1062, 1222)]
    f.pose(trunk, arm=[('top', 264, 240, 34), ('shoulder', 250, 282, 50), (234, 340, 56), (236, 392, 46), ('elbow', 226, 432, 44), (172, 490, 82), (160, 560, 98), ('wrist', 164, 606, 88)],
           others={'left': [(648, 240, 34), (660, 282, 50), (668, 340, 52), (674, 392, 44), (684, 432, 42), (728, 490, 78), (742, 560, 86), (738, 606, 78)]},
           arm_side=[(1166, 240, 58), (1168, 282, 64), (1168, 340, 66), (1166, 392, 62), (1156, 432, 62), (1110, 490, 92), (1086, 560, 112), (1066, 606, 112)],
           leg=[('hip', 380, 640, 62), (358, 720, 66), ('knee', 346, 790, 62), (328, 850, 58), (312, 880, 64), ('ankle', 312, 935, 68), (298, 985, 86), (290, 1052, 90)],
           leg_others={'left': [(548, 640, 62), (556, 720, 66), (562, 790, 62), (568, 850, 58), (572, 880, 66), (574, 935, 70), (594, 985, 90), (600, 1052, 98)]},
           leg_side=[(640, 1040, 1242), (720, 1060, 1242), (790, 1072, 1246), (850, 1090, 1240), (880, 1088, 1238), (935, 1088, 1242), (985, 988, 1246), (1052, 976, 1248)],
           neck=250, chin=292, crown=150, head_col=1090, face_col=1130, shoulder_col=1166, waist=470, hip=590, arm_x=212, leg_x=112)
    w = f.trunk_weights(); f.torso(f.art(side='lit', heal=f.sleeves(8, 420, 6, NAVY)+side_arm(f, 8, NAVY, 0))); f.neck(60, 1070, 1190, SHELL*.6, paint=f.ringed(SHELL*.5, .5, 5)); f.legs(paint=f.art(turn=56, heal=side_arm(f, 8, NAVY, 200))); f.arms(turn=54); f.hands(2.2, SHELL, sides=())
    shell = f.cloth(SHELL, .55, 11); deep = f.cloth(rgb(0xa83f34), .5, 12); teeth = f.metal(0xe0c49a, 1.1); r = np.random.default_rng(2)
    X, R, z = f.arm_x, f.rows_['wrist'], f.shoulder_col
    for q in (-1, 1):
        j = (q+1)//2; b = f'wrist{j}'; big = 1.08 if q < 0 else .96
        f.blob(f'claw palm {q}', (q*X, R+6, z), (92*big, 62, 76*big), b, deep, n=13, seg=22, power=2.3, density=1.2)
        f.rod(f'claw thumb {q}', [(q*(X-34), R+18, z-20), (q*(X-86*big), R+74, z-26), (q*(X-92*big), R+142, z-28), (q*(X-62*big), R+206, z-24), (q*(X-28*big), R+248, z-18)], [44*big, 46*big, 36*big, 20*big, 1], b, deep, flat=.72, seg=12, n=26, density=1.2)
        f.rod(f'claw finger {q}', [(q*(X+34), R+10, z), (q*(X+86*big), R+84, z-4), (q*(X+82*big), R+176, z-8), (q*(X+34*big), R+262, z-10), (q*(X-22*big), R+314, z-8)], [56*big, 60*big, 50*big, 30*big, 1], b, deep, flat=.72, seg=12, n=30, density=1.3)
        for i in range(6): t = i/5; f.blob(f'claw tooth {q} {i}', (q*(X+(34-14*t-30*(t > .7)*(t-.7))*big), R+92+t*150, z-14), (13-4*t, 11-3*t, 14-4*t), b, deep, n=6, seg=8, density=.7); f.blob(f'thumb tooth {q} {i}', (q*(X-(46-6*t)*big), R+88+t*112, z-26), (11-4*t, 10-3*t, 12-4*t), b, deep, n=6, seg=8, density=.7)
        for i, (y, a, l) in enumerate(((432, 60, 34), (470, 100, 30), (520, 80, 32), (560, 110, 26), (450, 150, 26), (600, 95, 24))):          # spines on the shell
            e = f.on_limb('arm', q, y); m = f.arm_art[q, 'front']['made']; s = lambda k: float(np.interp(e, np.arange(len(m[1])), m[k])); th = np.radians(a); hw, zz = (s(2)+s(3))/2, (s(5)-s(4))/2; o = np.array([np.sin(th)*q, 0, -np.cos(th)]); c = np.array([q*X+o[0]*hw*.9, s(1), z+o[2]*zz*.9]); f.drum(f'spine {q} {i}', tuple(c), tuple(c+o*l*1.4+np.array([0, -l*.3, 0])), [(0, 16), (.4, 11), (1, .6)], f'hand{j}', shell, seg=9)
        for i in range(8):          # barnacles
            a, y = np.radians(r.uniform(20, 95)), r.uniform(R-110, R-20); o = np.array([np.sin(a)*q, 0, -np.cos(a)]); c = np.array([q*X+o[0]*86, y, z+o[2]*88]); h = r.uniform(11, 18); f.drum(f'barnacle {q} {i}', tuple(c-o*6), tuple(c+o*h), [(0, h*1.05), (.6, h*.8), (1, h*.5)], f'hand{j}', f.ringed(0xc9b896, .6, 3), seg=11); f.drum(f'barnacle mouth {q} {i}', tuple(c+o*h), tuple(c+o*(h+1.5)), [(0, h*.42), (1, h*.4)], f'hand{j}', f.flat(0x33241f), seg=9)
        for i in range(3): f.drum(f'pauldron {q} {i}', (q*(X-34), 262+i*32, z), (q*(X+44+i*6), 292+i*36, z), [(0, 66-i*4), (.5, 64-i*4), (.9, 46), (1, 26)], f'arm{j}', shell, seg=16, squash=.8, up=(0, 0, 1))
        f.cuff('leg', q, 858, 886, 8, 2, 'boot top'); f.cuff('leg', q, 922, 952, 8, 4, 'boot strap')
    # Rags of a sailor suit
    rag = f.folds(NAVY, .5, 2.); weed = f.folds(0x6e6a40, .55, 3.)
    B = f.profile([(228, 366, 572, 1082, 1254), (260, 318, 620, 1046, 1286), (300, 300, 640, 1022, 1302), (380, 308, 632, 1006, 1304), (470, 322, 616, 1002, 1290)]); art = f.art(turn=54, heal=f.sleeves(8, 420, 6, NAVY)+side_arm(f, 8, NAVY, 0))
    f.drape('jumper', B, 236, ragged(-180, 180, 41, 372, 474, 6), w, opening=[(228, 440, 500), (300, 452, 488), (350, 466, 474), (480, 464, 476)], lining=NAVY*.5, trim=0x8a7a5e, thick=5, seg=72, step=10, paint=art)
    f.drape('tatters', f.profile([(536, 322, 610, 1014, 1244), (600, 300, 630, 1016, 1262), (700, 280, 644, 1022, 1276)]), 540, ragged(-180, 180, 37, 612, 706, 9), f.skirt_weights(550, 700, .6), lining=NAVY*.5, trim=0x8a7a5e, thick=4, seg=72, step=10, paint=art)
    for q in (-1, 1): fringe(f, f'trouser rag {q}', [(q*(f.leg_x+58*np.sin(a)), 802, 1158-84*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 11)], 78, 17, 12, f'shin{(q+1)//2}', rag, 20+q, .12); fringe(f, f'shoulder rag {q}', [(q*(f.arm_x-20+66*np.sin(a)), 262, z-66*np.cos(a)) for a in np.linspace(-np.pi*.8, np.pi*.8, 9)], 78, 17, 9, f'arm{(q+1)//2}', rag, 30+q, .35)
    C = f.profile([(208, 380, 560, 1080, 1240), (230, 340, 602, 1052, 1268), (262, 312, 630, 1030, 1294), (310, 300, 642, 1012, 1310), (360, 306, 636, 1006, 1310)])
    f.drape('collar', C, 214, {'front': [(306, 276), (350, 300), (410, 320), (468, 352), (474, 352), (530, 318), (590, 298), (632, 274)], 'back': [(1620, 238), (1650, 276), (1766, 280), (1860, 296), (1920, 236)]}, f.cape_weights(.2), opening=[(208, 404, 530), (290, 440, 500), (352, 467, 475)], out=6, lining=RED*.6, trim=RED*.6, thick=5, seg=64, step=8, paint=f.art(turn=60, heal=[('side', [(930, 200), (1080, 200), (1080, 340), (930, 340)], RED)]), density=1.2)
    red = f.folds(RED*1.1, .6); f.blob('knot', (2, 358, 1004), (17, 16, 13), w, red, n=9, seg=14)
    for q, p in ((-1, [(-4, 364, 1002), (-26, 398, 992), (-32, 432, 988), (-28, 476, 984)]), (1, [(8, 364, 1002), (30, 392, 994), (40, 418, 990), (46, 444, 988)])): f.ribbon(f'neckerchief {q}', p, [11, 20, 19, 1], w, red, flat=.3, n=16)
    f.rod('belt', [(140*np.sin(a), 530-10*np.cos(a), 1130-122*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 25)], [13]*25, 'hips', f.ringed(ROPE, .55, 26), flat=.5, up=(0, 1, 0), n=60, seg=8); box(f, 'buckle', (0, 522, 1002), (27, 23, 8), 'hips', f.metal(0x8a744c, 1.4)); box(f, 'buckle hole', (0, 522, 994), (15, 12, 4), 'hips', f.flat(0x2c2420))
    for i, (x, y, zz, l) in enumerate(((-62, 540, 1010, 90), (48, 540, 1006, 80), (-150, 262, 1060, 220), (150, 270, 1080, 180), (120, 540, 1200, 110), (-40, 528, 1254, 90))): f.ribbon(f'weed {i}', [(x, y, zz), (x+6, y+l*.4, zz-4), (x-5, y+l*.75, zz), (x+3, y+l, zz-3)], [7, 8, 6, 1], w if y < 400 else 'hips', weed, flat=.35, n=14)
    for x, y in ((489, 456), (525, 468)): button(f, f'button {x}', 'front', x, y, 9, f.body, w)
    head(f, shell); return f

def head(f, shell):
    H = [(150, 44, 1062, 1176), (162, 68, 1036, 1196), (180, 86, 1016, 1212), (200, 104, 994, 1224), (218, 112, 974, 1226), (236, 106, 956, 1212), (252, 88, 950, 1180), (268, 62, 968, 1140), (286, 34, 1000, 1096)]
    f.head(H, SHELL, eyes=[(404, 190, 15, 9), (498, 187, 17, 17)], mouth=dict(x=[384, 420, 462, 504, 540], y=[252, 244, 240, 244, 252], fangs=1, gap=12, drop=26, inside=0x2a1512, teeth=0xe0c49a), area=ALL, side_area=ALL, turn=58, density=2.4, bumps=[bulge(56, 190, 26, 12, 9, True), bulge(0, 214, 44, 16, 14)])
    for i, (x, z, y, l, b) in enumerate(((-74, 992, 232, 74, 12), (-46, 966, 238, 58, 10), (-18, 954, 232, 66, 11), (18, 954, 232, 66, 11), (46, 966, 238, 56, 10), (76, 994, 232, 78, 12))): f.drum(f'fang {i}', (x, y, z), (x*.9, y+l, z-12), [(0, b), (.35, b*1.05), (.75, b*.5), (1, .5)], 'face', f.ringed(0xe0c49a, .72, 4), 'face', seg=10)
    for i, (x, z, l) in enumerate(((-52, 996, 40), (-20, 984, 34), (20, 984, 34), (52, 996, 40))): f.drum(f'low fang {i}', (x, 284, z+20), (x*1.05, 284-l, z), [(0, 9), (.5, 6), (1, .5)], 'jaw', f.metal(0xd8ba8c, 1.1), 'face', seg=8)
    f.blob('chin', (0, 288, 1060), (62, 18, 66), 'jaw', shell, 'face', n=9, seg=18); f.blob('white eye', (36, 188, 1008), (20, 20, 16), 'face', lambda t: ink.over(np.broadcast_to(rgb(0xe8e6de), t.P.shape), rgb(0xa8a6a4), (t.N[..., 1] < -.2).astype('f')), 'face', n=11, seg=16, density=1.6); f.add(torus('monocle', f.at(36, 188, 1002), (.1, 0, 1), 20*f.k, 3.4*f.k, 22, 6, section='face', bones='face', paint=f.metal(0x9a7a48, 1.3)))
    for i, (x, y, z, d, l) in enumerate(((-108, 214, 1080, (-1, .1, 0), 32), (108, 214, 1080, (1, .1, 0), 32), (-92, 186, 1110, (-1, -.5, .2), 34), (92, 186, 1110, (1, -.5, .2), 34), (-60, 172, 1190, (-.4, -.6, 1), 36), (0, 168, 1206, (0, -.6, 1), 40), (60, 172, 1190, (.4, -.6, 1), 36), (-84, 210, 1200, (-.7, 0, 1), 30), (84, 210, 1200, (.7, 0, 1), 30))): d = np.array(d)/np.linalg.norm(d); f.drum(f'horn {i}', (x-d[0]*8, y-d[1]*8, z-d[2]*8), tuple(np.array([x, y, z])+d*l), [(0, 14), (.4, 9), (1, .5)], 'face', shell, 'face', seg=8)
    for q in (-1, 1):
        W = chain(f, [f'feeler{(q+1)//2}a', f'feeler{(q+1)//2}b'], 'face', [(q*74, 198, 1030), (q*160, 158, 990), (q*240, 232, 930)], 'hair', q, .6); f.rod(f'feeler {q}', [(q*70, 200, 1032), (q*106, 176, 1012), (q*160, 158, 986), (q*214, 176, 954), (q*246, 236, 926)], [8, 7, 5.5, 3.5, .5], W, f.ringed(0xa8402e, .5, 22), section='face', n=34, seg=8)
    f.stack('cap', [(92, 408, 462, 1050, 1104, 2.1, 6, 0), (98, 378, 490, 1036, 1140, 2.1, 6, 0), (114, 358, 508, 1028, 1172, 2.1, 8, 0), (134, 352, 510, 1024, 1186, 2.1, 8, 0), (148, 362, 504, 1032, 1178, 2.1, 8, 0), (156, 376, 496, 1040, 1168, 2.1, 8, 0)], 'face', f.art(turn=52), seg=36, density=1.5, crease=60); f.stack('cap band', [(146, 374, 502, 1036, 1172, 2.1, 6, 0), (150, 370, 506, 1032, 1176, 2.1, 6, 0), (168, 370, 506, 1034, 1174, 2.1, 6, 0), (172, 380, 496, 1044, 1164, 2.1, 6, 0)], 'face', f.cloth(0x3a3a48, .5, 8), seg=36, density=1.1)
    f.visor('peak', [(140, 370, 506, 1032, 1176), (180, 370, 506, 1032, 1176)], 160, 0, 56, 34, 6, paint=f.metal(0x3f404c, 1.6), curl=4); f.blob('cap stud', (26, 158, 1036), (7, 7, 5), 'face', f.metal(GOLD, 1.4), 'face', n=6, seg=10)
