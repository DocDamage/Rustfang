"""The Riverboat Captain."""
from night import *

SHEET, GROUND = '11_Drivers.webp', 956
PAGE = dict(cols=[(166, 277, 440, 78), (861, 950, 1128, 42), (1179, 1300, 1476, 46)], feet=445, pockets=False)
BLACK_, CREAMY, LEATHER = rgb(0x2b2829), rgb(0xe6dcc6), 0x6a4427

def build(sheet):
    f = Person(sheet, 'whistlestop-ii', .0022); f.axis_of_head(262, 1444, 0, 40); dark = f.cloth(BLACK_, .55, 8)
    trunk = [(484, 230, 294, 780, 868), (510, 202, 324, 756, 882), (540, 186, 340, 735, 893), (580, 180, 347, 727, 897), (618, 168, 356, 718, 902), (650, 157, 366, 714, 912), (690, 150, 374, 717, 914), (725, 150, 374, 730, 910), (752, 176, 348, 752, 896)]
    f.pose(trunk, arm=[('top', 190, 526, 12), ('shoulder', 180, 542, 14), (150, 576, 13), ('elbow', 120, 620, 13), (104, 652, 13), ('wrist', 94, 678, 14)], others={'left': [(344, 526, 12), (356, 542, 14), (386, 576, 13), (412, 620, 13), (426, 652, 13), (434, 678, 14)]}, arm_side=[(868, 520, 14), (878, 542, 15), (884, 580, 14), (882, 620, 13), (878, 652, 13), (872, 676, 14)],
           leg=[('hip', 196, 720, 15), (194, 770, 15), ('knee', 192, 806, 15), (191, 846, 15), (197, 862, 33), ('ankle', 196, 878, 34), (172, 900, 62), (152, 928, 72), (150, 955, 74)], leg_others={'left': [(326, 720, 15), (327, 770, 15), (328, 806, 15), (329, 846, 15), (334, 862, 33), (334, 878, 34), (352, 900, 62), (366, 928, 72), (368, 955, 74)]},
           leg_side=[(720, 826, 868), (790, 824, 862), (846, 832, 862), (862, 827, 890), (878, 822, 890), (900, 728, 898), (930, 716, 902), (955, 716, 902)],
           neck=484, chin=478, crown=262, head_col=824, face_col=826, shoulder_col=826, waist=612, hip=690, arm_x=112, leg_x=80, chest=556, loose=('leg',))
    w = f.trunk_weights(); hide = [('front', [(170, 440), (360, 440), (356, 522), (300, 520), (262, 524), (224, 520), (174, 522)], BLACK_), ('side', [(846, 488), (905, 500), (906, 622), (856, 622)], BLACK_), ('side', [(835, 626), (914, 626), (916, 760), (900, 792), (812, 800), (800, 690)], CREAMY), ('front', circle(323, 600, 32), BLACK_), ('front', [(316, 622), (352, 622), (354, 700), (314, 700)], CREAMY), ('side', circle(776, 580, 30), BLACK_), ('side', [(760, 622), (800, 622), (802, 700), (758, 700)], CREAMY), ('back', [(1430, 690), (1500, 690), (1560, 800), (1500, 800)], CREAMY)]
    f.torso(f.art(side='lit', heal=hide)); f.neck(33, 790, 862, BLACK_, paint=dark); f.arms(turn=54, joint=BLACK_); f.legs(paint=f.art(turn=56), tuck=1., side_find=False); f.hands(1.95, 0x353233, wide=.98, paint=f.cloth(0x353233, .55, 8))
    r = f.rows_['wrist']
    for q in (-1, 1):
        j = (q+1)//2; f.add(torus(f'glove ring {q}', f.at(q*f.arm_x, r-4, 826), (0, 1, 0), 20*f.k, 8*f.k, 24, 8, bones=f'hand{j}', paint=f.cloth(0x3b3738, .55, 7))); f.add(torus(f'boot ring {q}', f.at(q*f.leg_x, 868, 858), (0, 1, 0), 27*f.k, 9*f.k, 26, 8, bones=f'shin{j}', paint=f.cloth(0x4a443e, .55, 7)))
        X = f.front+q*f.leg_x; f.closed(f'shorts leg {q}', [(722, X-54, X+50, 742, 902), (750, X-58, X+56, 742, 906), (775, X-58, X+58, 742, 907), (794, X-58, X+58, 743, 906)], f.leg_weights(j), f.art(turn=56, heal=hide), seg=26); f.drape(f'turn-up {q}', [(770, X-60, X+60, 740, 908), (796, X-60, X+60, 741, 908)], 770, 794, f.leg_weights(j), out=4, thick=4, lining=0x3a352e, seg=34, step=6, paint=f.cloth(CREAMY*.97, .7, 9))
        button(f, f'shorts button {q}', 'front', 255+q*51, 680, 16, f.body, 'hips', 0xd9cfb4, 5)
    f.drape('waistband', f.body, 618, 640, 'hips', out=6, thick=5, lining=0x3a352e, seg=46, step=6, paint=f.cloth(CREAMY*1.02, .72, 10))
    # Harness, gauge and whistle
    strap = f.cloth(LEATHER, .55, 8); f.rod('strap', f.lie(f.body, 'front', [(338, 508), (300, 546), (262, 582), (222, 612), (184, 634)], 6), [11]*5, w, strap, flat=.25, n=26); f.rod('strap 2', f.lie(f.body, 'front', [(194, 512), (214, 550), (236, 588)], 6), [11]*3, w, strap, flat=.25, n=16)
    for i, p in enumerate((((1386, 484), (1420, 526), (1444, 562), (1474, 606), (1494, 630)), ((1502, 484), (1468, 526), (1444, 562), (1414, 606), (1392, 630)))): f.rod(f'back strap {i}', f.lie(f.body, 'back', p, 6), [11]*5, w, strap, flat=.25, n=24)
    z = f.lie(f.body, 'front', [(239, 592)], 12)[0][2]; f.add(torus('buckle', f.at(-23, 592, z), (0, 0, 1), 17*f.k, 4*f.k, 4, 6, bones=w, paint=f.metal(0xa88a5c, 1.4))); x, y, z = f.lie(f.body, 'front', [(323, 598)], 8)[0]; dial(f, 'gauge', (x, y, z+4), (x, y, z-16), 27, w, pressure(.8), 0x8a6a3c)
    f.drum('whistle', (x+2, 626, z-6), (x+8, 688, z-8), [(0, 6), (.3, 6), (.34, 12), (.94, 12), (1, 9)], 'hips', f.metal(0xa88848, 1.4), seg=12, up=(0, 0, 1))
    tail_of(f, 'tail', [(0, 700, 906), (4, 726, 940), (10, 774, 974), (14, 816, 1024), (8, 800, 1074), (0, 730, 1092), (0, 684, 1116), (0, 676, 1152)], [11, 10, 10, 9, 8, 7, 5, .6], 'hips', dark, 'hair', 1, .6, 3, n=44); head(f, dark); return f

