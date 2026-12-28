"""The Second Widow Bloom: a death's-head moth in the belle's hat."""
from night import *

SHEET, GROUND = '12_Drivers.webp', 1056
PAGE = dict(cols=[(55, 224, 392, 538), (822, 942, 1093, 543), (1122, 1295, 1457, 538)], feet=975)
SHELL, WINE, GILT, BONE = rgb(0x4a4048), rgb(0x6e2a34), 0x9a8048, rgb(0xe2d8c2)

def build(sheet):
    f = Person(sheet, 'mayfly-ii', .00206); f.axis_of_head(378, 1682, 0, -12); chitin = f.ringed(SHELL, .55, 7); gilt = f.metal(GILT, 1.4)
    trunk = [(508, 342, 414, 985, 1056), (530, 322, 434, 958, 1062), (556, 314, 442, 944, 1062), (582, 324, 432, 952, 1050), (606, 334, 422, 963, 1042), (630, 320, 436, 960, 1056), (660, 302, 454, 954, 1070), (695, 298, 458, 958, 1072), (725, 306, 450, 968, 1064), (745, 336, 420, 986, 1048)]
    f.pose(trunk, arm=[('top', 300, 520, 14), ('shoulder', 298, 542, 17), (296, 576, 14), ('elbow', 288, 612, 15), (262, 648, 13), (238, 680, 14), ('wrist', 218, 700, 12)], others={'left': [(452, 520, 14), (456, 542, 17), (462, 576, 14), (472, 612, 15), (496, 648, 13), (518, 680, 14), (530, 700, 12)]}, arm_side=[(1074, 520, 16), (1078, 542, 18), (1090, 576, 15), (1106, 608, 16), (1100, 645, 13), (1092, 685, 14), (1086, 706, 12)],
           leg=[('hip', 426, 680, 34), (430, 735, 31), ('knee', 428, 790, 25), (438, 845, 20), (446, 900, 17), ('ankle', 450, 945, 18), (455, 985, 21), (458, 1015, 26), (458, 1055, 22)], leg_side=[(680, 962, 1072), (735, 985, 1066), (790, 1010, 1066), (845, 1022, 1064), (900, 1032, 1069), (945, 1040, 1084), (985, 1030, 1086), (1015, 1000, 1080), (1055, 972, 1062)],
           neck=508, chin=500, crown=322, head_col=1000, face_col=1000, shoulder_col=1040, waist=606, hip=684, arm_x=92, leg_x=48, chest=556, twin=('leg',))
    w = f.trunk_weights(); f.torso(f.art(side='lit', heal=side_arm(f, 5, SHELL, 0)+f.sleeves(8, 420, 4, SHELL))); f.neck(20, 978, 1028, SHELL, paint=chitin); f.arms(turn=54, paint=f.art(side='lit', turn=54), joint=SHELL); f.legs(paint=f.art(turn=56, side=False)); f.hands(1.5, SHELL, wide=.66, paint=chitin, claw=(56, 0x3a2e36))
    for q in (-1, 1):
        j = (q+1)//2; f.cuff('leg', q, 772, 806, 6, -4, 'knee plate', paint=gilt); f.cuff('leg', q, 936, 960, 4, 3, 'anklet', paint=gilt); r = f.rows_['elbow']; f.cuff('arm', q, r-10, r+12, 4, 0, 'elbow plate', paint=gilt); f.blob(f'breast {q}', (q*27, 560, 962), (28, 26, 22), w, f.planar(), n=11, seg=18, density=1.2)
        limb(f, f'spare{j}', [(q*68, 536, 1030), (q*112, 566, 1016), (q*160, 574, 1000), (q*206, 548, 966), (q*240, 550, 930), (q*278, 604, 896)], [16, 14, 13, 14, 11, 10], 'chest', chitin, q, .45, 3, (100, 8, 0x3a2e36))
        f.rod(f'heel {q}', [(q*f.leg_x, 970, 1078), (q*f.leg_x, 1010, 1086), (q*f.leg_x, 1052, 1084)], [13, 8, 7], f'foot{j}', gilt, n=9, seg=8)
    f.drum('jewel', (-24, 636, 952), (-24, 636, 940), [(0, 18), (1, 9)], 'spine', gilt, seg=6); f.drape('girdle', f.body, {'front': [(302, 640), (378, 660), (454, 640)], 'back': [(1600, 640), (1682, 650), (1764, 640)]}, {'front': [(300, 664), (378, 690), (456, 664)], 'back': [(1600, 662), (1682, 676), (1764, 662)]}, 'hips', out=5, thick=5, lining=0x231a1c, seg=44, step=6, paint=gilt)
    wine = f.folds(WINE, .5, 2.); f.ribbon('loin cloth', [(0, 660, 946), (0, 715, 944), (0, 760, 952), (0, 786, 958)], [22, 28, 18, .6], f.skirt_weights(640, 780, .3), wine, n=16)
    # Eyed wings: the right one of the back drawing, hung on both sides
    base = [(1694, 566), (1724, 556), (1768, 606), (1826, 664), (1886, 734), (1938, 812), (1976, 890), (1996, 966), (1990, 1034), (1974, 1040), (1960, 984), (1936, 944), (1916, 992), (1902, 1006), (1894, 950), (1872, 922), (1860, 968), (1850, 974), (1838, 916), (1816, 892), (1806, 938), (1798, 938), (1786, 872), (1766, 842), (1752, 872), (1742, 866), (1732, 800), (1718, 730), (1704, 640)]; base = [(1828+(x-1828)*.97, y-(12 if y > 860 else 0)) for x, y in base]
    depth = lambda x, y: 1046+np.clip(y-556, 0, 700)*.4-np.abs(x)*(.12+np.clip(y-640, 0, 500)*.0005)
    for i, q in enumerate((1, -1)): s = -q; W = chain(f, [f'wing{i}a', f'wing{i}b', f'wing{i}c'], 'chest', [(s*24, 566, 1050), (s*100, 700, 1096), (s*180, 830, 1130), (s*270, 1020, 1180)], 'cloth', s, .75); wings(f, f'wing {i}', base, depth, W, mirror=q < 0); f.rod(f'wing vein {i}', [(s*22, 560, 1046), (s*88, 610, 1060), (s*150, 670, 1072), (s*208, 740, 1090), (s*258, 816, 1108), (s*298, 900, 1130), (s*312, 970, 1150)], [9, 9, 8, 7, 6, 4, .6], W, f.ringed(0x5a4a4c, .5, 14), n=34)
    leaf = lambda seed: f.folds(np.clip(WINE*(1+.2*np.sin(seed*2.1)), 0, 1), .5, 1.5)
    f.fur('collar petal', around(56, 506, 976, 1062, 17, -4), lambda u, row: (1, .2+.32*row), 82, 20, 17, 'chest', leaf, rows=2, jitter=.2, droop=.35, seg=6); f.fur('collar edge', around(44, 500, 984, 1052, 13), (1, .05), 48, 12, 11, 'chest', leaf, jitter=.2, droop=.3, seg=6); f.fur('hip petal', around(74, 676, 958, 1066, 13), (.6, 1.1), 76, 20, 13, f.skirt_weights(640, 780, .3), leaf, jitter=.22, droop=.35, seg=6)
    tail_of(f, 'sting', [(0, 640, 1050), (0, 700, 1086), (0, 780, 1112), (4, 866, 1130), (8, 936, 1162), (14, 984, 1210), (18, 998, 1252)], [30, 37, 35, 29, 22, 13, .8], 'hips', f.ringed(0x5a4a4e, .5, 13), 'cloth', 1, .55, 4, n=44, flat=.85)
    for i, (y, z, r) in enumerate(((700, 1122, 14), (760, 1144, 14), (826, 1156, 12), (890, 1174, 10), (944, 1200, 8))): f.drum(f'sting spine {i}', (0, y-8, z-10), (0, y+18, z+26), [(0, r), (1, .5)], f'sting{min(i, 3)}', gilt, seg=7)
    head(f, gilt); return f

