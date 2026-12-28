"""The Gravehound of the high trail: what came back wearing Ranger's harness. Drawn on all fours; here it stands."""
from night import *

SHEET, GROUND = '13_Drivers.png', 1056
PAGE = dict(cols=[(30, 150, 262, 498), (622, 900, 1266, 526), (1268, 1390, 1510, 500)], feet=964, under=True)
FUR, BONE, RED, PEN = rgb(0x857872), rgb(0xd8bf94), rgb(0x8f2f30), 0x2a2220
UP, BACK = 30, 200

def build(sheet):
    f = Person(sheet, 'ranger', .00208); f.axis_of_head(280, 2114, 0, -18); fur = pelt(f, FUR, PEN, 7., light=0xb3a59c); bone = f.cloth(BONE, .66, 10); red = f.folds(RED, .5, 2.); belt = f.cloth(RED*1.05, .6, 8)
    trunk = [(420, 206, 354, 868, 1010), (452, 164, 396, 860, 1048), (496, 122, 438, 866, 1080), (550, 104, 456, 874, 1100), (606, 108, 452, 886, 1106), (660, 130, 430, 908, 1100), (706, 166, 394, 934, 1080), (740, 200, 360, 956, 1060)]
    f.pose(trunk, arm=[('top', 134, 610, 42), ('shoulder', 134, 646, 54), (144, 720, 46), ('elbow', 156, 780, 43), (165, 846, 39), (168, 896, 41), ('wrist', 168, 926, 45)], arm_side=[(1016, 610, 60), (1020, 646, 62), (1026, 720, 58), (1012, 780, 50), (994, 846, 46), (984, 896, 52), (976, 926, 56)], arm_top=446,
           leg=[('hip', 150, 676, 40), (150, 730, 45), ('knee', 158, 792, 42), (164, 850, 40), (168, 900, 42), ('ankle', 168, 938, 46), (168, 968, 60), (165, 1006, 75), (165, 1055, 78)], leg_side=[(676, 956, 1092), (730, 962, 1080), (792, 958, 1052), (850, 942, 1040), (900, 934, 1036), (938, 914, 1028), (968, 862, 996), (1006, 816, 972), (1055, 804, 968)],
           neck=430, chin=478-UP, crown=228-UP, head_col=734+BACK, face_col=770+BACK, shoulder_col=990, waist=610, hip=688, arm_x=186, leg_x=92, chest=520, loose=('leg',))
    w = f.trunk_weights(); row = lambda t: f.ground-t.P[..., 1]/f.k; px = lambda t: np.abs(t.P[..., 0])/f.k; art = f.art(turn=60, heal=[('back', [(2060, 380), (2170, 380), (2170, 760), (2060, 760)], FUR*.8)])
    f.torso(grown(art, fur, lambda t: ~((row(t) < 566) & (np.cos(t.get('angle')) > 0)) & (row(t) > 440))); nape(f, [(0, 484, 948), (0, 424, 942), (0, 374, 936), (0, 316, 932)], [86, 70, 62, 56], fur); f.arms(turn=54, joint=FUR); f.legs(paint=f.art(turn=56), tuck=1., side_find=False); f.hands(2.4, FUR, wide=.94, paint=fur, claw=(74, 0xb08a5c))
    for q in (-1, 1):
        j = (q+1)//2; c = f'clavicle{j}'; X = f.arm_x; claws(f, f'toe claw {q}', [(q*(f.leg_x+u), 1016, z) for u, z in ((-54, 838), (-18, 820), (18, 820), (54, 838))], 58, 11, f'foot{j}', 0xb08a5c, curl=(0, -.6, .3), out=(0, .12, 1), seg=8)
        f.blob(f'pauldron {q}', (q*(X+8), 448, 994), (44, 60, 86), c, f.ringed(BONE, .7, 5), n=15, seg=26, power=2.4, density=1.2)
        f.rod(f'pauldron horn {q}', [(q*(X+14), 420, 1006), (q*(X+34), 350, 1012), (q*(X+22), 288, 1010), (q*(X-14), 240, 1002)], [40, 28, 15, .6], c, f.ringed(BONE, .66, 9), flat=.7, up=(q, 0, 0), n=26, seg=10); f.rod(f'pauldron fang {q}', [(q*(X+34), 470, 970), (q*(X+62), 530, 950), (q*(X+56), 594, 938), (q*(X+38), 640, 934)], [34, 24, 13, .6], c, f.ringed(BONE, .66, 9), flat=.6, up=(q, 0, 0), n=26, seg=10); f.rod(f'pauldron spur {q}', [(q*(X+34), 470, 1040), (q*(X+56), 520, 1066), (q*(X+46), 566, 1078)], [24, 15, .6], c, f.ringed(BONE, .66, 7), flat=.6, up=(q, 0, 0), n=18, seg=9)
        f.rod(f'harness {q}', f.lie(f.body, 'front', [(278+q*128, 470), (278+q*98, 520), (278+q*58, 560), (278+q*16, 578)], 8), [17]*4, w, belt, flat=.28, n=22); f.rod(f'harness back {q}', f.lie(f.body, 'back', [(2116+q*130, 480), (2116+q*88, 540), (2116+q*50, 580), (2116+q*8, 600)], 8), [17]*4, w, belt, flat=.28, n=22)
    f.drape('girth', f.body, 640, 674, w, out=9, thick=6, lining=0x2a0e10, seg=54, step=7, paint=belt); x, y, z = f.lie(f.body, 'front', [(275, 580)], 18)[0]; f.add(torus('buckle', f.at(x, y, z), (0, 0, 1), 27*f.k, 6*f.k, 4, 7, bones=w, paint=f.metal(0xb89a62, 1.4))); f.rod('breast strap', f.lie(f.body, 'front', [(275, 566), (275, 640)], 9), [18]*2, w, belt, flat=.28, n=8); f.add(torus('girth ring', f.at(*f.lie(f.body, 'front', [(275, 657)], 20)[0]), (0, 0, 1), 22*f.k, 5*f.k, 4, 7, bones=w, paint=f.metal(0xb89a62, 1.4)))
    sw = f.skirt_weights(650, 860, .55); fringe(f, 'girth rag', around(150, 668, 900, 1108, 23), 190, 16, 15, sw, red, 5, .08, .55); fringe(f, 'harness rag', [(x, 592-abs(x)*.55, 876+abs(x)*.12) for x in np.linspace(-110, 110, 9)], 84, 12, 8, w, red, 8, .06, .5)
    # The spine stands clear of the back and runs on into the tail
    vertebrae(f, 'spine', [(0, 380, 1010), (0, 440, 1056), (0, 520, 1098), (0, 610, 1118), (0, 700, 1096)], 9, 23, w, BONE, (0, .25, -1), 2.2, .9, .95)
    T = [(0, 716, 1092), (0, 760, 1150), (0, 830, 1190), (0, 910, 1202), (6, 980, 1180), (16, 1010, 1130)]; J = [T[0], T[2], T[3], T[5]]; tw = chain(f, ['tail0', 'tail1', 'tail2'], 'hips', J, 'hair', 1, .6); vertebrae(f, 'tail', T, 14, 22, tw, BONE, (0, .4, -1), 1.3, .7, .3); f.rod('tail cord', T, [9, 8, 7, 6, 5, 1], tw, f.cloth(0x5a4438, .6, 6), n=30)
    head(ahead(f, BACK, UP), fur, bone); return f