def head(f, dark):
    H = [(266, 44, 768, 890), (288, 74, 732, 914), (318, 92, 713, 931), (348, 102, 709, 940), (378, 109, 709, 943), (404, 112, 707, 938), (430, 105, 707, 922), (452, 85, 713, 896), (468, 58, 727, 868), (479, 26, 750, 840)]
    f.head(H, CREAMY, eyes=[(229, 402, 14, 33), (294, 402, 14, 33)], mouth=dict(x=[218, 240, 262, 284, 306], y=[489, 495, 497, 495, 489], drop=16), turn=60, density=2.4, brow=10, bumps=[bulge(0, 424, 60, 34, 42)], area=ALL, side_area=ALL, back=ALL, over=chin_shade(f, CREAMY, 440), heal=[('front', circle(262, 450, 30), CREAMY)])
    f.blob('nose', (0, 402, 655), (25, 21, 21), 'face', wet(f, 0x181516, 0xd8d0c8, (-4, 390), 4.5), 'face', n=11, seg=18, density=1.6)
    for q in (-1, 1): f.blob(f'ear {q}', (q*150, 264, 846), (88, 90, 17), 'face', dark, 'face', n=13, seg=30, power=2.1, density=1.2)
    P = (2.1, -26, 0); R = [(184, 236, 288, 790, 850, 2.1, -14, 0), (190, 204, 320, 770, 868, 2.1, -20, 0), (208, 176, 348, 752, 884, *P), (228, 170, 354, 754, 888, 2.1, -22, 0), (246, 180, 344, 768, 880, 2.1, -12, 0), (262, 184, 340, 766, 878, 2.1, -5, 0), (282, 186, 338, 762, 878, 2.1, 0, 0)]
    f.stack('cap crown', R, 'face', f.art(turn=50, heal=[('side', [(858, 180), (900, 180), (900, 300), (858, 300)], CREAMY), ('front', [(330, 260), (372, 260), (372, 330), (340, 330)], CREAMY)]), seg=38, density=1.6)
    f.drape('cap band', [(244, 178, 346, 760, 884), (288, 184, 340, 758, 880)], [(0, 250), (90, 258), (180, 264)], [(0, 278), (90, 284), (180, 288)], 'face', out=5, lining=0x141015, seg=44, step=6, section='face', paint=f.cloth(0x2f2a28, .5, 8), density=1.3); f.add(torus('cap cord', f.at(0, 276, 818), (0, 1, .1), 66*f.k, 3*f.k, 36, 6, squash=1.02, section='face', bones='face', paint=f.metal(0xb89a56, 1.35)))
    f.visor('cap peak', [(250, 182, 342, 762, 878), (290, 184, 340, 760, 878)], 276, 0, 66, 56, 14, paint=f.metal(0x35302f, 1.7), curl=8); g = f.metal(0xc0a05a, 1.45); f.rod('anchor stem', [(0, 200, 750), (0, 220, 746), (0, 250, 750)], [3.4]*3, 'face', g, section='face', seg=7, n=8); f.add(torus('anchor eye', f.at(0, 194, 752), (0, 0, 1), 6*f.k, 2.2*f.k, 14, 6, section='face', bones='face', paint=g)); f.rod('anchor bar', [(-13, 212, 749), (13, 212, 749)], [2.6]*2, 'face', g, section='face', seg=6, n=3); f.rod('anchor hook', [(-22, 232, 754), (-16, 246, 750), (0, 252, 748), (16, 246, 750), (22, 232, 754)], [.6, 4, 4.4, 4, .6], 'face', g, section='face', seg=7, n=18)
