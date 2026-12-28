"""Old Yeller Belly. Drawn on all fours; here he stands up on his hind legs, his forelegs for arms."""
from night import *

SHEET, GROUND = '06_Drivers.png', 956
PAGE = dict(cols=[(88, 194, 300, 88), (730, 960, 1168, 90), (1250, 1360, 1466, 92)], feet=455, pockets=False, under=True)
CREAMY, DARK, PEN = rgb(0xe9cfae), rgb(0x2f221c), 0x3a2a20
UP, BACK = 120, 132

def build(sheet):
    f = Person(sheet, 'scent-trail', .00206); f.axis_of_head(258, 1632, 0, 4); fur = pelt(f, CREAMY, PEN, 10., .4, light=0xf6e4c8)
    trunk = [(446, 206, 302, 886, 992), (480, 172, 336, 866, 1016), (520, 152, 356, 854, 1036), (565, 144, 364, 850, 1050), (610, 142, 366, 852, 1056), (655, 144, 364, 862, 1054), (695, 154, 354, 880, 1046), (735, 182, 326, 906, 1026)]
    f.pose(trunk, arm=[('top', 206, 640, 22), ('shoulder', 206, 664, 26), (205, 720, 24), ('elbow', 208, 762, 22), (208, 800, 22), (208, 832, 23), ('wrist', 206, 850, 24)], arm_side=[(968, 640, 30), (966, 664, 34), (958, 720, 31), (946, 762, 27), (936, 800, 28), (930, 832, 30), (926, 850, 32)], arm_top=486,
           leg=[('hip', 205, 680, 18), (205, 724, 27), ('knee', 207, 772, 25), (208, 820, 25), ('ankle', 206, 850, 29), (182, 872, 64), (167, 900, 80), (167, 930, 82), (167, 954, 80)], leg_side=[(680, 926, 1002), (724, 922, 990), (772, 912, 972), (820, 902, 965), (850, 890, 965), (872, 806, 968), (900, 778, 970), (930, 772, 970), (954, 780, 968)],
           neck=462, chin=452-6, crown=238-UP, head_col=782+BACK, face_col=800+BACK, shoulder_col=946, waist=600, hip=684, arm_x=146, leg_x=84, chest=536, loose=('arm', 'leg'))
    w = f.trunk_weights(); spots = [(0, 566, 118, 76)]
    def coat(t):
        P = t.P/f.k; y = f.ground-P[..., 1]; r = np.hypot(P[..., 0]/92, (y-566)/62)+.05*np.sin(np.arctan2(y-566, P[..., 0])*5); return ink.over(fur(t), DARK, ink.cover((r-1)*60, 1.2)*(t.N[..., 2] < 0))
    f.torso(coat); nape(f, [(0, 500, 940), (0, 440, 935), (0, 380, 920), (0, 306, 908)], [66, 52, 48, 46], fur); f.arms(turn=54, joint=CREAMY); f.legs(paint=grown(f.art(turn=56), fur, lambda t: t.N[..., 2] > .1), tuck=1., side_find=False); f.hands(2.3, CREAMY, wide=1.05, paint=fur)
    f.fur('scruff', [(x, 500, 868+abs(x)*.25) for x in np.linspace(-60, 60, 7)], (.3, 1), 34, 11, 9, 'chest', fur, rows=1, droop=.3)
    tail_of(f, 'tail', [(0, 690, 1036), (0, 668, 1084), (0, 610, 1128), (0, 540, 1144), (0, 478, 1126), (0, 440, 1084)], [13, 12, 10, 8, 6, .6], 'hips', f.cloth(DARK, .6, 7), 'hair', 1, .55, 4, n=40); head(ahead(f, BACK, UP), fur); return f

def head(f, fur):
    H = [(236, 36, 752, 824), (250, 64, 730, 840), (278, 78, 714, 851), (310, 85, 706, 856), (345, 82, 702, 855), (380, 76, 702, 847), (410, 68, 712, 838), (436, 48, 728, 820)]
    f.head(H, CREAMY, eyes=[(226, 346, 28, 24), (290, 346, 28, 24)], turn=58, density=2.4, brow=16, area=ALL, side_area=ALL, back=ALL, heal=[('side', [(770, 330), (850, 330), (850, 470), (770, 470)], CREAMY)], bumps=[bulge(30, 320, 26, 56, 14, True)])
    drawn_nose = [('front', [(260+62*np.sin(a), 432-52*np.cos(a)) for a in np.linspace(0, 2*np.pi, 20)[:-1]], CREAMY), ('side', circle(555, 385, 52), CREAMY)]
    snout(f, 'muzzle', [(0, 400, 730), (0, 424, 690), (0, 440, 640), (0, 440, 596), (0, 430, 562), (0, 426, 544)], [58, 76, 86, 82, 62, 34], CREAMY, paint=grown(f.planar(heal=drawn_nose), fur, lambda t: t.N[..., 1] < .25), flat=1.04, n=28, seg=24, density=1.7)
    for q in (-1, 1): f.blob(f'jowl {q}', (q*46, 492, 622), (50, 88, 74), 'face', f.planar(heal=drawn_nose), 'face', n=15, seg=24, density=1.4)
    f.rod('lower jaw', [(0, 520, 690), (0, 552, 650), (0, 562, 612), (0, 556, 590)], [30, 32, 26, 10], 'jaw', f.cloth(CREAMY*.97, .7, 9), section='face', seg=16, n=14, flat=.7, up=(0, 1, .2)); f.blob('nose', (4, 398, 548), (52, 40, 40), 'face', wet(f, 0x2a1d19, 0xf3e4cf, (4, 374), 7), 'face', n=15, seg=26, density=1.5)
    for q in (-1, 1):
        lop(f, f'ear{(q+1)//2}', q, [(q*76, 322, 802), (q*100, 356, 800), (q*122, 430, 796), (q*136, 520, 790), (q*138, 600, 786), (q*132, 652, 784), (q*128, 668, 784)], [12, 22, 32, 40, 42, 28, 3], DARK, DARK*1.1, 0x120c0a, up=(q*.75, .2, .7), n=34)
        f.rod(f'lid {q}', [(q*4, 334, 700), (q*32, 331, 690), (q*62, 340, 708)], [3.2, 3.4, 2.4], 'face', f.flat(PEN), section='face', seg=6, n=12)