def head(f, fur, bone):
    H = [(226, 34, 696, 792), (242, 54, 668, 816), (268, 68, 646, 830), (298, 76, 634, 833), (328, 76, 632, 826), (358, 68, 642, 812), (388, 54, 658, 790), (412, 32, 680, 764)]; strap = f.cloth(0x6e3a30, .6, 7); iron = f.metal(0x5a4a42, 1.35)
    f.head(H, FUR, eyes=[(240, 296, 17, 13), (320, 296, 17, 13)], turn=60, density=2.6, brow=9, area=ALL, side_area=ALL, back=ALL, heal=[('side', [(742, 230), (850, 230), (850, 480), (730, 480)], FUR)])
    snout(f, 'muzzle', [(0, 350, 668), (0, 362, 624), (0, 372, 586), (0, 374, 560), (0, 372, 550)], [52, 45, 37, 26, 10], FUR*.62, paint=f.planar(), flat=.84, n=24, seg=18, density=1.9); f.rod('lower jaw', [(0, 410, 724), (0, 428, 672), (0, 448, 620), (0, 456, 590), (0, 454, 578)], [42, 36, 29, 20, 8], 'jaw', f.profiled(FUR*.62, .5), section='face', seg=16, n=18, flat=.55, up=(0, 1, .25)); f.rod('gullet', [(0, 398, 704), (0, 416, 656), (0, 432, 612)], [34, 27, 17], 'jaw', f.flat(0x3a100e), section='face', seg=10, n=8, flat=.38, up=(0, 1, .25))
    fangs(f, 'fang', ((9, 394, 562, 22, 5.5), (17, 394, 576, 40, 7), (25, 396, 600, 26, 6), (32, 396, 628, 28, 6), (39, 394, 656, 20, 5.5)), 'face'); fangs(f, 'low fang', ((9, 450, 586, 24, 5), (17, 446, 600, 32, 6.5), (24, 438, 626, 22, 5.5), (30, 428, 654, 20, 5.5)), 'jaw', up=True)
    f.blob('nose', (0, 362, 552), (21, 15, 15), 'face', wet(f, 0x2c2a2e, 0x8a868e, (-4, 354), 3), 'face', n=9, seg=16, density=1.6); R = lambda z, h, y, v: [(h*np.sin(a), y-v*np.cos(a), z) for a in np.linspace(-np.pi, np.pi, 21)]
    for i, (z, h, y, v) in enumerate(((612, 46, 368, 38), (668, 58, 352, 46))): f.rod(f'muzzle strap {i}', R(z, h, y, v), [7]*21, 'face', strap, section='face', flat=.35, up=(0, 0, 1), n=40, seg=7)
    for q in (-1, 1):
        f.blob(f'eye {q}', (q*40, 314, 642), (14, 12, 11), 'face', eyeglow(f, 0xffa41e, 0xc83a0c), 'face', n=9, seg=14, density=2.); f.rod(f'cage bar {q}', [(q*62, 356, 672), (q*52, 372, 622), (q*36, 384, 580), (q*12, 390, 556)], [5]*4, 'face', iron, section='face', n=16, seg=7); f.rod(f'cheek strap {q}', [(q*60, 346, 668), (q*76, 336, 720), (q*78, 318, 770), (q*66, 290, 812)], [8]*4, 'face', strap, section='face', flat=.35, up=(q, 0, 0), n=18, seg=7); f.blob(f'cheek buckle {q}', (q*79, 330, 736), (4, 11, 11), 'face', f.metal(0xb89a62, 1.4), 'face', n=7, seg=10)
        rags(f, f'ear{(q+1)//2}', q, (q*66, 262, 790), [(q*128, 560, 760), (q*152, 640, 776), (q*140, 500, 740), (q*168, 580, 800), (q*156, 470, 812)], 30, 0x7a4038)
    f.rod('crown strap', [(74*np.sin(a), 250-12*np.cos(a), 760) for a in np.linspace(-np.pi/2-.3, np.pi/2+.3, 11)], [9]*11, 'face', f.cloth(RED, .6, 7), section='face', flat=.35, up=(0, 0, 1), n=24, seg=7)
    vertebrae(f, 'crest', [(0, 238, 770), (0, 268, 832), (0, 330, 862)], 4, 21, 'face', BONE, (0, 1, -.7), 2.2, .7, 1.05, section='face')
