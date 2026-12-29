"""The Ossuary: the Creature with more arm and more backbone than it was sewn for."""
from night import *

SHEET, GROUND = '09_Drivers.png', 1056
PAGE = dict(cols=[(66, 215, 386, 460), (830, 910, 1086, 460), (1148, 1330, 1476, 460)], feet=996, bare=470)
HAIR, COAT, BROWN = rgb(0x272324), rgb(0x565032), rgb(0x54433e)

def build(sheet):
    f = Person(sheet, 'prometheus', .00212); f.axis_of_head(340, 1672, 0, -28); skin = f.pick(340, 215, 5)
    trunk = [(112, 310, 370, 840, 902), (130, 276, 416, 832, 940), (160, 262, 438, 830, 972), (200, 262, 440, 828, 984), (240, 270, 434, 830, 978), (290, 280, 426, 832, 960), (340, 284, 422, 836, 940), (380, 276, 428, 826, 945), (430, 264, 438, 815, 958), (480, 262, 440, 808, 960), (530, 290, 410, 820, 946)]
    f.pose(trunk, arm=[('top', 236, 150, 24), ('shoulder', 214, 188, 38), (188, 260, 38), ('elbow', 160, 350, 38), (130, 430, 33), (110, 484, 23), ('wrist', 103, 514, 20)], others={'left': [(476, 150, 24), (488, 188, 38), (506, 260, 34), (522, 350, 36), (541, 430, 31), (556, 484, 23), (562, 514, 20)], 'back right': [(1800, 150, 24), (1812, 188, 38), (1812, 260, 38), (1822, 350, 38), (1850, 430, 34), (1872, 484, 24), (1880, 514, 20)], 'back left': [(1464, 150, 24), (1458, 188, 36), (1452, 260, 36), (1446, 350, 36), (1428, 430, 32), (1412, 484, 24), (1406, 514, 20)]},
           arm_side=[(930, 150, 40), (944, 195, 48), (958, 260, 44), (932, 350, 38), (890, 425, 34), (876, 480, 30), (872, 510, 26)],
           leg=[('hip', 290, 560, 44), (276, 640, 42), ('knee', 254, 692, 42), (232, 770, 40), (212, 832, 31), ('ankle', 192, 900, 31), (176, 942, 46), (160, 1000, 72), (158, 1055, 78)], leg_others={'left': [(410, 560, 44), (424, 640, 42), (436, 692, 40), (440, 770, 38), (438, 832, 32), (436, 900, 35), (450, 942, 50), (482, 1000, 92), (492, 1052, 102)]},
           leg_side=[(560, 822, 948), (640, 850, 962), (692, 880, 974), (770, 888, 990), (832, 896, 985), (900, 905, 975), (942, 872, 1002), (1000, 742, 1022), (1052, 730, 1028)],
           neck=128, chin=113, crown=24, head_col=866, face_col=870, shoulder_col=920, waist=350, hip=470, arm_x=152, leg_x=72, chest=240)
    w = f.trunk_weights(); f.torso(f.art(side='lit', heal=side_arm(f, 8, skin*.85, 0))); f.neck(28, 836, 902, skin, top=74); bare = [('side', [(760, 540), (1200, 540), (1200, 640), (760, 640)], BROWN), ('back', [(1300, 460), (1940, 460), (1940, 770), (1300, 770)], BROWN), ('side', [(985, 640), (1240, 640), (1240, 960), (1040, 960), (992, 880)], skin*.8)]
    f.arms(turn=56, joint=skin); f.legs(paint=f.art(turn=60, heal=bare)); f.hands(1.85, skin, wide=.94, nail=0x4a4238)
    # What is left of the coat, and the rags of it round the hips
    rag = f.folds(COAT, .5, 2.); brown = f.folds(BROWN, .5, 2.); art = f.art(turn=56, heal=f.sleeves(120, 420, 6, COAT)+side_arm(f, 8, COAT, 0)+[('side', [(800, 440), (960, 440), (960, 600), (800, 600)], COAT), ('back', [(1628, 788), (1658, 788), (1658, 834), (1628, 834)], COAT*.6), ('side', [(840, 696), (866, 696), (866, 732), (840, 732)], COAT*.6)])
    J = f.profile([(118, 282, 420, 846, 934), (150, 246, 462, 832, 984), (200, 238, 468, 826, 1000), (280, 252, 456, 824, 996), (360, 264, 446, 818, 970), (420, 250, 456, 806, 980)]); f.drape('jacket', J, [(-180, 176), (-120, 150), (-60, 140), (60, 142), (120, 160), (180, 176)], ragged(-180, 180, 41, 366, 430, 5), f.cape_weights(.3), opening=[(118, 316, 424), (170, 300, 436), (260, 296, 440), (360, 292, 420), (440, 296, 410)], lining=COAT*.5, trim=COAT*.5, thick=6, seg=72, step=11, paint=art, density=1.2)
    f.patch('lapel', 'front', [(300, 146), (262, 160), (240, 214), (262, 262), (286, 200), (298, 170)], J, 6, 3, bones=f.cape_weights(.3), density=1.3)
    tail = chain(f, ['rag0', 'rag1', 'rag2'], 'hips', [(0, 420, 978), (0, 560, 1036), (0, 700, 1100), (0, 900, 1180)], 'cloth', 1, .85); sw = f.skirt_weights(400, 880, .5, tail); S = f.profile([(346, 278, 430, 826, 950), (420, 252, 454, 806, 984), (500, 220, 482, 790, 1012), (600, 182, 508, 780, 1052), (700, 146, 528, 782, 1098), (800, 108, 548, 792, 1146), (900, 72, 562, 806, 1190)])
    f.drape('rag skirt', S, 350, [(d, (700 if abs(d) < 60 else 760+min(abs(d)-60, 60)*1.6)+(70 if i % 2 else -40)*(1+.5*np.sin(i*2.3))) for i, d in enumerate(range(-180, 181, 8))], sw, opening=[(346, 306, 396), (420, 306, 398), (500, 312, 398), (600, 318, 404), (700, 300, 396), (900, 270, 370)], lining=COAT*.45, trim=COAT*.5, thick=5, seg=96, step=13, paint=art, density=1.25); fringe(f, 'skirt rag', around(166, 560, 792, 1036, 21), 170, 20, 17, sw, rag, 6, .22, .45)
    f.rod('waist knot', [(84*np.sin(a), 362-14*np.cos(a), 889-68*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 21)], [15]*21, 'spine', f.folds(COAT, .55, 9.), flat=.7, up=(0, 1, 0), n=50, seg=9); f.blob('knot', (74, 352, 836), (24, 22, 18), 'spine', rag, n=9, seg=14)
    for q in (-1, 1): j = (q+1)//2; fringe(f, f'sleeve rag {q}', [(q*(f.arm_x+44*np.sin(a)), 250 if q < 0 else 300, 920-50*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 11)], 74, 17, 11, f'arm{j}', rag, 20+q, .28); f.blob(f'sleeve {q}', (q*(f.arm_x-4), 216 if q < 0 else 256, 924), (50, 66, 58), f'arm{j}', f.folds(COAT, .55, 2.) if q > 0 else f.planar(), n=13, seg=22, power=2.3); fringe(f, f'trouser rag {q}', [(q*(f.leg_x+46*np.sin(a)), 640, 908-60*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 11)], 60, 18, 10, f'leg{j}', brown, 30+q, .12)
    stitches(f, skin); bone = 0xcfb98e
    # The third arm, and the backbone that climbs out of the coat to hold it up
    W = chain(f, ['third0', 'third1', 'third2'], 'chest', [(96, 138, 900), (276, 228, 884), (300, 392, 862), (296, 470, 850)], 'hair', 1, .35); flesh = f.cloth(skin, .66, 9)
    f.rod('third arm', [(70, 150, 900), (120, 142, 904), (180, 158, 902), (236, 192, 894), (278, 232, 884), (298, 290, 874), (304, 350, 866), (302, 400, 860)], [36, 38, 37, 33, 31, 29, 24, 19], W, flesh, n=34, seg=14); fist(f, 'third', (300, 430, 854), 1.5, W, flesh)
    vertebrae(f, 'backbone', [(12, 486, 1000), (12, 400, 1066), (22, 300, 1100), (38, 200, 1106), (58, 110, 1076), (92, 44, 1016), (150, 14, 966), (212, 44, 936), (254, 116, 916)], 25, 17, w, bone, back=lambda s: (.9*np.clip(s*1.6-.9, 0, 1), .15+1.1*np.clip(s*1.8-.8, 0, 1)*(1-np.clip(s*3-2.2, 0, 1)*.7), -1+np.clip(s*1.6-.6, 0, 1)), spine=1.5, wing=1.2, big=[.45, .7, .95, 1.1, 1.2, 1.25, 1.2, 1.1, .9])
    head(f, skin); return f

