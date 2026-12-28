"""The Gravehound: Old Yeller Belly, dug up. Drawn on all fours; here it stands on its hind legs."""
from night import *

SHEET, GROUND = '06_Drivers.png', 1056
PAGE = dict(cols=[(72, 187, 300, 544), (690, 960, 1216, 544), (1254, 1366, 1470, 540)], feet=964, pockets=False, under=True)
BONE, RAG, RED, PEN = rgb(0xe3cda8), rgb(0x55433a), rgb(0xb24a38), 0x3a2a20
UP, BACK = 14, 230

def build(sheet):
    f = Person(sheet, 'scent-trail', .00212); f.axis_of_head(268, 1848, 0, -4); bone = f.cloth(BONE, .68, 11); marrow = f.folds(BONE*.9, .55, 2.)
    trunk = [(486, 208, 332, 1010, 1122), (516, 182, 358, 994, 1150), (556, 158, 382, 978, 1172), (600, 146, 394, 970, 1184), (640, 150, 390, 972, 1180), (680, 164, 376, 980, 1164), (715, 188, 352, 996, 1140), (752, 216, 324, 1016, 1118)]
    f.pose(trunk, arm=[('top', 178, 650, 30), ('shoulder', 177, 678, 36), (174, 735, 34), ('elbow', 172, 780, 36), (172, 840, 24), (168, 888, 26), ('wrist', 162, 922, 34)], arm_side=[(1062, 650, 36), (1062, 678, 42), (1064, 735, 40), (1078, 780, 46), (1058, 840, 26), (1030, 888, 34), (1024, 922, 40)], arm_top=526,
           leg=[('hip', 178, 690, 18), (176, 735, 31), ('knee', 172, 782, 36), (172, 840, 23), (167, 895, 26), ('ankle', 160, 942, 40), (152, 972, 60), (146, 1008, 80), (145, 1048, 84), (145, 1055, 82)], leg_side=[(690, 1018, 1116), (735, 1022, 1112), (782, 1034, 1128), (840, 1032, 1084), (895, 988, 1062), (942, 984, 1070), (972, 900, 1044), (1008, 838, 1036), (1055, 828, 1032)],
           neck=506, chin=498-UP, crown=226-UP, head_col=770+BACK, face_col=800+BACK, shoulder_col=1068, waist=640, hip=706, arm_x=160, leg_x=94, chest=580, loose=('leg',))
    w = f.trunk_weights(); keep = [('front', [(186, 440), (352, 440), (352, 588), (292, 600), (300, 660), (236, 660), (240, 600), (186, 588)], BONE*.86), ('back', [(1700, 400), (2000, 400), (2000, 500), (1700, 500)], BONE*.9)]
    f.torso(f.art(turn=58, heal=keep)); nape(f, [(0, 534, 1072), (0, 482, 1052), (0, 430, 1022), (0, 366, 1000)], [66, 50, 45, 42], f.ringed(BONE*.86, .5, 7)); f.arms(turn=54, joint=BONE); f.legs(paint=f.art(turn=56, heal=[('front', [(196, 700), (260, 700), (240, 1000), (206, 1000)], BONE*.9)]), tuck=1., side_find=False); f.hands(2.2, BONE, wide=.86, paint=f.ringed(BONE, .6, 5), claw=(60, 0x6a4c38))
    for q in (-1, 1):
        j = (q+1)//2; claws(f, f'toe claw {q}', [(q*(f.leg_x+u), 1018, z) for u, z in ((-62, 850), (-22, 832), (20, 832), (62, 850))], 50, 11, f'foot{j}', 0x6a4c38, curl=(0, -.6, .3), out=(0, .12, 1), seg=8)
        f.blob(f'shoulder blade {q}', (q*(f.arm_x-18), f.rows_['shoulder']-8, 1070), (52, 50, 66), f'clavicle{j}', bone, n=13, seg=22, power=2.4, density=1.2); f.drum(f'shoulder horn {q}', (q*(f.arm_x-6), f.rows_['shoulder']-28, 1084), (q*(f.arm_x+42), f.rows_['shoulder']-80, 1130), [(0, 26), (.5, 14), (1, .6)], f'clavicle{j}', bone, seg=9)
    # Plates down the spine, each lapping the next, and the last one for a tail
    for i, (y, h, z, L) in enumerate(((470, 62, 1100, 78), (520, 88, 1132, 86), (572, 104, 1158, 90), (622, 106, 1166, 90), (670, 94, 1152, 84))):
        o = [(1852-h, y+42), (1852-h*.72, y-16), (1852, y-46), (1852+h*.72, y-16), (1852+h, y+42), (1852+h*.5, y+30), (1852, y+58), (1852-h*.5, y+30)]; f.patch(f'plate {i}', 'back', o, f.body, 16, 9, bones=w, paint=bone, n=30, density=1.3); f.drum(f'plate horn {i}', (0, y-26, z-14), (0, y+L*.45, z+50), [(0, 30), (.4, 18), (.8, 7), (1, .5)], w, bone, seg=9, up=(1, 0, 0), squash=.7)
    tail_of(f, 'tail', [(0, 700, 1130), (0, 750, 1176), (0, 806, 1200), (0, 858, 1200)], [34, 26, 14, .6], 'hips', f.ringed(BONE, .6, 6), 'hair', 1, .5, 2, n=26, flat=.7)
    f.drape('collar', f.profile([(470, 200, 340, 1000, 1126), (510, 178, 362, 984, 1148), (556, 158, 382, 974, 1172)]), [(0, 512), (90, 488), (180, 472)], [(0, 546), (90, 518), (180, 500)], 'chest', out=9, thick=8, lining=0x4a1a14, seg=50, step=6, paint=f.cloth(RED, .6, 9), density=1.2); r = f.profile([(540, 160, 380, 975, 1170)]); z = 958
    for i in range(-3, 4): x, y, zz = f.lie(f.body, 'front', [(270+i*30, 530-abs(i)*4)], 18)[0]; f.blob(f'collar stud {i}', (x, y, zz), (6, 6, 5), 'chest', f.metal(BRASS, 1.4), n=5, seg=8)
    f.add(torus('tag ring', f.at(0, 578, z), (0, 0, 1), 26*f.k, 5*f.k, 26, 8, bones='chest', paint=f.metal(0xc7b48c, 1.35))); f.rod('tag loop', [(0, 520, z+4), (0, 540, z-6), (0, 556, z-2)], [8, 8, 7], 'chest', f.metal(0xc7b48c, 1.35), n=8); head(ahead(f, BACK, UP), bone); return f

