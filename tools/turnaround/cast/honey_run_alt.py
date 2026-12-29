"""The Hive Father: Theodore, long buried and much lived in."""
from night import *

SHEET, GROUND = '07_Drivers.png', 1056
PAGE = dict(cols=[(28, 257, 436, 512), (1095, 965, 784, 512), (1131, 1307, 1486, 512)], feet=967, pockets=False)
FUR, PEN, HONEY = 0xdcc8a4, 0x2e2622, 0xdc9420

def build(sheet):
    f = Person(sheet, 'honey-run', .00232); f.axis_of_head(506, 1910, 0, -33); skin = rgb(FUR); fur = pelt(f, FUR, PEN, 7.); moult = lambda seed: pelt(f, np.clip(rgb(0xd2bd98)*(1+.09*np.sin(seed*2.3)), 0, 1), PEN, 6.)
    trunk = [(312, 440, 570, 1062, 1200), (350, 404, 606, 1036, 1236), (400, 372, 640, 1008, 1262), (460, 338, 672, 982, 1280), (520, 312, 694, 955, 1288), (590, 296, 704, 934, 1288), (660, 290, 706, 928, 1284), (740, 286, 704, 934, 1274), (820, 296, 694, 952, 1252), (890, 322, 668, 986, 1228), (944, 376, 616, 1024, 1206)]
    f.pose(trunk, arm=[('top', 284, 400, 42), ('shoulder', 264, 440, 60), (240, 520, 66), ('elbow', 224, 590, 72), (212, 640, 70), ('wrist', 206, 684, 54)], others={'left': [(720, 400, 42), (738, 440, 60), (750, 520, 62), (760, 590, 68), (766, 640, 66), (772, 684, 54)]},
           arm_side=[(1190, 400, 50), (1190, 440, 64), (1186, 520, 72), (1176, 590, 78), (1160, 640, 76), (1138, 692, 62)],
           leg=[('hip', 400, 830, 70), (388, 885, 68), ('knee', 380, 926, 64), (377, 960, 62), ('ankle', 376, 984, 64), (376, 1015, 74), (376, 1055, 78)], leg_others={'left': [(592, 830, 70), (588, 885, 68), (580, 926, 64), (572, 960, 62), (568, 984, 64), (568, 1015, 72), (566, 1055, 76)]},
           leg_side=[(830, 1000, 1236), (885, 1026, 1222), (926, 1056, 1210), (960, 1062, 1202), (984, 1042, 1200), (1015, 1024, 1202), (1055, 1022, 1204)],
           neck=322, chin=312, crown=200, head_col=1140, face_col=1132, shoulder_col=1176, waist=680, hip=800, arm_x=268, leg_x=104, chest=500)
    w = f.trunk_weights(); f.torso(f.art(turn=60, heal=[('side', [(1090, 460), (1300, 460), (1300, 770), (1200, 890), (1050, 890), (1040, 700)], skin*.93), ('back', [(1600, 260), (2260, 260), (2260, 1000), (1600, 1000)], skin*.88)])); f.neck(70, 1060, 1200, skin, top=290, paint=fur); f.arms(turn=62, joint=skin); f.legs(paint=f.art(turn=60)); f.hands(2.5, skin, wide=.96, paint=fur, claw=(74, 0x8a7762))
    # The moulting cloak: one long coat of rags and a mantle over it
    cloth = chain(f, ['pelt0', 'pelt1', 'pelt2'], 'hips', [(0, 800, 1430), (0, 880, 1438), (0, 965, 1450), (0, 1050, 1462)], 'cloth', 1, .6); art = f.art(turn=58, heal=[('front', [(290, 330), (704, 330), (704, 1000), (290, 1000)], skin*.7), ('side', [(900, 330), (1090, 330), (1250, 560), (1250, 740), (1200, 1040), (900, 1040)], skin*.95)])
    C = f.profile([(262, 330, 680, 1070, 1270), (300, 246, 752, 1050, 1320), (360, 200, 796, 1034, 1358), (450, 156, 834, 1034, 1398), (560, 118, 852, 1040, 1420), (700, 100, 842, 1050, 1430), (850, 88, 826, 1066, 1440), (1050, 64, 826, 1090, 1464)])
    f.drape('cloak', C, 300, ragged(-180, 180, 45, 940, 1050, 4), f.coat_weights(1040, .3, cloth), opening=[(300, 380, 620), (400, 300, 690), (500, 222, 768), (620, 160, 806), (800, 128, 794), (1050, 116, 784)], lining=0x6a5a46, trim=PEN, thick=6, seg=92, step=15, paint=art, density=1.15)
    M = f.profile([(250, 400, 610, 1090, 1250), (280, 300, 706, 1052, 1306), (330, 206, 800, 1020, 1356), (400, 168, 838, 1006, 1390), (520, 130, 866, 1000, 1416)]); cw = f.cape_weights(.6)
    f.drape('mantle', M, 256, ragged(-180, 180, 39, 430, 520, 8), cw, opening=[(250, 428, 586), (300, 400, 612), (360, 372, 640), (440, 330, 680), (530, 300, 706)], lining=0x6a5a46, trim=PEN, thick=6, seg=84, step=12, paint=f.art(turn=56, heal=[('side', [(900, 200), (1100, 200), (1090, 320), (1060, 500), (900, 500)], skin*.9)]), density=1.25)
    f.fur('ruff rag', around(118, 276, 1062, 1262, 21), (1, .35), 60, 13, 26, 'chest', moult, rows=2, droop=.4)
    # Combs grown through both shoulders, and what runs out of them
    r = np.random.default_rng(3)
    for q in (-1, 1):
        j = (q+1)//2; b = lambda P, g, j=j: {f'clavicle{j}': np.full(P.shape[:2], .5), f'arm{j}': np.full(P.shape[:2], .5)}; X = f.arm_x-24; f.blob(f'comb {q}', (q*(X+22), 356, 1200), (92, 74, 112), b, comb_paint(f, (q*(X+22), 356, 1200), HONEY), n=17, seg=30, power=2.2, density=1.6, roll=q*.5)
        drips(f, f'comb drip {q}', [(q*(X+np.sin(a)*74), 424+8*np.cos(a*3), 1202-np.cos(a)*90, r.uniform(48, 104)) for a in np.linspace(-.5, 2.8, 8)], b, HONEY, half=9); drips(f, f'claw drip {q}', [(q*(f.arm_x+u), f.rows_['wrist']+v, f.shoulder_col-34, l) for u, v, l in ((-30, 96, 70), (4, 112, 96), (36, 92, 58))], f'wrist{j}', HONEY, half=7)
    drips(f, 'chin honey', [(x, 300, z, l) for x, z, l in ((-20, 1032, 74), (-3, 1024, 118), (15, 1026, 92))], 'neck', HONEY, half=6)
    head(f, skin, fur); return f