def stitches(f, skin):
    """Copper staples and the current that jumps the seams."""
    blue = f.flat(0x5a86e0); w = f.trunk_weights()
    f.rod('live seam', f.lie(f.body, 'front', [(428, 158), (412, 184), (396, 206), (384, 232), (376, 262), (378, 296), (380, 328)], 3), [4, 4, 5, 4.5, 5, 4, 3], w, blue, n=26, seg=6)
    for i, (x, y, a) in enumerate(((422, 172, .5), (404, 198, .6), (384, 238, .2), (376, 276, 0), (380, 318, 0), (300, 296, .4), (290, 342, .3))): p = f.lie(f.body, 'front', [(x-12*np.cos(a), y-12*np.sin(a)), (x, y), (x+12*np.cos(a), y+12*np.sin(a))], 5); f.rod(f'staple {i}', p, [3.4, 4, 3.4], w, f.metal(0x8a5030, 1.4), n=7, seg=6)
    for q, limb, y in ((-1, 'arm', 418), (1, 'arm', 440), (-1, 'leg', 802), (1, 'leg', 778), (-1, 'leg', 916), (1, 'leg', 910)): f.cuff(limb, q, y-5, y+5, 3, 0, 'seam', paint=f.ringed(0x6a4430, .5, 3) if q < 0 or y != 778 else blue)