def head(f, bone):
    H = [(226, 40, 766, 846), (242, 58, 740, 852), (266, 70, 706, 854), (292, 82, 686, 853), (320, 86, 680, 850), (348, 84, 688, 844), (376, 74, 702, 834), (404, 56, 720, 816), (424, 34, 740, 796)]
    f.head(H, BONE, eyes=[(222, 312, 20, 16), (308, 312, 20, 16)], turn=58, density=2.5, brow=9, area=ALL, side_area=ALL, back=ALL, heal=[('side', [(778, 250), (870, 250), (870, 470), (770, 470)], BONE*.9)])
    snout(f, 'muzzle', [(0, 350, 712), (0, 362, 664), (0, 370, 604), (0, 368, 562), (0, 364, 548)], [58, 50, 42, 30, 14], BONE, paint=f.planar(), flat=.82, n=26, seg=18, density=1.8); f.rod('lower jaw', [(0, 424, 772), (0, 442, 712), (0, 462, 640), (0, 472, 584), (0, 470, 570)], [44, 38, 32, 22, 8], 'jaw', f.profiled(BONE*.96, .5), section='face', seg=16, n=20, flat=.5, up=(0, 1, .25)); f.rod('gullet', [(0, 404, 748), (0, 424, 690), (0, 440, 630)], [36, 28, 18], 'jaw', f.flat(0x33160f), section='face', seg=10, n=8, flat=.35, up=(0, 1, .25))
    fangs(f, 'fang', ((9, 388, 556, 26, 6), (17, 390, 570, 44, 7), (24, 394, 594, 30, 7), (31, 396, 620, 36, 7), (37, 396, 650, 26, 6.5), (43, 396, 680, 20, 6)), 'face'); fangs(f, 'low fang', ((9, 466, 580, 26, 5.5), (17, 462, 594, 36, 6.5), (23, 454, 620, 24, 6), (29, 446, 650, 24, 6), (34, 436, 682, 18, 5.5)), 'jaw', up=True)
    for q in (-1, 1):
        f.blob(f'eye {q}', (q*42, 314, 690), (17, 15, 13), 'face', eyeglow(f, 0xffc23a, 0xc8640e), 'face', n=9, seg=14, density=2.); f.blob(f'nostril {q}', (q*13, 356, 550), (8, 11, 7), 'face', f.flat(0x2a1a14), 'face', n=7, seg=10); f.rod(f'cheek bone {q}', [(q*60, 344, 706), (q*80, 356, 748), (q*74, 380, 790), (q*56, 416, 794)], [11, 11, 12, 10], 'face', bone, section='face', seg=9, n=16)
        rags(f, f'ear{(q+1)//2}', q, (q*70, 276, 806), [(q*196, 640, 800), (q*170, 560, 780), (q*214, 560, 816), (q*150, 600, 822), (q*186, 500, 836)], 30, RAG)
    for i, (y, z, h) in enumerate(((244, 822, 19), (276, 846, 22))): f.drum(f'crest {i}', (0, y+4, z-16), (0, y+30, z+44), [(0, h*1.5), (.4, h), (1, .5)], 'face', bone, 'face', seg=9, up=(1, 0, 0), squash=.7)