def head(f, skin, fur):
    H = [(198, 30, 1112, 1184), (208, 56, 1090, 1204), (224, 72, 1076, 1213), (244, 80, 1066, 1216), (266, 80, 1060, 1214), (286, 74, 1062, 1206), (304, 60, 1074, 1190), (316, 42, 1092, 1170)]
    f.head(H, skin, eyes=[(486, 205, 6, 5), (552, 206, 6, 5)], turn=60, density=2.4, brow=7, area=ALL, side_area=ALL, heal=[('front', [(508, 188), (548, 188), (546, 216), (534, 222), (532, 268), (520, 268), (522, 222), (510, 214)])])
    snout(f, 'muzzle', [(0, 262, 1096), (0, 255, 1062), (0, 249, 1036), (0, 245, 1018), (0, 244, 1008)], [39, 30, 21, 13, 6], skin, paint=fur, n=20, density=1.4, flat=.86); f.rod('lower jaw', [(0, 296, 1100), (0, 282, 1064), (0, 268, 1036), (0, 262, 1022)], [32, 22, 11, 4], 'jaw', fur, section='face', seg=14, n=14, flat=.7, up=(0, 1, .3)); f.rod('mouth inside', [(0, 280, 1076), (0, 272, 1050), (0, 263, 1026)], [21, 15, 6], 'jaw', f.flat(0x6a3a14), section='face', seg=10, n=8, flat=.35, up=(0, 1, .3))
    f.blob('nose', (0, 240, 1007), (13, 11, 10), 'face', lambda t: ink.over(np.broadcast_to(rgb(0x2a2220), t.P.shape), rgb(0x8d8078), ink.cover(np.hypot(t.P[..., 0]/f.k+3, (t.P[..., 1]-f.Y(235))/f.k)-2.8, .5)), 'face', n=9, seg=14, density=1.6); f.rod('lip line', [(0, 249, 1004), (0, 258, 1014), (0, 264, 1022)], [1.6, 1.6, 1], 'face', f.flat(PEN), section='face', seg=5, n=6)
    for q in (-1, 1): f.blob(f'eye {q}', (q*33, 238, 1069), (5.5, 6, 5), 'face', f.flat(0x1c1614), 'face', n=7, seg=10); f.blob(f'ear {q}', (q*68, 208, 1156), (30, 31, 15), 'face', fur, 'face', n=11, seg=20, density=1.3); f.blob(f'ear cup {q}', (q*68, 212, 1146), (19, 20, 9), 'face', f.cloth(rgb(0xa88c66), .6, 6), 'face', n=9, seg=16, density=1.2)
    for i, (x, y, z, a) in enumerate(((-134, 176, 1100, .6), (128, 190, 1060, -1), (-70, 142, 1180, 2.2), (96, 146, 1150, 1.2), (-108, 204, 1230, 3), (30, 128, 1090, .2))): bee(f, f'bee {i}', (x, y, z), 9, 'face', a)
