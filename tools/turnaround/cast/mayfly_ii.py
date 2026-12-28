"""The Riverboat Belle."""
from night import *

SHEET, GROUND = '12_Drivers.webp', 956
PAGE = dict(cols=[(127, 222, 322, 44), (879, 948, 1061, 26), (1194, 1287, 1381, 20)], feet=471, pockets=False)
BLACK_, WINE, CREAMY = rgb(0x322f2f), rgb(0x6e2d34), rgb(0xe9dec6)

def build(sheet):
    f = Person(sheet, 'mayfly-ii', .00206); f.axis_of_head(230, 1062, 0, 0); dark = f.cloth(BLACK_, .55, 8)
    trunk = [(390, 206, 254, 588, 636), (408, 186, 274, 566, 642), (432, 172, 288, 541, 650), (460, 172, 288, 531, 646), (490, 178, 282, 532, 640), (520, 181, 279, 535, 636), (548, 174, 286, 533, 634), (580, 160, 300, 530, 648), (620, 152, 308, 528, 654), (655, 164, 296, 540, 646)]
    f.pose(trunk, arm=[('top', 152, 404, 16), ('shoulder', 148, 430, 24), (142, 464, 21), ('elbow', 124, 512, 14), (106, 550, 13), (92, 580, 13), ('wrist', 84, 598, 13)], arm_side=[(624, 404, 20), (624, 430, 28), (624, 464, 26), (630, 512, 16), (620, 550, 14), (608, 580, 13), (602, 598, 13)],
           leg=[('hip', 187, 600, 26), (187, 660, 25), (188, 710, 22), ('knee', 187, 768, 21), (183, 812, 17), ('ankle', 179, 854, 16), (172, 886, 34), (156, 922, 46), (152, 955, 48)], leg_side=[(600, 556, 650), (660, 566, 652), (710, 576, 640), (768, 590, 641), (812, 594, 634), (854, 588, 636), (886, 560, 656), (922, 518, 656), (955, 514, 650)],
           neck=394, chin=386, crown=216, head_col=612, face_col=612, shoulder_col=618, waist=522, hip=600, arm_x=94, leg_x=48, chest=446)
    w = f.trunk_weights(); hide = side_arm(f, 5, WINE, 0)+[('side', [(585, 556), (650, 540), (654, 600), (640, 720), (558, 720), (562, 640)], CREAMY)]; f.torso(f.art(side='lit', heal=hide)); f.neck(20, 588, 640, BLACK_, paint=dark); f.arms(turn=54); f.legs(paint=grown(f.art(turn=56), dark, lambda t: f.ground-t.P[..., 1]/f.k > 724)); f.hands(1.5, 0x363232, wide=.86, paint=f.cloth(0x363232, .55, 8))
    r = f.rows_['wrist']; puff = f.folds(WINE, .55, 2.4)
    for q in (-1, 1):
        j = (q+1)//2; f.add(torus(f'glove ring {q}', f.at(q*f.arm_x, r-8, 618), (0, 1, 0), 17*f.k, 6*f.k, 22, 8, bones=f'hand{j}', paint=f.cloth(0x3b3737, .55, 7))); f.blob(f'puff {q}', (q*(f.arm_x-4), 436, 616), (31, 38, 34), f.arm_weights(j), puff, n=13, seg=22, density=1.2); f.cuff('arm', q, 512, 526, 3, 2, 'sleeve hem', paint=f.cloth(WINE*.85, .55, 7))
        f.cuff('leg', q, 846, 858, 3, 1, 'shoe strap', paint=f.cloth(0xd9c9a4, .65, 7)); f.patch(f'lapel {q}', 'front', [((x if q < 0 else 460-x), y) for x, y in ((204, 394), (180, 410), (176, 438), (190, 446), (228, 486), (222, 462), (204, 426))], f.body, 5, 3, bones=w, density=1.3, n=26)
        for i, y in enumerate((478, 500)): button(f, f'button {q} {i}', 'front', 230+q*20, y, 4.5, f.body, w)
    # Pleated skirt, belt and its big buckle, the daisy on her lapel
    P = np.linspace(-np.pi, np.pi, 45); tail = chain(f, ['skirt0', 'skirt1'], 'hips', [(0, 560, 650), (0, 610, 674), (0, 664, 700)], 'cloth', 1, .7); S = f.profile([(540, 172, 288, 531, 638), (562, 158, 304, 524, 656), (600, 138, 326, 517, 677), (640, 118, 344, 511, 696), (668, 108, 352, 508, 704)])
    f.drape('skirt', S, 542, [(np.degrees(a), 658+4*np.sin(a*16)) for a in P], f.skirt_weights(550, 662, .55, tail), lining=0x6a5c48, thick=3, seg=92, step=9, paint=f.art(turn=58, heal=hide), density=1.35)
    f.drape('belt', f.body, 518, 550, 'spine', out=5, thick=5, lining=0x33241a, seg=40, step=6, paint=f.cloth(0x5e3626, .5, 8)); z = f.lie(f.body, 'front', [(230, 537)], 10)[0][2]; f.drum('buckle', (0, 537, z+4), (0, 537, z-5), [(0, 21), (.7, 21), (1, 17)], 'spine', f.metal(0xb08c4a, 1.45), seg=6, up=(0, 1, 0)); f.drum('buckle boss', (0, 537, z-4), (0, 537, z-9), [(0, 10), (1, 6)], 'spine', f.metal(0xd0ac5e, 1.45), seg=6)
    daisy(f, 'brooch', f.lie(f.body, 'front', [(273, 435)], 9)[0], 19, (.3, .1, 1), w, 0xc9a95a, 0xe6cd84, 8, section='body')
    for q in (-1, 1): f.patch(f'cravat {q}', 'front', [((x if q < 0 else 460-x), y) for x, y in ((229, 412), (210, 402), (208, 424), (229, 420))], f.body, 8, 4, bones='chest', paint=f.cloth(0xd9c8a0, .65, 6))
    tail_of(f, 'tail', [(0, 640, 652), (8, 690, 682), (18, 740, 716), (30, 772, 764), (44, 790, 806), (54, 830, 830), (50, 862, 822), (46, 880, 808)], [9, 9, 8, 8, 7, 6, 4, .5], 'hips', dark, 'hair', 1, .6, 3, n=40); head(f, dark); return f

