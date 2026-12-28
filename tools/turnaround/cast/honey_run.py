"""Theodore, a bear of very little hurry."""
from night import *

SHEET, GROUND = '07_Drivers.png', 956
PAGE = dict(cols=[(143, 260, 376, 72), (1040, 950, 878, 76), (1160, 1276, 1392, 76)], feet=414, pockets=False)
FUR, PEN = 0xe4d1ab, 0x2e2622

def build(sheet):
    f = Person(sheet, 'honey-run', .00262); f.axis_of_head(273, 1140, 0, -22); fur = pelt(f, FUR, PEN, 7.)
    trunk = [(466, 194, 354, 664, 814), (505, 180, 370, 650, 818), (545, 164, 392, 622, 838), (600, 146, 408, 572, 854), (650, 128, 424, 557, 860), (700, 117, 433, 555, 860), (750, 118, 432, 568, 852), (800, 138, 416, 598, 830), (845, 166, 392, 636, 812), (882, 206, 342, 664, 794)]
    f.pose(trunk, arm=[('top', 166, 536, 26), ('shoulder', 148, 566, 38), (112, 620, 42), ('elbow', 92, 668, 40), (78, 712, 34), ('wrist', 72, 736, 27)], others={'left': [(384, 536, 26), (402, 566, 38), (440, 620, 42), (456, 668, 40), (467, 712, 34), (472, 736, 27)]},
           arm_side=[(766, 536, 34), (766, 566, 42), (774, 620, 48), (786, 668, 48), (799, 712, 42), (806, 740, 32)],
           leg=[('hip', 216, 780, 54), (217, 820, 54), ('knee', 218, 858, 50), (218, 885, 48), ('ankle', 218, 905, 47), (217, 930, 52), (218, 955, 54)], leg_others={'left': [(328, 780, 54), (328, 820, 54), (327, 858, 50), (328, 885, 48), (328, 905, 47), (326, 930, 52), (326, 955, 54)]},
           leg_side=[(780, 632, 812), (820, 642, 812), (858, 668, 808), (885, 688, 802), (905, 664, 800), (930, 648, 800), (955, 652, 800)],
           neck=484, chin=478, crown=318, head_col=752, face_col=744, shoulder_col=766, waist=690, hip=762, arm_x=182, leg_x=56, chest=580)
    w = f.trunk_weights(); art = f.art(turn=60); f.torso(grown(art, fur, lambda t: (np.abs(t.N[..., 0]) < .66) | (np.abs(f.ground-t.P[..., 1]/f.k-680) > 130))); f.neck(66, 676, 806, rgb(FUR), top=440, paint=fur); f.arms(turn=60, joint=rgb(FUR)); f.legs(paint=f.art(turn=60)); f.hands(1.75, rgb(FUR), wide=1.0, paint=fur, nail=0x4a3c30)
    f.blob('scut', (0, 812, 848), (26, 24, 20), 'hips', fur, n=9, seg=14); head(f, fur); return f

def head(f, fur):
    H = [(318, 26, 712, 786), (328, 60, 692, 814), (346, 84, 674, 836), (368, 94, 662, 847), (396, 95, 656, 851), (424, 91, 656, 848), (450, 83, 664, 836), (470, 76, 672, 826), (490, 62, 688, 810)]; skin = rgb(FUR)
    f.head(H, skin, eyes=[(241, 348, 6, 6), (314, 348, 6, 6)], turn=60, density=2.2, jaw=True, brow=9, area=ALL, side_area=ALL, heal=[('front', [(262, 336), (314, 336), (310, 378), (294, 384), (290, 462), (270, 462), (274, 384), (262, 374)])])
    snout(f, 'muzzle', [(0, 402, 690), (0, 393, 652), (0, 387, 620), (0, 383, 598), (0, 382, 586)], [46, 36, 25, 16, 7], skin, paint=fur, n=20, density=1.4, flat=.86); f.rod('lower jaw', [(0, 446, 700), (0, 428, 660), (0, 410, 624), (0, 402, 606)], [38, 26, 13, 5], 'jaw', fur, section='face', seg=14, n=14, flat=.7, up=(0, 1, .3)); f.rod('mouth inside', [(0, 424, 672), (0, 414, 640), (0, 404, 610)], [26, 18, 8], 'jaw', f.flat(0x5a2a28), section='face', seg=10, n=8, flat=.35, up=(0, 1, .3))
    f.blob('nose', (0, 378, 584), (15, 12, 11), 'face', lambda t: ink.over(np.broadcast_to(rgb(0x2a2220), t.P.shape), rgb(0x8d8078), ink.cover(np.hypot(t.P[..., 0]/f.k+4, (t.P[..., 1]-f.Y(372))/f.k)-3.2, .5)), 'face', n=9, seg=14, density=1.6)
    f.rod('lip line', [(0, 388, 580), (0, 398, 592), (0, 404, 600)], [1.8, 1.8, 1.2], 'face', f.flat(PEN), section='face', seg=5, n=6)
    for q in (-1, 1): f.blob(f'eye {q}', (q*37, 371, 667), (6, 7, 5), 'face', f.flat(0x1c1614), 'face', n=7, seg=10); f.blob(f'ear {q}', (q*82, 330, 772), (37, 38, 18), 'face', fur, 'face', n=11, seg=20, density=1.3); f.blob(f'ear cup {q}', (q*82, 335, 760), (24, 25, 11), 'face', f.cloth(rgb(0xb79a72), .6, 6), 'face', n=9, seg=16, density=1.2)