def fist(f, name, c, size, bones, paint):
    """A loose hanging hand for a limb that holds nothing."""
    x, y, z = c; s = size; f.blob(name+' palm', (x, y, z), (17*s, 24*s, 13*s), bones, paint, n=11, seg=16, power=2.4)
    for i, u in enumerate((-12, -4, 4, 12)): f.rod(f'{name} finger {i}', [(x+u*s, y+16*s, z), (x+u*s*1.1, y+32*s, z-3*s), (x+u*s, y+46*s, z-9*s), (x+u*s*.9, y+54*s, z-15*s)], np.array([5.4, 5, 4.4, 3])*s, bones, paint, n=12, seg=8)
    f.rod(name+' thumb', [(x-14*s, y-4*s, z-4*s), (x-24*s, y+10*s, z-12*s), (x-22*s, y+26*s, z-18*s)], np.array([6, 5.6, 4])*s, bones, paint, n=10, seg=8)

def head(f, skin):
    H = [(24, 12, 848, 896), (34, 24, 836, 908), (48, 29, 828, 914), (62, 30, 822, 912), (78, 28, 814, 904), (92, 22, 808, 890), (104, 14, 806, 874), (112, 6, 814, 850)]
    f.head(H, skin, eyes=[(327, 14, 7, 4), (353, 14, 7, 4)], mouth=dict(x=[325, 332, 340, 348, 355], y=[38, 34, 33, 34, 38], open=16, drop=14, inside=0x2a1010), turn=60, density=3.4, bumps=[nose(48, 62, 68, 6, 4, 2.6), bulge(14, 38, 11, 4, 2.6, True), bulge(0, 104, 12, 7, 2.)],
           area=[(312, 4), (326, 0), (354, 0), (368, 4), (370, 40), (362, 66), (350, 78), (330, 78), (318, 66), (310, 40)], side_area=[(800, 28), (850, 28), (864, 60), (870, 90), (850, 118), (800, 112)])
    f.cap([(0, 34), (24, 36), (44, 46), (66, 68), (90, 92), (180, 104)], 3, paint=f.cloth(HAIR, .5, 6)); hair = f.strands(HAIR, 0x0e0b0c, 0x5e565a); W = chain(f, ['hair0', 'hair1', 'hair2'], 'face', [(0, 60, 908), (0, 110, 950), (0, 160, 976), (0, 210, 990)], 'hair', 1, .8); r = np.random.default_rng(6)
    for q in (-1, 1):
        for i, (a, b, c, L) in enumerate(((54, 86, 0, 128), (40, 60, -14, 160), (62, 116, 16, 108), (74, 104, 34, 134))): f.lock([(q*4, 28, 852+c), (q*24, 38, 844+c), (q*32, 62, 850+c), (q*a, 88, 856+c), (q*(a+b)/2, L-16, 852+c), (q*b, L, 846+c)], [5, 8, 8, 7.5, 5, .4], hair, n=22, name=f'side lock {q} {i}')
    for i in range(24):
        a = np.radians(80+200*(i+.5)/24); s, c = np.sin(a), -np.cos(a); u = r.uniform(-1, 1); L = r.uniform(.7, 1.1); f.lock([(s*10, 26, 872+c*14), (s*30, 42, 872+c*40), (s*42, 70, 880+c*52), (s*(58+10*u), 100, 896+c*62), (s*(78+14*u), 118+24*L, 908+c*72), (s*(90+20*u)+6*u, 124+74*L, 916+c*76)], [6, 9, 10, 9.5, 7, .4], hair, W if abs(s) < .85 else 'face', n=26, name=f'mane {i}')