def feather(f, name, pts, half, bones, color, n=17, long=26.):
    """A moth's feeler: a stem with a comb of barbs along both sides."""
    f.rod(name, pts, [half, half*.8, half*.6, half*.25], bones, f.ringed(color, .55, 20), section='face', seg=6, n=24); p = curve([f.at(*q) for q in pts], 200); k = f.k; soft = f.cloth(color, .6, 5)
    for i in range(n):
        v = .16+.82*i/(n-1); j = int(v*198); c = p[j]; T = unit(p[j+1]-p[max(j-1, 0)]); S = unit(np.cross(T, [0, 0, 1])); L = long*k*np.sin(np.pi*min(v*1.02, .97))**.6
        for q in (-1, 1): f.add(tube(f'{name} barb {i} {q}', [c, c+(S*q*.8+T*.35)*L*.6, c+(S*q*.75+T*.8)*L], np.array([2.4, 2.8, .4])*k, 5, n=5, flat=.4, up=[0, 0, 1], section='face', bones=bones, paint=soft, density=.7))

def head(f, gilt):
    H = [(324, 42, 975, 1052), (342, 64, 950, 1072), (372, 82, 930, 1087), (402, 89, 920, 1092), (427, 84, 918, 1085), (452, 69, 922, 1058), (472, 52, 930, 1030), (492, 30, 938, 1000), (507, 10, 950, 976)]
    f.head(H, BONE, eyes=[(322, 390, 24, 19), (414, 388, 26, 20)], mouth=dict(x=[334, 356, 378, 400, 422], y=[440, 437, 436, 437, 440], open=30, drop=14, fangs=1, gap=9, inside=0x2a0c10, teeth=0xe6dcc4), turn=60, density=2.6, area=ALL, side_area=ALL, brow=8, over=lambda t, c: np.where((np.cos(t.get('angle')) < -.15)[..., None], f.cloth(0x37333a, .55, 8)(t), c))
    for q in (-1, 1):
        f.blob(f'eye {q}', (q*45, 401, 934), (22, 17, 13), 'face', lambda t: ink.over(ink.over(np.broadcast_to(rgb(0xa8201c), t.P.shape), rgb(0x4a0a0c), (t.N[..., 2] < .5).astype('f')), rgb(0xff8a6a), ink.cover(np.hypot((np.abs(t.P[..., 0])/f.k-39)*1., (t.P[..., 1]-f.Y(394))/f.k)-3.4, .5)), 'face', n=9, seg=16, density=2.)
        f.blob(f'ear {q}', (q*116, 322, 1062), (58, 70, 15), 'face', f.cloth(0x37333a, .55, 8), 'face', n=13, seg=28, density=1.2); f.blob(f'ear cup {q}', (q*116, 325, 1051), (45, 56, 10), 'face', wine_rays(f, (q*96, 372, 1046)), 'face', n=11, seg=24, density=1.4); E = np.array([q*116, 322, 1062.])
        for i in range(11): a = np.radians(-70+26*i); d = np.array([q*np.cos(a), np.sin(a)]); f.drum(f'ear thorn {q} {i}', (E[0]+d[0]*54, E[1]+d[1]*66, E[2]), (E[0]+d[0]*67, E[1]+d[1]*80, E[2]+3), [(0, 5), (1, .4)], 'face', f.metal(0x4a4248), 'face', seg=6)
        f.rod(f'tusk {q}', [(q*72, 424, 1000), (q*104, 430, 986), (q*116, 456, 962), (q*106, 484, 936), (q*92, 498, 924)], [11, 13, 11, 8, .5], 'face', f.ringed(0xcbb88c, .6, 9), section='face', seg=9, n=26); w = chain(f, [f'feeler{(q+1)//2}a', f'feeler{(q+1)//2}b'], 'face', [(q*32, 296, 1010), (q*66, 228, 1030), (q*122, 206, 1064)], 'hair', q, .6); feather(f, f'feeler {q}', [(q*32, 298, 1010), (q*56, 244, 1022), (q*88, 212, 1044), (q*130, 206, 1072)], 4.6, w, 0x7a7062)
    R = [(283, 348, 388, 980, 1012, 2.1, 2, -3), (289, 333, 402, 966, 1026, 2.1, 4, -6), (304, 326, 409, 958, 1033, 2.1, 6, -9), (324, 323, 412, 953, 1037, 2.1, 8, -10), (333, 313, 424, 943, 1046, 2.1, 10, -13), (339, 303, 434, 932, 1056, 2.1, 12, -15), (345, 305, 432, 936, 1053, 2.1, 12, -15), (342, 330, 406, 962, 1030, 2.1, 8, -10)]
    f.stack('hat', R, 'face', f.under(f.art(turn=52), 0x8a7a60), seg=38, density=1.8, crease=50)

def wine_rays(f, c):
    """The ribbed inside of a moth's ear, fanning out from its root."""
    def paint(t): d = (t.P-f.at(*c))/f.k; a = np.arctan2(d[..., 0], d[..., 1])*7; g = np.abs(np.modf(a+50)[0]-.5); r = ink.over(np.broadcast_to(WINE*1.15, t.P.shape), WINE*.55, ink.cover(.28-g, .1)); return ink.over(r, INK, ink.cover(.44-g, .03))
    return paint