def head(f, dark):
    H = [(216, 38, 568, 662), (236, 68, 545, 681), (260, 87, 528, 692), (285, 95, 521, 698), (310, 97, 518, 700), (335, 95, 521, 696), (355, 83, 526, 684), (372, 60, 536, 664), (385, 30, 556, 632)]
    f.head(H, CREAMY, eyes=[(197, 298, 13, 26), (263, 298, 13, 26)], mouth=dict(x=[206, 218, 230, 242, 254], y=[361, 367, 369, 367, 361], drop=11), turn=60, density=2.6, brow=10, bumps=[bulge(0, 344, 44, 22, 24)], area=ALL, side_area=ALL, back=ALL, over=chin_shade(f, CREAMY, 350), heal=[('front', circle(230, 333, 20), CREAMY)])
    f.blob('nose', (0, 330, 492), (17, 14, 14), 'face', wet(f, 0x181516, 0xd8d0c8, (-3, 322), 3), 'face', n=9, seg=16, density=1.6)
    for q in (-1, 1): f.blob(f'ear {q}', (q*115, 213, 642), (58, 68, 15), 'face', dark, 'face', n=13, seg=28, density=1.2); f.blob(f'ear cup {q}', (q*115, 215, 632), (45, 54, 10), 'face', f.cloth(0x454040, .6, 8), 'face', n=11, seg=24)
    R = [(166, 200, 240, 585, 628, 2.1, 0, -6), (171, 184, 256, 571, 636, 2.1, 0, -10), (184, 175, 265, 563, 642, 2.1, 0, -12), (206, 171, 269, 559, 644, 2.1, 0, -14), (214, 160, 280, 546, 652, 2.1, 2, -17), (219, 150, 290, 531, 660, 2.1, 3, -19), (225, 152, 288, 534, 658, 2.1, 3, -19), (223, 176, 264, 560, 640, 2.1, 0, -15)]
    f.stack('hat', R, 'face', f.under(f.art(turn=52, heal=[('side', [(630, 160), (680, 160), (680, 250), (630, 250)], CREAMY)]), 0x8a7a60), seg=38, density=1.8, crease=50); f.rod('daisy stem', [(-42, 190, 606), (-46, 160, 616), (-38, 130, 630), (-14, 116, 640), (8, 108, 640)], [3.4, 3, 2.8, 2.8, 2.8], 'face', f.cloth(0x4a4436), section='face', seg=7, n=22); daisy(f, 'daisy', (12, 104, 640), 46, (.1, .15, 1), 'face', 0xefe5cc, 0x9a7a3c, 9, .1)
    f.rod('hat band', [(-10+49*np.sin(a), 201-14*np.sin(a), 601.5-43*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 23)], [7]*23, 'face', f.cloth(WINE, .55, 6), section='face', flat=.3, up=(0, 1, 0), n=46, seg=8)
